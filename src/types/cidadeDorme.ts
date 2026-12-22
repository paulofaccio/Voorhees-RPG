export type CidadeTeam = 'mafia' | 'civil' | 'neutral';

export type CidadeRoleIconKey =
  | 'skull'
  | 'sword'
  | 'flame'
  | 'eye_off'
  | 'candy'
  | 'crown'
  | 'eye'
  | 'camera'
  | 'shield'
  | 'crosshair'
  | 'footprints'
  | 'shield_alert'
  | 'user'
  | 'drama';

export type CidadeRoleAbility =
  | 'serial_killer'
  | 'assassin'
  | 'psychopath'
  | 'evidence_hider'
  | 'confectioner'
  | 'mayor'
  | 'seer'
  | 'hacker'
  | 'angel'
  | 'hunter'
  | 'companion'
  | 'night_watch'
  | 'civilian'
  | 'jester';

export type CidadeDayWeather = 'sunny' | 'rainy' | 'snowy';
export type CidadeNightWeather = 'clear' | 'rainy' | 'snowy';

export type CidadePhase =
  | 'lobby'
  | 'night'
  | 'dawn'
  | 'day'
  | 'voting'
  | 'hunter_shot'
  | 'ended';

export interface CidadeRoleConfig {
  id: string;
  name: string;
  team: CidadeTeam;
  ability: CidadeRoleAbility;
  iconKey?: CidadeRoleIconKey;
  description: string;
  color: string;
  count: number;
  isCustom?: boolean;
}

export interface CidadePublicPlayer {
  uid: string;
  displayName: string;
  avatarPhotoUrl: string;
  accentColor: string;
  alive: boolean;
  disconnected?: boolean;
  silencedRound: number;
  voteTargetUid: string;
  mayorRevealed: boolean;
  eliminatedReason:
    | ''
    | 'night'
    | 'vote'
    | 'hunter'
    | 'psychopath'
    | 'poison'
    | 'companion'
    | 'quit'
    | 'spectator';
  eliminatedRound: number;
  revealedRoleName: string;
  revealedTeam: '' | CidadeTeam;
  revealedIconKey?: string;
}

export type CidadeNightActionKind =
  | 'none'
  | 'kill'
  | 'protect'
  | 'investigate'
  | 'camera'
  | 'silence'
  | 'poison_candy'
  | 'silence_candy'
  | 'visit'
  | 'psycho_challenge'
  | 'guard_kill'
  | 'guard_protect';

export interface CidadePlayerSecret {
  uid: string;
  roleId: string;
  roleName: string;
  team: CidadeTeam;
  ability: CidadeRoleAbility;
  iconKey?: CidadeRoleIconKey;
  description: string;
  color: string;
  // Night actions for current round
  nightActionRound: number;
  nightActionKind: CidadeNightActionKind;
  nightTargetUid: string;
  nightNumber: number; // 1..6 for psychopath
  // Psychopath challenge answer submitted by target
  psychoChallengeRound: number;
  psychoGuess: number; // 0 = unanswered, 1..6 = guess
  // Single-use & persistent trackers
  usedPoisonCandy: boolean;
  usedSilenceCandy: boolean;
  usedGuardKill: boolean;
  usedGuardProtect: boolean;
  usedMayorReveal: boolean;
  usedPeaceDayRound: number; // 0 = unused, >0 = round used
  usedManipulateRound: number; // 0 = unused, >0 = round used
  hunterShotRound: number;
  hunterTargetUid: string;
  // Private Dawn feedback shown only to this player
  nightReport: string;
  nightReportRound: number;
  mafiaAllies: { uid: string; name: string; roleName: string }[];
}

export interface CidadeRevealedRole {
  uid: string;
  displayName: string;
  roleName: string;
  team: CidadeTeam;
  iconKey?: CidadeRoleIconKey;
  alive: boolean;
}

