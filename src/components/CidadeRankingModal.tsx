import { useEffect, useState } from 'react';
import { Award, Medal, RotateCcw, Trophy, User, X } from 'lucide-react';
import { CidadeRankingEntryDoc } from '../types/cidadeDorme';
import {
  resetCidadeRankingAdmin,
  subscribeToCidadeRanking,
} from '../services/cidadeDormeService';

interface CidadeRankingModalProps {
  open: boolean;
  currentUserId: string | null;
  isGlobalAdmin: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

function getSafeAvatarSrc(url?: string): string {
  if (!url) return '';
  if (
    url.startsWith('/src/assets/images/') ||
    url.startsWith('data:image/')
  ) {
    return url;
  }
  return '';
}

export function CidadeRankingModal({
  open,
  currentUserId,
  isGlobalAdmin,
  onClose,
  onToast,
}: CidadeRankingModalProps) {
  const [entries, setEntries] = useState<CidadeRankingEntryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeToCidadeRanking(
      (list) => {
        setEntries(list);
        setLoading(false);
      },
      () => {
        setErrorMsg(
          currentUserId
            ? 'Não foi possível carregar o ranking agora.'
            : 'Entre na sua conta para visualizar o ranking completo.',
        );
        setLoading(false);
      },
    );
    return () => unsub();
  }, [open, currentUserId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleResetRanking = async () => {
    if (!isGlobalAdmin || resetting) return;
    setResetting(true);
    try {
      const removed = await resetCidadeRankingAdmin();
      setConfirmReset(false);
      onToast(
        removed > 0
          ? 'Ranking do Cidade Dorme zerado com sucesso!'
          : 'O ranking já estava vazio.',
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Não foi possível zerar o ranking.',
      );
    } finally {
      setResetting(false);
    }
  };

  const podium = entries.slice(0, 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cidade-ranking-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="theme-card flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden border border-indigo-400/35 shadow-2xl">
        {/* Header */}
        <header
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="cidade-ranking-title"
                className="theme-heading text-lg sm:text-xl font-extrabold truncate"
              >
                Ranking do Cidade Dorme
              </h2>
              <p
                className="mt-0.5 text-xs leading-relaxed"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                +1 vitória para sobreviventes da equipe vencedora (ou Bobo da Corte vencedor).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ranking"
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {loading ? (
            <div className="theme-card-inset p-6 text-center">
              <p className="text-sm font-semibold">Carregando ranking...</p>
            </div>
          ) : errorMsg ? (
            <div className="theme-card-inset p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-amber-200">{errorMsg}</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="theme-card-inset p-8 text-center space-y-2">
              <Trophy
                className="mx-auto h-9 w-9 text-indigo-300/60"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-white">
                Nenhuma partida finalizada ainda
              </p>
              <p
                className="mx-auto max-w-sm text-xs leading-relaxed"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                A contagem começa assim que uma nova partida terminar com um vencedor declarado.
              </p>
            </div>
          ) : (
            <>
              {/* Podium Top 3 */}
              {podium.length > 0 && (
                <section
                  aria-label="Top 3 do ranking"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                >
                  {podium.map((entry, idx) => {
                    const place = idx + 1;
                    const avatar = getSafeAvatarSrc(entry.avatarPhotoUrl);
                    const tone =
                      place === 1
                        ? {
                            border: 'rgba(250, 204, 21, 0.55)',
                            bg: 'rgba(250, 204, 21, 0.12)',
                            label: '1º Lugar',
                            text: '#fde047',
                          }
                        : place === 2
                          ? {
                              border: 'rgba(203, 213, 225, 0.45)',
                              bg: 'rgba(148, 163, 184, 0.12)',
                              label: '2º Lugar',
                              text: '#e2e8f0',
                            }
                          : {
                              border: 'rgba(251, 146, 60, 0.45)',
                              bg: 'rgba(234, 88, 12, 0.12)',
                              label: '3º Lugar',
                              text: '#fdba74',
                            };
                    return (
                      <div
                        key={entry.uid}
                        className="rounded-xl border p-3.5 flex items-center gap-3"
                        style={{
                          borderColor: tone.border,
                          backgroundColor: tone.bg,
                        }}
                      >
                        <div className="relative shrink-0">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={entry.displayName}
                              className="h-11 w-11 rounded-xl object-cover border border-white/20"
                            />
                          ) : (
                            <div
                              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/35 text-white font-bold text-sm"
                              style={{
                                borderColor: entry.accentColor || undefined,
                              }}
                            >
                              {entry.displayName.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <span
                            className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-md border border-black/60 bg-black/85 text-[10px] font-black"
                            style={{ color: tone.text }}
                          >
                            {place}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                            style={{ color: tone.text }}
                          >
                            {place === 1 ? (
                              <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                            ) : (
                              <Medal className="h-3 w-3 shrink-0" aria-hidden="true" />
                            )}
                            {tone.label}
                          </p>
                          <p className="truncate text-sm font-bold text-white">
                            {entry.displayName}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-white/90">
                            {entry.wins}{' '}
                            {entry.wins === 1 ? 'vitória' : 'vitórias'}{' '}
                            <span className="opacity-65 font-normal">
                              · {entry.gamesPlayed}{' '}
                              {entry.gamesPlayed === 1 ? 'partida' : 'partidas'}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              {/* Full List of All Participants */}
              <section aria-label="Classificação completa" className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider px-1" style={{ color: 'var(--theme-text-muted)' }}>
                  <span>Participantes ({entries.length})</span>
                  <span>Vitórias / Partidas</span>
                </div>

                <div className="space-y-1.5">
                  {entries.map((entry, idx) => {
                    const isSelf = Boolean(currentUserId && entry.uid === currentUserId);
                    const avatar = getSafeAvatarSrc(entry.avatarPhotoUrl);
                    return (
                      <div
                        key={entry.uid}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                          isSelf
                            ? 'border-indigo-400/60 bg-indigo-500/15'
                            : 'theme-card-inset'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 text-center font-mono text-xs font-extrabold tabular-nums text-white/75 shrink-0">
                            #{idx + 1}
                          </span>
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={entry.displayName}
                              className="h-9 w-9 shrink-0 rounded-lg object-cover border border-white/15"
                            />
                          ) : (
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-xs font-bold text-white/80"
                              style={{
                                borderColor: entry.accentColor || undefined,
                              }}
                            >
                              {entry.displayName ? (
                                entry.displayName.slice(0, 1).toUpperCase()
                              ) : (
                                <User className="h-4 w-4" aria-hidden="true" />
                              )}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white">
                              {entry.displayName}
                              {isSelf && (
                                <span className="ml-1.5 text-[11px] font-semibold text-indigo-300">
                                  (Você)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 text-right">
                          <div className="font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-300">
                              <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              {entry.wins}
                            </span>
                            <span
                              className="ml-2 text-xs font-medium"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              / {entry.gamesPlayed}{' '}
                              {entry.gamesPlayed === 1 ? 'jogo' : 'jogos'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <footer
          className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          {isGlobalAdmin ? (
            !confirmReset ? (
              <button
                type="button"
                disabled={entries.length === 0 || resetting}
                onClick={() => setConfirmReset(true)}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3.5 text-xs font-bold disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  borderColor: 'var(--danger-border)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Zerar Ranking
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => void handleResetRanking()}
                  className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] bg-red-600 px-3.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {resetting ? 'Zerando...' : 'Confirmar: Zerar Tudo'}
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setConfirmReset(false)}
                  className="touch-btn theme-btn-ghost h-10 px-3 text-xs font-semibold"
                >
                  Cancelar
                </button>
              </div>
            )
          ) : (
            <span
              className="text-[11px]"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Apenas o Mestre pode zerar o ranking.
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="touch-btn theme-btn-primary h-10 px-5 text-xs font-bold"
          >
            Fechar
          </button>
        </footer>
      </div>
    </div>
  );
}
