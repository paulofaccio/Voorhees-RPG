import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Footprints,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Store,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  RPG_CLASSES,
  RpgClassId,
  SKILL_CATEGORY_META,
  SKILL_SHOP_ITEMS,
  SkillCategoryId,
} from '../data/escolaBiblicaCatalog';
import {
  LiveLobbyCharacter,
  PartyPurchasedSkillDoc,
  UserPresenceProfile,
  safeProfilePhotoUrl,
} from '../services/partyService';

export type CatalogMainTab = 'shop' | 'classes';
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
}: EscolaBiblicaCatalogPanelProps) {
  const [activeTab, setActiveTab] = useState<CatalogMainTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId | 'all'>('all');
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>('all');
  const [selectedClassId, setSelectedClassId] = useState<RpgClassId>('profana');
  const [busySkillId, setBusySkillId] = useState<string | null>(null);
  const [busyRefundId, setBusyRefundId] = useState<string | null>(null);
  const [showGmPurchases, setShowGmPurchases] = useState(false);

  const isLobby = mode === 'lobby';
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

  const renderBuyAction = (skillId: string, cost: number, currency: '$' | '★') => {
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
      {/* Top Tabs: Loja de Habilidades | Classes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex w-full sm:w-auto items-center gap-1 rounded-[var(--theme-radius-sm)] border p-1"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="touch-btn flex flex-1 sm:flex-initial min-h-[40px] items-center justify-center gap-2 rounded-[calc(var(--theme-radius-sm)-4px)] px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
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
            <span>Loja de Habilidades (48)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('classes')}
            className="touch-btn flex flex-1 sm:flex-initial min-h-[40px] items-center justify-center gap-2 rounded-[calc(var(--theme-radius-sm)-4px)] px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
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
            <span>Classes (5)</span>
          </button>
        </div>

        {/* GM Manage Purchases Toggle inside Lobby */}
        {isLobby && isGlobalAdmin && purchasedSkills.length > 0 && (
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

      {/* Lobby Buyer Status Strip */}
      {isLobby && (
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
                  </p>
                  <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {lobbyOpen
                      ? `${ownedSkillIds.size} habilidade${ownedSkillIds.size === 1 ? '' : 's'} adquirida${ownedSkillIds.size === 1 ? '' : 's'} · Lobby aberto`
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
      ) : (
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
                Consulta visual das 48 habilidades e das 5 classes · As compras acontecem dentro do lobby aberto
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