export interface CidadeRoomDoc {
  roomId: string;
  hostUid: string;
  hostName: string;
  title: string;
  phase: CidadePhase;
  round: number;
  dayWeather: CidadeDayWeather;
  nightWeather: CidadeNightWeather;
  autoWeather: boolean;
  nightDurationSec: number;
  dayDurationSec: number;
  votingDurationSec: number;
  phaseEndsAtMs: number;
  timerPaused: boolean;
  pausedRemainingMs: number;
  rolesConfig: CidadeRoleConfig[];
  psychopathTargetUid: string;
  peaceDayRound: number;
  voteManipulatedRound: number;
  pendingHunterUid: string;
  pendingHunterNextPhase: '' | 'day' | 'night';
  dawnSummary: string;
  announcementLog: string[];
  winnerTeam: '' | CidadeTeam;
  winnerMessage: string;
  revealedRoles: CidadeRevealedRole[];
  lobbyOpen: boolean;
  matchSeq?: number;
  rankingRecordedSeq?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CidadeRankingEntryDoc {
  uid: string;
  displayName: string;
  avatarPhotoUrl: string;
  accentColor: string;
  wins: number;
  gamesPlayed: number;
  lastWinAtMs: number;
  updatedAt?: unknown;
}

export interface CidadeChatMessageDoc {
  id: string;
  senderUid: string;
  senderName: string;
  senderPhotoUrl: string;
  senderAccentColor: string;
  isAdmin: boolean;
  text: string;
  createdAt?: unknown;
}

export const CIDADE_TEAM_META: Record<
  CidadeTeam,
  { label: string; dot: string; color: string; bg: string; border: string; goal: string }
> = {
  mafia: {
    label: 'Máfia',
    dot: '🔴',
    color: '#fca5a5',
    bg: 'rgba(239, 68, 68, 0.14)',
    border: 'rgba(239, 68, 68, 0.45)',
    goal: 'Elimine todos os Civis para vencer.',
  },
  civil: {
    label: 'Civil',
    dot: '🟢',
    color: '#6ee7b7',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.45)',
    goal: 'Descubra e elimine toda a Máfia para vencer.',
  },
  neutral: {
    label: 'Bobo / Neutro',
    dot: '🟡',
    color: '#fde047',
    bg: 'rgba(234, 179, 8, 0.14)',
    border: 'rgba(234, 179, 8, 0.45)',
    goal: 'Cause discórdia e seja votado na urna para vencer sozinho.',
  },
};

export const CIDADE_ABILITY_LABELS: Record<CidadeRoleAbility, string> = {
  serial_killer: 'Matar 1 jogador por noite',
  assassin: 'Manipular votação + herda ataque se o Serial Killer morrer',
  psychopath: 'Desafiar alvo com número secreto (1 a 6)',
  evidence_hider: 'Silenciar jogador (anula ação noturna e voto)',
  confectioner: '2 Doces únicos (1 Envenenado, 1 Silenciador)',
  mayor: 'Anunciar Prefeito (voto x2) + Dia da Paz (1x)',
  seer: 'Investigar cargo exato de um jogador',
  hacker: 'Instalar câmera (revela atacante de Civil ou cargo de Máfia)',
  angel: 'Proteger 1 jogador por noite',
  hunter: 'Ao morrer, leva 1 jogador com ele',
  companion: 'Visitar jogador (evita ataque em casa, morre se visitar Máfia/vítima)',
  night_watch: '1x Matar à noite + 1x Proteger contra qualquer ataque',
  civilian: 'Sem habilidade especial (voto e discussão)',
  jester: 'Vence sozinho se for eliminado na votação',
};

export const DAY_WEATHER_META: Record<
  CidadeDayWeather,
  { label: string; emoji: string; effectText: string }
> = {
  sunny: {
    label: 'Dia Ensolarado',
    emoji: '⛅',
    effectText: 'Clima normal · Discussão e votação liberadas.',
  },
  rainy: {
    label: 'Dia Chuvoso',
    emoji: '🌧️',
    effectText: 'Clima chuvoso · Discussão e votação normais.',
  },
  snowy: {
    label: 'Dia de Neve',
    emoji: '🌨️',
    effectText: 'Nevasca · Não acontece votação neste dia.',
  },
};

export const NIGHT_WEATHER_META: Record<
  CidadeNightWeather,
  { label: string; emoji: string; effectText: string }
> = {
  clear: {
    label: 'Noite Limpa',
    emoji: '🌙',
    effectText: 'Clima normal · Todas as funções noturnas podem agir.',
  },
  rainy: {
    label: 'Noite Chuvosa',
    emoji: '🌧️',
    effectText: 'Chuva forte · Hacker, Acompanhante e Ocultador não podem agir.',
  },
  snowy: {
    label: 'Noite Nevada',
    emoji: '🌨️',
    effectText: 'Neve intensa · Assassinos/Serial Killer e Guarda Noturno não podem agir.',
  },
};

