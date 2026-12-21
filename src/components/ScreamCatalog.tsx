import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  Save,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Skull,
  Sparkles,
  Star,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  LiveLobbyCharacter,
  PartyPurchasedSkillDoc,
  PurchasedSkillCurrency,
  ScreamCatalogEntry,
  ScreamCatalogKind,
  deleteScreamCatalogEntry,
  safeHomeBgImageUrl,
  upsertScreamCatalogEntry,
} from '../services/partyService';
import { compressImageFile } from './IconLibrary';

export type ScreamCatalogTab = 'shop' | 'classes' | 'items';
type CurrencyFilter = 'all' | 'money' | 'fame';

interface ScreamCatalogPanelProps {
  mode: 'home' | 'lobby';
  initialTab?: ScreamCatalogTab;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  assignedCharacter?: LiveLobbyCharacter | null;
  allCharacters?: LiveLobbyCharacter[];
  purchasedSkills?: PartyPurchasedSkillDoc[];
  entries: ScreamCatalogEntry[];
  onPurchaseSkill?: (charId: string, skillId: string) => Promise<void>;
  onRefundSkill?: (purchaseId: string) => Promise<void>;
}

interface ScreamZoomImage {
  title: string;
  subtitle?: string;
  imageUrl: string;
}

interface ScreamEditorDraft {
  id?: string;
  kind: ScreamCatalogKind;
  name: string;
  subtitle: string;
  description: string;
  currency: PurchasedSkillCurrency;
  cost: number;
  attributes: string;
  passive: string;
  weakness: string;
  exclusiveSkillName: string;
  exclusiveSkillDesc: string;
  exclusiveSkillCurrency: PurchasedSkillCurrency;
  exclusiveSkillCost: number;
  imageUrl: string;
  sortOrder: number;
}

function emptyDraft(kind: ScreamCatalogKind, nextSortOrder: number): ScreamEditorDraft {
  return {
    kind,
    name: '',
    subtitle: '',
    description: '',
    currency: kind === 'class' ? 'fame' : 'money',
    cost: 0,
    attributes: '',
    passive: '',
    weakness: '',
    exclusiveSkillName: '',
    exclusiveSkillDesc: '',
    exclusiveSkillCurrency: 'fame',
    exclusiveSkillCost: 0,
    imageUrl: '',
    sortOrder: nextSortOrder,
  };
}

function entryToDraft(entry: ScreamCatalogEntry): ScreamEditorDraft {
  return {
    id: entry.id,
    kind: entry.kind,
    name: entry.name,
    subtitle: entry.subtitle || '',
    description: entry.description || '',
    currency: entry.currency === 'fame' ? 'fame' : 'money',
    cost: entry.cost ?? 0,
    attributes: entry.attributes || '',
    passive: entry.passive || '',
    weakness: entry.weakness || '',
    exclusiveSkillName: entry.exclusiveSkillName || '',
    exclusiveSkillDesc: entry.exclusiveSkillDesc || '',
    exclusiveSkillCurrency: entry.exclusiveSkillCurrency === 'fame' ? 'fame' : 'money',
    exclusiveSkillCost: entry.exclusiveSkillCost ?? 0,
    imageUrl: entry.imageUrl || '',
    sortOrder: entry.sortOrder ?? 0,
  };
}

async function compressScreamCatalogPhoto(file: File): Promise<string> {
  const attempts: Array<[number, number]> = [
    [1080, 0.8],
    [900, 0.72],
    [760, 0.65],
    [640, 0.56],
    [520, 0.48],
    [400, 0.4],
  ];
  for (const [dim, quality] of attempts) {
    const dataUrl = await compressImageFile(file, dim, quality);
    if (dataUrl.length <= 370000) {
      return dataUrl;
    }
  }
  throw new Error('A imagem ficou muito pesada. Escolha uma foto menor.');
}

function tabToKind(tab: ScreamCatalogTab): ScreamCatalogKind {
  if (tab === 'classes') return 'class';
  if (tab === 'items') return 'item';
  return 'skill';
}

function kindToTab(kind: ScreamCatalogKind): ScreamCatalogTab {
  if (kind === 'class') return 'classes';
  if (kind === 'item') return 'items';
  return 'shop';
}

function kindLabel(kind: ScreamCatalogKind): string {
  if (kind === 'class') return 'Classe';
  if (kind === 'item') return 'Item';
  return 'Habilidade';
}

