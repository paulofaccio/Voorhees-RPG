import { useEffect, useState } from 'react';
import { Droplets, Minus, Pencil, Plus, RotateCcw, Utensils } from 'lucide-react';
import { clamp } from '../types/character';

interface SurvivalTrackProps {
  id: 'hunger' | 'thirst';
  label: string;
  current: number;
  max: number;
  readOnly?: boolean;
  onChangeCurrent: (next: number) => void;
  onChangeMax: (next: number) => void;
  onAdjust: (delta: number) => void;
}

function getSurvivalVisuals(id: 'hunger' | 'thirst', current: number, ratio: number) {
  if (id === 'hunger') {
    if (current <= 0) {
      return { status: 'Inanição', colorVar: 'var(--hp-low)' };
    }
    if (ratio <= 0.3) {
      return { status: 'Faminto', colorVar: 'var(--hunger-low)' };
    }
    if (ratio <= 0.6) {
      return { status: 'Com fome', colorVar: 'var(--hunger-mid)' };
    }
    return { status: 'Saciado', colorVar: 'var(--hunger-good)' };
  }

  if (current <= 0) {
    return { status: 'Desidratado', colorVar: 'var(--hp-low)' };
  }
  if (ratio <= 0.3) {
    return { status: 'Muita sede', colorVar: 'var(--thirst-low)' };
  }
  if (ratio <= 0.6) {
    return { status: 'Com sede', colorVar: 'var(--thirst-mid)' };
  }
  return { status: 'Hidratado', colorVar: 'var(--thirst-good)' };
}

