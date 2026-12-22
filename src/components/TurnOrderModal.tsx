import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDownUp,
  ChevronRight,
  Plus,
  RotateCcw,
  Shield,
  Skull,
  Swords,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  RpgTurnEntry,
  RpgTurnKind,
  RpgUniverse,
  RpgWorldStateDoc,
  saveRpgWorldStatePartial,
} from '../services/partyService';

interface TurnOrderModalProps {
  open: boolean;
  universe: RpgUniverse;
  worldState: RpgWorldStateDoc;
  partyCharacters?: Array<{ id: string; name: string }>;
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const KIND_META: Record<
  RpgTurnKind,
  { label: string; color: string; icon: typeof User }
> = {
  player: { label: 'Jogador', color: '#4ade80', icon: User },
  enemy: { label: 'Inimigo / Ameaça', color: '#f87171', icon: Skull },
  npc: { label: 'NPC / Aliado', color: '#38bdf8', icon: Shield },
};

export function TurnOrderModal({
  open,
  universe,
  worldState,
  partyCharacters = [],
  isGlobalAdmin,
  onClose,
  onNotify,
}: TurnOrderModalProps) {
  const [nameDraft, setNameDraft] = useState('');
  const [kindDraft, setKindDraft] = useState<RpgTurnKind>('player');
  const [initDraft, setInitDraft] = useState('10');
  const [noteDraft, setNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const entries = worldState.turnEntries;
  const activeIdx = entries.length > 0 ? Math.min(worldState.turnActiveIndex, entries.length - 1) : 0;

  const persistTurnState = async (
    nextEntries: RpgTurnEntry[],
    nextIndex: number,
    nextRound: number,
  ) => {
    if (!isGlobalAdmin || saving) return;
    setSaving(true);
    try {
      await saveRpgWorldStatePartial(universe, {
        turnEntries: nextEntries,
        turnActiveIndex: nextIndex,
        turnRound: Math.max(1, nextRound),
      });
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao atualizar turnos.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddEntry = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || entries.length >= 16) return;
    const cleanName = nameDraft.trim().slice(0, 60);
    if (!cleanName) return;
    const parsedInit = Number.parseInt(initDraft, 10);
    const nextEntry: RpgTurnEntry = {
      id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name: cleanName,
      kind: kindDraft,
      initiative: Number.isFinite(parsedInit) ? Math.max(-99, Math.min(999, parsedInit)) : 0,
      note: noteDraft.trim().slice(0, 80),
      defeated: false,
    };
    const nextList = [...entries, nextEntry].sort((a, b) => b.initiative - a.initiative);
    await persistTurnState(nextList, 0, worldState.turnRound);
    setNameDraft('');
    setNoteDraft('');
  };

  const handleImportParty = async () => {
    if (!isGlobalAdmin || partyCharacters.length === 0) return;
    const existingNames = new Set(entries.map((e) => e.name.trim().toLowerCase()));
    const additions: RpgTurnEntry[] = [];
    for (const c of partyCharacters) {
      const n = (c.name || '').trim().slice(0, 60);
      if (!n || existingNames.has(n.toLowerCase())) continue;
      if (entries.length + additions.length >= 16) break;
      additions.push({
        id: `p_${c.id.slice(0, 20)}`,
        name: n,
        kind: 'player',
        initiative: 10,
        note: '',
        defeated: false,
      });
      existingNames.add(n.toLowerCase());
    }
    if (additions.length === 0) {
      onNotify?.('Todos os personagens da mesa já estão na fila.');
      return;
    }
    const nextList = [...entries, ...additions].sort((a, b) => b.initiative - a.initiative);
    await persistTurnState(nextList, activeIdx, worldState.turnRound);
    onNotify?.(`${additions.length} participante(s) importado(s)!`);
  };

  const handleNextTurn = async () => {
    if (entries.length === 0) return;
    const aliveIndices = entries
      .map((item, idx) => (!item.defeated ? idx : -1))
      .filter((idx) => idx >= 0);
    if (aliveIndices.length === 0) {
      await persistTurnState(entries, 0, worldState.turnRound + 1);
      return;
    }
    const nextAlive = aliveIndices.find((idx) => idx > activeIdx);
    if (nextAlive !== undefined) {
      await persistTurnState(entries, nextAlive, worldState.turnRound);
    } else {
      await persistTurnState(entries, aliveIndices[0], worldState.turnRound + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Ordem de Turnos"
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface-elevated)',
          borderColor: 'var(--theme-border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Swords className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-lg font-extrabold truncate">
                Ordem de Turnos · Rodada {worldState.turnRound}
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {entries.length > 0
                  ? `Turno atual: ${entries[activeIdx]?.name || '—'}`
                  : 'Organize a iniciativa de combate ou cena'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ordem de turnos"
            className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
          {/* GM Controls */}
          {isGlobalAdmin && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={saving || entries.length === 0}
                  onClick={() => void handleNextTurn()}
                  className="touch-btn theme-btn-primary flex min-h-[42px] items-center gap-1.5 px-4 text-xs font-extrabold disabled:opacity-45"
                >
                  <span>Próximo Turno</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {partyCharacters.length > 0 && (
                  <button
                    type="button"
                    disabled={saving || entries.length >= 16}
                    onClick={() => void handleImportParty()}
                    className="touch-btn theme-btn-ghost flex min-h-[42px] items-center gap-1.5 border px-3 text-xs font-bold disabled:opacity-45"
                  >
                    <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Importar da Mesa</span>
                  </button>
                )}

                {entries.length > 1 && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void persistTurnState(
                        [...entries].sort((a, b) => b.initiative - a.initiative),
                        0,
                        worldState.turnRound,
                      )
                    }
                    className="touch-btn theme-btn-ghost flex min-h-[42px] items-center gap-1.5 border px-3 text-xs font-semibold"
                  >
                    <ArrowDownUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Ordenar</span>
                  </button>
                )}

                {entries.length > 0 && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void persistTurnState(entries, 0, 1)}
                    className="touch-btn theme-btn-ghost flex min-h-[42px] items-center gap-1.5 border px-3 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Zerar Rodada</span>
                  </button>
                )}
              </div>

              {entries.length < 16 && (
                <form
                  onSubmit={(e) => void handleAddEntry(e)}
                  className="theme-card-inset grid grid-cols-1 sm:grid-cols-12 gap-2 p-3"
                >
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Nome (ex: Ghostface, Lucas...)"
                    className="theme-input h-9 sm:col-span-5 px-2.5 text-xs"
                  />
                  <select
                    value={kindDraft}
                    onChange={(e) => setKindDraft(e.target.value as RpgTurnKind)}
                    className="theme-input h-9 sm:col-span-3 px-2 text-xs"
                  >
                    <option value="player">Jogador</option>
                    <option value="enemy">Inimigo</option>
                    <option value="npc">NPC</option>
                  </select>
                  <input
                    type="number"
                    min={-99}
                    max={999}
                    value={initDraft}
                    onChange={(e) => setInitDraft(e.target.value)}
                    aria-label="Iniciativa"
                    placeholder="Inic."
                    className="theme-input h-9 sm:col-span-2 px-2 text-xs font-mono tabular-nums"
                  />
                  <button
                    type="submit"
                    disabled={saving || !nameDraft.trim()}
                    className="touch-btn theme-btn-primary sm:col-span-2 flex h-9 items-center justify-center gap-1 text-xs font-extrabold disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                  <input
                    type="text"
                    maxLength={80}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Anotação rápida (opcional, ex: Atrás da porta)"
                    className="theme-input h-8 sm:col-span-12 px-2.5 text-[11px]"
                  />
                </form>
              )}
            </div>
          )}

