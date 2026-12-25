import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Clock,
  Compass,
  Dices,
  Handshake,
  Heart,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { TimelineCategory } from '../data/campaignSystemsCatalog';
import { PartyTimelineEntryDoc, clearPartyTimeline } from '../services/partyService';

interface PartyTimelineModalProps {
  open: boolean;
  partyId: string | null;
  partyName: string;
  entries: PartyTimelineEntryDoc[];
  isGlobalAdmin: boolean;
  accentColor?: string;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const CATEGORY_META: Record<
  TimelineCategory,
  { label: string; color: string; icon: typeof Clock }
> = {
  dice: { label: 'Dados', color: '#fbbf24', icon: Dices },
  quest: { label: 'Missões', color: '#4ade80', icon: Compass },
  event: { label: 'Eventos', color: '#c084fc', icon: Sparkles },
  trade: { label: 'Trocas & Baú', color: '#38bdf8', icon: Handshake },
  status: { label: 'Combate & Status', color: '#f87171', icon: Activity },
  social: { label: 'Social & NPCs', color: '#f472b6', icon: Heart },
};

function formatTimelineTime(ts?: { toDate?: () => Date }): string {
  try {
    const d = ts?.toDate?.();
    if (!d) return 'Agora';
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Agora';
  }
}

export function PartyTimelineModal({
  open,
  partyId,
  partyName,
  entries,
  isGlobalAdmin,
  accentColor = '#f59e0b',
  onClose,
  onNotify,
}: PartyTimelineModalProps) {
  const [filter, setFilter] = useState<'all' | TimelineCategory>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirmClear(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    if (filter === 'all') return entries;
    return entries.filter((e) => e.category === filter);
  }, [entries, filter]);

  if (!open) return null;

  const handleClear = async () => {
    if (!partyId || !isGlobalAdmin || clearing) return;
    setClearing(true);
    try {
      await clearPartyTimeline(partyId);
      setConfirmClear(false);
      onNotify?.('Linha do tempo da sessão limpa.');
    } catch {
      onNotify?.('Não foi possível limpar a linha do tempo.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#101219]/98 border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: `${accentColor}18`,
                borderColor: `${accentColor}50`,
                color: accentColor,
              }}
            >
              <Clock size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Linha do Tempo da Sessão
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                {partyName || 'Mesa ativa'} · Registro automático de marcos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isGlobalAdmin && partyId && entries.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={clearing}
                    onClick={handleClear}
                    className="min-h-[38px] px-3 rounded-xl bg-red-500 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    {clearing ? 'Limpando...' : 'Confirmar Limpeza'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[38px] px-2.5 rounded-xl bg-white/10 text-xs text-zinc-300 cursor-pointer"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 text-xs text-zinc-300 hover:text-red-200 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 size={14} />
                  Limpar
                </button>
              )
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

        {/* Category Filter */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 flex flex-wrap gap-2 bg-black/25">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
              filter === 'all'
                ? 'text-black border-transparent'
                : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
            }`}
            style={filter === 'all' ? { backgroundColor: accentColor } : undefined}
          >
            Todos ({entries.length})
          </button>
          {(Object.keys(CATEGORY_META) as TimelineCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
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

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!partyId ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/25 px-5 py-12 text-center">
              <Clock size={28} className="mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-300">
                Nenhuma mesa ativa conectada.
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Assim que uma sessão estiver aberta ou publicada, os marcos da mesa aparecerão aqui.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/25 px-5 py-12 text-center">
              <Clock size={28} className="mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-300">
                Ainda não há eventos registrados nesta linha do tempo.
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Críticos nos dados, missões concluídas, cartas sorteadas e trocas entram aqui automaticamente.
              </p>
            </div>
          ) : (
            <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-white/12">
              {filtered.map((item) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.event;
                const Icon = meta.icon;
                const color = item.accentColor || meta.color;
                return (
                  <div key={item.id} className="relative">
                    <div
                      className="absolute -left-6 top-3 w-5 h-5 rounded-full flex items-center justify-center border bg-[#101219]"
                      style={{ borderColor: `${color}80`, color }}
                    >
                      <Icon size={11} />
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold" style={{ color }}>
                          {meta.label} · {item.actorName}
                        </span>
                        <span className="text-zinc-500">{formatTimelineTime(item.createdAt)}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-0.5">{item.title}</h4>
                      {item.detail && (
                        <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{item.detail}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
