import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  RpgClueCategory,
  RpgClueDoc,
  RpgUniverse,
  deleteRpgClue,
  safeProfilePhotoUrl,
  upsertRpgClue,
} from '../services/partyService';
import { NpcPhotoCropModal } from './NpcPhotoCropModal';
import { soundEngine } from '../utils/soundEngine';

interface CampaignCluesModalProps {
  open: boolean;
  universe: RpgUniverse;
  clues: RpgClueDoc[];
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const CATEGORY_META: Record<
  RpgClueCategory,
  { label: string; color: string; icon: typeof Search }
> = {
  evidence: { label: 'Evidência', color: '#f59e0b', icon: Sparkles },
  note: { label: 'Bilhete / Diário', color: '#38bdf8', icon: FileText },
  suspect: { label: 'Suspeito', color: '#f87171', icon: UserCheck },
  location: { label: 'Local / Pista', color: '#4ade80', icon: MapPin },
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Formato inválido.'));
    };
    reader.readAsDataURL(file);
  });
}

export function CampaignCluesModal({
  open,
  universe,
  clues,
  isGlobalAdmin,
  onClose,
  onNotify,
}: CampaignCluesModalProps) {
  const [filterCategory, setFilterCategory] = useState<RpgClueCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingOpen, setEditingOpen] = useState(false);
  const [editingClue, setEditingClue] = useState<RpgClueDoc | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [categoryDraft, setCategoryDraft] = useState<RpgClueCategory>('evidence');
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [imageDraft, setImageDraft] = useState('');
  const [revealedDraft, setRevealedDraft] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !cropSrc) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, cropSrc, onClose]);

  const filteredClues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clues.filter((c) => {
      if (!isGlobalAdmin && !c.revealed) return false;
      if (filterCategory !== 'all' && c.category !== filterCategory) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [clues, isGlobalAdmin, filterCategory, searchQuery]);

  if (!open) return null;

  const isScream = universe === 'scream';
  const accent = isScream ? '#ef4444' : '#f59e0b';

  const startCreate = () => {
    setEditingClue(null);
    setTitleDraft('');
    setCategoryDraft('evidence');
    setDescriptionDraft('');
    setImageDraft('');
    setRevealedDraft(true);
    setEditingOpen(true);
  };

  const startEdit = (clue: RpgClueDoc) => {
    setEditingClue(clue);
    setTitleDraft(clue.title);
    setCategoryDraft(clue.category);
    setDescriptionDraft(clue.description);
    setImageDraft(safeProfilePhotoUrl(clue.imageUrl));
    setRevealedDraft(Boolean(clue.revealed));
    setEditingOpen(true);
  };

  const handleImageSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCropSrc(dataUrl);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao carregar imagem.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || saving) return;
    setSaving(true);
    try {
      await upsertRpgClue(universe, {
        id: editingClue?.id,
        title: titleDraft,
        category: categoryDraft,
        description: descriptionDraft,
        imageUrl: imageDraft,
        revealed: revealedDraft,
        existingCreatedByUid: editingClue?.createdByUid,
        existingCreatedAt: editingClue?.createdAt,
      });
      onNotify?.(editingClue ? 'Pista atualizada!' : 'Nova pista adicionada ao mural!');
      setEditingOpen(false);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Não foi possível salvar a pista.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleReveal = async (clue: RpgClueDoc) => {
    if (!isGlobalAdmin) return;
    try {
      await upsertRpgClue(universe, {
        id: clue.id,
        title: clue.title,
        category: clue.category,
        description: clue.description,
        imageUrl: clue.imageUrl,
        revealed: !clue.revealed,
        existingCreatedByUid: clue.createdByUid,
        existingCreatedAt: clue.createdAt,
      });
      onNotify?.(
        !clue.revealed
          ? `Pista "${clue.title}" revelada aos jogadores!`
          : `Pista "${clue.title}" ocultada dos jogadores.`,
      );
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao atualizar visibilidade.');
    }
  };

  const handleDelete = async (clue: RpgClueDoc) => {
    if (!isGlobalAdmin || deletingId) return;
    setDeletingId(clue.id);
    try {
      await deleteRpgClue(universe, clue.id);
      onNotify?.('Pista removida do mural.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao excluir pista.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Mural de Pistas e Mistérios"
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface-elevated)',
          borderColor: 'var(--theme-border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-4 py-4 sm:px-6"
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
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-lg sm:text-xl font-extrabold tracking-tight truncate">
                Mural de Pistas & Mistérios
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {isScream
                  ? 'Evidências e suspeitos de Woodsboro'
                  : 'Arquivos, bilhetes e suspeitas do internato'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGlobalAdmin && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  startCreate();
                }}
                className="touch-btn theme-btn-primary flex min-h-[44px] items-center gap-1.5 px-3.5 text-xs font-bold whitespace-nowrap"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Nova Pista</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mural de pistas"
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div
          className="space-y-3 border-b px-4 py-3 sm:px-6"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-divider)',
          }}
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--theme-text-subtle)' }}
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar pista, suspeito ou anotação..."
              className="theme-input h-10 w-full pl-9 pr-3 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className="touch-btn min-h-[34px] rounded-lg border px-2.5 text-xs font-bold"
              style={
                filterCategory === 'all'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      borderColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : {
                      backgroundColor: 'var(--theme-surface)',
                      borderColor: 'var(--theme-border)',
                      color: 'var(--theme-text-muted)',
                    }
              }
            >
              Todas ({clues.length})
            </button>

            {(Object.keys(CATEGORY_META) as RpgClueCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const active = filterCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className="touch-btn flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold"
                  style={
                    active
                      ? {
                          backgroundColor: `${meta.color}24`,
                          borderColor: meta.color,
                          color: 'var(--theme-text)',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface)',
                          borderColor: 'var(--theme-border)',
                          color: 'var(--theme-text-muted)',
                        }
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-5">
          {isGlobalAdmin && editingOpen && (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--theme-surface-inset)',
                borderColor: accent,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="theme-heading text-sm font-extrabold">
                  {editingClue ? 'Editar Pista' : 'Adicionar Nova Pista'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingOpen(false)}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="Título da pista (ex: Chave enferrujada)"
                  className="theme-input h-10 px-3 text-xs sm:text-sm"
                />
                <select
                  value={categoryDraft}
                  onChange={(e) => setCategoryDraft(e.target.value as RpgClueCategory)}
                  className="theme-input h-10 px-3 text-xs sm:text-sm"
                >
                  {(Object.keys(CATEGORY_META) as RpgClueCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                maxLength={800}
                value={descriptionDraft}
                onChange={(e) => setDescriptionDraft(e.target.value)}
                placeholder="Detalhes encontrados, local ou conexões..."
                className="theme-input w-full px-3 py-2 text-xs sm:text-sm"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="touch-btn theme-btn-ghost flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-bold">
                    <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{imageDraft ? 'Trocar foto' : 'Anexar foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleImageSelect(e)}
                      className="sr-only"
                    />
                  </label>
                  {imageDraft && (
                    <button
                      type="button"
                      onClick={() => setImageDraft('')}
                      className="text-xs font-semibold text-red-300 hover:underline"
                    >
                      Remover foto
                    </button>
                  )}

                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer pl-1">
                    <input
                      type="checkbox"
                      checked={revealedDraft}
                      onChange={(e) => setRevealedDraft(e.target.checked)}
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>Visível para os jogadores</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={saving || !titleDraft.trim()}
                  className="touch-btn theme-btn-primary min-h-[40px] px-4 text-xs font-extrabold disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : editingClue ? 'Atualizar Pista' : 'Publicar Pista'}
                </button>
              </div>
            </form>
          )}

          {filteredClues.length === 0 ? (
            <div className="theme-card-inset p-8 text-center space-y-1.5">
              <p className="text-sm font-bold">Nenhuma pista no mural</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? 'Clique em "Nova Pista" para registrar descobertas, bilhetes e suspeitos.'
                  : 'Quando o Mestre revelar descobertas durante o jogo, elas aparecerão aqui.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredClues.map((clue) => {
                const meta = CATEGORY_META[clue.category] ?? CATEGORY_META.evidence;
                const IconComp = meta.icon;
                const photo = safeProfilePhotoUrl(clue.imageUrl);
                return (
                  <article
                    key={clue.id}
                    className="rounded-xl border p-4 space-y-2.5 flex flex-col justify-between"
                    style={{
                      backgroundColor: clue.revealed
                        ? `color-mix(in srgb, ${meta.color} 6%, var(--theme-surface))`
                        : 'rgba(15, 15, 22, 0.72)',
                      borderColor: clue.revealed ? `${meta.color}55` : 'rgba(255,255,255,0.14)',
                      opacity: clue.revealed ? 1 : 0.75,
                    }}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              backgroundColor: `${meta.color}22`,
                              borderColor: `${meta.color}66`,
                              color: meta.color,
                            }}
                          >
                            <IconComp className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <span
                              className="block text-[10px] font-extrabold uppercase tracking-wider"
                              style={{ color: meta.color }}
                            >
                              {meta.label}
                              {!clue.revealed && ' · Oculta do grupo'}
                            </span>
                            <h3 className="theme-heading text-sm sm:text-base font-extrabold truncate">
                              {clue.title}
                            </h3>
                          </div>
                        </div>

                        {isGlobalAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleToggleReveal(clue)}
                              title={clue.revealed ? 'Ocultar dos jogadores' : 'Revelar aos jogadores'}
                              aria-label={clue.revealed ? 'Ocultar pista' : 'Revelar pista'}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 hover:bg-white/10"
                            >
                              {clue.revealed ? (
                                <Eye className="h-3.5 w-3.5 text-emerald-300" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-zinc-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(clue)}
                              aria-label={`Editar ${clue.title}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 hover:bg-white/10"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === clue.id}
                              onClick={() => void handleDelete(clue)}
                              aria-label={`Excluir ${clue.title}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {photo && (
                        <div className="overflow-hidden rounded-xl border border-white/15 bg-black/40 max-h-48">
                          <img
                            src={photo}
                            alt={clue.title}
                            className="h-44 w-full object-cover pointer-events-none select-none"
                            draggable={false}
                          />
                        </div>
                      )}

                      {clue.description && (
                        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words" style={{ color: 'var(--theme-text-secondary)' }}>
                          {clue.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {cropSrc && (
        <NpcPhotoCropModal
          open={Boolean(cropSrc)}
          npcName="Pista"
          title="Recortar foto da pista"
          imageDataUrl={cropSrc}
          accentColor={accent}
          aspectRatio={4 / 3}
          maxBytes={210000}
          onCancel={() => setCropSrc(null)}
          onConfirm={(cropped) => {
            setImageDraft(cropped);
            setCropSrc(null);
          }}
        />
      )}
    </div>
  );
}