export const ABILITY_DEFAULT_ICON: Record<CidadeRoleAbility, CidadeRoleIconKey> = {
  serial_killer: 'skull',
  assassin: 'sword',
  psychopath: 'flame',
  evidence_hider: 'eye_off',
  confectioner: 'candy',
  mayor: 'crown',
  seer: 'eye',
  hacker: 'camera',
  angel: 'shield',
  hunter: 'crosshair',
  companion: 'footprints',
  night_watch: 'shield_alert',
  civilian: 'user',
  jester: 'drama',
};

export const CIDADE_ROLE_ICON_OPTIONS: { key: CidadeRoleIconKey; label: string }[] = [
  { key: 'skull', label: 'Caveira (Serial Killer)' },
  { key: 'sword', label: 'Adaga (Assassino)' },
  { key: 'flame', label: 'Chama (Psicopata)' },
  { key: 'eye_off', label: 'Oculto (Ocultador)' },
  { key: 'candy', label: 'Doce (Confeiteira)' },
  { key: 'crown', label: 'Coroa (Prefeito)' },
  { key: 'eye', label: 'Olho Místico (Vidente)' },
  { key: 'camera', label: 'Câmera (Hacker)' },
  { key: 'shield', label: 'Escudo (Anjo)' },
  { key: 'crosshair', label: 'Mira (Caçador)' },
  { key: 'footprints', label: 'Passos (Acompanhante)' },
  { key: 'shield_alert', label: 'Alerta (Guarda Noturno)' },
  { key: 'user', label: 'Cidadão (Civil)' },
  { key: 'drama', label: 'Máscara (Bobo)' },
];

export function getCidadeRoleIconKey(
  ability: CidadeRoleAbility,
  explicitIcon?: string | null,
): CidadeRoleIconKey {
  if (
    explicitIcon &&
    CIDADE_ROLE_ICON_OPTIONS.some((item) => item.key === explicitIcon)
  ) {
    return explicitIcon as CidadeRoleIconKey;
  }
  return ABILITY_DEFAULT_ICON[ability] ?? 'user';
}

export const DEFAULT_GUERRA_CIVIL_ROLES: CidadeRoleConfig[] = [
  {
    id: 'serial_killer',
    name: 'Serial Killer',
    team: 'mafia',
    ability: 'serial_killer',
    iconKey: 'skull',
    description: 'Pode matar uma pessoa durante a noite.',
    color: '#ef4444',
    count: 1,
  },
  {
    id: 'assassin',
    name: 'Assassino',
    team: 'mafia',
    ability: 'assassin',
    iconKey: 'sword',
    description:
      'Pode manipular uma votação anulando a expulsão. Quando o Serial Killer morrer, passa a matar à noite.',
    color: '#dc2626',
    count: 1,
  },
  {
    id: 'psychopath',
    name: 'Psicopata',
    team: 'mafia',
    ability: 'psychopath',
    iconKey: 'flame',
    description:
      'Escolhe um alvo à noite e um número de 1 a 6. Se o alvo escolher o mesmo número, ele morre.',
    color: '#b91c1c',
    count: 0,
  },
  {
    id: 'evidence_hider',
    name: 'Ocultador de Evidências',
    team: 'mafia',
    ability: 'evidence_hider',
    iconKey: 'eye_off',
    description:
      'Silencia um jogador por rodada: ações noturnas ficam inválidas e ele não pode votar.',
    color: '#991b1b',
    count: 0,
  },
  {
    id: 'confectioner',
    name: 'Confeiteira',
    team: 'mafia',
    ability: 'confectioner',
    iconKey: 'candy',
    description:
      'Tem dois doces (1 de cada na partida): Doce Envenenado (mata) e Doce Silenciador (silencia).',
    color: '#f87171',
    count: 0,
  },
  {
    id: 'mayor',
    name: 'Prefeito',
    team: 'civil',
    ability: 'mayor',
    iconKey: 'crown',
    description:
      'Ao anunciar seu cargo, seu voto vale por 2. Também pode decretar 1 Dia da Paz onde ninguém morre.',
    color: '#10b981',
    count: 0,
  },
  {
    id: 'seer',
    name: 'Vidente',
    team: 'civil',
    ability: 'seer',
    iconKey: 'eye',
    description: 'Investiga um jogador por noite e descobre o cargo exato dele.',
    color: '#34d399',
    count: 1,
  },
  {
    id: 'hacker',
    name: 'Hacker',
    team: 'civil',
    ability: 'hacker',
    iconKey: 'camera',
    description:
      'Instala câmera em uma casa: revela cargo de Máfia atacante ou quem matou um Civil vigiado.',
    color: '#06b6d4',
    count: 0,
  },
  {
    id: 'angel',
    name: 'Anjo',
    team: 'civil',
    ability: 'angel',
    iconKey: 'shield',
    description: 'Pode proteger um jogador contra ataques por noite.',
    color: '#38bdf8',
    count: 1,
  },
  {
    id: 'hunter',
    name: 'Caçador',
    team: 'civil',
    ability: 'hunter',
    iconKey: 'crosshair',
    description: 'Ao morrer, pode escolher e levar qualquer jogador junto com ele.',
    color: '#22c55e',
    count: 0,
  },
  {
    id: 'companion',
    name: 'Acompanhante',
    team: 'civil',
    ability: 'companion',
    iconKey: 'footprints',
    description:
      'Visita alguém à noite: escapa se atacada em casa, mas morre se visitar Máfia ou um Civil atacado.',
    color: '#a3e635',
    count: 0,
  },
  {
    id: 'night_watch',
    name: 'Guarda Noturno',
    team: 'civil',
    ability: 'night_watch',
    iconKey: 'shield_alert',
    description:
      'Tem 1 uso de Matar à noite e 1 uso de Proteger contra qualquer ataque durante a partida.',
    color: '#14b8a6',
    count: 0,
  },
  {
    id: 'civilian',
    name: 'Civil',
    team: 'civil',
    ability: 'civilian',
    iconKey: 'user',
    description: 'Cidadão comum da cidade. Use sua dedução no Dia e vote com sabedoria.',
    color: '#4ade80',
    count: 2,
  },
  {
    id: 'jester',
    name: 'Bobo da Corte',
    team: 'neutral',
    ability: 'jester',
    iconKey: 'drama',
    description:
      'Joga sozinho. Cause discórdia e tente ser eliminado na votação para vencer a partida.',
    color: '#facc15',
    count: 0,
  },
];

