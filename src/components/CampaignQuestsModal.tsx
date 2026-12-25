import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Compass,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  LiveLobbyCharacter,
  RpgQuestDoc,
  RpgQuestKind,
  RpgQuestStatus,
  RpgUniverse,
  completeQuestAndRewardCharacters,
  deleteRpgQuest,
  upsertRpgQuest,
} from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

interface CampaignQuestsModalProps {
  open: boolean;
  universe: RpgUniverse;
  quests: RpgQuestDoc[];
  isGlobalAdmin: boolean;
  activePartyId: string | null;
  lobbyCharacters: LiveLobbyCharacter[];
  onClose: () => void;
  onNotify?: (msg: string) => void;
  onQuestCompleted?: (info: {
    questTitle: string;
    rewardedCount: number;
    rewardMoney: number;
    rewardFame: number;
  }) => void;
}

export function CampaignQuestsModal({
  open,
  universe,
  quests,
  isGlobalAdmin,
  activePartyId,
  lobbyCharacters,
  onClose,
  onNotify,
  onQuestCompleted,
}: CampaignQuestsModalProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | RpgQuestStatus>('active');
  const [editingOpen, setEditingOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<RpgQuestDoc | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [kindDraft, setKindDraft] = useState<RpgQuestKind>('main');
  const [statusDraft, setStatusDraft] = useState<RpgQuestStatus>('active');
  const [revealedDraft, setRevealedDraft] = useState(true);
  const [rewardMoneyDraft, setRewardMoneyDraft] = useState('30');
  const [rewardFameDraft, setRewardFameDraft] = useState('15');
  const [rewardItemDraft, setRewardItemDraft] = useState('');
  const [rewardNoteDraft, setRewardNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Payout modal state
  const [payoutQuest, setPayoutQuest] = useState<RpgQuestDoc | null>(null);
  const [selectedCharIds, setSelectedCharIds] = useState<string[]>([]);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (payoutQuest) setPayoutQuest(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, payoutQuest, onClose]);

  const filteredQuests = useMemo(() => {
    return quests.filter((q) => {
      if (!isGlobalAdmin && !q.revealed) return false;
      if (statusFilter !== 'all' && q.status !== statusFilter) return false;
      return true;
    });
  }, [quests, isGlobalAdmin, statusFilter]);

  const counts = useMemo(() => {
    const visible = quests.filter((q) => isGlobalAdmin || q.revealed);
    return {
      active: visible.filter((q) => q.status === 'active').length,
      completed: visible.filter((q) => q.status === 'completed').length,
      failed: visible.filter((q) => q.status === 'failed').length,
    };
  }, [quests, isGlobalAdmin]);

  if (!open) return null;

  const isScream = universe === 'scream';
  const accent = isScream ? '#ef4444' : '#f59e0b';

  const startCreate = () => {
    setEditingQuest(null);
    setTitleDraft('');
    setDescDraft('');
    setKindDraft('main');
    setStatusDraft('active');
    setRevealedDraft(true);
    setRewardMoneyDraft('30');
    setRewardFameDraft('15');
    setRewardItemDraft('');
    setRewardNoteDraft('');
    setEditingOpen(true);
  };

  const startEdit = (q: RpgQuestDoc) => {
    setEditingQuest(q);
    setTitleDraft(q.title);
    setDescDraft(q.description);
    setKindDraft(q.kind);
    setStatusDraft(q.status);
    setRevealedDraft(Boolean(q.revealed));
    setRewardMoneyDraft(String(q.rewardMoney ?? 0));
    setRewardFameDraft(String(q.rewardFame ?? 0));
    setRewardItemDraft(q.rewardItemName || '');
    setRewardNoteDraft(q.rewardNote || '');
    setEditingOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || saving) return;
    setSaving(true);
    try {
      await upsertRpgQuest(universe, {
        id: editingQuest?.id,
        title: titleDraft,
        description: descDraft,
        kind: kindDraft,
        status: statusDraft,
        revealed: revealedDraft,
        rewardMoney: Number(rewardMoneyDraft) || 0,
        rewardFame: Number(rewardFameDraft) || 0,
        rewardItemName: rewardItemDraft,
        rewardNote: rewardNoteDraft,
        existingCreatedByUid: editingQuest?.createdByUid,
        existingCreatedAt: editingQuest?.createdAt,
      });
      soundEngine.playCue('notification');
      onNotify?.(editingQuest ? 'Missão atualizada!' : 'Nova missão criada!');
      setEditingOpen(false);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar missão.');
    } finally {
      setSaving(false);
    }
  };

  const openPayout = (q: RpgQuestDoc) => {
    setPayoutQuest(q);
    setSelectedCharIds(
      lobbyCharacters
        .filter((c) => Boolean(c.assignedPlayerId))
        .map((c) => c.id),
    );
  };

  const toggleCharSelection = (charId: string) => {
    setSelectedCharIds((prev) =>
      prev.includes(charId) ? prev.filter((id) => id !== charId) : [...prev, charId],
    );
  };

  const handleConfirmComplete = async () => {
    if (!payoutQuest || completing) return;
    setCompleting(true);
    try {
      const res = await completeQuestAndRewardCharacters({
        universeId: universe,
        questId: payoutQuest.id,
        partyId: activePartyId || undefined,
        targetCharIds: selectedCharIds,
      });
      soundEngine.playCue('levelup');
      onNotify?.(
        res.rewardedCount > 0
          ? `Missão "${res.questTitle}" concluída! Recompensas entregues a ${res.rewardedCount} personagem(ns).`
          : `Missão "${res.questTitle}" marcada como concluída!`,
      );
      onQuestCompleted?.(res);
      setPayoutQuest(null);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Não foi possível concluir a missão.');
    } finally {
      setCompleting(false);
    }
  };

  const handleToggleReveal = async (q: RpgQuestDoc) => {
    if (!isGlobalAdmin) return;
    try {
      await upsertRpgQuest(universe, {
        ...q,
        revealed: !q.revealed,
        existingCreatedByUid: q.createdByUid,
        existingCreatedAt: q.createdAt,
      });
      soundEngine.playCue('notification');
      onNotify?.(!q.revealed ? 'Missão revelada aos jogadores.' : 'Missão ocultada.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao alterar visibilidade.');
    }
  };

  const handleMarkFailed = async (q: RpgQuestDoc) => {
    if (!isGlobalAdmin) return;
    try {
      await upsertRpgQuest(universe, {
        ...q,
        status: q.status === 'failed' ? 'active' : 'failed',
        existingCreatedByUid: q.createdByUid,
        existingCreatedAt: q.createdAt,
      });
      onNotify?.(q.status === 'failed' ? 'Missão reaberta!' : 'Missão marcada como falha.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao atualizar status.');
    }
  };

  const handleDelete = async (q: RpgQuestDoc) => {
    if (!isGlobalAdmin || deletingId) return;
    setDeletingId(q.id);
    try {
      await deleteRpgQuest(universe, q.id);
      onNotify?.('Missão removida.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao excluir missão.');
    } finally {
      setDeletingId(null);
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
                backgroundColor: `${accent}18`,
                borderColor: `${accent}50`,
                color: accent,
              }}
            >
              <Compass size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Missões e Recompensas
              </h2>
              <p className="text-xs text-zinc-400">
                {isScream ? 'RPG de SCREAM' : 'RPG da Escola Bíblica'} · Objetivos da campanha
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isGlobalAdmin && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCue('dice');
                  startCreate();
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold text-black transition cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: accent }}
              >
                <Plus size={15} />
                Nova Missão
              </button>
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

        {/* Status filter tabs */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 flex flex-wrap gap-2 bg-black/25">
          {(
            [
              { id: 'active', label: `Ativas (${counts.active})` },
              { id: 'completed', label: `Concluídas (${counts.completed})` },
              { id: 'failed', label: `Falhas (${counts.failed})` },
              { id: 'all', label: 'Todas' },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-black border-transparent'
                    : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                }`}
                style={active ? { backgroundColor: accent } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {editingOpen && isGlobalAdmin && (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/15 bg-black/45 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  {editingQuest ? 'Editar Missão' : 'Criar Nova Missão'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingOpen(false)}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  maxLength={80}
                  placeholder="Título da missão..."
                  className="rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={kindDraft}
                    onChange={(e) => setKindDraft(e.target.value as RpgQuestKind)}
                    className="rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="main">Principal</option>
                    <option value="side">Secundária</option>
                  </select>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value as RpgQuestStatus)}
                    className="rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="active">Ativa</option>
                    <option value="completed">Concluída</option>
                    <option value="failed">Falha</option>
                  </select>
                </div>
              </div>

              <textarea
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                rows={3}
                maxLength={800}
                placeholder="Objetivos, local e pistas iniciais da missão..."
                className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none resize-none"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="text-[11px] text-zinc-400">
                  Recompensa ($ Ouro)
                  <input
                    type="number"
                    min={0}
                    max={99999}
                    value={rewardMoneyDraft}
                    onChange={(e) => setRewardMoneyDraft(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </label>
                <label className="text-[11px] text-zinc-400">
                  Recompensa (Fama)
                  <input
                    type="number"
                    min={0}
                    max={99999}
                    value={rewardFameDraft}
                    onChange={(e) => setRewardFameDraft(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </label>
                <label className="text-[11px] text-zinc-400">
                  Item Bônus (opcional)
                  <input
                    type="text"
                    maxLength={60}
                    value={rewardItemDraft}
                    onChange={(e) => setRewardItemDraft(e.target.value)}
                    placeholder="Ex: Chave Mestra"
                    className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </label>
                <label className="text-[11px] text-zinc-400">
                  Nota Extra (opcional)
                  <input
                    type="text"
                    maxLength={120}
                    value={rewardNoteDraft}
                    onChange={(e) => setRewardNoteDraft(e.target.value)}
                    placeholder="Ex: Aliado liberado"
                    className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revealedDraft}
                    onChange={(e) => setRevealedDraft(e.target.checked)}
                    className="rounded border-white/25 bg-black/60"
                  />
                  Visível para todos os jogadores
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] px-4 rounded-xl text-xs font-bold text-black cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: accent }}
                >
                  {saving ? 'Salvando...' : editingQuest ? 'Salvar Missão' : 'Publicar Missão'}
                </button>
              </div>
            </form>
          )}

          {filteredQuests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/25 px-5 py-12 text-center">
              <Compass size={28} className="mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-300">
                Nenhuma missão nesta categoria ainda.
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                {isGlobalAdmin
                  ? 'Clique em "Nova Missão" para definir objetivos e recompensas do grupo.'
                  : 'Quando o Mestre revelar missões da campanha, elas aparecerão aqui.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuests.map((quest) => {
                const statusColor =
                  quest.status === 'completed'
                    ? '#4ade80'
                    : quest.status === 'failed'
                    ? '#f87171'
                    : accent;
                const statusLabel =
                  quest.status === 'completed'
                    ? 'Concluída'
                    : quest.status === 'failed'
                    ? 'Falhou'
                    : 'Em andamento';

                return (
                  <div
                    key={quest.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span style={{ color: statusColor }}>
                            {quest.kind === 'main' ? 'Missão Principal' : 'Missão Secundária'} · {statusLabel}
                          </span>
                          {!quest.revealed && isGlobalAdmin && (
                            <span className="text-zinc-400">· Oculta dos jogadores</span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">{quest.title}</h3>
                      </div>

                      {isGlobalAdmin && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {quest.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => openPayout(quest)}
                              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              <CheckCircle2 size={14} />
                              Concluir & Pagar
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleReveal(quest)}
                            title={quest.revealed ? 'Ocultar missão' : 'Revelar missão'}
                            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
                          >
                            {quest.revealed ? <Eye size={15} /> : <EyeOff size={15} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkFailed(quest)}
                            title={quest.status === 'failed' ? 'Reabrir missão' : 'Marcar como falha'}
                            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
                          >
                            <XCircle size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(quest)}
                            title="Editar"
                            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === quest.id}
                            onClick={() => handleDelete(quest)}
                            title="Excluir"
                            className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    {quest.description && (
                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                        {quest.description}
                      </p>
                    )}

                    {(quest.rewardMoney > 0 ||
                      quest.rewardFame > 0 ||
                      quest.rewardItemName ||
                      quest.rewardNote) && (
                      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                          <Trophy size={13} /> Recompensas:
                        </span>
                        {quest.rewardMoney > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-200 font-semibold">
                            <Coins size={13} /> $ {quest.rewardMoney}
                          </span>
                        )}
                        {quest.rewardFame > 0 && (
                          <span className="inline-flex items-center gap-1 text-fuchsia-200 font-semibold">
                            <Sparkles size={13} /> +{quest.rewardFame} Fama
                          </span>
                        )}
                        {quest.rewardItemName && (
                          <span className="text-sky-200 font-medium">
                            Item: {quest.rewardItemName}
                          </span>
                        )}
                        {quest.rewardNote && (
                          <span className="text-zinc-400">· {quest.rewardNote}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Reward Distribution Sub-Modal */}
      {payoutQuest && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPayoutQuest(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141720] border border-white/15 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">Concluir & Entregar Recompensas</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{payoutQuest.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setPayoutQuest(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-xl bg-black/35 border border-white/10 p-3 text-xs text-zinc-300 space-y-1">
              <p>
                Cada personagem selecionado receberá:{' '}
                <strong className="text-amber-300">$ {payoutQuest.rewardMoney || 0}</strong> e{' '}
                <strong className="text-fuchsia-300">+{payoutQuest.rewardFame || 0} Fama</strong>.
              </p>
              {!activePartyId && (
                <p className="text-amber-300/90">
                  Nenhuma mesa ativa no Lobby no momento — a missão será marcada como concluída sem alterar carteiras.
                </p>
              )}
            </div>

            {activePartyId && lobbyCharacters.length > 0 && (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                <p className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Users size={14} /> Selecionar personagens na mesa:
                </p>
                {lobbyCharacters.map((c) => {
                  const checked = selectedCharIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 cursor-pointer transition ${
                        checked
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-white'
                          : 'bg-white/[0.03] border-white/10 text-zinc-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{c.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {c.assignedPlayerName || 'Sem jogador vinculado'} · $ {c.money ?? 0}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCharSelection(c.id)}
                        className="w-4 h-4 accent-emerald-400"
                      />
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPayoutQuest(null)}
                className="min-h-[40px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={completing}
                onClick={handleConfirmComplete}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-black cursor-pointer disabled:opacity-50"
              >
                {completing ? 'Entregando...' : 'Confirmar Conclusão'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
