import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Axe,
  Backpack,
  BookOpen,
  Check,
  Flame,
  Hammer,
  ImagePlus,
  Leaf,
  Lock,
  Package,
  PawPrint,
  Pencil,
  Plus,
  Save,
  Scissors,
  Search,
  ShieldAlert,
  Shirt,
  Snowflake,
  Sparkles,
  Thermometer,
  Trash2,
  UserCheck,
  Users,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import {
  YELLOWJACKETS_CRAFT_FILTERS,
  YELLOWJACKETS_CRAFT_TAB_META,
  YELLOWJACKETS_TAB_META,
  YJ_CLOTHING_SLOTS,
  YJ_SEASON_PRESETS,
  YellowjacketsCatalogKind,
  YellowjacketsCraftKind,
  YellowjacketsGeneralTabId,
  YellowjacketsRequirement,
  YjClothingSlot,
} from '../data/yellowjacketsDefaults';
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
  equipYjClothingItem,
  removeYjBackpackItem,
  safeHomeBgImageUrl,
  seedYellowjacketsStarterCatalog,
  sewYjClothing,
  unequipYjClothingSlot,
  upsertYellowjacketsCatalogEntry,
  upsertYjBackpackItem,
} from '../services/partyService';
import { compressImageFile } from './IconLibrary';

export type YellowjacketsTab = YellowjacketsGeneralTabId | 'craft';
export type YellowjacketsPanelScope = 'all' | 'general' | 'craft';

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
    sortOrder: entry.sortOrder ?? 0,
  };
}

