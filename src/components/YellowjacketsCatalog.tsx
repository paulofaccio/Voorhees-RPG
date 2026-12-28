import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Axe,
  Backpack,
  BookOpen,
  Camera,
  Check,
  Coins,
  Flame,
  Hammer,
  ImagePlus,
  Leaf,
  Lock,
  Package,
  PawPrint,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Scissors,
  ScrollText,
  Search,
  Send,
  ShieldAlert,
  Shirt,
  Snowflake,
  Sparkles,
  Table2,
  Thermometer,
  Trash2,
  UserCheck,
  Users,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import {
  YELLOWJACKETS_COOK_TAB_META,
  YELLOWJACKETS_CRAFT_FILTERS,
  YELLOWJACKETS_CRAFT_TAB_META,
  YELLOWJACKETS_CRIAR_FILTERS,
  YELLOWJACKETS_CRIAR_TAB_META,
  YELLOWJACKETS_STARTER_CATALOG,
  YELLOWJACKETS_TAB_META,
  YJ_BASE_ATTRIBUTES,
  YJ_BASE_SKILLS,
  YJ_CLASSES,
  YJ_CLOTHING_SLOTS,
  YJ_HIVE_SKILLS,
  YJ_SEASON_PRESETS,
  YJ_SUGGESTED_BACKPACK_ITEMS,
  YellowjacketsCatalogKind,
  YellowjacketsCraftKind,
  YellowjacketsGeneralTabId,
  YellowjacketsRequirement,
  YjClothingSlot,
  convertYjFoodTextToPositive,
  getYjClassMeta,
  getYjSavageryStage,
  isFoundOnlyYjWeapon,
  matchesIngredientName,
} from '../data/yellowjacketsDefaults';
import { YjClassId } from '../types/character';
import {
  LiveLobbyCharacter,
  YellowjacketsCatalogEntry,
  YjBackpackCategory,
  YjBackpackDoc,
  YjBackpackItem,
  YjBuildingDoc,
  YjTraumaDoc,
  adjustYjBackpackItemQty,
  assignCharacterTrauma,
  buildYjStructure,
  clearCharacterTrauma,
  computeSurvivorWarmth,
  cookYjRecipe,
  craftYjBackpackEntry,
  deleteYellowjacketsCatalogEntry,
  deleteYjBuilding,
  donateYjBackpackItem,
  equipYjClothingItem,
  migrateYellowjacketsFoodSignsInFirestore,
  removeYjBackpackItem,
  safeHomeBgImageUrl,
  seedYellowjacketsStarterCatalog,
  sewYjClothing,
  syncAllOfficialYellowjackets,
  syncOfficialYellowjacketsClassesAndHive,
  syncOfficialYellowjacketsMechanics,
  unequipYjClothingSlot,
  upsertYellowjacketsCatalogEntry,
  upsertYjBackpackItem,
} from '../services/partyService';
import { compressImageFile } from './IconLibrary';

export type YellowjacketsTab = YellowjacketsGeneralTabId | 'craft';
export type YellowjacketsPanelScope = 'all' | 'general' | 'craft' | 'criar' | 'cook';

function isCraftKind(kind: YellowjacketsCatalogKind): kind is YellowjacketsCraftKind {
  return (
    kind === 'item' ||
    kind === 'weapon' ||
    kind === 'building' ||
    kind === 'recipe' ||
    kind === 'sewing'
  );
}

function craftKindLabel(kind: YellowjacketsCatalogKind): string {
  switch (kind) {
    case 'item':
      return 'Item';
    case 'weapon':
      return 'Arma';
    case 'building':
      return 'Construção';
    case 'recipe':
      return 'Cozinhar';
    case 'sewing':
      return 'Costurar';
    default:
      return '';
  }
}

function clothingSlotLabel(slot: YjClothingSlot | '' | undefined): string {
  if (!slot) return '';
  return YJ_CLOTHING_SLOTS.find((s) => s.id === slot)?.label || '';
}

interface YellowjacketsCatalogPanelProps {
  mode: 'home' | 'lobby';
  scope?: YellowjacketsPanelScope;
  initialTab?: YellowjacketsTab;
  initialCraftFilter?: 'all' | YellowjacketsCraftKind;
  tabSyncKey?: number;
  craftSyncKey?: number;
  partyId?: string | null;
  partyName?: string;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  assignedCharacter?: LiveLobbyCharacter | null;
  allCharacters?: LiveLobbyCharacter[];
  entries: YellowjacketsCatalogEntry[];
  backpacksByChar?: Record<string, YjBackpackDoc>;
  buildings?: YjBuildingDoc[];
  traumasByChar?: Record<string, YjTraumaDoc>;
  seasonName?: string;
  requiredTemperature?: number;
  onSaveClimate?: (seasonName: string, requiredTemperature: number) => Promise<void>;
  onOpenCraftArea?: (filter?: 'all' | YellowjacketsCraftKind) => void;
  onOpenActivityLog?: () => void;
  onAssignCharacterYjClass?: (charId: string, nextClassId: YjClassId | '') => Promise<void>;
  onPurchaseYjHiveSkill?: (
    charId: string,
    skillInput: {
      id: string;
      name: string;
      description: string;
      yjClassId: YjClassId;
      hiveLevel: number;
      hiveSide: 'left' | 'right';
      skillCost: number;
      skillCurrency: 'money' | 'fame';
    },
  ) => Promise<void>;
  onResetYjHivePick?: (charId: string, level: number) => Promise<void>;
}

interface YjZoomImage {
  title: string;
  subtitle?: string;
  imageUrl: string;
}

interface YjEditorDraft {
  id?: string;
  kind: YellowjacketsCatalogKind;
  name: string;
  subtitle: string;
  description: string;
  attributes: string;
  passive: string;
  weakness: string;
  imageUrl: string;
  galleryImages: string[];
  requirements: YellowjacketsRequirement[];
  outputQty: number;
  clothingSlot: YjClothingSlot | '';
  warmthBonus: number;
  yjClassId?: YjClassId | '';
  attributeCode?: string;
  hiveLevel?: number;
  hiveSide?: 'left' | 'right' | '';
  skillCost?: number;
  skillCurrency?: 'money' | 'fame';
  maxPlayers?: number;
  sortOrder: number;
}

