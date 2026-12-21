import { CheckCircle2, X, XCircle, Zap } from 'lucide-react';
import {
  SKILL_CHECK_SPEED_META,
  SkillCheckFormat,
  SkillCheckResultDoc,
} from '../services/partyService';

interface SkillCheckBroadcastBannerProps {
  results: SkillCheckResultDoc[];
  currentUserId?: string | null;
  onDismiss: () => void;
}

const FORMAT_LABELS: Record<SkillCheckFormat, string> = {
  needle: 'Ponteiro',
  tap: 'Alvo Rápido',
  shrink: 'Círculo',
  mash: 'Encher Barra',
  pressure: 'Manter na Linha',
  tug: 'Cabo de Guerra',
  targets: 'Chuva de Alvos',
  precision: 'Duelo de Precisão',
  sequence: 'Sequência Relâmpago',
};

export function SkillCheckBroadcastBanner({
  results,
  currentUserId,
  onDismiss,
}: SkillCheckBroadcastBannerProps) {
  if (results.length === 0) return null;

  const latest = results[0];
  const allPassed = results.every((r) => r.passed);
  const allFailed = results.every((r) => !r.passed);

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-sheet-up fixed top-4 left-1/2 z-[85] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 pointer-events-auto"
    >
      <div
        className="rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md"
        style={{
          backgroundColor:
            results.length === 1
              ? latest.passed
                ? 'rgba(6, 40, 26, 0.94)'
                : 'rgba(56, 10, 14, 0.94)'
              : allPassed
                ? 'rgba(6, 40, 26, 0.94)'
                : allFailed
                  ? 'rgba(56, 10, 14, 0.94)'
                  : 'rgba(15, 23, 42, 0.95)',
          borderColor:
            results.length === 1
              ? latest.passed
                ? 'rgba(52, 211, 153, 0.7)'
                : 'rgba(248, 113, 113, 0.7)'
              : 'rgba(251, 191, 36, 0.55)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Resultado da Skill Check · Mesa</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar aviso de Skill Check"
            className="flex h-6 w-6 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-1.5 max-h-56 overflow-y-auto">
          {results.slice(0, 6).map((res) => {
            const isSelf = Boolean(currentUserId && res.playerUid === currentUserId);
            const speedLabel = res.speed
              ? SKILL_CHECK_SPEED_META[res.speed].shortLabel
              : null;
            return (
              <li
                key={res.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                  res.passed
                    ? 'border-emerald-400/40 bg-emerald-500/15'
                    : 'border-red-400/40 bg-red-500/15'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {res.passed ? (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-5 w-5 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {res.playerName}
                      {isSelf && (
                        <span className="ml-1.5 text-[11px] font-semibold text-amber-300">
                          (Você)
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-300/90 tabular-nums">
                      {FORMAT_LABELS[res.mode] ?? res.mode}
                      {speedLabel ? ` · ${speedLabel}` : ''} ·{' '}
                      {(res.reactionMs / 1000).toFixed(2)}s
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                    res.passed
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-red-500 text-white'
                  }`}
                >
                  {res.passed ? 'Acertou!' : 'Errou!'}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
