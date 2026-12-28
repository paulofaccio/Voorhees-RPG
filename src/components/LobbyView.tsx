import { useEffect, useRef, useState } from 'react';
import {
  AlarmClock,
  AlertTriangle,
  ArrowLeft,
  Award,
  Backpack,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  Dices,
  Droplets,
  Eye,
  Gem,
  Ghost,
  Heart,
  HeartPulse,
  Home,
  ImagePlus,
  Leaf,
  ListOrdered,
  Lock,
  LogIn,
  Map as MapIcon,
  MessageCircle,
  Minus,
  PawPrint,
  Play,
  Plus,
  Radio,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Skull,
  Snowflake,
  Sparkles,
  Star,
  StopCircle,
  Swords,
  Thermometer,
  Trash2,
  Type,
  Users,
  Utensils,
  Vault,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Wrench,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  CONDITION_OPTIONS,
  CharacterCondition,
  MAX_LOBBY_PLAYERS,
  POSSESSION_STAGES,
  YjClassId,
  YjHierarchyRole,
  clamp,
  sanitizeSavagery,
  sanitizeYjHierarchyRole,
} from '../types/character';
import {
  DEFAULT_SKILL_CHECK_CONFIG,
  DUEL_KIND_LABELS,
  DiceRollResultDoc,
  DuelKind,
  HomeConfigDoc,
  LiveLobbyCharacter,
  LivePartyDoc,
  LiveViewer,
  LobbyEventKind,
  PartyPurchasedSkillDoc,
  RpgWorldStateDoc,
  SKILL_CHECK_SPEED_META,
  ScreamCatalogEntry,
  SkillCheckConfigDoc,
  SkillCheckModeSetting,
  SkillCheckResultDoc,
  SkillCheckSpeed,
  UserPresenceProfile,
  YellowjacketsCatalogEntry,
  YjBackpackDoc,
  YjBuildingDoc,
  YjTraumaDoc,
  computeSurvivorWarmth,
  isCompetitionDuelMode,
  safeProfilePhotoUrl,
  syncAllOfficialYellowjackets,
} from '../services/partyService';
import { EscolaBiblicaCatalogPanel } from './EscolaBiblicaCatalog';
import { ScreamCatalogPanel } from './ScreamCatalog';
import { YellowjacketsCatalogPanel, YellowjacketsTab, YjClimateBar } from './YellowjacketsCatalog';
import { GmLobbyStickyBar, GmLobbySectionKey } from './GmLobbyStickyBar';
import {
  RPG_GANGS,
  RPG_GANGS_BY_ID,
  RpgGangId,
  VALID_GANG_IDS,
} from '../data/escolaBiblicaCatalog';
import {
  YJ_CLASSES,
  YJ_HIERARCHY_ROLES,
  YJ_HIVE_SKILLS,
  getYjClassMeta,
  getYjHierarchyRoleMeta,
  getYjSavageryStage,
} from '../data/yellowjacketsDefaults';
import { VisualThumbnail } from './IconLibrary';
import { AnimatedBackground } from './AnimatedBackground';
import { AudioUnlockBanner } from './SessionTimerBanner';
import {
  PersonalBackgroundSettings,
  resolveEffectiveBackgroundWithGlobal,
} from '../utils/backgrounds';
import { soundEngine } from '../utils/soundEngine';