async function compressYjPhoto(file: File): Promise<string> {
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

function emptyDraft(kind: YellowjacketsCatalogKind, nextSortOrder: number): YjEditorDraft {
  return {
    kind,
    name: '',
    subtitle: '',
    description: '',
    attributes: '',
    passive: '',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    clothingSlot: kind === 'sewing' ? 'torso' : '',
    warmthBonus: kind === 'sewing' ? 5 : 0,
    yjClassId: kind === 'hive_skill' ? 'capita' : '',
    attributeCode: kind === 'skill' ? 'DES' : '',
    hiveLevel: kind === 'hive_skill' ? 1 : undefined,
    hiveSide: kind === 'hive_skill' ? 'left' : '',
    skillCost: kind === 'hive_skill' ? 1 : 0,
    skillCurrency: 'money',
    maxPlayers: kind === 'class' ? 1 : undefined,
    sortOrder: nextSortOrder,
  };
}

function entryToDraft(entry: YellowjacketsCatalogEntry): YjEditorDraft {
  return {
    id: entry.id,
    kind: entry.kind,
    name: entry.name,
    subtitle: entry.subtitle || '',
    description: entry.description || '',
    attributes: entry.attributes || '',
    passive: entry.passive || '',
    weakness: entry.weakness || '',
    imageUrl: entry.imageUrl || '',
    galleryImages: Array.isArray(entry.galleryImages) ? [...entry.galleryImages] : [],
    requirements: Array.isArray(entry.requirements)
      ? entry.requirements.map((r) => ({ itemName: r.itemName, qty: r.qty }))
      : [],
    outputQty: entry.outputQty ?? 1,
    clothingSlot: entry.clothingSlot || (entry.kind === 'sewing' ? 'torso' : ''),
    warmthBonus: typeof entry.warmthBonus === 'number' ? entry.warmthBonus : entry.kind === 'sewing' ? 5 : 0,
    yjClassId: entry.yjClassId || '',
    attributeCode: entry.attributeCode || 'DES',
    hiveLevel: entry.hiveLevel,
    hiveSide: entry.hiveSide || '',
    skillCost: entry.skillCost ?? 1,
    skillCurrency: entry.skillCurrency === 'fame' ? 'fame' : 'money',
    maxPlayers: entry.maxPlayers,
    sortOrder: entry.sortOrder ?? 0,
  };
}

function tabIcon(tab: YellowjacketsTab | YellowjacketsCatalogKind) {
  switch (tab) {
    case 'class':
      return Users;
    case 'attributes':
      return Table2;
    case 'backpack':
      return Backpack;
    case 'craft':
      return Wrench;
    case 'sewing':
      return Scissors;
    case 'recipe':
      return Utensils;
    case 'building':
      return Hammer;
    case 'animal':
      return PawPrint;
    case 'material':
      return Leaf;
    case 'weapon':
      return Axe;
    case 'item':
      return Package;
    case 'mechanic':
      return BookOpen;
    case 'trauma':
      return AlertTriangle;
    case 'skill':
      return Award;
    case 'hive_skill':
      return Sparkles;
  }
}

function categoryLabel(cat: YjBackpackCategory): string {
  switch (cat) {
    case 'resource':
      return 'Recurso';
    case 'food':
      return 'Comida';
    case 'weapon':
      return 'Arma';
    case 'clothing':
      return 'Roupa';
    default:
      return 'Item';
  }
}

function getStockForRequirement(items: YjBackpackItem[], itemName: string): number {
  const norm = itemName.trim().toLowerCase();
  return items
    .filter((it) => {
      const itemNorm = it.name.trim().toLowerCase();
      return itemNorm === norm || matchesIngredientName(it.name, itemName);
    })
    .reduce((sum, it) => sum + (it.quantity || 0), 0);
}

interface YjClimateBarProps {
  seasonName?: string;
  requiredTemperature?: number;
  isGlobalAdmin?: boolean;
  onSaveClimate?: (seasonName: string, requiredTemperature: number) => Promise<void>;
  compact?: boolean;
}

export function YjClimateBar({
  seasonName = 'Outono',
  requiredTemperature = 20,
  isGlobalAdmin = false,
  onSaveClimate,
  compact = false,
}: YjClimateBarProps) {
  const [editing, setEditing] = useState(false);
  const [draftSeason, setDraftSeason] = useState(seasonName || 'Outono');
  const [draftTemp, setDraftTemp] = useState(requiredTemperature ?? 20);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    setDraftSeason(seasonName || 'Outono');
    setDraftTemp(requiredTemperature ?? 20);
  }, [seasonName, requiredTemperature]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSaveClimate || saving) return;
    setSaving(true);
    setErrorText('');
    try {
      await onSaveClimate(
        draftSeason.trim().slice(0, 40) || 'Outono',
        Math.max(0, Math.min(100, Math.round(Number(draftTemp) || 0))),
      );
      setEditing(false);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Erro ao atualizar clima.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`rounded-[var(--theme-radius-sm)] border border-sky-400/30 bg-sky-950/20 ${
        compact ? 'px-3 py-2.5' : 'px-3.5 py-3'
      } space-y-2`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-sky-400/40 bg-sky-500/15 text-sky-200">
            <Snowflake className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
              Clima &amp; Estação do Ano
            </p>
            <p className="text-xs sm:text-sm font-extrabold tabular-nums">
              Estação: <span className="text-amber-200">{seasonName || 'Outono'}</span>
              <span className="mx-2 opacity-40">·</span>
              Meta exigida: <span className="text-sky-200">{requiredTemperature ?? 20} °C</span>
            </p>
          </div>
        </div>

        {isGlobalAdmin && onSaveClimate && (
          <button
            type="button"
            onClick={() => {
              setErrorText('');
              setEditing((prev) => !prev);
            }}
            className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-sky-400/45 bg-sky-500/15 px-2.5 py-1.5 text-xs font-bold text-sky-100 hover:bg-sky-500/25 shrink-0"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>{editing ? 'Fechar' : 'Alterar Clima'}</span>
          </button>
        )}
      </div>

      {editing && isGlobalAdmin && onSaveClimate && (
        <form onSubmit={handleSubmit} className="space-y-2 border-t border-white/10 pt-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <label className="sm:col-span-6 space-y-1 text-xs">
              <span className="font-semibold text-sky-100">Estação do ano</span>
              <input
                type="text"
                maxLength={40}
                value={draftSeason}
                onChange={(e) => setDraftSeason(e.target.value)}
                placeholder="Ex: Inverno, Outono, Nevasca..."
                className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs focus:border-sky-400 focus:outline-none"
              />
            </label>
            <label className="sm:col-span-3 space-y-1 text-xs">
              <span className="font-semibold text-sky-100">Meta de temperatura (°C)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={draftTemp}
                onChange={(e) =>
                  setDraftTemp(Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))))
                }
                className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs tabular-nums focus:border-sky-400 focus:outline-none"
              />
            </label>
            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="touch-btn inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/60 bg-emerald-500/20 px-3 py-1.5 text-xs font-extrabold text-emerald-100 hover:bg-emerald-500/30"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{saving ? 'Salvando...' : 'Aplicar'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {YJ_SEASON_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDraftSeason(preset)}
                className={`rounded border px-2 py-0.5 text-[11px] font-semibold transition ${
                  draftSeason.trim().toLowerCase() === preset.toLowerCase()
                    ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                    : 'border-white/10 bg-black/30 opacity-80 hover:opacity-100'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {errorText && <p className="text-xs text-rose-300 font-semibold">{errorText}</p>}
        </form>
      )}
    </div>
  );
}

export function YellowjacketsCatalogPanel({
  mode,
  scope = 'all',
  initialTab = 'class',
  initialCraftFilter = 'all',
  tabSyncKey = 0,
  craftSyncKey = 0,
  partyId = null,
  partyName = '',
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  assignedCharacter = null,
  allCharacters = [],
  entries,
  backpacksByChar = {},
  buildings = [],
  traumasByChar = {},
  seasonName = 'Outono',
  requiredTemperature = 20,
  onSaveClimate,
  onOpenCraftArea,
  onOpenActivityLog,
  onAssignCharacterYjClass,
  onPurchaseYjHiveSkill,
  onResetYjHivePick,
}: YellowjacketsCatalogPanelProps) {
  const isCraftOnlyScope = scope === 'craft' || scope === 'criar' || scope === 'cook';
  const normalizedInitialTab: YellowjacketsTab = isCraftOnlyScope
    ? 'craft'
    : scope === 'general' && initialTab === 'craft'
      ? 'class'
      : initialTab;

  const [activeTab, setActiveTab] = useState<YellowjacketsTab>(normalizedInitialTab);
  const [craftFilter, setCraftFilter] = useState<'all' | YellowjacketsCraftKind>(() =>
    scope === 'cook'
      ? 'recipe'
      : scope === 'criar' && initialCraftFilter === 'recipe'
        ? 'all'
        : initialCraftFilter,
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [zoomedImage, setZoomedImage] = useState<YjZoomImage | null>(null);

  // Selected character for Backpack / Cook / Build / Sew
  const [selectedCharId, setSelectedCharId] = useState<string>('');

  // Backpack quick-add form
  const [bpName, setBpName] = useState('');
  const [bpQty, setBpQty] = useState(1);
  const [bpCategory, setBpCategory] = useState<YjBackpackCategory>('resource');
  const [bpNotes, setBpNotes] = useState('');
  const [bpImageUrl, setBpImageUrl] = useState('');
  const [bpAdding, setBpAdding] = useState(false);

  // Player-to-player donation modal state
  const [donatingItem, setDonatingItem] = useState<YjBackpackItem | null>(null);
  const [donateToCharId, setDonateToCharId] = useState('');
  const [donateQty, setDonateQty] = useState(1);
  const [donatingBusy, setDonatingBusy] = useState(false);

  // Wardrobe swap selector per slot
  const [slotChoiceBySlot, setSlotChoiceBySlot] = useState<Partial<Record<YjClothingSlot, string>>>({});

  // GM catalog editor modal state
  const [editingDraft, setEditingDraft] = useState<YjEditorDraft | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [newReqName, setNewReqName] = useState('');
  const [newReqQty, setNewReqQty] = useState(1);

  // GM trauma assignment quick selection per character
  const [traumaChoiceByChar, setTraumaChoiceByChar] = useState<Record<string, string>>({});

  // Classes & Colmeia state
  const [selectedHiveClassId, setSelectedHiveClassId] = useState<YjClassId>('capita');
  const [classAssignCharChoice, setClassAssignCharChoice] = useState<Record<YjClassId, string>>({
    capita: '',
    atacante: '',
    zagueira: '',
    goleira: '',
    reserva: '',
  });
  const [hiveViewCharId, setHiveViewCharId] = useState<string>('');
  const [syncingOfficialHive, setSyncingOfficialHive] = useState(false);
  const [syncingOfficialMechs, setSyncingOfficialMechs] = useState(false);
  const [syncingAllOfficial, setSyncingAllOfficial] = useState(false);

  // Quick add custom Perícia (catalog kind='skill')
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillAttrCode, setNewSkillAttrCode] = useState('DES');
  const [newSkillNotes, setNewSkillNotes] = useState('');
  const [savingNewSkill, setSavingNewSkill] = useState(false);

  useEffect(() => {
    if (scope === 'craft' || scope === 'criar' || scope === 'cook') {
      setActiveTab('craft');
    } else if (scope === 'general') {
      setActiveTab(initialTab === 'craft' ? 'class' : initialTab);
    } else {
      setActiveTab(initialTab);
    }
  }, [initialTab, scope, tabSyncKey]);

  useEffect(() => {
    if (scope === 'cook') {
      setCraftFilter('recipe');
    } else if (scope === 'criar') {
      setCraftFilter(initialCraftFilter === 'recipe' ? 'all' : initialCraftFilter);
    } else {
      setCraftFilter(initialCraftFilter);
    }
  }, [initialCraftFilter, scope, craftSyncKey]);

  const didMigrateFoodSignsRef = useRef(false);

  useEffect(() => {
    if (!isGlobalAdmin || entries.length === 0 || didMigrateFoodSignsRef.current) return;
    const needsFoodMigration = entries.some(
      (e) =>
        !e.deleted &&
        e.kind === 'recipe' &&
        (convertYjFoodTextToPositive(e.subtitle || '') !== (e.subtitle || '') ||
          convertYjFoodTextToPositive(e.attributes || '') !== (e.attributes || '') ||
          convertYjFoodTextToPositive(e.description || '') !== (e.description || '') ||
          convertYjFoodTextToPositive(e.passive || '') !== (e.passive || '')),
    );
    didMigrateFoodSignsRef.current = true;
    if (needsFoodMigration) {
      void migrateYellowjacketsFoodSignsInFirestore().catch(() => {});
    }
  }, [isGlobalAdmin, entries]);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 4200);
    return () => window.clearTimeout(t);
  }, [feedback]);

  // Resolve available character list & default selected survivor
  const resolvedAssigned = useMemo(() => {
    if (assignedCharacter) return assignedCharacter;
    if (!currentUserId) return null;
    return allCharacters.find((c) => c.assignedPlayerId === currentUserId) || null;
  }, [assignedCharacter, allCharacters, currentUserId]);

  useEffect(() => {
    if (isGlobalAdmin) {
      if (selectedCharId && allCharacters.some((c) => c.id === selectedCharId)) return;
      if (resolvedAssigned) {
        setSelectedCharId(resolvedAssigned.id);
      } else if (allCharacters.length > 0) {
        setSelectedCharId(allCharacters[0].id);
      } else {
        setSelectedCharId('');
      }
    } else {
      setSelectedCharId(resolvedAssigned?.id || '');
    }
  }, [isGlobalAdmin, allCharacters, resolvedAssigned, selectedCharId]);

  const activeSurvivor = useMemo(() => {
    if (!selectedCharId) return resolvedAssigned;
    return allCharacters.find((c) => c.id === selectedCharId) || resolvedAssigned;
  }, [allCharacters, resolvedAssigned, selectedCharId]);

  const activeBackpackDoc = useMemo(() => {
    if (!activeSurvivor) return null;
    return backpacksByChar[activeSurvivor.id] || null;
  }, [activeSurvivor, backpacksByChar]);

  const activeBackpackItems: YjBackpackItem[] = useMemo(() => {
    return activeBackpackDoc?.items || [];
  }, [activeBackpackDoc]);

  const activeSurvivorWarmth = useMemo(
    () => computeSurvivorWarmth(activeBackpackDoc),
    [activeBackpackDoc],
  );

  const canModifySelectedBackpack = useMemo(() => {
    if (!partyId || !activeSurvivor) return false;
    if (isGlobalAdmin) return true;
    return lobbyOpen && Boolean(currentUserId && activeSurvivor.assignedPlayerId === currentUserId);
  }, [partyId, activeSurvivor, isGlobalAdmin, lobbyOpen, currentUserId]);

  const otherCharacters = useMemo(() => {
    if (!activeSurvivor) return [];
    return allCharacters.filter((c) => c.id !== activeSurvivor.id);
  }, [allCharacters, activeSurvivor]);

  const suggestedItemNames = useMemo(() => {
    const set = new Set<string>(YJ_SUGGESTED_BACKPACK_ITEMS);
    for (const e of entries) {
      if (e.deleted) continue;
      if (
        e.kind === 'material' ||
        e.kind === 'item' ||
        e.kind === 'weapon' ||
        e.kind === 'recipe' ||
        e.kind === 'sewing'
      ) {
        if (e.name.trim()) set.add(e.name.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [entries]);

  const canCraftNow = canModifySelectedBackpack;

  useEffect(() => {
    if (resolvedAssigned?.yjClassId) {
      setSelectedHiveClassId(resolvedAssigned.yjClassId);
    }
  }, [resolvedAssigned?.yjClassId]);

  useEffect(() => {
    if (isGlobalAdmin) {
      if (hiveViewCharId && allCharacters.some((c) => c.id === hiveViewCharId)) return;
      if (resolvedAssigned) {
        setHiveViewCharId(resolvedAssigned.id);
      } else {
        const withClass = allCharacters.find((c) => Boolean(c.yjClassId));
        setHiveViewCharId(withClass?.id || allCharacters[0]?.id || '');
      }
    } else {
      setHiveViewCharId(resolvedAssigned?.id || '');
    }
  }, [isGlobalAdmin, allCharacters, resolvedAssigned, hiveViewCharId]);

  const persistedIds = useMemo(() => new Set(entries.map((e) => e.id)), [entries]);

  const entriesByKind = useMemo(() => {
    const map: Record<YellowjacketsCatalogKind, YellowjacketsCatalogEntry[]> = {
      class: [],
      animal: [],
      material: [],
      weapon: [],
      item: [],
      recipe: [],
      building: [],
      sewing: [],
      mechanic: [],
      trauma: [],
      skill: [],
      hive_skill: [],
    };
    for (const entry of entries) {
      if (entry.deleted) continue;
      if (map[entry.kind]) {
        if (entry.kind === 'recipe') {
          map[entry.kind].push({
            ...entry,
            subtitle: convertYjFoodTextToPositive(entry.subtitle || ''),
            attributes: convertYjFoodTextToPositive(entry.attributes || ''),
            description: convertYjFoodTextToPositive(entry.description || ''),
            passive: convertYjFoodTextToPositive(entry.passive || ''),
          });
        } else {
          map[entry.kind].push(entry);
        }
      }
    }
    const autoMergeKinds = new Set<YellowjacketsCatalogKind>([
      'mechanic',
      'material',
      'recipe',
      'item',
      'weapon',
      'building',
      'sewing',
    ]);
    for (const tpl of YELLOWJACKETS_STARTER_CATALOG) {
      if (autoMergeKinds.has(tpl.kind) && !persistedIds.has(tpl.id)) {
        map[tpl.kind].push({
          id: tpl.id,
          kind: tpl.kind,
          name: tpl.name,
          subtitle: tpl.subtitle,
          description: tpl.description,
          attributes: tpl.attributes,
          passive: tpl.passive,
          weakness: tpl.weakness,
          imageUrl: tpl.imageUrl,
          galleryImages: tpl.galleryImages,
          requirements: tpl.requirements,
          outputQty: tpl.outputQty,
          clothingSlot: tpl.clothingSlot,
          warmthBonus: tpl.warmthBonus,
          sortOrder: tpl.sortOrder,
        });
      }
    }
    for (const kindKey of autoMergeKinds) {
      map[kindKey].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
    return map;
  }, [entries, persistedIds]);

  const missingOfficialCount = useMemo(() => {
    let missing = 0;
    for (const cls of YJ_CLASSES) {
      if (!persistedIds.has(cls.catalogId)) missing += 1;
    }
    for (const sk of YJ_HIVE_SKILLS) {
      if (!persistedIds.has(sk.id)) missing += 1;
    }
    const officialKinds = new Set<YellowjacketsCatalogKind>([
      'mechanic',
      'material',
      'recipe',
      'item',
      'weapon',
      'building',
      'sewing',
    ]);
    for (const tpl of YELLOWJACKETS_STARTER_CATALOG) {
      if (officialKinds.has(tpl.kind) && !persistedIds.has(tpl.id)) missing += 1;
    }
    return missing;
  }, [persistedIds]);

  const traumaCatalog = entriesByKind.trauma;

  const craftEntries = useMemo(() => {
    if (scope === 'cook') {
      return [...entriesByKind.recipe];
    }
    if (scope === 'criar') {
      return [
        ...entriesByKind.sewing,
        ...entriesByKind.item,
        ...entriesByKind.weapon,
        ...entriesByKind.building,
      ];
    }
    return [
      ...entriesByKind.sewing,
      ...entriesByKind.recipe,
      ...entriesByKind.building,
      ...entriesByKind.weapon,
      ...entriesByKind.item,
    ];
  }, [entriesByKind, scope]);

  const visibleCatalogEntries = useMemo(() => {
    if (activeTab === 'backpack' || activeTab === 'attributes' || activeTab === 'class') return [];
    const list =
      activeTab === 'craft'
        ? craftFilter === 'all'
          ? craftEntries
          : scope === 'criar' && craftFilter === 'recipe'
            ? craftEntries
            : entriesByKind[craftFilter] || []
        : entriesByKind[activeTab] || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.passive.toLowerCase().includes(q),
    );
  }, [activeTab, craftFilter, craftEntries, entriesByKind, searchTerm, scope]);

  const visibleBackpackItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return activeBackpackItems;
    return activeBackpackItems.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.notes.toLowerCase().includes(q) ||
        categoryLabel(it.category).toLowerCase().includes(q),
    );
  }, [activeBackpackItems, searchTerm]);

  const activeTabMeta = useMemo(() => {
    if (activeTab === 'craft') {
      if (scope === 'criar') return YELLOWJACKETS_CRIAR_TAB_META;
      if (scope === 'cook') return YELLOWJACKETS_COOK_TAB_META;
      return YELLOWJACKETS_CRAFT_TAB_META;
    }
    return YELLOWJACKETS_TAB_META.find((t) => t.id === activeTab) || YELLOWJACKETS_TAB_META[0];
  }, [activeTab, scope]);

  const builtByCatalogId = useMemo(() => {
    const map: Record<string, YjBuildingDoc> = {};
    for (const b of buildings) {
      map[b.catalogId || b.id] = b;
    }
    return map;
  }, [buildings]);

  const handleSeedTab = async (kinds?: YellowjacketsCatalogKind[]) => {
    if (!isGlobalAdmin || seeding) return;
    setSeeding(true);
    try {
      const added = await seedYellowjacketsStarterCatalog(kinds && kinds.length > 0 ? kinds : undefined);
      setFeedback({
        type: 'ok',
        text:
          added > 0
            ? `${added} modelo(s) inicial(is) adicionado(s) ao catálogo.`
            : 'Os modelos iniciais já estavam carregados.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao carregar modelos iniciais.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSyncOfficialClassesAndHive = async () => {
    if (!isGlobalAdmin || syncingOfficialHive) return;
    setSyncingOfficialHive(true);
    try {
      const count = await syncOfficialYellowjacketsClassesAndHive(true);
      setFeedback({
        type: 'ok',
        text:
          count > 0
            ? `Classes oficiais e Colmeia sincronizadas (${count} atualização(ões)).`
            : 'Classes oficiais e 50 habilidades da Colmeia já estão sincronizadas.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao sincronizar Classes e Colmeia.',
      });
    } finally {
      setSyncingOfficialHive(false);
    }
  };

  const handleSyncOfficialMechanics = async () => {
    if (!isGlobalAdmin || syncingOfficialMechs) return;
    setSyncingOfficialMechs(true);
    try {
      const count = await syncOfficialYellowjacketsMechanics();
      setFeedback({
        type: 'ok',
        text: `Mecânicas oficiais sincronizadas (${count} guia(s) com pôster atualizado).`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao sincronizar mecânicas oficiais.',
      });
    } finally {
      setSyncingOfficialMechs(false);
    }
  };

  const handleSyncAllOfficial = async () => {
    if (!isGlobalAdmin || syncingAllOfficial) return;
    setSyncingAllOfficial(true);
    try {
      const { classesAndHiveWrites, mechanicsWrites, survivalWrites } =
        await syncAllOfficialYellowjackets();
      setFeedback({
        type: 'ok',
        text: `Sincronização concluída: Classes/Colmeia (${classesAndHiveWrites}), Mecânicas (${mechanicsWrites}) e Itens/Receitas/Construções (${survivalWrites}) atualizados no banco.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao sincronizar conteúdo oficial.',
      });
    } finally {
      setSyncingAllOfficial(false);
    }
  };

  const handleAddCustomCatalogSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || savingNewSkill) return;
    const clean = newSkillName.trim();
    if (!clean) return;
    setSavingNewSkill(true);
    try {
      const slug = clean
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      await upsertYellowjacketsCatalogEntry({
        id: `yj_skill_custom_${slug || Date.now().toString(36)}`.slice(0, 60),
        kind: 'skill',
        name: clean.slice(0, 40),
        subtitle: `Atributo: ${newSkillAttrCode}`,
        description: newSkillNotes.trim().slice(0, 240),
        attributes: newSkillAttrCode,
        passive: '',
        weakness: '',
        imageUrl: '',
        galleryImages: [],
        requirements: [],
        outputQty: 1,
        attributeCode: newSkillAttrCode,
        sortOrder: (entriesByKind.skill.length + 1) * 10,
      });
      setNewSkillName('');
      setNewSkillNotes('');
      setFeedback({
        type: 'ok',
        text: `Perícia "${clean}" adicionada ao guia de Yellowjackets.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao adicionar perícia.',
      });
    } finally {
      setSavingNewSkill(false);
    }
  };

  const handleSaveDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDraft || !isGlobalAdmin || savingDraft) return;
    setSavingDraft(true);
    try {
      await upsertYellowjacketsCatalogEntry(editingDraft);
      setFeedback({ type: 'ok', text: `"${editingDraft.name.trim()}" salvo com sucesso.` });
      setEditingDraft(null);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao salvar registro.',
      });
    } finally {
      setSavingDraft(false);
    }
  };

  const handleDeleteEntry = async (entry: YellowjacketsCatalogEntry) => {
    if (!isGlobalAdmin) return;
    setBusyKey(`del:${entry.id}`);
    try {
      await deleteYellowjacketsCatalogEntry(entry);
      setFeedback({ type: 'ok', text: `"${entry.name}" removido em definitivo do catálogo.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao excluir registro.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUploadDraftCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingDraft) return;
    setUploadingPhoto(true);
    try {
      const url = await compressYjPhoto(file);
      setEditingDraft((prev) => (prev ? { ...prev, imageUrl: url } : null));
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao processar foto.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadDraftGalleryPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingDraft) return;
    if (editingDraft.galleryImages.length >= 4) {
      setFeedback({ type: 'err', text: 'Máximo de 4 fotos extras por aba de mecânica.' });
      return;
    }
    setUploadingPhoto(true);
    try {
      const url = await compressYjPhoto(file);
      setEditingDraft((prev) =>
        prev ? { ...prev, galleryImages: [...prev.galleryImages, url].slice(0, 4) } : null,
      );
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao adicionar foto.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadBackpackPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const url = await compressYjPhoto(file);
      setBpImageUrl(url);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao processar foto.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddBackpackItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!partyId || !activeSurvivor || !canModifySelectedBackpack || bpAdding) return;
    const clean = bpName.trim();
    if (!clean) return;
    setBpAdding(true);
    try {
      await upsertYjBackpackItem(partyId, activeSurvivor.id, {
        name: clean,
        quantity: bpQty,
        category: bpCategory,
        imageUrl: bpImageUrl,
        notes: bpNotes,
      });
      setBpName('');
      setBpQty(1);
      setBpNotes('');
      setBpImageUrl('');
      setFeedback({ type: 'ok', text: `${bpQty}x "${clean}" guardado na mochila.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível adicionar à mochila.',
      });
    } finally {
      setBpAdding(false);
    }
  };

  const handleQuickUploadEntryPhoto = async (
    entry: YellowjacketsCatalogEntry,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isGlobalAdmin) return;
    setBusyKey(`photo:${entry.id}`);
    try {
      const url = await compressYjPhoto(file);
      await upsertYellowjacketsCatalogEntry({
        ...entry,
        imageUrl: url,
      });
      setFeedback({ type: 'ok', text: `Foto de "${entry.name}" atualizada.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao atualizar foto do item.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleOpenDonateModal = (item: YjBackpackItem) => {
    if (otherCharacters.length === 0) {
      setFeedback({
        type: 'err',
        text: 'Nenhum outro sobrevivente disponível na mesa para receber doação.',
      });
      return;
    }
    setDonatingItem(item);
    setDonateToCharId(otherCharacters[0].id);
    setDonateQty(1);
  };

  const handleConfirmDonate = async (e: FormEvent) => {
    e.preventDefault();
    if (!partyId || !activeSurvivor || !donatingItem || !donateToCharId || donatingBusy) return;
    const targetChar = otherCharacters.find((c) => c.id === donateToCharId);
    if (!targetChar) return;
    setDonatingBusy(true);
    try {
      await donateYjBackpackItem(
        partyId,
        activeSurvivor.id,
        targetChar.id,
        donatingItem.id,
        donateQty,
        activeSurvivor.name,
        targetChar.name,
      );
      setFeedback({
        type: 'ok',
        text: `Doou ${donateQty}x "${donatingItem.name}" para ${targetChar.name}!`,
      });
      setDonatingItem(null);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível concluir a doação.',
      });
    } finally {
      setDonatingBusy(false);
    }
  };

  const handleSendCatalogItemToBackpack = async (entry: YellowjacketsCatalogEntry) => {
    if (!partyId || !activeSurvivor || !canModifySelectedBackpack) {
      setFeedback({
        type: 'err',
        text: 'Selecione um sobrevivente com mesa ativa para enviar itens.',
      });
      return;
    }
    setBusyKey(`send:${entry.id}`);
    try {
      const category: YjBackpackCategory =
        entry.kind === 'weapon'
          ? 'weapon'
          : entry.kind === 'material' || entry.subtitle.toLowerCase().includes('coleta')
            ? 'resource'
            : 'item';
      await upsertYjBackpackItem(partyId, activeSurvivor.id, {
        name: entry.name,
        quantity: 1,
        category,
        imageUrl: entry.imageUrl,
        notes: entry.passive || entry.subtitle || '',
      });
      setFeedback({
        type: 'ok',
        text: `"${entry.name}" enviado para a mochila de ${activeSurvivor.name}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao enviar item.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleCook = async (recipe: YellowjacketsCatalogEntry) => {
    if (!partyId || !activeSurvivor) {
      setFeedback({ type: 'err', text: 'Entre ou vincule um sobrevivente em mesa ativa para cozinhar.' });
      return;
    }
    setBusyKey(`cook:${recipe.id}`);
    try {
      await cookYjRecipe(partyId, activeSurvivor.id, recipe, activeSurvivor.name);
      setFeedback({
        type: 'ok',
        text: `Preparado ${recipe.outputQty || 1}x "${recipe.name}". Itens descontados da mochila!`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível cozinhar.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleBuild = async (building: YellowjacketsCatalogEntry) => {
    if (!partyId || !activeSurvivor) {
      setFeedback({ type: 'err', text: 'Entre ou vincule um sobrevivente em mesa ativa para construir.' });
      return;
    }
    setBusyKey(`build:${building.id}`);
    try {
      await buildYjStructure(partyId, activeSurvivor.id, building, activeSurvivor.name);
      setFeedback({
        type: 'ok',
        text: `"${building.name}" construído! Recursos descontados da mochila.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível construir.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleCraftItemOrWeapon = async (entry: YellowjacketsCatalogEntry) => {
    if (!partyId || !activeSurvivor) {
      setFeedback({ type: 'err', text: 'Entre ou vincule um sobrevivente em mesa ativa para criar.' });
      return;
    }
    setBusyKey(`craft:${entry.id}`);
    try {
      await craftYjBackpackEntry(partyId, activeSurvivor.id, entry, activeSurvivor.name);
      setFeedback({
        type: 'ok',
        text: `${entry.outputQty || 1}x "${entry.name}" criado e guardado na mochila!`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível criar este item.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSewClothing = async (entry: YellowjacketsCatalogEntry) => {
    if (!partyId || !activeSurvivor) {
      setFeedback({ type: 'err', text: 'Entre ou vincule um sobrevivente em mesa ativa para costurar.' });
      return;
    }
    setBusyKey(`sew:${entry.id}`);
    try {
      await sewYjClothing(partyId, activeSurvivor.id, entry, activeSurvivor.name);
      setFeedback({
        type: 'ok',
        text: `Costurado ${entry.outputQty || 1}x "${entry.name}" (+${entry.warmthBonus ?? 0} °C). Disponível para equipar no Vestuário!`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível costurar esta roupa.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleEquipSlot = async (slot: YjClothingSlot, itemId: string) => {
    if (!partyId || !activeSurvivor || !itemId) return;
    setBusyKey(`equip:${slot}`);
    try {
      await equipYjClothingItem(partyId, activeSurvivor.id, slot, itemId);
      setFeedback({
        type: 'ok',
        text: `Peça equipada no slot ${clothingSlotLabel(slot)}. Temperatura atualizada!`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível equipar esta peça.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnequipSlot = async (slot: YjClothingSlot) => {
    if (!partyId || !activeSurvivor) return;
    setBusyKey(`unequip:${slot}`);
    try {
      await unequipYjClothingSlot(partyId, activeSurvivor.id, slot);
      setFeedback({
        type: 'ok',
        text: `Slot ${clothingSlotLabel(slot)} desequipado.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível desequipar esta peça.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleAssignTrauma = async (char: LiveLobbyCharacter) => {
    if (!isGlobalAdmin || !partyId) return;
    const chosenId = traumaChoiceByChar[char.id] || traumaCatalog[0]?.id;
    const trauma = traumaCatalog.find((t) => t.id === chosenId);
    if (!trauma) {
      setFeedback({ type: 'err', text: 'Crie ou carregue um trauma no catálogo abaixo primeiro.' });
      return;
    }
    setBusyKey(`trauma:${char.id}`);
    try {
      await assignCharacterTrauma(partyId, char.id, trauma, char.name);
      setFeedback({
        type: 'ok',
        text: `Trauma "${trauma.name}" atribuído a ${char.name}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao atribuir trauma.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleClearTrauma = async (char: LiveLobbyCharacter) => {
    if (!isGlobalAdmin || !partyId) return;
    setBusyKey(`cleartrauma:${char.id}`);
    try {
      await clearCharacterTrauma(partyId, char.id);
      setFeedback({ type: 'ok', text: `Trauma de ${char.name} removido.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao remover trauma.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const addDraftRequirement = () => {
    if (!editingDraft) return;
    const clean = newReqName.trim().slice(0, 60);
    if (!clean) return;
    if (editingDraft.requirements.length >= 6) {
      setFeedback({ type: 'err', text: 'Limite de 6 requisitos por receita/construção.' });
      return;
    }
    setEditingDraft((prev) =>
      prev
        ? {
            ...prev,
            requirements: [
              ...prev.requirements,
              { itemName: clean, qty: Math.max(1, Math.min(99, Math.round(newReqQty || 1))) },
            ],
          }
        : null,
    );
    setNewReqName('');
    setNewReqQty(1);
  };

  const showSurvivorSelector =
    activeTab === 'backpack' || activeTab === 'craft' || activeTab === 'material';

  return (
    <div className="space-y-4">
      {/* Separated Tab Bar: only show general tabs when !isCraftOnlyScope, only show craft toggle when scope === 'all' */}
      {!isCraftOnlyScope && (
        <div className="flex flex-wrap items-center gap-1.5">
          {YELLOWJACKETS_TAB_META.map((tab) => {
            const Icon = tabIcon(tab.id);
            const isActive = activeTab === tab.id;
            const count =
              tab.id === 'backpack'
                ? activeBackpackItems.length
                : tab.id === 'attributes'
                  ? YJ_BASE_ATTRIBUTES.length + YJ_BASE_SKILLS.length + entriesByKind.skill.length
                  : tab.id === 'class'
                    ? YJ_CLASSES.length
                    : entriesByKind[tab.id]?.length || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchTerm('');
                }}
                className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-100 shadow-sm'
                    : 'border-white/10 bg-black/25 hover:bg-black/40'
                }`}
                style={!isActive ? { color: 'var(--theme-text-muted)' } : undefined}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                  style={{
                    backgroundColor: isActive ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255,255,255,0.08)',
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {scope === 'all' && (
            <>
              <div className="mx-1 hidden h-6 w-px bg-white/15 sm:block" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setActiveTab('craft');
                  setSearchTerm('');
                }}
                className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap shrink-0 ${
                  activeTab === 'craft'
                    ? 'border-amber-400 bg-amber-500/30 text-amber-50 shadow-sm'
                    : 'border-amber-400/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{YELLOWJACKETS_CRAFT_TAB_META.label}</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                  style={{
                    backgroundColor:
                      activeTab === 'craft' ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 158, 11, 0.18)',
                  }}
                >
                  {craftEntries.length}
                </span>
              </button>
            </>
          )}

          {isGlobalAdmin && (
            <button
              type="button"
              onClick={() => void handleSyncAllOfficial()}
              disabled={syncingAllOfficial}
              className={`touch-btn ml-auto inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                missingOfficialCount > 0
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
              }`}
              title="Sincroniza Classes, Colmeia e Mecânicas Oficiais com pôsteres no banco ao vivo"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {syncingAllOfficial
                  ? 'Sincronizando...'
                  : missingOfficialCount > 0
                    ? `Sincronizar Oficial (${missingOfficialCount})`
                    : 'Sincronizar Tudo'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Tab Header & Action Controls */}
      <div
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-[var(--theme-radius-sm)] border px-3.5 py-3"
        style={{
          borderColor: 'var(--theme-divider)',
          backgroundColor: 'rgba(0,0,0,0.22)',
        }}
      >
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            {activeTabMeta.label}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
            {activeTabMeta.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenActivityLog && partyId && (
            <button
              type="button"
              onClick={onOpenActivityLog}
              className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-sky-400/45 bg-sky-500/15 px-2.5 py-1.5 text-xs font-bold text-sky-100 hover:bg-sky-500/25 whitespace-nowrap shrink-0"
              title="Abrir chat de registros de criações e doações"
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Registros</span>
            </button>
          )}
          {activeTab !== 'attributes' && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-60"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar..."
                className="w-36 sm:w-44 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/35 py-1.5 pl-8 pr-2.5 text-xs focus:border-amber-400/60 focus:outline-none"
              />
            </div>
          )}

          {isGlobalAdmin && activeTab === 'class' && (
            <button
              type="button"
              onClick={() => void handleSyncOfficialClassesAndHive()}
              disabled={syncingOfficialHive}
              className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {syncingOfficialHive
                  ? 'Sincronizando...'
                  : 'Sincronizar Classes & Colmeia'}
              </span>
            </button>
          )}

          {isGlobalAdmin && activeTab === 'mechanic' && (
            <button
              type="button"
              onClick={() => void handleSyncOfficialMechanics()}
              disabled={syncingOfficialMechs}
              className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {syncingOfficialMechs
                  ? 'Sincronizando...'
                  : 'Sincronizar Mecânicas Oficiais'}
              </span>
            </button>
          )}

          {isGlobalAdmin &&
            activeTab !== 'backpack' &&
            activeTab !== 'attributes' &&
            activeTab !== 'class' && (
              <>
                {visibleCatalogEntries.length === 0 && !searchTerm && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSeedTab(
                        activeTab === 'craft'
                          ? scope === 'cook'
                            ? ['recipe']
                            : craftFilter === 'all' || (scope === 'criar' && craftFilter === 'recipe')
                              ? scope === 'criar'
                                ? ['sewing', 'item', 'weapon', 'building']
                                : ['sewing', 'recipe', 'building', 'weapon', 'item']
                              : [craftFilter]
                          : [activeTab],
                      )
                    }
                    disabled={seeding}
                    className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{seeding ? 'Carregando...' : 'Modelos iniciais'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const defaultKind: YellowjacketsCatalogKind =
                      activeTab === 'craft'
                        ? scope === 'cook'
                          ? 'recipe'
                          : craftFilter === 'all' || (scope === 'criar' && craftFilter === 'recipe')
                            ? 'sewing'
                            : craftFilter
                        : activeTab;
                    setEditingDraft(
                      emptyDraft(defaultKind, (entriesByKind[defaultKind]?.length || 0) * 10 + 10),
                    );
                  }}
                  className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-500/30 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Novo(a)</span>
                </button>
              </>
            )}
        </div>
      </div>

      {/* Craft Quick Filters (Criar shows Costurar/Itens/Armas/Construções; Cozinhar stays single-focus) */}
      {activeTab === 'craft' && scope !== 'cook' && (
        <div
          role="group"
          aria-label="Filtros rápidos de criação"
          className="flex flex-wrap items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/20 bg-black/25 p-2"
        >
          {(scope === 'criar' ? YELLOWJACKETS_CRIAR_FILTERS : YELLOWJACKETS_CRAFT_FILTERS).map((flt) => {
            const selected = craftFilter === flt.id;
            const fltCount =
              flt.id === 'all' ? craftEntries.length : entriesByKind[flt.id]?.length || 0;
            const FilterIcon =
              flt.id === 'all'
                ? Wrench
                : tabIcon(flt.id);
            return (
              <button
                key={flt.id}
                type="button"
                onClick={() => setCraftFilter(flt.id)}
                className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  selected
                    ? 'border-amber-400/80 bg-amber-500/25 text-amber-100'
                    : 'border-white/10 bg-black/30 hover:bg-white/10'
                }`}
                style={!selected ? { color: 'var(--theme-text-muted)' } : undefined}
              >
                <FilterIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{flt.label}</span>
                <span className="text-[10px] font-extrabold opacity-80 tabular-nums">
                  ({fltCount})
                </span>
              </button>
            );
          })}
          {isGlobalAdmin && entriesByKind.sewing.length === 0 && craftEntries.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setCraftFilter('sewing');
                void handleSeedTab(['sewing']);
              }}
              disabled={seeding}
              className="touch-btn ml-auto inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{seeding ? 'Carregando...' : 'Carregar roupas iniciais'}</span>
            </button>
          )}
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
              : 'border-rose-400/50 bg-rose-500/15 text-rose-100'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Survivor Context Selector (for Mochila, Cozinhar, Construções, Armas, Itens) */}
      {showSurvivorSelector && (
        <div
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-[var(--theme-radius-sm)] border px-3.5 py-2.5"
          style={{
            borderColor: 'var(--theme-divider)',
            backgroundColor: 'rgba(245, 158, 11, 0.06)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Backpack className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">
                {partyId && activeSurvivor
                  ? `Mochila ativa: ${activeSurvivor.name}`
                  : partyId
                    ? 'Nenhum sobrevivente vinculado a você nesta mesa'
                    : mode === 'home'
                      ? 'Nenhuma mesa de Yellowjackets aberta no momento'
                      : 'Mesa não vinculada'}
              </p>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {partyId && activeSurvivor
                  ? (() => {
                      const sav = activeSurvivor.savagery ?? 0;
                      const stg = getYjSavageryStage(sav);
                      return `Nível ${activeSurvivor.level ?? 1} · Selvageria ${sav}% (${stg.title}) · ${activeBackpackItems.length} tipo(s) na bolsa${partyName ? ` · Mesa ${partyName}` : ''}`;
                    })()
                  : 'Abra uma mesa de Yellowjackets para usar mochilas, cozinhar e construir.'}
              </p>
            </div>
          </div>

          {isGlobalAdmin && allCharacters.length > 0 && (
            <label className="flex items-center gap-2 text-xs shrink-0">
              <span className="font-semibold opacity-80">Sobrevivente:</span>
              <select
                value={selectedCharId}
                onChange={(e) => setSelectedCharId(e.target.value)}
                className="rounded-[var(--theme-radius-sm)] border border-white/20 bg-black/45 px-2.5 py-1.5 text-xs font-semibold focus:border-amber-400 focus:outline-none"
              >
                {allCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Nv.{c.level ?? 1} · {c.savagery ?? 0}%
                    {c.assignedPlayerName ? ` · ${c.assignedPlayerName}` : ''})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: MOCHILA & VESTUÁRIO (FIXED SLOTS + TEMPERATURE GAUGE)          */}
      {/* ==================================================================== */}
      {activeTab === 'backpack' && (
        <div className="space-y-4">
          <YjClimateBar
            seasonName={seasonName}
            requiredTemperature={requiredTemperature}
            isGlobalAdmin={isGlobalAdmin}
            onSaveClimate={onSaveClimate}
            compact
          />

          {!partyId || !activeSurvivor ? (
            <div className="rounded-[var(--theme-radius)] border border-white/10 bg-black/25 p-5 text-center space-y-2">
              <Backpack className="mx-auto h-7 w-7 text-amber-300/75" aria-hidden="true" />
              <p className="text-sm font-bold">Mochila conectada à mesa ativa</p>
              <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? 'Entre no Lobby de Yellowjackets (ou publique a mesa ativa) e crie os sobreviventes para gerenciar as mochilas e roupas aqui e dentro do Lobby.'
                  : 'Entre no Lobby de Yellowjackets e peça ao Mestre para vincular seu sobrevivente para acessar sua mochila e vestuário.'}
              </p>
            </div>
          ) : (
            <>
              {/* Fixed-Slot Wardrobe & Temperature Gauge */}
              {(() => {
                const targetTemp = Math.max(0, Math.round(requiredTemperature ?? 20));
                const missingTemp = Math.max(0, targetTemp - activeSurvivorWarmth);
                const isProtected = activeSurvivorWarmth >= targetTemp;
                const fillPct =
                  targetTemp > 0
                    ? Math.min(100, Math.round((activeSurvivorWarmth / targetTemp) * 100))
                    : 100;
                const sewnItemsInBag = activeBackpackItems.filter(
                  (it) =>
                    it.category === 'clothing' &&
                    it.craftedFromSewing === true &&
                    it.quantity > 0 &&
                    Boolean(it.clothingSlot),
                );
                const equippedMap = activeBackpackDoc?.equippedClothing || {};

                return (
                  <div className="rounded-[var(--theme-radius)] border border-sky-400/30 bg-black/30 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Thermometer
                          className={`h-4 w-4 shrink-0 ${
                            isProtected ? 'text-emerald-300' : 'text-sky-300'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                            Vestuário &amp; Temperatura de {activeSurvivor.name}
                          </h3>
                          <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                            Equipe apenas roupas costuradas na estação Costurar usando os ingredientes corretos.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-extrabold tabular-nums">
                          {activeSurvivorWarmth} / {targetTemp} °C
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                            isProtected
                              ? 'bg-emerald-500/20 text-emerald-200'
                              : 'bg-sky-500/20 text-sky-200'
                          }`}
                        >
                          {isProtected ? (
                            <>
                              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>Aquecida</span>
                            </>
                          ) : (
                            <>
                              <Snowflake className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>Faltam {missingTemp} °C</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div
                      className="h-2.5 w-full overflow-hidden rounded-full bg-black/60 border border-white/10"
                      role="progressbar"
                      aria-valuenow={activeSurvivorWarmth}
                      aria-valuemin={0}
                      aria-valuemax={Math.max(1, targetTemp)}
                    >
                      <div
                        className={`h-full transition-all duration-200 ${
                          isProtected ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {YJ_CLOTHING_SLOTS.map((slotDef) => {
                        const equipped = equippedMap[slotDef.id] || null;
                        const slotOptions = sewnItemsInBag.filter(
                          (it) => it.clothingSlot === slotDef.id,
                        );
                        const unequippedOptions = slotOptions.filter(
                          (it) => !equipped || it.id !== equipped.itemId,
                        );
                        const selectedAltId =
                          slotChoiceBySlot[slotDef.id] &&
                          unequippedOptions.some((o) => o.id === slotChoiceBySlot[slotDef.id])
                            ? slotChoiceBySlot[slotDef.id]!
                            : unequippedOptions[0]?.id || '';

                        return (
                          <div
                            key={slotDef.id}
                            className={`flex flex-col justify-between gap-2 rounded-[var(--theme-radius-sm)] border p-2.5 ${
                              equipped
                                ? 'border-amber-400/45 bg-amber-500/10'
                                : 'border-white/10 bg-black/35'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                                  {slotDef.label}
                                </p>
                                {equipped ? (
                                  <p className="text-xs font-bold text-white truncate mt-0.5">
                                    {equipped.name}
                                  </p>
                                ) : (
                                  <p
                                    className="text-[11px] mt-0.5"
                                    style={{ color: 'var(--theme-text-muted)' }}
                                  >
                                    {slotDef.hint}
                                  </p>
                                )}
                              </div>
                              {equipped ? (
                                <span className="font-mono text-xs font-extrabold text-emerald-300 tabular-nums shrink-0">
                                  +{equipped.warmthBonus} °C
                                </span>
                              ) : (
                                <Shirt className="h-4 w-4 opacity-40 shrink-0" aria-hidden="true" />
                              )}
                            </div>

                            {canModifySelectedBackpack && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                                {equipped && (
                                  <button
                                    type="button"
                                    onClick={() => handleUnequipSlot(slotDef.id)}
                                    disabled={busyKey === `unequip:${slotDef.id}`}
                                    className="touch-btn rounded border border-rose-400/40 bg-rose-500/15 px-2 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25"
                                  >
                                    Desequipar
                                  </button>
                                )}

                                {unequippedOptions.length === 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleEquipSlot(slotDef.id, unequippedOptions[0].id)
                                    }
                                    disabled={busyKey === `equip:${slotDef.id}`}
                                    className="touch-btn flex-1 min-w-0 truncate rounded border border-amber-400/50 bg-amber-500/20 px-2 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                                  >
                                    {equipped ? 'Trocar: ' : 'Equipar: '}
                                    {unequippedOptions[0].name} (+
                                    {unequippedOptions[0].warmthBonus ?? 0}°)
                                  </button>
                                )}

                                {unequippedOptions.length > 1 && (
                                  <div className="flex w-full items-center gap-1">
                                    <select
                                      value={selectedAltId}
                                      onChange={(e) =>
                                        setSlotChoiceBySlot((prev) => ({
                                          ...prev,
                                          [slotDef.id]: e.target.value,
                                        }))
                                      }
                                      className="min-w-0 flex-1 rounded border border-white/15 bg-black/50 px-2 py-1 text-[11px]"
                                    >
                                      {unequippedOptions.map((opt) => (
                                        <option key={opt.id} value={opt.id}>
                                          {opt.name} (+{opt.warmthBonus ?? 0}°C)
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => handleEquipSlot(slotDef.id, selectedAltId)}
                                      disabled={!selectedAltId || busyKey === `equip:${slotDef.id}`}
                                      className="touch-btn rounded border border-amber-400/50 bg-amber-500/20 px-2 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-500/30 shrink-0"
                                    >
                                      {equipped ? 'Trocar' : 'Equipar'}
                                    </button>
                                  </div>
                                )}

                                {!equipped && unequippedOptions.length === 0 && (
                                  <div className="flex w-full items-center justify-between gap-2 text-[11px]">
                                    <span style={{ color: 'var(--theme-text-muted)' }}>
                                      Sem peça costurada
                                    </span>
                                    {onOpenCraftArea && (
                                      <button
                                        type="button"
                                        onClick={() => onOpenCraftArea('sewing')}
                                        className="font-bold text-amber-300 hover:underline"
                                      >
                                        Costurar
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
              {canModifySelectedBackpack && (
                <form
                  onSubmit={handleAddBackpackItem}
                  className="rounded-[var(--theme-radius)] border border-amber-400/25 bg-black/30 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                      Adicionar item na mochila de {activeSurvivor.name}
                    </p>
                    {!lobbyOpen && !isGlobalAdmin && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-rose-300">
                        <Lock className="h-3 w-3" aria-hidden="true" /> Lobby fechado
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      required
                      maxLength={60}
                      list="yj-backpack-item-suggestions"
                      value={bpName}
                      onChange={(e) => setBpName(e.target.value)}
                      placeholder="Nome (ex: Lenha, Pedras, Carne Crua, Ervas...)"
                      className="sm:col-span-5 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                    />
                    <select
                      value={bpCategory}
                      onChange={(e) => setBpCategory(e.target.value as YjBackpackCategory)}
                      className="sm:col-span-3 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                    >
                      <option value="resource">Recurso</option>
                      <option value="food">Comida</option>
                      <option value="weapon">Arma</option>
                      <option value="item">Item</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={bpQty}
                      onChange={(e) => setBpQty(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
                      className="sm:col-span-2 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs tabular-nums focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={bpAdding || !bpName.trim()}
                      className="sm:col-span-2 touch-btn inline-flex items-center justify-center gap-1 rounded-[var(--theme-radius-sm)] border border-amber-400/60 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/30 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bpAdding ? '...' : 'Guardar'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      maxLength={240}
                      value={bpNotes}
                      onChange={(e) => setBpNotes(e.target.value)}
                      placeholder="Nota rápida / efeito (opcional)"
                      className="flex-1 min-w-[180px] rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs focus:border-amber-400 focus:outline-none"
                    />
                    <label className="touch-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/35 px-2.5 py-1.5 text-xs font-semibold hover:bg-black/55 whitespace-nowrap">
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bpImageUrl ? 'Foto OK' : 'Foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadBackpackPhoto}
                        className="hidden"
                      />
                    </label>
                  </div>
                </form>
              )}

              {visibleBackpackItems.length === 0 ? (
                <div className="rounded-[var(--theme-radius)] border border-white/10 bg-black/20 p-6 text-center text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Nenhum item guardado nesta mochila ainda.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {visibleBackpackItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/30 p-3"
                    >
                      {safeHomeBgImageUrl(item.imageUrl) ? (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomedImage({
                              title: item.name,
                              subtitle: categoryLabel(item.category),
                              imageUrl: item.imageUrl,
                            })
                          }
                          className="h-12 w-12 shrink-0 overflow-hidden rounded-[var(--theme-radius-sm)] border border-white/15"
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/40 text-amber-300/75">
                          <Package className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold truncate">{item.name}</p>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200 shrink-0">
                            {categoryLabel(item.category)}
                          </span>
                          {item.category === 'clothing' && item.craftedFromSewing && (
                            <span className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums shrink-0">
                              +{item.warmthBonus ?? 0}°C
                            </span>
                          )}
                        </div>
                        {item.notes && (
                          <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                            {item.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {canModifySelectedBackpack ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                adjustYjBackpackItemQty(partyId, activeSurvivor.id, item.id, -1)
                              }
                              aria-label="Diminuir quantidade"
                              className="h-7 w-7 rounded border border-white/15 bg-black/45 text-xs font-bold hover:bg-white/10"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-extrabold tabular-nums">
                              {item.quantity}x
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                adjustYjBackpackItemQty(partyId, activeSurvivor.id, item.id, 1)
                              }
                              aria-label="Aumentar quantidade"
                              className="h-7 w-7 rounded border border-white/15 bg-black/45 text-xs font-bold hover:bg-white/10"
                            >
                              +
                            </button>
                            {otherCharacters.length > 0 && item.quantity > 0 && (
                              <button
                                type="button"
                                onClick={() => handleOpenDonateModal(item)}
                                title={`Doar ${item.name} para colega`}
                                aria-label={`Doar ${item.name}`}
                                className="ml-0.5 inline-flex h-7 items-center gap-1 rounded border border-sky-400/40 bg-sky-500/15 px-2 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25"
                              >
                                <Send className="h-3 w-3" aria-hidden="true" />
                                <span className="hidden sm:inline">Doar</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeYjBackpackItem(partyId, activeSurvivor.id, item.id)}
                              aria-label="Remover item"
                              className="ml-0.5 flex h-7 w-7 items-center justify-center rounded border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs font-extrabold tabular-nums px-2">
                            {item.quantity}x
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: CRAFT — Built Camp Structures Strip (when viewing Buildings)    */}
      {/* ==================================================================== */}
      {activeTab === 'craft' && (craftFilter === 'all' || craftFilter === 'building') && partyId && (
        <div className="rounded-[var(--theme-radius-sm)] border border-emerald-400/25 bg-emerald-950/15 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              Estruturas já construídas no acampamento ({buildings.length})
            </span>
          </div>
          {buildings.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Nenhuma estrutura erguida ainda. Use recursos da mochila abaixo para construir.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {buildings.map((b) => (
                <div
                  key={b.id}
                  className="inline-flex items-center gap-2 rounded-[var(--theme-radius-sm)] border border-emerald-400/35 bg-black/35 px-2.5 py-1.5 text-xs"
                >
                  <Hammer className="h-3.5 w-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                  <span className="font-bold">{b.name}</span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-200 tabular-nums">
                    {b.builtCount}x
                  </span>
                  {isGlobalAdmin && (
                    <button
                      type="button"
                      onClick={() => deleteYjBuilding(partyId, b.id)}
                      aria-label={`Remover ${b.name}`}
                      className="text-rose-300/80 hover:text-rose-200"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: TRAUMAS — Strict 1-per-character, GM-only Assignment            */}
      {/* ==================================================================== */}
      {activeTab === 'trauma' && (
        <div className="rounded-[var(--theme-radius)] border border-rose-400/30 bg-rose-950/15 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-300 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-200">
                  Trauma Ativo por Sobrevivente (máx. 1 por jogador)
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                  Apenas o Mestre pode atribuir, trocar ou remover o trauma de cada sobrevivente.
                </p>
              </div>
            </div>
            {!isGlobalAdmin && (
              <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/30 px-2 py-1 text-[10px] font-bold uppercase text-rose-200 shrink-0">
                <Lock className="h-3 w-3" aria-hidden="true" /> Só Mestre
              </span>
            )}
          </div>

          {!partyId || allCharacters.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              {partyId
                ? 'Nenhum sobrevivente criado nesta mesa ainda.'
                : 'Atribuição fica disponível quando houver uma mesa de Yellowjackets aberta.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {allCharacters.map((char) => {
                const activeTrauma = traumasByChar[char.id];
                const chosenId = traumaChoiceByChar[char.id] || activeTrauma?.traumaId || traumaCatalog[0]?.id || '';
                return (
                  <div
                    key={char.id}
                    className="rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/35 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{char.name}</p>
                        <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          Nível {char.level ?? 1} · Selvageria {char.savagery ?? 0}% (
                          {getYjSavageryStage(char.savagery).title})
                          {char.assignedPlayerName ? ` · Jogador: ${char.assignedPlayerName}` : ''}
                        </p>
                      </div>
                      {activeTrauma ? (
                        <span className="rounded border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-rose-200 shrink-0">
                          {activeTrauma.title}
                        </span>
                      ) : (
                        <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold opacity-75 shrink-0">
                          Sem trauma
                        </span>
                      )}
                    </div>

                    {activeTrauma && (
                      <div className="flex items-start gap-2.5 rounded border border-rose-400/20 bg-rose-950/20 p-2">
                        {safeHomeBgImageUrl(activeTrauma.imageUrl) && (
                          <img
                            src={activeTrauma.imageUrl}
                            alt={activeTrauma.title}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded object-cover shrink-0 border border-rose-400/30"
                          />
                        )}
                        <div className="min-w-0 text-[11px]">
                          {activeTrauma.effect && (
                            <p className="font-semibold text-rose-200">{activeTrauma.effect}</p>
                          )}
                          {activeTrauma.description && (
                            <p className="opacity-80 line-clamp-2 mt-0.5">{activeTrauma.description}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {isGlobalAdmin && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <select
                          value={chosenId}
                          onChange={(e) =>
                            setTraumaChoiceByChar((prev) => ({ ...prev, [char.id]: e.target.value }))
                          }
                          disabled={traumaCatalog.length === 0}
                          className="min-w-0 flex-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2 py-1.5 text-xs focus:border-rose-400 focus:outline-none"
                        >
                          {traumaCatalog.length === 0 ? (
                            <option value="">Sem traumas no catálogo</option>
                          ) : (
                            traumaCatalog.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))
                          )}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAssignTrauma(char)}
                          disabled={traumaCatalog.length === 0 || busyKey === `trauma:${char.id}`}
                          className="touch-btn rounded-[var(--theme-radius-sm)] border border-rose-400/55 bg-rose-500/20 px-2.5 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-500/30 whitespace-nowrap shrink-0"
                        >
                          {activeTrauma ? 'Trocar' : 'Atribuir'}
                        </button>
                        {activeTrauma && (
                          <button
                            type="button"
                            onClick={() => handleClearTrauma(char)}
                            disabled={busyKey === `cleartrauma:${char.id}`}
                            aria-label="Remover trauma"
                            className="touch-btn rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 p-1.5 text-rose-200 hover:bg-rose-500/20 shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: ATRIBUTOS & PERÍCIAS (CONSULTA FÁCIL + PERÍCIAS EXTRAS)         */}
      {/* ==================================================================== */}
      {activeTab === 'attributes' && (
        <div className="space-y-4">
          <div className="rounded-[var(--theme-radius-sm)] border border-amber-400/35 bg-amber-950/15 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                Regras Base de Atributos &amp; Testes
              </p>
              <span className="font-mono text-xs font-bold text-amber-100 tabular-nums">
                Dificuldade Base: 35 · Dado: 3d20
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
              Os 6 atributos iniciam em <strong className="text-amber-200">0</strong> e são adicionados pelo Mestre (15 pontos base + bônus da Classe).{' '}
              Para testar uma ação, role <strong className="text-amber-200">3d20 + Atributo + Perícia</strong>.{' '}
              Referência de Vida (PV): <strong className="text-emerald-300 font-mono">20 + VIGOR × 10</strong> (controle mantido manual na ficha).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* 6 BASE ATTRIBUTES */}
            <div className="lg:col-span-6 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                Os 6 Atributos Base
              </h3>
              <div className="space-y-2">
                {YJ_BASE_ATTRIBUTES.map((attr) => {
                  const charAttr = resolvedAssigned?.attributes?.find(
                    (a) =>
                      a.id === attr.id ||
                      a.name.toLowerCase() === attr.name.toLowerCase(),
                  );
                  return (
                    <div
                      key={attr.id}
                      className="rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/30 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-amber-100">
                            {attr.name}
                          </h4>
                          <p className="text-[11px] font-semibold text-amber-300/90">
                            {attr.shortTag}
                          </p>
                        </div>
                        {charAttr && (
                          <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-mono text-sm font-extrabold text-amber-100 tabular-nums shrink-0">
                            {charAttr.value}
                          </span>
                        )}
                      </div>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {attr.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 13+ PERÍCIAS + HYPOTHETICAL SCENE + GM CUSTOM SKILL ADDER */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                  Perícias (Escolha 1 com Bônus de +5 no Teste)
                </h3>
              </div>

              <div className="rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/30 divide-y divide-white/10">
                {YJ_BASE_SKILLS.map((sk) => {
                  const charSkill = resolvedAssigned?.skills?.find(
                    (s) =>
                      s.id === sk.id ||
                      s.name.toLowerCase() === sk.name.toLowerCase(),
                  );
                  return (
                    <div
                      key={sk.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="font-bold truncate">{sk.name}</span>
                        <span className="font-mono text-[11px] text-amber-300/85 shrink-0">
                          ({sk.attributeCode})
                        </span>
                      </div>
                      {charSkill && (
                        <span
                          className={`font-mono text-xs font-extrabold tabular-nums shrink-0 ${
                            charSkill.value > 0 ? 'text-amber-300' : 'opacity-60'
                          }`}
                        >
                          {charSkill.value > 0 ? `+${charSkill.value}` : charSkill.value}
                        </span>
                      )}
                    </div>
                  );
                })}

                {entriesByKind.skill.map((customSk) => {
                  const charSkill = resolvedAssigned?.skills?.find(
                    (s) =>
                      s.id === customSk.id ||
                      s.name.toLowerCase() === customSk.name.toLowerCase(),
                  );
                  const code = customSk.attributeCode || customSk.attributes || 'DES';
                  return (
                    <div
                      key={customSk.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs bg-amber-500/5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-amber-100 truncate">
                            {customSk.name}
                          </span>
                          <span className="font-mono text-[11px] text-amber-300 shrink-0">
                            ({code})
                          </span>
                        </div>
                        {customSk.description && (
                          <p
                            className="text-[11px] truncate"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {customSk.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {charSkill && (
                          <span className="font-mono text-xs font-extrabold text-amber-300 tabular-nums">
                            {charSkill.value > 0 ? `+${charSkill.value}` : charSkill.value}
                          </span>
                        )}
                        {isGlobalAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteEntry(customSk)}
                            aria-label={`Remover perícia ${customSk.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-[var(--theme-radius-sm)] border border-sky-400/30 bg-sky-950/20 p-3 space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-200">
                  Cena hipotética — Como usar na prática
                </p>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  As perícias são valores extras que agregam em testes específicos. Exemplo: você está correndo de um animal na floresta, mas no caminho de fuga tem um tronco caído e precisa pular para não cair. Você joga o dado base{' '}
                  <strong className="text-sky-200">(3d20) + Atributo + Perícia</strong>, que nesse caso seria o{' '}
                  <strong className="underline text-amber-200">Atletismo</strong>.
                </p>
              </div>

              {isGlobalAdmin && (
                <form
                  onSubmit={handleAddCustomCatalogSkill}
                  className="rounded-[var(--theme-radius-sm)] border border-amber-400/30 bg-black/35 p-3 space-y-2"
                >
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                    Adicionar nova perícia (Mestre)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      placeholder="Ex: Natação, Navegação..."
                      className="sm:col-span-6 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                    />
                    <select
                      value={newSkillAttrCode}
                      onChange={(e) => setNewSkillAttrCode(e.target.value)}
                      className="sm:col-span-3 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2 py-2 text-xs font-semibold focus:border-amber-400 focus:outline-none"
                    >
                      {YJ_BASE_ATTRIBUTES.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.code}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={savingNewSkill || !newSkillName.trim()}
                      className="sm:col-span-3 touch-btn inline-flex items-center justify-center gap-1 rounded-[var(--theme-radius-sm)] border border-amber-400/60 bg-amber-500/20 px-2.5 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/30 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{savingNewSkill ? '...' : 'Criar'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    maxLength={140}
                    value={newSkillNotes}
                    onChange={(e) => setNewSkillNotes(e.target.value)}
                    placeholder="Quando usar esta perícia (opcional)"
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: CLASSES & COLMEIA DE HABILIDADES (NÍVEL 1 → NÍVEL 5)           */}
      {/* ==================================================================== */}
      {activeTab === 'class' && (() => {
        const classCounts: Record<YjClassId, LiveLobbyCharacter[]> = {
          capita: [],
          atacante: [],
          zagueira: [],
          goleira: [],
          reserva: [],
        };
        for (const c of allCharacters) {
          if (c.yjClassId && classCounts[c.yjClassId]) {
            classCounts[c.yjClassId].push(c);
          }
        }

        const activeHiveMeta = getYjClassMeta(selectedHiveClassId) || YJ_CLASSES[0];
        const targetHiveChar: LiveLobbyCharacter | null = isGlobalAdmin
          ? allCharacters.find((c) => c.id === hiveViewCharId) || resolvedAssigned
          : resolvedAssigned;
        const targetPicks = targetHiveChar?.yjSkillPicks || [];
        const targetHasSameClass = targetHiveChar?.yjClassId === selectedHiveClassId;

        const resolveHiveNode = (level: 1 | 2 | 3 | 4 | 5, side: 'left' | 'right') => {
          const def = YJ_HIVE_SKILLS.find(
            (s) => s.yjClassId === selectedHiveClassId && s.level === level && s.side === side,
          );
          const override = entriesByKind.hive_skill.find(
            (e) =>
              (def && e.id === def.id) ||
              (e.yjClassId === selectedHiveClassId &&
                e.hiveLevel === level &&
                e.hiveSide === side),
          );
          return {
            id: override?.id || def?.id || `yj_hive_${selectedHiveClassId}_n${level}_${side}`,
            yjClassId: selectedHiveClassId,
            level,
            side,
            name: override?.name || def?.name || `Habilidade N${level}`,
            description: override?.description || def?.description || '',
            skillCost: override?.skillCost ?? def?.defaultCost ?? 1,
            skillCurrency: (override?.skillCurrency === 'fame'
              ? 'fame'
              : override?.skillCurrency === 'money'
                ? 'money'
                : def?.defaultCurrency || 'money') as 'money' | 'fame',
            catalogEntry: override || null,
          };
        };

        return (
          <div className="space-y-5">
            {/* Como funciona + Limite de Vagas por Classe */}
            <div className="rounded-[var(--theme-radius-sm)] border border-amber-400/35 bg-amber-950/15 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                  Classes Oficiais &amp; Limites da Equipe
                </p>
                <span className="text-[11px] font-semibold text-amber-100/80">
                  Bônus somam automaticamente na ficha · Apenas quem possui a classe pode comprar na Colmeia
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                {YJ_CLASSES.map((cls) => {
                  const used = classCounts[cls.id].length;
                  const over = used > cls.maxPlayers;
                  const full = used >= cls.maxPlayers;
                  return (
                    <span
                      key={cls.id}
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 ${
                        over
                          ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                          : full
                            ? 'border-amber-400/55 bg-amber-500/20 text-amber-200'
                            : 'border-white/15 bg-black/35 text-zinc-200'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: cls.accentHex }}
                      />
                      <span className="font-sans font-bold">{cls.name}:</span>
                      <span>
                        {used}/{cls.limitLabel}
                      </span>
                      {over && (
                        <span className="font-sans text-[10px] font-extrabold text-rose-300">
                          (Excedido)
                        </span>
                      )}
                      {!over && full && (
                        <span className="font-sans text-[10px] font-bold text-amber-300">
                          (Cheia)
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 5 Class Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {YJ_CLASSES.map((cls) => {
                const overrideClass = entriesByKind.class.find(
                  (e) => e.id === cls.catalogId || e.yjClassId === cls.id,
                );
                const assignedList = classCounts[cls.id];
                const isFull = assignedList.length >= cls.maxPlayers;
                const isOver = assignedList.length > cls.maxPlayers;
                const selectedCharForAssign =
                  classAssignCharChoice[cls.id] ||
                  allCharacters.find((c) => c.yjClassId !== cls.id)?.id ||
                  allCharacters[0]?.id ||
                  '';

                return (
                  <article
                    key={cls.id}
                    className="flex flex-col justify-between gap-3 rounded-[var(--theme-radius)] border bg-black/35 p-3.5"
                    style={{
                      borderColor:
                        selectedHiveClassId === cls.id
                          ? cls.accentHex
                          : 'rgba(255,255,255,0.12)',
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cls.accentHex }}
                            />
                            <h3 className="text-base font-extrabold truncate">
                              {overrideClass?.name || cls.name}
                            </h3>
                          </div>
                          <p
                            className="text-[11px] font-semibold mt-0.5"
                            style={{ color: cls.accentHex }}
                          >
                            {cls.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                              isOver
                                ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                                : isFull
                                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                                  : 'border-white/15 bg-black/40 text-zinc-200'
                            }`}
                          >
                            {assignedList.length}/{cls.limitLabel}
                          </span>
                          {isGlobalAdmin && overrideClass && (
                            <button
                              type="button"
                              onClick={() => setEditingDraft(entryToDraft(overrideClass))}
                              aria-label={`Editar ${cls.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded border border-white/15 bg-black/40 hover:bg-white/10"
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rounded bg-white/8 px-2.5 py-1.5 text-[11px] font-bold text-amber-100">
                        {overrideClass?.attributes || cls.attributesSummary}
                      </div>

                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {overrideClass?.description || cls.description}
                      </p>

                      {assignedList.length > 0 && (
                        <p className="text-[11px] text-emerald-200 font-semibold">
                          Atribuída a:{' '}
                          {assignedList
                            .map((c) =>
                              c.assignedPlayerName
                                ? `${c.name} (${c.assignedPlayerName})`
                                : c.name,
                            )
                            .join(', ')}
                        </p>
                      )}

                      {isFull && (
                        <p
                          className={`flex items-center gap-1 text-[11px] font-bold ${
                            isOver ? 'text-rose-300' : 'text-amber-300'
                          }`}
                        >
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            {isOver
                              ? `Limite de ${cls.maxPlayers} excedido`
                              : `Vagas completas (${assignedList.length}/${cls.limitLabel})`}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pt-1 border-t border-white/10">
                      {isGlobalAdmin &&
                        partyId &&
                        allCharacters.length > 0 &&
                        onAssignCharacterYjClass && (
                          <div className="flex items-center gap-1.5">
                            <select
                              value={selectedCharForAssign}
                              onChange={(e) =>
                                setClassAssignCharChoice((prev) => ({
                                  ...prev,
                                  [cls.id]: e.target.value,
                                }))
                              }
                              aria-label={`Selecionar sobrevivente para ${cls.name}`}
                              className="min-w-0 flex-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/50 px-2 py-1.5 text-xs"
                            >
                              {allCharacters.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name} (Nv.{c.level ?? 1} · {c.savagery ?? 0}%
                                  {c.yjClassId
                                    ? ` · ${getYjClassMeta(c.yjClassId)?.name || c.yjClassId}`
                                    : ''}
                                  )
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!selectedCharForAssign || busyKey === `assign:${cls.id}`}
                              onClick={async () => {
                                if (!selectedCharForAssign) return;
                                setBusyKey(`assign:${cls.id}`);
                                try {
                                  await onAssignCharacterYjClass(selectedCharForAssign, cls.id);
                                  setFeedback({
                                    type: 'ok',
                                    text: `Classe ${cls.name} atribuída! Bônus aplicados na ficha.`,
                                  });
                                } catch (err) {
                                  setFeedback({
                                    type: 'err',
                                    text:
                                      err instanceof Error
                                        ? err.message
                                        : 'Erro ao atribuir classe.',
                                  });
                                } finally {
                                  setBusyKey(null);
                                }
                              }}
                              className="touch-btn rounded-[var(--theme-radius-sm)] border border-amber-400/55 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-500/30 whitespace-nowrap shrink-0"
                            >
                              {busyKey === `assign:${cls.id}` ? '...' : 'Atribuir'}
                            </button>
                          </div>
                        )}

                      <button
                        type="button"
                        onClick={() => setSelectedHiveClassId(cls.id)}
                        className={`touch-btn w-full rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition ${
                          selectedHiveClassId === cls.id
                            ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                            : 'border-white/15 bg-black/40 hover:bg-white/10'
                        }`}
                      >
                        {selectedHiveClassId === cls.id
                          ? `Colmeia de ${cls.name} (Aberta abaixo)`
                          : `Ver Colmeia de ${cls.name} (N1→N5)`}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* COLMEIA DE HABILIDADES — ÁRVORE VERTICAL TOP-TO-BOTTOM (NÍVEL 1 → NÍVEL 5) */}
            <section
              aria-label={`Colmeia de Habilidades de ${activeHiveMeta.name}`}
              className="rounded-[var(--theme-radius)] border border-amber-400/40 bg-black/35 p-4 space-y-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                    Colmeia de Habilidades · De cima para baixo (Esquerda ou Direita)
                  </p>
                  <h3 className="text-lg font-extrabold flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: activeHiveMeta.accentHex }}
                    />
                    <span>{activeHiveMeta.name}</span>
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    Escolha 1 lado por nível (Esquerdo ou Direito). Apenas o jogador com a classe {activeHiveMeta.name} atribuída pode comprar.
                  </p>
                </div>

                {isGlobalAdmin && allCharacters.length > 0 && (
                  <label className="flex items-center gap-2 text-xs shrink-0">
                    <span className="font-semibold opacity-80">Ver progresso de:</span>
                    <select
                      value={hiveViewCharId}
                      onChange={(e) => setHiveViewCharId(e.target.value)}
                      className="rounded-[var(--theme-radius-sm)] border border-white/20 bg-black/50 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {allCharacters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (Nv.{c.level}
                          {c.yjClassId ? ` · ${getYjClassMeta(c.yjClassId)?.name}` : ''})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {/* Class Switcher Tabs inside Colmeia */}
              <div className="flex flex-wrap items-center gap-1.5">
                {YJ_CLASSES.map((cls) => {
                  const selected = selectedHiveClassId === cls.id;
                  const isMyClass = resolvedAssigned?.yjClassId === cls.id;
                  return (
                    <button
                      key={`hive-tab-${cls.id}`}
                      type="button"
                      onClick={() => setSelectedHiveClassId(cls.id)}
                      className={`touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 py-1.5 text-xs font-bold transition ${
                        selected
                          ? 'bg-amber-500/25 text-amber-50'
                          : 'border-white/10 bg-black/35 text-zinc-300 hover:bg-white/10'
                      }`}
                      style={selected ? { borderColor: cls.accentHex } : undefined}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: cls.accentHex }}
                      />
                      <span>{cls.name}</span>
                      {isMyClass && (
                        <span className="text-[10px] font-extrabold text-emerald-300">
                          (Sua)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {targetHiveChar && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/40 px-3 py-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-bold">
                      {targetHiveChar.name} · Nível {targetHiveChar.level}
                    </span>
                    <span className="text-amber-200 font-semibold">
                      Classe:{' '}
                      {targetHiveChar.yjClassId
                        ? getYjClassMeta(targetHiveChar.yjClassId)?.name
                        : 'Sem classe'}
                    </span>
                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                      <Coins className="inline h-3.5 w-3.5 mr-1" aria-hidden="true" />
                      ${targetHiveChar.money ?? 0}
                    </span>
                    <span className="font-mono font-bold text-purple-300 tabular-nums">
                      <Award className="inline h-3.5 w-3.5 mr-1" aria-hidden="true" />
                      ★{targetHiveChar.fame ?? 0}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums">
                    {targetPicks.length}/5 compradas
                  </span>
                </div>
              )}

              {/* Vertical Top-to-Bottom Tree: Nível 1 -> Nível 5 */}
              <div className="relative space-y-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden md:block absolute left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-amber-400/35"
                />

                {([1, 2, 3, 4, 5] as const).map((lvl) => {
                  const leftNode = resolveHiveNode(lvl, 'left');
                  const rightNode = resolveHiveNode(lvl, 'right');
                  const rowPick = targetHasSameClass
                    ? targetPicks.find((p) => p.level === lvl) || null
                    : null;

                  const renderHiveNodeCard = (
                    node: ReturnType<typeof resolveHiveNode>,
                    sideLabel: 'Esquerda' | 'Direita',
                  ) => {
                    const isPickedThis =
                      rowPick &&
                      (rowPick.skillId === node.id || rowPick.side === node.side);
                    const isPickedOpposite = Boolean(rowPick && !isPickedThis);
                    const canBuyerPurchase = Boolean(
                      partyId &&
                        lobbyOpen &&
                        onPurchaseYjHiveSkill &&
                        resolvedAssigned &&
                        resolvedAssigned.assignedPlayerId === currentUserId &&
                        resolvedAssigned.yjClassId === selectedHiveClassId &&
                        resolvedAssigned.level >= lvl &&
                        !rowPick,
                    );
                    const hasEnoughFunds =
                      node.skillCost <= 0 ||
                      !resolvedAssigned ||
                      (node.skillCurrency === 'fame'
                        ? (resolvedAssigned.fame ?? 0) >= node.skillCost
                        : (resolvedAssigned.money ?? 0) >= node.skillCost);

                    let lockReason = '';
                    if (!partyId) {
                      lockReason = 'Entre em uma mesa ativa para comprar';
                    } else if (!lobbyOpen) {
                      lockReason = 'Lobby fechado';
                    } else if (!resolvedAssigned) {
                      lockReason = 'Vincule um personagem primeiro';
                    } else if (resolvedAssigned.yjClassId !== selectedHiveClassId) {
                      lockReason = `Exclusiva da classe ${activeHiveMeta.name}`;
                    } else if (resolvedAssigned.level < lvl) {
                      lockReason = `Requer Nível ${lvl}`;
                    } else if (isPickedOpposite) {
                      lockReason = 'Lado oposto já escolhido neste nível';
                    } else if (!hasEnoughFunds) {
                      lockReason =
                        node.skillCurrency === 'fame'
                          ? `Precisa de ★${node.skillCost}`
                          : `Precisa de $${node.skillCost}`;
                    }

                    const costLabel =
                      node.skillCost <= 0
                        ? 'Grátis'
                        : node.skillCurrency === 'fame'
                          ? `★${node.skillCost}`
                          : `$${node.skillCost}`;

                    return (
                      <div
                        className={`flex flex-col justify-between gap-2.5 rounded-[var(--theme-radius-sm)] border p-3 transition ${
                          isPickedThis
                            ? 'border-emerald-400/75 bg-emerald-500/15'
                            : isPickedOpposite
                              ? 'border-white/10 bg-black/25 opacity-60'
                              : 'border-amber-400/30 bg-black/45'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300/85">
                                Lado {sideLabel} · Nível {lvl}
                                {lvl === 5 ? ' (Ultimate)' : ''}
                              </span>
                              <h4 className="text-sm font-extrabold leading-snug text-amber-50">
                                {node.name}
                              </h4>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums ${
                                  node.skillCost <= 0
                                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                    : node.skillCurrency === 'fame'
                                      ? 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                                      : 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                                }`}
                              >
                                {costLabel}
                              </span>
                              {isGlobalAdmin && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingDraft({
                                      id: node.id,
                                      kind: 'hive_skill',
                                      name: node.name,
                                      subtitle: `Nível ${lvl}${lvl === 5 ? ' · Ultimate' : ''} · ${sideLabel}`,
                                      description: node.description,
                                      attributes: '',
                                      passive: '',
                                      weakness: '',
                                      imageUrl: node.catalogEntry?.imageUrl || '',
                                      galleryImages: [],
                                      requirements: [],
                                      outputQty: 1,
                                      clothingSlot: '',
                                      warmthBonus: 0,
                                      yjClassId: selectedHiveClassId,
                                      hiveLevel: lvl,
                                      hiveSide: node.side,
                                      skillCost: node.skillCost,
                                      skillCurrency: node.skillCurrency,
                                      sortOrder: node.catalogEntry?.sortOrder ?? lvl * 10,
                                    })
                                  }
                                  aria-label={`Editar ${node.name}`}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-white/15 bg-black/45 hover:bg-white/10"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p
                            className="text-xs leading-relaxed"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {node.description}
                          </p>
                        </div>

                        <div className="pt-1 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                          {isPickedThis ? (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-300">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Habilidade Adquirida
                            </span>
                          ) : canBuyerPurchase && hasEnoughFunds ? (
                            <button
                              type="button"
                              disabled={busyKey === `buy:${node.id}`}
                              onClick={async () => {
                                if (!resolvedAssigned || !onPurchaseYjHiveSkill) return;
                                setBusyKey(`buy:${node.id}`);
                                try {
                                  await onPurchaseYjHiveSkill(resolvedAssigned.id, {
                                    id: node.id,
                                    name: node.name,
                                    description: node.description,
                                    yjClassId: selectedHiveClassId,
                                    hiveLevel: lvl,
                                    hiveSide: node.side,
                                    skillCost: node.skillCost,
                                    skillCurrency: node.skillCurrency,
                                  });
                                  setFeedback({
                                    type: 'ok',
                                    text: `"${node.name}" comprada na Colmeia!`,
                                  });
                                } catch (err) {
                                  setFeedback({
                                    type: 'err',
                                    text:
                                      err instanceof Error
                                        ? err.message
                                        : 'Erro ao comprar habilidade.',
                                  });
                                } finally {
                                  setBusyKey(null);
                                }
                              }}
                              className="touch-btn w-full min-h-[42px] rounded-[var(--theme-radius-sm)] border border-amber-400/75 bg-amber-500/25 px-3 text-xs font-extrabold text-amber-50 hover:bg-amber-500/35"
                            >
                              {busyKey === `buy:${node.id}`
                                ? 'Comprando...'
                                : `Comprar (${costLabel})`}
                            </button>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-semibold"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{lockReason || 'Bloqueada'}</span>
                            </span>
                          )}

                          {isGlobalAdmin && isPickedThis && targetHiveChar && onResetYjHivePick && (
                            <button
                              type="button"
                              disabled={busyKey === `reset:${targetHiveChar.id}:${lvl}`}
                              onClick={async () => {
                                setBusyKey(`reset:${targetHiveChar.id}:${lvl}`);
                                try {
                                  await onResetYjHivePick(targetHiveChar.id, lvl);
                                  setFeedback({
                                    type: 'ok',
                                    text: `Escolha de Nível ${lvl} resetada e reembolsada.`,
                                  });
                                } catch (err) {
                                  setFeedback({
                                    type: 'err',
                                    text:
                                      err instanceof Error
                                        ? err.message
                                        : 'Erro ao resetar nível.',
                                  });
                                } finally {
                                  setBusyKey(null);
                                }
                              }}
                              className="touch-btn inline-flex items-center gap-1 rounded border border-rose-400/40 bg-rose-500/15 px-2 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              Resetar N{lvl}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  };

                  return (
                    <div
                      key={`hive-row-${lvl}`}
                      className="relative grid grid-cols-1 md:grid-cols-11 gap-3 items-stretch"
                    >
                      <div className="md:hidden flex items-center justify-center">
                        <span className="inline-flex items-center rounded-full border border-amber-400/60 bg-amber-500/20 px-3 py-1 font-mono text-xs font-extrabold text-amber-100">
                          Nível {lvl}
                          {lvl === 5 ? ' · Ultimate' : ''}
                        </span>
                      </div>

                      <div className="md:col-span-5">
                        {renderHiveNodeCard(leftNode, 'Esquerda')}
                      </div>

                      <div className="hidden md:flex md:col-span-1 items-center justify-center relative z-10">
                        <div className="flex flex-col items-center justify-center rounded-full border-2 border-amber-400/80 bg-zinc-950 px-2.5 py-1.5 text-center shadow-lg">
                          <span className="font-mono text-xs font-extrabold text-amber-200">
                            Nv.{lvl}
                          </span>
                          {lvl === 5 && (
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-400">
                              Ult
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="md:col-span-5">
                        {renderHiveNodeCard(rightNode, 'Direita')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* CATALOG CARDS (Animais, Craft, Mecânicas, Traumas)                    */}
      {/* ==================================================================== */}
      {activeTab !== 'backpack' && activeTab !== 'attributes' && activeTab !== 'class' && (
        <>
          {activeTab === 'trauma' && (
            <div className="pt-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                Catálogo de Traumas ({visibleCatalogEntries.length})
              </p>
            </div>
          )}

          {visibleCatalogEntries.length === 0 ? (
            <div className="rounded-[var(--theme-radius)] border border-white/10 bg-black/20 p-6 text-center space-y-2">
              <p className="text-sm font-bold">Nenhum registro nesta aba ainda.</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isGlobalAdmin
                  ? 'Clique em "Modelos iniciais" para popular exemplos prontos ou em "Novo(a)" para criar o seu com foto.'
                  : 'O Mestre ainda não adicionou registros nesta seção.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {visibleCatalogEntries.map((entry) => {
                const hasCover = Boolean(safeHomeBgImageUrl(entry.imageUrl));
                const reqs = entry.requirements || [];
                const hasRequirements = reqs.length > 0;
                const allReqsMet =
                  Boolean(partyId && activeSurvivor) &&
                  hasRequirements &&
                  reqs.every((r) => getStockForRequirement(activeBackpackItems, r.itemName) >= r.qty);
                const builtDoc = builtByCatalogId[entry.id];

                return (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between gap-3 rounded-[var(--theme-radius)] border border-white/12 bg-black/30 p-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-3">
                        {hasCover ? (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomedImage({
                                title: entry.name,
                                subtitle: entry.subtitle,
                                imageUrl: entry.imageUrl,
                              })
                            }
                            className="h-20 w-20 shrink-0 overflow-hidden rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40"
                          >
                            <img
                              src={entry.imageUrl}
                              alt={entry.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-dashed border-white/15 bg-black/30 text-amber-300/60">
                            {(() => {
                              const Icon = tabIcon(entry.kind);
                              return <Icon className="h-7 w-7" aria-hidden="true" />;
                            })()}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm sm:text-base font-extrabold leading-tight">
                              {entry.name}
                            </h3>
                            {isGlobalAdmin && (
                              <div className="flex items-center gap-1 shrink-0">
                                {!persistedIds.has(entry.id) && (
                                  <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                    Oficial
                                  </span>
                                )}
                                <label
                                  title={`Alterar foto de ${entry.name}`}
                                  aria-label={`Alterar foto de ${entry.name}`}
                                  className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-white/15 bg-black/40 hover:bg-white/10 ${
                                    busyKey === `photo:${entry.id}` ? 'opacity-50 pointer-events-none' : ''
                                  }`}
                                >
                                  <Camera className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => void handleQuickUploadEntryPhoto(entry, e)}
                                    className="hidden"
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => setEditingDraft(entryToDraft(entry))}
                                  aria-label={`Editar ${entry.name}`}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-white/15 bg-black/40 hover:bg-white/10"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEntry(entry)}
                                  disabled={busyKey === `del:${entry.id}`}
                                  title={`Excluir ${entry.name}`}
                                  aria-label={`Excluir ${entry.name}`}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-rose-400/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>

                          {(entry.subtitle || activeTab === 'craft') && (
                            <p className="text-xs font-semibold text-amber-300/90 mt-0.5">
                              {activeTab === 'craft' ? craftKindLabel(entry.kind) : ''}
                              {entry.kind === 'sewing' && entry.clothingSlot
                                ? ` · Slot: ${clothingSlotLabel(entry.clothingSlot)} · +${entry.warmthBonus ?? 0} °C`
                                : ''}
                              {activeTab === 'craft' && entry.subtitle ? ' · ' : ''}
                              {entry.subtitle}
                            </p>
                          )}

                          {entry.attributes && (
                            <p className="mt-1 inline-block rounded bg-white/8 px-2 py-0.5 text-[11px] font-semibold">
                              {entry.attributes}
                            </p>
                          )}
                        </div>
                      </div>

                      {entry.description && (
                        <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--theme-text-muted)' }}>
                          {entry.description}
                        </p>
                      )}

                      {entry.passive && (
                        <div className="rounded-[var(--theme-radius-sm)] border border-emerald-400/20 bg-emerald-500/8 px-2.5 py-1.5 text-xs">
                          <span className="font-bold text-emerald-300">Benefício / Efeito: </span>
                          <span>{entry.passive}</span>
                        </div>
                      )}

                      {entry.weakness && (
                        <div className="rounded-[var(--theme-radius-sm)] border border-rose-400/20 bg-rose-500/8 px-2.5 py-1.5 text-xs">
                          <span className="font-bold text-rose-300">Risco / Fraqueza: </span>
                          <span>{entry.weakness}</span>
                        </div>
                      )}

                      {/* Multi-photo Gallery for Mechanics & other entries */}
                      {entry.galleryImages && entry.galleryImages.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/80">
                            Fotos anexadas ({entry.galleryImages.length})
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {entry.galleryImages.map((imgUrl, idx) => (
                              <button
                                key={`${entry.id}-g-${idx}`}
                                type="button"
                                onClick={() =>
                                  setZoomedImage({
                                    title: `${entry.name} (${idx + 1}/${entry.galleryImages.length})`,
                                    subtitle: entry.subtitle,
                                    imageUrl: imgUrl,
                                  })
                                }
                                className="h-20 overflow-hidden rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 hover:border-amber-400/60"
                              >
                                <img
                                  src={imgUrl}
                                  alt={`${entry.name} foto ${idx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Craft Requirements from Backpack (for Item, Weapon, Building, Recipe) */}
                      {isCraftKind(entry.kind) && (
                        <div className="rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/35 p-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                            <span className="text-amber-200">Requisitos da mochila</span>
                            {entry.kind === 'building' && builtDoc ? (
                              <span className="text-emerald-300 tabular-nums">
                                Construído: {builtDoc.builtCount}x
                              </span>
                            ) : (
                              <span className="text-emerald-300 tabular-nums">
                                Rende {entry.outputQty || 1}x
                              </span>
                            )}
                          </div>

                          {reqs.length === 0 ? (
                            <p className="text-xs opacity-75">
                              {isFoundOnlyYjWeapon(entry)
                                ? 'Item pronto encontrado em jogo — não possui receita de fabricação.'
                                : 'Sem receita configurada — item obtido por coleta ou adicione requisitos para criar.'}
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {reqs.map((req, idx) => {
                                const have = getStockForRequirement(activeBackpackItems, req.itemName);
                                const ok = Boolean(activeSurvivor) && have >= req.qty;
                                return (
                                  <span
                                    key={`${req.itemName}-${idx}`}
                                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold tabular-nums border ${
                                      ok
                                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                                        : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                                    }`}
                                  >
                                    {ok ? (
                                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <Leaf className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                                    )}
                                    <span>
                                      {req.itemName}: {activeSurvivor ? `${have}/${req.qty}` : `${req.qty}x`}
                                    </span>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Craft Action Footer (Item / Weapon / Building / Recipe) */}
                    {entry.kind === 'recipe' && (
                      <button
                        type="button"
                        onClick={() => handleCook(entry)}
                        disabled={!canCraftNow || !allReqsMet || busyKey === `cook:${entry.id}`}
                        className={`touch-btn inline-flex w-full items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                          canCraftNow && allReqsMet
                            ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                            : 'border-white/10 bg-black/30 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {busyKey === `cook:${entry.id}`
                            ? 'Cozinhando...'
                            : !partyId || !activeSurvivor
                              ? 'Vincule um sobrevivente na mesa'
                              : !hasRequirements
                                ? 'Defina os requisitos para cozinhar'
                                : !allReqsMet
                                  ? 'Itens insuficientes na mochila'
                                  : 'Cozinhar (desconta da mochila)'}
                        </span>
                      </button>
                    )}

                    {entry.kind === 'building' && (
                      <button
                        type="button"
                        onClick={() => handleBuild(entry)}
                        disabled={!canCraftNow || !allReqsMet || busyKey === `build:${entry.id}`}
                        className={`touch-btn inline-flex w-full items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                          canCraftNow && allReqsMet
                            ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-100 hover:bg-emerald-500/35'
                            : 'border-white/10 bg-black/30 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {busyKey === `build:${entry.id}`
                            ? 'Construindo...'
                            : !partyId || !activeSurvivor
                              ? 'Vincule um sobrevivente na mesa'
                              : !hasRequirements
                                ? 'Defina os requisitos para construir'
                                : !allReqsMet
                                  ? 'Recursos insuficientes na mochila'
                                  : 'Construir (desconta da mochila)'}
                        </span>
                      </button>
                    )}

                    {entry.kind === 'sewing' && (
                      <button
                        type="button"
                        onClick={() => handleSewClothing(entry)}
                        disabled={!canCraftNow || !allReqsMet || busyKey === `sew:${entry.id}`}
                        className={`touch-btn inline-flex w-full items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                          canCraftNow && allReqsMet
                            ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                            : 'border-white/10 bg-black/30 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {busyKey === `sew:${entry.id}`
                            ? 'Costurando...'
                            : !partyId || !activeSurvivor
                              ? 'Vincule um sobrevivente na mesa'
                              : !hasRequirements
                                ? 'Defina os ingredientes para costurar'
                                : !allReqsMet
                                  ? 'Ingredientes insuficientes na mochila'
                                  : `Costurar (+${entry.warmthBonus ?? 0} °C)`}
                        </span>
                      </button>
                    )}

                    {(entry.kind === 'item' || entry.kind === 'weapon') && (
                      <div className="space-y-1.5">
                        {isFoundOnlyYjWeapon(entry) ? (
                          <div className="flex w-full items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-center text-[11px] font-bold text-amber-200">
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Item pronto encontrado (não criável · entregue pelo Mestre ou em jogo)</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCraftItemOrWeapon(entry)}
                            disabled={!canCraftNow || !allReqsMet || busyKey === `craft:${entry.id}`}
                            className={`touch-btn inline-flex w-full items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                              canCraftNow && allReqsMet
                                ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                                : 'border-white/10 bg-black/30 opacity-55 cursor-not-allowed'
                            }`}
                          >
                            {entry.kind === 'weapon' ? (
                              <Axe className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {busyKey === `craft:${entry.id}`
                                ? 'Criando...'
                                : !partyId || !activeSurvivor
                                  ? 'Vincule um sobrevivente na mesa'
                                  : !hasRequirements
                                    ? 'Sem receita configurada'
                                    : !allReqsMet
                                      ? 'Itens insuficientes na mochila'
                                      : entry.kind === 'weapon'
                                        ? 'Criar Arma (desconta da mochila)'
                                        : 'Criar Item (desconta da mochila)'}
                            </span>
                          </button>
                        )}

                        {isGlobalAdmin && partyId && activeSurvivor && (
                          <button
                            type="button"
                            onClick={() => handleSendCatalogItemToBackpack(entry)}
                            disabled={busyKey === `send:${entry.id}`}
                            className="touch-btn inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-bold hover:bg-white/10 whitespace-nowrap"
                          >
                            <UserCheck className="h-3 w-3 text-amber-300" aria-hidden="true" />
                            <span>
                              {busyKey === `send:${entry.id}`
                                ? 'Enviando...'
                                : `Dar direto para ${activeSurvivor.name} (Mestre)`}
                            </span>
                          </button>
                        )}
                      </div>
                    )}

                    {entry.kind === 'material' && (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => handleSendCatalogItemToBackpack(entry)}
                          disabled={!canModifySelectedBackpack || busyKey === `send:${entry.id}`}
                          className={`touch-btn inline-flex w-full items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2 text-xs font-extrabold transition whitespace-nowrap ${
                            canModifySelectedBackpack
                              ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                              : 'border-white/10 bg-black/30 opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {busyKey === `send:${entry.id}`
                              ? 'Guardando...'
                              : !partyId || !activeSurvivor
                                ? 'Entre na mesa para coletar'
                                : !canModifySelectedBackpack
                                  ? 'Lobby fechado para coleta'
                                  : `+ Coletar para mochila (${activeSurvivor.name})`}
                          </span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ==================================================================== */}
      {/* GM EDITOR MODAL                                                      */}
      {/* ==================================================================== */}
      {editingDraft && isGlobalAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveDraft}
            className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-[var(--theme-radius)] border border-amber-400/50 shadow-2xl"
            style={{ backgroundColor: 'var(--theme-surface)' }}
          >
            <header
              className="flex items-center justify-between gap-2 border-b px-4 py-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-200">
                {editingDraft.id ? `Editar: ${editingDraft.name}` : 'Novo registro em Yellowjackets'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                className="flex h-8 w-8 items-center justify-center rounded border border-white/15 hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="overflow-y-auto p-4 space-y-3.5">
              {isCraftKind(editingDraft.kind) && (
                <label className="block space-y-1 text-xs">
                  <span className="font-bold">Categoria de criação</span>
                  <select
                    value={editingDraft.kind}
                    onChange={(e) => {
                      const nextKind = e.target.value as YellowjacketsCraftKind;
                      setEditingDraft((p) =>
                        p
                          ? {
                              ...p,
                              kind: nextKind,
                              clothingSlot:
                                nextKind === 'sewing' ? p.clothingSlot || 'torso' : '',
                              warmthBonus:
                                nextKind === 'sewing' ? p.warmthBonus || 5 : 0,
                            }
                          : null,
                      );
                    }}
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs font-semibold focus:border-amber-400 focus:outline-none"
                  >
                    {scope === 'cook' ? (
                      <option value="recipe">Cozinhar (Receita)</option>
                    ) : (
                      <>
                        <option value="sewing">Costurar (Roupa Térmica)</option>
                        <option value="item">Item</option>
                        <option value="weapon">Arma</option>
                        <option value="building">Construção</option>
                        {scope !== 'criar' && <option value="recipe">Cozinhar (Receita)</option>}
                      </>
                    )}
                  </select>
                </label>
              )}

              {editingDraft.kind === 'hive_skill' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-[var(--theme-radius-sm)] border border-amber-400/35 bg-amber-950/20 p-3">
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-amber-200">Classe</span>
                    <select
                      value={editingDraft.yjClassId || 'capita'}
                      onChange={(e) =>
                        setEditingDraft((p) =>
                          p ? { ...p, yjClassId: e.target.value as YjClassId } : null,
                        )
                      }
                      className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs font-semibold"
                    >
                      {YJ_CLASSES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-amber-200">Nível (1-5)</span>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={editingDraft.hiveLevel ?? 1}
                        onChange={(e) =>
                          setEditingDraft((p) =>
                            p
                              ? {
                                  ...p,
                                  hiveLevel: Math.max(
                                    1,
                                    Math.min(5, Math.round(Number(e.target.value) || 1)),
                                  ),
                                }
                              : null,
                          )
                        }
                        className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs tabular-nums"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="font-bold text-amber-200">Lado</span>
                      <select
                        value={editingDraft.hiveSide || 'left'}
                        onChange={(e) =>
                          setEditingDraft((p) =>
                            p
                              ? {
                                  ...p,
                                  hiveSide: e.target.value === 'right' ? 'right' : 'left',
                                }
                              : null,
                          )
                        }
                        className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2 py-2 text-xs font-semibold"
                      >
                        <option value="left">Esquerda</option>
                        <option value="right">Direita</option>
                      </select>
                    </label>
                  </div>
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-amber-200">
                      Custo da habilidade (0 = grátis)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={editingDraft.skillCost ?? 0}
                      onChange={(e) =>
                        setEditingDraft((p) =>
                          p
                            ? {
                                ...p,
                                skillCost: Math.max(
                                  0,
                                  Math.min(999, Math.round(Number(e.target.value) || 0)),
                                ),
                              }
                            : null,
                        )
                      }
                      className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs tabular-nums"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-amber-200">Moeda do custo</span>
                    <select
                      value={editingDraft.skillCurrency || 'money'}
                      onChange={(e) =>
                        setEditingDraft((p) =>
                          p
                            ? {
                                ...p,
                                skillCurrency:
                                  e.target.value === 'fame' ? 'fame' : 'money',
                              }
                            : null,
                        )
                      }
                      className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value="money">$ Dinheiro</option>
                      <option value="fame">★ Fama</option>
                    </select>
                  </label>
                </div>
              )}

              {editingDraft.kind === 'sewing' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-[var(--theme-radius-sm)] border border-sky-400/30 bg-sky-950/20 p-3">
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-sky-200">Slot fixo da roupa *</span>
                    <select
                      value={editingDraft.clothingSlot || 'torso'}
                      onChange={(e) =>
                        setEditingDraft((p) =>
                          p ? { ...p, clothingSlot: e.target.value as YjClothingSlot } : null,
                        )
                      }
                      className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs font-semibold focus:border-sky-400 focus:outline-none"
                    >
                      {YJ_CLOTHING_SLOTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} — {s.hint}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-bold text-sky-200">Pontos de Temperatura (+°C)</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={editingDraft.warmthBonus}
                      onChange={(e) =>
                        setEditingDraft((p) =>
                          p
                            ? {
                                ...p,
                                warmthBonus: Math.max(
                                  0,
                                  Math.min(100, Math.round(Number(e.target.value) || 0)),
                                ),
                              }
                            : null,
                        )
                      }
                      className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs tabular-nums focus:border-sky-400 focus:outline-none"
                    />
                  </label>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-bold">Nome *</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={editingDraft.name}
                    onChange={(e) =>
                      setEditingDraft((p) => (p ? { ...p, name: e.target.value } : null))
                    }
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-bold">Subtítulo / Tag</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={editingDraft.subtitle}
                    onChange={(e) =>
                      setEditingDraft((p) => (p ? { ...p, subtitle: e.target.value } : null))
                    }
                    placeholder="Ex: Liderança · Tiro · Regra de Frio"
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </label>
              </div>

              {/* Cover Photo Upload + URL */}
              <div className="rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/25 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold">Foto principal</span>
                  <div className="flex items-center gap-2">
                    <label className="touch-btn inline-flex cursor-pointer items-center gap-1.5 rounded border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-100 hover:bg-amber-500/30">
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{uploadingPhoto ? 'Enviando...' : 'Enviar foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadDraftCover}
                        className="hidden"
                      />
                    </label>
                    {editingDraft.imageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDraft((p) => (p ? { ...p, imageUrl: '' } : null))
                        }
                        className="rounded border border-rose-400/40 px-2 py-1 text-[11px] font-bold text-rose-300"
                      >
                        Limpar
                      </button>
                    )}
                  </div>
                </div>
                {editingDraft.imageUrl && (
                  <img
                    src={editingDraft.imageUrl}
                    alt="Prévia"
                    className="h-28 w-full rounded object-cover border border-white/10"
                  />
                )}
              </div>

              {/* Multi-photo Gallery for Mechanics (or any entry) */}
              {editingDraft.kind === 'mechanic' && (
                <div className="rounded-[var(--theme-radius-sm)] border border-amber-400/25 bg-black/25 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      Fotos explicativas extras ({editingDraft.galleryImages.length}/4)
                    </span>
                    <label className="touch-btn inline-flex cursor-pointer items-center gap-1.5 rounded border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-100">
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Adicionar foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadDraftGalleryPhoto}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {editingDraft.galleryImages.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {editingDraft.galleryImages.map((img, i) => (
                        <div key={`draft-gal-${i}`} className="relative h-16 rounded overflow-hidden border border-white/15">
                          <img src={img} alt={`Extra ${i + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingDraft((p) =>
                                p
                                  ? {
                                      ...p,
                                      galleryImages: p.galleryImages.filter((_, idx) => idx !== i),
                                    }
                                  : null,
                              )
                            }
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-rose-300"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <label className="block space-y-1 text-xs">
                <span className="font-bold">Descrição / Regras</span>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={editingDraft.description}
                  onChange={(e) =>
                    setEditingDraft((p) => (p ? { ...p, description: e.target.value } : null))
                  }
                  className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-bold">Atributos / Dano / Status</span>
                  <input
                    type="text"
                    maxLength={240}
                    value={editingDraft.attributes}
                    onChange={(e) =>
                      setEditingDraft((p) => (p ? { ...p, attributes: e.target.value } : null))
                    }
                    placeholder="Ex: Força +2 · Dano 1d8"
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-bold">Ordem de exibição</span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={editingDraft.sortOrder}
                    onChange={(e) =>
                      setEditingDraft((p) =>
                        p ? { ...p, sortOrder: Math.max(0, Number(e.target.value) || 0) } : null,
                      )
                    }
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs tabular-nums focus:border-amber-400 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs">
                  <span className="font-bold">Benefício / Passiva</span>
                  <input
                    type="text"
                    maxLength={360}
                    value={editingDraft.passive}
                    onChange={(e) =>
                      setEditingDraft((p) => (p ? { ...p, passive: e.target.value } : null))
                    }
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-bold">Fraqueza / Efeito do Trauma</span>
                  <input
                    type="text"
                    maxLength={360}
                    value={editingDraft.weakness}
                    onChange={(e) =>
                      setEditingDraft((p) => (p ? { ...p, weakness: e.target.value } : null))
                    }
                    className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/40 px-2.5 py-2 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </label>
              </div>

              {/* Requirements Editor for ALL Craft Kinds (Item / Weapon / Building / Recipe) */}
              {isCraftKind(editingDraft.kind) && (
                <div className="rounded-[var(--theme-radius-sm)] border border-amber-400/25 bg-black/30 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-200">
                      Requisitos da Mochila (máx. 6)
                    </span>
                    <label className="flex items-center gap-1.5 text-xs">
                      <span>Rende:</span>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={editingDraft.outputQty}
                        onChange={(e) =>
                          setEditingDraft((p) =>
                            p
                              ? {
                                  ...p,
                                  outputQty: Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                                }
                              : null,
                          )
                        }
                        className="w-16 rounded border border-white/20 bg-black/45 px-2 py-1 text-xs tabular-nums"
                      />
                    </label>
                  </div>

                  {editingDraft.requirements.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {editingDraft.requirements.map((req, idx) => (
                        <span
                          key={`${req.itemName}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded border border-amber-400/40 bg-amber-500/15 px-2 py-1 text-xs font-semibold"
                        >
                          <span>
                            {req.qty}x {req.itemName}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingDraft((p) =>
                                p
                                  ? {
                                      ...p,
                                      requirements: p.requirements.filter((_, i) => i !== idx),
                                    }
                                  : null,
                              )
                            }
                            className="text-rose-300 hover:text-rose-100"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={60}
                      list="yj-backpack-item-suggestions"
                      value={newReqName}
                      onChange={(e) => setNewReqName(e.target.value)}
                      placeholder="Nome do recurso/item na mochila"
                      className="flex-1 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={newReqQty}
                      onChange={(e) =>
                        setNewReqQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))
                      }
                      className="w-16 rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2 py-1.5 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={addDraftRequirement}
                      className="touch-btn rounded-[var(--theme-radius-sm)] border border-amber-400/50 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-100 whitespace-nowrap"
                    >
                      + Requisito
                    </button>
                  </div>
                </div>
              )}
            </div>

            <footer
              className="flex items-center justify-end gap-2 border-t px-4 py-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                className="touch-btn theme-btn-ghost px-3 py-2 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingDraft}
                className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/70 bg-amber-500/25 px-4 py-2 text-xs font-extrabold text-amber-100 hover:bg-amber-500/35"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savingDraft ? 'Salvando...' : 'Salvar'}</span>
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* Donation Transfer Modal */}
      {donatingItem && activeSurvivor && partyId && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !donatingBusy && setDonatingItem(null)}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => void handleConfirmDonate(e)}
            className="w-full max-w-md rounded-[var(--theme-radius)] border border-sky-400/50 p-4 space-y-3.5 shadow-2xl"
            style={{ backgroundColor: 'var(--theme-surface)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                  Doar item para colega
                </p>
                <h3 className="text-sm font-extrabold truncate">
                  {donatingItem.name} (na mochila: {donatingItem.quantity}x)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !donatingBusy && setDonatingItem(null)}
                className="flex h-8 w-8 items-center justify-center rounded border border-white/15 hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-bold">Sobrevivente destinatário</span>
              <select
                value={donateToCharId}
                onChange={(e) => setDonateToCharId(e.target.value)}
                className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs font-semibold focus:border-sky-400 focus:outline-none"
              >
                {otherCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.assignedPlayerName ? ` (${c.assignedPlayerName})` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-bold">Quantidade para doar (máx. {donatingItem.quantity})</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, donatingItem.quantity)}
                value={donateQty}
                onChange={(e) =>
                  setDonateQty(
                    Math.max(
                      1,
                      Math.min(Math.max(1, donatingItem.quantity), Math.round(Number(e.target.value) || 1)),
                    ),
                  )
                }
                className="w-full rounded-[var(--theme-radius-sm)] border border-white/15 bg-black/45 px-2.5 py-2 text-xs tabular-nums focus:border-sky-400 focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={donatingBusy}
                onClick={() => setDonatingItem(null)}
                className="touch-btn theme-btn-ghost px-3 py-2 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={donatingBusy || !donateToCharId}
                className="touch-btn inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-sky-400/65 bg-sky-500/25 px-4 py-2 text-xs font-extrabold text-sky-100 hover:bg-sky-500/35 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{donatingBusy ? 'Enviando...' : 'Confirmar Doação'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <datalist id="yj-backpack-item-suggestions">
        {suggestedItemNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {/* Zoom Lightbox */}
      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[var(--theme-radius)] border border-white/15 bg-zinc-950 p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{zoomedImage.title}</p>
                {zoomedImage.subtitle && (
                  <p className="text-xs truncate opacity-75">{zoomedImage.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="flex h-8 w-8 items-center justify-center rounded border border-white/15 hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={zoomedImage.imageUrl}
              alt={zoomedImage.title}
              referrerPolicy="no-referrer"
              className="mx-auto max-h-[75dvh] w-full rounded object-contain bg-black/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}

interface YellowjacketsHomeModalProps {
  open: boolean;
  initialTab?: YellowjacketsTab;
  partyId?: string | null;
  partyName?: string;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  allCharacters?: LiveLobbyCharacter[];
  entries: YellowjacketsCatalogEntry[];
  backpacksByChar?: Record<string, YjBackpackDoc>;
  buildings?: YjBuildingDoc[];
  traumasByChar?: Record<string, YjTraumaDoc>;
  seasonName?: string;
  requiredTemperature?: number;
  onSaveClimate?: (seasonName: string, requiredTemperature: number) => Promise<void>;
  onOpenCraftArea?: (filter?: 'all' | YellowjacketsCraftKind) => void;
  onOpenActivityLog?: () => void;
  onAssignCharacterYjClass?: (charId: string, nextClassId: YjClassId | '') => Promise<void>;
  onPurchaseYjHiveSkill?: (
    charId: string,
    skillInput: {
      id: string;
      name: string;
      description: string;
      yjClassId: YjClassId;
      hiveLevel: number;
      hiveSide: 'left' | 'right';
      skillCost: number;
      skillCurrency: 'money' | 'fame';
    },
  ) => Promise<void>;
  onResetYjHivePick?: (charId: string, level: number) => Promise<void>;
  onClose: () => void;
}

export function YellowjacketsHomeModal({
  open,
  initialTab = 'class',
  partyId = null,
  partyName = '',
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  allCharacters = [],
  entries,
  backpacksByChar = {},
  buildings = [],
  traumasByChar = {},
  seasonName = 'Outono',
  requiredTemperature = 20,
  onSaveClimate,
  onOpenCraftArea,
  onOpenActivityLog,
  onAssignCharacterYjClass,
  onPurchaseYjHiveSkill,
  onResetYjHivePick,
  onClose,
}: YellowjacketsHomeModalProps) {
  if (!open) return null;

  const classCount = YJ_CLASSES.length;
  const mechanicCount = entries.filter((e) => e.kind === 'mechanic').length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yj-home-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        className="animate-sheet-up relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl sm:rounded-[var(--theme-radius)] border border-amber-500/45 shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 shrink-0"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/20 text-amber-200">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="yj-home-modal-title"
                className="theme-heading text-sm sm:text-base font-extrabold tracking-wide truncate"
              >
                RPG YELLOWJACKETS — GUIA, COLMEIA &amp; VESTUÁRIO
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {classCount} classes · {mechanicCount} mecânicas · Clima {seasonName || 'Outono'} ({requiredTemperature ?? 20} °C)
                {partyName ? ` · Mesa ${partyName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia Yellowjackets"
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <YellowjacketsCatalogPanel
            mode="home"
            scope="general"
            initialTab={initialTab === 'craft' ? 'class' : initialTab}
            partyId={partyId}
            partyName={partyName}
            lobbyOpen={lobbyOpen}
            isGlobalAdmin={isGlobalAdmin}
            currentUserId={currentUserId}
            allCharacters={allCharacters}
            entries={entries}
            backpacksByChar={backpacksByChar}
            buildings={buildings}
            traumasByChar={traumasByChar}
            seasonName={seasonName}
            requiredTemperature={requiredTemperature}
            onSaveClimate={onSaveClimate}
            onOpenCraftArea={onOpenCraftArea}
            onOpenActivityLog={onOpenActivityLog}
            onAssignCharacterYjClass={onAssignCharacterYjClass}
            onPurchaseYjHiveSkill={onPurchaseYjHiveSkill}
            onResetYjHivePick={onResetYjHivePick}
          />
        </div>
      </div>
    </div>
  );
}

interface YellowjacketsCraftModalProps {
  open: boolean;
  scope?: 'craft' | 'criar' | 'cook';
  initialFilter?: 'all' | YellowjacketsCraftKind;
  partyId?: string | null;
  partyName?: string;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  allCharacters?: LiveLobbyCharacter[];
  entries: YellowjacketsCatalogEntry[];
  backpacksByChar?: Record<string, YjBackpackDoc>;
  buildings?: YjBuildingDoc[];
  onOpenActivityLog?: () => void;
  onClose: () => void;
}

export function YellowjacketsCraftModal({
  open,
  scope = 'craft',
  initialFilter = 'all',
  partyId = null,
  partyName = '',
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  allCharacters = [],
  entries,
  backpacksByChar = {},
  buildings = [],
  onOpenActivityLog,
  onClose,
}: YellowjacketsCraftModalProps) {
  if (!open) return null;

  const sewingCount = entries.filter((e) => e.kind === 'sewing').length;
  const recipeCount = entries.filter((e) => e.kind === 'recipe').length;
  const criarCount = entries.filter(
    (e) =>
      e.kind === 'sewing' ||
      e.kind === 'item' ||
      e.kind === 'weapon' ||
      e.kind === 'building',
  ).length;
  const craftCount = entries.filter((e) => isCraftKind(e.kind)).length;

  const isCook = scope === 'cook';
  const isCriar = scope === 'criar';
  const HeaderIcon = isCook ? Utensils : Wrench;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yj-craft-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        className="animate-sheet-up relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl sm:rounded-[var(--theme-radius)] border border-amber-500/50 shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 shrink-0"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-amber-400/55 bg-amber-500/20 text-amber-200">
              <HeaderIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="yj-craft-modal-title"
                className="theme-heading text-sm sm:text-base font-extrabold tracking-wide truncate"
              >
                {isCook
                  ? 'YELLOWJACKETS — COZINHAR (RECEITAS)'
                  : isCriar
                    ? 'YELLOWJACKETS — CRIAR (COSTURAR, ITENS, ARMAS & CONSTRUÇÕES)'
                    : 'YELLOWJACKETS — ÁREA DE CRAFT & COSTURA'}
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {isCook
                  ? `${recipeCount} receita(s) de sobrevivência`
                  : isCriar
                    ? `${sewingCount} peças em Costurar · ${criarCount} criações disponíveis`
                    : `${sewingCount} peças em Costurar · ${craftCount} criações no total`}
                {partyName ? ` · Mesa ${partyName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isCook ? 'Fechar Cozinhar' : 'Fechar estação de criação'}
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <YellowjacketsCatalogPanel
            mode="home"
            scope={scope}
            initialTab="craft"
            initialCraftFilter={isCook ? 'recipe' : initialFilter}
            partyId={partyId}
            partyName={partyName}
            lobbyOpen={lobbyOpen}
            isGlobalAdmin={isGlobalAdmin}
            currentUserId={currentUserId}
            allCharacters={allCharacters}
            entries={entries}
            backpacksByChar={backpacksByChar}
            buildings={buildings}
            onOpenActivityLog={onOpenActivityLog}
          />
        </div>
      </div>
    </div>
  );
}