export function isAbilityBlockedByNightWeather(
  ability: CidadeRoleAbility,
  nightWeather: CidadeNightWeather,
  actionKind?: CidadeNightActionKind,
): { blocked: boolean; reason: string } {
  if (nightWeather === 'rainy') {
    if (ability === 'hacker' || ability === 'companion' || ability === 'evidence_hider') {
      return {
        blocked: true,
        reason: 'Noite Chuvosa: Hacker, Acompanhante e Ocultador de Evidências não podem agir hoje.',
      };
    }
  }
  if (nightWeather === 'snowy') {
    if (
      ability === 'serial_killer' ||
      ability === 'night_watch' ||
      (ability === 'assassin' && actionKind === 'kill')
    ) {
      return {
        blocked: true,
        reason: 'Noite Nevada: Assassinos/Serial Killer e Guarda Noturno não podem agir hoje.',
      };
    }
  }
  return { blocked: false, reason: '' };
}

export function getRecommendedMafiaCount(playerCount: number): number {
  const n = Math.max(3, playerCount);
  if (n <= 4) return 1;
  if (n <= 7) return 2;
  if (n <= 10) return 3;
  if (n <= 13) return 4;
  return Math.max(4, Math.round(n * 0.28));
}

export interface CidadeBalanceAssessment {
  mafiaCount: number;
  civilCount: number;
  neutralCount: number;
  totalCards: number;
  activePlayers: number;
  idealMafia: number;
  minRecommendedMafia: number;
  maxRecommendedMafia: number;
  status: 'balanced' | 'mafia_strong' | 'mafia_weak' | 'no_mafia' | 'no_civil';
  label: string;
  hint: string;
}

