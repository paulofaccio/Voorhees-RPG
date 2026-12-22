import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  Swords,
  Trash2,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import {
  ESCOLA_NPCS,
  ESCOLA_NPC_GROUPS,
  EscolaNpcDefinition,
  NPC_RELATIONSHIP_STATUS_PRESETS,
  RpgGangId,
} from '../data/escolaBiblicaCatalog';
import {
  NpcProfileDoc,
  NpcRelationshipDoc,
  UserPresenceProfile,
  fetchAllRegisteredUsers,
  safeProfilePhotoUrl,
  subscribeToNpcProfiles,
  subscribeToUserNpcRelationships,
  upsertNpcProfilePhoto,
  upsertUserNpcRelationship,
} from '../services/partyService';
import { NpcPhotoCropModal } from './NpcPhotoCropModal';
import { soundEngine } from '../utils/soundEngine';

interface NpcCharactersModalProps {
  open: boolean;
  currentUserId: string | null;
  currentUserDisplayName: string;
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

interface NpcDraft {
  level: number;
  status: string;
  reason: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Formato de imagem inválido.'));
      }
    };
    reader.readAsDataURL(file);
  });
}

function getLevelAccent(level: number): string {
  if (level <= 2) return '#ef4444';
  if (level <= 4) return '#f59e0b';
  if (level <= 6) return '#94a3b8';
  if (level <= 8) return '#22c55e';
  return '#ec4899';
}

function getStandingMeta(avg: number): { label: string; color: string } {
  if (avg < 2.5) return { label: 'Hostil', color: '#f87171' };
  if (avg < 4.5) return { label: 'Desconfiado', color: '#fbbf24' };
  if (avg < 6.5) return { label: 'Neutro', color: '#cbd5e1' };
  if (avg < 8.5) return { label: 'Aliado', color: '#4ade80' };
  return { label: 'Prestigioso', color: '#f472b6' };
}