function SurvivalTrack({
  id,
  label,
  current,
  max,
  readOnly = false,
  onChangeCurrent,
  onChangeMax,
  onAdjust,
}: SurvivalTrackProps) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(Math.max(current / safeMax, 0), 1);
  const percent = Math.round(ratio * 100);
  const visuals = getSurvivalVisuals(id, current, ratio);
  const Icon = id === 'hunger' ? Utensils : Droplets;

  const [currentDraft, setCurrentDraft] = useState(String(current));
  const [maxDraft, setMaxDraft] = useState(String(max));
  const [editing, setEditing] = useState<'current' | 'max' | null>(null);

  useEffect(() => {
    if (editing !== 'current') setCurrentDraft(String(current));
  }, [current, editing]);

  useEffect(() => {
    if (editing !== 'max') setMaxDraft(String(max));
  }, [max, editing]);

  const commitCurrent = () => {
    setEditing(null);
    const parsed = parseInt(currentDraft, 10);
    if (Number.isNaN(parsed)) {
      setCurrentDraft(String(current));
      return;
    }
    const clamped = clamp(parsed, 0, safeMax);
    onChangeCurrent(clamped);
    setCurrentDraft(String(clamped));
  };

  const commitMax = () => {
    setEditing(null);
    const parsed = parseInt(maxDraft, 10);
    if (Number.isNaN(parsed)) {
      setMaxDraft(String(max));
      return;
    }
    const clamped = clamp(parsed, 1, 999);
    onChangeMax(clamped);
    setMaxDraft(String(clamped));
  };

  return (
    <div className="flex flex-col justify-between gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors duration-200"
            style={{
              backgroundColor: `color-mix(in srgb, ${visuals.colorVar} 16%, transparent)`,
              color: visuals.colorVar,
            }}
            aria-hidden="true"
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <h3 className="theme-heading text-base font-bold truncate">{label}</h3>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold shrink-0">
          <span style={{ color: visuals.colorVar }}>{visuals.status}</span>
          <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
            ·
          </span>
          <span
            className="font-mono tabular-nums"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {percent}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label={`Nível de ${label}`}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className="h-3 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--theme-track)' }}
      >
        <div
          className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ease-out will-change-transform"
          style={{
            transform: `scaleX(${ratio})`,
            backgroundColor: visuals.colorVar,
          }}
        />
      </div>

      {/* Inline value editor + quick controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1">
          <label htmlFor={`${id}-current`} className="sr-only">
            {label} atual
          </label>
          {readOnly ? (
            <span
              className="px-1 font-mono text-xl font-bold tabular-nums"
              style={{ color: 'var(--theme-text)' }}
            >
              {current}
            </span>
          ) : (
            <input
              id={`${id}-current`}
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              min={0}
              max={safeMax}
              value={currentDraft}
              onFocus={(e) => {
                setEditing('current');
                e.target.select();
              }}
              onChange={(e) => setCurrentDraft(e.target.value)}
              onBlur={commitCurrent}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                if (e.key === 'Escape') {
                  setCurrentDraft(String(current));
                  setEditing(null);
                  (e.target as HTMLInputElement).blur();
                }
              }}
              className="theme-input w-[3.6ch] px-1.5 py-0.5 text-center font-mono text-xl font-bold tabular-nums border-transparent"
            />
          )}
          <span
            className="font-mono"
            style={{ color: 'var(--theme-text-subtle)' }}
            aria-hidden="true"
          >
            /
          </span>
          <label htmlFor={`${id}-max`} className="sr-only">
            {label} máximo
          </label>
          {readOnly ? (
            <span
              className="px-1 font-mono text-sm font-semibold tabular-nums"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {max}
            </span>
          ) : (
            <>
              <input
                id={`${id}-max`}
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={1}
                max={999}
                value={maxDraft}
                onFocus={(e) => {
                  setEditing('max');
                  e.target.select();
                }}
                onChange={(e) => setMaxDraft(e.target.value)}
                onBlur={commitMax}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') {
                    setMaxDraft(String(max));
                    setEditing(null);
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                className="theme-input w-[3.6ch] px-1.5 py-0.5 text-center font-mono text-sm font-semibold tabular-nums"
              />
              <Pencil
                className="ml-0.5 h-3 w-3"
                style={{ color: 'var(--theme-text-subtle)' }}
                aria-hidden="true"
              />
            </>
          )}
        </div>

        {!readOnly && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdjust(-1)}
              disabled={current <= 0}
              aria-label={`Diminuir ${label} em 1`}
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center transition-transform active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onAdjust(1)}
              disabled={current >= safeMax}
              aria-label={`Aumentar ${label} em 1`}
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center transition-transform active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onChangeCurrent(safeMax)}
              disabled={current >= safeMax}
              aria-label={`Restaurar ${label} ao máximo`}
              title="Restaurar ao máximo"
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center transition-transform active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface SurvivalPanelProps {
  hunger: { current: number; max: number };
  thirst: { current: number; max: number };
  showHunger?: boolean;
  showThirst?: boolean;
  readOnly?: boolean;
  onChangeCurrent: (key: 'hunger' | 'thirst', next: number) => void;
  onChangeMax: (key: 'hunger' | 'thirst', next: number) => void;
  onAdjust: (key: 'hunger' | 'thirst', delta: number) => void;
}

export function SurvivalPanel({
  hunger,
  thirst,
  showHunger = true,
  showThirst = true,
  readOnly = false,
  onChangeCurrent,
  onChangeMax,
  onAdjust,
}: SurvivalPanelProps) {
  if (!showHunger && !showThirst) return null;

  const bothVisible = showHunger && showThirst;

  return (
    <section
      aria-label="Marcadores de sobrevivência"
      className="theme-card h-full p-5 sm:p-6"
    >
      <div
        className={`grid grid-cols-1 gap-6 ${bothVisible ? 'sm:grid-cols-2' : ''}`}
      >
        {showHunger && (
          <div className={bothVisible ? 'sm:pr-2' : ''}>
            <SurvivalTrack
              id="hunger"
              label="Fome"
              current={hunger.current}
              max={hunger.max}
              readOnly={readOnly}
              onChangeCurrent={(val) => onChangeCurrent('hunger', val)}
              onChangeMax={(val) => onChangeMax('hunger', val)}
              onAdjust={(delta) => onAdjust('hunger', delta)}
            />
          </div>
        )}

        {showThirst && (
          <div
            className={
              bothVisible
                ? 'border-t pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6'
                : ''
            }
            style={
              bothVisible ? { borderColor: 'var(--theme-divider)' } : undefined
            }
          >
            <SurvivalTrack
              id="thirst"
              label="Sede"
              current={thirst.current}
              max={thirst.max}
              readOnly={readOnly}
              onChangeCurrent={(val) => onChangeCurrent('thirst', val)}
              onChangeMax={(val) => onChangeMax('thirst', val)}
              onAdjust={(delta) => onAdjust('thirst', delta)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