export function getCidadeBalanceAssessment(
  rolesConfig: CidadeRoleConfig[],
  activePlayers: number,
): CidadeBalanceAssessment {
  let mafiaCount = 0;
  let civilCount = 0;
  let neutralCount = 0;

  for (const r of rolesConfig) {
    const qty = Math.max(0, r.count);
    if (r.team === 'mafia') mafiaCount += qty;
    else if (r.team === 'neutral') neutralCount += qty;
    else civilCount += qty;
  }

  const totalCards = mafiaCount + civilCount + neutralCount;
  const referencePlayers = Math.max(3, activePlayers || totalCards || 3);
  const idealMafia = getRecommendedMafiaCount(referencePlayers);
  const minRecommendedMafia = Math.max(1, idealMafia - (referencePlayers >= 7 ? 1 : 0));
  const maxRecommendedMafia = Math.max(
    minRecommendedMafia,
    Math.min(idealMafia, Math.floor((referencePlayers - 1) / 2)),
  );

  if (mafiaCount === 0) {
    return {
      mafiaCount,
      civilCount,
      neutralCount,
      totalCards,
      activePlayers,
      idealMafia,
      minRecommendedMafia,
      maxRecommendedMafia,
      status: 'no_mafia',
      label: 'Sem Máfia',
      hint: `Para ${referencePlayers} jogadores, o ideal é ter ${idealMafia} Máfia(s) contra ${referencePlayers - idealMafia} Civis/Neutros.`,
    };
  }

  if (civilCount === 0) {
    return {
      mafiaCount,
      civilCount,
      neutralCount,
      totalCards,
      activePlayers,
      idealMafia,
      minRecommendedMafia,
      maxRecommendedMafia,
      status: 'no_civil',
      label: 'Sem Civis',
      hint: 'A Máfia venceria instantaneamente. Inclua Civis ou funções do bem no baralho.',
    };
  }

  if (mafiaCount >= civilCount || mafiaCount > maxRecommendedMafia) {
    return {
      mafiaCount,
      civilCount,
      neutralCount,
      totalCards,
      activePlayers,
      idealMafia,
      minRecommendedMafia,
      maxRecommendedMafia,
      status: 'mafia_strong',
      label: 'Máfia Muito Forte',
      hint: `Recomendado para ${referencePlayers} jogadores: ${idealMafia} Máfia(s). Reduza Máfias ou adicione mais Civis.`,
    };
  }

  if (mafiaCount < minRecommendedMafia) {
    return {
      mafiaCount,
      civilCount,
      neutralCount,
      totalCards,
      activePlayers,
      idealMafia,
      minRecommendedMafia,
      maxRecommendedMafia,
      status: 'mafia_weak',
      label: 'Máfia Fraca',
      hint: `Recomendado para ${referencePlayers} jogadores: ${idealMafia} Máfia(s) para manter o jogo disputado.`,
    };
  }

  return {
    mafiaCount,
    civilCount,
    neutralCount,
    totalCards,
    activePlayers,
    idealMafia,
    minRecommendedMafia,
    maxRecommendedMafia,
    status: 'balanced',
    label: 'Equilibrado',
    hint: `Proporção ideal para ${referencePlayers} jogadores (${idealMafia} Máfia${idealMafia > 1 ? 's' : ''} no baralho).`,
  };
}

export function buildBalancedRoleCounts(
  currentRoles: CidadeRoleConfig[],
  playerCount: number,
): CidadeRoleConfig[] {
  const n = Math.max(3, playerCount);
  const targetCounts: Record<string, number> = {};
  currentRoles.forEach((r) => {
    targetCounts[r.id] = 0;
  });

  const idealMafia = getRecommendedMafiaCount(n);
  const mafiaPriority = [
    'serial_killer',
    'assassin',
    'evidence_hider',
    'psychopath',
    'confectioner',
    ...currentRoles.filter((r) => r.team === 'mafia').map((r) => r.id),
  ];

  let mafiaAssigned = 0;
  for (const id of mafiaPriority) {
    if (mafiaAssigned >= idealMafia) break;
    if (!(id in targetCounts) || targetCounts[id] > 0) continue;
    targetCounts[id] = 1;
    mafiaAssigned += 1;
  }
  while (mafiaAssigned < idealMafia) {
    const fallbackMafia = currentRoles.find((r) => r.team === 'mafia');
    if (!fallbackMafia) break;
    targetCounts[fallbackMafia.id] = (targetCounts[fallbackMafia.id] ?? 0) + 1;
    mafiaAssigned += 1;
  }

  let neutralAssigned = 0;
  if (n >= 6) {
    const jesterRole = currentRoles.find((r) => r.id === 'jester') ?? currentRoles.find((r) => r.team === 'neutral');
    if (jesterRole && mafiaAssigned + 1 < n - 1) {
      targetCounts[jesterRole.id] = 1;
      neutralAssigned = 1;
    }
  }

  const civilSlots = Math.max(1, n - mafiaAssigned - neutralAssigned);
  const civilPriority = [
    'angel',
    'seer',
    'hacker',
    'hunter',
    'mayor',
    'companion',
    'night_watch',
    ...currentRoles
      .filter((r) => r.team === 'civil' && r.id !== 'civilian')
      .map((r) => r.id),
  ];

  let civilAssigned = 0;
  // Keep at least 1 pure civilian slot once n >= 4 when possible
  const maxSpecialCivils = n >= 5 ? Math.max(2, civilSlots - 1) : civilSlots;
  for (const id of civilPriority) {
    if (civilAssigned >= maxSpecialCivils) break;
    if (!(id in targetCounts) || targetCounts[id] > 0) continue;
    targetCounts[id] = 1;
    civilAssigned += 1;
  }

  const fillerCivil =
    currentRoles.find((r) => r.id === 'civilian') ??
    currentRoles.find((r) => r.team === 'civil') ??
    currentRoles[0];

  if (fillerCivil && civilAssigned < civilSlots) {
    targetCounts[fillerCivil.id] = (targetCounts[fillerCivil.id] ?? 0) + (civilSlots - civilAssigned);
  }

  return currentRoles.map((r) => ({
    ...r,
    count: targetCounts[r.id] ?? 0,
  }));
}