interface LobbyViewProps {
  party: LivePartyDoc;
  characters: LiveLobbyCharacter[];
  viewers: LiveViewer[];
  currentUserId: string | null;
  currentUserName: string | null;
  viewerJoined: boolean;
  isPreview?: boolean;
  isGlobalAdmin?: boolean;
  personalBg: PersonalBackgroundSettings;
  homeConfig?: HomeConfigDoc;
  soundEnabled: boolean;
  unreadNotifications?: number;
  unreadChatCount?: number;
  skillCheckConfig?: SkillCheckConfigDoc;
  skillCheckResults?: SkillCheckResultDoc[];
  diceRollResults?: DiceRollResultDoc[];
  closingSession?: boolean;
  showAudioBanner?: boolean;
  audioMuted?: boolean;
  audioTrackLabel?: string;
  onEnableAudio?: () => void;
  onStartTimer?: (seconds: number) => void | Promise<void>;
  onStopTimer?: () => void | Promise<void>;
  onLeaveClosedRoom?: () => void;
  onToggleSound: () => void;
  onOpenFonts?: () => void;
  onOpenEditHomeBackground?: () => void;
  onOpenHome: () => void;
  onOpenChats: () => void;
  onOpenNotifications?: () => void;
  onOpenFriends?: () => void;
  onOpenSoundboard?: () => void;
  onInvitePlayers?: () => void;
  onCloseSession?: () => void;
  onReopenSession?: () => void;
  onConfirmPresence: () => void;
  onOpenDice: () => void;
  onEndOwnTurn: () => void;
  onInspectCharacter?: (char: LiveLobbyCharacter) => void;
  onAdjustCharacterEconomy?: (
    charId: string,
    nextMoney: number,
    nextFame: number,
  ) => Promise<void>;
  onUpdateSkillCheckConfig?: (
    patch: Partial<{
      enabled: boolean;
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => Promise<void>;
  onTriggerSkillCheck?: (
    overrides?: Partial<{
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => Promise<void>;
  onTriggerTugDuel?: (duel: {
    duelKind?: DuelKind;
    playerAUid: string;
    playerAName: string;
    playerBUid: string;
    playerBName: string;
    speed: SkillCheckSpeed;
    prompt: string;
  }) => Promise<void>;
  onTestSkillCheck?: (
    mode: SkillCheckModeSetting,
    prompt: string,
    speed?: SkillCheckSpeed,
  ) => void;
  onDeleteSkillCheckResult?: (resultId: string) => Promise<void>;
  onClearSkillCheckResults?: () => Promise<void>;
  onDeleteDiceRollResult?: (resultId: string) => Promise<void>;
  onClearDiceRollResults?: () => Promise<void>;
  onGrantDiceTurn?: (viewer: LiveViewer) => void;
  onEndDiceTurn?: () => void;
  onRemoveViewer?: (viewer: LiveViewer) => void | Promise<void>;
  onOpenPlayerProfile?: (uid: string, fallbackName: string) => void;
  assignedPlayerProfiles?: Record<string, UserPresenceProfile>;
  purchasedSkills?: PartyPurchasedSkillDoc[];
  screamCatalogEntries?: ScreamCatalogEntry[];
  onPurchaseSkill?: (charId: string, skillId: string) => Promise<void>;
  onRefundSkill?: (purchaseId: string) => Promise<void>;
  onAssignCharacterGang?: (charId: string, gangId: RpgGangId | '') => Promise<void>;
  worldState?: RpgWorldStateDoc;
  cluesCount?: number;
  mapPinsCount?: number;
  onOpenClues?: () => void;
  onOpenMap?: () => void;
  onOpenTurnOrder?: () => void;
  onOpenRecap?: () => void;
  questsCount?: number;
  timelineCount?: number;
  vaultGoldBalance?: number;
  pendingTradesCount?: number;
  onOpenQuests?: () => void;
  onOpenEventDeck?: () => void;
  onOpenTimeline?: () => void;
  onOpenVaultTrade?: () => void;
  yjCatalogEntries?: YellowjacketsCatalogEntry[];
  yjBackpacksByChar?: Record<string, YjBackpackDoc>;
  yjBuildings?: YjBuildingDoc[];
  yjTraumasByChar?: Record<string, YjTraumaDoc>;
  onSaveYjClimate?: (seasonName: string, requiredTemperature: number) => Promise<void>;
  onAssignCharacterYjClass?: (
    charId: string,
    nextClassId: YjClassId | '',
  ) => Promise<void>;
  onUpdateCharacterYjSavagery?: (
    charId: string,
    nextSavagery: number,
    nextRole?: YjHierarchyRole | '',
  ) => Promise<void>;
  onPurchaseYjHiveSkill?: (
    charId: string,
    skillInput: {
      id: string;
      name: string;
      description: string;
      yjClassId: YjClassId;
      hiveLevel: number;
      hiveSide: 'left' | 'right';
      skillCost: number;
      skillCurrency: 'money' | 'fame';
    },
  ) => Promise<void>;
  onResetYjHivePick?: (charId: string, level: number) => Promise<void>;
  onExit: () => void;
}

const CONDITION_ICONS: Record<CharacterCondition, typeof HeartPulse> = {
  alive: HeartPulse,
  dead: Skull,
  stunned: Zap,
  possessed: Ghost,
  celestial: Sparkles,
};

interface LobbyCardFx {
  key: number;
  kind: LobbyEventKind;
  delta: number;
}

function LobbyCharacterCard({
  char,
  isMine,
  isGlobalAdmin = false,
  hideGang = false,
  isYellowjackets = false,
  yjClassCounts,
  assignedPlayerPhotoUrl = null,
  purchasedSkillCount = 0,
  activeTrauma = null,
  temperatureInfo = null,
  onAdjustEconomy,
  onAssignGang,
  onAssignYjClass,
  onUpdateYjSavagery,
  onClick,
}: {
  char: LiveLobbyCharacter;
  isMine: boolean;
  isGlobalAdmin?: boolean;
  hideGang?: boolean;
  isYellowjackets?: boolean;
  yjClassCounts?: Record<YjClassId, number>;
  assignedPlayerPhotoUrl?: string | null;
  purchasedSkillCount?: number;
  activeTrauma?: YjTraumaDoc | null;
  temperatureInfo?: {
    current: number;
    target: number;
    seasonName: string;
  } | null;
  onAdjustEconomy?: (nextMoney: number, nextFame: number) => Promise<void>;
  onAssignGang?: (gangId: RpgGangId | '') => Promise<void>;
  onAssignYjClass?: (nextClassId: YjClassId | '') => Promise<void>;
  onUpdateYjSavagery?: (nextSavagery: number, nextRole?: YjHierarchyRole | '') => Promise<void>;
  onClick?: () => void;
}) {
  const [editingEco, setEditingEco] = useState(false);
  const [manualStep, setManualStep] = useState('10');
  const [savingEco, setSavingEco] = useState(false);
  const [savingGang, setSavingGang] = useState(false);
  const [savingYjClass, setSavingYjClass] = useState(false);
  const [savingSavagery, setSavingSavagery] = useState(false);
  const [fx, setFx] = useState<LobbyCardFx | null>(null);
  const prevRef = useRef({
    hp: char.hpCurrent,
    shield: char.shield,
    level: char.level,
    seq: char.lastEventSeq,
  });
  const timerRef = useRef<number | null>(null);
  const keyRef = useRef(0);

  useEffect(() => {
    const prev = prevRef.current;
    const hpDiff = char.hpCurrent - prev.hp;
    const shieldDiff = char.shield - prev.shield;
    const levelDiff = char.level - prev.level;
    const seqChanged = char.lastEventSeq !== prev.seq && char.lastEventKind !== '';

    prevRef.current = {
      hp: char.hpCurrent,
      shield: char.shield,
      level: char.level,
      seq: char.lastEventSeq,
    };

    let kind: LobbyEventKind = '';
    let delta = 0;

    if (hpDiff < 0) {
      kind = 'damage';
      delta = hpDiff;
    } else if (hpDiff > 0) {
      kind = 'heal';
      delta = hpDiff;
    } else if (shieldDiff !== 0) {
      kind = 'shield';
      delta = shieldDiff;
    } else if (levelDiff > 0) {
      kind = 'levelup';
      delta = char.level;
    } else if (seqChanged) {
      kind = char.lastEventKind;
      delta = char.lastEventDelta;
    }

    if (kind) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      keyRef.current += 1;
      setFx({ key: keyRef.current, kind, delta });
      if (kind === 'damage' || kind === 'heal' || kind === 'shield' || kind === 'levelup') {
        soundEngine.playCue(kind);
      }
      timerRef.current = window.setTimeout(() => setFx(null), 900);
    }
  }, [
    char.hpCurrent,
    char.shield,
    char.level,
    char.lastEventKind,
    char.lastEventSeq,
    char.lastEventDelta,
  ]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const conditionMeta =
    CONDITION_OPTIONS.find((opt) => opt.id === char.condition) ??
    CONDITION_OPTIONS[0];
  const ConditionIcon = CONDITION_ICONS[char.condition] ?? HeartPulse;
  const possession = clamp(char.possessionLevel ?? 0, 0, 5);
  const stageMeta = POSSESSION_STAGES[possession] ?? POSSESSION_STAGES[0];

  const hpRatio = Math.min(Math.max(char.hpCurrent / Math.max(1, char.hpMax), 0), 1);
  const manaRatio = Math.min(Math.max(char.manaCurrent / Math.max(1, char.manaMax), 0), 1);
  const staminaRatio = Math.min(
    Math.max(char.staminaCurrent / Math.max(1, char.staminaMax), 0),
    1,
  );
  const shieldRatio = Math.min(Math.max(char.shield / Math.max(1, char.hpMax), 0), 1);

  const hpColor =
    char.hpCurrent <= 0
      ? 'var(--hp-zero)'
      : hpRatio <= 0.25
        ? 'var(--hp-low)'
        : hpRatio <= 0.5
          ? 'var(--hp-mid)'
          : 'var(--hp-good)';

  const cardFxClass =
    fx?.kind === 'damage'
      ? 'animate-hp-damage'
      : fx?.kind === 'heal'
        ? 'animate-hp-heal'
        : fx?.kind === 'shield'
          ? 'animate-hp-shield'
          : fx?.kind === 'levelup'
            ? 'animate-hp-levelup'
            : '';

  const floatBadge =
    fx && fx.kind !== '' ? (
      <span
        key={`badge-${fx.key}`}
        aria-live="polite"
        className="animate-delta-float pointer-events-none absolute top-2.5 right-2.5 z-10 rounded-md px-2 py-0.5 font-mono text-xs font-bold shadow-md"
        style={{
          backgroundColor:
            fx.kind === 'damage'
              ? 'rgba(220, 38, 38, 0.92)'
              : fx.kind === 'heal'
                ? 'rgba(16, 185, 129, 0.92)'
                : fx.kind === 'shield'
                  ? 'rgba(14, 165, 233, 0.92)'
                  : 'rgba(245, 158, 11, 0.95)',
          color: '#fff',
        }}
      >
        {fx.kind === 'damage'
          ? `${fx.delta}`
          : fx.kind === 'heal'
            ? `+${Math.abs(fx.delta)}`
            : fx.kind === 'shield'
              ? `Escudo ${fx.delta >= 0 ? `+${fx.delta}` : fx.delta}`
              : `Nível ${char.level}!`}
      </span>
    ) : null;

  return (
    <article
      onClick={onClick}
      className={`theme-card relative flex flex-col gap-2 sm:gap-2.5 p-2.5 sm:p-3.5 transition-colors ${
        onClick ? 'cursor-pointer hover:border-[var(--theme-border-strong)]' : ''
      } ${cardFxClass}`}
      style={
        isMine
          ? { borderColor: 'var(--theme-accent)' }
          : undefined
      }
    >
      {floatBadge}

      {/* Header: Avatar + Name + Level + Condition */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <VisualThumbnail
              visualType={char.avatarType}
              icon={char.avatarIcon}
              photoDataUrl={char.avatarPhotoUrl || null}
              alt={char.name || 'Personagem'}
              sizeClass="h-8 w-8 sm:h-10 sm:w-10"
            />
            <div className="min-w-0 flex-1">
              <h3 className="theme-heading text-xs sm:text-sm font-bold leading-tight truncate">
                {char.name || 'Personagem'}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px]">
                <span
                  className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-mono font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--theme-accent-soft)',
                    color: 'var(--theme-accent-text)',
                  }}
                >
                  <Star className="h-2.5 w-2.5" aria-hidden="true" />
                  Nv.{char.level}
                </span>
                {char.assignedPlayerId ? (
                  <span className="inline-flex items-center gap-1 min-w-0">
                    {safeProfilePhotoUrl(assignedPlayerPhotoUrl) ? (
                      <img
                        src={safeProfilePhotoUrl(assignedPlayerPhotoUrl)!}
                        alt={char.assignedPlayerName || 'Jogador'}
                        className="h-4 w-4 shrink-0 rounded-full object-cover border border-white/25"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/20 text-[9px] font-bold uppercase"
                        style={{
                          backgroundColor: isMine
                            ? 'var(--theme-accent)'
                            : 'var(--theme-surface-elevated)',
                          color: isMine
                            ? 'var(--theme-accent-contrast)'
                            : 'var(--theme-text)',
                        }}
                      >
                        {(char.assignedPlayerName || (isMine ? 'V' : 'J')).charAt(0)}
                      </span>
                    )}
                    <span
                      className={`truncate max-w-[85px] sm:max-w-[120px] ${
                        isMine ? 'font-semibold' : ''
                      }`}
                      style={{
                        color: isMine
                          ? 'var(--theme-accent-text)'
                          : 'var(--theme-text-muted)',
                      }}
                    >
                      {isMine ? 'Seu perfil' : char.assignedPlayerName || 'Vinculado'}
                    </span>
                  </span>
                ) : (
                  char.assignedPlayerName && (
                    <span
                      className="truncate max-w-[85px] sm:max-w-[120px]"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {char.assignedPlayerName}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <span
            className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-[var(--theme-radius-sm)] border px-1.5 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: `color-mix(in srgb, ${conditionMeta.color} 15%, var(--theme-surface-inset))`,
              borderColor: `color-mix(in srgb, ${conditionMeta.color} 45%, var(--theme-border))`,
              color: conditionMeta.color,
            }}
          >
            <ConditionIcon className="h-3 w-3" aria-hidden="true" />
            {conditionMeta.label}
          </span>
        </div>

        <span
          className="inline-flex sm:hidden self-start items-center gap-1 rounded-[var(--theme-radius-sm)] border px-1.5 py-0.5 text-[10px] font-bold"
          style={{
            backgroundColor: `color-mix(in srgb, ${conditionMeta.color} 15%, var(--theme-surface-inset))`,
            borderColor: `color-mix(in srgb, ${conditionMeta.color} 45%, var(--theme-border))`,
            color: conditionMeta.color,
          }}
        >
          <ConditionIcon className="h-2.5 w-2.5" aria-hidden="true" />
          {conditionMeta.label}
        </span>
      </div>

      {/* HP Bar with Shield overlay */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span
            className="flex items-center gap-1 font-semibold"
            style={{ color: 'var(--theme-text-secondary)' }}
          >
            <Heart className="h-3 w-3" style={{ color: hpColor }} aria-hidden="true" />
            Vida
          </span>
          <span className="font-mono font-bold tabular-nums">
            <span style={{ color: 'var(--theme-text)' }}>{char.hpCurrent}</span>
            <span style={{ color: 'var(--theme-text-subtle)' }}>/{char.hpMax}</span>
            {char.shield > 0 && (
              <span className="ml-1 inline-flex items-center gap-0.5 text-sky-400">
                <Shield className="h-2.5 w-2.5" aria-hidden="true" />
                +{char.shield}
              </span>
            )}
          </span>
        </div>
        <div
          className="relative h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--theme-track)' }}
        >
          <div
            className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200"
            style={{ transform: `scaleX(${hpRatio})`, backgroundColor: hpColor }}
          />
          {char.shield > 0 && (
            <div
              className="absolute inset-y-0 left-0 h-full w-full origin-left rounded-full bg-sky-400/55 transition-transform duration-200"
              style={{ transform: `scaleX(${shieldRatio})` }}
            />
          )}
        </div>
      </div>

      {/* Compact Mana + Stamina */}
      <div className={`grid gap-1.5 ${char.showMana ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {char.showMana && (
          <div className="space-y-0.5">
            <div className="flex items-center justify-between text-[10px]">
              <span
                className="flex items-center gap-0.5 font-medium truncate"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                <Gem className="h-2.5 w-2.5 shrink-0" style={{ color: 'var(--mana-good)' }} aria-hidden="true" />
                Mana
              </span>
              <span className="font-mono font-semibold tabular-nums">
                {char.manaCurrent}/{char.manaMax}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--theme-track)' }}
            >
              <div
                className="h-full w-full origin-left rounded-full transition-transform duration-200"
                style={{ transform: `scaleX(${manaRatio})`, backgroundColor: 'var(--mana-good)' }}
              />
            </div>
          </div>
        )}

        <div className="space-y-0.5">
          <div className="flex items-center justify-between text-[10px]">
            <span
              className="flex items-center gap-0.5 font-medium truncate"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <Zap className="h-2.5 w-2.5 shrink-0" style={{ color: 'var(--stamina-good)' }} aria-hidden="true" />
              Est.
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {char.staminaCurrent}/{char.staminaMax}
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--theme-track)' }}
          >
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-200"
              style={{
                transform: `scaleX(${staminaRatio})`,
                backgroundColor: 'var(--stamina-good)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Survival & Possession Footer */}
      {(char.showHunger || char.showThirst || possession > 0) && (
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t pt-1.5 text-[10px] font-mono tabular-nums"
          style={{ borderColor: 'var(--theme-divider)', color: 'var(--theme-text-muted)' }}
        >
          {char.showHunger && (
            <span className="inline-flex items-center gap-0.5">
              <Utensils className="h-2.5 w-2.5" style={{ color: 'var(--hunger-good)' }} aria-hidden="true" />
              {char.hungerCurrent}/{char.hungerMax}
            </span>
          )}
          {char.showThirst && (
            <span className="inline-flex items-center gap-0.5">
              <Droplets className="h-2.5 w-2.5" style={{ color: 'var(--thirst-good)' }} aria-hidden="true" />
              {char.thirstCurrent}/{char.thirstMax}
            </span>
          )}
          {possession > 0 && (
            <span
              className="inline-flex items-center gap-0.5 font-semibold"
              style={{ color: stageMeta.color }}
            >
              <Eye className="h-2.5 w-2.5" aria-hidden="true" />
              Poss.{possession}/5
            </span>
          )}
        </div>
      )}

      {temperatureInfo && (() => {
        const target = Math.max(0, Math.round(temperatureInfo.target));
        const current = Math.max(0, Math.round(temperatureInfo.current));
        const protectedOk = current >= target;
        const missing = Math.max(0, target - current);
        const ratio = target > 0 ? Math.min(1, current / target) : 1;
        return (
          <div className="space-y-1 border-t pt-1.5" style={{ borderColor: 'var(--theme-divider)' }}>
            <div className="flex items-center justify-between text-[10px]">
              <span
                className="inline-flex items-center gap-1 font-semibold"
                style={{ color: protectedOk ? '#6ee7b7' : '#7dd3fc' }}
              >
                {protectedOk ? (
                  <Thermometer className="h-3 w-3 shrink-0 text-emerald-300" aria-hidden="true" />
                ) : (
                  <Snowflake className="h-3 w-3 shrink-0 text-sky-300" aria-hidden="true" />
                )}
                <span>Temp.</span>
              </span>
              <span className="font-mono font-bold tabular-nums">
                <span style={{ color: protectedOk ? '#6ee7b7' : '#bae6fd' }}>{current}°</span>
                <span style={{ color: 'var(--theme-text-subtle)' }}>/{target}°</span>
                <span className="ml-1.5 font-sans text-[10px] font-bold">
                  {protectedOk ? 'Aquecida' : `-${missing}°`}
                </span>
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--theme-track)' }}
            >
              <div
                className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200"
                style={{
                  transform: `scaleX(${ratio})`,
                  backgroundColor: protectedOk ? '#34d399' : '#38bdf8',
                }}
              />
            </div>
          </div>
        );
      })()}

      {activeTrauma && (
        <div
          className="flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-rose-400/40 bg-rose-500/15 px-2 py-1 text-[10px] font-bold text-rose-200"
          title={activeTrauma.effect || activeTrauma.description || activeTrauma.title}
        >
          <AlertTriangle className="h-3 w-3 shrink-0 text-rose-300" aria-hidden="true" />
          <span className="truncate">Trauma: {activeTrauma.title}</span>
        </div>
      )}

      {isYellowjackets && (() => {
        const yjClassMeta = getYjClassMeta(char.yjClassId);
        const usedInClass =
          yjClassMeta && yjClassCounts ? (yjClassCounts[yjClassMeta.id] ?? 0) : 0;
        const overClassLimit = Boolean(
          yjClassMeta && usedInClass > yjClassMeta.maxPlayers,
        );
        const hivePicks = char.yjSkillPicks ?? [];
        const maxUnlocked = Math.min(Math.max(1, char.level ?? 1), 5);
        const hasPendingPick = Boolean(
          yjClassMeta &&
            Array.from({ length: maxUnlocked }, (_, idx) => idx + 1).some(
              (lvl) => !hivePicks.some((p) => p.level === lvl),
            ),
        );
        const attrs = char.attributes ?? [];
        const activeSkills = (char.skills ?? []).filter((sk) => sk.value !== 0);
        const shortenAttrCode = (name: string) => {
          const paren = name.match(/\(([A-Za-zÀ-ÿ0-9]{2,5})\)/);
          if (paren) return paren[1].toUpperCase();
          return name.slice(0, 3).toUpperCase();
        };
        return (
          <div
            className="border-t pt-1.5 space-y-1.5"
            style={{ borderColor: 'var(--theme-divider)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
              <div className="flex flex-wrap items-center gap-1 min-w-0">
                {yjClassMeta ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold ${
                      overClassLimit
                        ? 'border border-rose-400/50 bg-rose-500/20 text-rose-200'
                        : 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                    }`}
                    title={
                      overClassLimit
                        ? `Limite excedido (${usedInClass}/${yjClassMeta.maxPlayers})`
                        : `${yjClassMeta.name} (${usedInClass}/${yjClassMeta.limitLabel})`
                    }
                  >
                    <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{yjClassMeta.name}</span>
                    <span className="font-mono tabular-nums opacity-80">
                      {usedInClass}/{yjClassMeta.limitLabel}
                    </span>
                  </span>
                ) : (
                  <span
                    className="text-[10px] font-medium"
                    style={{ color: 'var(--theme-text-subtle)' }}
                  >
                    Sem classe
                  </span>
                )}

                {yjClassMeta && (
                  <span
                    className="font-mono font-semibold tabular-nums"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    · Colmeia {hivePicks.length}/5
                  </span>
                )}
              </div>

              {hasPendingPick && (
                <span className="rounded bg-amber-400/20 border border-amber-400/45 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-200">
                  +Hab. Nv.{Array.from({ length: maxUnlocked }, (_, i) => i + 1).find((l) => !hivePicks.some((p) => p.level === l))}
                </span>
              )}
            </div>

            {overClassLimit && yjClassMeta && (
              <p className="text-[10px] font-semibold text-rose-300">
                Aviso: limite de vagas ({usedInClass}/{yjClassMeta.maxPlayers}) excedido.
              </p>
            )}

            {isGlobalAdmin && onAssignYjClass && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-between gap-1.5"
              >
                <span
                  className="text-[10px] font-semibold shrink-0"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Classe YJ:
                </span>
                <select
                  aria-label={`Atribuir classe Yellowjackets para ${char.name || 'Personagem'}`}
                  disabled={savingYjClass}
                  value={char.yjClassId ?? ''}
                  onChange={async (e) => {
                    const nextCls = (e.target.value as YjClassId | '') || '';
                    setSavingYjClass(true);
                    try {
                      await onAssignYjClass(nextCls);
                    } finally {
                      setSavingYjClass(false);
                    }
                  }}
                  className="theme-input h-7 min-w-0 flex-1 max-w-[165px] px-2 text-[10px] font-semibold disabled:opacity-55"
                >
                  <option value="">Sem classe</option>
                  {YJ_CLASSES.map((cls) => {
                    const used = yjClassCounts ? (yjClassCounts[cls.id] ?? 0) : 0;
                    const isFull = used >= cls.maxPlayers && char.yjClassId !== cls.id;
                    return (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({used}/{cls.limitLabel}){isFull ? ' · Lotada' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Selvageria % + Raízes do Mal */}
            {(() => {
              const safeSav = sanitizeSavagery(char.savagery);
              const savStage = getYjSavageryStage(safeSav);
              const safeRole = sanitizeYjHierarchyRole(char.yjHierarchyRole) || 'sobrevivente';
              const roleMeta = getYjHierarchyRoleMeta(safeRole);
              return (
                <div className="space-y-1.5 rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/25 p-2">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                      Selvageria · <strong style={{ color: savStage.color }}>{savStage.title}</strong>
                    </span>
                    <span className="font-mono font-bold tabular-nums" style={{ color: savStage.color }}>
                      {safeSav}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${safeSav}%`,
                        background:
                          'linear-gradient(90deg, #10b981 0%, #eab308 28%, #f97316 55%, #ef4444 85%, #be123c 100%)',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1.5 text-[10px]">
                    <span style={{ color: 'var(--theme-text-muted)' }}>Raízes do Mal:</span>
                    <span className="font-bold truncate" style={{ color: roleMeta.color }}>
                      {roleMeta.title}
                    </span>
                  </div>

                  {isGlobalAdmin && onUpdateYjSavagery && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="pt-1 border-t border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                          Editar %:
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingSavagery || safeSav <= 0}
                            onClick={async () => {
                              setSavingSavagery(true);
                              try {
                                await onUpdateYjSavagery(clamp(safeSav - 5, 0, 100));
                              } finally {
                                setSavingSavagery(false);
                              }
                            }}
                            className="theme-btn-ghost h-6 px-1.5 text-[10px] font-mono font-bold tabular-nums disabled:opacity-35"
                          >
                            -5
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            disabled={savingSavagery}
                            value={safeSav}
                            onChange={(e) => {
                              const raw = Number.parseInt(e.target.value, 10);
                              const nextVal = Number.isFinite(raw) ? clamp(raw, 0, 100) : 0;
                              void onUpdateYjSavagery(nextVal);
                            }}
                            aria-label={`Selvageria de ${char.name || 'Personagem'}`}
                            className="theme-input h-6 w-12 px-1 text-center font-mono text-[10px] font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            disabled={savingSavagery || safeSav >= 100}
                            onClick={async () => {
                              setSavingSavagery(true);
                              try {
                                await onUpdateYjSavagery(clamp(safeSav + 5, 0, 100));
                              } finally {
                                setSavingSavagery(false);
                              }
                            }}
                            className="theme-btn-ghost h-6 px-1.5 text-[10px] font-mono font-bold tabular-nums disabled:opacity-35"
                          >
                            +5
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-semibold shrink-0" style={{ color: 'var(--theme-text-muted)' }}>
                          Cargo:
                        </span>
                        <select
                          aria-label={`Cargo Raízes do Mal de ${char.name || 'Personagem'}`}
                          disabled={savingSavagery}
                          value={safeRole}
                          onChange={async (e) => {
                            const nextRole = sanitizeYjHierarchyRole(e.target.value) || 'sobrevivente';
                            setSavingSavagery(true);
                            try {
                              await onUpdateYjSavagery(safeSav, nextRole);
                            } finally {
                              setSavingSavagery(false);
                            }
                          }}
                          className="theme-input h-6 min-w-0 flex-1 max-w-[165px] px-1.5 text-[10px] font-semibold"
                        >
                          {YJ_HIERARCHY_ROLES.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {attrs.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {attrs.map((attr) => (
                  <span
                    key={attr.id}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tabular-nums ${
                      attr.value > 0
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                        : 'border-white/10 bg-black/25 text-white/60'
                    }`}
                  >
                    {shortenAttrCode(attr.name)} {attr.value >= 0 ? `+${attr.value}` : attr.value}
                  </span>
                ))}
              </div>
            )}

            {activeSkills.length > 0 && (
              <p
                className="text-[10px] leading-snug line-clamp-2"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                <span className="font-semibold text-white/80">Perícias: </span>
                <span className="font-mono tabular-nums">
                  {activeSkills
                    .map(
                      (sk) =>
                        `${sk.name} ${sk.value >= 0 ? `+${sk.value}` : sk.value}`,
                    )
                    .join(' · ')}
                </span>
              </p>
            )}
          </div>
        );
      })()}

      {/* Money, Fame & Gang Strip */}
      <div
        className="border-t pt-1.5 space-y-1.5"
        style={{ borderColor: 'var(--theme-divider)' }}
      >
        {(() => {
          const charGangId: RpgGangId | '' =
            char.gangId && VALID_GANG_IDS.includes(char.gangId as RpgGangId)
              ? (char.gangId as RpgGangId)
              : '';
          const charGang = charGangId ? RPG_GANGS_BY_ID[charGangId] : null;
          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono tabular-nums">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                    <Coins className="h-3 w-3" aria-hidden="true" />
                    {char.money ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-purple-300">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    {char.fame ?? 0}
                  </span>
                  {purchasedSkillCount > 0 && (
                    <span
                      className="font-sans text-[10px] font-medium"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      · {purchasedSkillCount} hab.
                    </span>
                  )}
                  {!hideGang && charGang && (
                    <span
                      className="inline-flex items-center gap-1 font-sans text-[10px] font-bold truncate"
                      style={{ color: charGang.accentColor }}
                    >
                      <Swords className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      {charGang.name}
                    </span>
                  )}
                </div>

                {isGlobalAdmin && onAdjustEconomy && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingEco((v) => !v);
                    }}
                    className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 font-sans text-[10px] font-bold text-amber-200"
                  >
                    {editingEco ? 'Fechar' : '$/Fama'}
                  </button>
                )}
              </div>

              {!hideGang && isGlobalAdmin && onAssignGang && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center justify-between gap-1.5 pt-0.5"
                >
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-semibold shrink-0"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    <Swords className="h-2.5 w-2.5" aria-hidden="true" />
                    Gangue:
                  </span>
                  <select
                    aria-label={`Atribuir gangue para ${char.name || 'Personagem'}`}
                    disabled={savingGang}
                    value={charGangId}
                    onChange={async (e) => {
                      const nextGang = (e.target.value as RpgGangId | '') || '';
                      setSavingGang(true);
                      try {
                        await onAssignGang(nextGang);
                      } finally {
                        setSavingGang(false);
                      }
                    }}
                    className="theme-input h-7 min-w-0 flex-1 max-w-[155px] px-2 text-[10px] font-semibold disabled:opacity-55"
                  >
                    <option value="">Sem gangue</option>
                    {RPG_GANGS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          );
        })()}

