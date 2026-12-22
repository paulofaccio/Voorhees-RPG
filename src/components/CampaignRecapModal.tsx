import { FormEvent, useEffect, useState } from 'react';
import { BookOpen, Check, Pencil, X } from 'lucide-react';
import {
  RpgUniverse,
  RpgWorldStateDoc,
  saveRpgWorldStatePartial,
} from '../services/partyService';

interface CampaignRecapModalProps {
  open: boolean;
  universe: RpgUniverse;
  worldState: RpgWorldStateDoc;
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export function CampaignRecapModal({
  open,
  universe,
  worldState,
  isGlobalAdmin,
  onClose,
  onNotify,
}: CampaignRecapModalProps) {
  const [editing, setEditing] = useState(false);
  const [episodeDraft, setEpisodeDraft] = useState(worldState.recapEpisode);
  const [titleDraft, setTitleDraft] = useState(worldState.recapTitle);
  const [textDraft, setTextDraft] = useState(worldState.recapText);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEpisodeDraft(worldState.recapEpisode);
    setTitleDraft(worldState.recapTitle);
    setTextDraft(worldState.recapText);
  }, [worldState.recapEpisode, worldState.recapTitle, worldState.recapText, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isScream = universe === 'scream';
  const accent = isScream ? '#ef4444' : '#f59e0b';
  const hasRecap = Boolean(worldState.recapTitle.trim() || worldState.recapText.trim());

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || saving) return;
    setSaving(true);
    try {
      await saveRpgWorldStatePartial(universe, {
        recapEpisode: episodeDraft,
        recapTitle: titleDraft,
        recapText: textDraft,
        recapUpdatedAtMs: Date.now(),
      });
      setEditing(false);
      onNotify?.('Resumo "No Episódio Anterior" salvo para todos!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar resumo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="No Episódio Anterior"
    >
      <div
        className="relative flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface-elevated)',
          borderColor: 'var(--theme-border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: `${accent}22`,
                borderColor: accent,
                color: accent,
              }}
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-lg font-extrabold truncate">
                No Episódio Anterior...
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Resumo oficial da sessão anterior
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGlobalAdmin && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="touch-btn theme-btn-primary flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold"
              >
                <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Editar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar resumo da sessão"
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {isGlobalAdmin && editing ? (
            <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  maxLength={32}
                  value={episodeDraft}
                  onChange={(e) => setEpisodeDraft(e.target.value)}
                  placeholder="Ex: Sessão 04"
                  className="theme-input h-10 px-3 text-xs sm:text-sm"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="Título do episódio..."
                  className="theme-input h-10 sm:col-span-2 px-3 text-xs sm:text-sm"
                />
              </div>

              <textarea
                rows={6}
                maxLength={1200}
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder="Recapitule os acontecimentos importantes, decisões e ganchos para hoje..."
                className="theme-input w-full px-3 py-2.5 text-xs sm:text-sm leading-relaxed"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditing(false)}
                  className="touch-btn theme-btn-ghost min-h-[42px] px-4 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="touch-btn theme-btn-primary flex min-h-[42px] items-center gap-1.5 px-4 text-xs font-extrabold disabled:opacity-50"
                >
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{saving ? 'Salvando...' : 'Salvar Resumo'}</span>
                </button>
              </div>
            </form>
          ) : hasRecap ? (
            <div className="space-y-3">
              {worldState.recapEpisode && (
                <span
                  className="inline-block text-[11px] font-extrabold uppercase tracking-widest"
                  style={{ color: accent }}
                >
                  {worldState.recapEpisode}
                </span>
              )}
              {worldState.recapTitle && (
                <h3 className="theme-heading text-xl font-extrabold">
                  {worldState.recapTitle}
                </h3>
              )}
              {worldState.recapText && (
                <p
                  className="text-sm leading-relaxed whitespace-pre-wrap break-words"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  {worldState.recapText}
                </p>
              )}
            </div>
          ) : (
            <div className="theme-card-inset p-8 text-center space-y-2">
              <p className="text-sm font-bold">Nenhum resumo publicado ainda</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? 'Clique em "Editar" acima para escrever o resumo do episódio anterior.'
                  : 'O Mestre publicará aqui o resumo dos últimos acontecimentos da campanha.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