function tabIcon(tab: YellowjacketsTab | YellowjacketsCatalogKind) {
  switch (tab) {
    case 'class':
      return Users;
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
    case 'weapon':
      return Axe;
    case 'item':
      return Package;
    case 'mechanic':
      return BookOpen;
    case 'trauma':
      return AlertTriangle;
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
    .filter((it) => it.name.trim().toLowerCase() === norm)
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
}: YellowjacketsCatalogPanelProps) {
  const normalizedInitialTab: YellowjacketsTab =
    scope === 'craft'
      ? 'craft'
      : scope === 'general' && initialTab === 'craft'
        ? 'class'
        : initialTab;

  const [activeTab, setActiveTab] = useState<YellowjacketsTab>(normalizedInitialTab);
  const [craftFilter, setCraftFilter] = useState<'all' | YellowjacketsCraftKind>(initialCraftFilter);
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

  useEffect(() => {
    if (scope === 'craft') {
      setActiveTab('craft');
    } else if (scope === 'general') {
      setActiveTab(initialTab === 'craft' ? 'class' : initialTab);
    } else {
      setActiveTab(initialTab);
    }
  }, [initialTab, scope]);

  useEffect(() => {
    setCraftFilter(initialCraftFilter);
  }, [initialCraftFilter]);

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

  const canCraftNow = canModifySelectedBackpack;

  const entriesByKind = useMemo(() => {
    const map: Record<YellowjacketsCatalogKind, YellowjacketsCatalogEntry[]> = {
      class: [],
      animal: [],
      weapon: [],
      item: [],
      recipe: [],
      building: [],
      sewing: [],
      mechanic: [],
      trauma: [],
    };
    for (const entry of entries) {
      if (map[entry.kind]) {
        map[entry.kind].push(entry);
      }
    }
    return map;
  }, [entries]);

  const traumaCatalog = entriesByKind.trauma;

  const craftEntries = useMemo(
    () => [
      ...entriesByKind.sewing,
      ...entriesByKind.recipe,
      ...entriesByKind.building,
      ...entriesByKind.weapon,
      ...entriesByKind.item,
    ],
    [entriesByKind],
  );

  const visibleCatalogEntries = useMemo(() => {
    if (activeTab === 'backpack') return [];
    const list =
      activeTab === 'craft'
        ? craftFilter === 'all'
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
  }, [activeTab, craftFilter, craftEntries, entriesByKind, searchTerm]);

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
    if (activeTab === 'craft') return YELLOWJACKETS_CRAFT_TAB_META;
    return YELLOWJACKETS_TAB_META.find((t) => t.id === activeTab) || YELLOWJACKETS_TAB_META[0];
  }, [activeTab]);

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
      await deleteYellowjacketsCatalogEntry(entry.id);
      setFeedback({ type: 'ok', text: `"${entry.name}" removido do catálogo.` });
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
        entry.kind === 'weapon' ? 'weapon' : entry.subtitle.toLowerCase().includes('coleta') ? 'resource' : 'item';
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

  const showSurvivorSelector = activeTab === 'backpack' || activeTab === 'craft';

  return (
    <div className="space-y-4">
      {/* Separated Tab Bar: only show general tabs when scope !== 'craft', only show craft toggle when scope === 'all' */}
      {scope !== 'craft' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {YELLOWJACKETS_TAB_META.map((tab) => {
            const Icon = tabIcon(tab.id);
            const isActive = activeTab === tab.id;
            const count =
              tab.id === 'backpack'
                ? activeBackpackItems.length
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

          {isGlobalAdmin && activeTab !== 'backpack' && (
            <>
              {visibleCatalogEntries.length === 0 && !searchTerm && (
                <button
                  type="button"
                  onClick={() =>
                    handleSeedTab(
                      activeTab === 'craft'
                        ? craftFilter === 'all'
                          ? ['sewing', 'recipe', 'building', 'weapon', 'item']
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
                      ? craftFilter === 'all'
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

      {/* Craft Quick Filters (Todos, Itens, Armas, Construções, Cozinhar) */}
      {activeTab === 'craft' && (
        <div
          role="group"
          aria-label="Filtros rápidos de Craft"
          className="flex flex-wrap items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/20 bg-black/25 p-2"
        >
          {YELLOWJACKETS_CRAFT_FILTERS.map((flt) => {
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
                  ? `${activeBackpackItems.length} tipo(s) na bolsa${partyName ? ` · Mesa ${partyName}` : ''}`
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
                    {c.name}
                    {c.assignedPlayerName ? ` (${c.assignedPlayerName})` : ''}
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
                      value={bpName}
                      onChange={(e) => setBpName(e.target.value)}
                      placeholder="Nome (ex: Lenha Seca, Carne Crua, Ervas...)"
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
                            <button
                              type="button"
                              onClick={() => removeYjBackpackItem(partyId, activeSurvivor.id, item.id)}
                              aria-label="Remover item"
                              className="ml-1 flex h-7 w-7 items-center justify-center rounded border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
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
                        {char.assignedPlayerName && (
                          <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                            Jogador: {char.assignedPlayerName}
                          </p>
                        )}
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
      {/* CATALOG CARDS (Classes, Cozinhar, Construções, Animais, Armas, Itens, Mecânicas, Traumas) */}
      {/* ==================================================================== */}
      {activeTab !== 'backpack' && (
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
                                  aria-label={`Excluir ${entry.name}`}
                                  className="flex h-7 w-7 items-center justify-center rounded border border-rose-400/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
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
                              Sem receita configurada — item obtido por coleta ou adicione requisitos para criar.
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
                  <span className="font-bold">Categoria dentro de Craft</span>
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
                    <option value="sewing">Costurar (Roupa Térmica)</option>
                    <option value="recipe">Cozinhar (Receita)</option>
                    <option value="building">Construção</option>
                    <option value="weapon">Arma</option>
                    <option value="item">Item</option>
                  </select>
                </label>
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
                      value={newReqName}
                      onChange={(e) => setNewReqName(e.target.value)}
                      placeholder="Nome exato do item na mochila"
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
  onClose,
}: YellowjacketsHomeModalProps) {
  if (!open) return null;

  const classCount = entries.filter((e) => e.kind === 'class').length;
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
                RPG YELLOWJACKETS — GUIA &amp; VESTUÁRIO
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
          />
        </div>
      </div>
    </div>
  );
}

interface YellowjacketsCraftModalProps {
  open: boolean;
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
  onClose: () => void;
}

export function YellowjacketsCraftModal({
  open,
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
  onClose,
}: YellowjacketsCraftModalProps) {
  if (!open) return null;

  const sewingCount = entries.filter((e) => e.kind === 'sewing').length;
  const craftCount = entries.filter((e) => isCraftKind(e.kind)).length;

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
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="yj-craft-modal-title"
                className="theme-heading text-sm sm:text-base font-extrabold tracking-wide truncate"
              >
                YELLOWJACKETS — ÁREA DE CRAFT &amp; COSTURA
              </h2>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {sewingCount} peças em Costurar · {craftCount} criações no total
                {partyName ? ` · Mesa ${partyName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar área de Craft"
            className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-4 sm:p-6">
          <YellowjacketsCatalogPanel
            mode="home"
            scope="craft"
            initialTab="craft"
            initialCraftFilter={initialFilter}
            partyId={partyId}
            partyName={partyName}
            lobbyOpen={lobbyOpen}
            isGlobalAdmin={isGlobalAdmin}
            currentUserId={currentUserId}
            allCharacters={allCharacters}
            entries={entries}
            backpacksByChar={backpacksByChar}
            buildings={buildings}
          />
        </div>
      </div>
    </div>
  );
}
