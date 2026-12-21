import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Footprints,
  Lock,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Swords,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  RPG_CLASSES,
  RPG_GANGS,
  RPG_GANGS_BY_ID,
  RPG_ITEM_SHEETS,
  RpgClassId,
  RpgGangId,
  RpgItemSheetImage,
  SKILL_CATEGORY_META,
  SKILL_SHOP_ITEMS,
  SkillCategoryId,
  VALID_GANG_IDS,
} from '../data/escolaBiblicaCatalog';
import {
  LiveLobbyCharacter,
  PartyPurchasedSkillDoc,
  UserPresenceProfile,
  safeProfilePhotoUrl,
} from '../services/partyService';

export type CatalogMainTab = 'shop' | 'classes' | 'items' | 'gangs';
type CurrencyFilter = 'all' | '$' | '★';

interface EscolaBiblicaCatalogPanelProps {
  mode: 'home' | 'lobby';
  initialTab?: CatalogMainTab;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  assignedCharacter?: LiveLobbyCharacter | null;
  assignedPlayerProfile?: UserPresenceProfile | null;
  allCharacters?: LiveLobbyCharacter[];
  purchasedSkills?: PartyPurchasedSkillDoc[];
  onPurchaseSkill?: (charId: string, skillId: string) => Promise<void>;
  onRefundSkill?: (purchaseId: string) => Promise<void>;
  onAssignCharacterGang?: (charId: string, gangId: RpgGangId | '') => Promise<void>;
}

const CATEGORY_ORDER: SkillCategoryId[] = [
  'cura',
  'atributos',
  'combate',
  'detencao',
  'fama_dinheiro',
  'possessao',
  'protecao',
  'diversas',
];

