import {
  AlarmClock,
  ArrowLeft,
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  Compass,
  Share2,
  Users,
  Volume2,
  Wrench,
  Zap,
} from 'lucide-react';
import { MAX_LOBBY_PLAYERS } from '../types/character';

export type GmLobbySectionKey = 'characters' | 'checks' | 'tools' | 'universe' | 'players';

interface GmLobbyStickyBarProps {
  expandedSections: Record<GmLobbySectionKey, boolean>;
  charactersCount: number;
  viewersCount: number;
  universeLabel: string;
  showCraftShortcut?: boolean;
  craftOpen?: boolean;
  timerRunning?: boolean;
  timerSeconds?: number;
  onJumpSection: (section: GmLobbySectionKey) => void;
  onJumpCraft?: () => void;
  onExpandAll: () => void;
  onCollapseExtras: () => void;
  onOpenSoundboard?: () => void;
  onInvitePlayers?: () => void;
  onExitToEditor: () => void;
}

export function GmLobbyStickyBar({
  expandedSections,
  charactersCount,
  viewersCount,
  universeLabel,
  showCraftShortcut = false,
  craftOpen = false,
  timerRunning = false,
  timerSeconds = 0,
  onJumpSection,
  onJumpCraft,
  onExpandAll,
  onCollapseExtras,
  onOpenSoundboard,
  onInvitePlayers,
  onExitToEditor,
}: GmLobbyStickyBarProps) {
  const anyExtraOpen =
    expandedSections.checks ||
    expandedSections.tools ||
    expandedSections.universe ||
    expandedSections.players ||
    (showCraftShortcut && craftOpen);

  const navItems: {
    id: GmLobbySectionKey;
    label: string;
    count?: string;
    icon: typeof Users;
  }[] = [
    {
      id: 'characters',
      label: 'Personagens',
      count: `${charactersCount}`,
      icon: Users,
    },
    {
      id: 'checks',
      label: 'Testes & Timer',
      icon: Zap,
    },
    {
      id: 'tools',
      label: 'Campanha',
      icon: Compass,
    },
    {
      id: 'universe',
      label: universeLabel,
      icon: BookOpen,
    },
    {
      id: 'players',
      label: 'Jogadores',
      count: `${viewersCount}/${MAX_LOBBY_PLAYERS}`,
      icon: Users,
    },
  ];

  return (
    <nav
      aria-label="Barra fixa de ações do Mestre"
      className="sticky top-2 z-30 rounded-[var(--theme-radius)] border border-amber-400/40 px-3 py-2.5 shadow-xl backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--theme-surface-elevated) 92%, rgba(8, 10, 16, 0.95))',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
            Mestre
          </span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isOpen = expandedSections[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpSection(item.id)}
                className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  isOpen
                    ? 'border-amber-400/65 bg-amber-500/20 text-amber-100'
                    : 'border-white/12 bg-black/30 hover:bg-white/10'
                }`}
                style={!isOpen ? { color: 'var(--theme-text-muted)' } : undefined}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.count && (
                  <span className="rounded bg-white/10 px-1 py-0.5 font-mono text-[10px] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
          {showCraftShortcut && onJumpCraft && (
            <button
              type="button"
              onClick={onJumpCraft}
              className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                craftOpen
                  ? 'border-amber-400/65 bg-amber-500/20 text-amber-100'
                  : 'border-white/12 bg-black/30 hover:bg-white/10'
              }`}
              style={!craftOpen ? { color: 'var(--theme-text-muted)' } : undefined}
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Craft &amp; Costura</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {timerRunning && (
            <button
              type="button"
              onClick={() => onJumpSection('checks')}
              className="inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-amber-400/60 bg-amber-500/20 px-2 py-1.5 font-mono text-[11px] font-extrabold text-amber-200 tabular-nums whitespace-nowrap"
            >
              <AlarmClock className="h-3.5 w-3.5" aria-hidden="true" />
              {timerSeconds}s
            </button>
          )}

          <button
            type="button"
            onClick={anyExtraOpen ? onCollapseExtras : onExpandAll}
            title={anyExtraOpen ? 'Recolher blocos extras' : 'Abrir todos os blocos'}
            className="touch-btn inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10 whitespace-nowrap"
          >
            {anyExtraOpen ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Enxugar</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Abrir tudo</span>
              </>
            )}
          </button>

          {onOpenSoundboard && (
            <button
              type="button"
              onClick={onOpenSoundboard}
              className="touch-btn inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10 whitespace-nowrap"
            >
              <Volume2 className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              <span>Sons</span>
            </button>
          )}

          {onInvitePlayers && (
            <button
              type="button"
              onClick={onInvitePlayers}
              className="touch-btn inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-amber-400/60 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-500/30 whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Convidar</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExitToEditor}
            className="touch-btn inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/30 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ficha</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
