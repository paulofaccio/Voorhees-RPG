import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Camera,
  Candy,
  CloudRain,
  CloudSnow,
  Copy,
  Crosshair,
  Crown,
  Drama,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  Gavel,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  Pause,
  Play,
  Plus,
  Scale,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Skull,
  Sliders,
  Sparkles,
  Sun,
  Sword,
  Trash2,
  Trophy,
  User,
  UserPlus,
  Users,
  Vote,
  WifiOff,
  X,
} from 'lucide-react';
import { CidadeRankingModal } from './CidadeRankingModal';
import {
  CIDADE_ABILITY_LABELS,
  CIDADE_ROLE_ICON_OPTIONS,
  CIDADE_TEAM_META,
  CidadeChatMessageDoc,
  CidadeDayWeather,
  CidadeNightActionKind,
  CidadeNightWeather,
  CidadePlayerSecret,
  CidadePublicPlayer,
  CidadeRoleAbility,
  CidadeRoleConfig,
  CidadeRoleIconKey,
  CidadeRoomDoc,
  CidadeTeam,
  DAY_WEATHER_META,
  DEFAULT_GUERRA_CIVIL_ROLES,
  NIGHT_WEATHER_META,
  buildBalancedRoleCounts,
  getCidadeBalanceAssessment,
  getCidadeRoleIconKey,
  isAbilityBlockedByNightWeather,
} from '../types/cidadeDorme';
import {
  advanceCidadePhaseAdmin,
  applyAdminSideEffectsFromSecrets,
  buildCidadeInviteLink,
  castCidadeVote,
  closeCidadeRoom,
  createCidadeRoom,
  disconnectCidadePlayerMidMatch,
  isValidCidadeRoomCode,
  joinCidadeRoom,
  leaveCidadeRoom,
  resetCidadeToLobby,
  sendCidadeChatMessage,
  startCidadeMatch,
  subscribeToAllCidadeSecrets,
  subscribeToCidadeChat,
  subscribeToCidadePlayers,
  subscribeToCidadeRoom,
  subscribeToMyCidadeSecret,
  triggerAssassinManipulateSelf,
  triggerHunterShotSelf,
  triggerMayorPeaceDaySelf,
  triggerMayorRevealSelf,
  submitCidadeNightAction,
  submitCidadePsychoGuess,
  updateCidadeRoomAdmin,
} from '../services/cidadeDormeService';
import { HomeConfigDoc, UserPresenceProfile } from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