export function EscolaBiblicaCatalogPanel({
  mode,
  initialTab = 'shop',
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  assignedCharacter = null,
  assignedPlayerProfile = null,
  allCharacters = [],
  purchasedSkills = [],
  onPurchaseSkill,
  onRefundSkill,
  onAssignCharacterGang,
}: EscolaBiblicaCatalogPanelProps) {
  const isLobby = mode === 'lobby';
  const [activeTab, setActiveTab] = useState<CatalogMainTab | null>(
    mode === 'lobby' ? null : initialTab,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | 'all'>('all');
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>('all');
  const [selectedClassId, setSelectedClassId] = useState<RpgClassId>('profana');
  const [selectedGangId, setSelectedGangId] = useState<RpgGangId>(() => {
    const g = assignedCharacter?.gangId;
    return g && VALID_GANG_IDS.includes(g as RpgGangId) ? (g as RpgGangId) : 'bullies';
  });
  const [busySkillId, setBusySkillId] = useState<string | null>(null);
  const [busyRefundId, setBusyRefundId] = useState<string | null>(null);
  const [busyGangCharId, setBusyGangCharId] = useState<string | null>(null);
  const [showGmPurchases, setShowGmPurchases] = useState(false);
  const [showGmGangAssign, setShowGmGangAssign] = useState(true);
  const [zoomedSheet, setZoomedSheet] = useState<RpgItemSheetImage | null>(null);

  useEffect(() => {
    if (mode === 'home') {
      setActiveTab(initialTab);
    }
  }, [initialTab, mode]);

  const tabMeta: Record<CatalogMainTab, { title: string; subtitle: string }> = {
    shop: {
      title: 'Habilidades (48)',
      subtitle: isLobby
        ? 'Busque habilidades e compre usando $ Dinheiro ou ★ Fama'
        : 'Consulta das 48 habilidades disponíveis',
    },
    classes: {
      title: 'Classes (5)',
      subtitle: 'Atributos base, passivas, desvantagens e habilidades exclusivas',
    },
    items: {
      title: `Itens (${RPG_ITEM_SHEETS.length})`,
      subtitle: 'Cartas visuais com zoom ao toque',
    },
    gangs: {
      title: `Gangues (${RPG_GANGS.length})`,
      subtitle: 'Facções da escola e habilidades exclusivas de cada gangue',
    },
  };
  const myCharId = assignedCharacter?.id ?? '';
  const myMoney = assignedCharacter?.money ?? 0;
  const myFame = assignedCharacter?.fame ?? 0;
  const myGangId =
    assignedCharacter?.gangId && VALID_GANG_IDS.includes(assignedCharacter.gangId as RpgGangId)
      ? (assignedCharacter.gangId as RpgGangId)
      : '';
  const myGang = myGangId ? RPG_GANGS_BY_ID[myGangId] : null;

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

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SKILL_SHOP_ITEMS.length };
    for (const id of CATEGORY_ORDER) counts[id] = 0;
    for (const item of SKILL_SHOP_ITEMS) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredShopItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SKILL_SHOP_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (currencyFilter !== 'all' && item.currency !== currencyFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        SKILL_CATEGORY_META[item.category].label.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, currencyFilter]);

  const activeClass = useMemo(
    () => RPG_CLASSES.find((c) => c.id === selectedClassId) ?? RPG_CLASSES[0],
    [selectedClassId],
  );

  const activeGang = useMemo(
    () => RPG_GANGS.find((g) => g.id === selectedGangId) ?? RPG_GANGS[0],
    [selectedGangId],
  );

  const assignedPhoto = safeProfilePhotoUrl(assignedPlayerProfile?.avatarPhotoUrl);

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

  const handleAssignGang = async (charId: string, gangId: RpgGangId | '') => {
    if (!isGlobalAdmin || !onAssignCharacterGang) return;
    setBusyGangCharId(charId);
    try {
      await onAssignCharacterGang(charId, gangId);
    } finally {
      setBusyGangCharId((cur) => (cur === charId ? null : cur));
    }
  };

  const renderBuyAction = (
    skillId: string,
    cost: number,
    currency: '$' | '★',
    requiredGangId?: RpgGangId,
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

    if (requiredGangId && myGangId !== requiredGangId) {
      const requiredGangName = RPG_GANGS_BY_ID[requiredGangId]?.name ?? 'esta gangue';
      return (
        <span
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/35 bg-amber-500/10 px-3 text-[11px] font-semibold text-amber-200 whitespace-nowrap"
          title="Somente membros atribuídos pelo Mestre podem comprar habilidades desta gangue."
        >
          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
          {myGangId ? `Exclusiva de ${requiredGangName}` : 'Requer autorização do Mestre'}
        </span>
      );
    }

    const available = currency === '$' ? myMoney : myFame;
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
            Comprar · {currency === '$' ? `$${cost}` : `★${cost}`}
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
      <div
        className={isLobby ? 'theme-card p-3.5 sm:p-4 space-y-3' : ''}
      >
        {isLobby && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="theme-heading text-xs sm:text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text)' }}>
                Consulta do RPG
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                {activeTab ? `Aberta: ${tabMeta[activeTab].title} · toque novamente ou em Fechar para recolher` : 'Escolha uma página abaixo para abrir e consultar.'}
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
                  onClick={() => setActiveTab(null)}
                  className="touch-btn flex min-h-[38px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-3 text-xs font-bold text-red-100 whitespace-nowrap hover:bg-red-500/25"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Fechar
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div
            className="grid w-full sm:max-w-lg grid-cols-2 sm:grid-cols-4 gap-2 rounded-[var(--theme-radius-sm)] border p-1.5"
            style={{
              backgroundColor: 'var(--theme-surface-inset)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'shop' ? null : 'shop'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold transition-colors"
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
              <span className="truncate">Habilidades (48)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'classes' ? null : 'classes'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold transition-colors"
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
              <span className="truncate">Classes (5)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'items' ? null : 'items'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold transition-colors"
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
              <span className="truncate">Itens ({RPG_ITEM_SHEETS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab((cur) => (isLobby && cur === 'gangs' ? null : 'gangs'))}
              className="touch-btn flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold transition-colors"
              style={
                activeTab === 'gangs'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : { color: 'var(--theme-text-muted)' }
              }
            >
              <Swords className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Gangues ({RPG_GANGS.length})</span>
            </button>
          </div>

          {!isLobby && isGlobalAdmin && purchasedSkills.length > 0 && (
            <button
              type="button"
              onClick={() => setShowGmPurchases((prev) => !prev)}
              className="touch-btn theme-btn-ghost flex min-h-[40px] items-center justify-center gap-1.5 px-3.5 text-xs font-bold whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>
                {showGmPurchases
                  ? 'Ocultar compradas da mesa'
                  : `Gerenciar compradas (${purchasedSkills.length})`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Lobby Buyer Status Strip (only when a Consulta page is open) */}
      {isLobby && activeTab !== null && activeTab !== 'items' && (
        <div
          className="theme-card-inset flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5"
          style={
            assignedCharacter
              ? { borderColor: 'var(--theme-accent)' }
              : undefined
          }
        >
          {assignedCharacter ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border"
                  style={{
                    borderColor: 'var(--theme-accent)',
                    backgroundColor: 'var(--theme-surface)',
                  }}
                >
                  {assignedPhoto ? (
                    <img
                      src={assignedPhoto}
                      alt={assignedCharacter.assignedPlayerName || 'Você'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserCheck
                      className="h-4 w-4"
                      style={{ color: 'var(--theme-accent-text)' }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                    Comprando como: {assignedCharacter.name || 'Seu Personagem'}
                    {myGang && (
                      <span className="ml-1.5 font-semibold" style={{ color: myGang.accentColor }}>
                        · {myGang.name}
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {lobbyOpen
                      ? `${ownedSkillIds.size} habilidade${ownedSkillIds.size === 1 ? '' : 's'} adquirida${ownedSkillIds.size === 1 ? '' : 's'} · ${myGang ? `Gangue: ${myGang.name}` : 'Sem gangue vinculada'}`
                      : 'Lobby encerrado · Compras pausadas até o Mestre reabrir'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono text-sm font-bold tabular-nums shrink-0">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Coins className="h-4 w-4" aria-hidden="true" />
                  $ {myMoney}
                </span>
                <span className="inline-flex items-center gap-1.5 text-purple-300">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  ★ {myFame}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isGlobalAdmin
                  ? 'Visão do Mestre: vincule um jogador a um personagem no grupo para que ele possa comprar habilidades com Dinheiro ($) ou Fama (★).'
                  : 'Você ainda não está vinculado a um personagem neste lobby. Aguarde o Mestre vincular sua conta para comprar habilidades.'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Optional GM Purchased Skills Management Panel (for quick refund/audit in Lobby) */}
      {isLobby && isGlobalAdmin && showGmPurchases && purchasedSkills.length > 0 && (
        <div className="theme-card-inset p-3.5 space-y-2.5 border border-amber-400/35">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200">
              Habilidades compradas na mesa ({purchasedSkills.length})
            </h3>
            <span className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
              Remover devolve o saldo ao personagem
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {purchasedSkills.map((ps) => {
              const char = allCharacters.find((c) => c.id === ps.charId);
              const costLabel = ps.currency === 'fame' ? `★${ps.cost}` : `$${ps.cost}`;
              return (
                <div
                  key={ps.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--theme-surface)',
                    borderColor: 'var(--theme-border)',
                  }}
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                      {ps.skillName}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      {char?.name || 'Personagem'} · {ps.categoryLabel} · {costLabel}
                    </p>
                  </div>
                  {onRefundSkill && (
                    <button
                      type="button"
                      disabled={busyRefundId === ps.id}
                      onClick={() => void handleRefund(ps.id)}
                      className="touch-btn flex h-8 shrink-0 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-2.5 text-[11px] font-bold text-red-200 hover:bg-red-500/25 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      {busyRefundId === ps.id ? 'Estornando...' : 'Remover e Reembolsar'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Opened Tab Content (null when collapsed in Lobby) */}
      {activeTab !== null && (
        <div className={isLobby ? 'theme-card p-3.5 sm:p-5 space-y-4 border border-white/15' : 'space-y-4'}>
          {isLobby && (
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <div className="min-w-0">
                <h3 className="theme-heading text-base font-extrabold truncate">
                  {tabMeta[activeTab].title}
                </h3>
                <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                  {tabMeta[activeTab].subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                aria-label={`Fechar aba ${tabMeta[activeTab].title}`}
                className="touch-btn flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-3.5 text-xs font-bold text-red-100 whitespace-nowrap hover:bg-red-500/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Fechar página
              </button>
            </div>
          )}

          {/* TAB 1: LOJA DE HABILIDADES (48 SKILLS) */}
          {activeTab === 'shop' ? (
        <div className="space-y-3.5">
          {/* Search + Currency Filter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--theme-text-muted)' }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar habilidade por nome, efeito ou categoria..."
                aria-label="Buscar habilidade"
                className="theme-input min-h-[42px] w-full pl-9 pr-3 text-xs sm:text-sm"
              />
            </div>

            <div
              className="inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border p-1 shrink-0"
              style={{
                backgroundColor: 'var(--theme-surface-inset)',
                borderColor: 'var(--theme-border)',
              }}
            >
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: '$', label: '$ Dinheiro' },
                  { id: '★', label: '★ Fama' },
                ] as { id: CurrencyFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCurrencyFilter(opt.id)}
                  className="touch-btn min-h-[34px] rounded-[calc(var(--theme-radius-sm)-4px)] px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                  style={
                    currencyFilter === opt.id
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                        }
                      : { color: 'var(--theme-text-muted)' }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 8 Color Category Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Categorias de habilidades">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className="touch-btn min-h-[36px] rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
              style={
                selectedCategory === 'all'
                  ? {
                      backgroundColor: 'var(--theme-accent)',
                      borderColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-contrast)',
                    }
                  : {
                      backgroundColor: 'var(--theme-surface-inset)',
                      borderColor: 'var(--theme-border)',
                      color: 'var(--theme-text-muted)',
                    }
              }
            >
              Todas ({categoryCounts.all})
            </button>

            {CATEGORY_ORDER.map((catId) => {
              const meta = SKILL_CATEGORY_META[catId];
              const active = selectedCategory === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(catId)}
                  className="touch-btn min-h-[36px] rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: meta.bgTint,
                          borderColor: meta.accentHex,
                          color: meta.textTint,
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          borderColor: 'var(--theme-border)',
                          color: 'var(--theme-text-muted)',
                        }
                  }
                >
                  {meta.label} ({categoryCounts[catId] ?? 0})
                </button>
              );
            })}
          </div>

          {/* Skills Grid */}
          {filteredShopItems.length === 0 ? (
            <div className="theme-card-inset p-6 text-center text-xs sm:text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              Nenhuma habilidade encontrada para os filtros selecionados.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredShopItems.map((skill) => {
                const cat = SKILL_CATEGORY_META[skill.category];
                const owned = ownedSkillIds.has(skill.id);
                return (
                  <article
                    key={skill.id}
                    className="theme-card-inset flex flex-col justify-between gap-3 p-4 transition-colors"
                    style={{
                      borderColor: owned
                        ? 'rgba(52, 211, 153, 0.55)'
                        : cat.borderTint,
                      background: `linear-gradient(155deg, ${cat.bgTint} 0%, var(--theme-surface-inset) 65%)`,
                    }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="theme-heading text-sm sm:text-base font-extrabold tracking-wide leading-snug">
                            {skill.name}
                          </h3>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold">
                            <span style={{ color: cat.textTint }}>{cat.label}</span>
                            <span aria-hidden="true" style={{ color: 'var(--theme-text-subtle)' }}>·</span>
                            <span style={{ color: 'var(--theme-text-muted)' }}>
                              {skill.currency === '$' ? 'Compra com Dinheiro' : 'Compra com Fama'}
                            </span>
                          </p>
                        </div>

                        <span
                          className={`shrink-0 font-mono text-base font-extrabold tabular-nums ${
                            skill.currency === '★' ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {skill.currency === '$' ? `${skill.cost} $` : `${skill.cost} ★`}
                        </span>
                      </div>

                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--theme-text-secondary)' }}
                      >
                        {skill.description}
                      </p>
                    </div>

                    {isLobby && (
                      <div
                        className="flex items-center justify-end border-t pt-2.5"
                        style={{ borderColor: 'var(--theme-divider)' }}
                      >
                        {renderBuyAction(skill.id, skill.cost, skill.currency)}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === 'classes' ? (
        /* TAB 2: CLASSES (5 CLASSES WITH ART, ATTRIBUTES & CLASS SKILLS) */
        <div className="space-y-4">
          {/* Class Selector Strip */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Escolha uma classe">
            {RPG_CLASSES.map((cls) => {
              const selected = cls.id === activeClass.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedClassId(cls.id)}
                  className="touch-btn min-h-[42px] rounded-[var(--theme-radius-sm)] border px-4 text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 transition-colors"
                  style={
                    selected
                      ? {
                          backgroundColor: `color-mix(in srgb, ${cls.accentColor} 22%, var(--theme-surface-elevated))`,
                          borderColor: cls.accentColor,
                          color: '#ffffff',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          borderColor: 'var(--theme-border)',
                          color: 'var(--theme-text-muted)',
                        }
                  }
                >
                  {cls.name}
                </button>
              );
            })}
          </div>

          {/* Active Class Sheet */}
          <div
            className="theme-card-inset p-4 sm:p-5 space-y-5"
            style={{ borderColor: `color-mix(in srgb, ${activeClass.accentColor} 55%, var(--theme-border))` }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Class Artwork Poster */}
              <div className="lg:col-span-5">
                <div
                  className="relative overflow-hidden rounded-[var(--theme-radius)] border bg-black/40 aspect-[4/5]"
                  style={{ borderColor: `color-mix(in srgb, ${activeClass.accentColor} 45%, var(--theme-border))` }}
                >
                  <img
                    src={activeClass.imageUrl}
                    alt={`Ficha oficial da classe ${activeClass.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Bio, Passive/Disadvantage & 8 Attributes */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      className="theme-heading text-2xl sm:text-3xl font-extrabold tracking-wide"
                      style={{ color: activeClass.accentColor }}
                    >
                      {activeClass.name}
                    </h3>
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums"
                      style={{ color: 'var(--theme-text-secondary)' }}
                    >
                      <Footprints className="h-3.5 w-3.5" style={{ color: activeClass.accentColor }} aria-hidden="true" />
                      Deslocamento: {activeClass.movement}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                    {activeClass.description}
                  </p>
                </div>

                {activeClass.passive && (
                  <div className="rounded-[var(--theme-radius-sm)] border border-emerald-400/40 bg-emerald-500/10 p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-bold text-emerald-300 uppercase tracking-wider">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Habilidade Passiva
                    </p>
                    <p className="mt-1 font-medium text-emerald-100">{activeClass.passive}</p>
                  </div>
                )}

                {activeClass.disadvantage && (
                  <div className="rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/10 p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-bold text-red-300 uppercase tracking-wider">
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      Desvantagem
                    </p>
                    <p className="mt-1 font-medium text-red-100">{activeClass.disadvantage}</p>
                  </div>
                )}

                {/* 8 Attributes */}
                <div className="space-y-2">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Atributos Base da Classe
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {activeClass.attributes.map((attr) => (
                      <div
                        key={attr.name}
                        className="flex items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2"
                        style={{
                          backgroundColor: 'var(--theme-surface)',
                          borderColor: 'var(--theme-border)',
                        }}
                      >
                        <span className="text-[11px] font-bold truncate" style={{ color: 'var(--theme-text-secondary)' }}>
                          {attr.name}
                        </span>
                        <span
                          className="font-mono text-sm font-extrabold tabular-nums shrink-0"
                          style={{ color: activeClass.accentColor }}
                        >
                          {attr.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3 Class Abilities (Purchasable with ★ Fame in Lobby!) */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      Habilidades Exclusivas da Classe (★ Fama)
                    </h4>
                    <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                      {isLobby ? 'Compráveis com ★ Fama' : 'Consulta de habilidades'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {activeClass.skills.map((skill) => {
                      const owned = ownedSkillIds.has(skill.id);
                      return (
                        <div
                          key={skill.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--theme-radius-sm)] border p-3.5"
                          style={{
                            backgroundColor: 'var(--theme-surface)',
                            borderColor: owned
                              ? 'rgba(52, 211, 153, 0.55)'
                              : `color-mix(in srgb, ${activeClass.accentColor} 45%, var(--theme-border))`,
                          }}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h5 className="theme-heading text-sm font-extrabold tracking-wide">
                                {skill.name}
                              </h5>
                              <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums">
                                · ★ {skill.cost}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                              {skill.description}
                            </p>
                          </div>

                          {isLobby && (
                            <div className="shrink-0">
                              {renderBuyAction(skill.id, skill.cost, '★')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'items' ? (
        /* TAB 3: ITENS (7 UPLOADED ITEM SHEET PHOTOS WITH TAP-TO-ZOOM) */
        <div className="space-y-3">
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Toque em qualquer imagem para ampliar e ler com mais facilidade.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {RPG_ITEM_SHEETS.map((sheet) => (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setZoomedSheet(sheet)}
                className="theme-card-inset group flex flex-col gap-2 overflow-hidden p-2.5 text-left transition-colors hover:border-[var(--theme-accent)]"
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="theme-heading text-xs sm:text-sm font-extrabold tracking-wide truncate">
                    {sheet.title}
                  </span>
                  <span
                    className="text-[11px] font-semibold shrink-0"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Ampliar
                  </span>
                </div>
                <div className="w-full overflow-hidden rounded-[var(--theme-radius-sm)] bg-black/40">
                  <img
                    src={sheet.imageUrl}
                    alt={sheet.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-auto w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* TAB 4: GANGUES (8 GANGUES + CONTROLE DO MESTRE + HABILIDADES EXCLUSIVAS) */
        <div className="space-y-4">
          {/* GM Gang Assignment Panel inside Lobby */}
          {isLobby && isGlobalAdmin && onAssignCharacterGang && (
            <div className="theme-card-inset p-3.5 space-y-2.5 border border-amber-400/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                    Atribuir Gangues da Mesa (Mestre)
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                    Cada jogador pode pertencer a 1 gangue por vez. Apenas membros autorizados podem comprar as habilidades da gangue.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGmGangAssign((prev) => !prev)}
                  className="touch-btn theme-btn-ghost flex h-8 shrink-0 items-center px-2.5 text-[11px] font-bold whitespace-nowrap"
                >
                  {showGmGangAssign ? 'Recolher' : `Mostrar (${allCharacters.length})`}
                </button>
              </div>

              {showGmGangAssign && (
                allCharacters.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    Nenhum personagem adicionado ao lobby ainda.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {allCharacters.map((char) => {
                      const currentGang =
                        char.gangId && VALID_GANG_IDS.includes(char.gangId as RpgGangId)
                          ? (char.gangId as RpgGangId)
                          : '';
                      const gangMeta = currentGang ? RPG_GANGS_BY_ID[currentGang] : null;
                      const isBusy = busyGangCharId === char.id;
                      return (
                        <div
                          key={char.id}
                          className="flex items-center justify-between gap-2.5 rounded-[var(--theme-radius-sm)] border px-3 py-2"
                          style={{
                            backgroundColor: 'var(--theme-surface)',
                            borderColor: gangMeta
                              ? `color-mix(in srgb, ${gangMeta.accentColor} 50%, var(--theme-border))`
                              : 'var(--theme-border)',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                              {char.name || 'Personagem'}
                            </p>
                            <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                              {char.assignedPlayerName
                                ? `Jogador: ${char.assignedPlayerName}`
                                : 'Sem jogador vinculado'}
                            </p>
                          </div>

                          <select
                            aria-label={`Gangue de ${char.name || 'Personagem'}`}
                            disabled={isBusy}
                            value={currentGang}
                            onChange={(e) =>
                              void handleAssignGang(
                                char.id,
                                (e.target.value as RpgGangId | '') || '',
                              )
                            }
                            className="theme-input min-h-[38px] max-w-[165px] shrink-0 px-2.5 text-xs font-semibold disabled:opacity-55"
                          >
                            <option value="">Sem gangue</option>
                            {RPG_GANGS.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )
              )}
            </div>
          )}

          {/* Gang Selector Strip */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Escolha uma gangue">
            {RPG_GANGS.map((gang) => {
              const selected = gang.id === activeGang.id;
              const isMyGang = myGangId === gang.id;
              return (
                <button
                  key={gang.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedGangId(gang.id)}
                  className="touch-btn flex min-h-[42px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3.5 text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 transition-colors"
                  style={
                    selected
                      ? {
                          backgroundColor: `color-mix(in srgb, ${gang.accentColor} 22%, var(--theme-surface-elevated))`,
                          borderColor: gang.accentColor,
                          color: '#ffffff',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          borderColor: isMyGang
                            ? `color-mix(in srgb, ${gang.accentColor} 65%, var(--theme-border))`
                            : 'var(--theme-border)',
                          color: isMyGang ? '#ffffff' : 'var(--theme-text-muted)',
                        }
                  }
                >
                  {isMyGang && (
                    <UserCheck
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: gang.accentColor }}
                      aria-label="Sua gangue"
                    />
                  )}
                  <span>{gang.name}</span>
                </button>
              );
            })}
          </div>

          {/* Active Gang Sheet */}
          <div
            className="theme-card-inset p-4 sm:p-5 space-y-5"
            style={{
              borderColor: `color-mix(in srgb, ${activeGang.accentColor} 55%, var(--theme-border))`,
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Gang Poster */}
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() =>
                    setZoomedSheet({
                      id: activeGang.id,
                      title: `${activeGang.name} — ${activeGang.subtitle}`,
                      imageUrl: activeGang.imageUrl,
                    })
                  }
                  className="group relative block w-full overflow-hidden rounded-[var(--theme-radius)] border bg-black/40 aspect-[4/5] text-left transition-colors hover:border-[var(--theme-accent)]"
                  style={{
                    borderColor: `color-mix(in srgb, ${activeGang.accentColor} 45%, var(--theme-border))`,
                  }}
                >
                  <img
                    src={activeGang.imageUrl}
                    alt={`Ficha oficial da gangue ${activeGang.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.01]"
                  />
                  <span className="absolute right-2.5 bottom-2.5 rounded-[var(--theme-radius-sm)] border border-white/20 bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    Toque para ampliar
                  </span>
                </button>
              </div>

              {/* Description, Income Source, Moves & Exclusive Skills */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                      <h3
                        className="theme-heading text-2xl sm:text-3xl font-extrabold tracking-wide"
                        style={{ color: activeGang.accentColor }}
                      >
                        {activeGang.name}
                      </h3>
                      <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--theme-text-muted)' }}>
                        · {activeGang.subtitle}
                      </span>
                    </div>
                    {myGangId === activeGang.id && (
                      <span className="inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                        <UserCheck className="h-3 w-3" aria-hidden="true" />
                        Sua gangue
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                    {activeGang.description}
                  </p>
                </div>

                {/* Fonte de Renda */}
                <div className="rounded-[var(--theme-radius-sm)] border border-amber-400/35 bg-amber-500/10 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-amber-300 uppercase tracking-wider">
                    <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                    Fonte de Renda
                  </p>
                  <p className="mt-1 font-medium leading-relaxed text-amber-100">
                    {activeGang.incomeSource}
                  </p>
                </div>

                {/* Golpes de Gangue */}
                <div className="space-y-2">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Golpes da Gangue ({activeGang.moves.length})
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {activeGang.moves.map((move) => (
                      <div
                        key={move.name}
                        className="rounded-[var(--theme-radius-sm)] border p-3 space-y-1"
                        style={{
                          backgroundColor: 'var(--theme-surface)',
                          borderColor: 'var(--theme-border)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="theme-heading text-xs sm:text-sm font-extrabold tracking-wide">
                            {move.name}
                          </h5>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tabular-nums">
                            {move.damage && (
                              <span style={{ color: activeGang.accentColor }}>
                                Dano: {move.damage}
                              </span>
                            )}
                            {move.staminaCost && (
                              <span style={{ color: 'var(--theme-text-muted)' }}>
                                Estamina: {move.staminaCost}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                          {move.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Habilidades Exclusivas da Gangue (★ Fama) */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      Habilidades Exclusivas da Gangue (★ Fama)
                    </h4>
                    <span className="text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
                      {isLobby
                        ? 'Apenas membros autorizados pelo Mestre'
                        : 'Exclusivas para membros no lobby'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {activeGang.skills.map((skill) => {
                      const owned = ownedSkillIds.has(skill.id);
                      return (
                        <div
                          key={skill.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--theme-radius-sm)] border p-3.5"
                          style={{
                            backgroundColor: 'var(--theme-surface)',
                            borderColor: owned
                              ? 'rgba(52, 211, 153, 0.55)'
                              : `color-mix(in srgb, ${activeGang.accentColor} 45%, var(--theme-border))`,
                          }}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h5 className="theme-heading text-sm font-extrabold tracking-wide">
                                {skill.name}
                              </h5>
                              <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums">
                                · ★ {skill.cost}
                                {skill.cost === 0 ? ' (Membro)' : ''}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>
                              {skill.description}
                            </p>
                          </div>

                          {isLobby && (
                            <div className="shrink-0">
                              {renderBuyAction(skill.id, skill.cost, '★', activeGang.id)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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

      {/* Shared Image Lightbox (Items & Gang Posters) */}
      {zoomedSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedSheet.title}
          onClick={() => setZoomedSheet(null)}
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
              <h3 className="theme-heading text-sm sm:text-base font-extrabold truncate">
                {zoomedSheet.title}
              </h3>
              <button
                type="button"
                onClick={() => setZoomedSheet(null)}
                aria-label="Fechar imagem ampliada"
                className="touch-btn theme-btn-ghost flex h-9 w-9 shrink-0 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto rounded-[var(--theme-radius-sm)] bg-black/50">
              <img
                src={zoomedSheet.imageUrl}
                alt={zoomedSheet.title}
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

interface EscolaBiblicaHomeModalProps {
  open: boolean;
  initialTab?: CatalogMainTab;
  onClose: () => void;
}

export function EscolaBiblicaHomeModal({
  open,
  initialTab = 'shop',
  onClose,
}: EscolaBiblicaHomeModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="escola-biblica-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        className="animate-sheet-up relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl sm:rounded-[var(--theme-radius)] border shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: 'var(--theme-border-strong)',
        }}
      >
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 shrink-0"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Star className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="escola-biblica-modal-title"
                className="theme-heading text-sm sm:text-base font-extrabold tracking-wide truncate"
              >
                ESCOLA BÍBLICA DE FÉRIAS RPG - LOJA DE HABILIDADES
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Consulta visual das 48 habilidades, 5 classes, {RPG_GANGS.length} gangues e {RPG_ITEM_SHEETS.length} cartas de itens · Compras no lobby aberto
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar loja de habilidades e classes"
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <EscolaBiblicaCatalogPanel mode="home" initialTab={initialTab} />
        </div>
      </div>
    </div>
  );
}