export function ScreamCatalogPanel({
  mode,
  initialTab = 'shop',
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  assignedCharacter = null,
  allCharacters = [],
  purchasedSkills = [],
  entries,
  onPurchaseSkill,
  onRefundSkill,
}: ScreamCatalogPanelProps) {
  const isLobby = mode === 'lobby';
  const [activeTab, setActiveTab] = useState<ScreamCatalogTab | null>(
    mode === 'lobby' ? null : initialTab,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>('all');
  const [busySkillId, setBusySkillId] = useState<string | null>(null);
  const [busyRefundId, setBusyRefundId] = useState<string | null>(null);
  const [showGmPurchases, setShowGmPurchases] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<ScreamZoomImage | null>(null);

  // GM inline editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ScreamEditorDraft>(() => emptyDraft('skill', 10));
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [savingEntry, setSavingEntry] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'home') {
      setActiveTab(initialTab);
    }
  }, [initialTab, mode]);

  const skillsList = useMemo(
    () => entries.filter((e) => e.kind === 'skill'),
    [entries],
  );
  const classesList = useMemo(
    () => entries.filter((e) => e.kind === 'class'),
    [entries],
  );
  const itemsList = useMemo(
    () => entries.filter((e) => e.kind === 'item'),
    [entries],
  );

  const tabMeta: Record<ScreamCatalogTab, { title: string; subtitle: string }> = {
    shop: {
      title: `Habilidades (${skillsList.length})`,
      subtitle: isLobby
        ? 'Busque habilidades de Scream e compre com $ Dinheiro ou ★ Fama'
        : 'Consulta das habilidades cadastradas para o universo Scream',
    },
    classes: {
      title: `Classes (${classesList.length})`,
      subtitle: 'Arquétipos de Woodsboro, atributos, passivas e fraquezas',
    },
    items: {
      title: `Itens (${itemsList.length})`,
      subtitle: 'Cartas e fotos dos itens do RPG (toque para ampliar)',
    },
  };

  const myCharId = assignedCharacter?.id ?? '';
  const myMoney = assignedCharacter?.money ?? 0;
  const myFame = assignedCharacter?.fame ?? 0;

  const ownedSkillIds = useMemo(() => {
    const set = new Set<string>();
    if (!myCharId) return set;
    for (const ps of purchasedSkills) {
      if (ps.charId === myCharId) {
        set.add(ps.skillId);
      }
    }
    return set;
  }, [purchasedSkills, myCharId]);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skillsList.filter((item) => {
      if (currencyFilter !== 'all' && item.currency !== currencyFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [skillsList, searchQuery, currencyFilter]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return classesList;
    return classesList.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.passive.toLowerCase().includes(q),
    );
  }, [classesList, searchQuery]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return itemsList;
    return itemsList.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.subtitle.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q),
    );
  }, [itemsList, searchQuery]);

  const openCreateEditor = (kind: ScreamCatalogKind) => {
    const countForKind = entries.filter((e) => e.kind === kind).length;
    setDraft(emptyDraft(kind, (countForKind + 1) * 10));
    setImageUrlDraft('');
    setEditorError(null);
    setActiveTab(kindToTab(kind));
    setEditorOpen(true);
  };

  const openEditEditor = (entry: ScreamCatalogEntry) => {
    setDraft(entryToDraft(entry));
    setImageUrlDraft(entry.imageUrl?.startsWith('https://') ? entry.imageUrl : '');
    setEditorError(null);
    setActiveTab(kindToTab(entry.kind));
    setEditorOpen(true);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditorError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressScreamCatalogPhoto(file);
      setDraft((prev) => ({ ...prev, imageUrl: compressed }));
      setImageUrlDraft('');
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Não foi possível carregar a foto.',
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleApplyImageUrl = () => {
    setEditorError(null);
    const trimmed = imageUrlDraft.trim();
    if (!trimmed) {
      setDraft((prev) => ({ ...prev, imageUrl: '' }));
      return;
    }
    const safe = safeHomeBgImageUrl(trimmed);
    if (!safe || !safe.startsWith('https://')) {
      setEditorError('Use um link válido começando com https:// (sem espaços).');
      return;
    }
    setDraft((prev) => ({ ...prev, imageUrl: safe }));
  };

  const handleSaveEntry = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin) return;
    setEditorError(null);
    if (!draft.name.trim()) {
      setEditorError('Informe o nome antes de salvar.');
      return;
    }
    setSavingEntry(true);
    try {
      await upsertScreamCatalogEntry(draft);
      setEditorOpen(false);
      setActiveTab(kindToTab(draft.kind));
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Erro ao salvar no catálogo de Scream.',
      );
    } finally {
      setSavingEntry(false);
    }
  };

  const handleDeleteEntry = async (entry: ScreamCatalogEntry) => {
    if (!isGlobalAdmin) return;
    setDeletingId(entry.id);
    try {
      await deleteScreamCatalogEntry(entry.id);
      if (draft.id === entry.id) {
        setEditorOpen(false);
      }
    } finally {
      setDeletingId((cur) => (cur === entry.id ? null : cur));
    }
  };

  const handleBuy = async (skillId: string) => {
    if (!isLobby || !assignedCharacter || !onPurchaseSkill) return;
    setBusySkillId(skillId);
    try {
      await onPurchaseSkill(assignedCharacter.id, skillId);
    } finally {
      setBusySkillId((cur) => (cur === skillId ? null : cur));
    }
  };

  const handleRefund = async (purchaseId: string) => {
    if (!isGlobalAdmin || !onRefundSkill) return;
    setBusyRefundId(purchaseId);
    try {
      await onRefundSkill(purchaseId);
    } finally {
      setBusyRefundId((cur) => (cur === purchaseId ? null : cur));
    }
  };

  const renderBuyAction = (
    skillId: string,
    cost: number,
    currency: PurchasedSkillCurrency,
  ) => {
    if (!isLobby) return null;

    const alreadyOwned = ownedSkillIds.has(skillId);
    if (alreadyOwned) {
      return (
        <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-300 whitespace-nowrap">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Adquirida
        </span>
      );
    }

    if (!currentUserId) {
      return (
        <span
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-[11px] font-semibold whitespace-nowrap"
          style={{
            borderColor: 'var(--theme-border)',
            color: 'var(--theme-text-muted)',
          }}
        >
          <Lock className="h-3 w-3" aria-hidden="true" />
          Entre na conta
        </span>
      );
    }

    if (!assignedCharacter) {
      return (
        <span
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-[11px] font-semibold whitespace-nowrap"
          style={{
            borderColor: 'var(--theme-border)',
            color: 'var(--theme-text-muted)',
          }}
        >
          <Lock className="h-3 w-3" aria-hidden="true" />
          Sem personagem
        </span>
      );
    }

    if (!lobbyOpen) {
      return (
        <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/35 bg-red-500/10 px-3 text-[11px] font-semibold text-red-300 whitespace-nowrap">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Lobby fechado
        </span>
      );
    }

    const available = currency === 'money' ? myMoney : myFame;
    const canAfford = available >= cost;
    const isBusy = busySkillId === skillId;

    return (
      <button
        type="button"
        disabled={!canAfford || isBusy || busySkillId !== null}
        onClick={() => void handleBuy(skillId)}
        className={`touch-btn flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] px-3.5 text-xs font-bold tabular-nums whitespace-nowrap transition-transform active:scale-95 ${
          canAfford
            ? 'theme-btn-primary'
            : 'border opacity-55 cursor-not-allowed'
        }`}
        style={
          !canAfford
            ? {
                backgroundColor: 'var(--theme-surface-inset)',
                borderColor: 'var(--theme-border)',
                color: 'var(--theme-text-muted)',
              }
            : undefined
        }
      >
        {isBusy ? (
          <span>Comprando...</span>
        ) : canAfford ? (
          <span>
            {cost === 0
              ? 'Pegar Grátis'
              : `Comprar · ${currency === 'money' ? `$${cost}` : `★${cost}`}`}
          </span>
        ) : (
          <span>Saldo insuficiente</span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Consulta Bar (closed by default in lobby) */}
      <div className={isLobby ? 'theme-card p-3.5 sm:p-4 space-y-3' : 'space-y-3'}>
        {isLobby && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                className="theme-heading flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider"
                style={{ color: 'var(--theme-text)' }}
              >
                <Skull className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
                Consulta RPG de Scream
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                {activeTab
                  ? `Aberta: ${tabMeta[activeTab].title} · toque novamente ou em Fechar para recolher`
                  : 'Escolha uma página abaixo para abrir e consultar.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isGlobalAdmin && purchasedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowGmPurchases((prev) => !prev)}
                  className="touch-btn theme-btn-ghost flex min-h-[38px] items-center justify-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <Users className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>
                    {showGmPurchases
                      ? 'Ocultar compradas'
                      : `Compradas (${purchasedSkills.length})`}
                  </span>
                </button>
              )}
              {activeTab && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(null);
                    setEditorOpen(false);
                  }}
                  className="touch-btn flex min-h-[38px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-3 text-xs font-bold text-red-100 whitespace-nowrap hover:bg-red-500/25"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Fechar
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3-Tab Switcher (Habilidades / Classes / Itens — NO Gangs) + GM Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div
            className="grid w-full sm:max-w-lg grid-cols-3 gap-2 rounded-[var(--theme-radius-sm)] border p-1.5"
            style={{
              backgroundColor: 'var(--theme-surface-inset)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'shop' ? null : 'shop'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-2.5 text-xs font-bold transition-colors"
              style={
                activeTab === 'shop'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : { color: 'var(--theme-text-muted)' }
              }
            >
              <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Habilidades ({skillsList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'classes' ? null : 'classes'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-2.5 text-xs font-bold transition-colors"
              style={
                activeTab === 'classes'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : { color: 'var(--theme-text-muted)' }
              }
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Classes ({classesList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'items' ? null : 'items'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-2.5 text-xs font-bold transition-colors"
              style={
                activeTab === 'items'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : { color: 'var(--theme-text-muted)' }
              }
            >
              <ScrollText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Itens ({itemsList.length})</span>
            </button>
          </div>

          {isGlobalAdmin && (
            <button
              type="button"
              onClick={() => openCreateEditor(tabToKind(activeTab ?? 'shop'))}
              className="touch-btn flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/50 bg-red-600/20 px-4 text-xs font-extrabold text-red-100 hover:bg-red-600/30 whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Adicionar {kindLabel(tabToKind(activeTab ?? 'shop'))}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* GM Purchased Log in Lobby */}
      {isLobby && isGlobalAdmin && showGmPurchases && (
        <div className="theme-card p-4 space-y-2.5 border border-amber-400/35">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Habilidades Compradas na Mesa ({purchasedSkills.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowGmPurchases(false)}
              className="text-[11px] font-semibold underline cursor-pointer"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Fechar lista
            </button>
          </div>
          {purchasedSkills.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Nenhuma habilidade foi comprada ainda.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {purchasedSkills.map((ps) => {
                const char = allCharacters.find((c) => c.id === ps.charId);
                return (
                  <div
                    key={ps.id}
                    className="theme-card-inset flex items-center justify-between gap-2 p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{ps.skillName}</p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                        {char?.name || 'Personagem'} · {ps.currency === 'money' ? `$${ps.cost}` : `★${ps.cost}`}
                      </p>
                    </div>
                    {onRefundSkill && (
                      <button
                        type="button"
                        disabled={busyRefundId === ps.id}
                        onClick={() => void handleRefund(ps.id)}
                        className="touch-btn flex h-8 shrink-0 items-center gap-1 rounded-md border border-red-400/40 bg-red-500/15 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-500/25 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        {busyRefundId === ps.id ? '...' : 'Estornar'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GM Inline Create / Edit Panel */}
      {isGlobalAdmin && editorOpen && (
        <form
          onSubmit={(e) => void handleSaveEntry(e)}
          className="theme-card p-4 sm:p-5 space-y-4 border border-red-500/50"
          style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        >
          <div className="flex items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--theme-divider)' }}>
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
              <h3 className="theme-heading text-sm font-extrabold uppercase tracking-wide truncate">
                {draft.id ? `Editar ${kindLabel(draft.kind)}` : `Novo Cadastro no RPG de Scream`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="Fechar editor"
              className="touch-btn theme-btn-ghost flex h-9 w-9 shrink-0 items-center justify-center"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Kind selector */}
          <div className="grid grid-cols-3 gap-1.5 rounded-[var(--theme-radius-sm)] border p-1" style={{ backgroundColor: 'var(--theme-surface-inset)', borderColor: 'var(--theme-border)' }}>
            {(['skill', 'class', 'item'] as ScreamCatalogKind[]).map((k) => (
              <button
                key={k}
                type="button"
                disabled={Boolean(draft.id)}
                onClick={() => setDraft((prev) => ({ ...prev, kind: k }))}
                className="min-h-[38px] rounded-[calc(var(--theme-radius-sm)-4px)] text-xs font-bold transition-colors disabled:opacity-65 cursor-pointer"
                style={
                  draft.kind === k
                    ? { backgroundColor: '#dc2626', color: '#ffffff' }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                {kindLabel(k)}
              </button>
            ))}
          </div>

          {editorError && (
            <div role="alert" className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs text-red-100">
              {editorError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Nome *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.name}
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                placeholder={
                  draft.kind === 'class'
                    ? 'Ex: Sobrevivente Final Girl'
                    : draft.kind === 'item'
                      ? 'Ex: Faca Buck 120'
                      : 'Ex: Sexto Sentido de Woodsboro'
                }
                className="theme-input h-11 w-full px-3 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                {draft.kind === 'skill'
                  ? 'Categoria / Tag'
                  : draft.kind === 'class'
                    ? 'Subtítulo / Arquétipo'
                    : 'Tipo do Item / Raridade'}
              </label>
              <input
                type="text"
                maxLength={80}
                value={draft.subtitle}
                onChange={(e) => setDraft((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder={
                  draft.kind === 'skill'
                    ? 'Ex: Furtividade, Combate, Sobrevivência'
                    : draft.kind === 'class'
                      ? 'Ex: Investigadora Implacável'
                      : 'Ex: Arma Branca · Dano 2d6'
                }
                className="theme-input h-11 w-full px-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
              Descrição / Efeitos
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={draft.description}
              onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva o efeito, regra, dano ou história..."
              className="theme-input w-full px-3 py-2 text-sm resize-y"
            />
          </div>

          {draft.kind === 'skill' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                  Moeda
                </label>
                <select
                  value={draft.currency}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      currency: e.target.value === 'fame' ? 'fame' : 'money',
                    }))
                  }
                  className="theme-input h-11 w-full px-3 text-sm font-semibold"
                >
                  <option value="money">$ Dinheiro</option>
                  <option value="fame">★ Fama</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                  Preço (0 = grátis)
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={draft.cost}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      cost: Math.max(0, Math.min(999, Number(e.target.value) || 0)),
                    }))
                  }
                  className="theme-input h-11 w-full px-3 text-sm font-mono tabular-nums"
                />
              </div>
              <div className="space-y-1 col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                  Ordem
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={draft.sortOrder}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      sortOrder: Math.max(0, Math.min(10000, Number(e.target.value) || 0)),
                    }))
                  }
                  className="theme-input h-11 w-full px-3 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
          )}

          {draft.kind === 'class' && (
            <div className="space-y-3 rounded-[var(--theme-radius-sm)] border p-3.5" style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-surface-inset)' }}>
              <div className="space-y-1">
                <label className="block text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                  Atributos Base (resumo)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={draft.attributes}
                  onChange={(e) => setDraft((prev) => ({ ...prev, attributes: e.target.value }))}
                  placeholder="Ex: Furtividade +3 · Coragem +2 · Força +1"
                  className="theme-input h-11 w-full px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-emerald-300">
                    Passiva da Classe
                  </label>
                  <textarea
                    rows={2}
                    maxLength={360}
                    value={draft.passive}
                    onChange={(e) => setDraft((prev) => ({ ...prev, passive: e.target.value }))}
                    placeholder="Bônus permanente..."
                    className="theme-input w-full px-3 py-2 text-xs resize-y"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-red-300">
                    Desvantagem / Fraqueza
                  </label>
                  <textarea
                    rows={2}
                    maxLength={360}
                    value={draft.weakness}
                    onChange={(e) => setDraft((prev) => ({ ...prev, weakness: e.target.value }))}
                    placeholder="Ponto fraco..."
                    className="theme-input w-full px-3 py-2 text-xs resize-y"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--theme-divider)' }}>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Habilidade Exclusiva Comprável (opcional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.exclusiveSkillName}
                    onChange={(e) => setDraft((prev) => ({ ...prev, exclusiveSkillName: e.target.value }))}
                    placeholder="Nome da habilidade"
                    className="theme-input h-10 px-3 text-xs sm:col-span-1"
                  />
                  <select
                    value={draft.exclusiveSkillCurrency}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        exclusiveSkillCurrency: e.target.value === 'money' ? 'money' : 'fame',
                      }))
                    }
                    className="theme-input h-10 px-3 text-xs font-semibold"
                  >
                    <option value="fame">★ Fama</option>
                    <option value="money">$ Dinheiro</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={draft.exclusiveSkillCost}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        exclusiveSkillCost: Math.max(0, Math.min(999, Number(e.target.value) || 0)),
                      }))
                    }
                    placeholder="Custo"
                    className="theme-input h-10 px-3 text-xs font-mono tabular-nums"
                  />
                </div>
                <textarea
                  rows={2}
                  maxLength={360}
                  value={draft.exclusiveSkillDesc}
                  onChange={(e) => setDraft((prev) => ({ ...prev, exclusiveSkillDesc: e.target.value }))}
                  placeholder="Descrição da habilidade exclusiva da classe..."
                  className="theme-input w-full px-3 py-2 text-xs resize-y"
                />
              </div>
            </div>
          )}

          {/* Photo upload or HTTPS URL (great for Items & Classes) */}
          <div className="space-y-2.5 rounded-[var(--theme-radius-sm)] border p-3.5" style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-surface-inset)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold" style={{ color: 'var(--theme-text)' }}>
                Foto / Carta Visual (opcional)
              </span>
              <div className="flex items-center gap-2">
                <label className="touch-btn theme-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs font-bold cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingPhoto ? 'Otimizando...' : 'Subir Foto'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingPhoto || savingEntry}
                    onChange={(e) => void handlePhotoUpload(e)}
                  />
                </label>
                {draft.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, imageUrl: '' }));
                      setImageUrlDraft('');
                    }}
                    className="touch-btn theme-btn-ghost min-h-[38px] px-2.5 text-xs font-semibold text-red-300"
                  >
                    Remover
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlDraft}
                onChange={(e) => setImageUrlDraft(e.target.value)}
                placeholder="Ou cole um link https://..."
                className="theme-input h-10 flex-1 px-3 text-xs"
              />
              <button
                type="button"
                onClick={handleApplyImageUrl}
                className="touch-btn theme-btn-ghost min-h-[40px] px-3 text-xs font-bold whitespace-nowrap"
              >
                Aplicar Link
              </button>
            </div>

            {draft.imageUrl && (
              <div className="overflow-hidden rounded-[var(--theme-radius-sm)] border bg-black/50 max-h-44 flex items-center justify-center" style={{ borderColor: 'var(--theme-border)' }}>
                <img
                  src={draft.imageUrl}
                  alt="Prévia"
                  referrerPolicy="no-referrer"
                  className="max-h-44 w-auto object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={savingEntry}
              onClick={() => setEditorOpen(false)}
              className="touch-btn theme-btn-ghost min-h-[44px] px-4 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingEntry || uploadingPhoto}
              className="touch-btn flex min-h-[44px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] bg-red-600 px-5 text-xs font-extrabold text-white hover:bg-red-500 disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {savingEntry ? 'Salvando...' : 'Salvar no Catálogo'}
            </button>
          </div>
        </form>
      )}

      {/* Active Tab Body */}
      {activeTab && (
        <div className={isLobby ? 'theme-card p-3.5 sm:p-5 space-y-4' : 'space-y-4'}>
          {isLobby && (
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <div>
                <h3 className="theme-heading text-base font-extrabold tracking-wide">
                  {tabMeta[activeTab].title}
                </h3>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {tabMeta[activeTab].subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="touch-btn flex min-h-[38px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-3 text-xs font-bold text-red-100 whitespace-nowrap hover:bg-red-500/25"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Fechar {tabMeta[activeTab].title}
              </button>
            </div>
          )}

          {/* Search bar across tabs */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--theme-text-muted)' }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar no RPG de Scream..."
                className="theme-input h-11 w-full pr-3 pl-9 text-sm"
              />
            </div>

            {activeTab === 'shop' && (
              <div
                className="flex items-center gap-1 rounded-[var(--theme-radius-sm)] border p-1 shrink-0"
                style={{
                  backgroundColor: 'var(--theme-surface-inset)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                {(['all', 'money', 'fame'] as CurrencyFilter[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrencyFilter(cur)}
                    className="min-h-[36px] rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold cursor-pointer"
                    style={
                      currencyFilter === cur
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                          }
                        : { color: 'var(--theme-text-muted)' }
                    }
                  >
                    {cur === 'all' ? 'Todas' : cur === 'money' ? '$ Dinheiro' : '★ Fama'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'shop' && (
            filteredSkills.length === 0 ? (
              <div className="theme-card-inset p-6 text-center space-y-2">
                <p className="text-sm font-bold">
                  Nenhuma habilidade cadastrada ainda no RPG de Scream.
                </p>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {isGlobalAdmin
                    ? 'Toque em "Adicionar Habilidade" acima ou envie as fotos no chat para cadastrar todas de uma vez.'
                    : 'O Mestre ainda está montando as habilidades de Woodsboro.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredSkills.map((skill) => {
                  const sku = `scream_skill_${skill.id}`;
                  const owned = ownedSkillIds.has(sku);
                  return (
                    <div
                      key={skill.id}
                      className="theme-card-inset flex flex-col justify-between gap-3 p-3.5 border"
                      style={{
                        borderColor: owned
                          ? 'rgba(52, 211, 153, 0.55)'
                          : 'var(--theme-border)',
                      }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="theme-heading text-sm font-extrabold tracking-wide">
                              {skill.name}
                            </h4>
                            {skill.subtitle && (
                              <p className="text-[11px] font-semibold text-red-300">
                                {skill.subtitle}
                              </p>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-amber-300 tabular-nums shrink-0">
                            {skill.currency === 'money' ? (
                              <Coins className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                            ) : (
                              <Star className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                            )}
                            {skill.cost === 0
                              ? 'Grátis'
                              : skill.currency === 'money'
                                ? `$${skill.cost}`
                                : `★${skill.cost}`}
                          </span>
                        </div>

                        {skill.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomedImage({
                                title: skill.name,
                                subtitle: skill.subtitle,
                                imageUrl: skill.imageUrl,
                              })
                            }
                            className="w-full overflow-hidden rounded-[var(--theme-radius-sm)] bg-black/40 max-h-40"
                          >
                            <img
                              src={skill.imageUrl}
                              alt={skill.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-auto max-h-40 w-full object-contain"
                            />
                          </button>
                        )}

                        {skill.description && (
                          <p
                            className="text-xs leading-relaxed whitespace-pre-line"
                            style={{ color: 'var(--theme-text-secondary)' }}
                          >
                            {skill.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: 'var(--theme-divider)' }}>
                        {isGlobalAdmin ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditEditor(skill)}
                              className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-[11px] font-bold"
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Editar
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === skill.id}
                              onClick={() => void handleDeleteEntry(skill)}
                              className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/35 bg-red-500/10 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              Excluir
                            </button>
                          </div>
                        ) : (
                          <span />
                        )}

                        {isLobby && renderBuyAction(sku, skill.cost, skill.currency)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'classes' && (
            filteredClasses.length === 0 ? (
              <div className="theme-card-inset p-6 text-center space-y-2">
                <p className="text-sm font-bold">
                  Nenhuma classe cadastrada ainda no RPG de Scream.
                </p>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {isGlobalAdmin
                    ? 'Toque em "Adicionar Classe" acima ou envie as fotos das classes no chat.'
                    : 'O Mestre ainda está cadastrando as classes de Scream.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredClasses.map((cls) => {
                  const classSkillSku = `scream_class_${cls.id}`;
                  const hasExclusive = Boolean(cls.exclusiveSkillName.trim());
                  return (
                    <div
                      key={cls.id}
                      className="theme-card-inset p-4 space-y-3 border border-red-500/35"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        {cls.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomedImage({
                                title: cls.name,
                                subtitle: cls.subtitle,
                                imageUrl: cls.imageUrl,
                              })
                            }
                            className="lg:col-span-4 group relative w-full overflow-hidden rounded-[var(--theme-radius-sm)] border bg-black/45 text-left"
                            style={{ borderColor: 'var(--theme-border)' }}
                          >
                            <img
                              src={cls.imageUrl}
                              alt={cls.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-auto max-h-72 w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                            />
                            <span className="absolute right-2 bottom-2 rounded-md border border-white/20 bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                              Ampliar
                            </span>
                          </button>
                        )}

                        <div className={`${cls.imageUrl ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3`}>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="theme-heading text-lg font-extrabold tracking-wide text-red-200">
                                {cls.name}
                              </h4>
                              {cls.subtitle && (
                                <p className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                                  {cls.subtitle}
                                </p>
                              )}
                            </div>

                            {isGlobalAdmin && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditEditor(cls)}
                                  className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-[11px] font-bold"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingId === cls.id}
                                  onClick={() => void handleDeleteEntry(cls)}
                                  className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/35 bg-red-500/10 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  Excluir
                                </button>
                              </div>
                            )}
                          </div>

                          {cls.description && (
                            <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--theme-text-secondary)' }}>
                              {cls.description}
                            </p>
                          )}

                          {cls.attributes && (
                            <div className="rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-semibold" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                              <span className="uppercase tracking-wider text-[10px] mr-2" style={{ color: 'var(--theme-text-muted)' }}>
                                Atributos:
                              </span>
                              <span>{cls.attributes}</span>
                            </div>
                          )}

                          {(cls.passive || cls.weakness) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {cls.passive && (
                                <div className="rounded-[var(--theme-radius-sm)] border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs space-y-1">
                                  <p className="flex items-center gap-1 font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                    Passiva
                                  </p>
                                  <p className="leading-relaxed text-emerald-100 whitespace-pre-line">
                                    {cls.passive}
                                  </p>
                                </div>
                              )}
                              {cls.weakness && (
                                <div className="rounded-[var(--theme-radius-sm)] border border-red-400/35 bg-red-500/10 p-3 text-xs space-y-1">
                                  <p className="flex items-center gap-1 font-bold text-red-300 uppercase tracking-wider text-[11px]">
                                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                                    Fraqueza
                                  </p>
                                  <p className="leading-relaxed text-red-100 whitespace-pre-line">
                                    {cls.weakness}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {hasExclusive && (
                            <div
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--theme-radius-sm)] border p-3"
                              style={{
                                backgroundColor: 'var(--theme-surface)',
                                borderColor: ownedSkillIds.has(classSkillSku)
                                  ? 'rgba(52, 211, 153, 0.55)'
                                  : 'rgba(220, 38, 38, 0.45)',
                              }}
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-extrabold tracking-wide">
                                    {cls.exclusiveSkillName}
                                  </span>
                                  <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                                    · {cls.exclusiveSkillCurrency === 'money' ? `$${cls.exclusiveSkillCost}` : `★${cls.exclusiveSkillCost}`}
                                  </span>
                                </div>
                                {cls.exclusiveSkillDesc && (
                                  <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                                    {cls.exclusiveSkillDesc}
                                  </p>
                                )}
                              </div>

                              {isLobby &&
                                renderBuyAction(
                                  classSkillSku,
                                  cls.exclusiveSkillCost,
                                  cls.exclusiveSkillCurrency,
                                )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {activeTab === 'items' && (
            filteredItems.length === 0 ? (
              <div className="theme-card-inset p-6 text-center space-y-2">
                <p className="text-sm font-bold">
                  Nenhum item cadastrado ainda no RPG de Scream.
                </p>
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  {isGlobalAdmin
                    ? 'Toque em "Adicionar Item" acima ou envie as fotos aqui no chat para cadastrar todos de uma vez.'
                    : 'O Mestre ainda está cadastrando os itens de Scream.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="theme-card-inset flex flex-col justify-between gap-2.5 overflow-hidden p-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="theme-heading text-sm font-extrabold tracking-wide truncate">
                            {item.name}
                          </h4>
                          {item.subtitle && (
                            <p className="text-[11px] font-semibold text-red-300 truncate">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        {item.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomedImage({
                                title: item.name,
                                subtitle: item.subtitle,
                                imageUrl: item.imageUrl,
                              })
                            }
                            className="text-[11px] font-semibold shrink-0 underline cursor-pointer"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            Ampliar
                          </button>
                        )}
                      </div>

                      {item.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomedImage({
                              title: item.name,
                              subtitle: item.subtitle,
                              imageUrl: item.imageUrl,
                            })
                          }
                          className="group w-full overflow-hidden rounded-[var(--theme-radius-sm)] bg-black/45"
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-auto max-h-60 w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                          />
                        </button>
                      )}

                      {item.description && (
                        <p
                          className="text-xs leading-relaxed whitespace-pre-line"
                          style={{ color: 'var(--theme-text-secondary)' }}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>

                    {isGlobalAdmin && (
                      <div className="flex items-center justify-end gap-1.5 border-t pt-2" style={{ borderColor: 'var(--theme-divider)' }}>
                        <button
                          type="button"
                          onClick={() => openEditEditor(item)}
                          className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-[11px] font-bold"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDeleteEntry(item)}
                          className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/35 bg-red-500/10 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Excluir
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {isLobby && (
            <div
              className="flex justify-end border-t pt-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="touch-btn flex min-h-[40px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-4 text-xs font-bold text-red-100 whitespace-nowrap hover:bg-red-500/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Fechar {tabMeta[activeTab].title}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lightbox for zoomed photos */}
      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.title}
          onClick={() => setZoomedImage(null)}
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col gap-2.5 rounded-[var(--theme-radius)] border p-3 sm:p-4"
            style={{
              backgroundColor: 'var(--theme-surface-elevated)',
              borderColor: 'var(--theme-border-strong)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="theme-heading text-sm sm:text-base font-extrabold truncate">
                  {zoomedImage.title}
                </h3>
                {zoomedImage.subtitle && (
                  <p className="text-xs text-red-300 truncate">{zoomedImage.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                aria-label="Fechar imagem ampliada"
                className="touch-btn theme-btn-ghost flex h-9 w-9 shrink-0 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto rounded-[var(--theme-radius-sm)] bg-black/50">
              <img
                src={zoomedImage.imageUrl}
                alt={zoomedImage.title}
                referrerPolicy="no-referrer"
                className="mx-auto h-auto max-h-[78dvh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ScreamHomeModalProps {
  open: boolean;
  initialTab?: ScreamCatalogTab;
  isGlobalAdmin?: boolean;
  entries: ScreamCatalogEntry[];
  onClose: () => void;
}

export function ScreamHomeModal({
  open,
  initialTab = 'shop',
  isGlobalAdmin = false,
  entries,
  onClose,
}: ScreamHomeModalProps) {
  if (!open) return null;

  const skillCount = entries.filter((e) => e.kind === 'skill').length;
  const classCount = entries.filter((e) => e.kind === 'class').length;
  const itemCount = entries.filter((e) => e.kind === 'item').length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scream-catalog-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        className="animate-sheet-up relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl sm:rounded-[var(--theme-radius)] border border-red-500/45 shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface)',
        }}
      >
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 shrink-0"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-red-500/45 bg-red-600/20 text-red-300">
              <Skull className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="scream-catalog-modal-title"
                className="theme-heading text-sm sm:text-base font-extrabold tracking-wide truncate"
              >
                RPG DE SCREAM — CATÁLOGO &amp; LOJA
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {skillCount} habilidades · {classCount} classes · {itemCount} itens (sem gangues)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar catálogo de Scream"
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <ScreamCatalogPanel
            mode="home"
            initialTab={initialTab}
            isGlobalAdmin={isGlobalAdmin}
            entries={entries}
          />
        </div>
      </div>
    </div>
  );
}
