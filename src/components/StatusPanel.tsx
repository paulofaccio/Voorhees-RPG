import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Eye,
  Flame,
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
  YjHierarchyRole,
  clamp,
  sanitizeSavagery,
  sanitizeYjHierarchyRole,
} from '../types/character';
import {
  YJ_HIERARCHY_ROLES,
  YJ_LOSS_OF_HOPE_ACTIONS,
  YJ_SAVAGERY_STAGES,
  getYjHierarchyRoleMeta,
  getYjSavageryStage,
} from '../data/yellowjacketsDefaults';
import type { RpgUniverse } from '../services/partyService';

interface StatusPanelProps {
  condition: CharacterCondition;
  possessionLevel: number;
  money?: number;
  fame?: number;
  universe?: RpgUniverse;
  savagery?: number;
  yjHierarchyRole?: YjHierarchyRole | '';
  canEditEconomy?: boolean;
  readOnly?: boolean;
  onChangeCondition: (next: CharacterCondition) => void;
  onChangePossessionLevel: (next: number) => void;
  onChangeEconomy?: (nextMoney: number, nextFame: number) => void;
  onChangeSavagery?: (nextSavagery: number) => void;
  onChangeYjHierarchyRole?: (nextRole: YjHierarchyRole) => void;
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
  universe = 'escola',
  savagery = 0,
  yjHierarchyRole = 'sobrevivente',
  canEditEconomy = false,
  readOnly = false,
  onChangeCondition,
  onChangePossessionLevel,
  onChangeEconomy,
  onChangeSavagery,
  onChangeYjHierarchyRole,
}: StatusPanelProps) {
  const [manualValue, setManualValue] = useState('10');
  const [hopeOpen, setHopeOpen] = useState(false);
  const parsedAmount = Number.parseInt(manualValue, 10);
  const stepAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 1;
  const safeLevel = clamp(possessionLevel, 0, 5);
  const currentStage = POSSESSION_STAGES[safeLevel] ?? POSSESSION_STAGES[0];
  const currentConditionMeta =
    CONDITION_OPTIONS.find((opt) => opt.id === condition) ??
    CONDITION_OPTIONS[0];
  const isYellowjackets = universe === 'yellowjackets';
  const safeSavagery = sanitizeSavagery(savagery);
  const savageryStage = getYjSavageryStage(safeSavagery);
  const safeRole = sanitizeYjHierarchyRole(yjHierarchyRole) || 'sobrevivente';
  const activeRoleMeta = getYjHierarchyRoleMeta(safeRole);
  const canEditSavagery = Boolean(canEditEconomy && !readOnly && onChangeSavagery);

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

      {/* Yellowjackets: Termômetro de Selvageria & Raízes do Mal */}
      {isYellowjackets && (
        <div
          className="mt-5 border-t pt-5 space-y-4"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors duration-200"
                style={{
                  backgroundColor: `color-mix(in srgb, ${savageryStage.color} 18%, transparent)`,
                  color: savageryStage.color,
                }}
                aria-hidden="true"
              >
                <Flame className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="theme-heading text-base sm:text-lg font-bold">
                    Selvageria
                  </h2>
                  <span
                    className="text-xs sm:text-sm font-bold"
                    style={{ color: savageryStage.color }}
                  >
                    · {savageryStage.title}
                  </span>
                  {canEditSavagery ? (
                    <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                      <ShieldCheck className="h-3 w-3" />
                      Mestre
                    </span>
                  ) : (
                    <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                      Editável apenas pelo Mestre
                    </span>
                  )}
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  {savageryStage.summary}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canEditSavagery ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeSavagery?.(clamp(safeSavagery - 10, 0, 100))}
                    disabled={safeSavagery <= 0}
                    className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold tabular-nums disabled:opacity-35"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSavagery?.(clamp(safeSavagery - 5, 0, 100))}
                    disabled={safeSavagery <= 0}
                    className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold tabular-nums disabled:opacity-35"
                  >
                    -5
                  </button>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={safeSavagery}
                      onChange={(e) => {
                        const raw = Number.parseInt(e.target.value, 10);
                        onChangeSavagery?.(Number.isFinite(raw) ? clamp(raw, 0, 100) : 0);
                      }}
                      aria-label="Porcentagem de Selvageria (0 a 100)"
                      className="theme-input w-16 h-8 px-2 text-center text-sm font-mono font-bold tabular-nums"
                      style={{ color: savageryStage.color }}
                    />
                    <span className="font-mono text-sm font-bold" style={{ color: savageryStage.color }}>
                      %
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeSavagery?.(clamp(safeSavagery + 5, 0, 100))}
                    disabled={safeSavagery >= 100}
                    className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold tabular-nums disabled:opacity-35"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSavagery?.(clamp(safeSavagery + 10, 0, 100))}
                    disabled={safeSavagery >= 100}
                    className="touch-btn theme-btn-ghost h-8 px-2 text-[11px] font-mono font-bold tabular-nums disabled:opacity-35"
                  >
                    +10
                  </button>
                </div>
              ) : (
                <span
                  className="font-mono text-2xl font-bold tabular-nums"
                  style={{ color: savageryStage.color }}
                >
                  {safeSavagery}%
                </span>
              )}
            </div>
          </div>

          {/* Thermometer Progress Bar & Slider */}
          <div className="space-y-2">
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${safeSavagery}%`,
                  background: `linear-gradient(90deg, #10b981 0%, #eab308 28%, #f97316 55%, #ef4444 85%, #be123c 100%)`,
                }}
              />
            </div>

            {canEditSavagery && (
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={safeSavagery}
                onChange={(e) => onChangeSavagery?.(clamp(Number(e.target.value), 0, 100))}
                aria-label="Ajustar porcentagem de Selvageria"
                className="w-full accent-rose-500 cursor-pointer"
              />
            )}

            {/* Milestone Quick Jump Strip */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {YJ_SAVAGERY_STAGES.map((stage) => {
                const isActiveStage = savageryStage.id === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={!canEditSavagery}
                    onClick={() => onChangeSavagery?.(stage.minPercent)}
                    className="rounded-[var(--theme-radius-sm)] border px-2 py-1.5 text-left transition-colors disabled:cursor-default"
                    style={
                      isActiveStage
                        ? {
                            backgroundColor: `color-mix(in srgb, ${stage.color} 18%, var(--theme-surface-inset))`,
                            borderColor: stage.color,
                            color: stage.color,
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            borderColor: 'var(--theme-border)',
                            color: 'var(--theme-text-muted)',
                          }
                    }
                  >
                    <div className="font-mono text-[11px] font-bold tabular-nums">
                      {stage.minPercent}%
                    </div>
                    <div className="truncate text-[11px] font-semibold">
                      {stage.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid: Hierarquia Raízes do Mal + Consulta Vantagens/Desvantagens */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Hierarquia Raízes do Mal */}
            <div className="lg:col-span-5 theme-card-inset p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Crown className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                    Raízes do Mal · Hierarquia
                  </h3>
                </div>
                <span
                  className="text-xs font-bold"
                  style={{ color: activeRoleMeta.color }}
                >
                  {activeRoleMeta.title}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {YJ_HIERARCHY_ROLES.map((role) => {
                  const isRoleSelected = safeRole === role.id;
                  const canEditRole = Boolean(canEditEconomy && !readOnly && onChangeYjHierarchyRole);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      disabled={!canEditRole}
                      onClick={() => onChangeYjHierarchyRole?.(role.id)}
                      className="flex items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border px-2.5 py-2 text-left transition-colors disabled:cursor-default"
                      style={
                        isRoleSelected
                          ? {
                              backgroundColor: `color-mix(in srgb, ${role.color} 18%, var(--theme-surface-inset))`,
                              borderColor: role.color,
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              borderColor: 'var(--theme-border)',
                              opacity: !canEditRole && !isRoleSelected ? 0.65 : 1,
                            }
                      }
                    >
                      <div className="min-w-0">
                        <div
                          className="text-xs font-bold truncate"
                          style={{ color: isRoleSelected ? role.color : 'var(--theme-text)' }}
                        >
                          {role.title}
                        </div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {role.tierLabel} · {role.howToBecome}
                        </div>
                      </div>
                      {isRoleSelected && (
                        <span
                          className="text-[10px] font-bold shrink-0"
                          style={{ color: role.color }}
                        >
                          Ativo
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reference Card: Active Stage Vantagens & Desvantagens (Read-only guide) */}
            <div className="lg:col-span-7 theme-card-inset p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                  Consulta · Estágio Atual ({savageryStage.title})
                </span>
                <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                  Apenas consulta · atributos permanecem manuais
                </span>
              </div>

              {savageryStage.advantages.length === 0 && savageryStage.disadvantages.length === 0 ? (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                  Sem vantagens ou penalidades sobrenaturais neste estágio. Ao atingir 25% (Adaptada), os primeiros efeitos da floresta aparecem aqui para consulta.
                </p>
              ) : (
                <div className="space-y-3 text-xs">
                  {savageryStage.advantages.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="font-bold uppercase tracking-wider text-[11px] text-emerald-400">
                        Vantagens
                      </div>
                      <ul className="space-y-1.5">
                        {savageryStage.advantages.map((adv, idx) => (
                          <li
                            key={idx}
                            className="rounded-[var(--theme-radius-sm)] border border-emerald-500/25 bg-emerald-500/[0.07] px-2.5 py-2 leading-relaxed"
                            style={{ color: 'var(--theme-text)' }}
                          >
                            {adv.title ? (
                              <>
                                <strong className="text-emerald-300">{adv.title}: </strong>
                                {adv.text}
                              </>
                            ) : (
                              adv.text
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {savageryStage.disadvantages.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="font-bold uppercase tracking-wider text-[11px] text-rose-400">
                        Desvantagens
                      </div>
                      <ul className="space-y-1.5">
                        {savageryStage.disadvantages.map((dis, idx) => (
                          <li
                            key={idx}
                            className="rounded-[var(--theme-radius-sm)] border border-rose-500/25 bg-rose-500/[0.07] px-2.5 py-2 leading-relaxed"
                            style={{ color: 'var(--theme-text)' }}
                          >
                            {dis.title ? (
                              <>
                                <strong className="text-rose-300">{dis.title}: </strong>
                                {dis.text}
                              </>
                            ) : (
                              dis.text
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Collapsible Perdendo a Esperança Quick Triggers (GM Only) */}
          {canEditSavagery && (
            <div className="theme-card-inset overflow-hidden">
              <button
                type="button"
                onClick={() => setHopeOpen((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider truncate" style={{ color: 'var(--theme-text)' }}>
                    Perdendo a Esperança · Atalhos do Mestre (+5% a +30%)
                  </span>
                </div>
                {hopeOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-text-muted)' }} />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--theme-text-muted)' }} />
                )}
              </button>

              {hopeOpen && (
                <div
                  className="border-t p-3 grid grid-cols-1 md:grid-cols-2 gap-1.5"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  {YJ_LOSS_OF_HOPE_ACTIONS.map((act) => {
                    const nextPct = clamp(safeSavagery + act.delta, 0, 100);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        disabled={safeSavagery >= 100}
                        onClick={() => onChangeSavagery?.(nextPct)}
                        className="flex items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border border-white/10 bg-white/[0.03] px-2.5 py-2 text-left text-xs transition-colors hover:border-rose-400/50 hover:bg-rose-500/10 disabled:opacity-40"
                      >
                        <span style={{ color: 'var(--theme-text)' }}>{act.label}</span>
                        <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-rose-300">
                          +{act.delta}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