          {/* Queue */}
          {entries.length === 0 ? (
            <div className="theme-card-inset p-8 text-center space-y-1.5">
              <p className="text-sm font-bold">Nenhum turno na fila</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? 'Importe os jogadores da mesa ou adicione ameaças para iniciar o rastreador.'
                  : 'Quando o Mestre iniciar uma cena por turnos, a fila aparecerá aqui em tempo real.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, idx) => {
                const isCurrent = idx === activeIdx;
                const meta = KIND_META[entry.kind] ?? KIND_META.player;
                const KindIcon = meta.icon;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                      entry.defeated ? 'opacity-50' : ''
                    }`}
                    style={{
                      borderColor: isCurrent ? 'var(--theme-accent)' : 'var(--theme-border)',
                      backgroundColor: isCurrent
                        ? 'var(--theme-accent-soft)'
                        : 'var(--theme-surface-inset)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-extrabold tabular-nums"
                        style={{
                          borderColor: `${meta.color}66`,
                          backgroundColor: `${meta.color}1e`,
                          color: meta.color,
                        }}
                      >
                        {entry.initiative}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <KindIcon className="h-3.5 w-3.5 shrink-0" style={{ color: meta.color }} aria-hidden="true" />
                          <span
                            className={`text-sm font-extrabold truncate ${
                              entry.defeated ? 'line-through' : ''
                            }`}
                          >
                            {entry.name}
                          </span>
                          {isCurrent && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                              style={{
                                backgroundColor: 'var(--theme-accent)',
                                color: 'var(--theme-accent-contrast)',
                              }}
                            >
                              Vez atual
                            </span>
                          )}
                        </div>
                        {entry.note && (
                          <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {isGlobalAdmin && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void persistTurnState(entries, idx, worldState.turnRound)}
                          className="rounded-lg border border-white/15 bg-black/30 px-2 h-8 text-[11px] font-bold hover:bg-white/10"
                        >
                          Focar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            void persistTurnState(
                              entries.map((item) =>
                                item.id === entry.id ? { ...item, defeated: !item.defeated } : item,
                              ),
                              activeIdx,
                              worldState.turnRound,
                            )
                          }
                          title={entry.defeated ? 'Reativar' : 'Marcar como caído'}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 hover:bg-white/10"
                        >
                          <Skull
                            className={`h-3.5 w-3.5 ${entry.defeated ? 'text-red-400' : 'text-zinc-400'}`}
                          />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            const filtered = entries.filter((item) => item.id !== entry.id);
                            void persistTurnState(
                              filtered,
                              Math.min(activeIdx, Math.max(0, filtered.length - 1)),
                              worldState.turnRound,
                            );
                          }}
                          aria-label={`Remover ${entry.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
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