function formatHistoryDate(atMs: number): string {
  if (!atMs) return '';
  try {
    return new Date(atMs).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function NpcCharactersModal({
  open,
  currentUserId,
  currentUserDisplayName,
  isGlobalAdmin,
  onClose,
  onNotify,
}: NpcCharactersModalProps) {
  const [npcProfiles, setNpcProfiles] = useState<Record<string, NpcProfileDoc>>({});
  const [registeredUsers, setRegisteredUsers] = useState<UserPresenceProfile[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedTargetUid, setSelectedTargetUid] = useState<string>(currentUserId ?? '');
  const [relationships, setRelationships] = useState<Record<string, NpcRelationshipDoc>>({});
  const [drafts, setDrafts] = useState<Record<string, NpcDraft>>({});
  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});
  const [showReputation, setShowReputation] = useState(true);
  const [savingNpcId, setSavingNpcId] = useState<string | null>(null);
  const [uploadingPhotoNpcId, setUploadingPhotoNpcId] = useState<string | null>(null);
  const [selectedGangFilter, setSelectedGangFilter] = useState<RpgGangId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cropPending, setCropPending] = useState<{
    npc: EscolaNpcDefinition;
    imageDataUrl: string;
    accentColor: string;
  } | null>(null);

  const effectiveTargetUid = useMemo(() => {
    if (!isGlobalAdmin) return currentUserId ?? '';
    return selectedTargetUid || currentUserId || registeredUsers[0]?.uid || '';
  }, [isGlobalAdmin, selectedTargetUid, currentUserId, registeredUsers]);

  // Keep selectedTargetUid initialized when modal opens
  useEffect(() => {
    if (!open) return;
    if (!selectedTargetUid && currentUserId) {
      setSelectedTargetUid(currentUserId);
    }
  }, [open, currentUserId, selectedTargetUid]);

  // Load registered accounts list for Admin
  const loadRegisteredUsers = async () => {
    if (!isGlobalAdmin) return;
    setUsersLoading(true);
    try {
      const list = await fetchAllRegisteredUsers(100);
      setRegisteredUsers(list);
      setSelectedTargetUid((prev) => {
        if (prev && list.some((u) => u.uid === prev)) return prev;
        const firstPlayer = list.find((u) => u.uid !== currentUserId);
        return firstPlayer?.uid || list[0]?.uid || currentUserId || '';
      });
    } catch (err) {
      onNotify?.(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as contas cadastradas.',
      );
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !isGlobalAdmin) return;
    void loadRegisteredUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isGlobalAdmin]);

  // Subscribe to shared NPC photos (independent of which user profile is selected)
  useEffect(() => {
    if (!open || !currentUserId) {
      setNpcProfiles({});
      return;
    }
    return subscribeToNpcProfiles(
      true,
      (profiles) => setNpcProfiles(profiles),
      (err) => {
        onNotify?.(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar as fotos dos personagens.',
        );
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentUserId]);

  // Subscribe to selected user's NPC relationships
  useEffect(() => {
    if (!open || !effectiveTargetUid) {
      setRelationships({});
      setDrafts({});
      return;
    }
    setDrafts({});
    return subscribeToUserNpcRelationships(
      effectiveTargetUid,
      true,
      (map) => setRelationships(map),
      (err) => {
        onNotify?.(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar os relacionamentos deste usuário.',
        );
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, effectiveTargetUid]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !cropPending) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, cropPending, onClose]);

  const selectedTargetProfile = useMemo(
    () => registeredUsers.find((u) => u.uid === effectiveTargetUid) ?? null,
    [registeredUsers, effectiveTargetUid],
  );

  const selectedTargetLabel = useMemo(() => {
    if (!isGlobalAdmin) return currentUserDisplayName;
    if (selectedTargetProfile) {
      return selectedTargetProfile.displayName;
    }
    if (effectiveTargetUid && effectiveTargetUid === currentUserId) {
      return currentUserDisplayName;
    }
    return 'Selecione um jogador';
  }, [
    isGlobalAdmin,
    selectedTargetProfile,
    effectiveTargetUid,
    currentUserId,
    currentUserDisplayName,
  ]);

  const gangReputation = useMemo(() => {
    return ESCOLA_NPC_GROUPS.map((group) => {
      const members = ESCOLA_NPCS.filter((n) => n.gangId === group.gangId);
      const total = members.reduce((acc, npc) => {
        const saved = relationships[npc.id];
        const lvl = saved ? Math.min(10, Math.max(1, Math.round(saved.level))) : 1;
        return acc + lvl;
      }, 0);
      const avg = members.length > 0 ? total / members.length : 1;
      const standing = getStandingMeta(avg);
      return {
        group,
        avg,
        standing,
      };
    });
  }, [relationships]);

  const filteredNpcsByGroup = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ESCOLA_NPC_GROUPS.filter(
      (g) => selectedGangFilter === 'all' || g.gangId === selectedGangFilter,
    )
      .map((group) => {
        const members = ESCOLA_NPCS.filter((npc) => {
          if (npc.gangId !== group.gangId) return false;
          if (!q) return true;
          const relStatus = (relationships[npc.id]?.status || '').toLowerCase();
          const relReason = (relationships[npc.id]?.reason || '').toLowerCase();
          return (
            npc.name.toLowerCase().includes(q) ||
            group.groupTitle.toLowerCase().includes(q) ||
            relStatus.includes(q) ||
            relReason.includes(q)
          );
        });
        return { group, members };
      })
      .filter((item) => item.members.length > 0);
  }, [selectedGangFilter, searchQuery, relationships]);

  if (!open) return null;

  const getEffectiveState = (npcId: string): NpcDraft => {
    const draft = drafts[npcId];
    if (draft) return draft;
    const saved = relationships[npcId];
    return {
      level: saved ? Math.min(10, Math.max(1, Math.round(saved.level))) : 1,
      status: saved?.status ?? 'Desconhecido',
      reason: saved?.reason ?? '',
    };
  };

  const isDirty = (npcId: string): boolean => {
    const draft = drafts[npcId];
    if (!draft) return false;
    const saved = relationships[npcId];
    const savedLevel = saved ? Math.min(10, Math.max(1, Math.round(saved.level))) : 1;
    const savedStatus = saved?.status ?? 'Desconhecido';
    const savedReason = saved?.reason ?? '';
    return (
      draft.level !== savedLevel ||
      draft.status.trim() !== savedStatus.trim() ||
      draft.reason.trim() !== savedReason.trim()
    );
  };

  const updateDraft = (npcId: string, patch: Partial<NpcDraft>) => {
    setDrafts((prev) => {
      const current = prev[npcId] ?? {
        level: relationships[npcId]
          ? Math.min(10, Math.max(1, Math.round(relationships[npcId].level)))
          : 1,
        status: relationships[npcId]?.status ?? 'Desconhecido',
        reason: relationships[npcId]?.reason ?? '',
      };
      return {
        ...prev,
        [npcId]: {
          level: patch.level ?? current.level,
          status: patch.status ?? current.status,
          reason: patch.reason ?? current.reason,
        },
      };
    });
  };

  const handleSaveRelationship = async (npc: EscolaNpcDefinition) => {
    if (!isGlobalAdmin || !effectiveTargetUid) return;
    const current = getEffectiveState(npc.id);
    const prevHistory = relationships[npc.id]?.history ?? [];
    setSavingNpcId(npc.id);
    try {
      await upsertUserNpcRelationship(
        effectiveTargetUid,
        npc.id,
        current.level,
        current.status || 'Desconhecido',
        current.reason,
        prevHistory,
      );
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[npc.id];
        return next;
      });
      onNotify?.(`Relacionamento de ${selectedTargetLabel} com ${npc.name} salvo!`);
    } catch (err) {
      onNotify?.(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o relacionamento.',
      );
    } finally {
      setSavingNpcId(null);
    }
  };

  const handleNpcPhotoSelect = async (
    npc: EscolaNpcDefinition,
    accentColor: string,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isGlobalAdmin) return;
    try {
      const imageDataUrl = await readFileAsDataUrl(file);
      setCropPending({
        npc,
        imageDataUrl,
        accentColor,
      });
    } catch (err) {
      onNotify?.(
        err instanceof Error
          ? err.message
          : 'Não foi possível abrir a foto para recorte.',
      );
    }
  };

  const handleConfirmCroppedPhoto = async (croppedDataUrl: string) => {
    if (!cropPending || !isGlobalAdmin) return;
    const targetNpc = cropPending.npc;
    setUploadingPhotoNpcId(targetNpc.id);
    try {
      const savedPhoto = await upsertNpcProfilePhoto(targetNpc.id, croppedDataUrl);
      setNpcProfiles((prev) => ({
        ...prev,
        [targetNpc.id]: {
          npcId: targetNpc.id,
          photoUrl: savedPhoto,
          updatedByUid: currentUserId || '',
        },
      }));
      setCropPending(null);
      onNotify?.(`Foto de ${targetNpc.name} atualizada para todos!`);
    } catch (err) {
      onNotify?.(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar a foto do personagem.',
      );
    } finally {
      setUploadingPhotoNpcId(null);
    }
  };

  const handleClearNpcPhoto = async (npc: EscolaNpcDefinition) => {
    if (!isGlobalAdmin) return;
    setUploadingPhotoNpcId(npc.id);
    try {
      await upsertNpcProfilePhoto(npc.id, '');
      setNpcProfiles((prev) => ({
        ...prev,
        [npc.id]: {
          npcId: npc.id,
          photoUrl: '',
          updatedByUid: currentUserId || '',
        },
      }));
      onNotify?.(`Foto de ${npc.name} removida para todos.`);
    } catch (err) {
      onNotify?.(
        err instanceof Error
          ? err.message
          : 'Não foi possível remover a foto.',
      );
    } finally {
      setUploadingPhotoNpcId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Personagens da Escola Bíblica de Férias"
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
                backgroundColor: 'var(--theme-accent-soft)',
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-lg sm:text-xl font-extrabold tracking-tight truncate">
                Personagens · Relacionamentos
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? `Editando medidor individual de: ${selectedTargetLabel}`
                  : 'Seu nível de relacionamento com os grupos do internato'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onClose();
            }}
            aria-label="Fechar painel de personagens"
            className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 px-3 text-xs font-bold"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Fechar</span>
          </button>
        </div>

        {/* Controls Bar: GM Account Picker + Search + Gang Color Filter */}
        <div
          className="space-y-3 border-b px-4 py-3.5 sm:px-6"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-divider)',
          }}
        >
          {isGlobalAdmin && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200 shrink-0">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Jogador:</span>
              </div>

              <div className="flex flex-1 items-center gap-2 min-w-0">
                <select
                  aria-label="Selecionar conta cadastrada para editar relacionamentos"
                  value={effectiveTargetUid}
                  onChange={(e) => setSelectedTargetUid(e.target.value)}
                  className="theme-input h-10 flex-1 min-w-0 px-3 text-xs sm:text-sm font-semibold"
                >
                  {registeredUsers.length === 0 ? (
                    <option value={effectiveTargetUid}>
                      {usersLoading
                        ? 'Carregando contas cadastradas...'
                        : currentUserDisplayName}
                    </option>
                  ) : (
                    registeredUsers.map((account) => (
                      <option key={account.uid} value={account.uid}>
                        {account.displayName} ({account.friendCode})
                        {account.uid === currentUserId ? ' · Você' : ''}
                      </option>
                    ))
                  )}
                </select>

                <button
                  type="button"
                  onClick={() => void loadRegisteredUsers()}
                  disabled={usersLoading}
                  aria-label="Atualizar lista de contas cadastradas"
                  className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center border"
                  title="Atualizar contas"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${usersLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          )}

          {!currentUserId && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
              Entre na sua conta para visualizar seus níveis de relacionamento personalizados.
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--theme-text-subtle)' }}
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar personagem, status ou motivo (ex: Aliado, Sylas)..."
                aria-label="Buscar personagem"
                className="theme-input h-10 w-full pl-9 pr-3 text-xs sm:text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowReputation((v) => !v)}
              className="touch-btn theme-btn-ghost flex h-10 shrink-0 items-center justify-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
            >
              <Swords className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span>Reputação (8)</span>
              {showReputation ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Gang Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedGangFilter('all')}
              className="touch-btn flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold whitespace-nowrap transition-colors"
              style={
                selectedGangFilter === 'all'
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
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Todos ({ESCOLA_NPCS.length})</span>
            </button>

            {ESCOLA_NPC_GROUPS.map((group) => {
              const active = selectedGangFilter === group.gangId;
              return (
                <button
                  key={group.gangId}
                  type="button"
                  onClick={() => setSelectedGangFilter(group.gangId)}
                  className="touch-btn flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold whitespace-nowrap transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: `${group.accentColor}26`,
                          borderColor: group.accentColor,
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
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: group.accentColor }}
                    aria-hidden="true"
                  />
                  <span>{group.groupTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Gang Reputation Summary + Gang Groups & NPC Cards */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-6">
          {/* Gang Reputation Summary Strip */}
          {showReputation && (
            <section
              aria-label="Reputação por Gangue"
              className="rounded-xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--theme-surface-inset)',
                borderColor: 'var(--theme-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                  <Swords className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>Reputação por Gangue</span>
                </div>
                <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                  Média dos 3 membros
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {gangReputation.map(({ group, avg, standing }) => {
                  const selected = selectedGangFilter === group.gangId;
                  return (
                    <button
                      key={group.gangId}
                      type="button"
                      onClick={() =>
                        setSelectedGangFilter((cur) =>
                          cur === group.gangId ? 'all' : group.gangId,
                        )
                      }
                      className="rounded-lg border p-2 text-left transition-colors hover:bg-white/5"
                      style={{
                        borderColor: selected ? group.accentColor : `${group.accentColor}40`,
                        backgroundColor: selected ? `${group.accentColor}1f` : 'var(--theme-surface)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[11px] font-bold truncate"
                          style={{ color: group.accentColor }}
                        >
                          {group.groupTitle}
                        </span>
                        <span className="font-mono text-[11px] font-extrabold tabular-nums shrink-0">
                          {avg.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                        <span className="font-semibold" style={{ color: standing.color }}>
                          {standing.label}
                        </span>
                        <span style={{ color: 'var(--theme-text-subtle)' }}>/10</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {filteredNpcsByGroup.length === 0 ? (
            <div className="theme-card-inset p-8 text-center space-y-1.5">
              <p className="text-sm font-bold">Nenhum personagem encontrado</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Tente limpar a busca ou escolher outro grupo.
              </p>
            </div>
          ) : (
            filteredNpcsByGroup.map(({ group, members }) => (
              <section key={group.gangId} className="space-y-3">
                {/* Gang Group Heading */}
                <div className="flex items-center justify-between gap-2 pb-1 border-b" style={{ borderColor: `${group.accentColor}40` }}>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: group.accentColor }}
                      aria-hidden="true"
                    />
                    <h3
                      className="theme-heading text-sm sm:text-base font-extrabold uppercase tracking-wider"
                      style={{ color: group.accentColor }}
                    >
                      {group.groupTitle}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--theme-text-subtle)' }}>
                    {members.length} {members.length === 1 ? 'personagem' : 'personagens'}
                  </span>
                </div>

                {/* Members Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {members.map((npc) => {
                    const photoUrl = safeProfilePhotoUrl(npcProfiles[npc.id]?.photoUrl);
                    const savedDoc = relationships[npc.id];
                    const state = getEffectiveState(npc.id);
                    const levelColor = getLevelAccent(state.level);
                    const dirty = isDirty(npc.id);
                    const saving = savingNpcId === npc.id;
                    const uploadingPhoto = uploadingPhotoNpcId === npc.id;
                    const pct = Math.round((state.level / 10) * 100);
                    const historyEntries = savedDoc?.history ?? [];
                    const historyOpen = Boolean(expandedHistory[npc.id]);
                    const savedReason = (savedDoc?.reason || '').trim();

                    return (
                      <article
                        key={npc.id}
                        className="rounded-xl border p-3.5 space-y-3 transition-colors"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${group.accentColor} 6%, var(--theme-surface))`,
                          borderColor: `${group.accentColor}50`,
                        }}
                      >
                        {/* Top row: Portrait (non-clickable) + Name + Brief Status */}
                        <div className="flex items-start gap-3">
                          <div className="relative shrink-0">
                            {photoUrl ? (
                              <div
                                className="h-16 w-16 overflow-hidden rounded-xl border select-none"
                                style={{ borderColor: group.accentColor }}
                              >
                                <img
                                  src={photoUrl}
                                  alt={npc.name}
                                  referrerPolicy="no-referrer"
                                  draggable={false}
                                  className="h-full w-full object-cover pointer-events-none select-none"
                                />
                              </div>
                            ) : (
                              <div
                                className="flex h-16 w-16 items-center justify-center rounded-xl border text-lg font-extrabold"
                                style={{
                                  backgroundColor: `${group.accentColor}22`,
                                  borderColor: `${group.accentColor}66`,
                                  color: group.accentColor,
                                }}
                              >
                                <UserIcon className="h-7 w-7 opacity-80" aria-hidden="true" />
                              </div>
                            )}

                            {isGlobalAdmin && (
                              <div className="mt-1.5 flex items-center justify-center gap-1">
                                <label
                                  className="touch-btn flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-[10px] font-bold transition-colors hover:bg-white/10"
                                  style={{
                                    borderColor: 'var(--theme-border)',
                                    color: 'var(--theme-text-muted)',
                                  }}
                                  title={`Alterar e recortar foto de ${npc.name}`}
                                >
                                  <Camera className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>{uploadingPhoto ? '...' : 'Foto'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={uploadingPhoto}
                                    onChange={(e) =>
                                      void handleNpcPhotoSelect(npc, group.accentColor, e)
                                    }
                                    className="sr-only"
                                  />
                                </label>
                                {photoUrl && (
                                  <button
                                    type="button"
                                    disabled={uploadingPhoto}
                                    onClick={() => void handleClearNpcPhoto(npc)}
                                    aria-label={`Remover foto de ${npc.name}`}
                                    className="flex h-7 w-7 items-center justify-center rounded-md border border-red-400/30 text-red-300 hover:bg-red-500/15"
                                  >
                                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="theme-heading text-base font-extrabold truncate">
                                {npc.name}
                              </h4>
                              <span
                                className="font-mono text-xs font-extrabold tabular-nums shrink-0"
                                style={{ color: levelColor }}
                              >
                                {state.level}/10
                              </span>
                            </div>

                            <div className="text-xs font-semibold truncate" style={{ color: 'var(--theme-text-muted)' }}>
                              <span style={{ color: group.accentColor }}>{group.groupTitle}</span>
                              <span aria-hidden="true"> · </span>
                              <span style={{ color: 'var(--theme-text)' }}>
                                {state.status.trim() || 'Desconhecido'}
                              </span>
                            </div>

                            {/* 1-to-10 Relationship Meter Bar */}
                            <div className="pt-1">
                              <div
                                className="h-2 w-full overflow-hidden rounded-full"
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                                aria-label={`Nível de relacionamento ${state.level} de 10`}
                              >
                                <div
                                  className="h-full rounded-full transition-all duration-200"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: levelColor,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Latest Change Reason & History */}
                        {(savedReason || historyEntries.length > 0) && (
                          <div
                            className="rounded-lg border px-2.5 py-2 text-[11px] space-y-1.5"
                            style={{
                              backgroundColor: 'rgba(0, 0, 0, 0.22)',
                              borderColor: 'var(--theme-divider)',
                            }}
                          >
                            {savedReason && (
                              <p className="leading-snug break-words" style={{ color: 'var(--theme-text-secondary)' }}>
                                <span className="font-bold text-amber-300">Motivo: </span>
                                {savedReason}
                              </p>
                            )}

                            {historyEntries.length > 0 && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedHistory((prev) => ({
                                      ...prev,
                                      [npc.id]: !prev[npc.id],
                                    }))
                                  }
                                  className="flex items-center gap-1 text-[10px] font-bold hover:underline"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  <History className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Histórico ({historyEntries.length})</span>
                                  {historyOpen ? (
                                    <ChevronUp className="h-3 w-3" aria-hidden="true" />
                                  ) : (
                                    <ChevronDown className="h-3 w-3" aria-hidden="true" />
                                  )}
                                </button>

                                {historyOpen && (
                                  <ul className="mt-1.5 space-y-1 border-t pt-1.5" style={{ borderColor: 'var(--theme-divider)' }}>
                                    {historyEntries.map((entry, idx) => (
                                      <li key={`${npc.id}-hist-${idx}`} className="text-[10px] leading-snug" style={{ color: 'var(--theme-text-muted)' }}>
                                        <span className="font-mono font-bold" style={{ color: getLevelAccent(entry.level) }}>
                                          {entry.level}/10
                                        </span>{' '}
                                        · <span className="font-semibold text-white/90">{entry.status || 'Desconhecido'}</span>
                                        {entry.atMs ? (
                                          <span className="opacity-70"> ({formatHistoryDate(entry.atMs)})</span>
                                        ) : null}
                                        {entry.reason ? (
                                          <span className="block opacity-90">{entry.reason}</span>
                                        ) : null}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* GM Relationship Controls */}
                        {isGlobalAdmin && effectiveTargetUid && (
                          <div
                            className="space-y-2.5 border-t pt-2.5"
                            style={{ borderColor: 'var(--theme-divider)' }}
                          >
                            {/* 1..10 level picker */}
                            <div className="grid grid-cols-10 gap-1">
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                                const selected = state.level === num;
                                return (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() => updateDraft(npc.id, { level: num })}
                                    className="flex h-8 items-center justify-center rounded-md border text-[11px] font-bold tabular-nums transition-colors"
                                    style={
                                      selected
                                        ? {
                                            backgroundColor: getLevelAccent(num),
                                            borderColor: getLevelAccent(num),
                                            color: '#09090b',
                                          }
                                        : {
                                            backgroundColor: 'var(--theme-surface-inset)',
                                            borderColor: 'var(--theme-border)',
                                            color: 'var(--theme-text-muted)',
                                          }
                                    }
                                    aria-label={`Definir relacionamento ${num} de 10 para ${npc.name}`}
                                  >
                                    {num}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Brief status input + Save */}
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                maxLength={32}
                                value={state.status}
                                onChange={(e) =>
                                  updateDraft(npc.id, { status: e.target.value })
                                }
                                placeholder="Ex: Aliado, Colega, Crush..."
                                aria-label={`Status breve com ${npc.name}`}
                                className="theme-input h-9 flex-1 min-w-0 px-2.5 text-xs"
                              />
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void handleSaveRelationship(npc)}
                                className="touch-btn flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors"
                                style={
                                  dirty
                                    ? {
                                        backgroundColor: 'var(--theme-accent)',
                                        color: 'var(--theme-accent-contrast)',
                                      }
                                    : {
                                        backgroundColor: 'var(--theme-surface-inset)',
                                        border: '1px solid var(--theme-border)',
                                        color: 'var(--theme-text)',
                                      }
                                }
                              >
                                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{saving ? '...' : 'Salvar'}</span>
                              </button>
                            </div>

                            {/* Change reason input */}
                            <input
                              type="text"
                              maxLength={120}
                              value={state.reason}
                              onChange={(e) =>
                                updateDraft(npc.id, { reason: e.target.value })
                              }
                              placeholder="Motivo da mudança (opcional, ex: Ajudou no pátio)"
                              aria-label={`Motivo da mudança com ${npc.name}`}
                              className="theme-input h-9 w-full px-2.5 text-xs"
                            />

                            {/* Quick Status Presets */}
                            <div className="flex flex-wrap gap-1">
                              {NPC_RELATIONSHIP_STATUS_PRESETS.map((preset) => {
                                const activePreset =
                                  state.status.trim().toLowerCase() === preset.toLowerCase();
                                return (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => updateDraft(npc.id, { status: preset })}
                                    className="rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors"
                                    style={
                                      activePreset
                                        ? {
                                            backgroundColor: `${group.accentColor}26`,
                                            borderColor: group.accentColor,
                                            color: 'var(--theme-text)',
                                          }
                                        : {
                                            backgroundColor: 'transparent',
                                            borderColor: 'var(--theme-border)',
                                            color: 'var(--theme-text-muted)',
                                          }
                                    }
                                  >
                                    {preset}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {/* Interactive Image Crop Modal */}
      {cropPending && (
        <NpcPhotoCropModal
          open={Boolean(cropPending)}
          npcName={cropPending.npc.name}
          imageDataUrl={cropPending.imageDataUrl}
          accentColor={cropPending.accentColor}
          saving={uploadingPhotoNpcId === cropPending.npc.id}
          onCancel={() => {
            if (!uploadingPhotoNpcId) {
              setCropPending(null);
            }
          }}
          onConfirm={handleConfirmCroppedPhoto}
        />
      )}
    </div>
  );
}
