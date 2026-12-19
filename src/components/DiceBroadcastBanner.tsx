import { Dices, X } from 'lucide-react';
import { DiceRollResultDoc } from '../services/partyService';

interface DiceBroadcastBannerProps {
  results: DiceRollResultDoc[];
  currentUserId?: string | null;
  onDismiss: () => void;
}

export function DiceBroadcastBanner({
  results,
  currentUserId,
  onDismiss,
}: DiceBroadcastBannerProps) {
  if (results.length === 0) return null;

  const latest = results[0];
  const isCrit = latest.flag === 'crit';
  const isFail = latest.flag === 'fail';

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-sheet-up fixed top-4 left-1/2 z-[84] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 pointer-events-auto"
    >
      <div
        className="rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md"
        style={{
          backgroundColor: isCrit
            ? 'rgba(6, 40, 26, 0.95)'
            : isFail
              ? 'rgba(56, 10, 14, 0.95)'
              : 'rgba(15, 23, 42, 0.95)',
          borderColor: isCrit
            ? 'rgba(52, 211, 153, 0.72)'
            : isFail
              ? 'rgba(248, 113, 113, 0.72)'
              : 'rgba(251, 191, 36, 0.6)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Dices className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Rolagem de Dado · Mesa</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar aviso de rolagem"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-1.5 max-h-48 overflow-y-auto">
          {results.slice(0, 4).map((res) => {
            const isSelf = Boolean(currentUserId && res.playerUid === currentUserId);
            const crit = res.flag === 'crit';
            const fail = res.flag === 'fail';
            return (
              <li
                key={res.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                  crit
                    ? 'border-emerald-400/45 bg-emerald-500/15'
                    : fail
                      ? 'border-red-400/45 bg-red-500/15'
                      : 'border-amber-400/30 bg-white/5'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate">
                    {res.playerName}
                    {res.isGm && (
                      <span className="ml-1.5 text-[11px] font-semibold text-amber-300">
                        (Mestre)
                      </span>
                    )}
                    {isSelf && !res.isGm && (
                      <span className="ml-1.5 text-[11px] font-semibold text-amber-300">
                        (Você)
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-300/90 truncate tabular-nums">
                    {res.expression}
                    {res.breakdown ? ` → ${res.breakdown}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {crit && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                      Crítico!
                    </span>
                  )}
                  {fail && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-300">
                      Falha!
                    </span>
                  )}
                  <span
                    className={`rounded-lg px-2.5 py-1 font-mono text-base font-extrabold tabular-nums ${
                      crit
                        ? 'bg-emerald-500 text-zinc-950'
                        : fail
                          ? 'bg-red-500 text-white'
                          : 'bg-amber-400 text-zinc-950'
                    }`}
                  >
                    {res.total}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
