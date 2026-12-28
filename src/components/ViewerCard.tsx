import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Backpack,
  Bell,
  Coins,
  Crown,
  Dices,
  Droplets,
  Eye,
  FileText,
  Flame,
  Gem,
  Ghost,
  Heart,
  HeartPulse,
  Lock,
  LogIn,
  LogOut,
  Minus,
  Plus,
  Radio,
  Shield,
  Skull,
  Sparkles,
  Store,
  Table2,
  Trash2,
  Type,
  Utensils,
  Wand2,
  Zap,
} from 'lucide-react';
import { HomeConfigDoc, PartyPurchasedSkillDoc, RpgUniverse } from '../services/partyService';
import {
  RPG_GANGS_BY_ID,
  RpgGangId,
  VALID_GANG_IDS,
} from '../data/escolaBiblicaCatalog';
import {
  getYjClassMeta,
  getYjHierarchyRoleMeta,
  getYjSavageryStage,
} from '../data/yellowjacketsDefaults';
import {
  CONDITION_OPTIONS,
  CharacterCondition,
  CharacterState,
  POSSESSION_STAGES,
  SLASHER_BANNER_URL,
  calculateTotalWeight,
  clamp,
  formatWeight,
  sanitizeSavagery,
  sanitizeYjHierarchyRole,
} from '../types/character';
import { VisualThumbnail } from './IconLibrary';
import { DiceRollerModal } from './DiceRollerModal';
import { AnimatedBackground } from './AnimatedBackground';
import { AudioUnlockBanner } from './SessionTimerBanner';
import { DiceRollResult } from '../utils/dice';
import {
  DEFAULT_PERSONAL_BG,
  PersonalBackgroundSettings,
  resolveEffectiveBackgroundWithGlobal,
} from '../utils/backgrounds';

interface ViewerCardProps {
  character: CharacterState;
  partyName: string;
  ownerName?: string;
  universe?: RpgUniverse;
  homeConfig?: HomeConfigDoc;
  isLive: boolean;
  isPreview?: boolean;
  viewerJoined?: boolean;
  isGlobalAdmin?: boolean;
  personalBg?: PersonalBackgroundSettings;
  canRollDice?: boolean;
  diceLockReason?: string;
  showEndDiceTurn?: boolean;
  onRollDiceComplete?: (result: DiceRollResult) => void | Promise<void>;
  onEndOwnDiceTurn?: () => void;
  sessionClosedLock?: boolean;
  onLeaveClosedRoom?: () => void;
  showAudioBanner?: boolean;
  audioMuted?: boolean;
  audioTrackLabel?: string;
  onEnableAudio?: () => void;
  onOpenFonts?: () => void;
  onConfirmPresence?: () => void;
  onAdjustEconomy?: (nextMoney: number, nextFame: number) => Promise<void> | void;
  gangId?: RpgGangId | '';
  hideGang?: boolean;
  purchasedSkills?: PartyPurchasedSkillDoc[];
  onRefundSkill?: (purchaseId: string) => Promise<void>;
  onExit: () => void;
}

const CONDITION_ICONS: Record<CharacterCondition, typeof HeartPulse> = {
  alive: HeartPulse,
  dead: Skull,
  stunned: Zap,
  possessed: Ghost,
  celestial: Sparkles,
};

interface StatTileProps {
  label: string;
  current: number;
  max: number;
  colorVar: string;
  Icon: typeof Heart;
  suffix?: string;
}

function StatTile({
  label,
  current,
  max,
  colorVar,
  Icon,
  suffix = '',
}: StatTileProps) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(Math.max(current / safeMax, 0), 1);

  return (
    <div className="theme-card-inset flex flex-col justify-between gap-2 p-3">
      <div className="flex items-center gap-1.5 min-w-0">
        <Icon
          className="h-4 w-4 shrink-0"
          style={{ color: colorVar }}
          aria-hidden="true"
        />
        <span
          className="text-xs font-semibold truncate"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          {label}
        </span>
      </div>

      <div className="flex items-baseline gap-1 font-mono tabular-nums leading-none">
        <span
          className="text-xl font-bold"
          style={{ color: 'var(--theme-text)' }}
        >
          {current}
        </span>
        <span
          className="text-xs"
          style={{ color: 'var(--theme-text-subtle)' }}
        >
          /{safeMax}
          {suffix}
        </span>
      </div>

      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--theme-track)' }}
      >
        <div
          className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ease-out"
          style={{
            transform: `scaleX(${ratio})`,
            backgroundColor: colorVar,
          }}
        />
      </div>
    </div>
  );
}

