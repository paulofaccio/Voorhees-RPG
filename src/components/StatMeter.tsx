import { useEffect, useRef, useState } from 'react';
import { Gem, Heart, Pencil, Plus, Shield, Sparkles, X, Zap } from 'lucide-react';
import { clamp } from '../types/character';

export type MeterVariant = 'hp' | 'mana' | 'stamina';

interface StatMeterProps {
  variant: MeterVariant;
  label: string;
  current: number;
  max: number;
  shield?: number;
  readOnly?: boolean;
  onChangeCurrent: (next: number) => void;
  onChangeMax: (next: number) => void;
  onAdjust: (delta: number) => void;
  onChangeShield?: (next: number) => void;
  onAdjustShield?: (delta: number) => void;
  onHpEffect?: (kind: 'damage' | 'heal' | 'shield') => void;
}

interface MeterVisuals {
  statusLabel: string;
  colorVar: string;
  negColorVar: string;
  posColorVar: string;
}

function getMeterVisuals(
  variant: MeterVariant,
  ratio: number,
  current: number,
): MeterVisuals {
  if (variant === 'hp') {
    if (current <= 0) {
      return {
        statusLabel: 'Caído',
        colorVar: 'var(--hp-zero)',
        negColorVar: 'var(--hp-low)',
        posColorVar: 'var(--hp-good)',
      };
    }
    if (ratio <= 0.25) {
      return {
        statusLabel: 'Crítico',
        colorVar: 'var(--hp-low)',
        negColorVar: 'var(--hp-low)',
        posColorVar: 'var(--hp-good)',
      };
    }
    if (ratio <= 0.5) {
      return {
        statusLabel: 'Ferido',
        colorVar: 'var(--hp-mid)',
        negColorVar: 'var(--hp-low)',
        posColorVar: 'var(--hp-good)',
      };
    }
    return {
      statusLabel: 'Saudável',
      colorVar: 'var(--hp-good)',
      negColorVar: 'var(--hp-low)',
      posColorVar: 'var(--hp-good)',
    };
  }

  if (variant === 'mana') {
    if (current <= 0) {
      return {
        statusLabel: 'Esgotada',
        colorVar: 'var(--mana-zero)',
        negColorVar: 'var(--mana-low)',
        posColorVar: 'var(--mana-good)',
      };
    }
    if (ratio <= 0.3) {
      return {
        statusLabel: 'Baixa',
        colorVar: 'var(--mana-low)',
        negColorVar: 'var(--mana-low)',
        posColorVar: 'var(--mana-good)',
      };
    }
    if (ratio <= 0.65) {
      return {
        statusLabel: 'Estável',
        colorVar: 'var(--mana-mid)',
        negColorVar: 'var(--mana-low)',
        posColorVar: 'var(--mana-good)',
      };
    }
    return {
      statusLabel: 'Cheia',
      colorVar: 'var(--mana-good)',
      negColorVar: 'var(--mana-low)',
      posColorVar: 'var(--mana-good)',
    };
  }

  if (current <= 0) {
    return {
      statusLabel: 'Exausto',
      colorVar: 'var(--stamina-zero)',
      negColorVar: 'var(--stamina-low)',
      posColorVar: 'var(--stamina-good)',
    };
  }
  if (ratio <= 0.35) {
    return {
      statusLabel: 'Cansado',
      colorVar: 'var(--stamina-low)',
      negColorVar: 'var(--stamina-low)',
      posColorVar: 'var(--stamina-good)',
    };
  }
  if (ratio <= 0.65) {
    return {
      statusLabel: 'Estável',
      colorVar: 'var(--stamina-mid)',
      negColorVar: 'var(--stamina-low)',
      posColorVar: 'var(--stamina-good)',
    };
  }
  return {
    statusLabel: 'Disposto',
    colorVar: 'var(--stamina-good)',
    negColorVar: 'var(--stamina-low)',
    posColorVar: 'var(--stamina-good)',
  };
}

const DELTAS = [-5, -1, 1, 5] as const;

