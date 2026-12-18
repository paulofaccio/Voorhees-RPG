import { FormEvent, useEffect, useState } from 'react';
import {
  Dices,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  StopCircle,
  Trash2,
  X,
} from 'lucide-react';
import {
  DiceRollResult,
  loadDiceHistory,
  rollDiceExpression,
  saveDiceHistory,
} from '../utils/dice';
import { soundEngine } from '../utils/soundEngine';
import { clamp } from '../types/character';

interface DiceRollerModalProps {
  open: boolean;
  canRoll?: boolean;
  lockReason?: string;
  showEndTurn?: boolean;
  onRollComplete?: (result: DiceRollResult) => void | Promise<void>;
  onEndOwnTurn?: () => void;
  onClose: () => void;
}

const PRESET_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

export function DiceRollerModal({
  open,
  canRoll = true,
  lockReason,
  showEndTurn = false,
  onRollComplete,
  onEndOwnTurn,
  onClose,
}: DiceRollerModalProps) {
  const [expression, setExpression] = useState('1d20');
  const [quantity, setQuantity] = useState(1);
  const [customSides, setCustomSides] = useState(20);
  const [modifier, setModifier] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<DiceRollResult | null>(null);
  const [history, setHistory] = useState<DiceRollResult[]>(() =>
    loadDiceHistory(),
  );
  const [rollAnimKey, setRollAnimKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitting(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    saveDiceHistory(history);
  }, [history]);

  if (!open) return null;

  const executeRoll = async (expr: string) => {
    if (!canRoll || submitting) return;
    const outcome = rollDiceExpression(expr);
    if (!outcome.ok) {
      setError(outcome.error);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (onRollComplete) {
        await onRollComplete(outcome.result);
      }
      setExpression(outcome.result.expression);
      setLastResult(outcome.result);
      setRollAnimKey((prev) => prev + 1);
      setHistory((prev) => [outcome.result, ...prev].slice(0, 20));
      soundEngine.unlock();
      soundEngine.playCue('dice');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível enviar a rolagem para a mesa. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildExpr = (q: number, s: number, m: number) => {
    const mod = m > 0 ? `+${m}` : m < 0 ? `${m}` : '';
    return `${q}d${s}${mod}`;
  };

  const handlePresetClick = (sides: number) => {
    setCustomSides(sides);
    const expr = buildExpr(quantity, sides, modifier);
    void executeRoll(expr);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void executeRoll(expression);
  };

  const handleChangeQty = (next: number) => {
    const q = clamp(next, 1, 50);
    setQuantity(q);
    setExpression(buildExpr(q, customSides, modifier));
  };

  const handleChangeMod = (next: number) => {
    const m = clamp(next, -999, 999);
    setModifier(m);
    setExpression(buildExpr(quantity, customSides, m));
  };

  const handleChangeCustomSides = (next: number) => {
    const s = clamp(next, 2, 1000);
    setCustomSides(s);
    setExpression(buildExpr(quantity, s, modifier));
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLastResult(null);
  };

  const formatBreakdown = (res: DiceRollResult) => {
    const parts = res.terms.map((t, i) => {
      const prefix = i === 0 ? (t.sign < 0 ? '-' : '') : t.sign < 0 ? ' - ' : ' + ';
      return `${prefix}[${t.rolls.join(', ')}]`;
    });
    if (res.modifier > 0) parts.push(` + ${res.modifier}`);
    else if (res.modifier < 0) parts.push(` - ${Math.abs(res.modifier)}`);
    return parts.join('');
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center backdrop-blur-sm p-0 sm:p-4"
      style={{ backgroundColor: 'var(--theme-overlay)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dice-roller-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-[var(--theme-radius)] p-6 pb-safe"
        style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        {/* Header */}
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
              <Dices className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="dice-roller-title"
                className="theme-heading text-lg font-bold"
              >
                Jogar Dados
              </h2>
              <p
                className="mt-0.5 text-sm"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Digite qualquer dado (1d20, 3d10, 2d6+4) ou toque abaixo.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar dados"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Turn Lock / End Turn Notice */}
        {!canRoll && (
          <div
            role="status"
            className="theme-card-inset mt-4 flex items-center gap-2.5 p-3 text-xs"
            style={{
              borderColor: 'var(--theme-border-strong)',
              color: 'var(--theme-text-secondary)',
            }}
          >
            <Lock
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--theme-accent-text)' }}
              aria-hidden="true"
            />
            <span className="flex-1">
              {lockReason ||
                'Aguarde o Mestre liberar sua vez para jogar o dado.'}
            </span>
          </div>
        )}

        {showEndTurn && onEndOwnTurn && (
          <button
            type="button"
            onClick={() => {
              onEndOwnTurn();
              onClose();
            }}
            className="touch-btn theme-btn-ghost mt-3 flex h-10 w-full items-center justify-center gap-2 text-xs font-semibold"
          >
            <StopCircle className="h-4 w-4" aria-hidden="true" />
            Encerrar meu turno
          </button>
        )}

        {/* Result Display */}
        {lastResult && (
          <div
            key={`roll-${rollAnimKey}`}
            className="animate-dice-pop theme-card-inset mt-5 p-4 text-center"
            style={{
              borderColor: lastResult.isCritSuccess
                ? 'rgba(16, 185, 129, 0.55)'
                : lastResult.isCritFailure
                  ? 'rgba(239, 68, 68, 0.55)'
                  : 'var(--theme-border)',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-xs font-semibold">
              <span style={{ color: 'var(--theme-text-muted)' }}>
                {lastResult.expression}
              </span>
              {lastResult.isCritSuccess && (
                <span className="text-emerald-400">· Crítico natural!</span>
              )}
              {lastResult.isCritFailure && (
                <span className="text-red-400">· Falha crítica!</span>
              )}
            </div>

            <div
              className="mt-1 font-mono text-5xl font-bold tabular-nums leading-none"
              style={{
                color: lastResult.isCritSuccess
                  ? '#10b981'
                  : lastResult.isCritFailure
                    ? '#ef4444'
                    : 'var(--theme-text)',
              }}
            >
              {lastResult.total}
            </div>

            <p
              className="mt-2 font-mono text-xs tabular-nums break-words"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {formatBreakdown(lastResult)}
            </p>
          </div>
        )}

        {/* Free-form Expression Input */}
        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <label htmlFor="dice-expression-input" className="sr-only">
            Expressão de dados
          </label>
          <input
            id="dice-expression-input"
            type="text"
            value={expression}
            onChange={(e) => {
              setExpression(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ex: 1d20, 3d10, 2d6+4"
            maxLength={60}
            className="theme-input h-12 min-w-0 flex-1 px-3.5 font-mono text-base"
          />
          <button
            type="submit"
            disabled={!canRoll || submitting}
            className="touch-btn theme-btn-primary flex h-12 shrink-0 items-center gap-2 px-5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97] disabled:opacity-45"
          >
            {canRoll ? (
              <Dices className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? 'Enviando...' : 'Rolar'}
          </button>
        </form>

        {error && (
          <p
            className="mt-2 text-xs font-medium"
            style={{ color: 'var(--danger-text)' }}
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Quantity / Custom Sides / Modifier Controls */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="theme-card-inset p-2.5">
            <span
              className="block text-[11px] font-medium mb-1.5 text-center"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Quantidade
            </span>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => handleChangeQty(quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Diminuir quantidade de dados"
                className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center disabled:opacity-35"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                className="font-mono text-sm font-bold tabular-nums"
                style={{ color: 'var(--theme-text)' }}
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => handleChangeQty(quantity + 1)}
                disabled={quantity >= 50}
                aria-label="Aumentar quantidade de dados"
                className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center disabled:opacity-35"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="theme-card-inset p-2.5">
            <label
              htmlFor="dice-custom-sides"
              className="block text-[11px] font-medium mb-1.5 text-center"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Lados (dX)
            </label>
            <input
              id="dice-custom-sides"
              type="number"
              inputMode="numeric"
              min={2}
              max={1000}
              value={customSides}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed)) handleChangeCustomSides(parsed);
              }}
              className="theme-input h-8 w-full px-1 text-center font-mono text-sm font-bold tabular-nums"
            />
          </div>

          <div className="theme-card-inset p-2.5">
            <span
              className="block text-[11px] font-medium mb-1.5 text-center"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Modificador
            </span>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => handleChangeMod(modifier - 1)}
                aria-label="Diminuir modificador"
                className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                className="font-mono text-sm font-bold tabular-nums"
                style={{ color: 'var(--theme-text)' }}
              >
                {modifier > 0 ? `+${modifier}` : modifier}
              </span>
              <button
                type="button"
                onClick={() => handleChangeMod(modifier + 1)}
                aria-label="Aumentar modificador"
                className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Preset Dice Buttons (One-tap roll) */}
        <div className="mt-4">
          <p
            className="text-xs font-medium mb-2"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            Toque para rolar direto ({buildExpr(quantity, customSides, modifier).replace(`d${customSides}`, 'dX')}):
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {PRESET_SIDES.map((sides) => {
              const selected = customSides === sides;
              return (
                <button
                  key={sides}
                  type="button"
                  disabled={!canRoll || submitting}
                  onClick={() => handlePresetClick(sides)}
                  className="touch-btn flex h-12 flex-col items-center justify-center rounded-[var(--theme-radius-sm)] border font-mono text-sm font-bold tabular-nums transition-transform active:scale-95 disabled:opacity-40"
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          color: 'var(--theme-text)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  d{sides}
                </button>
              );
            })}
          </div>
        </div>

        {/* Roll History */}
        {history.length > 0 && (
          <div
            className="mt-5 border-t pt-4"
            style={{ borderColor: 'var(--theme-divider)' }}
          >
            <div className="flex items-center justify-between mb-2.5">
              <h3
                className="text-xs font-bold"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                Últimas rolagens ({history.length})
              </h3>
              <button
                type="button"
                onClick={handleClearHistory}
                className="touch-btn flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] px-2 text-xs font-medium"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar
              </button>
            </div>

            <ul className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="theme-card-inset flex items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono font-bold tabular-nums"
                        style={{ color: 'var(--theme-text)' }}
                      >
                        {item.expression}
                      </span>
                      <span
                        className="font-mono text-[11px] truncate"
                        style={{ color: 'var(--theme-text-subtle)' }}
                      >
                        {formatBreakdown(item)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className="font-mono text-base font-bold tabular-nums"
                      style={{
                        color: item.isCritSuccess
                          ? '#10b981'
                          : item.isCritFailure
                            ? '#ef4444'
                            : 'var(--theme-accent-text)',
                      }}
                    >
                      {item.total}
                    </span>
                    <button
                      type="button"
                      disabled={!canRoll || submitting}
                      onClick={() => void executeRoll(item.expression)}
                      title={`Rolar ${item.expression} novamente`}
                      aria-label={`Rolar ${item.expression} novamente`}
                      className="touch-btn flex h-8 w-8 items-center justify-center rounded-[var(--theme-radius-sm)] disabled:opacity-35"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
