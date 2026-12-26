import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isGlobalAdminUser,
} from '../firebase';
import { clamp } from '../types/character';
import {
  CidadeChatMessageDoc,
  CidadeDayWeather,
  CidadeNightActionKind,
  CidadeNightWeather,
  CidadePhase,
  CidadePlayerSecret,
  CidadePublicPlayer,
  CidadeRankingEntryDoc,
  CidadeRoleConfig,
  CidadeRoomDoc,
  DEFAULT_GUERRA_CIVIL_ROLES,
  buildBalancedRoleCounts,
  buildRandomDiverseRoleCounts,
  getCidadeRoleIconKey,
} from '../types/cidadeDorme';
import {
  buildRevealedRoles,
  checkCidadeVictory,
  resolveCidadeNight,
  resolveCidadeVoting,
} from '../utils/cidadeResolver';
import {
  HomeConfigDoc,
  publishHomeActiveCidadeRoom,
  safeHexColorOptional,
  safeProfilePhotoUrl,
  toReadableServiceError,
} from './partyService';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

export function isValidCidadeRoomCode(code: string): boolean {
  return typeof code === 'string' && /^[a-zA-Z0-9_\-]{4,64}$/.test(code);
}

export function parseCidadeRoomIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!hash.startsWith('#cidade=')) return null;
  const id = decodeURIComponent(hash.slice('#cidade='.length)).trim();
  return isValidCidadeRoomCode(id) ? id : null;
}

export function buildCidadeInviteLink(roomId: string): string {
  const url = new URL(window.location.href);
  url.hash = `#cidade=${encodeURIComponent(roomId)}`;
  return url.toString();
}

function generateRoomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CD';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function pickRandomDayWeather(): CidadeDayWeather {
  const pool: CidadeDayWeather[] = ['sunny', 'sunny', 'rainy', 'snowy'];
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickRandomNightWeather(): CidadeNightWeather {
  const pool: CidadeNightWeather[] = ['clear', 'clear', 'rainy', 'snowy'];
  return pool[Math.floor(Math.random() * pool.length)];
}

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function createCidadeRoom(params: {
  title?: string;
  hostName: string;
  currentHomeConfig?: HomeConfigDoc;
  rolesConfig?: CidadeRoleConfig[];
}): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre (Admin) pode criar uma sala de Cidade Dorme.');
  }
  const roomId = generateRoomId();
  const path = `cidadeRooms/${roomId}`;
  const cleanTitle = (params.title || 'Cidade Dorme · Guerra Civil').trim().slice(0, 60) || 'Cidade Dorme';
  const cleanHostName = (params.hostName || user.displayName || 'Mestre').trim().slice(0, 80) || 'Mestre';
  const safeRoles = (params.rolesConfig && params.rolesConfig.length > 0
    ? params.rolesConfig
    : DEFAULT_GUERRA_CIVIL_ROLES
  ).slice(0, 30);

  try {
    await setDoc(doc(db, 'cidadeRooms', roomId), {
      roomId,
      hostUid: user.uid,
      hostName: cleanHostName,
      title: cleanTitle,
      phase: 'lobby',
      round: 0,
      dayWeather: 'sunny',
      nightWeather: 'clear',
      autoWeather: false,
      nightDurationSec: 75,
      dayDurationSec: 120,
      votingDurationSec: 60,
      phaseEndsAtMs: 0,
      timerPaused: false,
      pausedRemainingMs: 0,
      rolesConfig: safeRoles,
      psychopathTargetUid: '',
      peaceDayRound: 0,
      voteManipulatedRound: 0,
      pendingHunterUid: '',
      pendingHunterNextPhase: '',
      dawnSummary: '',
      announcementLog: [],
      winnerTeam: '',
      winnerMessage: '',
      revealedRoles: [],
      lobbyOpen: true,
      matchSeq: 0,
      rankingRecordedSeq: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await publishHomeActiveCidadeRoom({
      roomId,
      open: true,
      currentConfig: params.currentHomeConfig,
      updatedByName: cleanHostName,
    });
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return roomId;
  }
}

export async function closeCidadeRoom(
  roomId: string,
  currentHomeConfig?: HomeConfigDoc,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre (Admin) pode encerrar a sala.');
  }
  const roomRef = isValidCidadeRoomCode(roomId) ? doc(db, 'cidadeRooms', roomId) : null;
  try {
    if (roomRef) {
      const snap = await getDoc(roomRef);
      if (snap.exists()) {
        await updateDoc(roomRef, {
          lobbyOpen: false,
          timerPaused: true,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await publishHomeActiveCidadeRoom({
      roomId: '',
      open: false,
      currentConfig: currentHomeConfig,
      updatedByName: user.displayName || 'Mestre',
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, `cidadeRooms/${roomId}`);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível encerrar a sala de Cidade Dorme.',
      );
    }
  }
}

export async function joinCidadeRoom(
  roomId: string,
  profile: {
    displayName: string;
    avatarPhotoUrl?: string;
    accentColor?: string;
    asSpectator?: boolean;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) {
    throw new Error('Entre na sua conta para participar do Cidade Dorme.');
  }
  const path = `cidadeRooms/${roomId}/players/${user.uid}`;
  const isSpectator = Boolean(profile.asSpectator);
  try {
    await setDoc(doc(db, 'cidadeRooms', roomId, 'players', user.uid), {
      uid: user.uid,
      displayName: (profile.displayName || user.displayName || 'Jogador').trim().slice(0, 60) || 'Jogador',
      avatarPhotoUrl: safeProfilePhotoUrl(profile.avatarPhotoUrl),
      accentColor: safeHexColorOptional(profile.accentColor),
      alive: !isSpectator,
      disconnected: isSpectator,
      silencedRound: 0,
      voteTargetUid: '',
      mayorRevealed: false,
      eliminatedReason: isSpectator ? 'spectator' : '',
      eliminatedRound: 0,
      revealedRoleName: '',
      revealedTeam: '',
      revealedIconKey: '',
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function disconnectCidadePlayerMidMatch(
  roomId: string,
  round: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  try {
    await updateDoc(doc(db, 'cidadeRooms', roomId, 'players', user.uid), {
      alive: false,
      disconnected: true,
      eliminatedReason: 'quit',
      eliminatedRound: clamp(round, 0, 999),
      voteTargetUid: '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cidadeRooms/${roomId}/players/${user.uid}`);
  }
}

export async function leaveCidadeRoom(roomId: string, targetUid?: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  const uid = targetUid && isGlobalAdminUser(user) ? sanitizeId(targetUid) : user.uid;
  if (!uid) return;
  try {
    await deleteDoc(doc(db, 'cidadeRooms', roomId, 'players', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cidadeRooms/${roomId}/players/${uid}`);
  }
}

export function subscribeToCidadeRoom(
  roomId: string,
  onRoom: (room: CidadeRoomDoc | null) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidCidadeRoomCode(roomId)) {
    onRoom(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'cidadeRooms', roomId),
    (snap) => {
      if (!snap.exists()) {
        onRoom(null);
        return;
      }
      onRoom(snap.data() as CidadeRoomDoc);
    },
    (error) => {
      onError?.(error);
    },
  );
}

export function subscribeToCidadePlayers(
  roomId: string,
  onPlayers: (players: CidadePublicPlayer[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidCidadeRoomCode(roomId)) {
    onPlayers([]);
    return () => {};
  }
  const q = query(
    collection(db, 'cidadeRooms', roomId, 'players'),
    orderBy('joinedAt', 'asc'),
    limit(25),
  );
  return onSnapshot(
    q,
    (snap) => {
      onPlayers(snap.docs.map((d) => d.data() as CidadePublicPlayer));
    },
    (error) => {
      onError?.(error);
    },
  );
}

export function subscribeToMyCidadeSecret(
  roomId: string,
  uid: string,
  onSecret: (secret: CidadePlayerSecret | null) => void,
) {
  if (!isValidCidadeRoomCode(roomId) || !uid) {
    onSecret(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'cidadeRooms', roomId, 'secrets', uid),
    (snap) => {
      onSecret(snap.exists() ? (snap.data() as CidadePlayerSecret) : null);
    },
    () => onSecret(null),
  );
}

export function subscribeToAllCidadeSecrets(
  roomId: string,
  onSecrets: (secrets: Record<string, CidadePlayerSecret>) => void,
) {
  const user = auth.currentUser;
  if (!isValidCidadeRoomCode(roomId) || !user || !isGlobalAdminUser(user)) {
    onSecrets({});
    return () => {};
  }
  return onSnapshot(
    collection(db, 'cidadeRooms', roomId, 'secrets'),
    (snap) => {
      const map: Record<string, CidadePlayerSecret> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as CidadePlayerSecret;
        map[data.uid] = data;
      });
      onSecrets(map);
    },
    () => onSecrets({}),
  );
}

export function subscribeToCidadeChat(
  roomId: string,
  channel: 'dayChat' | 'nightChat',
  onMessages: (messages: CidadeChatMessageDoc[]) => void,
) {
  if (!isValidCidadeRoomCode(roomId)) {
    onMessages([]);
    return () => {};
  }
  const q = query(
    collection(db, 'cidadeRooms', roomId, channel),
    orderBy('createdAt', 'desc'),
    limit(80),
  );
  return onSnapshot(
    q,
    (snap) => {
      onMessages(snap.docs.map((d) => d.data() as CidadeChatMessageDoc).reverse());
    },
    () => onMessages([]),
  );
}

export async function updateCidadeRoomAdmin(
  roomId: string,
  patch: Partial<
    Pick<
      CidadeRoomDoc,
      | 'title'
      | 'dayWeather'
      | 'nightWeather'
      | 'autoWeather'
      | 'nightDurationSec'
      | 'dayDurationSec'
      | 'votingDurationSec'
      | 'rolesConfig'
      | 'timerPaused'
      | 'pausedRemainingMs'
      | 'phaseEndsAtMs'
    >
  >,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidCidadeRoomCode(roomId)) return;
  try {
    await updateDoc(doc(db, 'cidadeRooms', roomId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cidadeRooms/${roomId}`);
  }
}

export async function startCidadeMatch(
  room: CidadeRoomDoc,
  players: CidadePublicPlayer[],
  options?: { randomizeDiverseRoles?: boolean },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode iniciar a partida.');
  }
  if (players.length < 3) {
    throw new Error('São necessários pelo menos 3 jogadores ativos na sala para iniciar.');
  }

  // Use randomized diverse roles when requested (e.g., Jogador mode), otherwise auto-balance if counts differ
  let activeRolesConfig = room.rolesConfig;
  if (options?.randomizeDiverseRoles) {
    activeRolesConfig = buildRandomDiverseRoleCounts(activeRolesConfig, players.length);
  } else {
    const rawTotal = activeRolesConfig.reduce((acc, r) => acc + clamp(r.count, 0, 12), 0);
    if (rawTotal !== players.length) {
      activeRolesConfig = buildBalancedRoleCounts(activeRolesConfig, players.length);
    }
  }

  const deck: CidadeRoleConfig[] = [];
  for (const role of activeRolesConfig) {
    const qty = clamp(role.count, 0, 12);
    for (let i = 0; i < qty; i++) {
      deck.push(role);
    }
  }

  const shuffledPlayers = shuffleArray(players);
  const shuffledRoles = shuffleArray(deck);
  const paired = shuffledPlayers.map((p, i) => ({
    player: p,
    role: shuffledRoles[i],
  }));

  const mafiaAllies = paired
    .filter((x) => x.role.team === 'mafia')
    .map((x) => ({
      uid: x.player.uid,
      name: x.player.displayName,
      roleName: x.role.name,
    }));

  const batch = writeBatch(db);
  for (const item of paired) {
    const resolvedIcon = getCidadeRoleIconKey(item.role.ability, item.role.iconKey);
    batch.update(doc(db, 'cidadeRooms', room.roomId, 'players', item.player.uid), {
      alive: true,
      disconnected: false,
      silencedRound: 0,
      voteTargetUid: '',
      mayorRevealed: false,
      eliminatedReason: '',
      eliminatedRound: 0,
      revealedRoleName: '',
      revealedTeam: '',
      revealedIconKey: '',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'cidadeRooms', room.roomId, 'secrets', item.player.uid), {
      uid: item.player.uid,
      roleId: item.role.id.slice(0, 64),
      roleName: item.role.name.slice(0, 60),
      team: item.role.team,
      ability: item.role.ability,
      iconKey: resolvedIcon,
      description: item.role.description.slice(0, 240),
      color: safeHexColorOptional(item.role.color),
      nightActionRound: 0,
      nightActionKind: 'none',
      nightTargetUid: '',
      nightNumber: 0,
      psychoChallengeRound: 0,
      psychoGuess: 0,
      usedPoisonCandy: false,
      usedSilenceCandy: false,
      usedGuardKill: false,
      usedGuardProtect: false,
      usedMayorReveal: false,
      usedPeaceDayRound: 0,
      usedManipulateRound: 0,
      hunterShotRound: 0,
      hunterTargetUid: '',
      nightReport: '',
      nightReportRound: 0,
      mafiaAllies: item.role.team === 'mafia' ? mafiaAllies : [],
      updatedAt: serverTimestamp(),
    });
  }

  const firstNightWeather = room.autoWeather ? pickRandomNightWeather() : room.nightWeather;
  const endsAtMs = Date.now() + clamp(room.nightDurationSec, 15, 600) * 1000;
  const nextMatchSeq = clamp(
    (typeof room.matchSeq === 'number' ? room.matchSeq : 0) + 1,
    1,
    1000000,
  );
  batch.update(doc(db, 'cidadeRooms', room.roomId), {
    phase: 'night',
    round: 1,
    matchSeq: nextMatchSeq,
    rolesConfig: activeRolesConfig,
    nightWeather: firstNightWeather,
    phaseEndsAtMs: endsAtMs,
    timerPaused: false,
    pausedRemainingMs: 0,
    psychopathTargetUid: '',
    peaceDayRound: 0,
    voteManipulatedRound: 0,
    pendingHunterUid: '',
    pendingHunterNextPhase: '',
    dawnSummary: '',
    announcementLog: ['🌙 A primeira noite caiu sobre a cidade. Todos dormem...'],
    winnerTeam: '',
    winnerMessage: '',
    revealedRoles: [],
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}

const recordingRankingLocks = new Set<string>();
const completedMatchRankingKeys = new Set<string>();

interface RankingOutcomeLock {
  lockKey: string;
  recordedSeq: number;
}

async function prepareCidadeRankingOutcome(params: {
  batch: ReturnType<typeof writeBatch>;
  room: CidadeRoomDoc;
  players: CidadePublicPlayer[];
  winnerUids: string[];
}): Promise<RankingOutcomeLock | null> {
  const { batch, room, players, winnerUids } = params;
  const matchSeq =
    typeof room.matchSeq === 'number' && room.matchSeq > 0 ? room.matchSeq : 1;
  const recordedSeq =
    typeof room.rankingRecordedSeq === 'number' ? room.rankingRecordedSeq : 0;
  if (recordedSeq >= matchSeq) {
    return null;
  }

  const lockKey = `${room.roomId}:${matchSeq}`;
  if (
    recordingRankingLocks.has(lockKey) ||
    completedMatchRankingKeys.has(lockKey)
  ) {
    return null;
  }

  recordingRankingLocks.add(lockKey);
  try {
    const participants = players.filter(
      (p) => p.eliminatedReason !== 'spectator',
    );
    if (participants.length === 0) {
      return { lockKey, recordedSeq: matchSeq };
    }

    const winnerSet = new Set(winnerUids);
    const nowMs = Date.now();
    const existingSnaps = await Promise.all(
      participants.map((p) => getDoc(doc(db, 'cidadeRanking', p.uid))),
    );

    participants.forEach((p, idx) => {
      const snap = existingSnaps[idx];
      const existing = snap.exists()
        ? (snap.data() as Partial<CidadeRankingEntryDoc>)
        : null;
      const prevWins =
        typeof existing?.wins === 'number' && existing.wins >= 0
          ? existing.wins
          : 0;
      const prevGames =
        typeof existing?.gamesPlayed === 'number' && existing.gamesPlayed >= 0
          ? existing.gamesPlayed
          : 0;
      const prevLastWin =
        typeof existing?.lastWinAtMs === 'number' && existing.lastWinAtMs >= 0
          ? existing.lastWinAtMs
          : 0;
      const didWin = winnerSet.has(p.uid);
      const nextDisplayName =
        (p.displayName || existing?.displayName || 'Jogador')
          .trim()
          .slice(0, 60) || 'Jogador';

      batch.set(doc(db, 'cidadeRanking', p.uid), {
        uid: p.uid,
        displayName: nextDisplayName,
        avatarPhotoUrl: safeProfilePhotoUrl(
          p.avatarPhotoUrl || existing?.avatarPhotoUrl,
        ),
        accentColor: safeHexColorOptional(
          p.accentColor || existing?.accentColor,
        ),
        wins: clamp(prevWins + (didWin ? 1 : 0), 0, 1000000),
        gamesPlayed: clamp(prevGames + 1, 0, 1000000),
        lastWinAtMs: didWin ? nowMs : prevLastWin,
        updatedAt: serverTimestamp(),
      });
    });

    return { lockKey, recordedSeq: matchSeq };
  } catch (error) {
    recordingRankingLocks.delete(lockKey);
    throw error;
  }
}

export function subscribeToCidadeRanking(
  onEntries: (entries: CidadeRankingEntryDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  const q = query(
    collection(db, 'cidadeRanking'),
    orderBy('wins', 'desc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as CidadeRankingEntryDoc)
        .filter((entry) => entry && typeof entry.uid === 'string')
        .sort((a, b) => {
          if (b.wins !== a.wins) return b.wins - a.wins;
          if (a.gamesPlayed !== b.gamesPlayed) return a.gamesPlayed - b.gamesPlayed;
          if (b.lastWinAtMs !== a.lastWinAtMs) return b.lastWinAtMs - a.lastWinAtMs;
          return a.displayName.localeCompare(b.displayName, 'pt-BR');
        });
      onEntries(list);
    },
    (error) => {
      onError?.(error);
    },
  );
}

export async function resetCidadeRankingAdmin(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre (Admin) pode zerar o ranking.');
  }
  const snap = await getDocs(collection(db, 'cidadeRanking'));
  if (snap.empty) {
    completedMatchRankingKeys.clear();
    return 0;
  }

  let deletedCount = 0;
  for (let i = 0; i < snap.docs.length; i += 400) {
    const slice = snap.docs.slice(i, i + 400);
    const batch = writeBatch(db);
    slice.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
    deletedCount += slice.length;
  }
  completedMatchRankingKeys.clear();
  return deletedCount;
}

export async function submitCidadeNightAction(params: {
  roomId: string;
  round: number;
  kind: CidadeNightActionKind;
  targetUid: string;
  nightNumber?: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(params.roomId)) return;
  const safeTarget = sanitizeId(params.targetUid);
  await updateDoc(doc(db, 'cidadeRooms', params.roomId, 'secrets', user.uid), {
    nightActionRound: params.round,
    nightActionKind: params.kind,
    nightTargetUid: safeTarget,
    nightNumber: clamp(Math.round(params.nightNumber ?? 0), 0, 6),
    updatedAt: serverTimestamp(),
  });
}

export async function submitCidadePsychoGuess(params: {
  roomId: string;
  round: number;
  guess: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(params.roomId)) return;
  await updateDoc(doc(db, 'cidadeRooms', params.roomId, 'secrets', user.uid), {
    psychoChallengeRound: params.round,
    psychoGuess: clamp(Math.round(params.guess), 1, 6),
    updatedAt: serverTimestamp(),
  });
}

export async function castCidadeVote(
  roomId: string,
  targetUid: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  const cleanTarget = targetUid === 'skip' ? 'skip' : sanitizeId(targetUid);
  await updateDoc(doc(db, 'cidadeRooms', roomId, 'players', user.uid), {
    voteTargetUid: cleanTarget,
    updatedAt: serverTimestamp(),
  });
}

export async function triggerMayorRevealSelf(roomId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  await updateDoc(doc(db, 'cidadeRooms', roomId, 'secrets', user.uid), {
    usedMayorReveal: true,
    updatedAt: serverTimestamp(),
  });
}

export async function triggerMayorPeaceDaySelf(
  roomId: string,
  round: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  await updateDoc(doc(db, 'cidadeRooms', roomId, 'secrets', user.uid), {
    usedPeaceDayRound: round,
    updatedAt: serverTimestamp(),
  });
}

export async function triggerAssassinManipulateSelf(
  roomId: string,
  round: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  await updateDoc(doc(db, 'cidadeRooms', roomId, 'secrets', user.uid), {
    usedManipulateRound: round,
    updatedAt: serverTimestamp(),
  });
}

export async function triggerHunterShotSelf(
  roomId: string,
  round: number,
  targetUid: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(roomId)) return;
  await updateDoc(doc(db, 'cidadeRooms', roomId, 'secrets', user.uid), {
    hunterShotRound: round,
    hunterTargetUid: sanitizeId(targetUid),
    updatedAt: serverTimestamp(),
  });
}

export async function applyAdminSideEffectsFromSecrets(
  room: CidadeRoomDoc,
  players: CidadePublicPlayer[],
  secrets: Record<string, CidadePlayerSecret>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return;
  if (room.phase === 'lobby' || room.phase === 'ended') return;

  const roomRef = doc(db, 'cidadeRooms', room.roomId);
  const batch = writeBatch(db);
  let hasRoomUpdate = false;
  let nextLog = [...room.announcementLog];
  const roomPatch: Record<string, unknown> = {};
  let rankingLock: RankingOutcomeLock | null = null;

  try {
    // 1. Psychopath challenge target notification during night
    if (room.phase === 'night') {
      const psychoSec = Object.values(secrets).find(
        (s) =>
          s.ability === 'psychopath' &&
          s.nightActionRound === room.round &&
          s.nightActionKind === 'psycho_challenge' &&
          s.nightTargetUid,
      );
      if (psychoSec && room.psychopathTargetUid !== psychoSec.nightTargetUid) {
        roomPatch.psychopathTargetUid = psychoSec.nightTargetUid;
        hasRoomUpdate = true;
      }
    }

    // 2. Mayor reveal announcement
    for (const p of players) {
      const sec = secrets[p.uid];
      if (p.alive && sec?.ability === 'mayor' && sec.usedMayorReveal && !p.mayorRevealed) {
        batch.update(doc(db, 'cidadeRooms', room.roomId, 'players', p.uid), {
          mayorRevealed: true,
          revealedRoleName: sec.roleName,
          revealedTeam: sec.team,
          revealedIconKey: getCidadeRoleIconKey(sec.ability, sec.iconKey),
          updatedAt: serverTimestamp(),
        });
        nextLog = [`🏛️ ${p.displayName} revelou-se como Prefeito! Seu voto agora vale por 2.`, ...nextLog].slice(0, 20);
        roomPatch.announcementLog = nextLog;
        hasRoomUpdate = true;
      }
    }

    // 3. Mayor Peace Day decree
    const mayorPeace = Object.values(secrets).find(
      (s) => s.ability === 'mayor' && s.usedPeaceDayRound === room.round,
    );
    if (mayorPeace && room.peaceDayRound !== room.round) {
      roomPatch.peaceDayRound = room.round;
      nextLog = ['🕊️ O Prefeito decretou Dia da Paz! Ninguém poderá ser morto nesta votação.', ...nextLog].slice(0, 20);
      roomPatch.announcementLog = nextLog;
      hasRoomUpdate = true;
    }

    // 4. Assassin Vote Manipulation
    const assassinManip = Object.values(secrets).find(
      (s) => s.ability === 'assassin' && s.usedManipulateRound === room.round,
    );
    if (assassinManip && room.voteManipulatedRound !== room.round) {
      roomPatch.voteManipulatedRound = room.round;
      nextLog = ['🎭 Uma influência sombria manipulou a urna desta rodada!', ...nextLog].slice(0, 20);
      roomPatch.announcementLog = nextLog;
      hasRoomUpdate = true;
    }

    // 5. Hunter final shot resolution when waiting in hunter_shot phase
    if (room.phase === 'hunter_shot' && room.pendingHunterUid) {
      const hunterSec = secrets[room.pendingHunterUid];
      if (hunterSec && hunterSec.hunterTargetUid) {
        const targetP = players.find((p) => p.uid === hunterSec.hunterTargetUid && p.alive);
        if (targetP) {
          const targetSec = secrets[targetP.uid];
          const targetIcon = getCidadeRoleIconKey(targetSec?.ability || 'civilian', targetSec?.iconKey);
          const updatedPlayers = players.map((p) =>
            p.uid === targetP.uid
              ? {
                  ...p,
                  alive: false,
                  eliminatedReason: 'hunter' as const,
                  eliminatedRound: room.round,
                  revealedRoleName: targetSec?.roleName || 'Civil',
                  revealedTeam: targetSec?.team || ('civil' as const),
                  revealedIconKey: targetIcon,
                }
              : p,
          );
          batch.update(doc(db, 'cidadeRooms', room.roomId, 'players', targetP.uid), {
            alive: false,
            eliminatedReason: 'hunter',
            eliminatedRound: room.round,
            revealedRoleName: targetSec?.roleName || 'Civil',
            revealedTeam: targetSec?.team || 'civil',
            revealedIconKey: targetIcon,
            updatedAt: serverTimestamp(),
          });
          batch.update(doc(db, 'cidadeRooms', room.roomId, 'secrets', hunterSec.uid), {
            hunterTargetUid: '',
            updatedAt: serverTimestamp(),
          });
          const shotMsg = `🏹 O Caçador disparou seu tiro final e levou ${targetP.displayName} (${targetSec?.roleName || 'Civil'}) com ele!`;
          nextLog = [shotMsg, ...nextLog].slice(0, 20);
          const victory = checkCidadeVictory(updatedPlayers, secrets);
          if (victory) {
            rankingLock = await prepareCidadeRankingOutcome({
              batch,
              room,
              players: updatedPlayers,
              winnerUids: victory.winnerUids,
            });
            roomPatch.phase = 'ended';
            roomPatch.winnerTeam = victory.winnerTeam;
            roomPatch.winnerMessage = victory.message;
            roomPatch.revealedRoles = buildRevealedRoles(updatedPlayers, secrets);
            roomPatch.pendingHunterUid = '';
            roomPatch.pendingHunterNextPhase = '';
            roomPatch.phaseEndsAtMs = 0;
            roomPatch.announcementLog = [victory.message, ...nextLog].slice(0, 20);
            if (rankingLock) {
              roomPatch.rankingRecordedSeq = rankingLock.recordedSeq;
            }
          } else if (room.pendingHunterNextPhase === 'night') {
            const nextNightWeather = room.autoWeather ? pickRandomNightWeather() : room.nightWeather;
            roomPatch.phase = 'night';
            roomPatch.round = room.round + 1;
            roomPatch.nightWeather = nextNightWeather;
            roomPatch.psychopathTargetUid = '';
            roomPatch.pendingHunterUid = '';
            roomPatch.pendingHunterNextPhase = '';
            roomPatch.phaseEndsAtMs = Date.now() + room.nightDurationSec * 1000;
            roomPatch.announcementLog = nextLog;
          } else {
            const nextDayWeather = room.autoWeather ? pickRandomDayWeather() : room.dayWeather;
            roomPatch.phase = 'day';
            roomPatch.dayWeather = nextDayWeather;
            roomPatch.pendingHunterUid = '';
            roomPatch.pendingHunterNextPhase = '';
            roomPatch.phaseEndsAtMs = Date.now() + room.dayDurationSec * 1000;
            roomPatch.announcementLog = nextLog;
          }
          hasRoomUpdate = true;
        }
      }
    } else {
      // 6. Check victory if mid-match disconnects emptied a team
      const quitVictory = checkCidadeVictory(players, secrets);
      if (quitVictory) {
        rankingLock = await prepareCidadeRankingOutcome({
          batch,
          room,
          players,
          winnerUids: quitVictory.winnerUids,
        });
        roomPatch.phase = 'ended';
        roomPatch.winnerTeam = quitVictory.winnerTeam;
        roomPatch.winnerMessage = quitVictory.message;
        roomPatch.revealedRoles = buildRevealedRoles(players, secrets);
        roomPatch.phaseEndsAtMs = 0;
        roomPatch.announcementLog = [quitVictory.message, ...nextLog].slice(0, 20);
        if (rankingLock) {
          roomPatch.rankingRecordedSeq = rankingLock.recordedSeq;
        }
        hasRoomUpdate = true;
      }
    }

    if (hasRoomUpdate) {
      batch.update(roomRef, {
        ...roomPatch,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      if (rankingLock) {
        completedMatchRankingKeys.add(rankingLock.lockKey);
      }
    }
  } finally {
    if (rankingLock) {
      recordingRankingLocks.delete(rankingLock.lockKey);
    }
  }
}

export async function advanceCidadePhaseAdmin(
  room: CidadeRoomDoc,
  players: CidadePublicPlayer[],
  secrets: Record<string, CidadePlayerSecret>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return;

  const batch = writeBatch(db);
  const roomRef = doc(db, 'cidadeRooms', room.roomId);

  if (room.phase === 'night') {
    const res = resolveCidadeNight({
      round: room.round,
      nightWeather: room.nightWeather,
      players,
      secrets,
    });

    for (const p of res.updatedPlayers) {
      batch.update(doc(db, 'cidadeRooms', room.roomId, 'players', p.uid), {
        alive: p.alive,
        silencedRound: p.silencedRound,
        voteTargetUid: '',
        eliminatedReason: p.eliminatedReason,
        eliminatedRound: p.eliminatedRound,
        revealedRoleName: p.revealedRoleName,
        revealedTeam: p.revealedTeam,
        revealedIconKey: p.revealedIconKey ?? '',
        updatedAt: serverTimestamp(),
      });
    }
    for (const sec of Object.values(res.updatedSecrets)) {
      batch.update(doc(db, 'cidadeRooms', room.roomId, 'secrets', sec.uid), {
        nightActionKind: sec.nightActionKind,
        nightTargetUid: sec.nightTargetUid,
        nightNumber: sec.nightNumber,
        psychoGuess: sec.psychoGuess,
        usedPoisonCandy: sec.usedPoisonCandy,
        usedSilenceCandy: sec.usedSilenceCandy,
        usedGuardKill: sec.usedGuardKill,
        usedGuardProtect: sec.usedGuardProtect,
        nightReport: sec.nightReport,
        nightReportRound: sec.nightReportRound,
        updatedAt: serverTimestamp(),
      });
    }

    const nextDayWeather = room.autoWeather ? pickRandomDayWeather() : room.dayWeather;
    const nextLog = [res.dawnSummary, ...room.announcementLog].slice(0, 20);

    if (res.deadHunterUid) {
      batch.update(roomRef, {
        phase: 'hunter_shot',
        dayWeather: nextDayWeather,
        psychopathTargetUid: '',
        pendingHunterUid: res.deadHunterUid,
        pendingHunterNextPhase: 'day',
        dawnSummary: res.dawnSummary,
        announcementLog: nextLog,
        phaseEndsAtMs: Date.now() + 25000,
        timerPaused: false,
        pausedRemainingMs: 0,
        updatedAt: serverTimestamp(),
      });
    } else if (res.victory) {
      const rankingLock = await prepareCidadeRankingOutcome({
        batch,
        room,
        players: res.updatedPlayers,
        winnerUids: res.victory.winnerUids,
      });
      try {
        batch.update(roomRef, {
          phase: 'ended',
          dayWeather: nextDayWeather,
          psychopathTargetUid: '',
          dawnSummary: res.dawnSummary,
          announcementLog: [res.victory.message, ...nextLog].slice(0, 20),
          winnerTeam: res.victory.winnerTeam,
          winnerMessage: res.victory.message,
          revealedRoles: buildRevealedRoles(res.updatedPlayers, res.updatedSecrets),
          ...(rankingLock ? { rankingRecordedSeq: rankingLock.recordedSeq } : {}),
          phaseEndsAtMs: 0,
          timerPaused: false,
          pausedRemainingMs: 0,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        if (rankingLock) {
          completedMatchRankingKeys.add(rankingLock.lockKey);
        }
      } finally {
        if (rankingLock) {
          recordingRankingLocks.delete(rankingLock.lockKey);
        }
      }
      return;
    } else {
      batch.update(roomRef, {
        phase: 'day',
        dayWeather: nextDayWeather,
        psychopathTargetUid: '',
        dawnSummary: res.dawnSummary,
        announcementLog: nextLog,
        phaseEndsAtMs: Date.now() + clamp(room.dayDurationSec, 15, 900) * 1000,
        timerPaused: false,
        pausedRemainingMs: 0,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return;
  }

  if (room.phase === 'day') {
    // Dia de Neve skips voting!
    if (room.dayWeather === 'snowy') {
      const nextNightWeather = room.autoWeather ? pickRandomNightWeather() : room.nightWeather;
      const msg = '🌨️ Dia de Neve: a votação foi cancelada pela nevasca. Uma nova noite começa!';
      batch.update(roomRef, {
        phase: 'night',
        round: room.round + 1,
        nightWeather: nextNightWeather,
        psychopathTargetUid: '',
        announcementLog: [msg, ...room.announcementLog].slice(0, 20),
        phaseEndsAtMs: Date.now() + clamp(room.nightDurationSec, 15, 600) * 1000,
        timerPaused: false,
        pausedRemainingMs: 0,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return;
    }

    batch.update(roomRef, {
      phase: 'voting',
      phaseEndsAtMs: Date.now() + clamp(room.votingDurationSec, 15, 600) * 1000,
      timerPaused: false,
      pausedRemainingMs: 0,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return;
  }

  if (room.phase === 'voting') {
    const res = resolveCidadeVoting({
      round: room.round,
      players,
      secrets,
      peaceDayActive: room.peaceDayRound === room.round,
      voteManipulated: room.voteManipulatedRound === room.round,
    });

    for (const p of res.updatedPlayers) {
      batch.update(doc(db, 'cidadeRooms', room.roomId, 'players', p.uid), {
        alive: p.alive,
        voteTargetUid: '',
        eliminatedReason: p.eliminatedReason,
        eliminatedRound: p.eliminatedRound,
        revealedRoleName: p.revealedRoleName,
        revealedTeam: p.revealedTeam,
        revealedIconKey: p.revealedIconKey ?? '',
        updatedAt: serverTimestamp(),
      });
    }

    const nextLog = [res.announcement, ...room.announcementLog].slice(0, 20);
    if (res.deadHunterUid) {
      batch.update(roomRef, {
        phase: 'hunter_shot',
        pendingHunterUid: res.deadHunterUid,
        pendingHunterNextPhase: 'night',
        announcementLog: nextLog,
        phaseEndsAtMs: Date.now() + 25000,
        timerPaused: false,
        pausedRemainingMs: 0,
        updatedAt: serverTimestamp(),
      });
    } else if (res.victory) {
      const rankingLock = await prepareCidadeRankingOutcome({
        batch,
        room,
        players: res.updatedPlayers,
        winnerUids: res.victory.winnerUids,
      });
      try {
        batch.update(roomRef, {
          phase: 'ended',
          winnerTeam: res.victory.winnerTeam,
          winnerMessage: res.victory.message,
          revealedRoles: buildRevealedRoles(res.updatedPlayers, secrets),
          announcementLog: [res.victory.message, ...nextLog].slice(0, 20),
          ...(rankingLock ? { rankingRecordedSeq: rankingLock.recordedSeq } : {}),
          phaseEndsAtMs: 0,
          timerPaused: false,
          pausedRemainingMs: 0,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        if (rankingLock) {
          completedMatchRankingKeys.add(rankingLock.lockKey);
        }
      } finally {
        if (rankingLock) {
          recordingRankingLocks.delete(rankingLock.lockKey);
        }
      }
      return;
    } else {
      const nextNightWeather = room.autoWeather ? pickRandomNightWeather() : room.nightWeather;
      batch.update(roomRef, {
        phase: 'night',
        round: room.round + 1,
        nightWeather: nextNightWeather,
        psychopathTargetUid: '',
        announcementLog: nextLog,
        phaseEndsAtMs: Date.now() + clamp(room.nightDurationSec, 15, 600) * 1000,
        timerPaused: false,
        pausedRemainingMs: 0,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return;
  }

  if (room.phase === 'hunter_shot') {
    const nextPhase: CidadePhase = room.pendingHunterNextPhase === 'night' ? 'night' : 'day';
    const nextRound = nextPhase === 'night' ? room.round + 1 : room.round;
    const victory = checkCidadeVictory(players, secrets);
    if (victory) {
      const rankingLock = await prepareCidadeRankingOutcome({
        batch,
        room,
        players,
        winnerUids: victory.winnerUids,
      });
      try {
        batch.update(roomRef, {
          phase: 'ended',
          pendingHunterUid: '',
          pendingHunterNextPhase: '',
          winnerTeam: victory.winnerTeam,
          winnerMessage: victory.message,
          revealedRoles: buildRevealedRoles(players, secrets),
          ...(rankingLock ? { rankingRecordedSeq: rankingLock.recordedSeq } : {}),
          phaseEndsAtMs: 0,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        if (rankingLock) {
          completedMatchRankingKeys.add(rankingLock.lockKey);
        }
      } finally {
        if (rankingLock) {
          recordingRankingLocks.delete(rankingLock.lockKey);
        }
      }
      return;
    } else {
      batch.update(roomRef, {
        phase: nextPhase,
        round: nextRound,
        pendingHunterUid: '',
        pendingHunterNextPhase: '',
        phaseEndsAtMs:
          Date.now() +
          (nextPhase === 'night' ? room.nightDurationSec : room.dayDurationSec) * 1000,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }
}

export async function resetCidadeToLobby(
  roomId: string,
  players: CidadePublicPlayer[],
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidCidadeRoomCode(roomId)) return;
  const batch = writeBatch(db);
  for (const p of players) {
    batch.update(doc(db, 'cidadeRooms', roomId, 'players', p.uid), {
      alive: true,
      disconnected: false,
      silencedRound: 0,
      voteTargetUid: '',
      mayorRevealed: false,
      eliminatedReason: '',
      eliminatedRound: 0,
      revealedRoleName: '',
      revealedTeam: '',
      revealedIconKey: '',
      updatedAt: serverTimestamp(),
    });
  }
  batch.update(doc(db, 'cidadeRooms', roomId), {
    phase: 'lobby',
    round: 0,
    phaseEndsAtMs: 0,
    timerPaused: false,
    pausedRemainingMs: 0,
    psychopathTargetUid: '',
    peaceDayRound: 0,
    voteManipulatedRound: 0,
    pendingHunterUid: '',
    pendingHunterNextPhase: '',
    dawnSummary: '',
    announcementLog: [],
    winnerTeam: '',
    winnerMessage: '',
    revealedRoles: [],
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function sendCidadeChatMessage(params: {
  roomId: string;
  channel: 'dayChat' | 'nightChat';
  senderName: string;
  senderPhotoUrl?: string;
  senderAccentColor?: string;
  text: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidCidadeRoomCode(params.roomId)) {
    throw new Error('Entre na sua conta para enviar mensagens.');
  }
  const cleanText = params.text.trim().slice(0, 400);
  if (!cleanText) return;
  const msgId = `m_${Date.now()}_${user.uid.slice(0, 8)}`;
  const path = `cidadeRooms/${params.roomId}/${params.channel}/${msgId}`;
  try {
    await setDoc(doc(db, 'cidadeRooms', params.roomId, params.channel, msgId), {
      id: msgId,
      senderUid: user.uid,
      senderName: (params.senderName || user.displayName || 'Jogador').trim().slice(0, 60) || 'Jogador',
      senderPhotoUrl: safeProfilePhotoUrl(params.senderPhotoUrl),
      senderAccentColor: safeHexColorOptional(params.senderAccentColor),
      isAdmin: isGlobalAdminUser(user),
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
