import { useEffect } from 'react';
import { CloudLightning, Gift, Search, Sparkles, Swords, X, Zap } from 'lucide-react';
import { EVENT_CARD_CATEGORY_META, EventCardCategory } from '../data/campaignSystemsCatalog';

export interface ActiveLiveEventCard {
  seq: number;
  title: string;
  category: EventCardCategory;
  description: string;
  color: string;
}

interface LiveEventCardOverlayProps {
  card: ActiveLiveEventCard | null;
  onDismiss: () => void;
}

const ICONS: Record<EventCardCategory, typeof Sparkles> = {
  weather: CloudLightning,
  combat: Swords,
  mystery: Search,
  reward: Gift,
  twist: Zap,
};

export function LiveEventCardOverlay({ card, onDismiss }: LiveEventCardOverlayProps) {
  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, onDismiss]);

  if (!card) return null;

  const meta = EVENT_CARD_CATEGORY_META[card.category] || EVENT_CARD_CATEGORY_META.twist;
  const accent = card.color || meta.color;
  const Icon = ICONS[card.category] || Sparkles;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label={`Evento aleatório: ${card.title}`}
    >
      <div
        className="animate-event-card-flip relative w-full max-w-sm rounded-3xl border-2 bg-[#11131c]/98 p-6 shadow-2xl text-center space-y-4"
        style={{
          borderColor: accent,
          boxShadow: `0 0 42px ${accent}40, 0 24px 60px rgba(0,0,0,0.8)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar carta"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 flex items-center justify-center cursor-pointer"
        >
          <X size={16} />
        </button>

        <div className="pt-1 flex flex-col items-center gap-2.5">
          <div
            className="w-14 h-14 rounded-2xl border flex items-center justify-center"
            style={{
              backgroundColor: `${accent}1f`,
              borderColor: `${accent}66`,
              color: accent,
            }}
          >
            <Icon size={28} />
          </div>
          <span
            className="text-[11px] font-bold uppercase tracking-widest"
            style={{ color: accent }}
          >
            Carta de Evento · {meta.label}
          </span>
        </div>

        <h3 className="text-xl font-extrabold text-white leading-tight">{card.title}</h3>

        {card.description && (
          <p className="text-sm text-zinc-200 leading-relaxed">{card.description}</p>
        )}

        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] w-full rounded-xl text-sm font-bold text-black transition cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          Continuar Sessão
        </button>
      </div>
    </div>
  );
}