export function StatMeter({
  variant,
  label,
  current,
  max,
  shield = 0,
  readOnly = false,
  onChangeCurrent,
  onChangeMax,
  onAdjust,
  onChangeShield,
  onAdjustShield,
  onHpEffect,
}: StatMeterProps) {
  const safeMax = Math.max(1, max);
  const ratio = clamp(Math.round((current / safeMax) * 100), 0, 100) / 100;
  const percent = Math.round(ratio * 100);
  const visuals = getMeterVisuals(variant, ratio, current);
  const isHp = variant === 'hp';
  const safeShield = isHp ? Math.max(0, shield) : 0;

  const [currentDraft, setCurrentDraft] = useState(String(current));
  const [maxDraft, setMaxDraft] = useState(String(max));
  const [shieldDraft, setShieldDraft] = useState(String(safeShield));
  const [showShieldControls, setShowShieldControls] = useState(false);
  const [editingField, setEditingField] = useState<'current' | 'max' | 'shield' | null>(null);

  const [flash, setFlash] = useState<{
    id: number;
    text: string;
    tone: 'pos' | 'neg' | 'shield';
  } | null>(null);
  const [fx, setFx] = useState<{
    id: number;
    kind: 'damage' | 'heal' | 'shield';
  } | null>(null);

  const flashTimer = useRef<number | null>(null);
  const fxTimer = useRef<number | null>(null);
  const flashCounter = useRef(0);
  const prevHpRef = useRef(current);
  const prevShieldRef = useRef(safeShield);
  const onHpEffectRef = useRef(onHpEffect);
  onHpEffectRef.current = onHpEffect;

  useEffect(() => {
    if (editingField !== 'current') setCurrentDraft(String(current));
  }, [current, editingField]);

  useEffect(() => {
    if (editingField !== 'max') setMaxDraft(String(max));
  }, [max, editingField]);

  useEffect(() => {
    if (editingField !== 'shield') setShieldDraft(String(safeShield));
  }, [safeShield, editingField]);

  // Detect external HP / shield changes (e.g. Long Rest, absorption) and trigger visual FX
  useEffect(() => {
    if (!isHp) {
      prevHpRef.current = current;
      prevShieldRef.current = safeShield;
      return;
    }

    const hpDiff = current - prevHpRef.current;
    const shieldDiff = safeShield - prevShieldRef.current;
    prevHpRef.current = current;
    prevShieldRef.current = safeShield;

    if (hpDiff < 0) {
      triggerFx('damage');
      triggerFlash(hpDiff, 'neg');
    } else if (hpDiff > 0) {
      triggerFx('heal');
      triggerFlash(hpDiff, 'pos');
    } else if (shieldDiff < 0) {
      triggerFx('shield');
      triggerFlash(shieldDiff, 'shield');
    } else if (shieldDiff > 0) {
      triggerFx('shield');
      triggerFlash(shieldDiff, 'shield');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, safeShield, isHp]);

  useEffect(() => {
    return () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
      if (fxTimer.current !== null) window.clearTimeout(fxTimer.current);
    };
  }, []);

  const triggerFx = (kind: 'damage' | 'heal' | 'shield') => {
    if (fxTimer.current !== null) window.clearTimeout(fxTimer.current);
    flashCounter.current += 1;
    setFx({ id: flashCounter.current, kind });
    onHpEffectRef.current?.(kind);
    fxTimer.current = window.setTimeout(() => setFx(null), 700);
  };

  const triggerFlash = (
    actualDelta: number,
    tone?: 'pos' | 'neg' | 'shield',
  ) => {
    if (actualDelta === 0) return;
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashCounter.current += 1;
    const resolvedTone = tone ?? (actualDelta > 0 ? 'pos' : 'neg');
    const prefix =
      resolvedTone === 'shield'
        ? actualDelta > 0
          ? '+'
          : ''
        : actualDelta > 0
          ? '+'
          : '';
    setFlash({
      id: flashCounter.current,
      text:
        resolvedTone === 'shield'
          ? `${prefix}${actualDelta} Esc.`
          : `${prefix}${actualDelta}`,
      tone: resolvedTone,
    });
    flashTimer.current = window.setTimeout(() => setFlash(null), 780);
  };

  const handleDeltaClick = (delta: number) => {
    if (readOnly) return;
    if (isHp) {
      onAdjust(delta);
      return;
    }
    const target = clamp(current + delta, 0, safeMax);
    const actualDelta = target - current;
    onAdjust(delta);
    triggerFlash(actualDelta);
  };

  const commitCurrent = () => {
    setEditingField(null);
    const parsed = parseInt(currentDraft, 10);
    if (Number.isNaN(parsed)) {
      setCurrentDraft(String(current));
      return;
    }
    const clamped = clamp(parsed, 0, safeMax);
    const actualDelta = clamped - current;
    onChangeCurrent(clamped);
    setCurrentDraft(String(clamped));
    if (!isHp) triggerFlash(actualDelta);
  };

  const commitMax = () => {
    setEditingField(null);
    const parsed = parseInt(maxDraft, 10);
    if (Number.isNaN(parsed)) {
      setMaxDraft(String(max));
      return;
    }
    const clampedMax = clamp(parsed, 1, 9999);
    onChangeMax(clampedMax);
    setMaxDraft(String(clampedMax));
  };

  const commitShield = () => {
    setEditingField(null);
    if (!onChangeShield) return;
    const parsed = parseInt(shieldDraft, 10);
    if (Number.isNaN(parsed)) {
      setShieldDraft(String(safeShield));
      return;
    }
    const clamped = clamp(parsed, 0, 9999);
    onChangeShield(clamped);
    setShieldDraft(String(clamped));
  };

  const Icon = variant === 'hp' ? Heart : variant === 'mana' ? Gem : Zap;
  const fxClass =
    fx?.kind === 'damage'
      ? 'animate-hp-damage'
      : fx?.kind === 'heal'
        ? 'animate-hp-heal'
        : fx?.kind === 'shield'
          ? 'animate-hp-shield'
          : '';
  const shieldVisible = isHp && (safeShield > 0 || showShieldControls);
  const shieldRatio =
    safeShield > 0
      ? Math.min(safeShield / Math.max(1, safeMax), 1)
      : 0;

  return (
    <section
      aria-label={label}
      className={`theme-card relative overflow-hidden p-5 sm:p-6 transition-colors duration-200 ${fxClass}`}
      style={{
        borderTopWidth: '3px',
        borderTopColor:
          fx?.kind === 'shield' ? '#38bdf8' : visuals.colorVar,
      }}
    >
      {/* Subtle rising sparkles on heal */}
      {isHp && fx?.kind === 'heal' && (
        <div
          key={`spark-${fx.id}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Sparkles
            className="animate-hp-spark absolute bottom-8 left-[18%] h-4 w-4 text-emerald-400"
          />
          <Sparkles
            className="animate-hp-spark absolute bottom-6 left-[52%] h-5 w-5 text-emerald-300"
            style={{ animationDelay: '70ms' }}
          />
          <Sparkles
            className="animate-hp-spark absolute bottom-10 right-[20%] h-3.5 w-3.5 text-emerald-400"
            style={{ animationDelay: '120ms' }}
          />
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors duration-200"
            style={{
              backgroundColor: `color-mix(in srgb, ${visuals.colorVar} 16%, transparent)`,
              color: visuals.colorVar,
            }}
            aria-hidden="true"
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <h2 className="theme-heading text-lg font-bold truncate">{label}</h2>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold shrink-0">
          <span
            className="transition-colors duration-200"
            style={{ color: visuals.colorVar }}
          >
            {visuals.statusLabel}
          </span>
          <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
            ·
          </span>
          <span
            className="font-mono tabular-nums"
            style={{ color: 'var(--theme-text-secondary)' }}
          >
            {percent}%
          </span>
        </div>
      </div>

      {/* Inline editable Current / Max numbers */}
      <div className="mt-5 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <div className="flex flex-col">
            <label
              htmlFor={`${variant}-current`}
              className="mb-1 flex items-center gap-1 text-[11px] font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <span>Atual</span>
              {!readOnly && (
                <Pencil
                  className="h-2.5 w-2.5"
                  style={{ color: 'var(--theme-text-subtle)' }}
                  aria-hidden="true"
                />
              )}
            </label>
            {readOnly ? (
              <span
                className="px-1 py-0.5 font-mono text-4xl font-bold leading-none tabular-nums"
                style={{ color: 'var(--theme-text)' }}
              >
                {current}
              </span>
            ) : (
              <input
                id={`${variant}-current`}
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={0}
                max={safeMax}
                value={currentDraft}
                onFocus={(e) => {
                  setEditingField('current');
                  e.target.select();
                }}
                onChange={(e) => setCurrentDraft(e.target.value)}
                onBlur={commitCurrent}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  else if (e.key === 'Escape') {
                    setCurrentDraft(String(current));
                    setEditingField(null);
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                aria-label={`${label} atual`}
                className="theme-input w-[4.2ch] px-2 py-0.5 font-mono text-4xl font-bold leading-none tabular-nums border-transparent"
              />
            )}
          </div>

          <span
            className="pb-1.5 font-mono text-2xl font-medium select-none"
            style={{ color: 'var(--theme-text-subtle)' }}
            aria-hidden="true"
          >
            /
          </span>

          <div className="flex flex-col">
            <label
              htmlFor={`${variant}-max`}
              className="mb-1 flex items-center gap-1 text-[11px] font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <span>Máximo</span>
              {!readOnly && (
                <Pencil
                  className="h-2.5 w-2.5"
                  style={{ color: 'var(--theme-text-subtle)' }}
                  aria-hidden="true"
                />
              )}
            </label>
            {readOnly ? (
              <span
                className="px-1 py-1 font-mono text-2xl font-semibold leading-none tabular-nums"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                {max}
              </span>
            ) : (
              <input
                id={`${variant}-max`}
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={1}
                max={9999}
                value={maxDraft}
                onFocus={(e) => {
                  setEditingField('max');
                  e.target.select();
                }}
                onChange={(e) => setMaxDraft(e.target.value)}
                onBlur={commitMax}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  else if (e.key === 'Escape') {
                    setMaxDraft(String(max));
                    setEditingField(null);
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                aria-label={`${label} máximo`}
                className="theme-input w-[4.2ch] px-2 py-1 font-mono text-2xl font-semibold leading-none tabular-nums"
              />
            )}
          </div>
        </div>

        <div className="flex h-8 min-w-[3.5rem] shrink-0 items-center justify-end">
          {flash && (
            <span
              key={flash.id}
              aria-live="polite"
              className="animate-delta-float pointer-events-none whitespace-nowrap font-mono text-base font-bold tabular-nums"
              style={{
                color:
                  flash.tone === 'shield'
                    ? '#38bdf8'
                    : flash.tone === 'pos'
                      ? visuals.posColorVar
                      : visuals.negColorVar,
              }}
            >
              {flash.text}
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar (compositor scaleX animation) */}
      <div
        role="progressbar"
        aria-label={`Progresso de ${label}`}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className="relative mt-5 h-4 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--theme-track)' }}
      >
        <div
          className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ease-out will-change-transform"
          style={{
            transform: `scaleX(${ratio})`,
            backgroundColor: visuals.colorVar,
          }}
        />
        {isHp && safeShield > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 origin-left rounded-full transition-transform duration-200 ease-out"
            style={{
              width: '100%',
              transform: `scaleX(${shieldRatio})`,
              backgroundColor: 'rgba(56, 189, 248, 0.35)',
              boxShadow: 'inset 0 0 0 1.5px rgba(56, 189, 248, 0.85)',
            }}
          />
        )}
        {isHp && fx && (
          <div
            key={`barfx-${fx.id}`}
            aria-hidden="true"
            className="animate-hp-bar-flash pointer-events-none absolute inset-0"
            style={{
              background:
                fx.kind === 'damage'
                  ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.65), rgba(239,68,68,0.6), transparent)'
                  : fx.kind === 'shield'
                    ? 'linear-gradient(90deg, transparent, rgba(186,230,253,0.7), rgba(56,189,248,0.55), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(209,250,229,0.7), rgba(16,185,129,0.55), transparent)',
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex"
        >
          <span
            className="h-full w-1/4 border-r"
            style={{ borderColor: 'rgba(0,0,0,0.18)' }}
          />
          <span
            className="h-full w-1/4 border-r"
            style={{ borderColor: 'rgba(0,0,0,0.18)' }}
          />
          <span
            className="h-full w-1/4 border-r"
            style={{ borderColor: 'rgba(0,0,0,0.18)' }}
          />
          <span className="h-full w-1/4" />
        </div>
      </div>

      {/* Quick adjust buttons (-5, -1, +1, +5) */}
      {!readOnly && (
        <div
          className="mt-5 grid grid-cols-4 gap-2.5 sm:gap-3"
          role="group"
          aria-label={`Ajuste rápido de ${label}`}
        >
          {DELTAS.map((delta) => {
            const isNegative = delta < 0;
            const isDisabled = isNegative
              ? current <= 0 && safeShield <= 0
              : current >= safeMax;
            const display = delta > 0 ? `+${delta}` : `${delta}`;
            const actionAria =
              delta > 0
                ? `Adicionar ${delta} em ${label}`
                : `Remover ${Math.abs(delta)} de ${label}`;
            const btnTint = isNegative
              ? visuals.negColorVar
              : visuals.posColorVar;

            return (
              <button
                key={delta}
                type="button"
                onClick={() => handleDeltaClick(delta)}
                disabled={isDisabled}
                aria-label={actionAria}
                className="touch-btn flex h-14 sm:h-[58px] items-center justify-center rounded-[var(--theme-radius-sm)] border font-mono text-lg font-bold tabular-nums whitespace-nowrap transition-[transform,opacity,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.95] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
                style={{
                  backgroundColor: `color-mix(in srgb, ${btnTint} 13%, var(--theme-surface-inset))`,
                  borderColor: `color-mix(in srgb, ${btnTint} 36%, var(--theme-border))`,
                  color: btnTint,
                }}
              >
                {display}
              </button>
            );
          })}
        </div>
      )}

      {/* Optional Shield (Escudo / Vida temporária) strip on HP meter */}
      {isHp && onChangeShield && onAdjustShield && (
        <div
          className="mt-4 border-t pt-3"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          {!shieldVisible ? (
            !readOnly && (
              <button
                type="button"
                onClick={() => {
                  setShowShieldControls(true);
                  if (safeShield === 0) onAdjustShield(5);
                }}
                className="touch-btn flex h-9 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-transform active:scale-95"
                style={{
                  backgroundColor: 'rgba(56, 189, 248, 0.1)',
                  borderColor: 'rgba(56, 189, 248, 0.32)',
                  color: '#38bdf8',
                }}
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <Plus className="h-3 w-3 -ml-0.5" aria-hidden="true" />
                Adicionar escudo
              </button>
            )
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Shield
                  className="h-4 w-4 shrink-0"
                  style={{ color: '#38bdf8' }}
                  aria-hidden="true"
                />
                <span
                  className="text-xs font-semibold"
                  style={{ color: '#38bdf8' }}
                >
                  Escudo
                </span>
                {readOnly ? (
                  <span className="font-mono text-sm font-bold tabular-nums text-sky-400">
                    +{safeShield}
                  </span>
                ) : (
                  <input
                    id="hp-shield-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={9999}
                    aria-label="Valor do escudo"
                    value={shieldDraft}
                    onFocus={(e) => {
                      setEditingField('shield');
                      e.target.select();
                    }}
                    onChange={(e) => setShieldDraft(e.target.value)}
                    onBlur={commitShield}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                      if (e.key === 'Escape') {
                        setShieldDraft(String(safeShield));
                        setEditingField(null);
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    className="theme-input h-8 w-[4.5ch] px-1.5 text-center font-mono text-sm font-bold tabular-nums"
                    style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)' }}
                  />
                )}
              </div>

              {!readOnly && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onAdjustShield(-1)}
                    disabled={safeShield <= 0}
                    aria-label="Remover 1 de escudo"
                    className="touch-btn theme-btn-ghost h-8 w-8 font-mono text-xs font-bold disabled:opacity-35"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustShield(1)}
                    aria-label="Adicionar 1 de escudo"
                    className="touch-btn h-8 w-8 rounded-[var(--theme-radius-sm)] border font-mono text-xs font-bold"
                    style={{
                      backgroundColor: 'rgba(56, 189, 248, 0.12)',
                      borderColor: 'rgba(56, 189, 248, 0.35)',
                      color: '#38bdf8',
                    }}
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustShield(5)}
                    aria-label="Adicionar 5 de escudo"
                    className="touch-btn h-8 w-9 rounded-[var(--theme-radius-sm)] border font-mono text-xs font-bold"
                    style={{
                      backgroundColor: 'rgba(56, 189, 248, 0.12)',
                      borderColor: 'rgba(56, 189, 248, 0.35)',
                      color: '#38bdf8',
                    }}
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeShield(0);
                      setShowShieldControls(false);
                    }}
                    title="Remover escudo"
                    aria-label="Remover escudo"
                    className="touch-btn flex h-8 w-8 items-center justify-center rounded-[var(--theme-radius-sm)]"
                    style={{ color: 'var(--theme-text-subtle)' }}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