        {isGlobalAdmin && onAdjustEconomy && editingEco && (() => {
          const money = char.money ?? 0;
          const fame = char.fame ?? 0;
          const parsed = Number.parseInt(manualStep, 10);
          const step = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
          const runAdjust = async (nextM: number, nextF: number) => {
            setSavingEco(true);
            try {
              await onAdjustEconomy(
                clamp(Math.round(nextM), -999999, 999999),
                clamp(Math.round(nextF), -999999, 999999),
              );
            } finally {
              setSavingEco(false);
            }
          };
          return (
            <div
              onClick={(e) => e.stopPropagation()}
              className="theme-card-inset p-2.5 space-y-2 text-[11px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-amber-300">Valor manual</span>
                <input
                  type="number"
                  min={1}
                  max={99999}
                  value={manualStep}
                  onChange={(e) => setManualStep(e.target.value)}
                  className="theme-input w-20 h-7 px-2 text-[11px] font-mono tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-amber-300">Dinheiro</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money - 10, fame)}
                    className="theme-btn-ghost h-6 px-1.5 font-mono font-bold"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money - step, fame)}
                    className="theme-btn-ghost flex h-6 items-center gap-0.5 px-1.5 text-red-300 font-semibold"
                  >
                    <Minus className="h-2.5 w-2.5" />
                    {step}
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money + step, fame)}
                    className="theme-btn-ghost flex h-6 items-center gap-0.5 px-1.5 text-emerald-300 font-semibold"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    {step}
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money + 10, fame)}
                    className="theme-btn-ghost h-6 px-1.5 font-mono font-bold"
                  >
                    +10
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-purple-300">Fama</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money, fame - 10)}
                    className="theme-btn-ghost h-6 px-1.5 font-mono font-bold"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money, fame - step)}
                    className="theme-btn-ghost flex h-6 items-center gap-0.5 px-1.5 text-red-300 font-semibold"
                  >
                    <Minus className="h-2.5 w-2.5" />
                    {step}
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money, fame + step)}
                    className="theme-btn-ghost flex h-6 items-center gap-0.5 px-1.5 text-emerald-300 font-semibold"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    {step}
                  </button>
                  <button
                    type="button"
                    disabled={savingEco}
                    onClick={() => void runAdjust(money, fame + 10)}
                    className="theme-btn-ghost h-6 px-1.5 font-mono font-bold"
                  >
                    +10
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </article>
  );
}

