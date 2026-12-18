import { useEffect } from 'react';
import { Moon, X } from 'lucide-react';

interface LongRestModalProps {
  open: boolean;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  staminaCurrent: number;
  staminaMax: number;
  showMana?: boolean;
  showHunger?: boolean;
  showThirst?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function LongRestModal({
  open,
  hpCurrent,
  hpMax,
  manaCurrent,
  manaMax,
  staminaCurrent,
  staminaMax,
  showMana = true,
  showHunger = true,
  showThirst = true,
  onConfirm,
  onCancel,
}: LongRestModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  const hpGain = Math.max(0, hpMax - hpCurrent);
  const manaGain = Math.max(0, manaMax - manaCurrent);
  const staminaGain = Math.max(0, staminaMax - staminaCurrent);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-4"
      style={{ backgroundColor: 'var(--theme-overlay)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="long-rest-title"
      onClick={onCancel}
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
              <Moon className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="long-rest-title"
                className="theme-heading text-lg font-bold"
              >
                Confirmar descanso longo?
              </h2>
              <p className="mt-0.5 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                {showMana
                  ? 'Vida, Mana e Estamina voltarão ao máximo.'
                  : 'Vida e Estamina voltarão ao máximo.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar confirmação"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="theme-card-inset mt-5 px-4">
          <div
            className="flex items-center justify-between py-3 text-sm border-b"
            style={{ borderColor: 'var(--theme-divider)' }}
          >
            <span style={{ color: 'var(--theme-text-secondary)' }}>Vida (HP)</span>
            <span
              className="font-mono tabular-nums font-semibold"
              style={{ color: 'var(--theme-text)' }}
            >
              {hpCurrent} → {hpMax}
              {hpGain > 0 && (
                <span className="ml-2" style={{ color: 'var(--hp-good)' }}>
                  +{hpGain}
                </span>
              )}
            </span>
          </div>
          {showMana && (
            <div
              className="flex items-center justify-between py-3 text-sm border-b"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <span style={{ color: 'var(--theme-text-secondary)' }}>Mana (Energia)</span>
              <span
                className="font-mono tabular-nums font-semibold"
                style={{ color: 'var(--theme-text)' }}
              >
                {manaCurrent} → {manaMax}
                {manaGain > 0 && (
                  <span className="ml-2" style={{ color: 'var(--mana-good)' }}>
                    +{manaGain}
                  </span>
                )}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between py-3 text-sm">
            <span style={{ color: 'var(--theme-text-secondary)' }}>Estamina</span>
            <span
              className="font-mono tabular-nums font-semibold"
              style={{ color: 'var(--theme-text)' }}
            >
              {staminaCurrent} → {staminaMax}
              {staminaGain > 0 && (
                <span className="ml-2" style={{ color: 'var(--stamina-good)' }}>
                  +{staminaGain}
                </span>
              )}
            </span>
          </div>
        </div>

        {(showHunger || showThirst) && (
          <p className="mt-3 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {showHunger && showThirst
              ? 'Fome e Sede não são alteradas pelo descanso longo.'
              : showHunger
                ? 'Fome não é alterada pelo descanso longo.'
                : 'Sede não é alterada pelo descanso longo.'}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="touch-btn theme-btn-ghost flex h-12 items-center justify-center px-4 text-sm font-medium whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="touch-btn theme-btn-primary flex h-12 items-center justify-center px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Restaurar tudo
          </button>
        </div>
      </div>
    </div>
  );
}
