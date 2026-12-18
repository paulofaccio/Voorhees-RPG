import { useEffect } from 'react';
import {
  Droplets,
  Gem,
  SlidersHorizontal,
  Utensils,
  X,
} from 'lucide-react';
import { EnabledStats } from '../types/character';

interface StatsConfigModalProps {
  open: boolean;
  enabledStats: EnabledStats;
  onToggleStat: (key: keyof EnabledStats) => void;
  onClose: () => void;
}

const STAT_OPTIONS: {
  key: keyof EnabledStats;
  label: string;
  description: string;
  colorVar: string;
  Icon: typeof Gem;
}[] = [
  {
    key: 'mana',
    label: 'Mana (Energia)',
    description: 'Barra de energia mágica e custo ao lançar magias.',
    colorVar: 'var(--mana-good)',
    Icon: Gem,
  },
  {
    key: 'hunger',
    label: 'Fome',
    description: 'Marcador de sobrevivência para alimentação.',
    colorVar: 'var(--hunger-good)',
    Icon: Utensils,
  },
  {
    key: 'thirst',
    label: 'Sede',
    description: 'Marcador de sobrevivência para hidratação.',
    colorVar: 'var(--thirst-good)',
    Icon: Droplets,
  },
];

export function StatsConfigModal({
  open,
  enabledStats,
  onToggleStat,
  onClose,
}: StatsConfigModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-4"
      style={{ backgroundColor: 'var(--theme-overlay)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-config-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-md rounded-t-3xl sm:rounded-[var(--theme-radius)] p-6 pb-safe"
        style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="stats-config-title"
                className="theme-heading text-lg font-bold"
              >
                Módulos da ficha
              </h2>
              <p
                className="mt-0.5 text-sm"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Ative ou oculte sistemas conforme o seu RPG.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar opções de módulos"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          {STAT_OPTIONS.map(({ key, label, description, colorVar, Icon }) => {
            const active = enabledStats[key];
            return (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => onToggleStat(key)}
                className="touch-btn theme-card-inset flex w-full items-center justify-between gap-3 p-3.5 text-left transition-all active:scale-[0.99]"
                style={{
                  borderColor: active
                    ? 'color-mix(in srgb, var(--theme-accent) 45%, var(--theme-border))'
                    : 'var(--theme-divider)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-opacity"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${colorVar} 16%, transparent)`,
                      color: colorVar,
                      opacity: active ? 1 : 0.45,
                    }}
                    aria-hidden="true"
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{
                        color: active
                          ? 'var(--theme-text)'
                          : 'var(--theme-text-muted)',
                      }}
                    >
                      {label}
                    </p>
                    <p
                      className="mt-0.5 text-xs"
                      style={{ color: 'var(--theme-text-subtle)' }}
                    >
                      {description}
                    </p>
                  </div>
                </div>

                {/* Accessible toggle track */}
                <span
                  aria-hidden="true"
                  className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--theme-accent)'
                      : 'var(--theme-track)',
                    borderColor: active
                      ? 'transparent'
                      : 'var(--theme-border)',
                  }}
                >
                  <span
                    className="inline-block h-4 w-4 rounded-full transition-transform"
                    style={{
                      backgroundColor: active
                        ? 'var(--theme-accent-contrast)'
                        : 'var(--theme-text-muted)',
                      transform: active
                        ? 'translateX(22px)'
                        : 'translateX(3px)',
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="mt-4 text-xs leading-relaxed"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          Ocultar um módulo remove o marcador da ficha e da visualização dos amigos, mas mantém os valores salvos caso você ative novamente depois.
        </p>

        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className="touch-btn theme-btn-primary flex h-11 w-full items-center justify-center px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