export function LobbyView({
  party,
  characters,
  viewers,
  currentUserId,
  viewerJoined,
  isPreview = false,
  isGlobalAdmin = false,
  personalBg,
  homeConfig,
  soundEnabled,
  unreadNotifications = 0,
  unreadChatCount = 0,
  skillCheckConfig = DEFAULT_SKILL_CHECK_CONFIG,
  skillCheckResults = [],
  diceRollResults = [],
  closingSession = false,
  showAudioBanner = false,
  audioMuted = false,
  audioTrackLabel,
  onEnableAudio,
  onStartTimer,
  onStopTimer,
  onLeaveClosedRoom,
  onToggleSound,
  onOpenFonts,
  onOpenEditHomeBackground,
  onOpenHome,
  onOpenChats,
  onOpenNotifications,
  onOpenFriends,
  onOpenSoundboard,
  onInvitePlayers,
  onCloseSession,
  onReopenSession,
  onConfirmPresence,
  onOpenDice,
  onEndOwnTurn,
  onInspectCharacter,
  onAdjustCharacterEconomy,
  onUpdateSkillCheckConfig,
  onTriggerSkillCheck,
  onTriggerTugDuel,
  onTestSkillCheck,
  onDeleteSkillCheckResult,
  onClearSkillCheckResults,
  onDeleteDiceRollResult,
  onClearDiceRollResults,
  onGrantDiceTurn,
  onEndDiceTurn,
  onRemoveViewer,
  onOpenPlayerProfile,
  assignedPlayerProfiles = {},
  purchasedSkills = [],
  screamCatalogEntries = [],
  onPurchaseSkill,
  onRefundSkill,
  onAssignCharacterGang,
  worldState,
  cluesCount = 0,
  mapPinsCount = 0,
  onOpenClues,
  onOpenMap,
  onOpenTurnOrder,
  onOpenRecap,
  questsCount = 0,
  timelineCount = 0,
  vaultGoldBalance = 0,
  pendingTradesCount = 0,
  onOpenQuests,
  onOpenEventDeck,
  onOpenTimeline,
  onOpenVaultTrade,
  yjCatalogEntries = [],
  yjBackpacksByChar = {},
  yjBuildings = [],
  yjTraumasByChar = {},
  onSaveYjClimate,
  onAssignCharacterYjClass,
  onUpdateCharacterYjSavagery,
  onPurchaseYjHiveSkill,
  onResetYjHivePick,
  onExit,
}: LobbyViewProps) {
  const [scPromptDraft, setScPromptDraft] = useState(skillCheckConfig.prompt);
  const [scBusy, setScBusy] = useState(false);
  const [tugPlayerAUid, setTugPlayerAUid] = useState('');
  const [tugPlayerBUid, setTugPlayerBUid] = useState('');
  const [timerBusy, setTimerBusy] = useState(false);
  const [removingViewerId, setRemovingViewerId] = useState<string | null>(null);
  const [showSkillCheckHistory, setShowSkillCheckHistory] = useState(true);
  const [showDiceHistory, setShowDiceHistory] = useState(true);
  const [deletingSkillId, setDeletingSkillId] = useState<string | null>(null);
  const [confirmClearSkills, setConfirmClearSkills] = useState(false);
  const [clearingSkills, setClearingSkills] = useState(false);
  const [deletingDiceId, setDeletingDiceId] = useState<string | null>(null);
  const [confirmClearDice, setConfirmClearDice] = useState(false);
  const [clearingDice, setClearingDice] = useState(false);
  const [gmSectionsOpen, setGmSectionsOpen] = useState<Record<GmLobbySectionKey, boolean>>({
    characters: true,
    checks: false,
    tools: false,
    universe: false,
    players: false,
  });
  const [yjCraftSectionOpen, setYjCraftSectionOpen] = useState(true);
  const [dismissedLevelUpKey, setDismissedLevelUpKey] = useState<string | null>(null);
  const [forcedLevelUpKey, setForcedLevelUpKey] = useState<string | null>(null);
  const [buyingLevelSkillId, setBuyingLevelSkillId] = useState<string | null>(null);
  const [levelUpError, setLevelUpError] = useState<string | null>(null);
  const [syncingYjHeader, setSyncingYjHeader] = useState(false);
  const [yjHeaderSyncMsg, setYjHeaderSyncMsg] = useState<string | null>(null);
  const [yjLobbyGeneralTab, setYjLobbyGeneralTab] = useState<YellowjacketsTab>('class');
  const [yjLobbyGeneralSyncKey, setYjLobbyGeneralSyncKey] = useState(0);
  const [yjLobbyCraftScope, setYjLobbyCraftScope] = useState<'criar' | 'cook'>('criar');
  const [yjLobbyCraftSyncKey, setYjLobbyCraftSyncKey] = useState(0);

  const toggleGmSection = (key: GmLobbySectionKey) => {
    setGmSectionsOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const jumpToGmSection = (key: GmLobbySectionKey) => {
    setGmSectionsOpen((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      document.getElementById(`gm-section-${key}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const jumpToYjGeneralTab = (tab: YellowjacketsTab) => {
    setYjLobbyGeneralTab(tab);
    setYjLobbyGeneralSyncKey((k) => k + 1);
    setGmSectionsOpen((prev) => ({ ...prev, universe: true }));
    window.setTimeout(() => {
      document.getElementById('gm-section-universe')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const jumpToYjCraftScope = (targetScope: 'criar' | 'cook') => {
    setYjLobbyCraftScope(targetScope);
    setYjLobbyCraftSyncKey((k) => k + 1);
    setYjCraftSectionOpen(true);
    window.setTimeout(() => {
      document.getElementById('gm-section-yj-craft')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  useEffect(() => {
    setScPromptDraft(skillCheckConfig.prompt);
  }, [skillCheckConfig.prompt]);

  const [presenceNowMs, setPresenceNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setPresenceNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  type RoomPresenceKind = 'in_room' | 'in_app' | 'absent';
  interface RoomPresenceEntry {
    uid: string;
    displayName: string;
    seatNumber?: number;
    isGm: boolean;
    statusKind: RoomPresenceKind;
    statusLabel: string;
    assignedCharName: string;
    avatarPhotoUrl: string | null;
  }

  const resolvePresenceStatus = (
    uid: string,
  ): { statusKind: RoomPresenceKind; statusLabel: string } => {
    const prof = assignedPlayerProfiles[uid];
    const lastMs = prof?.lastSeen?.toMillis ? prof.lastSeen.toMillis() : 0;
    const isFresh = Boolean(
      prof?.isOnline && (!lastMs || presenceNowMs - lastMs < 150000),
    );
    const isCurrentUserHere = Boolean(currentUserId && uid === currentUserId);
    if (
      isCurrentUserHere ||
      (isFresh && prof?.currentLobbyPartyId === party.partyId)
    ) {
      return { statusKind: 'in_room', statusLabel: 'Online na sala' };
    }
    if (isFresh) {
      return { statusKind: 'in_app', statusLabel: 'No app' };
    }
    return { statusKind: 'absent', statusLabel: 'Ausente' };
  };

  const roomPresenceEntries: RoomPresenceEntry[] = (() => {
    const byUid = new Map<string, RoomPresenceEntry>();
    const charByPlayerUid = new Map<string, string>();
    for (const c of characters) {
      const pid = (c.assignedPlayerId || '').trim();
      if (pid && !charByPlayerUid.has(pid)) {
        charByPlayerUid.set(pid, c.name || 'Personagem');
      }
    }

    if (party.ownerId) {
      const st = resolvePresenceStatus(party.ownerId);
      const prof = assignedPlayerProfiles[party.ownerId];
      byUid.set(party.ownerId, {
        uid: party.ownerId,
        displayName: prof?.displayName || party.ownerName || 'Mestre',
        isGm: true,
        statusKind: st.statusKind,
        statusLabel: st.statusLabel,
        assignedCharName: charByPlayerUid.get(party.ownerId) || 'Mestre da mesa',
        avatarPhotoUrl: safeProfilePhotoUrl(prof?.avatarPhotoUrl) || null,
      });
    }

    for (const v of viewers) {
      if (!v.viewerId || byUid.has(v.viewerId)) continue;
      const st = resolvePresenceStatus(v.viewerId);
      const prof = assignedPlayerProfiles[v.viewerId];
      byUid.set(v.viewerId, {
        uid: v.viewerId,
        displayName: prof?.displayName || v.displayName || 'Jogador',
        seatNumber: v.seatNumber,
        isGm: false,
        statusKind: st.statusKind,
        statusLabel: st.statusLabel,
        assignedCharName: charByPlayerUid.get(v.viewerId) || 'Sem ficha',
        avatarPhotoUrl: safeProfilePhotoUrl(prof?.avatarPhotoUrl) || null,
      });
    }

    for (const c of characters) {
      const pid = (c.assignedPlayerId || '').trim();
      if (!pid || byUid.has(pid)) continue;
      const st = resolvePresenceStatus(pid);
      const prof = assignedPlayerProfiles[pid];
      byUid.set(pid, {
        uid: pid,
        displayName: prof?.displayName || c.assignedPlayerName || 'Jogador',
        isGm: false,
        statusKind: st.statusKind,
        statusLabel: st.statusLabel,
        assignedCharName: c.name || 'Personagem',
        avatarPhotoUrl: safeProfilePhotoUrl(prof?.avatarPhotoUrl) || null,
      });
    }

    const orderRank: Record<RoomPresenceKind, number> = {
      in_room: 0,
      in_app: 1,
      absent: 2,
    };
    return Array.from(byUid.values()).sort((a, b) => {
      if (orderRank[a.statusKind] !== orderRank[b.statusKind]) {
        return orderRank[a.statusKind] - orderRank[b.statusKind];
      }
      if (a.isGm !== b.isGm) return a.isGm ? -1 : 1;
      return (a.seatNumber ?? 99) - (b.seatNumber ?? 99);
    });
  })();

  const inRoomCount = roomPresenceEntries.filter((e) => e.statusKind === 'in_room').length;
  const absentCount = roomPresenceEntries.filter((e) => e.statusKind === 'absent').length;
  const diceStatus = party.diceStatus ?? 'idle';
  const lobbyOpen = party.lobbyOpen !== false;
  const activePlayerId = party.diceActivePlayerId ?? '';
  const activePlayerName = party.diceActivePlayerName ?? '';
  const isMyTurn = Boolean(currentUserId && activePlayerId === currentUserId);
  const isPlayerTurnToRoll =
    !isGlobalAdmin &&
    isMyTurn &&
    (diceStatus === 'allowed' || diceStatus === 'rolled') &&
    lobbyOpen;
  const canRollNow = isGlobalAdmin || isPlayerTurnToRoll;
  const hasLastRoll = (party.diceLastSeq ?? 0) > 0 && Boolean(party.diceLastExpression);
  const sessionClosedForPlayer = !lobbyOpen && !isGlobalAdmin && !isPreview;

  const isYellowjacketsParty =
    party.universe === 'yellowjackets' ||
    (Boolean(homeConfig?.yellowjacketsActivePartyId) &&
      party.partyId === homeConfig?.yellowjacketsActivePartyId);

  const universeGlobalOverride = homeConfig
    ? isYellowjacketsParty
      ? {
          mode: homeConfig.yellowjacketsBgMode,
          presetId: homeConfig.yellowjacketsPresetId,
          imageUrl: homeConfig.yellowjacketsBgImage,
          overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
          customLabel: 'Fundo global de Yellowjackets',
        }
      : party.universe === 'scream'
        ? {
            mode: homeConfig.screamBgMode,
            presetId: homeConfig.screamPresetId,
            imageUrl: homeConfig.screamBgImage,
            overlay: homeConfig.screamBgOverlay ?? 50,
            customLabel: 'Fundo global de Scream',
          }
        : {
            mode: homeConfig.bgMode,
            presetId: homeConfig.presetId,
            imageUrl: homeConfig.bgImage,
            overlay: homeConfig.bgOverlay ?? 50,
            customLabel: 'Fundo global de Escola Bíblica',
          }
    : null;

  const effectiveBg = resolveEffectiveBackgroundWithGlobal(
    personalBg,
    party.bgImage || null,
    party.bgOverlay ?? 58,
    party.universe === 'scream' ? 'hcozy-neon-motel' : 'cozy-campfire',
    universeGlobalOverride,
  );

  const universeLabel =
    party.universe === 'yellowjackets'
      ? 'Yellowjackets'
      : party.universe === 'scream'
        ? 'Scream'
        : 'Loja & Classes';

  const showToolsContent = !isGlobalAdmin || gmSectionsOpen.tools;
  const showChecksContent = !isGlobalAdmin || gmSectionsOpen.checks;
  const showCharactersContent = !isGlobalAdmin || gmSectionsOpen.characters;
  const showUniverseContent = !isGlobalAdmin || gmSectionsOpen.universe;
  const showPlayersContent = !isGlobalAdmin || gmSectionsOpen.players;

  const assignedCharacter = currentUserId
    ? characters.find((c) => c.assignedPlayerId === currentUserId) ?? null
    : null;

  const yjClassCounts: Record<YjClassId, number> = {
    capita: 0,
    atacante: 0,
    zagueira: 0,
    goleira: 0,
    reserva: 0,
  };
  for (const c of characters) {
    if (c.yjClassId && c.yjClassId in yjClassCounts) {
      yjClassCounts[c.yjClassId] += 1;
    }
  }

  const pendingYjLevelUp = (() => {
    if (
      isGlobalAdmin ||
      isPreview ||
      !isYellowjacketsParty ||
      !lobbyOpen ||
      !assignedCharacter ||
      !assignedCharacter.yjClassId ||
      !onPurchaseYjHiveSkill
    ) {
      return null;
    }
    const clsMeta = getYjClassMeta(assignedCharacter.yjClassId);
    if (!clsMeta) return null;
    const maxUnlocked = clamp(assignedCharacter.level ?? 1, 1, 5);
    const existingPicks = assignedCharacter.yjSkillPicks ?? [];
    const nextLevel = Array.from({ length: maxUnlocked }, (_, i) => i + 1).find(
      (lvl) => !existingPicks.some((p) => p.level === lvl),
    );
    if (!nextLevel) return null;

    const overridesById = new Map<string, YellowjacketsCatalogEntry>();
    for (const entry of yjCatalogEntries) {
      if (entry.kind === 'hive_skill') {
        overridesById.set(entry.id, entry);
      }
    }
    const mergeNode = (base: (typeof YJ_HIVE_SKILLS)[number]) => {
      const ov = overridesById.get(base.id);
      return {
        id: base.id,
        name: ov?.name || base.name,
        description: ov?.description || base.description,
        yjClassId: (ov?.yjClassId || base.yjClassId) as YjClassId,
        hiveLevel: ov?.hiveLevel ?? base.level,
        hiveSide: (ov?.hiveSide || base.side) as 'left' | 'right',
        skillCost: ov?.skillCost ?? base.defaultCost ?? 0,
        skillCurrency: (ov?.skillCurrency || base.defaultCurrency || 'money') as
          | 'money'
          | 'fame',
      };
    };

    const classBase = YJ_HIVE_SKILLS.filter(
      (sk) => sk.yjClassId === clsMeta.id && sk.level === nextLevel,
    ).map(mergeNode);
    const extraCustom = yjCatalogEntries
      .filter(
        (e) =>
          e.kind === 'hive_skill' &&
          e.yjClassId === clsMeta.id &&
          (e.hiveLevel ?? 1) === nextLevel &&
          !YJ_HIVE_SKILLS.some((b) => b.id === e.id),
      )
      .map((e) => ({
        id: e.id,
        name: e.name,
        description: e.description,
        yjClassId: clsMeta.id,
        hiveLevel: e.hiveLevel ?? nextLevel,
        hiveSide: (e.hiveSide === 'right' ? 'right' : 'left') as 'left' | 'right',
        skillCost: e.skillCost ?? 0,
        skillCurrency: (e.skillCurrency === 'fame' ? 'fame' : 'money') as
          | 'money'
          | 'fame',
      }));

    const combined = [...classBase, ...extraCustom];
    const leftSkill = combined.find((s) => s.hiveSide === 'left') ?? null;
    const rightSkill = combined.find((s) => s.hiveSide === 'right') ?? null;
    if (!leftSkill && !rightSkill) return null;

    return {
      key: `${assignedCharacter.id}:L${nextLevel}:${clsMeta.id}`,
      char: assignedCharacter,
      classMeta: clsMeta,
      level: nextLevel,
      leftSkill,
      rightSkill,
    };
  })();

  const showYjLevelUpModal = Boolean(
    pendingYjLevelUp &&
      (forcedLevelUpKey === pendingYjLevelUp.key ||
        dismissedLevelUpKey !== pendingYjLevelUp.key),
  );

  return (
    <div className="relative min-h-dvh px-3 sm:px-6 py-4 sm:py-8 pb-24">
      <AnimatedBackground
        imageUrl={effectiveBg.imageUrl}
        imageFilter={effectiveBg.imageFilter}
        sceneBackdrop={effectiveBg.sceneBackdrop}
        overlay={effectiveBg.overlay}
        effect={effectiveBg.effect}
        bgBlur={0}
        bgBrightness={100}
        intensity="vivid"
      />

      {/* Floating Top-Right Dock in Yellowjackets Lobby (Criar -> Cozinhar -> Mochila -> Mecânicas) */}
      {isYellowjacketsParty && (
        <aside
          aria-label="Atalhos de criação e mochila de Yellowjackets no Lobby"
          className="fixed right-2.5 top-3 sm:right-5 sm:top-4 z-20 flex flex-col items-end gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              jumpToYjCraftScope('criar');
            }}
            aria-label="Abrir Criar (Costurar, Itens, Armas e Construções)"
            className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/75 px-3.5 text-xs font-extrabold tracking-wide text-amber-100 shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
            style={{
              background:
                'linear-gradient(135deg, rgba(245, 158, 11, 0.42) 0%, rgba(18, 22, 32, 0.94) 75%)',
            }}
          >
            <span aria-hidden="true" className="text-sm leading-none">🛠️</span>
            <span>Criar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              jumpToYjCraftScope('cook');
            }}
            aria-label="Abrir Cozinhar"
            className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/50 bg-zinc-950/90 px-3.5 text-xs font-bold text-amber-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
          >
            <Utensils className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Cozinhar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              jumpToYjGeneralTab('backpack');
            }}
            aria-label="Abrir Mochila e Vestuário"
            className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/45 bg-zinc-950/90 px-3.5 text-xs font-bold text-amber-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
          >
            <Backpack className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Mochila</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              jumpToYjGeneralTab('mechanic');
            }}
            aria-label="Abrir Mecânicas"
            className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-zinc-950/90 px-3.5 text-xs font-bold text-zinc-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Mecânicas</span>
          </button>
        </aside>
      )}

      <div
        className={`relative z-10 mx-auto w-full max-w-5xl space-y-5 ${
          isYellowjacketsParty ? 'pt-[192px] sm:pt-0 xl:pr-0 sm:pr-32' : ''
        }`}
      >
        {onEnableAudio && (
          <AudioUnlockBanner
            visible={showAudioBanner}
            isMuted={audioMuted}
            trackLabel={audioTrackLabel}
            onEnableAudio={onEnableAudio}
          />
        )}

        {/* Top Bar */}
        <header className="theme-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            <div
              className="flex flex-wrap items-center gap-2 text-xs font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <Radio
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: 'var(--theme-accent-text)' }}
                aria-hidden="true"
              />
              <span>
                {isPreview ? 'Prévia do Lobby' : 'Lobby ao vivo · Somente leitura'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                {viewers.length}/{MAX_LOBBY_PLAYERS} jogadores
              </span>
            </div>
            <h1 className="theme-heading mt-1 text-2xl sm:text-3xl font-bold truncate">
              {party.partyName || 'Grupo de RPG'}
            </h1>
            <p className="text-xs mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5" style={{ color: 'var(--theme-text-muted)' }}>
              <span>Mestre: {party.ownerName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium" style={{ color: 'var(--theme-accent-text)' }}>
                Cenário: {effectiveBg.label}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onToggleSound();
              }}
              title={soundEnabled ? 'Silenciar som' : 'Ligar som'}
              aria-label={soundEnabled ? 'Silenciar som' : 'Ligar som'}
              className="touch-btn theme-btn-ghost flex h-10 w-10 items-center justify-center"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            {onOpenSoundboard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onOpenSoundboard();
                }}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                Painel
              </button>
            )}
            {onOpenNotifications && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onOpenNotifications();
                }}
                aria-label="Abrir notificações e eventos"
                className="touch-btn theme-btn-ghost relative flex h-10 w-10 items-center justify-center"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>
            )}
            {onOpenFriends && (
              <button
                type="button"
                onClick={onOpenFriends}
                aria-label="Abrir amigos e quem está online"
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Amigos
              </button>
            )}
            <button
              type="button"
              onClick={onOpenChats}
              className="touch-btn theme-btn-ghost relative flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chats</span>
              {unreadChatCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold tabular-nums text-white shadow">
                  {unreadChatCount > 9 ? '9+' : unreadChatCount}
                </span>
              )}
            </button>
            {isGlobalAdmin && onOpenEditHomeBackground && (
              <button
                type="button"
                onClick={onOpenEditHomeBackground}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/15 px-3 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Fundo Global
              </button>
            )}
            {onOpenFonts && (
              <button
                type="button"
                onClick={onOpenFonts}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Som &amp; Fontes
              </button>
            )}
            <button
              type="button"
              onClick={onOpenHome}
              className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Início
            </button>
            {isGlobalAdmin && onInvitePlayers && (
              <button
                type="button"
                onClick={onInvitePlayers}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Convidar
              </button>
            )}
            {isGlobalAdmin && lobbyOpen && onCloseSession && (
              <button
                type="button"
                disabled={closingSession}
                onClick={onCloseSession}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  borderColor: 'var(--danger-border)',
                }}
              >
                <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {closingSession ? 'Encerrando...' : 'Encerrar sessão'}
              </button>
            )}
            {isGlobalAdmin && !lobbyOpen && onReopenSession && (
              <button
                type="button"
                onClick={onReopenSession}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
              >
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                Reabrir sessão
              </button>
            )}
            {!isGlobalAdmin && !isPreview && !viewerJoined && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onConfirmPresence();
                }}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Entrar na Mesa
              </button>
            )}
            {isGlobalAdmin && (
              <button
                type="button"
                onClick={onExit}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Editar ficha
              </button>
            )}
          </div>
        </header>

        {/* Compact Live Room Presence Bar (Visible to Everyone in All RPGs) */}
        <section
          aria-label="Jogadores online na sala do lobby"
          className="theme-card p-3 sm:px-4 sm:py-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs min-w-0">
              <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: 'var(--theme-text)' }}>
                <Users className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--theme-accent-text)' }} aria-hidden="true" />
                <span>Presença na sala</span>
              </span>
              <span aria-hidden="true" style={{ color: 'var(--theme-text-subtle)' }}>·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-300 tabular-nums">
                <Wifi className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{inRoomCount} online na sala</span>
              </span>
              <span aria-hidden="true" style={{ color: 'var(--theme-text-subtle)' }}>·</span>
              <span className="tabular-nums" style={{ color: 'var(--theme-text-muted)' }}>
                {absentCount} {absentCount === 1 ? 'ausente' : 'ausentes'}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--theme-text-subtle)' }}>·</span>
              <span className="font-mono tabular-nums" style={{ color: 'var(--theme-text-muted)' }}>
                {viewers.length}/{MAX_LOBBY_PLAYERS} vagas
              </span>
            </div>

            {!isGlobalAdmin && !isPreview && !viewerJoined && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onConfirmPresence();
                }}
                className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Confirmar entrada
              </button>
            )}
          </div>

          {roomPresenceEntries.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Aguardando jogadores entrarem na sala.
            </p>
          ) : (
            <div className="flex flex-wrap items-stretch gap-2">
              {roomPresenceEntries.map((entry) => {
                const isInRoom = entry.statusKind === 'in_room';
                const isInApp = entry.statusKind === 'in_app';
                const borderColor = isInRoom
                  ? 'rgba(52, 211, 153, 0.45)'
                  : isInApp
                    ? 'rgba(251, 191, 36, 0.4)'
                    : 'var(--theme-border)';
                const statusColor = isInRoom
                  ? '#6ee7b7'
                  : isInApp
                    ? '#fcd34d'
                    : 'var(--theme-text-subtle)';
                const content = (
                  <div className="flex items-center gap-2 min-w-0">
                    {entry.avatarPhotoUrl ? (
                      <img
                        src={entry.avatarPhotoUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-7 w-7 shrink-0 rounded-full object-cover border border-white/15"
                      />
                    ) : (
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                        style={{
                          backgroundColor: isInRoom
                            ? 'rgba(16, 185, 129, 0.22)'
                            : 'var(--theme-surface-elevated)',
                          color: isInRoom ? '#6ee7b7' : 'var(--theme-text-muted)',
                        }}
                      >
                        {entry.isGm ? 'M' : (entry.seatNumber ?? entry.displayName.slice(0, 1).toUpperCase())}
                      </span>
                    )}
                    <div className="min-w-0 text-left leading-tight">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="truncate text-xs font-semibold max-w-[130px]"
                          style={{ color: isInRoom ? 'var(--theme-text)' : 'var(--theme-text-muted)' }}
                        >
                          {entry.displayName}
                        </span>
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold shrink-0"
                          style={{ color: statusColor }}
                        >
                          {isInRoom ? (
                            <Wifi className="h-2.5 w-2.5" aria-hidden="true" />
                          ) : isInApp ? (
                            <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                          ) : (
                            <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                          <span>{entry.statusLabel}</span>
                        </span>
                      </div>
                      <p
                        className="truncate text-[10px] max-w-[200px]"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {entry.assignedCharName}
                      </p>
                    </div>
                  </div>
                );

                return onOpenPlayerProfile ? (
                  <button
                    key={entry.uid}
                    type="button"
                    onClick={() => onOpenPlayerProfile(entry.uid, entry.displayName)}
                    title={`${entry.displayName} · ${entry.statusLabel} · ${entry.assignedCharName}`}
                    className="touch-btn theme-card-inset flex min-h-[42px] items-center px-2.5 py-1.5 transition-colors hover:opacity-90 cursor-pointer"
                    style={{ borderColor }}
                  >
                    {content}
                  </button>
                ) : (
                  <div
                    key={entry.uid}
                    title={`${entry.displayName} · ${entry.statusLabel} · ${entry.assignedCharName}`}
                    className="theme-card-inset flex min-h-[42px] items-center px-2.5 py-1.5"
                    style={{ borderColor }}
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Centered Yellowjackets Horizontal Bar below Lobby Session */}
        {isYellowjacketsParty && (
          <nav
            aria-label="Guias centrais de Yellowjackets no Lobby"
            className="flex flex-wrap items-center justify-center gap-2 py-0.5"
          >
            {[
              { id: 'mechanic' as YellowjacketsTab, label: 'Mecânicas', icon: BookOpen },
              { id: 'animal' as YellowjacketsTab, label: 'Animais', icon: PawPrint },
              { id: 'material' as YellowjacketsTab, label: 'Materiais', icon: Leaf },
              { id: 'trauma' as YellowjacketsTab, label: 'Traumas', icon: AlertTriangle },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    jumpToYjGeneralTab(btn.id);
                  }}
                  className="touch-btn theme-btn-ghost inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-xs sm:text-sm font-bold whitespace-nowrap"
                >
                  <Icon className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Sticky Fixed GM Action Bar */}
        {isGlobalAdmin && (
          <GmLobbyStickyBar
            expandedSections={gmSectionsOpen}
            charactersCount={characters.length}
            viewersCount={viewers.length}
            universeLabel={universeLabel}
            showCraftShortcut={isYellowjacketsParty}
            craftOpen={yjCraftSectionOpen}
            timerRunning={party.timerRunning}
            timerSeconds={party.timerDurationSec ?? 0}
            onJumpSection={jumpToGmSection}
            onJumpCraft={() => {
              setYjCraftSectionOpen(true);
              window.setTimeout(() => {
                document.getElementById('gm-section-yj-craft')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }, 40);
            }}
            onExpandAll={() => {
              setGmSectionsOpen({
                characters: true,
                checks: true,
                tools: true,
                universe: true,
                players: true,
              });
              setYjCraftSectionOpen(true);
            }}
            onCollapseExtras={() => {
              setGmSectionsOpen({
                characters: true,
                checks: false,
                tools: false,
                universe: false,
                players: false,
              });
              setYjCraftSectionOpen(false);
            }}
            onOpenSoundboard={onOpenSoundboard}
            onInvitePlayers={onInvitePlayers}
            onExitToEditor={onExit}
          />
        )}

        {/* Quick Campaign Tools Bar & Live Turn Strip */}
        {(onOpenClues || onOpenMap || onOpenTurnOrder || onOpenRecap || onOpenQuests || onOpenEventDeck || onOpenTimeline || onOpenVaultTrade) && (
          <section
            id="gm-section-tools"
            aria-label="Ferramentas rápidas da campanha no lobby"
            className="theme-card p-3 sm:p-3.5 space-y-2.5 scroll-mt-20"
          >
            {isGlobalAdmin && (
              <button
                type="button"
                onClick={() => toggleGmSection('tools')}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div className="min-w-0">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                    Ferramentas da Campanha
                  </h2>
                  {!showToolsContent && (
                    <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      {cluesCount} pistas · {mapPinsCount} pinos · {questsCount} missões · $ {vaultGoldBalance} no baú
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold shrink-0">
                  {showToolsContent ? (
                    <>
                      <span>Recolher</span>
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Abrir</span>
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </span>
              </button>
            )}

            {showToolsContent && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {onOpenClues && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenClues();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Search className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Pistas</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                      {cluesCount}
                    </span>
                  </button>
                )}

                {onOpenMap && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenMap();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <MapIcon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    <span>Mapa</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                      {mapPinsCount}
                    </span>
                  </button>
                )}

                {onOpenTurnOrder && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenTurnOrder();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <ListOrdered className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    <span>Turnos</span>
                    {(worldState?.turnEntries?.length ?? 0) > 0 && (
                      <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200 tabular-nums">
                        R{worldState?.turnRound ?? 1}
                      </span>
                    )}
                  </button>
                )}

                {onOpenQuests && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenQuests();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Compass className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Missões</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                      {questsCount}
                    </span>
                  </button>
                )}

                {onOpenEventDeck && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenEventDeck();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                    <span>Cartas</span>
                  </button>
                )}

                {onOpenTimeline && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenTimeline();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Clock className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Linha do Tempo</span>
                    {timelineCount > 0 && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                        {timelineCount}
                      </span>
                    )}
                  </button>
                )}

                {onOpenVaultTrade && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenVaultTrade();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                  >
                    <Vault className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Baú & Trocas</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200 tabular-nums">
                      $ {vaultGoldBalance}
                    </span>
                    {pendingTradesCount > 0 && (
                      <span className="rounded bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-black tabular-nums">
                        +{pendingTradesCount}
                      </span>
                    )}
                  </button>
                )}

                {onOpenRecap &&
                  (isGlobalAdmin ||
                    Boolean(worldState?.recapTitle?.trim() || worldState?.recapText?.trim())) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onOpenRecap();
                      }}
                      className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>Resumo</span>
                    </button>
                  )}
              </div>

              {worldState && worldState.turnEntries.length > 0 && (() => {
                const activeIdx = Math.min(
                  worldState.turnActiveIndex,
                  worldState.turnEntries.length - 1,
                );
                const activeEntry = worldState.turnEntries[activeIdx];
                return (
                  <button
                    type="button"
                    onClick={onOpenTurnOrder}
                    className="flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-100 hover:bg-emerald-500/25"
                  >
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Rodada {worldState.turnRound}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold truncate max-w-[160px]">
                      Vez de {activeEntry?.name ?? '—'}
                    </span>
                  </button>
                );
              })()}
            </div>
            )}
          </section>
        )}

        {(isPreview || isGlobalAdmin) && !lobbyOpen && (
          <div
            role="status"
            className="theme-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
            style={{
              backgroundColor: 'var(--theme-surface-elevated)',
              borderColor: 'var(--theme-border-strong)',
            }}
          >
            <div className="min-w-0">
              <p className="text-sm font-bold" style={{ color: 'var(--theme-text)' }}>
                Sessão encerrada (lobby salvo)
              </p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Os jogadores agora veem o aviso de sessão encerrada com a opção de sair da sala, e todos os personagens, chats e notificações continuam salvos.
              </p>
            </div>
            {onReopenSession && (
              <button
                type="button"
                onClick={onReopenSession}
                className="touch-btn theme-btn-primary flex h-10 shrink-0 items-center gap-1.5 px-4 text-xs font-bold whitespace-nowrap"
              >
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                Reabrir sessão agora
              </button>
            )}
          </div>
        )}

        {/* Collapsible GM Wrapper for Timer, Históricos & Skill Checks */}
        {isGlobalAdmin && (
          <section
            id="gm-section-checks"
            aria-label="Testes, Timer e Históricos do Mestre"
            className="theme-card p-3 sm:p-3.5 scroll-mt-20"
          >
            <button
              type="button"
              onClick={() => toggleGmSection('checks')}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <div className="min-w-0">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                  Testes, Timer &amp; Históricos
                </h2>
                {!showChecksContent && (
                  <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {skillCheckConfig.enabled ? 'Skill Check ativo' : 'Skill Check pausado'} · {skillCheckResults.length} testes · {diceRollResults.length} rolagens
                  </p>
                )}
              </div>
              <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold shrink-0">
                {showChecksContent ? (
                  <>
                    <span>Recolher</span>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <span>Abrir</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </span>
            </button>
          </section>
        )}

        {/* GM Countdown Timer Presets */}
        {showChecksContent && isGlobalAdmin && (onStartTimer || onStopTimer) && (
          <section
            aria-label="Temporizador da Mesa"
            className="theme-card flex flex-wrap items-center justify-between gap-2.5 p-3.5"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlarmClock className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  Temporizador da Mesa
                </h2>
                <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                  Visível para todos com alerta ao zerar.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onStartTimer &&
                [
                  { label: '10s', sec: 10 },
                  { label: '15s', sec: 15 },
                  { label: '30s', sec: 30 },
                  { label: '1 min', sec: 60 },
                ].map((preset) => (
                  <button
                    key={preset.sec}
                    type="button"
                    disabled={timerBusy}
                    onClick={async () => {
                      setTimerBusy(true);
                      try {
                        await onStartTimer(preset.sec);
                      } finally {
                        setTimerBusy(false);
                      }
                    }}
                    className="touch-btn min-h-[40px] rounded-[var(--theme-radius-sm)] border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-bold text-amber-100 tabular-nums hover:bg-amber-500/25 disabled:opacity-50"
                  >
                    {preset.label}
                  </button>
                ))}
              {party.timerRunning && onStopTimer && (
                <button
                  type="button"
                  disabled={timerBusy}
                  onClick={async () => {
                    setTimerBusy(true);
                    try {
                      await onStopTimer();
                    } finally {
                      setTimerBusy(false);
                    }
                  }}
                  className="touch-btn min-h-[40px] flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/45 bg-red-500/20 px-3 text-xs font-bold text-red-100 hover:bg-red-500/30 disabled:opacity-50"
                >
                  <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Parar
                </button>
              )}
            </div>
          </section>
        )}

        {/* Real-time Turn Notification Banner */}
        {isPlayerTurnToRoll && (
          <div
            role="alert"
            className="animate-turn-glow theme-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
            style={{
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              borderColor: 'rgba(245, 158, 11, 0.65)',
            }}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-zinc-950">
                <Bell className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-amber-300">
                  O Mestre liberou você para jogar o dado!
                </p>
                <p className="text-xs text-amber-100/80">
                  {diceStatus === 'rolled'
                    ? 'Rolagem registrada — continue rolando quantas vezes precisar ou encerre seu turno.'
                    : 'Você pode rolar quantas vezes precisar neste turno até o Mestre (ou você) encerrar.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenDice}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] bg-amber-500 px-4 text-xs font-bold text-zinc-950 transition-transform active:scale-95"
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
                Jogar dado
              </button>
              <button
                type="button"
                onClick={onEndOwnTurn}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold"
              >
                <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Encerrar turno
              </button>
            </div>
          </div>
        )}

        {!isMyTurn && activePlayerId && (
          <div className="theme-card-inset flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
              <Dices className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-accent-text)' }} aria-hidden="true" />
              <span>
                Turno de <strong>{activePlayerName || 'Jogador'}</strong> ·{' '}
                {diceStatus === 'rolled' ? 'em turno (pode continuar rolando)' : 'pode rolar o dado'}
              </span>
            </span>
          </div>
        )}

        {/* Last Roll Feed */}
        {hasLastRoll && (
          <div className="theme-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Dices
                className="h-4 w-4 shrink-0"
                style={{
                  color:
                    party.diceLastFlag === 'crit'
                      ? '#10b981'
                      : party.diceLastFlag === 'fail'
                        ? '#ef4444'
                        : 'var(--theme-accent-text)',
                }}
                aria-hidden="true"
              />
              <div className="min-w-0 text-xs">
                <span style={{ color: 'var(--theme-text-muted)' }}>
                  Última rolagem ·{' '}
                </span>
                <strong style={{ color: 'var(--theme-text)' }}>
                  {party.diceLastBy}
                </strong>{' '}
                <span className="font-mono" style={{ color: 'var(--theme-text-muted)' }}>
                  ({party.diceLastExpression}) {party.diceLastBreakdown}
                </span>
              </div>
            </div>
            <span
              className="font-mono text-xl font-bold tabular-nums shrink-0"
              style={{
                color:
                  party.diceLastFlag === 'crit'
                    ? '#10b981'
                    : party.diceLastFlag === 'fail'
                      ? '#ef4444'
                      : 'var(--theme-text)',
              }}
            >
              {party.diceLastTotal}
            </span>
          </div>
        )}

        {/* Side-by-Side Row: Skill Checks History + Dice Roll History */}
        {showChecksContent && (skillCheckResults.length > 0 || diceRollResults.length > 0 || !isPreview || isGlobalAdmin) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            {/* Skill Check Results Feed */}
            {showSkillCheckHistory ? (
              <section
                className="theme-card p-3.5 sm:p-4 space-y-2.5 border border-white/15"
                aria-label="Resultados de Skill Check"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider min-w-0 truncate"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Skill Checks ({skillCheckResults.length})
                    </span>
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isGlobalAdmin && skillCheckResults.length > 0 && onClearSkillCheckResults && (
                      confirmClearSkills ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={clearingSkills}
                            onClick={async () => {
                              setClearingSkills(true);
                              try {
                                await onClearSkillCheckResults();
                                setConfirmClearSkills(false);
                              } finally {
                                setClearingSkills(false);
                              }
                            }}
                            className="touch-btn flex h-8 items-center rounded-[var(--theme-radius-sm)] bg-red-600 px-2.5 text-[11px] font-bold text-white whitespace-nowrap disabled:opacity-50"
                          >
                            {clearingSkills ? 'Apagando...' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            disabled={clearingSkills}
                            onClick={() => setConfirmClearSkills(false)}
                            className="touch-btn theme-btn-ghost flex h-8 items-center px-2 text-[11px] font-semibold"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmClearSkills(true)}
                          className="touch-btn flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-2.5 text-[11px] font-bold text-red-200 whitespace-nowrap hover:bg-red-500/25"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Limpar tudo
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => setShowSkillCheckHistory(false)}
                      aria-label="Fechar histórico de Skill Checks"
                      className="touch-btn theme-btn-ghost flex h-8 shrink-0 items-center gap-1 px-2.5 text-[11px] font-bold whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Fechar
                    </button>
                  </div>
                </div>
                {skillCheckResults.length === 0 ? (
                  <p className="text-xs py-1" style={{ color: 'var(--theme-text-muted)' }}>
                    Nenhuma Skill Check registrada ainda.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {skillCheckResults.slice(0, 8).map((res) => (
                      <div
                        key={res.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                          res.passed
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                            : 'border-red-400/40 bg-red-500/15 text-red-100'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {res.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold truncate">{res.playerName}</p>
                            <p className="text-[10px] opacity-80 truncate tabular-nums">
                              {isCompetitionDuelMode(res.mode)
                                ? `${DUEL_KIND_LABELS[res.mode as DuelKind]} · `
                                : ''}
                              {res.speed ? `${SKILL_CHECK_SPEED_META[res.speed].shortLabel} · ` : ''}
                              {(res.reactionMs / 1000).toFixed(2)}s
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                              res.passed
                                ? 'bg-emerald-500 text-zinc-950'
                                : 'bg-red-500 text-white'
                            }`}
                          >
                            {res.passed ? 'Acertou' : 'Errou'}
                          </span>
                          {isGlobalAdmin && onDeleteSkillCheckResult && (
                            <button
                              type="button"
                              disabled={deletingSkillId === res.id}
                              onClick={async () => {
                                setDeletingSkillId(res.id);
                                try {
                                  await onDeleteSkillCheckResult(res.id);
                                } finally {
                                  setDeletingSkillId((cur) => (cur === res.id ? null : cur));
                                }
                              }}
                              title={`Apagar resultado de ${res.playerName}`}
                              aria-label={`Apagar resultado de ${res.playerName}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/30 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <div className="theme-card flex items-center justify-between gap-2 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--theme-text)' }}>
                  <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Skill Checks ({skillCheckResults.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowSkillCheckHistory(true)}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-[11px] font-bold"
                >
                  Abrir
                </button>
              </div>
            )}

            {/* Dice Roll History Feed */}
            {showDiceHistory ? (
              <section
                className="theme-card p-3.5 sm:p-4 space-y-2.5 border border-white/15"
                aria-label="Histórico de Dados da Mesa"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider min-w-0 truncate"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    <Dices className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Histórico de Dados ({diceRollResults.length})
                    </span>
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isGlobalAdmin && diceRollResults.length > 0 && onClearDiceRollResults && (
                      confirmClearDice ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={clearingDice}
                            onClick={async () => {
                              setClearingDice(true);
                              try {
                                await onClearDiceRollResults();
                                setConfirmClearDice(false);
                              } finally {
                                setClearingDice(false);
                              }
                            }}
                            className="touch-btn flex h-8 items-center rounded-[var(--theme-radius-sm)] bg-red-600 px-2.5 text-[11px] font-bold text-white whitespace-nowrap disabled:opacity-50"
                          >
                            {clearingDice ? 'Apagando...' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            disabled={clearingDice}
                            onClick={() => setConfirmClearDice(false)}
                            className="touch-btn theme-btn-ghost flex h-8 items-center px-2 text-[11px] font-semibold"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmClearDice(true)}
                          className="touch-btn flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-2.5 text-[11px] font-bold text-red-200 whitespace-nowrap hover:bg-red-500/25"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Limpar tudo
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => setShowDiceHistory(false)}
                      aria-label="Fechar histórico de dados"
                      className="touch-btn theme-btn-ghost flex h-8 shrink-0 items-center gap-1 px-2.5 text-[11px] font-bold whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Fechar
                    </button>
                  </div>
                </div>
                {diceRollResults.length === 0 ? (
                  <p className="text-xs py-1" style={{ color: 'var(--theme-text-muted)' }}>
                    Nenhuma rolagem registrada ainda. Role um dado para aparecer aqui.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {diceRollResults.slice(0, 8).map((res) => {
                      const isSelf = Boolean(currentUserId && res.playerUid === currentUserId);
                      const isCrit = res.flag === 'crit';
                      const isFail = res.flag === 'fail';
                      return (
                        <div
                          key={res.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                            isCrit
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                              : isFail
                                ? 'border-red-400/40 bg-red-500/15 text-red-100'
                                : 'border-amber-400/30 bg-amber-500/10 text-zinc-100'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Dices
                              className={`h-4 w-4 shrink-0 ${
                                isCrit ? 'text-emerald-400' : isFail ? 'text-red-400' : 'text-amber-300'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="font-bold truncate">
                                {res.playerName}
                                {res.isGm ? ' (Mestre)' : isSelf ? ' (Você)' : ''}
                              </p>
                              <p className="font-mono text-[10px] opacity-85 truncate tabular-nums">
                                {res.expression}
                                {res.breakdown ? ` · ${res.breakdown}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {(isCrit || isFail) && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                                  isCrit ? 'bg-emerald-500 text-zinc-950' : 'bg-red-500 text-white'
                                }`}
                              >
                                {isCrit ? 'Crit' : 'Falha'}
                              </span>
                            )}
                            <span
                              className={`rounded-md px-2 py-0.5 font-mono text-sm font-extrabold tabular-nums ${
                                isCrit
                                  ? 'bg-emerald-500 text-zinc-950'
                                  : isFail
                                    ? 'bg-red-500 text-white'
                                    : 'bg-amber-400 text-zinc-950'
                              }`}
                            >
                              {res.total}
                            </span>
                            {isGlobalAdmin && onDeleteDiceRollResult && (
                              <button
                                type="button"
                                disabled={deletingDiceId === res.id}
                                onClick={async () => {
                                  setDeletingDiceId(res.id);
                                  try {
                                    await onDeleteDiceRollResult(res.id);
                                  } finally {
                                    setDeletingDiceId((cur) => (cur === res.id ? null : cur));
                                  }
                                }}
                                title={`Apagar rolagem de ${res.playerName}`}
                                aria-label={`Apagar rolagem de ${res.playerName}`}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/30 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              <div className="theme-card flex items-center justify-between gap-2 px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--theme-text)' }}>
                  <Dices className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Histórico de Dados ({diceRollResults.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowDiceHistory(true)}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-[11px] font-bold"
                >
                  Abrir
                </button>
              </div>
            )}
          </div>
        )}

        {/* Admin-Only Skill Check Control Panel */}
        {showChecksContent && isGlobalAdmin && (onUpdateSkillCheckConfig || onTriggerSkillCheck || onTriggerTugDuel || onTestSkillCheck) && (() => {
          const targetMap = new Map<string, string>();
          viewers.forEach((v) => {
            if (v.viewerId) targetMap.set(v.viewerId, v.displayName || 'Jogador');
          });
          characters.forEach((c) => {
            if (c.assignedPlayerId && !targetMap.has(c.assignedPlayerId)) {
              targetMap.set(
                c.assignedPlayerId,
                c.assignedPlayerName || c.name || 'Jogador',
              );
            }
          });
          const eligibleTargets = Array.from(targetMap.entries()).map(([uid, name]) => ({
            uid,
            name,
          }));
          const selectedUids =
            skillCheckConfig.targetUids && skillCheckConfig.targetUids.length > 0
              ? skillCheckConfig.targetUids
              : skillCheckConfig.targetUid
                ? [skillCheckConfig.targetUid]
                : [];
          const activeSpeed: SkillCheckSpeed = skillCheckConfig.speed || 'normal';
          const activeSpeedMeta = SKILL_CHECK_SPEED_META[activeSpeed];
          const isCompetitionMode = isCompetitionDuelMode(skillCheckConfig.mode);
          const activeDuelKind: DuelKind = isCompetitionMode
            ? (skillCheckConfig.mode as DuelKind)
            : 'tug';
          const activeDuelLabel = DUEL_KIND_LABELS[activeDuelKind];
          const resolvedTugAUid = eligibleTargets.some((t) => t.uid === tugPlayerAUid)
            ? tugPlayerAUid
            : (eligibleTargets[0]?.uid ?? '');
          const resolvedTugBUid = eligibleTargets.some(
            (t) => t.uid === tugPlayerBUid && t.uid !== resolvedTugAUid,
          )
            ? tugPlayerBUid
            : (eligibleTargets.find((t) => t.uid !== resolvedTugAUid)?.uid ?? '');
          const tugPlayerA = eligibleTargets.find((t) => t.uid === resolvedTugAUid) ?? null;
          const tugPlayerB = eligibleTargets.find((t) => t.uid === resolvedTugBUid) ?? null;

          const toggleTargetUid = async (uid: string) => {
            if (!onUpdateSkillCheckConfig) return;
            const exists = selectedUids.includes(uid);
            const nextUids = exists
              ? selectedUids.filter((id) => id !== uid)
              : [...selectedUids, uid].slice(0, 12);
            const names = nextUids.map((id) => targetMap.get(id) || 'Jogador');
            const targetName =
              nextUids.length === 0
                ? 'Todos os jogadores'
                : nextUids.length === 1
                  ? names[0]
                  : `${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}`;
            setScBusy(true);
            try {
              await onUpdateSkillCheckConfig({
                targetUid: nextUids.length === 1 ? nextUids[0] : '',
                targetUids: nextUids,
                targetName,
              });
            } finally {
              setScBusy(false);
            }
          };

          return (
            <section className="theme-card p-4 space-y-3 border border-amber-400/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                    {isCompetitionMode ? (
                      <Swords className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Skill Check (Admin) · {activeSpeedMeta.label}
                    </h2>
                    <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                      {isCompetitionMode
                        ? `Competição: ${activeDuelLabel} · escolha 2 jogadores (todos veem ao vivo).`
                        : 'Escolha o formato, a velocidade e quem precisa acertar.'}
                    </p>
                  </div>
                </div>

                {onUpdateSkillCheckConfig && (
                  <button
                    type="button"
                    disabled={scBusy}
                    onClick={async () => {
                      setScBusy(true);
                      try {
                        await onUpdateSkillCheckConfig({
                          enabled: !skillCheckConfig.enabled,
                        });
                      } finally {
                        setScBusy(false);
                      }
                    }}
                    className={`touch-btn h-8 whitespace-nowrap rounded-xl px-3 text-xs font-bold border ${
                      skillCheckConfig.enabled
                        ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                        : 'border-white/15 bg-black/25 text-zinc-300'
                    }`}
                  >
                    {skillCheckConfig.enabled ? 'Ativado' : 'Desativado'}
                  </button>
                )}
              </div>

              {/* Format selection */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {(
                  [
                    { id: 'needle', label: 'Ponteiro' },
                    { id: 'tap', label: 'Alvo Rápido' },
                    { id: 'shrink', label: 'Círculo' },
                    { id: 'mash', label: 'Encher Barra' },
                    { id: 'pressure', label: 'Manter na Linha' },
                    { id: 'tug', label: 'Cabo de Guerra' },
                    { id: 'targets', label: 'Chuva de Alvos' },
                    { id: 'precision', label: 'Duelo de Precisão' },
                    { id: 'sequence', label: 'Sequência Relâmpago' },
                    { id: 'random', label: 'Aleatório' },
                  ] as { id: SkillCheckModeSetting; label: string }[]
                ).map((opt) => {
                  const selected = skillCheckConfig.mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={scBusy}
                      onClick={async () => {
                        if (!onUpdateSkillCheckConfig) return;
                        setScBusy(true);
                        try {
                          await onUpdateSkillCheckConfig({ mode: opt.id });
                        } finally {
                          setScBusy(false);
                        }
                      }}
                      className="touch-btn whitespace-nowrap rounded-xl border py-2 px-2 text-xs font-semibold truncate"
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              borderColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              borderColor: 'var(--theme-border)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Speed & zone difficulty selection */}
              <div className="grid grid-cols-3 gap-1.5">
                {(['normal', 'fast', 'extreme'] as SkillCheckSpeed[]).map((spd) => {
                  const selected = activeSpeed === spd;
                  const meta = SKILL_CHECK_SPEED_META[spd];
                  return (
                    <button
                      key={spd}
                      type="button"
                      disabled={scBusy}
                      onClick={async () => {
                        if (!onUpdateSkillCheckConfig) return;
                        setScBusy(true);
                        try {
                          await onUpdateSkillCheckConfig({ speed: spd });
                        } finally {
                          setScBusy(false);
                        }
                      }}
                      className="touch-btn whitespace-nowrap rounded-xl border py-2 px-2 text-xs font-semibold tabular-nums"
                      style={
                        selected
                          ? {
                              backgroundColor:
                                spd === 'extreme'
                                  ? 'rgba(239, 68, 68, 0.28)'
                                  : spd === 'fast'
                                    ? 'rgba(245, 158, 11, 0.28)'
                                    : 'rgba(16, 185, 129, 0.24)',
                              borderColor:
                                spd === 'extreme'
                                  ? 'rgba(248, 113, 113, 0.7)'
                                  : spd === 'fast'
                                    ? 'rgba(251, 191, 36, 0.7)'
                                    : 'rgba(52, 211, 153, 0.65)',
                              color: '#f8fafc',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              borderColor: 'var(--theme-border)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              {/* Target selection OR 2-Duelist selector for Competitive Duels */}
              {isCompetitionMode ? (
                <div className="theme-card-inset p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-amber-200">
                      <Swords className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      Duelistas · {activeDuelLabel}
                    </span>
                    {tugPlayerA && tugPlayerB && (
                      <span className="font-semibold text-zinc-200 truncate max-w-[260px]">
                        {tugPlayerA.name} × {tugPlayerB.name}
                      </span>
                    )}
                  </div>

                  {eligibleTargets.length < 2 ? (
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      Aguardando pelo menos 2 jogadores entrarem na mesa para o duelo ao vivo (você ainda pode clicar em Testar na minha tela contra o Bot).
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Jogador 1 (Esquerda)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {eligibleTargets.map((target) => {
                            const selected = target.uid === resolvedTugAUid;
                            return (
                              <button
                                key={`tug-a-${target.uid}`}
                                type="button"
                                disabled={scBusy}
                                onClick={() => {
                                  if (target.uid === resolvedTugBUid) {
                                    setTugPlayerBUid(resolvedTugAUid);
                                  }
                                  setTugPlayerAUid(target.uid);
                                }}
                                className="touch-btn h-8 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold max-w-[160px] truncate"
                                style={
                                  selected
                                    ? {
                                        backgroundColor: 'rgba(245, 158, 11, 0.28)',
                                        borderColor: 'rgba(251, 191, 36, 0.8)',
                                        color: '#fef3c7',
                                      }
                                    : {
                                        backgroundColor: 'var(--theme-surface-inset)',
                                        borderColor: 'var(--theme-border)',
                                        color: 'var(--theme-text-muted)',
                                      }
                                }
                              >
                                {target.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          Jogador 2 (Direita)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {eligibleTargets.map((target) => {
                            const selected = target.uid === resolvedTugBUid;
                            return (
                              <button
                                key={`tug-b-${target.uid}`}
                                type="button"
                                disabled={scBusy}
                                onClick={() => {
                                  if (target.uid === resolvedTugAUid) {
                                    setTugPlayerAUid(resolvedTugBUid);
                                  }
                                  setTugPlayerBUid(target.uid);
                                }}
                                className="touch-btn h-8 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold max-w-[160px] truncate"
                                style={
                                  selected
                                    ? {
                                        backgroundColor: 'rgba(16, 185, 129, 0.24)',
                                        borderColor: 'rgba(52, 211, 153, 0.8)',
                                        color: '#d1fae5',
                                      }
                                    : {
                                        backgroundColor: 'var(--theme-surface-inset)',
                                        borderColor: 'var(--theme-border)',
                                        color: 'var(--theme-text-muted)',
                                      }
                                }
                              >
                                {target.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                onUpdateSkillCheckConfig && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: 'var(--theme-text-muted)' }}>
                        Quem recebe a Skill Check:
                      </span>
                      <span className="font-semibold text-amber-200 truncate max-w-[220px]">
                        {selectedUids.length === 0
                          ? 'Todos os jogadores'
                          : skillCheckConfig.targetName}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={scBusy}
                        onClick={async () => {
                          setScBusy(true);
                          try {
                            await onUpdateSkillCheckConfig({
                              targetUid: '',
                              targetUids: [],
                              targetName: 'Todos os jogadores',
                            });
                          } finally {
                            setScBusy(false);
                          }
                        }}
                        className="touch-btn h-9 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold"
                        style={
                          selectedUids.length === 0
                            ? {
                                backgroundColor: 'var(--theme-accent)',
                                borderColor: 'var(--theme-accent)',
                                color: 'var(--theme-accent-contrast)',
                              }
                            : {
                                backgroundColor: 'var(--theme-surface-inset)',
                                borderColor: 'var(--theme-border)',
                                color: 'var(--theme-text-muted)',
                              }
                        }
                      >
                        Todos os jogadores
                      </button>
                      {eligibleTargets.map((target) => {
                        const checked = selectedUids.includes(target.uid);
                        return (
                          <button
                            key={target.uid}
                            type="button"
                            disabled={scBusy}
                            onClick={() => void toggleTargetUid(target.uid)}
                            className="touch-btn h-9 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold max-w-[180px] truncate"
                            style={
                              checked
                                ? {
                                    backgroundColor: 'rgba(16, 185, 129, 0.24)',
                                    borderColor: 'rgba(52, 211, 153, 0.7)',
                                    color: '#ecfdf5',
                                  }
                                : {
                                    backgroundColor: 'var(--theme-surface-inset)',
                                    borderColor: 'var(--theme-border)',
                                    color: 'var(--theme-text-muted)',
                                  }
                            }
                          >
                            {target.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              )}

              <input
                type="text"
                maxLength={60}
                value={scPromptDraft}
                onChange={(e) => setScPromptDraft(e.target.value)}
                placeholder={
                  isCompetitionMode
                    ? `Título do duelo (${activeDuelLabel})`
                    : 'Título (ex: Esquive do ataque!)'
                }
                className="theme-input h-9 w-full px-3 text-xs"
              />

              <div className="flex flex-wrap items-center justify-end gap-2">
                {onTestSkillCheck && (
                  <button
                    type="button"
                    onClick={() =>
                      onTestSkillCheck(
                        skillCheckConfig.mode,
                        scPromptDraft.trim() ||
                          (isCompetitionMode ? `${activeDuelLabel}!` : 'Teste de Reflexo!'),
                        activeSpeed,
                      )
                    }
                    className="touch-btn theme-btn-ghost flex h-9 whitespace-nowrap items-center gap-1.5 px-3 text-xs font-semibold"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                    Testar na minha tela
                  </button>
                )}
                {isCompetitionMode
                  ? onTriggerTugDuel && (
                      <button
                        type="button"
                        disabled={
                          scBusy ||
                          !tugPlayerA ||
                          !tugPlayerB ||
                          tugPlayerA.uid === tugPlayerB.uid
                        }
                        onClick={async () => {
                          if (!tugPlayerA || !tugPlayerB) return;
                          setScBusy(true);
                          try {
                            await onTriggerTugDuel({
                              duelKind: activeDuelKind,
                              playerAUid: tugPlayerA.uid,
                              playerAName: tugPlayerA.name,
                              playerBUid: tugPlayerB.uid,
                              playerBName: tugPlayerB.name,
                              speed: activeSpeed,
                              prompt: scPromptDraft.trim() || `${activeDuelLabel}!`,
                            });
                          } finally {
                            setScBusy(false);
                          }
                        }}
                        className="touch-btn flex h-9 whitespace-nowrap items-center gap-1.5 rounded-[var(--theme-radius-sm)] bg-amber-500 px-4 text-xs font-bold text-zinc-950 tabular-nums disabled:opacity-50"
                      >
                        <Swords className="h-3.5 w-3.5" />
                        Iniciar Duelo ({activeSpeedMeta.shortLabel})
                      </button>
                    )
                  : onTriggerSkillCheck && (
                      <button
                        type="button"
                        disabled={scBusy}
                        onClick={async () => {
                          setScBusy(true);
                          try {
                            await onTriggerSkillCheck({
                              prompt: scPromptDraft.trim() || 'Teste de Reflexo!',
                              speed: activeSpeed,
                            });
                          } finally {
                            setScBusy(false);
                          }
                        }}
                        className="touch-btn flex h-9 whitespace-nowrap items-center gap-1.5 rounded-[var(--theme-radius-sm)] bg-amber-500 px-4 text-xs font-bold text-zinc-950 tabular-nums"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Disparar Skill Check ({activeSpeedMeta.shortLabel})
                      </button>
                    )}
              </div>
            </section>
          );
        })()}

        {/* Characters Lobby Grid (up to 12) */}
        <section
          id="gm-section-characters"
          aria-label="Lista de personagens no lobby"
          className="space-y-3 scroll-mt-20"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="theme-heading text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
              Personagens ({characters.length}/{MAX_LOBBY_PLAYERS})
            </h2>
            {isGlobalAdmin ? (
              <button
                type="button"
                onClick={() => toggleGmSection('characters')}
                className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold"
              >
                {showCharactersContent ? (
                  <>
                    <span>Recolher</span>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <span>Abrir</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            ) : (
              <span className="text-xs" style={{ color: 'var(--theme-text-subtle)' }}>
                Atualizações e efeitos em tempo real
              </span>
            )}
          </div>

          {showCharactersContent && (
            <div className="space-y-3">
              {isYellowjacketsParty && (
                <YjClimateBar
                  seasonName={worldState?.seasonName || 'Outono'}
                  requiredTemperature={worldState?.requiredTemperature ?? 20}
                  isGlobalAdmin={isGlobalAdmin}
                  onSaveClimate={onSaveYjClimate}
                  compact
                />
              )}

              {pendingYjLevelUp && !showYjLevelUpModal && (
                <div className="theme-card-inset flex flex-wrap items-center justify-between gap-2 border border-amber-400/50 bg-amber-500/15 px-3 py-2.5 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span className="font-semibold text-amber-100">
                      Você subiu de nível! Escolha sua habilidade de{' '}
                      <strong className="text-amber-300">
                        Nível {pendingYjLevelUp.level}
                      </strong>{' '}
                      na Colmeia ({pendingYjLevelUp.classMeta.name}).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLevelUpError(null);
                      setForcedLevelUpKey(pendingYjLevelUp.key);
                    }}
                    className="touch-btn rounded-[var(--theme-radius-sm)] bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 shrink-0"
                  >
                    Escolher habilidade
                  </button>
                </div>
              )}

              {characters.length === 0 ? (
                <div className="theme-card p-6 text-center text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                  O Mestre ainda não adicionou personagens à lista do lobby.
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {characters.map((char) => {
                    const assignedProf = char.assignedPlayerId
                      ? assignedPlayerProfiles[char.assignedPlayerId]
                      : undefined;
                    const charSkillCount = purchasedSkills.filter(
                      (ps) => ps.charId === char.id,
                    ).length;
                    const charTrauma =
                      isYellowjacketsParty ? (yjTraumasByChar[char.id] ?? null) : null;
                    const charTempInfo = isYellowjacketsParty
                      ? {
                          current: computeSurvivorWarmth(yjBackpacksByChar[char.id]),
                          target: worldState?.requiredTemperature ?? 20,
                          seasonName: worldState?.seasonName || 'Outono',
                        }
                      : null;
                    return (
                      <LobbyCharacterCard
                        key={char.id}
                        char={char}
                        isMine={Boolean(currentUserId && char.assignedPlayerId === currentUserId)}
                        isGlobalAdmin={isGlobalAdmin}
                        hideGang={party.universe === 'scream' || isYellowjacketsParty}
                        isYellowjackets={isYellowjacketsParty}
                        yjClassCounts={yjClassCounts}
                        assignedPlayerPhotoUrl={assignedProf?.avatarPhotoUrl ?? null}
                        purchasedSkillCount={charSkillCount}
                        activeTrauma={charTrauma}
                        temperatureInfo={charTempInfo}
                        onAdjustEconomy={
                          isGlobalAdmin && onAdjustCharacterEconomy
                            ? (nextM, nextF) => onAdjustCharacterEconomy(char.id, nextM, nextF)
                            : undefined
                        }
                        onAssignGang={
                          party.universe !== 'scream' &&
                          !isYellowjacketsParty &&
                          isGlobalAdmin &&
                          onAssignCharacterGang
                            ? (nextGang) => onAssignCharacterGang(char.id, nextGang)
                            : undefined
                        }
                        onAssignYjClass={
                          isYellowjacketsParty &&
                          isGlobalAdmin &&
                          onAssignCharacterYjClass
                            ? (nextCls) => onAssignCharacterYjClass(char.id, nextCls)
                            : undefined
                        }
                        onUpdateYjSavagery={
                          isYellowjacketsParty &&
                          isGlobalAdmin &&
                          onUpdateCharacterYjSavagery
                            ? (nextSav, nextRole) =>
                                onUpdateCharacterYjSavagery(char.id, nextSav, nextRole)
                            : undefined
                        }
                        onClick={
                          onInspectCharacter && !sessionClosedForPlayer
                            ? () => onInspectCharacter(char)
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Fixed In-Lobby Universe Systems (Escola / Scream / Yellowjackets General + Separate Craft Block) */}
        {(() => {
          const assignedProfile = assignedCharacter?.assignedPlayerId
            ? (assignedPlayerProfiles[assignedCharacter.assignedPlayerId] ?? null)
            : null;
          const isScreamParty = party.universe === 'scream';
          const isYjParty = isYellowjacketsParty;
          const showYjCraftContent = !isGlobalAdmin || yjCraftSectionOpen;
          return (
            <>
              <section
                id="gm-section-universe"
                className="theme-card p-3 sm:p-4 space-y-3 scroll-mt-20"
                aria-label={
                  isYjParty
                    ? 'Guias, Mochila e Vestuário de Yellowjackets'
                    : isScreamParty
                      ? 'Loja de Habilidades, Classes e Itens de Scream'
                      : 'Loja de Habilidades, Classes, Itens e Gangues'
                }
              >
                {isGlobalAdmin && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleGmSection('universe')}
                      className="flex flex-1 min-w-0 items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                          {isYjParty
                            ? 'Sobrevivência & Vestuário · Yellowjackets'
                            : `Abas do Universo · ${universeLabel}`}
                        </h2>
                        {!showUniverseContent && (
                          <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                            {isYjParty
                              ? 'Classes, Mochila & Vestuário (Slots Fixos), Animais, Mecânicas e Traumas'
                              : isScreamParty
                                ? 'Loja de Habilidades, Classes e Itens de Scream'
                                : 'Loja, Classes, Itens e Gangues'}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold shrink-0">
                        {showUniverseContent ? (
                          <>
                            <span>Recolher</span>
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            <span>Abrir</span>
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>

                    {isYjParty && (
                      <button
                        type="button"
                        disabled={syncingYjHeader}
                        onClick={async () => {
                          if (syncingYjHeader) return;
                          setSyncingYjHeader(true);
                          setYjHeaderSyncMsg(null);
                          try {
                            const { classesAndHiveWrites, mechanicsWrites, survivalWrites } =
                              await syncAllOfficialYellowjackets();
                            setYjHeaderSyncMsg(
                              `Sincronizado (${classesAndHiveWrites} classe/colmeia, ${mechanicsWrites} mecânicas, ${survivalWrites} itens/receitas)`,
                            );
                            window.setTimeout(() => setYjHeaderSyncMsg(null), 4000);
                          } catch (err) {
                            setYjHeaderSyncMsg(
                              err instanceof Error ? err.message : 'Erro ao sincronizar.',
                            );
                          } finally {
                            setSyncingYjHeader(false);
                          }
                        }}
                        className="touch-btn inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 shrink-0"
                        title="Sincronizar Classes, Colmeia e Mecânicas Oficiais no banco"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{syncingYjHeader ? 'Sincronizando...' : 'Sincronizar'}</span>
                      </button>
                    )}
                  </div>
                )}
                {isGlobalAdmin && isYjParty && yjHeaderSyncMsg && (
                  <p className="text-[11px] font-semibold text-emerald-300">
                    {yjHeaderSyncMsg}
                  </p>
                )}

                {showUniverseContent && (
                  isYjParty ? (
                    <YellowjacketsCatalogPanel
                      mode="lobby"
                      scope="general"
                      initialTab={yjLobbyGeneralTab}
                      tabSyncKey={yjLobbyGeneralSyncKey}
                      partyId={party.partyId}
                      partyName={party.partyName}
                      lobbyOpen={lobbyOpen}
                      isGlobalAdmin={isGlobalAdmin}
                      currentUserId={currentUserId}
                      assignedCharacter={assignedCharacter}
                      allCharacters={characters}
                      entries={yjCatalogEntries}
                      backpacksByChar={yjBackpacksByChar}
                      buildings={yjBuildings}
                      traumasByChar={yjTraumasByChar}
                      seasonName={worldState?.seasonName || 'Outono'}
                      requiredTemperature={worldState?.requiredTemperature ?? 20}
                      onSaveClimate={onSaveYjClimate}
                      onAssignCharacterYjClass={onAssignCharacterYjClass}
                      onPurchaseYjHiveSkill={onPurchaseYjHiveSkill}
                      onResetYjHivePick={onResetYjHivePick}
                      onOpenActivityLog={onOpenTimeline}
                      onOpenCraftArea={(filter) => {
                        jumpToYjCraftScope(filter === 'recipe' ? 'cook' : 'criar');
                      }}
                    />
                  ) : isScreamParty ? (
                    <ScreamCatalogPanel
                      mode="lobby"
                      lobbyOpen={lobbyOpen}
                      isGlobalAdmin={isGlobalAdmin}
                      currentUserId={currentUserId}
                      assignedCharacter={assignedCharacter}
                      allCharacters={characters}
                      purchasedSkills={purchasedSkills}
                      entries={screamCatalogEntries}
                      onPurchaseSkill={onPurchaseSkill}
                      onRefundSkill={onRefundSkill}
                    />
                  ) : (
                    <EscolaBiblicaCatalogPanel
                      mode="lobby"
                      lobbyOpen={lobbyOpen}
                      isGlobalAdmin={isGlobalAdmin}
                      currentUserId={currentUserId}
                      assignedCharacter={assignedCharacter}
                      assignedPlayerProfile={assignedProfile}
                      allCharacters={characters}
                      purchasedSkills={purchasedSkills}
                      onPurchaseSkill={onPurchaseSkill}
                      onRefundSkill={onRefundSkill}
                      onAssignCharacterGang={onAssignCharacterGang}
                    />
                  )
                )}
              </section>

              {isYjParty && (
                <section
                  id="gm-section-yj-craft"
                  className="theme-card p-3 sm:p-4 space-y-3 scroll-mt-20"
                  style={{ borderColor: 'rgba(245, 158, 11, 0.5)' }}
                  aria-label="Área separada de Craft e Costura no Lobby"
                >
                  {isGlobalAdmin ? (
                    <button
                      type="button"
                      onClick={() => setYjCraftSectionOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {yjLobbyCraftScope === 'cook' ? (
                          <Utensils className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                        ) : (
                          <Wrench className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                        )}
                        <div className="min-w-0">
                          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                            {yjLobbyCraftScope === 'cook'
                              ? 'Cozinhar · Receitas de Yellowjackets'
                              : 'Criar · Costurar, Itens, Armas & Construções'}
                          </h2>
                          {!showYjCraftContent && (
                            <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                              {yjLobbyCraftScope === 'cook'
                                ? 'Receitas e preparo de alimentos usando itens da mochila'
                                : 'Costurar Roupas, Itens, Armas e Construções (separado de Cozinhar)'}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold shrink-0">
                        {showYjCraftContent ? (
                          <>
                            <span>Recolher</span>
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            <span>Abrir</span>
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        )}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      {yjLobbyCraftScope === 'cook' ? (
                        <Utensils className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                      ) : (
                        <Wrench className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                      )}
                      <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                        {yjLobbyCraftScope === 'cook'
                          ? 'Cozinhar · Receitas'
                          : 'Criar · Costurar, Itens, Armas & Construções'}
                      </h2>
                    </div>
                  )}

                  {showYjCraftContent && (
                    <YellowjacketsCatalogPanel
                      mode="lobby"
                      scope={yjLobbyCraftScope}
                      initialTab="craft"
                      initialCraftFilter={yjLobbyCraftScope === 'cook' ? 'recipe' : 'all'}
                      craftSyncKey={yjLobbyCraftSyncKey}
                      partyId={party.partyId}
                      partyName={party.partyName}
                      lobbyOpen={lobbyOpen}
                      isGlobalAdmin={isGlobalAdmin}
                      currentUserId={currentUserId}
                      assignedCharacter={assignedCharacter}
                      allCharacters={characters}
                      entries={yjCatalogEntries}
                      backpacksByChar={yjBackpacksByChar}
                      buildings={yjBuildings}
                      onOpenActivityLog={onOpenTimeline}
                    />
                  )}
                </section>
              )}
            </>
          );
        })()}

        {/* Players Roster (2 columns compact grid) */}
        {viewers.length > 0 && (
          <section
            id="gm-section-players"
            className="theme-card p-3 sm:p-4 space-y-2.5 scroll-mt-20"
            aria-label="Jogadores no lobby"
          >
            {isGlobalAdmin ? (
              <button
                type="button"
                onClick={() => toggleGmSection('players')}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div className="min-w-0">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                    Jogadores na mesa ({viewers.length}/{MAX_LOBBY_PLAYERS})
                  </h2>
                  {!showPlayersContent && (
                    <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      Clique para liberar dado ou remover jogadores da mesa
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[11px] font-bold shrink-0">
                  {showPlayersContent ? (
                    <>
                      <span>Recolher</span>
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>Abrir</span>
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </span>
              </button>
            ) : (
              <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Jogadores na mesa ({viewers.length}/{MAX_LOBBY_PLAYERS})
              </h2>
            )}
            {showPlayersContent && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {viewers.map((v) => {
                const isTurn = activePlayerId === v.viewerId;
                const isWaitingRoll = isTurn && diceStatus === 'allowed';
                const hasRolled = isTurn && diceStatus === 'rolled';
                const viewerPresence = resolvePresenceStatus(v.viewerId);
                const assignedChar = characters.find((c) => c.assignedPlayerId === v.viewerId);
                const viewerSubLabel = isTurn
                  ? isWaitingRoll
                    ? 'Pode jogar'
                    : hasRolled
                      ? 'Em turno (rolou)'
                      : viewerPresence.statusLabel
                  : `${viewerPresence.statusLabel}${assignedChar ? ` · ${assignedChar.name}` : ' · Sem ficha'}`;
                return (
                  <div
                    key={v.viewerId}
                    className="theme-card-inset flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-2.5 py-2 text-xs"
                    style={
                      isTurn
                        ? { borderColor: 'rgba(245, 158, 11, 0.7)' }
                        : undefined
                    }
                  >
                    {onOpenPlayerProfile ? (
                      <button
                        type="button"
                        onClick={() => onOpenPlayerProfile(v.viewerId, v.displayName)}
                        title={`Ver perfil de ${v.displayName}`}
                        className="flex items-center gap-1.5 min-w-0 text-left hover:opacity-85 cursor-pointer"
                      >
                        <span
                          className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] sm:text-[11px] font-bold"
                          style={{
                            backgroundColor: isTurn
                              ? '#f59e0b'
                              : 'var(--theme-accent-soft)',
                            color: isTurn ? '#111827' : 'var(--theme-accent-text)',
                          }}
                        >
                          {v.seatNumber ?? '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] sm:text-xs font-semibold underline decoration-white/20 underline-offset-2" style={{ color: 'var(--theme-text)' }}>
                            {v.displayName}
                          </p>
                          <p
                            className="text-[10px] truncate"
                            style={{
                              color: isTurn
                                ? '#fcd34d'
                                : viewerPresence.statusKind === 'in_room'
                                  ? '#6ee7b7'
                                  : 'var(--theme-text-muted)',
                            }}
                          >
                            {viewerSubLabel}
                          </p>
                        </div>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] sm:text-[11px] font-bold"
                          style={{
                            backgroundColor: isTurn
                              ? '#f59e0b'
                              : 'var(--theme-accent-soft)',
                            color: isTurn ? '#111827' : 'var(--theme-accent-text)',
                          }}
                        >
                          {v.seatNumber ?? '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] sm:text-xs font-semibold" style={{ color: 'var(--theme-text)' }}>
                            {v.displayName}
                          </p>
                          <p
                            className="text-[10px] truncate"
                            style={{
                              color: isTurn
                                ? '#fcd34d'
                                : viewerPresence.statusKind === 'in_room'
                                  ? '#6ee7b7'
                                  : 'var(--theme-text-muted)',
                            }}
                          >
                            {viewerSubLabel}
                          </p>
                        </div>
                      </div>
                    )}

                    {isGlobalAdmin && (onGrantDiceTurn || onRemoveViewer) && (
                      <div className="flex flex-wrap items-center gap-1 shrink-0">
                        {onGrantDiceTurn && (
                          (isWaitingRoll || hasRolled) && onEndDiceTurn ? (
                            <button
                              type="button"
                              onClick={onEndDiceTurn}
                              className="touch-btn theme-btn-ghost flex h-7 items-center gap-1 px-2 text-[10px] font-semibold"
                            >
                              <StopCircle className="h-3 w-3" aria-hidden="true" />
                              Encerrar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onGrantDiceTurn(v)}
                              className="touch-btn theme-btn-primary flex h-7 items-center gap-1 px-2 text-[10px] font-semibold"
                            >
                              <Dices className="h-3 w-3" aria-hidden="true" />
                              Dado
                            </button>
                          )
                        )}
                        {onRemoveViewer && v.viewerId !== currentUserId && (
                          <button
                            type="button"
                            disabled={removingViewerId === v.viewerId}
                            onClick={async () => {
                              setRemovingViewerId(v.viewerId);
                              try {
                                await onRemoveViewer(v);
                              } finally {
                                setRemovingViewerId((cur) => (cur === v.viewerId ? null : cur));
                              }
                            }}
                            title={`Remover ${v.displayName} da mesa`}
                            aria-label={`Remover ${v.displayName} da mesa`}
                            className="touch-btn flex h-7 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-2 text-[10px] font-semibold text-red-200 hover:bg-red-500/25 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            Remover
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </section>
        )}
      </div>

      {/* Floating Dice Button */}
      {!sessionClosedForPlayer && (
        <button
          type="button"
          onClick={onOpenDice}
          aria-label={
            isPlayerTurnToRoll
              ? 'Sua vez! Jogar dado'
              : isGlobalAdmin
                ? 'Abrir dados (Mestre)'
                : 'Ver dados'
          }
          className={`touch-btn fixed right-5 bottom-5 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold shadow-lg transition-transform active:scale-95 ${
            isPlayerTurnToRoll
              ? 'animate-turn-glow bg-amber-500 text-zinc-950'
              : 'theme-btn-primary'
          }`}
        >
          {canRollNow ? (
            <Dices className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Lock className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isPlayerTurnToRoll ? 'Jogar dado!' : 'Dados'}</span>
        </button>
      )}

      {/* Automatic Yellowjackets Level-Up Hive Skill Choice Modal */}
      {showYjLevelUpModal && pendingYjLevelUp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="yj-levelup-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          style={{ backgroundColor: 'rgba(6, 8, 14, 0.82)' }}
        >
          <div className="theme-card w-full max-w-2xl p-4 sm:p-6 space-y-4 border border-amber-400/50 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-300">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Colmeia de Habilidades · {pendingYjLevelUp.classMeta.name}
                  </p>
                  <h2
                    id="yj-levelup-modal-title"
                    className="theme-heading text-lg sm:text-xl font-extrabold text-white truncate"
                  >
                    {pendingYjLevelUp.char.name} subiu para o Nível {pendingYjLevelUp.level}!
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForcedLevelUpKey(null);
                  setDismissedLevelUpKey(pendingYjLevelUp.key);
                }}
                aria-label="Escolher depois"
                className="theme-btn-ghost flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/25 px-3 py-2 text-xs">
              <span style={{ color: 'var(--theme-text-muted)' }}>
                Escolha 1 lado (Esquerda ou Direita) para o{' '}
                <strong className="text-white">
                  Nível {pendingYjLevelUp.level}
                  {pendingYjLevelUp.level === 5 ? ' · Ultimate' : ''}
                </strong>
                .
              </span>
              <div className="flex items-center gap-3 font-mono font-bold tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Coins className="h-3.5 w-3.5" aria-hidden="true" />$
                  {pendingYjLevelUp.char.money ?? 0}
                </span>
                <span className="inline-flex items-center gap-1 text-purple-300">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />★
                  {pendingYjLevelUp.char.fame ?? 0}
                </span>
              </div>
            </div>

            {levelUpError && (
              <div className="rounded-[var(--theme-radius-sm)] border border-rose-400/50 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
                {levelUpError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  sideLabel: 'Lado Esquerdo',
                  skill: pendingYjLevelUp.leftSkill,
                },
                {
                  sideLabel: 'Lado Direito',
                  skill: pendingYjLevelUp.rightSkill,
                },
              ].map(({ sideLabel, skill }) => {
                if (!skill) {
                  return (
                    <div
                      key={sideLabel}
                      className="theme-card-inset flex flex-col justify-center p-4 text-center text-xs"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {sideLabel} indisponível neste nível.
                    </div>
                  );
                }
                const cost = Math.max(0, skill.skillCost ?? 0);
                const currBalance =
                  skill.skillCurrency === 'fame'
                    ? (pendingYjLevelUp.char.fame ?? 0)
                    : (pendingYjLevelUp.char.money ?? 0);
                const canAfford = cost === 0 || currBalance >= cost;
                const costLabel =
                  cost === 0
                    ? 'Grátis'
                    : skill.skillCurrency === 'fame'
                      ? `★${cost} Fama`
                      : `$${cost}`;
                const isBuyingThis = buyingLevelSkillId === skill.id;
                return (
                  <div
                    key={skill.id}
                    className="theme-card-inset flex flex-col justify-between gap-3 border border-amber-400/35 p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {sideLabel}
                        </span>
                        <span className="rounded border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200 tabular-nums">
                          {costLabel}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-white">
                        {skill.name}
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {skill.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(buyingLevelSkillId) || !canAfford}
                      onClick={async () => {
                        if (!onPurchaseYjHiveSkill) return;
                        setLevelUpError(null);
                        setBuyingLevelSkillId(skill.id);
                        try {
                          await onPurchaseYjHiveSkill(pendingYjLevelUp.char.id, skill);
                          setForcedLevelUpKey(null);
                        } catch (err) {
                          setLevelUpError(
                            err instanceof Error && err.message
                              ? err.message
                              : 'Não foi possível comprar esta habilidade.',
                          );
                        } finally {
                          setBuyingLevelSkillId(null);
                        }
                      }}
                      className="touch-btn w-full min-h-[44px] rounded-[var(--theme-radius-sm)] bg-amber-500 px-3 py-2 text-xs font-extrabold text-zinc-950 transition-opacity hover:bg-amber-400 disabled:opacity-50"
                    >
                      {isBuyingThis
                        ? 'Comprando...'
                        : !canAfford
                          ? `Saldo insuficiente (${costLabel})`
                          : `Comprar (${costLabel})`}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setForcedLevelUpKey(null);
                  setDismissedLevelUpKey(pendingYjLevelUp.key);
                }}
                className="theme-btn-ghost px-4 py-2 text-xs font-semibold"
              >
                Escolher depois
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Centered Session Ended Lock Overlay for Players */}
      {sessionClosedForPlayer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lobby-session-ended-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          style={{ backgroundColor: 'rgba(6, 8, 14, 0.84)' }}
        >
          <div className="theme-card w-full max-w-sm p-6 text-center space-y-4 border border-red-400/40 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/20 text-red-300 border border-red-400/35">
              <Lock className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2
                id="lobby-session-ended-title"
                className="theme-heading text-xl font-extrabold text-white"
              >
                A sessão acabou
              </h2>
              <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                O Mestre encerrou esta sessão. Todos os personagens, notas e registros continuam salvos para a próxima partida.
              </p>
            </div>
            <button
              type="button"
              onClick={onLeaveClosedRoom ?? onExit}
              className="touch-btn w-full flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] bg-red-600 px-5 text-sm font-bold text-white shadow-lg transition-transform active:scale-95 hover:bg-red-500"
            >
              Sair da sala
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
