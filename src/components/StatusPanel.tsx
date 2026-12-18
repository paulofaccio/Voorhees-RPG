import { useState } from 'react';
import {
  Award,
  Coins,
  Eye,
  Ghost,
  HeartPulse,
  Minus,
  Plus,
  ShieldCheck,
  Skull,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  CONDITION_OPTIONS,
  CharacterCondition,
  POSSESSION_STAGES,
  clamp,
} from '../types/character';

interface StatusPanelProps {
  condition: CharacterCondition;
  possessionLevel: number;
  money?: number;
  fame?: number;
  canEditEconomy?: boolean;
  readOnly?: boolean;
  onChangeCondition: (next: CharacterCondition) => void;
  onChangePossessionLevel: (next: number) => void;
  onChangeEconomy?: (nextMoney: number, nextFame: number) => void;
}

const CONDITION_ICONS: Record<
  CharacterCondition,
  typeof HeartPulse
> = {
  alive: HeartPulse,
  dead: Skull,
  stunned: Zap,
  possessed: Ghost,
  celestial: Sparkles,
};

export function StatusPanel({
  condition,
  possessionLevel,
  money = 0,
  fame = 0,
  canEditEconomy = false,
  readOnly = false,
  onChangeCondition,
  onChangePossessionLevel,
  onChangeEconomy,
}: StatusPanelProps) {
  const [manualValue, setManualValue] = useState('10');
  const parsedAmount = Number.parseInt(manualValue, 10);
  const stepAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 1;
  const safeLevel = clamp(possessionLevel, 0, 5);
  const currentStage = POSSESSION_STAGES[safeLevel] ?? POSSESSION_STAGES[0];
  const currentConditionMeta =
    CONDITION_OPTIONS.find((opt) => opt.id === condition) ??
    CONDITION_OPTIONS[0];

  return (
    <section
      aria-label="Status e Nível de Possessão"
      className="theme-card p-5 sm:p-6 transition-colors duration-200"
      style={{
        borderTopWidth: safeLevel > 0 ? '3px' : undefined,
        borderTopColor: safeLevel > 0 ? currentStage.color : undefined,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Character Condition Selector */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="theme-heading text-base sm:text-lg font-bold">
              Status do personagem
            </h2>
            <span
              className="text-xs sm:text-sm font-semibold"
              style={{ color: currentConditionMeta.color }}
            >
              {currentConditionMeta.label}
            </span>
          </div>

          <div
            className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
            role="radiogroup"
            aria-label="Selecionar status do personagem"
          >
            {CONDITION_OPTIONS.map((option) => {
              const Icon = CONDITION_ICONS[option.id];
              const isSelected = condition === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={readOnly}
                  onClick={() => onChangeCondition(option.id)}
                  className="touch-btn flex h-12 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.96] disabled:cursor-default"
                  style={
                    isSelected
                      ? {
                          backgroundColor: `color-mix(in srgb, ${option.color} 20%, var(--theme-surface-inset))`,
                          borderColor: option.color,
                          color: option.color,
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          borderColor: 'var(--theme-border)',
                          color: 'var(--theme-text-muted)',
                          opacity: readOnly ? 0.55 : 1,
                        }
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Possession Level (0..5) */}
        <div
          className="lg:col-span-6 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors duration-200"
                style={{
                  backgroundColor: `color-mix(in srgb, ${currentStage.color} 18%, transparent)`,
                  color: currentStage.color,
                }}
                aria-hidden="true"
              >
                <Eye className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <h2 className="theme-heading text-base sm:text-lg font-bold truncate">
                Nível de possessão
              </h2>
            </div>

            <span
              className="text-xs sm:text-sm font-semibold"
              style={{ color: currentStage.color }}
            >
              {currentStage.title}
            </span>
          </div>

          {/* 5-segment escalation bar */}
          <div
            role="progressbar"
            aria-label="Progresso do nível de possessão"
            aria-valuenow={safeLevel}
            aria-valuemin={0}
            aria-valuemax={5}
            className="mt-3.5 grid grid-cols-5 gap-1.5"
          >
            {[1, 2, 3, 4, 5].map((stage) => {
              const filled = safeLevel >= stage;
              const stageMeta = POSSESSION_STAGES[stage];
              return (
                <div
                  key={stage}
                  className="h-2.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: filled
                      ? stageMeta.color
                      : 'var(--theme-track)',
                  }}
                />
              );
            })}
          </div>

          {/* Stage buttons 0..5 + quick -/+ */}
          <div className="mt-3.5 flex items-center gap-2">
            {!readOnly && (
              <button
                type="button"
                onClick={() => onChangePossessionLevel(clamp(safeLevel - 1, 0, 5))}
                disabled={safeLevel <= 0}
                aria-label="Diminuir nível de possessão"
                className="touch-btn theme-btn-ghost flex h-11 w-11 shrink-0 items-center justify-center transition-transform active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div
              className="grid flex-1 grid-cols-6 gap-1.5"
              role="group"
              aria-label="Selecionar estágio de possessão de 0 a 5"
            >
              {[0, 1, 2, 3, 4, 5].map((stage) => {
                const isSelected = safeLevel === stage;
                const stageMeta = POSSESSION_STAGES[stage];
                return (
                  <button
                    key={stage}
                    type="button"
                    disabled={readOnly}
                    aria-pressed={isSelected}
                    aria-label={
                      stage === 0 ? 'Livre (sem possessão)' : `Estágio ${stage}`
                    }
                    onClick={() => onChangePossessionLevel(stage)}
                    className="touch-btn flex h-11 items-center justify-center rounded-[var(--theme-radius-sm)] border font-mono text-sm font-bold tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.95] disabled:cursor-default"
                    style={
                      isSelected
                        ? {
                            backgroundColor: stageMeta.color,
                            borderColor: stageMeta.color,
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            borderColor: 'var(--theme-border)',
                            color: 'var(--theme-text-muted)',
                            opacity: readOnly ? 0.55 : 1,
                          }
                    }
                  >
                    {stage}
                  </button>
                );
              })}
            </div>

            {!readOnly && (
              <button
                type="button"
                onClick={() => onChangePossessionLevel(clamp(safeLevel + 1, 0, 5))}
                disabled={safeLevel >= 5}
                aria-label="Aumentar nível de possessão"
                className="touch-btn theme-btn-ghost flex h-11 w-11 shrink-0 items-center justify-center transition-transform active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p
            className="mt-2.5 text-xs"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {currentStage.subtitle}
          </p>
        </div>
      </div>

      {/* Economy & Fame Strip */}
      <div
        className="mt-5 border-t pt-4 space-y-3"
        style={{ borderColor: 'var(--theme-divider)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
              Dinheiro e Fama
            </span>
            {canEditEconomy ? (
              <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
            ) : (
              <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                Somente o Admin pode alterar
              </span>
            )}
          </div>

          {canEditEconomy && onChangeEconomy && (
            <div className="flex items-center gap-1.5 text-xs">
              <span style={{ color: 'var(--theme-text-muted)' }}>Valor manual:</span>
              <input
                type="number"
                min={1}
                max={99999}
                value={manualValue}
                onChange={(e) => setManualValue(e.target.value)}
                aria-label="Valor manual para adicionar ou retirar dinheiro e fama"
                className="theme-input w-20 h-8 px-2 text-xs font-mono tabular-nums"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Money card */}
          <div className="theme-card-inset flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Dinheiro
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-amber-300">
                {money}
              </span>
            </div>

            {canEditEconomy && onChangeEconomy && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onChangeEconomy(clamp(money - 10, -999999, 999999), fame)}
                  className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(clamp(money - stepAmount, -999999, 999999), fame)}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-0.5 px-2 text-[11px] font-semibold text-red-300"
                >
                  <Minus className="h-3 w-3" />
                  {stepAmount}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(clamp(money + stepAmount, -999999, 999999), fame)}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-0.5 px-2 text-[11px] font-semibold text-emerald-300"
                >
                  <Plus className="h-3 w-3" />
                  {stepAmount}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(clamp(money + 10, -999999, 999999), fame)}
                  className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold"
                >
                  +10
                </button>
              </div>
            )}
          </div>

          {/* Fame card */}
          <div className="theme-card-inset flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-purple-300 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Fama
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-purple-300">
                {fame}
              </span>
            </div>

            {canEditEconomy && onChangeEconomy && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onChangeEconomy(money, clamp(fame - 10, -999999, 999999))}
                  className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(money, clamp(fame - stepAmount, -999999, 999999))}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-0.5 px-2 text-[11px] font-semibold text-red-300"
                >
                  <Minus className="h-3 w-3" />
                  {stepAmount}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(money, clamp(fame + stepAmount, -999999, 999999))}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-0.5 px-2 text-[11px] font-semibold text-emerald-300"
                >
                  <Plus className="h-3 w-3" />
                  {stepAmount}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEconomy(money, clamp(fame + 10, -999999, 999999))}
                  className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold"
                >
                  +10
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
