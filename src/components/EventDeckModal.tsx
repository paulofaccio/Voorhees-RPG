import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CloudLightning,
  Gift,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Swords,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILTIN_EVENT_CARDS,
  EVENT_CARD_CATEGORY_META,
  EventCardCategory,
} from '../data/campaignSystemsCatalog';
import {
  LivePartyDoc,
  RpgEventCardDoc,
  RpgUniverse,
  deleteRpgEventCard,
  triggerPartyEventCard,
  upsertRpgEventCard,
} from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

interface EventDeckModalProps {
  open: boolean;
  universe: RpgUniverse;
  customCards: RpgEventCardDoc[];
  partyId: string | null;
  party: LivePartyDoc | null;
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
  onCardDrawn?: (card: {
    title: string;
    category: EventCardCategory;
    description: string;
    color: string;
  }) => void;
}

const CATEGORY_ICON: Record<EventCardCategory, typeof Sparkles> = {
  weather: CloudLightning,
  combat: Swords,
  mystery: Search,
  reward: Gift,
  twist: Zap,
};

export function EventDeckModal({
  open,
  universe,
  customCards,
  partyId,
  party,
  isGlobalAdmin,
  onClose,
  onNotify,
  onCardDrawn,
}: EventDeckModalProps) {
  const [filter, setFilter] = useState<'all' | EventCardCategory>('all');
  const [creating, setCreating] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [categoryDraft, setCategoryDraft] = useState<EventCardCategory>('twist');
  const [descDraft, setDescDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const deck = useMemo(() => {
    const builtIn = BUILTIN_EVENT_CARDS.filter(
      (c) => c.universeId === universe || c.universeId === 'all',
    ).map((c) => ({ ...c, isCustom: false as const }));
    const custom = customCards.map((c) => ({ ...c, isCustom: true as const }));
    const combined = [...custom, ...builtIn];
    if (filter === 'all') return combined;
    return combined.filter((c) => c.category === filter);
  }, [universe, customCards, filter]);

  if (!open) return null;

  const isScream = universe === 'scream';
  const accent = isScream ? '#ef4444' : '#f59e0b';

  const drawSpecificCard = async (card: {
    title: string;
    category: EventCardCategory;
    description: string;
    color: string;
  }) => {
    if (!isGlobalAdmin) return;
    if (!partyId) {
      onNotify?.('Abra ou publique uma mesa ao vivo para revelar a carta para todos os jogadores.');
      return;
    }
    if (drawing) return;
    setDrawing(true);
    try {
      await triggerPartyEventCard(partyId, card, party?.liveEventCardSeq ?? 0);
      soundEngine.playCue('levelup');
      onCardDrawn?.(card);
      onNotify?.(`Carta "${card.title}" revelada para toda a mesa!`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao sortear carta.');
    } finally {
      setDrawing(false);
    }
  };

  const handleDrawRandom = async () => {
    if (deck.length === 0) return;
    const picked = deck[Math.floor(Math.random() * deck.length)];
    await drawSpecificCard({
      title: picked.title,
      category: picked.category,
      description: picked.description,
      color: picked.color,
    });
  };

  const handleCreateCustom = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || saving) return;
    setSaving(true);
    try {
      const catColor = EVENT_CARD_CATEGORY_META[categoryDraft].color;
      await upsertRpgEventCard(universe, {
        title: titleDraft,
        category: categoryDraft,
        description: descDraft,
        color: catColor,
      });
      setTitleDraft('');
      setDescDraft('');
      setCreating(false);
      soundEngine.playCue('notification');
      onNotify?.('Carta personalizada adicionada ao baralho!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar carta.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async (cardId: string) => {
    if (!isGlobalAdmin || deletingId) return;
    setDeletingId(cardId);
    try {
      await deleteRpgEventCard(universe, cardId);
      onNotify?.('Carta removida.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao excluir carta.');
    } finally {
      setDeletingId(null);
    }
  };

  const activeLiveTitle = party?.liveEventCardTitle || '';
  const activeLiveSeq = party?.liveEventCardSeq ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#101219]/98 border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: `${accent}18`,
                borderColor: `${accent}50`,
                color: accent,
              }}
            >
              <Sparkles size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Baralho de Eventos ao Vivo
              </h2>
              <p className="text-xs text-zinc-400">
                {deck.length} cartas disponíveis · Revelação simultânea em 3D na mesa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isGlobalAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setCreating((v) => !v)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <Plus size={14} />
                  Criar Carta
                </button>
                <button
                  type="button"
                  disabled={drawing || deck.length === 0}
                  onClick={handleDrawRandom}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold text-black cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  style={{ backgroundColor: accent }}
                >
                  <Shuffle size={15} />
                  {drawing ? 'Sorteando...' : 'Sortear Aleatória'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 flex flex-wrap gap-2 bg-black/25">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
              filter === 'all'
                ? 'text-black border-transparent'
                : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
            }`}
            style={filter === 'all' ? { backgroundColor: accent } : undefined}
          >
            Todas
          </button>
          {(Object.keys(EVENT_CARD_CATEGORY_META) as EventCardCategory[]).map((cat) => {
            const meta = EVENT_CARD_CATEGORY_META[cat];
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-black border-transparent'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                }`}
                style={active ? { backgroundColor: meta.color } : undefined}
              >
                {meta.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeLiveSeq > 0 && activeLiveTitle && (
            <div
              className="rounded-2xl border p-4 bg-gradient-to-br from-white/[0.06] to-black/50"
              style={{ borderColor: `${party?.liveEventCardColor || accent}60` }}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: party?.liveEventCardColor || accent }}>
                Última Carta Revelada na Sessão (#{activeLiveSeq})
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">{activeLiveTitle}</h3>
              {party?.liveEventCardDesc && (
                <p className="text-xs sm:text-sm text-zinc-300 mt-1">{party.liveEventCardDesc}</p>
              )}
            </div>
          )}

          {creating && isGlobalAdmin && (
            <form
              onSubmit={handleCreateCustom}
              className="rounded-2xl border border-white/15 bg-black/45 p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-white">Nova Carta Personalizada</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  maxLength={80}
                  placeholder="Título da carta..."
                  className="rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none"
                  required
                />
                <select
                  value={categoryDraft}
                  onChange={(e) => setCategoryDraft(e.target.value as EventCardCategory)}
                  className="rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none"
                >
                  {(Object.keys(EVENT_CARD_CATEGORY_META) as EventCardCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {EVENT_CARD_CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                rows={2}
                maxLength={320}
                placeholder="Efeito narrativo ou consequência na cena..."
                className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="min-h-[38px] px-3 rounded-xl bg-white/5 text-xs text-zinc-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[38px] px-4 rounded-xl text-xs font-bold text-black cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  {saving ? 'Salvando...' : 'Salvar Carta'}
                </button>
              </div>
            </form>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            {deck.map((card) => {
              const meta = EVENT_CARD_CATEGORY_META[card.category] || EVENT_CARD_CATEGORY_META.twist;
              const Icon = CATEGORY_ICON[card.category] || Sparkles;
              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold"
                        style={{ color: card.color || meta.color }}
                      >
                        <Icon size={13} />
                        {meta.label} {card.isCustom ? '· Personalizada' : '· Oficial'}
                      </span>
                      {card.isCustom && isGlobalAdmin && (
                        <button
                          type="button"
                          disabled={deletingId === card.id}
                          onClick={() => handleDeleteCustom(card.id)}
                          aria-label="Excluir carta"
                          className="p-1.5 rounded-lg text-red-300/80 hover:bg-red-500/15 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white">{card.title}</h4>
                    <p className="text-xs text-zinc-300 leading-relaxed">{card.description}</p>
                  </div>

                  {isGlobalAdmin && (
                    <button
                      type="button"
                      disabled={drawing || !partyId}
                      onClick={() =>
                        drawSpecificCard({
                          title: card.title,
                          category: card.category,
                          description: card.description,
                          color: card.color || meta.color,
                        })
                      }
                      className="min-h-[38px] w-full rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition cursor-pointer disabled:opacity-45"
                    >
                      {partyId ? 'Revelar Esta Carta ao Vivo' : 'Abra uma Mesa para Revelar'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