function shuffleLocal<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildRandomDiverseRoleCounts(
  currentRoles: CidadeRoleConfig[],
  playerCount: number,
): CidadeRoleConfig[] {
  const n = Math.max(3, playerCount);
  const byId = new Map<string, CidadeRoleConfig>();
  DEFAULT_GUERRA_CIVIL_ROLES.forEach((r) => byId.set(r.id, { ...r, count: 0 }));
  currentRoles.forEach((r) => byId.set(r.id, { ...r, count: 0 }));
  const pool = Array.from(byId.values());

  const targetCounts: Record<string, number> = {};
  pool.forEach((r) => {
    targetCounts[r.id] = 0;
  });

  const idealMafia = getRecommendedMafiaCount(n);
  const killerMafia = shuffleLocal(
    pool.filter(
      (r) =>
        r.team === 'mafia' &&
        (r.ability === 'serial_killer' || r.ability === 'confectioner'),
    ),
  );
  const otherMafia = shuffleLocal(
    pool.filter(
      (r) =>
        r.team === 'mafia' &&
        r.ability !== 'serial_killer' &&
        r.ability !== 'confectioner',
    ),
  );

  let mafiaAssigned = 0;
  if (killerMafia[0] && mafiaAssigned < idealMafia) {
    targetCounts[killerMafia[0].id] = 1;
    mafiaAssigned += 1;
  }
  const remainingMafiaPool = shuffleLocal([...killerMafia.slice(1), ...otherMafia]);
  for (const role of remainingMafiaPool) {
    if (mafiaAssigned >= idealMafia) break;
    if (targetCounts[role.id] > 0) continue;
    targetCounts[role.id] = 1;
    mafiaAssigned += 1;
  }
  while (mafiaAssigned < idealMafia) {
    const fallback = pool.find((r) => r.team === 'mafia');
    if (!fallback) break;
    targetCounts[fallback.id] = (targetCounts[fallback.id] ?? 0) + 1;
    mafiaAssigned += 1;
  }

  let neutralAssigned = 0;
  const neutrals = shuffleLocal(pool.filter((r) => r.team === 'neutral'));
  if (neutrals[0] && n >= 5 && mafiaAssigned + 1 < n - 1 && Math.random() < 0.7) {
    targetCounts[neutrals[0].id] = 1;
    neutralAssigned = 1;
  }

  const civilSlots = Math.max(1, n - mafiaAssigned - neutralAssigned);
  const specialCivils = shuffleLocal(
    pool.filter((r) => r.team === 'civil' && r.id !== 'civilian' && r.ability !== 'civilian'),
  );
  const maxSpecialCivils =
    n >= 6 ? Math.max(2, civilSlots - 1) : civilSlots;

  let civilAssigned = 0;
  for (const role of specialCivils) {
    if (civilAssigned >= maxSpecialCivils) break;
    targetCounts[role.id] = 1;
    civilAssigned += 1;
  }

  const plainCivil =
    pool.find((r) => r.id === 'civilian') ??
    pool.find((r) => r.team === 'civil') ??
    pool[0];

  if (plainCivil && civilAssigned < civilSlots) {
    targetCounts[plainCivil.id] =
      (targetCounts[plainCivil.id] ?? 0) + (civilSlots - civilAssigned);
  }

  return pool.map((r) => ({
    ...r,
    count: targetCounts[r.id] ?? 0,
  }));
}