export function ViewerCard({
  character,
  partyName,
  ownerName,
  universe = 'escola',
  homeConfig,
  isLive,
  isPreview = false,
  viewerJoined = false,
  isGlobalAdmin = false,
  personalBg = DEFAULT_PERSONAL_BG,
  canRollDice,
  diceLockReason,
  showEndDiceTurn = false,
  onRollDiceComplete,
  onEndOwnDiceTurn,
  sessionClosedLock = false,
  onLeaveClosedRoom,
  showAudioBanner = false,
  audioMuted = false,
  audioTrackLabel,
  onEnableAudio,
  onOpenFonts,
  onConfirmPresence,
  onAdjustEconomy,
  gangId = '',
  hideGang = false,
  purchasedSkills = [],
  onRefundSkill,
  onExit,
}: ViewerCardProps) {
  const [economyStep, setEconomyStep] = useState('10');
  const [savingEconomy, setSavingEconomy] = useState(false);
  const [refundingPurchaseId, setRefundingPurchaseId] = useState<string | null>(null);
  const conditionMeta =
    CONDITION_OPTIONS.find((opt) => opt.id === character.condition) ??
    CONDITION_OPTIONS[0];
  const ConditionIcon = CONDITION_ICONS[character.condition] ?? HeartPulse;

  const possessionLevel = clamp(character.possessionLevel ?? 0, 0, 5);
  const stageMeta = POSSESSION_STAGES[possessionLevel] ?? POSSESSION_STAGES[0];

  const totalWeight = calculateTotalWeight(character.inventory.items);
  const weightRatio = Math.min(
    Math.max(totalWeight / Math.max(1, character.inventory.maxWeight), 0),
    1,
  );
  const hpRatio = character.hp.current / Math.max(1, character.hp.max);
  const manaRatio = character.mana.current / Math.max(1, character.mana.max);
  const staminaRatio =
    character.stamina.current / Math.max(1, character.stamina.max);
  const hungerRatio =
    character.hunger.current / Math.max(1, character.hunger.max);
  const thirstRatio =
    character.thirst.current / Math.max(1, character.thirst.max);

  const hpColor =
    character.hp.current <= 0
      ? 'var(--hp-zero)'
      : hpRatio <= 0.25
        ? 'var(--hp-low)'
        : hpRatio <= 0.5
          ? 'var(--hp-mid)'
          : 'var(--hp-good)';
  const manaColor =
    character.mana.current <= 0
      ? 'var(--mana-zero)'
      : manaRatio <= 0.3
        ? 'var(--mana-low)'
        : manaRatio <= 0.65
          ? 'var(--mana-mid)'
          : 'var(--mana-good)';
  const staminaColor =
    character.stamina.current <= 0
      ? 'var(--stamina-zero)'
      : staminaRatio <= 0.35
        ? 'var(--stamina-low)'
        : staminaRatio <= 0.65
          ? 'var(--stamina-mid)'
          : 'var(--stamina-good)';
  const hungerColor =
    character.hunger.current <= 0
      ? 'var(--hp-low)'
      : hungerRatio <= 0.3
        ? 'var(--hunger-low)'
        : hungerRatio <= 0.6
          ? 'var(--hunger-mid)'
          : 'var(--hunger-good)';
  const thirstColor =
    character.thirst.current <= 0
      ? 'var(--hp-low)'
      : thirstRatio <= 0.3
        ? 'var(--thirst-low)'
        : thirstRatio <= 0.6
          ? 'var(--thirst-mid)'
          : 'var(--thirst-good)';

  const isSlasher = character.theme?.id === 'slasher';
  const showMana = character.enabledStats?.mana !== false;
  const showHunger = character.enabledStats?.hunger !== false;
  const showThirst = character.enabledStats?.thirst !== false;
  const attributes = character.attributes ?? [];
  const skills = character.skills ?? [];
  const yjClassMeta = getYjClassMeta(character.yjClassId);
  const yjSkillPicks = character.yjSkillPicks ?? [];
  const safeSavagery = sanitizeSavagery(character.savagery);
  const isYellowjackets = universe === 'yellowjackets' || Boolean(yjClassMeta) || safeSavagery > 0;
  const savageryStage = getYjSavageryStage(safeSavagery);
  const yjRoleMeta = getYjHierarchyRoleMeta(sanitizeYjHierarchyRole(character.yjHierarchyRole));
  const tableBgImage = character.theme?.backgroundImage ?? null;
  const tableBgOverlay = character.theme?.backgroundOverlay ?? 68;
  const universeGlobalOverride = homeConfig
    ? universe === 'yellowjackets'
      ? {
          mode: homeConfig.yellowjacketsBgMode,
          presetId: homeConfig.yellowjacketsPresetId,
          imageUrl: homeConfig.yellowjacketsBgImage,
          overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
          customLabel: 'Fundo global de Yellowjackets',
        }
      : universe === 'scream'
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
    tableBgImage,
    tableBgOverlay,
    isLive ? (universe === 'scream' ? 'hcozy-neon-motel' : 'cozy-campfire') : undefined,
    universeGlobalOverride,
  );
  const shield = Math.max(0, character.shield ?? 0);
  const avatar = character.avatar ?? {
    visualType: 'icon' as const,
    icon: 'crown' as const,
    photoDataUrl: null,
  };

  const [diceOpen, setDiceOpen] = useState(false);
  const [fx, setFx] = useState<{
    id: number;
    kind: 'damage' | 'heal' | 'shield';
  } | null>(null);
  const prevHpRef = useRef(character.hp.current);
  const prevShieldRef = useRef(shield);
  const fxTimer = useRef<number | null>(null);
  const fxCounter = useRef(0);

  useEffect(() => {
    const hpDiff = character.hp.current - prevHpRef.current;
    const shieldDiff = shield - prevShieldRef.current;
    prevHpRef.current = character.hp.current;
    prevShieldRef.current = shield;

    let kind: 'damage' | 'heal' | 'shield' | null = null;
    if (hpDiff < 0) kind = 'damage';
    else if (hpDiff > 0) kind = 'heal';
    else if (shieldDiff !== 0) kind = 'shield';

    if (kind) {
      if (fxTimer.current !== null) window.clearTimeout(fxTimer.current);
      fxCounter.current += 1;
      setFx({ id: fxCounter.current, kind });
      fxTimer.current = window.setTimeout(() => setFx(null), 650);
    }
  }, [character.hp.current, shield]);

  useEffect(() => {
    return () => {
      if (fxTimer.current !== null) window.clearTimeout(fxTimer.current);
    };
  }, []);

  const cardFxClass =
    fx?.kind === 'damage'
      ? 'animate-hp-damage'
      : fx?.kind === 'heal'
        ? 'animate-hp-heal'
        : fx?.kind === 'shield'
          ? 'animate-hp-shield'
          : '';

  return (
    <div className="relative min-h-dvh px-4 py-5 sm:px-6 sm:py-8 flex flex-col items-center justify-start">
      {fx && (
        <div
          key={`viewer-vig-${fx.id}`}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-50 ${
            fx.kind === 'damage'
              ? 'hp-vignette-damage'
              : fx.kind === 'shield'
                ? 'hp-vignette-shield'
                : 'hp-vignette-heal'
          }`}
        />
      )}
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
      <div className="relative z-10 w-full max-w-xl space-y-3">
        {showAudioBanner && onEnableAudio && (
          <AudioUnlockBanner
            visible={showAudioBanner}
            isMuted={audioMuted}
            trackLabel={audioTrackLabel}
            onEnableAudio={onEnableAudio}
          />
        )}
        {/* Compact top action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex items-center gap-1.5 text-xs font-medium min-w-0"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {isLive ? (
              <Radio
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: 'var(--theme-accent-text)' }}
                aria-hidden="true"
              />
            ) : (
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {isPreview
                ? 'Prévia da consulta (somente leitura)'
                : isLive
                  ? `Ao vivo · Somente leitura`
                  : 'Consulta · Somente leitura'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenFonts && (
              <button
                type="button"
                onClick={onOpenFonts}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Som &amp; Fontes
              </button>
            )}
            {!isPreview && isLive && !viewerJoined && onConfirmPresence && (
              <button
                type="button"
                onClick={onConfirmPresence}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Confirmar presença
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {isPreview ? 'Voltar a editar' : 'Minha ficha'}
            </button>
          </div>
        </div>

        {/* Unified Single Square Card */}
        <article
          aria-label={`Consulta de ${character.name}`}
          className={`theme-card overflow-hidden ${cardFxClass}`}
        >
          {isSlasher && (
            <div className="relative h-24 w-full overflow-hidden">
              <img
                src={SLASHER_BANNER_URL}
                alt="Capela noturna iluminada por velas"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#140d10] via-[#140d10]/40 to-transparent"
              />
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-5">
            {/* Character Identity + Status */}
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <VisualThumbnail
                  visualType={avatar.visualType}
                  icon={avatar.icon}
                  photoDataUrl={avatar.photoDataUrl}
                  alt={character.name || 'Personagem'}
                  sizeClass="h-12 w-12"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="text-xs truncate"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Nível {character.level ?? 1}
                    {yjClassMeta ? ` · ${yjClassMeta.name}` : ''}
                    {isYellowjackets ? ` · ${yjRoleMeta.title}` : ''}
                    {` · ${partyName}`}
                    {ownerName ? ` · Mestre: ${ownerName}` : ''}
                    {!hideGang && gangId && VALID_GANG_IDS.includes(gangId as RpgGangId)
                      ? ` · Gangue: ${RPG_GANGS_BY_ID[gangId as RpgGangId].name}`
                      : ''}
                  </p>
                  <h1 className="theme-heading mt-0.5 text-2xl sm:text-[28px] font-bold leading-tight truncate">
                    {character.name || 'Personagem sem nome'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 pt-1">
                <span
                  className="inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${conditionMeta.color} 16%, var(--theme-surface-inset))`,
                    borderColor: `color-mix(in srgb, ${conditionMeta.color} 45%, var(--theme-border))`,
                    color: conditionMeta.color,
                  }}
                >
                  <ConditionIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {conditionMeta.label}
                </span>
              </div>
            </header>

            {/* All Vital + Survival + Possession Stats in One Compact Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <StatTile
                label="Vida"
                current={character.hp.current}
                max={character.hp.max}
                colorVar={hpColor}
                Icon={Heart}
              />
              {shield > 0 && (
                <div className="theme-card-inset flex flex-col justify-between gap-2 p-3">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Shield
                      className="h-4 w-4 shrink-0 text-sky-400"
                      aria-hidden="true"
                    />
                    <span
                      className="text-xs font-semibold truncate"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      Escudo
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 font-mono tabular-nums leading-none">
                    <span className="text-xl font-bold text-sky-400">
                      +{shield}
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--theme-track)' }}
                  >
                    <div
                      className="h-full w-full origin-left rounded-full bg-sky-400 transition-transform duration-200"
                      style={{
                        transform: `scaleX(${Math.min(shield / Math.max(1, character.hp.max), 1)})`,
                      }}
                    />
                  </div>
                </div>
              )}
              {showMana && (
                <StatTile
                  label="Mana"
                  current={character.mana.current}
                  max={character.mana.max}
                  colorVar={manaColor}
                  Icon={Gem}
                />
              )}
              <StatTile
                label="Estamina"
                current={character.stamina.current}
                max={character.stamina.max}
                colorVar={staminaColor}
                Icon={Zap}
              />
              {showHunger && (
                <StatTile
                  label="Fome"
                  current={character.hunger.current}
                  max={character.hunger.max}
                  colorVar={hungerColor}
                  Icon={Utensils}
                />
              )}
              {showThirst && (
                <StatTile
                  label="Sede"
                  current={character.thirst.current}
                  max={character.thirst.max}
                  colorVar={thirstColor}
                  Icon={Droplets}
                />
              )}

              {/* Possession tile */}
              <div className="theme-card-inset flex flex-col justify-between gap-2 p-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Eye
                    className="h-4 w-4 shrink-0"
                    style={{ color: stageMeta.color }}
                    aria-hidden="true"
                  />
                  <span
                    className="text-xs font-semibold truncate"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Possessão
                  </span>
                </div>

                <div className="flex items-baseline gap-1 font-mono tabular-nums leading-none">
                  <span
                    className="text-xl font-bold"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    {possessionLevel}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: 'var(--theme-text-subtle)' }}
                  >
                    /5
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((stage) => (
                    <span
                      key={stage}
                      className="h-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          possessionLevel >= stage
                            ? POSSESSION_STAGES[stage].color
                            : 'var(--theme-track)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Economy & Reputation Strip (Dinheiro & Fama) */}
            <div
              className="border-t pt-4 space-y-2.5"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <div className="grid grid-cols-2 gap-2.5">
                <div className="theme-card-inset flex items-center justify-between gap-2 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Coins className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="text-xs font-semibold truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      Dinheiro
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold tabular-nums text-amber-300">
                    {character.money ?? 0}
                  </span>
                </div>

                <div className="theme-card-inset flex items-center justify-between gap-2 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Award className="h-4 w-4 shrink-0 text-purple-300" aria-hidden="true" />
                    <span className="text-xs font-semibold truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      Fama
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold tabular-nums text-purple-300">
                    {character.fame ?? 0}
                  </span>
                </div>
              </div>

              {isGlobalAdmin && onAdjustEconomy && (() => {
                const money = character.money ?? 0;
                const fame = character.fame ?? 0;
                const parsed = Number.parseInt(economyStep, 10);
                const amount = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
                const apply = async (nextM: number, nextF: number) => {
                  setSavingEconomy(true);
                  try {
                    await onAdjustEconomy(
                      clamp(Math.round(nextM), -999999, 999999),
                      clamp(Math.round(nextF), -999999, 999999),
                    );
                  } finally {
                    setSavingEconomy(false);
                  }
                };
                return (
                  <div className="theme-card-inset p-3 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-amber-300">
                        Controle Admin (Dinheiro e Fama)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span style={{ color: 'var(--theme-text-muted)' }}>Valor:</span>
                        <input
                          type="number"
                          min={1}
                          max={99999}
                          value={economyStep}
                          onChange={(e) => setEconomyStep(e.target.value)}
                          className="theme-input w-20 h-7 px-2 text-xs font-mono tabular-nums"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-amber-300">Dinheiro</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money - 10, fame)}
                            className="theme-btn-ghost h-7 px-2 text-[11px] font-mono font-bold"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money - amount, fame)}
                            className="theme-btn-ghost flex h-7 items-center gap-0.5 px-2 text-[11px] font-semibold text-red-300"
                          >
                            <Minus className="h-3 w-3" />
                            {amount}
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money + amount, fame)}
                            className="theme-btn-ghost flex h-7 items-center gap-0.5 px-2 text-[11px] font-semibold text-emerald-300"
                          >
                            <Plus className="h-3 w-3" />
                            {amount}
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money + 10, fame)}
                            className="theme-btn-ghost h-7 px-2 text-[11px] font-mono font-bold"
                          >
                            +10
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-purple-300">Fama</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money, fame - 10)}
                            className="theme-btn-ghost h-7 px-2 text-[11px] font-mono font-bold"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money, fame - amount)}
                            className="theme-btn-ghost flex h-7 items-center gap-0.5 px-2 text-[11px] font-semibold text-red-300"
                          >
                            <Minus className="h-3 w-3" />
                            {amount}
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money, fame + amount)}
                            className="theme-btn-ghost flex h-7 items-center gap-0.5 px-2 text-[11px] font-semibold text-emerald-300"
                          >
                            <Plus className="h-3 w-3" />
                            {amount}
                          </button>
                          <button
                            type="button"
                            disabled={savingEconomy}
                            onClick={() => void apply(money, fame + 10)}
                            className="theme-btn-ghost h-7 px-2 text-[11px] font-mono font-bold"
                          >
                            +10
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Yellowjackets Selvageria & Raízes do Mal */}
            {isYellowjackets && (
              <div
                className="border-t pt-4 space-y-3"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Flame
                      className="h-4 w-4 shrink-0"
                      style={{ color: savageryStage.color }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold" style={{ color: 'var(--theme-text)' }}>
                      Selvageria · <span style={{ color: savageryStage.color }}>{savageryStage.title}</span>
                    </span>
                  </div>
                  <span
                    className="font-mono text-sm font-bold tabular-nums"
                    style={{ color: savageryStage.color }}
                  >
                    {safeSavagery}%
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${safeSavagery}%`,
                      background:
                        'linear-gradient(90deg, #10b981 0%, #eab308 28%, #f97316 55%, #ef4444 85%, #be123c 100%)',
                    }}
                  />
                </div>

                <div className="theme-card-inset flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Crown className="h-3.5 w-3.5 text-rose-400 shrink-0" aria-hidden="true" />
                    <span style={{ color: 'var(--theme-text-muted)' }}>Raízes do Mal:</span>
                    <span className="font-bold" style={{ color: yjRoleMeta.color }}>
                      {yjRoleMeta.title}
                    </span>
                  </div>
                  <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                    {yjRoleMeta.tierLabel}
                  </span>
                </div>

                {(savageryStage.advantages.length > 0 || savageryStage.disadvantages.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {savageryStage.advantages.length > 0 && (
                      <div className="rounded-[var(--theme-radius-sm)] border border-emerald-500/25 bg-emerald-500/[0.07] p-2.5 space-y-1">
                        <div className="font-bold uppercase tracking-wider text-[10px] text-emerald-400">
                          Vantagens
                        </div>
                        {savageryStage.advantages.map((adv, idx) => (
                          <p key={idx} className="leading-relaxed" style={{ color: 'var(--theme-text)' }}>
                            {adv.title ? <strong className="text-emerald-300">{adv.title}: </strong> : null}
                            {adv.text}
                          </p>
                        ))}
                      </div>
                    )}
                    {savageryStage.disadvantages.length > 0 && (
                      <div className="rounded-[var(--theme-radius-sm)] border border-rose-500/25 bg-rose-500/[0.07] p-2.5 space-y-1">
                        <div className="font-bold uppercase tracking-wider text-[10px] text-rose-400">
                          Desvantagens
                        </div>
                        {savageryStage.disadvantages.map((dis, idx) => (
                          <p key={idx} className="leading-relaxed" style={{ color: 'var(--theme-text)' }}>
                            {dis.title ? <strong className="text-rose-300">{dis.title}: </strong> : null}
                            {dis.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Compact Attributes & Perícias Side-by-Side */}
            {(attributes.length > 0 || skills.length > 0) && (
              <div
                className="border-t pt-4 space-y-4"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                {attributes.length > 0 && (
                  <div>
                    <h2
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: 'var(--theme-text-secondary)' }}
                    >
                      <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Atributos ({attributes.length})</span>
                    </h2>
                    <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {attributes.map((attr) => (
                        <div
                          key={attr.id}
                          className="theme-card-inset flex items-center justify-between gap-2 px-3 py-2"
                        >
                          <span
                            className="text-xs font-medium truncate"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {attr.name}
                          </span>
                          <span
                            className="font-mono text-sm font-bold tabular-nums shrink-0"
                            style={{ color: 'var(--theme-text)' }}
                          >
                            {attr.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {skills.length > 0 && (
                  <div>
                    <h2
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: 'var(--theme-text-secondary)' }}
                    >
                      <Award className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>Perícias ({skills.length})</span>
                    </h2>
                    <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {skills.map((sk) => (
                        <div
                          key={sk.id}
                          className="theme-card-inset flex items-center justify-between gap-2 px-3 py-1.5"
                        >
                          <span
                            className="text-xs font-medium truncate"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {sk.name}
                            {sk.attributeCode ? ` (${sk.attributeCode})` : ''}
                          </span>
                          <span
                            className="font-mono text-xs sm:text-sm font-bold tabular-nums shrink-0"
                            style={{
                              color: sk.value > 0 ? '#fde68a' : 'var(--theme-text)',
                            }}
                          >
                            {sk.value > 0 ? `+${sk.value}` : sk.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {yjSkillPicks.length > 0 && purchasedSkills.length === 0 && (
              <div
                className="border-t pt-4 space-y-2"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <h2
                  className="flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>
                    Colmeia {yjClassMeta ? `· ${yjClassMeta.name}` : ''} ({yjSkillPicks.length}/5)
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {yjSkillPicks.map((pick) => (
                    <div
                      key={`${pick.level}-${pick.skillId}`}
                      className="theme-card-inset flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <span className="font-bold truncate">{pick.skillName}</span>
                      <span className="font-mono text-[11px] font-semibold text-amber-300 shrink-0">
                        N{pick.level} · {pick.side === 'left' ? 'Esq.' : 'Dir.'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compact Items List */}
            <div
              className="border-t pt-4"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  className="flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  <Backpack className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Itens ({character.inventory.items.length})</span>
                </h2>
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{
                    color:
                      totalWeight > character.inventory.maxWeight
                        ? 'var(--hp-low)'
                        : 'var(--theme-text-muted)',
                  }}
                >
                  {formatWeight(totalWeight)}/{formatWeight(character.inventory.maxWeight)} kg
                </span>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--theme-track)' }}
              >
                <div
                  className="h-full w-full origin-left rounded-full"
                  style={{
                    transform: `scaleX(${weightRatio})`,
                    backgroundColor:
                      totalWeight > character.inventory.maxWeight
                        ? 'var(--hp-low)'
                        : 'var(--hp-good)',
                  }}
                />
              </div>

              {character.inventory.items.length === 0 ? (
                <p
                  className="mt-2.5 text-xs"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Nenhum item na mochila.
                </p>
              ) : (
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {character.inventory.items.map((item) => (
                    <li
                      key={item.id}
                      className="theme-card-inset flex items-center gap-2.5 p-2"
                    >
                      <VisualThumbnail
                        visualType={item.visualType}
                        icon={item.icon}
                        photoDataUrl={item.photoDataUrl}
                        alt={item.name}
                        sizeClass="h-9 w-9"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs font-semibold truncate"
                          style={{ color: 'var(--theme-text)' }}
                        >
                          {item.name}
                        </p>
                        <p
                          className="font-mono text-[11px] tabular-nums"
                          style={{ color: 'var(--theme-text-muted)' }}
                        >
                          {item.quantity}x · {formatWeight(item.quantity * item.weight)} kg
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Compact Spells List */}
            <div
              className="border-t pt-4"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <h2
                className="flex items-center gap-1.5 text-xs font-bold"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Magias ({character.spells.length})</span>
              </h2>

              {character.spells.length === 0 ? (
                <p
                  className="mt-2 text-xs"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Nenhuma magia cadastrada.
                </p>
              ) : (
                <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {character.spells.map((spell) => (
                    <li
                      key={spell.id}
                      className="theme-card-inset flex items-center gap-2.5 p-2"
                    >
                      <VisualThumbnail
                        visualType={spell.visualType}
                        icon={spell.icon}
                        photoDataUrl={spell.photoDataUrl}
                        alt={spell.name}
                        sizeClass="h-9 w-9"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs font-semibold truncate"
                          style={{ color: 'var(--theme-text)' }}
                        >
                          {spell.name}
                        </p>
                        {showMana && (
                          <p
                            className="font-mono text-[11px] tabular-nums"
                            style={{ color: 'var(--mana-good)' }}
                          >
                            {spell.manaCost} Mana
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Purchased Skills (Escola Bíblica Catalog) */}
            <div
              className="border-t pt-4"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <h2
                className="flex items-center gap-1.5 text-xs font-bold"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                <Store className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span>Habilidades Adquiridas ({purchasedSkills.length})</span>
              </h2>

              {purchasedSkills.length === 0 ? (
                <p
                  className="mt-2 text-xs"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Nenhuma habilidade adquirida na loja ainda.
                </p>
              ) : (
                <ul className="mt-2.5 grid grid-cols-1 gap-2">
                  {purchasedSkills.map((ps) => {
                    const isFame = ps.currency === 'fame';
                    const isBusy = refundingPurchaseId === ps.id;
                    return (
                      <li
                        key={ps.id}
                        className="theme-card-inset flex flex-col gap-1.5 p-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-xs font-bold leading-snug"
                              style={{ color: 'var(--theme-text)' }}
                            >
                              {ps.skillName}
                            </p>
                            <p
                              className="text-[10px] font-medium"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              {ps.categoryLabel} · Pago{' '}
                              <span
                                className={`font-mono font-bold ${
                                  isFame ? 'text-purple-300' : 'text-amber-300'
                                }`}
                              >
                                {isFame ? `★${ps.cost}` : `$${ps.cost}`}
                              </span>
                            </p>
                          </div>

                          {isGlobalAdmin && onRefundSkill && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={async () => {
                                setRefundingPurchaseId(ps.id);
                                try {
                                  await onRefundSkill(ps.id);
                                } finally {
                                  setRefundingPurchaseId((cur) =>
                                    cur === ps.id ? null : cur,
                                  );
                                }
                              }}
                              title="Remover habilidade e reembolsar jogador"
                              className="touch-btn shrink-0 flex h-7 items-center gap-1 rounded-lg border border-red-400/40 bg-red-500/15 px-2 text-[10px] font-bold text-red-200 hover:bg-red-500/25 disabled:opacity-50 whitespace-nowrap"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              {isBusy ? 'Removendo...' : 'Remover'}
                            </button>
                          )}
                        </div>
                        <p
                          className="text-[11px] leading-relaxed"
                          style={{ color: 'var(--theme-text-muted)' }}
                        >
                          {ps.description}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Compact Notes */}
            {character.notes.trim().length > 0 && (
              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <h2
                  className="flex items-center gap-1.5 text-xs font-bold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Anotações</span>
                </h2>
                <p
                  className="mt-2 whitespace-pre-wrap text-xs leading-relaxed"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {character.notes}
                </p>
              </div>
            )}
          </div>
        </article>
      </div>

      {(() => {
        const effectiveCanRoll =
          !isLive || isPreview || isGlobalAdmin
            ? true
            : Boolean(canRollDice) && !sessionClosedLock;
        const effectiveLockReason = sessionClosedLock
          ? 'A sessão foi encerrada pelo Mestre.'
          : diceLockReason ||
            'Aguarde o Mestre liberar sua vez para jogar o dado.';

        return (
          <>
            {/* Floating quick-access Dice Roller button for viewers */}
            <button
              type="button"
              disabled={sessionClosedLock}
              onClick={() => setDiceOpen(true)}
              aria-label={
                effectiveCanRoll
                  ? 'Abrir rolador de dados'
                  : 'Dados bloqueados — aguardando Mestre'
              }
              className="touch-btn theme-btn-primary fixed right-5 bottom-5 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold shadow-lg transition-transform active:scale-95 disabled:opacity-45"
              style={
                effectiveCanRoll
                  ? undefined
                  : {
                      backgroundColor: 'var(--theme-surface-elevated)',
                      color: 'var(--theme-text-muted)',
                      border: '1px solid var(--theme-border-strong)',
                    }
              }
            >
              {effectiveCanRoll ? (
                <Dices className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{effectiveCanRoll ? 'Dados' : 'Dados (travado)'}</span>
            </button>

            <DiceRollerModal
              open={diceOpen && !sessionClosedLock}
              canRoll={effectiveCanRoll}
              lockReason={effectiveLockReason}
              showEndTurn={showEndDiceTurn}
              onRollComplete={onRollDiceComplete}
              onEndOwnTurn={onEndOwnDiceTurn}
              onClose={() => setDiceOpen(false)}
            />

            {sessionClosedLock && !isGlobalAdmin && isLive && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="viewer-session-ended-title"
                className="fixed inset-0 z-[95] flex items-center justify-center p-4 backdrop-blur-md"
                style={{ backgroundColor: 'rgba(6, 8, 14, 0.86)' }}
              >
                <div className="theme-card w-full max-w-sm p-6 text-center space-y-4 shadow-2xl border-amber-500/40">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-400/35">
                    <Lock className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2
                      id="viewer-session-ended-title"
                      className="theme-heading text-2xl font-extrabold"
                    >
                      A sessão acabou
                    </h2>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      O Mestre encerrou a sessão desta mesa. Somente o Mestre pode fazer alterações agora.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onLeaveClosedRoom ?? onExit}
                    className="touch-btn theme-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 text-sm font-bold"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sair da sala
                  </button>
                </div>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}