interface CidadeDormeViewProps {
  roomId: string | null;
  activeHomeRoomId: string;
  activeHomeOpen: boolean;
  currentUserId: string | null;
  displayName: string;
  avatarPhotoUrl?: string | null;
  userProfile?: UserPresenceProfile | null;
  isGlobalAdmin: boolean;
  homeConfig: HomeConfigDoc;
  onSelectRoom: (roomId: string | null) => void;
  onOpenAccount: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

interface CidadeDeathRevealItem {
  uid: string;
  round: number;
  displayName: string;
  avatarPhotoUrl: string;
  roleName: string;
  team: CidadeTeam;
  iconKey: CidadeRoleIconKey;
  reason: CidadePublicPlayer['eliminatedReason'];
}

const ABILITY_OPTIONS: CidadeRoleAbility[] = [
  'serial_killer',
  'assassin',
  'psychopath',
  'evidence_hider',
  'confectioner',
  'mayor',
  'seer',
  'hacker',
  'angel',
  'hunter',
  'companion',
  'night_watch',
  'civilian',
  'jester',
];

const DEATH_REASON_LABELS: Record<CidadePublicPlayer['eliminatedReason'], string> = {
  '': 'Eliminado da partida',
  night: 'Eliminado durante a noite',
  vote: 'Expulso pela votação da cidade',
  hunter: 'Atingido pelo tiro final do Caçador',
  psychopath: 'Caiu no desafio fatal do Psicopata',
  poison: 'Envenenado pelo doce mortal da Confeiteira',
  companion: 'Visitou uma casa perigosa na noite errada',
  quit: 'Saiu da partida',
  spectator: 'Aguardando próxima partida',
};

const RAIN_PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${((i * 37) % 104) - 2}%`,
  height: `${48 + (i % 4) * 16}px`,
  dur: `${0.85 + (i % 5) * 0.16}s`,
  delay: `${-((i * 0.27) % 1.4).toFixed(2)}s`,
}));

const SNOW_PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 31) % 100}%`,
  size: `${4 + (i % 4) * 2}px`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 12)}px`,
  dur: `${6.5 + (i % 5) * 1.4}s`,
  delay: `${-((i * 0.9) % 7).toFixed(2)}s`,
}));

const STAR_PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  left: `${(i * 23 + 7) % 98}%`,
  top: `${(i * 19 + 4) % 58}%`,
  size: `${2 + (i % 3)}px`,
  dur: `${2.8 + (i % 4) * 0.9}s`,
  delay: `${-((i * 0.7) % 4).toFixed(2)}s`,
}));

function CidadeRoleIcon({
  iconKey,
  className = 'h-4 w-4',
}: {
  iconKey: CidadeRoleIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'skull':
      return <Skull className={className} aria-hidden="true" />;
    case 'sword':
      return <Sword className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'eye_off':
      return <EyeOff className={className} aria-hidden="true" />;
    case 'candy':
      return <Candy className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'eye':
      return <Eye className={className} aria-hidden="true" />;
    case 'camera':
      return <Camera className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'crosshair':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'footprints':
      return <Footprints className={className} aria-hidden="true" />;
    case 'shield_alert':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'drama':
      return <Drama className={className} aria-hidden="true" />;
    case 'user':
    default:
      return <User className={className} aria-hidden="true" />;
  }
}

function CidadeWeatherBackdrop({
  isNight,
  weather,
}: {
  isNight: boolean;
  weather: CidadeDayWeather | CidadeNightWeather;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base Time-of-Day Sky Atmosphere */}
      {isNight ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                weather === 'rainy'
                  ? 'radial-gradient(circle at top, rgba(30, 58, 138, 0.44), rgba(2, 6, 23, 0.96) 68%)'
                  : weather === 'snowy'
                    ? 'radial-gradient(circle at top, rgba(56, 189, 248, 0.24), rgba(6, 12, 26, 0.95) 68%)'
                    : 'radial-gradient(circle at top, rgba(67, 56, 202, 0.36), rgba(4, 7, 18, 0.96) 66%)',
            }}
          />
          {weather === 'clear' && (
            <>
              <div className="bg-moon-mist absolute inset-0" />
              {STAR_PARTICLES.map((s) => (
                <span
                  key={s.id}
                  className="bg-star"
                  style={{
                    left: s.left,
                    top: s.top,
                    width: s.size,
                    height: s.size,
                    ['--dur' as string]: s.dur,
                    ['--delay' as string]: s.delay,
                  }}
                />
              ))}
              <span className="bg-shooting-star" />
            </>
          )}
        </>
      ) : (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                weather === 'rainy'
                  ? 'radial-gradient(circle at top, rgba(51, 65, 85, 0.42), rgba(15, 23, 42, 0.32) 70%)'
                  : weather === 'snowy'
                    ? 'radial-gradient(circle at top, rgba(186, 230, 253, 0.25), rgba(15, 23, 42, 0.24) 70%)'
                    : 'radial-gradient(circle at 80% 10%, rgba(251, 191, 36, 0.16), transparent 60%)',
            }}
          />
          {weather === 'sunny' && <div className="cidade-sunbeams absolute inset-0" />}
        </>
      )}

      {/* Animated Rain Layer */}
      {weather === 'rainy' && (
        <>
          {isNight && <div className="bg-storm-flash absolute inset-0" />}
          {RAIN_PARTICLES.map((r) => (
            <span
              key={r.id}
              className="bg-raindrop"
              style={{
                left: r.left,
                height: r.height,
                ['--dur' as string]: r.dur,
                ['--delay' as string]: r.delay,
              }}
            />
          ))}
        </>
      )}

      {/* Animated Snow Layer */}
      {weather === 'snowy' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(224, 242, 254, 0.08) 0%, transparent 40%, rgba(186, 230, 253, 0.08) 100%)',
            }}
          />
          {SNOW_PARTICLES.map((f) => (
            <span
              key={f.id}
              className="bg-snowflake"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                ['--drift-x' as string]: f.drift,
                ['--dur' as string]: f.dur,
                ['--delay' as string]: f.delay,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}

export function CidadeDormeView({
  roomId,
  activeHomeRoomId,
  activeHomeOpen,
  currentUserId,
  displayName,
  avatarPhotoUrl,
  userProfile,
  isGlobalAdmin,
  homeConfig,
  onSelectRoom,
  onOpenAccount,
  onBackHome,
  onToast,
}: CidadeDormeViewProps) {
  const [room, setRoom] = useState<CidadeRoomDoc | null>(null);
  const [players, setPlayers] = useState<CidadePublicPlayer[]>([]);
  const [mySecret, setMySecret] = useState<CidadePlayerSecret | null>(null);
  const [allSecrets, setAllSecrets] = useState<Record<string, CidadePlayerSecret>>({});
  const [dayChat, setDayChat] = useState<CidadeChatMessageDoc[]>([]);
  const [nightChat, setNightChat] = useState<CidadeChatMessageDoc[]>([]);
  const [loadingRoom, setLoadingRoom] = useState(false);

  const [roomTitleDraft, setRoomTitleDraft] = useState('Cidade Dorme · Guerra Civil');
  const [joinCodeDraft, setJoinCodeDraft] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [closingRoom, setClosingRoom] = useState(false);

  // Role privacy & GM spoiler shield
  const [cardHidden, setCardHidden] = useState(false);
  const [showGmSpoilers, setShowGmSpoilers] = useState(false);
  const [playAsPlayerMode, setPlayAsPlayerMode] = useState(false);
  const [confirmLeaveMatch, setConfirmLeaveMatch] = useState(false);
  const [rankingModalOpen, setRankingModalOpen] = useState(false);

  // Death reveal animation queue & sound tracking
  const [deathQueue, setDeathQueue] = useState<CidadeDeathRevealItem[]>([]);
  const aliveTrackerRef = useRef<{ roomKey: string; map: Map<string, boolean> }>({
    roomKey: '',
    map: new Map(),
  });
  const playedDeathCueRef = useRef<Set<string>>(new Set());
  const prevPhaseKeyRef = useRef<string>('');

  // Custom role editor modal/inline state
  const [roleDraft, setRoleDraft] = useState<CidadeRoleConfig | null>(null);
  const [showRoleEditorPanel, setShowRoleEditorPanel] = useState(true);

  // Night action local selection
  const [selectedNightTarget, setSelectedNightTarget] = useState('');
  const [selectedPsychoNum, setSelectedPsychoNum] = useState<number>(3);
  const [chatTab, setChatTab] = useState<'day' | 'night'>('day');
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Countdown tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  const autoAdvanceKeyRef = useRef('');

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 350);
    return () => window.clearInterval(t);
  }, []);

  // Subscribe to room & players when roomId is active
  useEffect(() => {
    if (!roomId || !currentUserId) {
      setRoom(null);
      setPlayers([]);
      setMySecret(null);
      setAllSecrets({});
      return;
    }
    setLoadingRoom(true);
    const unsubRoom = subscribeToCidadeRoom(
      roomId,
      (docData) => {
        setRoom(docData);
        setLoadingRoom(false);
      },
      () => setLoadingRoom(false),
    );
    const unsubPlayers = subscribeToCidadePlayers(roomId, setPlayers);
    const unsubMySecret = subscribeToMyCidadeSecret(roomId, currentUserId, setMySecret);
    const unsubAllSecrets = isGlobalAdmin
      ? subscribeToAllCidadeSecrets(roomId, setAllSecrets)
      : () => {};

    return () => {
      unsubRoom();
      unsubPlayers();
      unsubMySecret();
      unsubAllSecrets();
    };
  }, [roomId, currentUserId, isGlobalAdmin]);

  // Subscribe to Day & Night chats
  const canReadDayChat = Boolean(
    room &&
      currentUserId &&
      (isGlobalAdmin || players.some((p) => p.uid === currentUserId)),
  );
  const canReadNightChat = Boolean(
    room &&
      currentUserId &&
      (mySecret?.team === 'mafia' || (isGlobalAdmin && !playAsPlayerMode && showGmSpoilers)),
  );

  useEffect(() => {
    if (!roomId || !canReadDayChat) {
      setDayChat([]);
      return;
    }
    return subscribeToCidadeChat(roomId, 'dayChat', setDayChat);
  }, [roomId, canReadDayChat]);

  useEffect(() => {
    if (!roomId || !canReadNightChat) {
      setNightChat([]);
      return;
    }
    return subscribeToCidadeChat(roomId, 'nightChat', setNightChat);
  }, [roomId, canReadNightChat]);

  // Switch chat tab automatically when Night starts for Mafia
  useEffect(() => {
    if (room?.phase === 'night' && canReadNightChat) {
      setChatTab('night');
    } else if (room?.phase !== 'night') {
      setChatTab('day');
    }
  }, [room?.phase, canReadNightChat]);

  // Admin side-effect bridge (Mayor reveal, Peace Day, Assassin vote manipulation, Hunter shot, Psycho target ping)
  useEffect(() => {
    if (!isGlobalAdmin || !room || room.phase === 'lobby' || room.phase === 'ended') return;
    if (Object.keys(allSecrets).length === 0) return;
    void applyAdminSideEffectsFromSecrets(room, players, allSecrets).catch(() => {});
  }, [isGlobalAdmin, room, players, allSecrets]);

  // Admin hybrid auto-phase timer advance
  useEffect(() => {
    if (!isGlobalAdmin || !room || room.timerPaused || room.phaseEndsAtMs <= 0) return;
    if (room.phase === 'lobby' || room.phase === 'ended') return;
    const remaining = room.phaseEndsAtMs - nowMs;
    if (remaining > 0) return;

    const key = `${room.roomId}:${room.phase}:${room.round}:${room.phaseEndsAtMs}`;
    if (autoAdvanceKeyRef.current === key) return;
    autoAdvanceKeyRef.current = key;

    void advanceCidadePhaseAdmin(room, players, allSecrets).catch((err) => {
      onToast(err instanceof Error ? err.message : 'Erro ao avançar fase.');
    });
  }, [isGlobalAdmin, room, players, allSecrets, nowMs, onToast]);

  const myPlayer = useMemo(
    () => players.find((p) => p.uid === currentUserId) ?? null,
    [players, currentUserId],
  );

  const isJoined = Boolean(myPlayer);
  const amAlive = Boolean(myPlayer?.alive);
  const isSilencedNow = Boolean(
    myPlayer && room && myPlayer.silencedRound === room.round,
  );

  const remainingMs = room
    ? room.timerPaused
      ? room.pausedRemainingMs
      : room.phaseEndsAtMs > 0
        ? Math.max(0, room.phaseEndsAtMs - nowMs)
        : 0
    : 0;
  const remainingSecTotal = Math.ceil(remainingMs / 1000);
  const timerFormatted = `${String(Math.floor(remainingSecTotal / 60)).padStart(2, '0')}:${String(remainingSecTotal % 60).padStart(2, '0')}`;

  const totalDeckCards = useMemo(
    () => (room?.rolesConfig ?? []).reduce((sum, r) => sum + Math.max(0, r.count), 0),
    [room?.rolesConfig],
  );

  const balanceAssessment = useMemo(
    () => getCidadeBalanceAssessment(room?.rolesConfig ?? [], players.length),
    [room?.rolesConfig, players.length],
  );

  // Track live transitions from alive -> eliminated (non-quit/non-spectator) to show animated Death Reveal
  useEffect(() => {
    if (!room || room.phase === 'lobby') {
      aliveTrackerRef.current = { roomKey: '', map: new Map() };
      setDeathQueue([]);
      setConfirmLeaveMatch(false);
      return;
    }
    if (players.length === 0) return;

    if (aliveTrackerRef.current.roomKey !== room.roomId) {
      aliveTrackerRef.current = {
        roomKey: room.roomId,
        map: new Map(players.map((p) => [p.uid, p.alive])),
      };
      return;
    }

    const newlyDead: CidadeDeathRevealItem[] = [];
    for (const p of players) {
      const wasAlive = aliveTrackerRef.current.map.get(p.uid);
      if (
        wasAlive === true &&
        p.alive === false &&
        p.eliminatedReason !== 'quit' &&
        p.eliminatedReason !== 'spectator'
      ) {
        const safeTeam: CidadeTeam =
          p.revealedTeam === 'mafia' || p.revealedTeam === 'neutral' ? p.revealedTeam : 'civil';
        newlyDead.push({
          uid: p.uid,
          round: p.eliminatedRound || room.round,
          displayName: p.displayName,
          avatarPhotoUrl: p.avatarPhotoUrl,
          roleName: p.revealedRoleName || 'Civil',
          team: safeTeam,
          iconKey: getCidadeRoleIconKey('civilian', p.revealedIconKey),
          reason: p.eliminatedReason,
        });
      }
      aliveTrackerRef.current.map.set(p.uid, p.alive);
    }

    if (newlyDead.length > 0) {
      setDeathQueue((prev) => [...prev, ...newlyDead]);
    }
  }, [room, players]);

  // Play death reveal sound & auto-advance queued death reveals
  const activeDeathReveal = deathQueue[0] ?? null;
  useEffect(() => {
    if (!activeDeathReveal) return;
    const cueKey = `${activeDeathReveal.uid}:${activeDeathReveal.round}`;
    if (!playedDeathCueRef.current.has(cueKey)) {
      playedDeathCueRef.current.add(cueKey);
      soundEngine.playCue('damage');
    }
    const timer = window.setTimeout(() => {
      setDeathQueue((prev) => prev.slice(1));
    }, 6200);
    return () => window.clearTimeout(timer);
  }, [activeDeathReveal]);

  // Play voting alert cue when entering voting phase live
  useEffect(() => {
    if (!room) {
      prevPhaseKeyRef.current = '';
      return;
    }
    const phaseKey = `${room.roomId}:${room.phase}:${room.round}`;
    if (prevPhaseKeyRef.current && prevPhaseKeyRef.current !== phaseKey) {
      if (room.phase === 'voting') {
        soundEngine.playCue('skill_alert');
      }
    }
    prevPhaseKeyRef.current = phaseKey;
  }, [room]);

  // Check if Serial Killer is alive (for Assassin succession rule!)
  const serialKillerDead = useMemo(() => {
    if (!room || room.phase === 'lobby') return false;
    if (isGlobalAdmin && !playAsPlayerMode && Object.keys(allSecrets).length > 0) {
      const skUid = Object.values(allSecrets).find((s) => s.ability === 'serial_killer')?.uid;
      if (!skUid) return true;
      const skPlayer = players.find((p) => p.uid === skUid);
      return skPlayer ? !skPlayer.alive : true;
    }
    // Check public dead players or room allies
    const revealedSkDead = players.some(
      (p) => !p.alive && p.revealedRoleName.toLowerCase().includes('serial killer'),
    );
    if (revealedSkDead) return true;
    if (mySecret?.team === 'mafia') {
      const allySk = mySecret.mafiaAllies.find((a) =>
        a.roleName.toLowerCase().includes('serial killer'),
      );
      if (!allySk) return true;
      const allyPlayer = players.find((p) => p.uid === allySk.uid);
      return allyPlayer ? !allyPlayer.alive : true;
    }
    return false;
  }, [room, isGlobalAdmin, playAsPlayerMode, allSecrets, players, mySecret]);

  // Weather FX check
  const activeWeather =
    room?.phase === 'night'
      ? room.nightWeather
      : room?.dayWeather ?? 'sunny';

  const handleCreateRoom = async () => {
    if (!currentUserId) {
      onOpenAccount();
      return;
    }
    setCreatingRoom(true);
    try {
      const createdId = await createCidadeRoom({
        title: roomTitleDraft,
        hostName: displayName,
        currentHomeConfig: homeConfig,
      });
      onSelectRoom(createdId);
      onToast(`Sala ${createdId} criada e publicada no Início!`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Não foi possível criar a sala.');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoinByInput = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = joinCodeDraft.trim();
    if (!cleaned) return;
    const hashIdx = cleaned.indexOf('#cidade=');
    const extracted =
      hashIdx >= 0 ? decodeURIComponent(cleaned.slice(hashIdx + 8)).trim() : cleaned;
    if (!isValidCidadeRoomCode(extracted)) {
      onToast('Código da sala inválido.');
      return;
    }
    onSelectRoom(extracted);
    setJoinCodeDraft('');
  };

  const handleJoinCurrentRoom = async (asSpectator = false) => {
    if (!currentUserId) {
      onOpenAccount();
      return;
    }
    if (!room) return;
    try {
      await joinCidadeRoom(room.roomId, {
        displayName,
        avatarPhotoUrl: avatarPhotoUrl ?? '',
        accentColor: userProfile?.accentColor ?? '',
        asSpectator,
      });
      onToast(
        asSpectator
          ? 'Você entrou como Desconectado e jogará quando iniciar a próxima partida.'
          : 'Você entrou na sala de Cidade Dorme!',
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Erro ao entrar na sala.');
    }
  };

  const handleTogglePlayMode = (enablePlayer: boolean) => {
    setPlayAsPlayerMode(enablePlayer);
    if (enablePlayer) {
      setShowGmSpoilers(false);
      if (room?.phase === 'lobby' && !isJoined) {
        void handleJoinCurrentRoom(false);
      }
      onToast('Modo Jogar como Jogador ativado: papéis aleatórios e sem spoilers.');
    } else {
      onToast('Modo Narrador (Mestre) ativado.');
    }
  };

  const handleDisconnectMidMatch = async () => {
    if (!room) return;
    try {
      await disconnectCidadePlayerMidMatch(room.roomId, room.round);
      setConfirmLeaveMatch(false);
      onToast('Você saiu da partida e aparecerá como Desconectado até o próximo jogo.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Não foi possível sair da partida.');
    }
  };

  const handleCopyInvite = async () => {
    if (!room) return;
    const url = buildCidadeInviteLink(room.roomId);
    try {
      await navigator.clipboard.writeText(url);
      onToast(`Convite copiado! Código: ${room.roomId}`);
    } catch {
      onToast(`Código da sala: ${room.roomId}`);
    }
  };

  const handleSendNightAction = async (kind: CidadeNightActionKind) => {
    if (!room || !mySecret || !selectedNightTarget) return;
    try {
      await submitCidadeNightAction({
        roomId: room.roomId,
        round: room.round,
        kind,
        targetUid: selectedNightTarget,
        nightNumber: kind === 'psycho_challenge' ? selectedPsychoNum : 0,
      });
      soundEngine.playCue('dice');
      onToast('Ação secreta registrada para esta noite!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Erro ao enviar ação.');
    }
  };

  const handleSaveRoleDraft = async () => {
    if (!room || !roleDraft) return;
    const cleanName = roleDraft.name.trim().slice(0, 60);
    if (!cleanName) {
      onToast('Dê um nome ao papel.');
      return;
    }
    const cleanRole: CidadeRoleConfig = {
      ...roleDraft,
      name: cleanName,
      description: roleDraft.description.trim().slice(0, 240) || CIDADE_ABILITY_LABELS[roleDraft.ability],
      count: Math.max(0, Math.min(12, roleDraft.count)),
    };
    const exists = room.rolesConfig.some((r) => r.id === cleanRole.id);
    const nextRoles = exists
      ? room.rolesConfig.map((r) => (r.id === cleanRole.id ? cleanRole : r))
      : [...room.rolesConfig, cleanRole];
    await updateCidadeRoomAdmin(room.roomId, { rolesConfig: nextRoles });
    setRoleDraft(null);
    onToast(`Papel "${cleanRole.name}" salvo!`);
  };

  const handleSendChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!room || !chatText.trim() || sendingChat) return;
    setSendingChat(true);
    try {
      await sendCidadeChatMessage({
        roomId: room.roomId,
        channel: chatTab === 'night' ? 'nightChat' : 'dayChat',
        senderName: displayName,
        senderPhotoUrl: avatarPhotoUrl ?? '',
        senderAccentColor: userProfile?.accentColor ?? '',
        text: chatText,
      });
      setChatText('');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Não foi possível enviar mensagem.');
    } finally {
      setSendingChat(false);
    }
  };

  // Screen when no room selected yet (Início do Cidade Dorme)
  if (!roomId) {
    return (
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-4 py-8">
        <div className="theme-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao Portal
            </button>
            <div className="flex items-center gap-2.5">
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--theme-accent-text)' }}
              >
                Edição Guerra Civil
              </span>
              <button
                type="button"
                onClick={() => setRankingModalOpen(true)}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/15 px-3.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25"
              >
                <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Ranking
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="theme-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
              <Moon className="h-7 w-7 text-indigo-400 shrink-0" aria-hidden="true" />
              Cidade Dorme
            </h1>
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              Partidas de dedução social com as 14 funções da Edição Guerra Civil, papéis customizáveis, climas de Dia e Noite e chat secreto da Máfia.
            </p>
          </div>

          {!currentUserId && (
            <div className="theme-card-inset flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
              <p className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
                Entre com sua conta para participar das salas de Cidade Dorme e consultar o ranking.
              </p>
              <button
                type="button"
                onClick={onOpenAccount}
                className="touch-btn theme-btn-primary h-10 px-4 text-xs font-bold shrink-0"
              >
                Entrar / Criar Conta
              </button>
            </div>
          )}

          {/* Aba / Seção: Entrar para Jogar */}
          <section aria-label="Entrar para jogar" className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b pb-2" style={{ borderColor: 'var(--theme-divider)' }}>
              <h2 className="theme-heading text-sm font-extrabold uppercase tracking-wider flex items-center gap-2">
                <Play className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                Entrar para Jogar
              </h2>
              <span className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                Escolha uma sala ativa ou use um código
              </span>
            </div>

            {/* Active Published Room Banner */}
            {activeHomeOpen && activeHomeRoomId ? (
              <div className="rounded-xl border border-indigo-400/45 bg-indigo-500/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Sala Aberta pelo Mestre · {activeHomeRoomId}
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    A sala de Cidade Dorme está esperando jogadores!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectRoom(activeHomeRoomId)}
                  className="touch-btn flex h-11 items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] bg-indigo-500 px-5 text-xs font-bold text-white shrink-0"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Entrar na Sala
                </button>
              </div>
            ) : (
              <div className="theme-card-inset p-4 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Nenhuma sala aberta pelo Mestre no momento. Aguarde a publicação ou entre diretamente usando o código de uma sala abaixo.
              </div>
            )}

            {/* Admin Create Room */}
            {isGlobalAdmin && (
              <div className="theme-card-inset p-4 space-y-3 border border-amber-400/35">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Criar Nova Sala (Exclusivo do Mestre)</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={roomTitleDraft}
                    onChange={(e) => setRoomTitleDraft(e.target.value)}
                    maxLength={60}
                    placeholder="Nome da sala..."
                    className="theme-input h-11 flex-1 px-3 text-sm"
                  />
                  <button
                    type="button"
                    disabled={creatingRoom}
                    onClick={() => void handleCreateRoom()}
                    className="touch-btn theme-btn-primary flex h-11 items-center justify-center gap-2 px-5 text-xs font-bold whitespace-nowrap disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {creatingRoom ? 'Abrindo...' : 'Abrir Sala e Publicar'}
                  </button>
                </div>
              </div>
            )}

            {/* Join by Code */}
            <form onSubmit={handleJoinByInput} className="space-y-2">
              <label
                htmlFor="cidade-join-code"
                className="block text-xs font-semibold"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Entrar pelo código ou link da sala
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="cidade-join-code"
                  type="text"
                  value={joinCodeDraft}
                  onChange={(e) => setJoinCodeDraft(e.target.value)}
                  placeholder="Ex: CD7X9K2P ou link #cidade=..."
                  className="theme-input h-11 flex-1 px-3 text-sm"
                />
                <button
                  type="submit"
                  className="touch-btn theme-btn-ghost flex h-11 items-center justify-center gap-2 px-5 text-xs font-semibold whitespace-nowrap"
                >
                  Entrar por código
                </button>
              </div>
            </form>
          </section>
        </div>

        <CidadeRankingModal
          open={rankingModalOpen}
          currentUserId={currentUserId}
          isGlobalAdmin={isGlobalAdmin}
          onClose={() => setRankingModalOpen(false)}
          onToast={onToast}
        />
      </div>
    );
  }

  if (loadingRoom && !room) {
    return (
      <div className="relative z-10 flex min-h-dvh items-center justify-center p-4">
        <div className="theme-card p-6 text-center max-w-sm w-full">
          <p className="text-sm font-semibold">Carregando sala {roomId}...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="relative z-10 flex min-h-dvh items-center justify-center p-4">
        <div className="theme-card p-6 text-center max-w-md w-full space-y-4">
          <h2 className="theme-heading text-lg font-bold">Sala não encontrada</h2>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Esta sala pode ter sido encerrada pelo Mestre ou o código está incorreto.
          </p>
          <button
            type="button"
            onClick={() => onSelectRoom(null)}
            className="touch-btn theme-btn-primary h-10 px-4 text-xs font-bold"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const phaseLabel =
    room.phase === 'lobby'
      ? 'Aguardando Jogadores'
      : room.phase === 'night'
        ? `Noite ${room.round}`
        : room.phase === 'day'
          ? `Dia ${room.round}`
          : room.phase === 'voting'
            ? `Votação · Dia ${room.round}`
            : room.phase === 'hunter_shot'
              ? 'Tiro Final do Caçador!'
              : 'Partida Encerrada';

  const currentWeatherInfo =
    room.phase === 'night'
      ? NIGHT_WEATHER_META[room.nightWeather]
      : DAY_WEATHER_META[room.dayWeather];

  const myNightWeatherLock =
    mySecret && room.phase === 'night'
      ? isAbilityBlockedByNightWeather(
          mySecret.ability,
          room.nightWeather,
          mySecret.ability === 'assassin' && serialKillerDead ? 'kill' : undefined,
        )
      : { blocked: false, reason: '' };

  const aliveTargets = players.filter((p) => p.alive);
  const inactivePlayers = players.filter((p) => !p.alive);
  const votedAliveCount = aliveTargets.filter((p) => Boolean(p.voteTargetUid)).length;
  const voteCounts = new Map<string, number>();
  for (const p of players) {
    if (!p.alive || !p.voteTargetUid) continue;
    const weight = p.mayorRevealed ? 2 : 1;
    voteCounts.set(p.voteTargetUid, (voteCounts.get(p.voteTargetUid) ?? 0) + weight);
  }

  return (
    <div className="relative min-h-dvh px-3 sm:px-6 py-4 sm:py-6 pb-20 transition-colors duration-500">
      {/* Animated Sky & Weather Effects for Everyone */}
      <CidadeWeatherBackdrop
        isNight={room.phase === 'night'}
        weather={activeWeather}
      />

      {/* Dramatic Death Reveal Overlay */}
      {activeDeathReveal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Eliminação de ${activeDeathReveal.displayName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            className="cidade-death-reveal theme-card max-w-md w-full p-6 text-center space-y-4 border-2 shadow-2xl"
            style={{
              borderColor: CIDADE_TEAM_META[activeDeathReveal.team].border,
              boxShadow: `0 0 42px ${CIDADE_TEAM_META[activeDeathReveal.team].bg}`,
            }}
          >
            <div className="flex justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2"
                style={{
                  borderColor: CIDADE_TEAM_META[activeDeathReveal.team].border,
                  backgroundColor: CIDADE_TEAM_META[activeDeathReveal.team].bg,
                  color: CIDADE_TEAM_META[activeDeathReveal.team].color,
                }}
              >
                <CidadeRoleIcon iconKey={activeDeathReveal.iconKey} className="h-8 w-8" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-300">
                {DEATH_REASON_LABELS[activeDeathReveal.reason]}
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                {activeDeathReveal.avatarPhotoUrl ? (
                  <img
                    src={activeDeathReveal.avatarPhotoUrl}
                    alt={activeDeathReveal.displayName}
                    className="h-9 w-9 rounded-full object-cover border border-white/25"
                  />
                ) : null}
                <h2 className="theme-heading text-2xl font-black text-white">
                  {activeDeathReveal.displayName}
                </h2>
              </div>
            </div>

            <div
              className="rounded-xl border px-4 py-3 space-y-1"
              style={{
                borderColor: CIDADE_TEAM_META[activeDeathReveal.team].border,
                backgroundColor: CIDADE_TEAM_META[activeDeathReveal.team].bg,
              }}
            >
              <p className="text-[11px] uppercase tracking-wider opacity-85">
                Cargo Revelado
              </p>
              <p
                className="text-lg font-extrabold flex items-center justify-center gap-2"
                style={{ color: CIDADE_TEAM_META[activeDeathReveal.team].color }}
              >
                <CidadeRoleIcon iconKey={activeDeathReveal.iconKey} className="h-5 w-5" />
                <span>{activeDeathReveal.roleName}</span>
              </p>
              <p className="text-xs font-semibold opacity-90">
                {CIDADE_TEAM_META[activeDeathReveal.team].dot} Time {CIDADE_TEAM_META[activeDeathReveal.team].label}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDeathQueue((prev) => prev.slice(1))}
              className="touch-btn theme-btn-primary w-full h-11 text-xs font-bold"
            >
              Continuar{deathQueue.length > 1 ? ` (${deathQueue.length - 1} restante)` : ''}
            </button>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-6xl space-y-4">
        {/* Top Bar */}
        <header className="theme-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectRoom(null)}
              className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Início
            </button>
            <div className="min-w-0">
              <h1 className="theme-heading text-base sm:text-lg font-bold truncate">
                {room.title}
              </h1>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Sala {room.roomId} · {phaseLabel} · {currentWeatherInfo.emoji} {currentWeatherInfo.label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {room.phase !== 'lobby' && room.phase !== 'ended' && (
              <span
                className={`font-mono text-sm font-extrabold tabular-nums px-3 py-1.5 rounded-lg border ${
                  room.timerPaused
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                    : 'border-white/15 bg-black/40 text-white'
                }`}
              >
                {room.timerPaused ? `PAUSADO · ${timerFormatted}` : timerFormatted}
              </span>
            )}

            {isJoined && amAlive && room.phase !== 'lobby' && room.phase !== 'ended' && (
              !confirmLeaveMatch ? (
                <button
                  type="button"
                  onClick={() => setConfirmLeaveMatch(true)}
                  className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold text-red-200"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sair da Partida
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleDisconnectMidMatch()}
                    className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] bg-red-600 px-3 text-xs font-bold text-white"
                  >
                    Confirmar Saída
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmLeaveMatch(false)}
                    className="touch-btn theme-btn-ghost h-9 px-2.5 text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={() => setRankingModalOpen(true)}
              className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold text-amber-200"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              Ranking
            </button>

            <button
              type="button"
              onClick={() => void handleCopyInvite()}
              className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Convidar
            </button>

            {isGlobalAdmin && (
              <button
                type="button"
                disabled={closingRoom}
                onClick={async () => {
                  if (closingRoom) return;
                  setClosingRoom(true);
                  try {
                    await closeCidadeRoom(room.roomId, homeConfig);
                    onSelectRoom(null);
                    onToast('Sala de Cidade Dorme encerrada.');
                  } catch (err) {
                    onToast(
                      err instanceof Error
                        ? err.message
                        : 'Não foi possível encerrar a sala de Cidade Dorme.',
                    );
                  } finally {
                    setClosingRoom(false);
                  }
                }}
                className="touch-btn flex h-9 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  borderColor: 'var(--danger-border)',
                }}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {closingRoom ? 'Fechando...' : 'Fechar Sala'}
              </button>
            )}
          </div>
        </header>

        {/* Mid-Match Late-Join Spectator Prompt or Disconnected Status Banner */}
        {!isJoined && room.phase !== 'lobby' && room.phase !== 'ended' && (
          <div className="theme-card p-3.5 flex flex-wrap items-center justify-between gap-3 border border-amber-400/45 bg-amber-500/10">
            <div className="flex items-center gap-2.5 text-xs">
              <WifiOff className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-amber-200">Partida em andamento</p>
                <p className="opacity-85">
                  Você pode entrar agora como Desconectado para acompanhar e jogar quando iniciar a próxima partida.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleJoinCurrentRoom(true)}
              className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-4 text-xs font-bold shrink-0"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Entrar (Aguardar Próxima Partida)
            </button>
          </div>
        )}

        {isJoined && myPlayer?.disconnected && room.phase !== 'lobby' && (
          <div className="theme-card-inset px-4 py-3 flex items-center gap-2.5 border border-amber-400/45 bg-amber-500/10 text-xs text-amber-100">
            <WifiOff className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              <strong>Desconectado nesta partida:</strong> você saiu ou entrou com o jogo já iniciado e poderá jogar normalmente quando o Mestre iniciar outra partida.
            </span>
          </div>
        )}

        {/* Weather Banner */}
        <div
          className="theme-card-inset px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{
            borderColor:
              activeWeather === 'rainy'
                ? 'rgba(56, 189, 248, 0.45)'
                : activeWeather === 'snowy'
                  ? 'rgba(224, 242, 254, 0.5)'
                  : undefined,
          }}
        >
          <span className="flex items-center gap-2 font-semibold">
            {activeWeather === 'rainy' ? (
              <CloudRain className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
            ) : activeWeather === 'snowy' ? (
              <CloudSnow className="h-4 w-4 text-cyan-200 shrink-0" aria-hidden="true" />
            ) : room.phase === 'night' ? (
              <Moon className="h-4 w-4 text-indigo-300 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            )}
            <span>
              {currentWeatherInfo.label}:{' '}
              <span className="font-normal opacity-85">{currentWeatherInfo.effectText}</span>
            </span>
          </span>

          {room.peaceDayRound === room.round && room.round > 0 && (
            <span className="font-bold text-emerald-300">
              🕊️ Dia da Paz ativo (ninguém morre na votação!)
            </span>
          )}
          {room.voteManipulatedRound === room.round && room.round > 0 && (
            <span className="font-bold text-red-300">
              🎭 Votação manipulada nesta rodada!
            </span>
          )}
        </div>

        {/* Admin Hybrid Control Bar */}
        {isGlobalAdmin && (
          <section
            aria-label="Controle Híbrido do Mestre"
            className="theme-card p-3.5 sm:p-4 space-y-3 border border-amber-400/35"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {playAsPlayerMode
                    ? 'Jogando como Jogador (Controle de Fases Ativo)'
                    : 'Controle Híbrido do Mestre'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex rounded-lg border p-0.5"
                  style={{
                    borderColor: 'var(--theme-border)',
                    backgroundColor: 'var(--theme-surface-inset)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePlayMode(false)}
                    className={`touch-btn rounded-md px-2.5 h-7 text-[11px] font-bold transition-colors ${
                      !playAsPlayerMode ? 'theme-btn-primary' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    Narrar (Mestre)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePlayMode(true)}
                    className={`touch-btn rounded-md px-2.5 h-7 text-[11px] font-bold transition-colors ${
                      playAsPlayerMode
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    Jogar como Jogador
                  </button>
                </div>

                {!isJoined && room.phase === 'lobby' && !playAsPlayerMode && (
                  <button
                    type="button"
                    onClick={() => void handleJoinCurrentRoom()}
                    className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Participar Jogando
                  </button>
                )}

                {!playAsPlayerMode && (
                  <button
                    type="button"
                    onClick={() => setShowGmSpoilers((s) => !s)}
                    className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                  >
                    {showGmSpoilers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showGmSpoilers ? 'Ocultar Papéis (Sem Spoiler)' : 'Visão de Narrador'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Weather selectors */}
              <label className="flex items-center gap-1.5 text-xs">
                <span style={{ color: 'var(--theme-text-muted)' }}>Clima Dia:</span>
                <select
                  value={room.dayWeather}
                  onChange={(e) =>
                    void updateCidadeRoomAdmin(room.roomId, {
                      dayWeather: e.target.value as CidadeDayWeather,
                    })
                  }
                  className="theme-input h-8 px-2 text-xs"
                >
                  <option value="sunny">⛅ Ensolarado</option>
                  <option value="rainy">🌧️ Chuvoso</option>
                  <option value="snowy">🌨️ Neve (Sem Votação)</option>
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs">
                <span style={{ color: 'var(--theme-text-muted)' }}>Clima Noite:</span>
                <select
                  value={room.nightWeather}
                  onChange={(e) =>
                    void updateCidadeRoomAdmin(room.roomId, {
                      nightWeather: e.target.value as CidadeNightWeather,
                    })
                  }
                  className="theme-input h-8 px-2 text-xs"
                >
                  <option value="clear">🌙 Limpa</option>
                  <option value="rainy">🌧️ Chuvosa</option>
                  <option value="snowy">🌨️ Nevada</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() =>
                  void updateCidadeRoomAdmin(room.roomId, { autoWeather: !room.autoWeather })
                }
                className={`touch-btn flex h-8 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs font-semibold ${
                  room.autoWeather
                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                    : 'theme-btn-ghost'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Clima Auto: {room.autoWeather ? 'ON' : 'OFF'}
              </button>

              {room.phase !== 'lobby' && room.phase !== 'ended' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (room.timerPaused) {
                        void updateCidadeRoomAdmin(room.roomId, {
                          timerPaused: false,
                          phaseEndsAtMs: Date.now() + Math.max(5000, room.pausedRemainingMs),
                          pausedRemainingMs: 0,
                        });
                      } else {
                        void updateCidadeRoomAdmin(room.roomId, {
                          timerPaused: true,
                          pausedRemainingMs: Math.max(1000, room.phaseEndsAtMs - Date.now()),
                        });
                      }
                    }}
                    className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                  >
                    {room.timerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {room.timerPaused ? 'Retomar' : 'Pausar'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void updateCidadeRoomAdmin(room.roomId, {
                        phaseEndsAtMs: (room.timerPaused ? Date.now() + room.pausedRemainingMs : room.phaseEndsAtMs) + 30000,
                        pausedRemainingMs: room.timerPaused ? room.pausedRemainingMs + 30000 : 0,
                      })
                    }
                    className="touch-btn theme-btn-ghost h-8 px-2.5 text-xs font-semibold"
                  >
                    +30s
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void advanceCidadePhaseAdmin(room, players, allSecrets).catch((err) =>
                        onToast(err instanceof Error ? err.message : 'Erro ao avançar fase.'),
                      )
                    }
                    className="touch-btn theme-btn-primary flex h-8 items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {room.phase === 'night'
                      ? 'Resolver Noite -> Amanhecer'
                      : room.phase === 'day'
                        ? room.dayWeather === 'snowy'
                          ? 'Pular p/ Noite (Neve)'
                          : 'Abrir Votação'
                        : room.phase === 'voting'
                          ? 'Encerrar Votação -> Noite'
                          : 'Continuar'}
                  </button>
                </>
              )}

              {room.phase !== 'lobby' && (
                <button
                  type="button"
                  onClick={() => void resetCidadeToLobby(room.roomId, players)}
                  className="touch-btn theme-btn-ghost h-8 px-2.5 text-xs font-semibold"
                >
                  Reiniciar no Lobby
                </button>
              )}
            </div>
          </section>
        )}

        {/* Announcements / Dawn Summary */}
        {room.announcementLog.length > 0 && room.phase !== 'lobby' && (
          <section className="theme-card p-3.5 sm:p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-accent-text)' }}>
              Crônica da Cidade
            </p>
            <p className="text-sm font-semibold text-white">{room.announcementLog[0]}</p>
            {room.announcementLog.length > 1 && (
              <details className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                <summary className="cursor-pointer hover:underline">
                  Ver acontecimentos anteriores ({room.announcementLog.length - 1})
                </summary>
                <ul className="mt-1.5 space-y-1 list-disc pl-4">
                  {room.announcementLog.slice(1, 8).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {/* Ended Victory Banner */}
        {room.phase === 'ended' && (
          <section
            className="theme-card p-5 space-y-4 border-2"
            style={{
              borderColor:
                room.winnerTeam === 'mafia'
                  ? 'rgba(239, 68, 68, 0.7)'
                  : room.winnerTeam === 'neutral'
                    ? 'rgba(234, 179, 8, 0.7)'
                    : 'rgba(16, 185, 129, 0.7)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80">
                  Fim de Partida
                </p>
                <h2 className="theme-heading text-xl sm:text-2xl font-extrabold mt-0.5">
                  {room.winnerMessage || 'Partida Encerrada!'}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRankingModalOpen(true)}
                  className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/15 px-3.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25"
                >
                  <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  Ver Ranking
                </button>
                {isGlobalAdmin && (
                  <button
                    type="button"
                    onClick={() => void resetCidadeToLobby(room.roomId, players)}
                    className="touch-btn theme-btn-primary h-10 px-4 text-xs font-bold"
                  >
                    Nova Partida (Mesmos Jogadores)
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {room.revealedRoles.map((r) => {
                const tm = CIDADE_TEAM_META[r.team];
                const iconKey = getCidadeRoleIconKey('civilian', r.iconKey);
                return (
                  <div
                    key={r.uid}
                    className="theme-card-inset flex items-center gap-2.5 px-3 py-2 text-xs"
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                      style={{
                        borderColor: tm.border,
                        backgroundColor: tm.bg,
                        color: tm.color,
                      }}
                    >
                      <CidadeRoleIcon iconKey={iconKey} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold truncate">
                        {r.displayName} {!r.alive ? '· Eliminado' : ''}
                      </p>
                      <p className="truncate font-semibold" style={{ color: tm.color }}>
                        {tm.dot} {r.roleName}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Prominent Voting / Snow No-Vote Alert Banner */}
        {room.phase === 'voting' && (
          <section
            role="status"
            aria-live="polite"
            className="cidade-vote-alert rounded-xl border-2 border-amber-400/80 bg-amber-500/20 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/25 text-amber-200 border border-amber-300/50">
                <BellRing className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-amber-100">
                  Hora da Votação!
                </h2>
                <p className="text-xs text-amber-100/90">
                  Escolha abaixo um dos {aliveTargets.length} jogadores vivos para expulsar ou pule a votação.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums text-amber-100">
              <span>
                Votos: {votedAliveCount}/{aliveTargets.length} vivos
              </span>
              <span>· {timerFormatted}</span>
            </div>
          </section>
        )}

        {room.phase === 'day' && room.dayWeather === 'snowy' && (
          <section className="rounded-xl border border-cyan-300/50 bg-cyan-950/55 px-4 py-3 flex items-center gap-2.5 text-xs text-cyan-100">
            <CloudSnow className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
            <span>
              <strong>Dia de Neve — Sem Votação:</strong> por causa da nevasca, não haverá votação nesta rodada. Aproveitem para debater antes da próxima noite.
            </span>
          </section>
        )}

        {/* Psychopath 1..6 Target Challenge Alert */}
        {room.phase === 'night' &&
          room.psychopathTargetUid === currentUserId &&
          amAlive &&
          mySecret && (
            <section className="rounded-xl border-2 border-red-500/75 bg-red-950/60 p-4 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-red-200">
                <Flame className="h-5 w-5 text-red-400 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider">
                    Desafio do Psicopata!
                  </h2>
                  <p className="text-xs text-red-100/85">
                    Você foi escolhido nesta noite! Escolha um número de 1 a 6 — se coincidir com o número secreto do Psicopata, você morre ao amanhecer.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((num) => {
                  const chosen =
                    mySecret.psychoChallengeRound === room.round &&
                    mySecret.psychoGuess === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() =>
                        void submitCidadePsychoGuess({
                          roomId: room.roomId,
                          round: room.round,
                          guess: num,
                        }).then(() => onToast(`Número ${num} enviado!`))
                      }
                      className={`touch-btn h-12 rounded-xl font-mono text-lg font-black border transition-transform active:scale-95 ${
                        chosen
                          ? 'bg-red-500 text-white border-white'
                          : 'bg-black/45 text-red-100 border-red-400/40 hover:bg-red-500/25'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

        {/* Hunter Final Shot Modal/Banner */}
        {room.phase === 'hunter_shot' &&
          room.pendingHunterUid === currentUserId &&
          mySecret && (
            <section className="rounded-xl border-2 border-emerald-400/80 bg-emerald-950/60 p-4 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-emerald-200">
                <Crosshair className="h-5 w-5 text-emerald-300 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider">
                    Tiro Final do Caçador!
                  </h2>
                  <p className="text-xs text-emerald-100/85">
                    Você caiu, mas pode escolher um jogador vivo para levar com você antes que a partida continue:
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {aliveTargets.map((t) => (
                  <button
                    key={t.uid}
                    type="button"
                    onClick={() =>
                      void triggerHunterShotSelf(room.roomId, room.round, t.uid)
                    }
                    className="touch-btn rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/35"
                  >
                    🏹 Levar {t.displayName}
                  </button>
                ))}
              </div>
            </section>
          )}

        {/* Main 2-Column Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left / Primary Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* LOBBY: Players + Join + Custom Role Editor */}
            {room.phase === 'lobby' && (
              <>
                <section className="theme-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="theme-heading text-sm font-bold flex items-center gap-2">
                      <Users className="h-4 w-4" aria-hidden="true" />
                      Jogadores na Sala ({players.length})
                    </h2>
                    {!isJoined ? (
                      <button
                        type="button"
                        onClick={() => void handleJoinCurrentRoom()}
                        className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-4 text-xs font-bold"
                      >
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Entrar na Partida
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void leaveCidadeRoom(room.roomId)}
                        className="touch-btn theme-btn-ghost h-9 px-3 text-xs font-semibold"
                      >
                        Sair da Sala
                      </button>
                    )}
                  </div>

                  {players.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      Nenhum jogador entrou ainda. Compartilhe o código <strong>{room.roomId}</strong> ou peça para entrarem pelo Início!
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {players.map((p) => (
                        <div
                          key={p.uid}
                          className="theme-card-inset flex items-center justify-between gap-2 px-2.5 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="block truncate font-semibold">
                              {p.displayName}
                              {p.uid === currentUserId ? ' (Você)' : ''}
                            </span>
                            {p.disconnected && (
                              <span className="block text-[10px] text-amber-300">
                                Desconectado (entra na próxima)
                              </span>
                            )}
                          </div>
                          {isGlobalAdmin && (
                            <button
                              type="button"
                              onClick={() => void leaveCidadeRoom(room.roomId, p.uid)}
                              title={`Remover ${p.displayName}`}
                              className="opacity-60 hover:opacity-100 text-red-300 shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Role Deck & Balance Meter & Custom Role Editor */}
                <section className="theme-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="theme-heading text-sm font-bold flex items-center gap-2">
                        <Sliders className="h-4 w-4" aria-hidden="true" />
                        {isGlobalAdmin && playAsPlayerMode
                          ? `Sorteio Aleatório Automático (${players.length} jogadores)`
                          : `Baralho de Funções (${totalDeckCards}/${players.length} cartas)`}
                      </h2>
                      <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                        Edição Guerra Civil ·{' '}
                        {isGlobalAdmin
                          ? playAsPlayerMode
                            ? 'Papéis diversos serão atribuídos aleatoriamente ao começar — sem revelar a lista antes!'
                            : 'Edite funções ou deixe o sorteio auto-balancear para os jogadores ativos.'
                          : 'Configurado pelo Mestre para esta partida.'}
                      </p>
                    </div>

                    {!(isGlobalAdmin && playAsPlayerMode) && (
                      <button
                        type="button"
                        onClick={() => setShowRoleEditorPanel((s) => !s)}
                        className="touch-btn theme-btn-ghost h-8 px-2.5 text-xs font-semibold"
                      >
                        {showRoleEditorPanel ? 'Recolher' : 'Expandir'}
                      </button>
                    )}
                  </div>

                  {isGlobalAdmin && playAsPlayerMode && (
                    <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-xs text-emerald-100 leading-relaxed">
                      <strong>Modo Jogar como Jogador ativo:</strong> ao iniciar a partida, o jogo sorteia sozinho papéis diversos e equilibrados entre todos os participantes (inclusive você), sem spoilers, mantendo os botões de avançar fase disponíveis para você conduzir o ritmo do jogo.
                    </div>
                  )}

                  {/* Máfia x Civis Balance Meter */}
                  <div className="theme-card-inset p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 font-bold">
                        <Scale className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                        Termômetro de Equilíbrio (Máfia × Civis)
                      </span>
                      <span
                        className="font-bold"
                        style={{
                          color:
                            balanceAssessment.status === 'balanced'
                              ? '#6ee7b7'
                              : balanceAssessment.status === 'no_mafia' ||
                                  balanceAssessment.status === 'no_civil'
                                ? '#fca5a5'
                                : '#fcd34d',
                        }}
                      >
                        {balanceAssessment.label}
                      </span>
                    </div>

                    {/* Proportional 3-segment meter */}
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/45 flex">
                      {balanceAssessment.totalCards > 0 && (
                        <>
                          <div
                            className="h-full bg-red-500 transition-all duration-300"
                            style={{
                              width: `${(balanceAssessment.mafiaCount / balanceAssessment.totalCards) * 100}%`,
                            }}
                          />
                          <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{
                              width: `${(balanceAssessment.civilCount / balanceAssessment.totalCards) * 100}%`,
                            }}
                          />
                          <div
                            className="h-full bg-amber-400 transition-all duration-300"
                            style={{
                              width: `${(balanceAssessment.neutralCount / balanceAssessment.totalCards) * 100}%`,
                            }}
                          />
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                      <span>
                        🔴 Máfia: <strong>{balanceAssessment.mafiaCount}</strong> · 🟢 Civis:{' '}
                        <strong>{balanceAssessment.civilCount}</strong> · 🟡 Neutros:{' '}
                        <strong>{balanceAssessment.neutralCount}</strong>
                      </span>
                      <span style={{ color: 'var(--theme-text-muted)' }}>
                        Ideal p/ {Math.max(3, players.length)} ativos:{' '}
                        <strong>{balanceAssessment.idealMafia} Máfia(s)</strong>
                      </span>
                    </div>
                    <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                      {balanceAssessment.hint}
                    </p>
                  </div>

                  {isGlobalAdmin && !playAsPlayerMode && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const balanced = buildBalancedRoleCounts(
                            room.rolesConfig,
                            players.length,
                          );
                          void updateCidadeRoomAdmin(room.roomId, { rolesConfig: balanced });
                          onToast(`Baralho balanceado para ${Math.max(3, players.length)} jogadores!`);
                        }}
                        className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Balancear p/ {players.length}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const id = `custom_${Date.now().toString(36)}`;
                          setRoleDraft({
                            id,
                            name: 'Nova Função',
                            team: 'civil',
                            ability: 'civilian',
                            iconKey: 'user',
                            description: 'Descreva o papel secreto deste personagem...',
                            color: '#10b981',
                            count: 1,
                            isCustom: true,
                          });
                        }}
                        className="touch-btn theme-btn-primary flex h-8 items-center gap-1 px-3 text-xs font-bold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Novo Papel
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void updateCidadeRoomAdmin(room.roomId, {
                            rolesConfig: DEFAULT_GUERRA_CIVIL_ROLES,
                          })
                        }
                        className="touch-btn theme-btn-ghost h-8 px-2.5 text-xs font-semibold"
                      >
                        Restaurar 14 Padrões
                      </button>
                    </div>
                  )}

                  {/* Inline Custom Role Form */}
                  {isGlobalAdmin && !playAsPlayerMode && roleDraft && (
                    <div className="theme-card-inset p-3.5 space-y-2.5 border border-amber-400/45">
                      <p className="text-xs font-bold text-amber-300">
                        {room.rolesConfig.some((r) => r.id === roleDraft.id)
                          ? `Editando: ${roleDraft.name}`
                          : 'Criar Novo Papel Personalizado'}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={roleDraft.name}
                          maxLength={60}
                          onChange={(e) =>
                            setRoleDraft((d) => (d ? { ...d, name: e.target.value } : d))
                          }
                          placeholder="Nome do papel"
                          className="theme-input h-9 px-2.5 text-xs"
                        />
                        <select
                          value={roleDraft.team}
                          onChange={(e) =>
                            setRoleDraft((d) =>
                              d ? { ...d, team: e.target.value as CidadeTeam } : d,
                            )
                          }
                          className="theme-input h-9 px-2 text-xs"
                        >
                          <option value="mafia">🔴 Máfia</option>
                          <option value="civil">🟢 Civil</option>
                          <option value="neutral">🟡 Neutro / Bobo</option>
                        </select>
                        <select
                          value={roleDraft.ability}
                          onChange={(e) =>
                            setRoleDraft((d) =>
                              d ? { ...d, ability: e.target.value as CidadeRoleAbility } : d,
                            )
                          }
                          className="theme-input h-9 px-2 text-xs"
                        >
                          {ABILITY_OPTIONS.map((ab) => (
                            <option key={ab} value={ab}>
                              {CIDADE_ABILITY_LABELS[ab].slice(0, 48)}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/30">
                            <CidadeRoleIcon
                              iconKey={getCidadeRoleIconKey(roleDraft.ability, roleDraft.iconKey)}
                              className="h-4 w-4"
                            />
                          </span>
                          <select
                            value={getCidadeRoleIconKey(roleDraft.ability, roleDraft.iconKey)}
                            onChange={(e) =>
                              setRoleDraft((d) =>
                                d ? { ...d, iconKey: e.target.value as CidadeRoleIconKey } : d,
                              )
                            }
                            className="theme-input h-9 flex-1 px-2 text-xs"
                          >
                            {CIDADE_ROLE_ICON_OPTIONS.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <textarea
                        value={roleDraft.description}
                        maxLength={240}
                        rows={2}
                        onChange={(e) =>
                          setRoleDraft((d) =>
                            d ? { ...d, description: e.target.value } : d,
                          )
                        }
                        placeholder="Descrição privada que aparece na carta do jogador..."
                        className="theme-input w-full px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs">
                          <span>Cor:</span>
                          <input
                            type="color"
                            value={roleDraft.color || '#10b981'}
                            onChange={(e) =>
                              setRoleDraft((d) => (d ? { ...d, color: e.target.value } : d))
                            }
                            className="h-7 w-10 rounded cursor-pointer"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRoleDraft(null);
                            }}
                            className="touch-btn theme-btn-ghost h-8 px-3 text-xs font-semibold"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSaveRoleDraft()}
                            className="touch-btn theme-btn-primary h-8 px-3 text-xs font-bold"
                          >
                            Salvar Papel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {showRoleEditorPanel && !(isGlobalAdmin && playAsPlayerMode) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
                      {room.rolesConfig.map((r) => {
                        const tm = CIDADE_TEAM_META[r.team];
                        const iconKey = getCidadeRoleIconKey(r.ability, r.iconKey);
                        if (!isGlobalAdmin && r.count <= 0) return null;
                        return (
                          <div
                            key={r.id}
                            className="theme-card-inset p-2.5 flex items-center justify-between gap-2"
                            style={{
                              opacity: r.count > 0 ? 1 : 0.62,
                              borderColor: r.count > 0 ? tm.border : undefined,
                            }}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                                style={{
                                  borderColor: tm.border,
                                  backgroundColor: tm.bg,
                                  color: tm.color,
                                }}
                              >
                                <CidadeRoleIcon iconKey={iconKey} className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate" style={{ color: tm.color }}>
                                  {r.name}
                                </p>
                                <p className="text-[10px] line-clamp-2" style={{ color: 'var(--theme-text-muted)' }}>
                                  {r.description}
                                </p>
                              </div>
                            </div>

                            {isGlobalAdmin ? (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRoleDraft({ ...r });
                                  }}
                                  className="touch-btn theme-btn-ghost h-7 px-1.5 text-[10px]"
                                  title="Editar função"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = room.rolesConfig.map((x) =>
                                      x.id === r.id
                                        ? { ...x, count: Math.max(0, x.count - 1) }
                                        : x,
                                    );
                                    void updateCidadeRoomAdmin(room.roomId, { rolesConfig: next });
                                  }}
                                  className="touch-btn theme-btn-ghost h-7 w-7 text-xs font-bold"
                                >
                                  -
                                </button>
                                <span className="font-mono text-xs font-bold w-5 text-center tabular-nums">
                                  {r.count}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = room.rolesConfig.map((x) =>
                                      x.id === r.id
                                        ? { ...x, count: Math.min(12, x.count + 1) }
                                        : x,
                                    );
                                    void updateCidadeRoomAdmin(room.roomId, { rolesConfig: next });
                                  }}
                                  className="touch-btn theme-btn-ghost h-7 w-7 text-xs font-bold"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <span className="font-mono text-xs font-bold px-2 tabular-nums">
                                ×{r.count}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {isGlobalAdmin && (
                    <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--theme-divider)' }}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <label className="flex items-center gap-1">
                            <span>Noite(s):</span>
                            <input
                              type="number"
                              min={15}
                              max={600}
                              value={room.nightDurationSec}
                              onChange={(e) =>
                                void updateCidadeRoomAdmin(room.roomId, {
                                  nightDurationSec: Math.max(15, Math.min(600, Number(e.target.value) || 75)),
                                })
                              }
                              className="theme-input h-8 w-16 px-2 text-xs tabular-nums"
                            />
                          </label>
                          <label className="flex items-center gap-1">
                            <span>Dia(s):</span>
                            <input
                              type="number"
                              min={15}
                              max={900}
                              value={room.dayDurationSec}
                              onChange={(e) =>
                                void updateCidadeRoomAdmin(room.roomId, {
                                  dayDurationSec: Math.max(15, Math.min(900, Number(e.target.value) || 120)),
                                })
                              }
                              className="theme-input h-8 w-16 px-2 text-xs tabular-nums"
                            />
                          </label>
                          <label className="flex items-center gap-1">
                            <span>Voto(s):</span>
                            <input
                              type="number"
                              min={15}
                              max={600}
                              value={room.votingDurationSec}
                              onChange={(e) =>
                                void updateCidadeRoomAdmin(room.roomId, {
                                  votingDurationSec: Math.max(15, Math.min(600, Number(e.target.value) || 60)),
                                })
                              }
                              className="theme-input h-8 w-16 px-2 text-xs tabular-nums"
                            />
                          </label>
                        </div>

                        <button
                          type="button"
                          disabled={players.length < 3}
                          onClick={() =>
                            void startCidadeMatch(room, players, {
                              randomizeDiverseRoles: playAsPlayerMode,
                            }).catch((err) =>
                              onToast(err instanceof Error ? err.message : 'Erro ao iniciar.'),
                            )
                          }
                          className="touch-btn theme-btn-primary flex h-11 items-center gap-2 px-5 text-xs font-bold disabled:opacity-45"
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                          {playAsPlayerMode
                            ? `Sortear Papéis Aleatórios (${players.length} ativos)`
                            : totalDeckCards === players.length
                              ? `Sortear Papéis e Começar (${players.length} ativos)`
                              : `Sortear e Auto-Balancear (${players.length} ativos)`}
                        </button>
                      </div>

                      {!playAsPlayerMode && players.length >= 3 && totalDeckCards !== players.length && (
                        <p className="text-[11px] text-amber-200/90">
                          O baralho tem {totalDeckCards} cartas para {players.length} jogadores — ao iniciar, os papéis serão sorteados com balanceamento automático apenas entre os jogadores presentes.
                        </p>
                      )}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ACTIVE MATCH: Secret Role Card */}
            {room.phase !== 'lobby' && mySecret && (
              <section
                className="theme-card p-4 space-y-2.5 border"
                style={{
                  borderColor: cardHidden ? undefined : CIDADE_TEAM_META[mySecret.team].border,
                  backgroundColor: cardHidden ? undefined : CIDADE_TEAM_META[mySecret.team].bg,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Sua Carta Secreta {!amAlive ? '· Eliminado' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardHidden((h) => !h)}
                    className="touch-btn theme-btn-ghost flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold"
                  >
                    {cardHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {cardHidden ? 'Revelar' : 'Ocultar'}
                  </button>
                </div>

                {!cardHidden ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: CIDADE_TEAM_META[mySecret.team].border,
                          backgroundColor: 'rgba(0, 0, 0, 0.28)',
                          color: CIDADE_TEAM_META[mySecret.team].color,
                        }}
                      >
                        <CidadeRoleIcon
                          iconKey={getCidadeRoleIconKey(mySecret.ability, mySecret.iconKey)}
                          className="h-5 w-5"
                        />
                      </div>
                      <div>
                        <span className="text-lg font-extrabold block leading-tight">
                          {mySecret.roleName}
                        </span>
                        <span className="text-xs opacity-85">
                          {CIDADE_TEAM_META[mySecret.team].dot} Time {CIDADE_TEAM_META[mySecret.team].label}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">
                      {mySecret.description}
                    </p>
                    <p className="text-[11px] font-semibold opacity-80">
                      Objetivo: {CIDADE_TEAM_META[mySecret.team].goal}
                    </p>

                    {mySecret.team === 'mafia' && mySecret.mafiaAllies.length > 0 && (
                      <div className="rounded-lg bg-black/30 px-3 py-2 text-xs">
                        <span className="font-bold text-red-200">Companheiros de Máfia: </span>
                        {mySecret.mafiaAllies
                          .map((a) => `${a.name} (${a.roleName})`)
                          .join(', ')}
                      </div>
                    )}

                    {mySecret.nightReport && (
                      <div className="rounded-lg border border-sky-400/40 bg-sky-950/50 px-3 py-2 text-xs text-sky-100">
                        <strong>Último Relatório Privado:</strong> {mySecret.nightReport}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    Carta oculta para proteger contra olhares próximos.
                  </p>
                )}
              </section>
            )}

            {/* ACTIVE NIGHT ACTION PANEL */}
            {room.phase === 'night' && mySecret && amAlive && (
              <section className="theme-card p-4 space-y-3">
                <h2 className="theme-heading text-sm font-bold flex items-center gap-2">
                  <Moon className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                  Sua Ação da Noite ({mySecret.roleName})
                </h2>

                {myNightWeatherLock.blocked ? (
                  <div className="rounded-xl border border-sky-400/45 bg-sky-500/15 p-3 text-xs text-sky-100">
                    {myNightWeatherLock.reason}
                  </div>
                ) : mySecret.ability === 'civilian' ||
                  mySecret.ability === 'jester' ||
                  mySecret.ability === 'mayor' ||
                  mySecret.ability === 'hunter' ||
                  (mySecret.ability === 'assassin' && !serialKillerDead) ? (
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    {mySecret.ability === 'assassin'
                      ? 'Enquanto o Serial Killer estiver vivo, seu poder é manipular uma votação durante o Dia! Você pode conversar no Chat Secreto da Máfia agora.'
                      : 'Você não possui ação ativa esta noite. Aguarde o amanhecer.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {mySecret.nightActionRound === room.round && mySecret.nightTargetUid && (
                      <div className="rounded-lg border border-indigo-400/45 bg-indigo-500/15 px-3 py-2 text-xs text-indigo-100">
                        Alvo atual selecionado:{' '}
                        <strong>
                          {players.find((p) => p.uid === mySecret.nightTargetUid)?.displayName || 'Jogador'}
                        </strong>
                        {mySecret.ability === 'psychopath' && mySecret.nightNumber > 0
                          ? ` · Número secreto: ${mySecret.nightNumber}`
                          : ''}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {aliveTargets
                        .filter((t) =>
                          mySecret.ability === 'angel' || mySecret.ability === 'night_watch'
                            ? true
                            : t.uid !== currentUserId,
                        )
                        .map((t) => {
                          const selected = selectedNightTarget === t.uid;
                          return (
                            <button
                              key={t.uid}
                              type="button"
                              onClick={() => setSelectedNightTarget(t.uid)}
                              className={`touch-btn rounded-xl border px-3 py-2.5 text-xs font-bold text-left truncate ${
                                selected
                                  ? 'border-indigo-400 bg-indigo-500/25 text-white'
                                  : 'theme-card-inset hover:border-white/30'
                              }`}
                            >
                              {t.displayName}
                              {t.uid === currentUserId ? ' (Você)' : ''}
                            </button>
                          );
                        })}
                    </div>

                    {mySecret.ability === 'psychopath' && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span>Número secreto (1 a 6):</span>
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setSelectedPsychoNum(n)}
                            className={`touch-btn h-8 w-8 rounded-lg font-mono font-bold border ${
                              selectedPsychoNum === n
                                ? 'bg-red-500 text-white border-white'
                                : 'theme-btn-ghost'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {(mySecret.ability === 'serial_killer' ||
                        (mySecret.ability === 'assassin' && serialKillerDead)) && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('kill')}
                          className="touch-btn rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                        >
                          🔪 Eliminar Alvo
                        </button>
                      )}

                      {mySecret.ability === 'psychopath' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('psycho_challenge')}
                          className="touch-btn rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                        >
                          🎲 Enviar Desafio (Nº {selectedPsychoNum})
                        </button>
                      )}

                      {mySecret.ability === 'evidence_hider' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('silence')}
                          className="touch-btn rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                        >
                          🤫 Silenciar Alvo
                        </button>
                      )}

                      {mySecret.ability === 'confectioner' && (
                        <>
                          <button
                            type="button"
                            disabled={!selectedNightTarget || mySecret.usedPoisonCandy}
                            onClick={() => void handleSendNightAction('poison_candy')}
                            className="touch-btn rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                          >
                            🍬 Doce Envenenado ({mySecret.usedPoisonCandy ? 'Usado' : '1x'})
                          </button>
                          <button
                            type="button"
                            disabled={!selectedNightTarget || mySecret.usedSilenceCandy}
                            onClick={() => void handleSendNightAction('silence_candy')}
                            className="touch-btn rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                          >
                            🍭 Doce Silenciador ({mySecret.usedSilenceCandy ? 'Usado' : '1x'})
                          </button>
                        </>
                      )}

                      {mySecret.ability === 'seer' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('investigate')}
                          className="touch-btn theme-btn-primary px-4 py-2.5 text-xs font-bold disabled:opacity-45"
                        >
                          🔮 Investigar Cargo
                        </button>
                      )}

                      {mySecret.ability === 'hacker' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('camera')}
                          className="touch-btn theme-btn-primary px-4 py-2.5 text-xs font-bold disabled:opacity-45"
                        >
                          📷 Instalar Câmera
                        </button>
                      )}

                      {mySecret.ability === 'angel' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('protect')}
                          className="touch-btn rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                        >
                          🛡️ Proteger Alvo
                        </button>
                      )}

                      {mySecret.ability === 'companion' && (
                        <button
                          type="button"
                          disabled={!selectedNightTarget}
                          onClick={() => void handleSendNightAction('visit')}
                          className="touch-btn theme-btn-primary px-4 py-2.5 text-xs font-bold disabled:opacity-45"
                        >
                          🚪 Visitar Jogador
                        </button>
                      )}

                      {mySecret.ability === 'night_watch' && (
                        <>
                          <button
                            type="button"
                            disabled={!selectedNightTarget || mySecret.usedGuardProtect}
                            onClick={() => void handleSendNightAction('guard_protect')}
                            className="touch-btn rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                          >
                            🛡️ Proteger ({mySecret.usedGuardProtect ? 'Usado' : '1x'})
                          </button>
                          <button
                            type="button"
                            disabled={!selectedNightTarget || mySecret.usedGuardKill}
                            onClick={() => void handleSendNightAction('guard_kill')}
                            className="touch-btn rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                          >
                            ⚔️ Matar ({mySecret.usedGuardKill ? 'Usado' : '1x'})
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* DAY / VOTING SPECIAL POWERS (Mayor & Assassin) */}
            {(room.phase === 'day' || room.phase === 'voting') && mySecret && amAlive && (
              <>
                {mySecret.ability === 'mayor' && (
                  <section className="theme-card p-4 flex flex-wrap items-center gap-2 border border-emerald-400/40">
                    <Crown className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-emerald-200 mr-auto">
                      Poderes de Prefeito:
                    </span>
                    <button
                      type="button"
                      disabled={mySecret.usedMayorReveal}
                      onClick={() =>
                        void triggerMayorRevealSelf(room.roomId).then(() =>
                          onToast('Você anunciou ser o Prefeito! Seu voto vale por 2.'),
                        )
                      }
                      className="touch-btn rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-45"
                    >
                      {mySecret.usedMayorReveal ? 'Prefeito Anunciado (Voto x2)' : 'Anunciar Prefeito (Voto x2)'}
                    </button>
                    <button
                      type="button"
                      disabled={mySecret.usedPeaceDayRound > 0}
                      onClick={() =>
                        void triggerMayorPeaceDaySelf(room.roomId, room.round).then(() =>
                          onToast('Dia da Paz decretado! Ninguém morrerá hoje.'),
                        )
                      }
                      className="touch-btn theme-btn-ghost px-3 py-2 text-xs font-semibold disabled:opacity-45"
                    >
                      {mySecret.usedPeaceDayRound > 0 ? 'Dia da Paz (Usado)' : '🕊️ Decretar Dia da Paz (1x)'}
                    </button>
                  </section>
                )}

                {mySecret.ability === 'assassin' && room.phase === 'voting' && (
                  <section className="theme-card p-4 flex flex-wrap items-center justify-between gap-2 border border-red-400/40">
                    <span className="text-xs font-bold text-red-200">
                      🎭 Assassino: anule a expulsão desta votação!
                    </span>
                    <button
                      type="button"
                      disabled={mySecret.usedManipulateRound > 0}
                      onClick={() =>
                        void triggerAssassinManipulateSelf(room.roomId, room.round).then(() =>
                          onToast('Manipulação da urna ativada para esta votação!'),
                        )
                      }
                      className="touch-btn rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-45"
                    >
                      {mySecret.usedManipulateRound > 0
                        ? 'Manipulação Usada'
                        : 'Manipular Votação (1x)'}
                    </button>
                  </section>
                )}
              </>
            )}

            {/* ALIVE (VOTABLE) / ELIMINATED & DISCONNECTED BOARD */}
            {room.phase !== 'lobby' && (
              <section className="theme-card p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="theme-heading text-sm font-bold flex items-center gap-2">
                    {room.phase === 'voting' ? (
                      <Gavel className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    ) : (
                      <Users className="h-4 w-4" aria-hidden="true" />
                    )}
                    {room.phase === 'voting'
                      ? `Jogadores Vivos na Urna (${aliveTargets.length})`
                      : `Jogadores Vivos (${aliveTargets.length})`}
                  </h2>

                  {room.phase === 'voting' && amAlive && !isSilencedNow && (
                    <button
                      type="button"
                      onClick={() => void castCidadeVote(room.roomId, 'skip')}
                      className={`touch-btn h-8 rounded-lg border px-3 text-xs font-semibold ${
                        myPlayer?.voteTargetUid === 'skip'
                          ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                          : 'theme-btn-ghost'
                      }`}
                    >
                      Pular Votação ({voteCounts.get('skip') ?? 0})
                    </button>
                  )}
                </div>

                {room.phase === 'voting' && isSilencedNow && (
                  <p className="rounded-lg border border-red-400/40 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                    🤫 Você foi silenciado nesta rodada e não pode votar.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {aliveTargets.map((p) => {
                    const votesForMe = voteCounts.get(p.uid) ?? 0;
                    const myVoteHere = myPlayer?.voteTargetUid === p.uid;
                    const gmSecret =
                      isGlobalAdmin && !playAsPlayerMode && showGmSpoilers
                        ? allSecrets[p.uid]
                        : undefined;

                    return (
                      <div
                        key={p.uid}
                        className="theme-card-inset p-3 flex items-center justify-between gap-2"
                        style={{
                          borderColor: myVoteHere ? 'rgba(245, 158, 11, 0.8)' : undefined,
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {p.avatarPhotoUrl ? (
                            <img
                              src={p.avatarPhotoUrl}
                              alt={p.displayName}
                              className="h-7 w-7 rounded-full object-cover shrink-0 border border-white/15"
                            />
                          ) : null}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {p.mayorRevealed && <Crown className="h-3.5 w-3.5 text-emerald-300 shrink-0" />}
                              <span className="text-xs font-bold truncate">
                                {p.displayName}
                                {p.uid === currentUserId ? ' (Você)' : ''}
                              </span>
                            </div>
                            <p className="text-[11px] truncate flex items-center gap-1" style={{ color: 'var(--theme-text-muted)' }}>
                              {p.silencedRound === room.round ? (
                                '🤫 Silenciado nesta rodada'
                              ) : gmSecret ? (
                                <>
                                  <CidadeRoleIcon
                                    iconKey={getCidadeRoleIconKey(gmSecret.ability, gmSecret.iconKey)}
                                    className="h-3 w-3 shrink-0"
                                  />
                                  <span>
                                    {CIDADE_TEAM_META[gmSecret.team].dot} {gmSecret.roleName}
                                  </span>
                                </>
                              ) : p.mayorRevealed ? (
                                'Prefeito (Voto x2)'
                              ) : (
                                'Vivo em jogo'
                              )}
                            </p>
                          </div>
                        </div>

                        {room.phase === 'voting' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-xs font-bold tabular-nums px-2 py-1 rounded bg-black/35">
                              {votesForMe}
                            </span>
                            {amAlive && !isSilencedNow && (
                              <button
                                type="button"
                                onClick={() => void castCidadeVote(room.roomId, p.uid)}
                                className={`touch-btn flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
                                  myVoteHere
                                    ? 'bg-amber-500 text-zinc-950'
                                    : 'theme-btn-ghost'
                                }`}
                              >
                                <Vote className="h-3.5 w-3.5" aria-hidden="true" />
                                {myVoteHere ? 'Votado' : 'Votar'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {inactivePlayers.length > 0 && (
                  <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--theme-divider)' }}>
                    <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                      Eliminados & Desconectados ({inactivePlayers.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {inactivePlayers.map((p) => {
                        const isDisconnectedOnly =
                          Boolean(p.disconnected) ||
                          p.eliminatedReason === 'quit' ||
                          p.eliminatedReason === 'spectator';
                        const safeTeam: CidadeTeam =
                          p.revealedTeam === 'mafia' || p.revealedTeam === 'neutral'
                            ? p.revealedTeam
                            : 'civil';
                        const iconKey = getCidadeRoleIconKey('civilian', p.revealedIconKey);

                        return (
                          <div
                            key={p.uid}
                            className="theme-card-inset p-2.5 flex items-center gap-2.5 opacity-75"
                          >
                            {isDisconnectedOnly ? (
                              <WifiOff className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                            ) : (
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
                                style={{
                                  borderColor: CIDADE_TEAM_META[safeTeam].border,
                                  backgroundColor: CIDADE_TEAM_META[safeTeam].bg,
                                  color: CIDADE_TEAM_META[safeTeam].color,
                                }}
                              >
                                <CidadeRoleIcon iconKey={iconKey} className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">
                                {p.displayName}
                                {p.uid === currentUserId ? ' (Você)' : ''}
                              </p>
                              <p
                                className="text-[11px] truncate"
                                style={{
                                  color: isDisconnectedOnly
                                    ? '#fcd34d'
                                    : CIDADE_TEAM_META[safeTeam].color,
                                }}
                              >
                                {isDisconnectedOnly
                                  ? 'Desconectado · Aguarda próxima partida'
                                  : `Eliminado · ${p.revealedRoleName || 'Civil'}`}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right / Chat Column */}
          <div className="lg:col-span-5">
            <section className="theme-card flex flex-col h-[470px] overflow-hidden">
              <div
                className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setChatTab('day')}
                    className={`touch-btn flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
                      chatTab === 'day' ? 'theme-btn-primary' : 'theme-btn-ghost'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    Chat da Cidade
                  </button>

                  {canReadNightChat && (
                    <button
                      type="button"
                      onClick={() => setChatTab('night')}
                      className={`touch-btn flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
                        chatTab === 'night'
                          ? 'bg-red-600 text-white'
                          : 'theme-btn-ghost text-red-300'
                      }`}
                    >
                      <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                      Máfia (Secreto)
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                {(chatTab === 'night' ? nightChat : dayChat).length === 0 ? (
                  <p className="text-xs text-center pt-10" style={{ color: 'var(--theme-text-muted)' }}>
                    {chatTab === 'night'
                      ? 'Canal secreto da Máfia · combine a jogada da noite aqui.'
                      : 'Nenhuma mensagem ainda. Converse com a cidade!'}
                  </p>
                ) : (
                  (chatTab === 'night' ? nightChat : dayChat).map((m) => (
                    <div key={m.id} className="theme-card-inset px-3 py-2 text-xs space-y-0.5">
                      <span
                        className="font-bold"
                        style={{
                          color:
                            chatTab === 'night'
                              ? '#fca5a5'
                              : m.senderAccentColor || 'var(--theme-accent-text)',
                        }}
                      >
                        {m.senderName}
                      </span>
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              {(() => {
                const bypassChatLock = isGlobalAdmin && !playAsPlayerMode;
                const dayBlockedByNight =
                  chatTab === 'day' && room.phase === 'night' && !bypassChatLock;
                const nightBlockedByDay =
                  chatTab === 'night' && room.phase !== 'night' && !bypassChatLock;
                const blockedByDeath = !amAlive && !bypassChatLock && room.phase !== 'lobby' && room.phase !== 'ended';
                const disabledReason = !isJoined && !bypassChatLock
                  ? 'Entre na sala para digitar.'
                  : blockedByDeath
                    ? 'Jogadores eliminados apenas observam.'
                    : dayBlockedByNight
                      ? 'A cidade está dormindo — aguarde o amanhecer.'
                      : nightBlockedByDay
                        ? 'O chat da Máfia só abre durante a Noite.'
                        : '';

                if (disabledReason) {
                  return (
                    <div
                      className="border-t px-3.5 py-2.5 flex items-center gap-2 text-xs"
                      style={{
                        borderColor: 'var(--theme-divider)',
                        color: 'var(--theme-text-muted)',
                      }}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{disabledReason}</span>
                    </div>
                  );
                }

                return (
                  <form
                    onSubmit={handleSendChat}
                    className="border-t p-2.5 flex items-center gap-2"
                    style={{ borderColor: 'var(--theme-divider)' }}
                  >
                    <input
                      type="text"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      maxLength={400}
                      placeholder={
                        chatTab === 'night'
                          ? 'Mensagem secreta da Máfia...'
                          : 'Mensagem para a cidade...'
                      }
                      className="theme-input h-10 flex-1 px-3 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={sendingChat || !chatText.trim()}
                      className="touch-btn theme-btn-primary flex h-10 w-10 items-center justify-center shrink-0 disabled:opacity-45"
                      aria-label="Enviar mensagem"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                );
              })()}
            </section>
          </div>
        </div>
      </div>

      <CidadeRankingModal
        open={rankingModalOpen}
        currentUserId={currentUserId}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setRankingModalOpen(false)}
        onToast={onToast}
      />
    </div>
  );
}
