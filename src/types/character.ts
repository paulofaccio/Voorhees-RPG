export type ThemeId = 'dark' | 'medieval' | 'gothic' | 'school' | 'slasher';

export interface ThemeSettings {
  id: ThemeId;
  customAccent: string | null;
  backgroundImage?: string | null;
  backgroundOverlay?: number;
}

export interface CharacterAvatar {
  visualType: ItemVisualType;
  icon: RpgIconId;
  photoDataUrl: string | null;
}

export type RpgIconId =
  | 'sword'
  | 'shield'
  | 'potion'
  | 'scroll'
  | 'flame'
  | 'zap'
  | 'gem'
  | 'book'
  | 'skull'
  | 'moon'
  | 'leaf'
  | 'compass'
  | 'heart'
  | 'backpack'
  | 'crown'
  | 'wand'
  | 'cross'
  | 'church'
  | 'ghost'
  | 'eye'
  | 'key';

export type ItemVisualType = 'icon' | 'photo';

export type CharacterCondition =
  | 'alive'
  | 'dead'
  | 'stunned'
  | 'possessed'
  | 'celestial';

export interface ConditionMeta {
  id: CharacterCondition;
  label: string;
  color: string;
}

export const CONDITION_OPTIONS: ConditionMeta[] = [
  { id: 'alive', label: 'Vivo', color: '#10b981' },
  { id: 'dead', label: 'Morto', color: '#991b1b' },
  { id: 'stunned', label: 'Atordoado', color: '#f59e0b' },
  { id: 'possessed', label: 'Possuído', color: '#e11d48' },
  { id: 'celestial', label: 'Celestial', color: '#38bdf8' },
];

export interface PossessionStageMeta {
  level: number;
  title: string;
  subtitle: string;
  color: string;
}

export const POSSESSION_STAGES: PossessionStageMeta[] = [
  {
    level: 0,
    title: 'Livre',
    subtitle: 'Sem sinais de influência sobrenatural.',
    color: '#64748b',
  },
  {
    level: 1,
    title: 'Estágio 1 · Sussurros',
    subtitle: 'Arrepios constantes e ecos distantes.',
    color: '#eab308',
  },
  {
    level: 2,
    title: 'Estágio 2 · Perturbação',
    subtitle: 'Lapsos curtos e pensamentos intrusivos.',
    color: '#f97316',
  },
  {
    level: 3,
    title: 'Estágio 3 · Ruptura',
    subtitle: 'A entidade começa a interferir no corpo.',
    color: '#ef4444',
  },
  {
    level: 4,
    title: 'Estágio 4 · Domínio',
    subtitle: 'Vontade própria quase tomada por inteiro.',
    color: '#be123c',
  },
  {
    level: 5,
    title: 'Estágio 5 · Possessão Total',
    subtitle: 'Controle absoluto pela força oculta.',
    color: '#9333ea',
  },
];

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  weight: number;
  description: string;
  visualType: ItemVisualType;
  icon: RpgIconId;
  photoDataUrl: string | null;
}

export interface SpellItem {
  id: string;
  name: string;
  manaCost: number;
  description: string;
  visualType: ItemVisualType;
  icon: RpgIconId;
  photoDataUrl: string | null;
}

export interface CharacterAttribute {
  id: string;
  name: string;
  value: number;
}

export interface CharacterSkill {
  id: string;
  name: string;
  attributeCode?: string;
  value: number;
  notes?: string;
}

export type YjClassId = 'capita' | 'atacante' | 'zagueira' | 'goleira' | 'reserva';

export type YjHierarchyRole = 'sobrevivente' | 'profetiza' | 'lider' | 'rainha';

export interface YjSkillPick {
  level: number;
  side: 'left' | 'right';
  skillId: string;
  skillName: string;
}

export interface EnabledStats {
  mana: boolean;
  hunger: boolean;
  thirst: boolean;
}

export const DEFAULT_ENABLED_STATS: EnabledStats = {
  mana: true,
  hunger: true,
  thirst: true,
};

export const MAX_LOBBY_PLAYERS = 12;
export const MAX_LOBBY_CHARACTERS = 12;

export interface CharacterState {
  name: string;
  level: number;
  avatar: CharacterAvatar;
  theme: ThemeSettings;
  enabledStats: EnabledStats;
  condition: CharacterCondition;
  possessionLevel: number;
  attributes: CharacterAttribute[];
  skills?: CharacterSkill[];
  yjClassId?: YjClassId | '';
  yjSkillPicks?: YjSkillPick[];
  savagery?: number;
  yjHierarchyRole?: YjHierarchyRole | '';
  hp: {
    current: number;
    max: number;
  };
  shield: number;
  mana: {
    current: number;
    max: number;
  };
  stamina: {
    current: number;
    max: number;
  };
  hunger: {
    current: number;
    max: number;
  };
  thirst: {
    current: number;
    max: number;
  };
  inventory: {
    items: InventoryItem[];
    maxWeight: number;
  };
  spells: SpellItem[];
  notes: string;
  money?: number;
  fame?: number;
}

export const SLASHER_BANNER_URL =
  '/src/assets/images/slasher_chapel_banner_1797621861328.jpg';

export interface ThemePresetMeta {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  previewBg: string;
  previewSurface: string;
  previewAccent: string;
  previewText: string;
  previewBorder: string;
  metaThemeColor: string;
  previewImage?: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'dark',
    name: 'Sombrio Limpo',
    description: 'Visual escuro moderno e discreto.',
    isDark: true,
    previewBg: '#0b0d11',
    previewSurface: '#13171f',
    previewAccent: '#e2e8f0',
    previewText: '#f1f5f9',
    previewBorder: '#2a3241',
    metaThemeColor: '#0b0d11',
  },
  {
    id: 'medieval',
    name: 'Medieval Antigo',
    description: 'Pergaminho envelhecido, tinta sépia e bronze.',
    isDark: false,
    previewBg: '#efe4cb',
    previewSurface: '#f8f0dc',
    previewAccent: '#7c2d12',
    previewText: '#2a1d12',
    previewBorder: '#c1aa80',
    metaThemeColor: '#efe4cb',
  },
  {
    id: 'gothic',
    name: 'Castelo Gótico',
    description: 'Pedra noturna, vinho escuro e prata.',
    isDark: true,
    previewBg: '#0c0910',
    previewSurface: '#15101c',
    previewAccent: '#9f1239',
    previewText: '#f3edf8',
    previewBorder: '#3b2d49',
    metaThemeColor: '#0c0910',
  },
  {
    id: 'school',
    name: 'Escolar Clássico',
    description: 'Caderno colegial azul-marinho e dourado.',
    isDark: false,
    previewBg: '#e7e1d1',
    previewSurface: '#fbf8f1',
    previewAccent: '#13233b',
    previewText: '#13233b',
    previewBorder: '#13233b',
    metaThemeColor: '#e7e1d1',
  },
  {
    id: 'slasher',
    name: 'Terror Slasher Y2K',
    description: 'Capela de acampamento, velas, fita VHS e carmesim.',
    isDark: true,
    previewBg: '#080607',
    previewSurface: '#140d10',
    previewAccent: '#dc2626',
    previewText: '#f5eff0',
    previewBorder: '#4a2128',
    metaThemeColor: '#080607',
    previewImage: SLASHER_BANNER_URL,
  },
];

export const ACCENT_SWATCHES: { hex: string; label: string }[] = [
  { hex: '#e2e8f0', label: 'Prata' },
  { hex: '#7c2d12', label: 'Bronze' },
  { hex: '#9f1239', label: 'Vinho' },
  { hex: '#13233b', label: 'Marinho' },
  { hex: '#ca8a04', label: 'Ouro' },
  { hex: '#15803d', label: 'Esmeralda' },
  { hex: '#1d4ed8', label: 'Safira' },
  { hex: '#6d28d9', label: 'Ametista' },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function getContrastColor(hex: string): string {
  if (!isValidHexColor(hex)) return '#ffffff';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#111827' : '#f8fafc';
}

export function hexToRgba(hex: string, alpha: number): string {
  if (!isValidHexColor(hex)) return `rgba(148, 163, 184, ${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const VALID_ICON_IDS: RpgIconId[] = [
  'sword',
  'shield',
  'potion',
  'scroll',
  'flame',
  'zap',
  'gem',
  'book',
  'skull',
  'moon',
  'leaf',
  'compass',
  'heart',
  'backpack',
  'crown',
  'wand',
  'cross',
  'church',
  'ghost',
  'eye',
  'key',
];

export const STORAGE_KEY = 'rpg_status_tracker_v1';

export const DEFAULT_CHARACTER: CharacterState = {
  name: 'Kaelen, o Guardião',
  level: 1,
  avatar: {
    visualType: 'icon',
    icon: 'crown',
    photoDataUrl: null,
  },
  theme: {
    id: 'dark',
    customAccent: null,
    backgroundImage: null,
    backgroundOverlay: 72,
  },
  enabledStats: {
    mana: true,
    hunger: true,
    thirst: true,
  },
  condition: 'alive',
  possessionLevel: 0,
  attributes: [
    { id: 'attr-forca', name: 'Força', value: 10 },
    { id: 'attr-agilidade', name: 'Agilidade', value: 10 },
    { id: 'attr-intelecto', name: 'Intelecto', value: 10 },
    { id: 'attr-vigor', name: 'Vigor', value: 10 },
  ],
  hp: {
    current: 40,
    max: 40,
  },
  shield: 0,
  mana: {
    current: 25,
    max: 25,
  },
  stamina: {
    current: 20,
    max: 20,
  },
  hunger: {
    current: 10,
    max: 10,
  },
  thirst: {
    current: 10,
    max: 10,
  },
  inventory: {
    items: [
      {
        id: 'item-1',
        name: 'Rosário e Vela',
        quantity: 1,
        weight: 0.4,
        description: 'Relíquia de prata gasta e vela votiva do acampamento da capela.',
        visualType: 'photo',
        icon: 'cross',
        photoDataUrl: '/src/assets/images/item_rosario_vela_1797621861765.jpg',
      },
      {
        id: 'item-2',
        name: 'Diário da Capela',
        quantity: 1,
        weight: 0.8,
        description: 'Caderno de hinos trancado com uma pequena chave de latão.',
        visualType: 'photo',
        icon: 'book',
        photoDataUrl: '/src/assets/images/item_diario_capela_1797621861813.jpg',
      },
      {
        id: 'item-3',
        name: 'Véu Sombrio',
        quantity: 1,
        weight: 0.3,
        description: 'Véu antigo encontrado junto a um espelho trincado e rosas secas.',
        visualType: 'photo',
        icon: 'ghost',
        photoDataUrl: '/src/assets/images/item_veu_sombrio_1797621863101.jpg',
      },
    ],
    maxWeight: 30,
  },
  spells: [
    {
      id: 'spell-1',
      name: 'Halo Carmesim',
      manaCost: 5,
      description: 'Invoca um feixe de luar através da fumaça para revelar ameaças ocultas.',
      visualType: 'photo',
      icon: 'church',
      photoDataUrl: '/src/assets/images/spell_halo_carmesim_1797621862828.jpg',
    },
    {
      id: 'spell-2',
      name: 'Prece de Vigília',
      manaCost: 3,
      description: 'Cria uma barreira breve que reduz o próximo dano recebido.',
      visualType: 'icon',
      icon: 'cross',
      photoDataUrl: null,
    },
  ],
  notes: '',
  money: 0,
  fame: 0,
};

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(Math.round(value), min), max);
}

export function clampWeight(value: number, min = 0, max = 9999): number {
  if (!Number.isFinite(value)) return min;
  const rounded = Math.round(value * 100) / 100;
  return Math.min(Math.max(rounded, min), max);
}

export function formatWeight(value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function calculateTotalWeight(items: InventoryItem[]): number {
  const total = items.reduce((acc, item) => acc + item.quantity * item.weight, 0);
  return Math.round(total * 100) / 100;
}

export function createLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeTheme(raw: unknown): ThemeSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_CHARACTER.theme;
  const candidate = raw as {
    id?: unknown;
    customAccent?: unknown;
    backgroundImage?: unknown;
    backgroundOverlay?: unknown;
  };
  const validIds: ThemeId[] = ['dark', 'medieval', 'gothic', 'school', 'slasher'];
  const id: ThemeId =
    typeof candidate.id === 'string' && validIds.includes(candidate.id as ThemeId)
      ? (candidate.id as ThemeId)
      : 'dark';
  const customAccent =
    typeof candidate.customAccent === 'string' &&
    isValidHexColor(candidate.customAccent)
      ? candidate.customAccent
      : null;
  const backgroundImage = sanitizePhoto(candidate.backgroundImage);
  const backgroundOverlay =
    typeof candidate.backgroundOverlay === 'number' &&
    Number.isFinite(candidate.backgroundOverlay)
      ? clamp(candidate.backgroundOverlay, 30, 95)
      : 72;
  return { id, customAccent, backgroundImage, backgroundOverlay };
}

function sanitizeAvatar(raw: unknown): CharacterAvatar {
  if (!raw || typeof raw !== 'object') return DEFAULT_CHARACTER.avatar;
  const candidate = raw as Partial<CharacterAvatar>;
  const photoDataUrl = sanitizePhoto(candidate.photoDataUrl);
  const visualType: ItemVisualType =
    candidate.visualType === 'photo' && photoDataUrl ? 'photo' : 'icon';
  const icon = sanitizeIcon(candidate.icon, 'crown');
  return { visualType, icon, photoDataUrl };
}

function sanitizeMeter(
  raw: unknown,
  fallback: { current: number; max: number },
): { current: number; max: number } {
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as { current?: unknown; max?: unknown };
  const max =
    typeof candidate.max === 'number' && Number.isFinite(candidate.max)
      ? clamp(candidate.max, 1, 9999)
      : fallback.max;
  const current =
    typeof candidate.current === 'number' && Number.isFinite(candidate.current)
      ? clamp(candidate.current, 0, max)
      : max;
  return { current, max };
}

function sanitizeIcon(raw: unknown, fallback: RpgIconId): RpgIconId {
  return typeof raw === 'string' && VALID_ICON_IDS.includes(raw as RpgIconId)
    ? (raw as RpgIconId)
    : fallback;
}

function sanitizePhoto(raw: unknown): string | null {
  if (
    typeof raw === 'string' &&
    (raw.startsWith('data:image/') || raw.startsWith('/src/assets/images/'))
  ) {
    return raw;
  }
  return null;
}

function sanitizeInventory(
  raw: unknown,
  fallback: CharacterState['inventory'],
): CharacterState['inventory'] {
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as { items?: unknown; maxWeight?: unknown };
  const maxWeight =
    typeof candidate.maxWeight === 'number' && Number.isFinite(candidate.maxWeight)
      ? clampWeight(candidate.maxWeight, 1, 9999)
      : fallback.maxWeight;

  if (!Array.isArray(candidate.items)) {
    return { items: fallback.items, maxWeight };
  }

  const items: InventoryItem[] = [];
  for (const entry of candidate.items) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<InventoryItem>;
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!name) continue;
    const id =
      typeof item.id === 'string' && item.id.length > 0
        ? item.id
        : createLocalId('item');
    const quantity =
      typeof item.quantity === 'number' && Number.isFinite(item.quantity)
        ? clamp(item.quantity, 1, 999)
        : 1;
    const weight =
      typeof item.weight === 'number' && Number.isFinite(item.weight)
        ? clampWeight(item.weight, 0, 9999)
        : 0;
    const description =
      typeof item.description === 'string' ? item.description : '';
    const photoDataUrl = sanitizePhoto(item.photoDataUrl);
    const visualType: ItemVisualType =
      item.visualType === 'photo' && photoDataUrl ? 'photo' : 'icon';
    const icon = sanitizeIcon(item.icon, 'backpack');

    items.push({
      id,
      name,
      quantity,
      weight,
      description,
      visualType,
      icon,
      photoDataUrl,
    });
  }

  return { items, maxWeight };
}

function sanitizeSpells(raw: unknown, fallback: SpellItem[]): SpellItem[] {
  if (!Array.isArray(raw)) return fallback;
  const spells: SpellItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const spell = entry as Partial<SpellItem>;
    const name = typeof spell.name === 'string' ? spell.name.trim() : '';
    if (!name) continue;
    const id =
      typeof spell.id === 'string' && spell.id.length > 0
        ? spell.id
        : createLocalId('spell');
    const manaCost =
      typeof spell.manaCost === 'number' && Number.isFinite(spell.manaCost)
        ? clamp(spell.manaCost, 0, 999)
        : 0;
    const description =
      typeof spell.description === 'string' ? spell.description : '';
    const photoDataUrl = sanitizePhoto(spell.photoDataUrl);
    const visualType: ItemVisualType =
      spell.visualType === 'photo' && photoDataUrl ? 'photo' : 'icon';
    const icon = sanitizeIcon(spell.icon, 'wand');

    spells.push({
      id,
      name,
      manaCost,
      description,
      visualType,
      icon,
      photoDataUrl,
    });
  }
  return spells;
}

function sanitizeCondition(raw: unknown): CharacterCondition {
  const valid: CharacterCondition[] = [
    'alive',
    'dead',
    'stunned',
    'possessed',
    'celestial',
  ];
  return typeof raw === 'string' && valid.includes(raw as CharacterCondition)
    ? (raw as CharacterCondition)
    : 'alive';
}

function sanitizeEnabledStats(raw: unknown): EnabledStats {
  if (!raw || typeof raw !== 'object') return DEFAULT_ENABLED_STATS;
  const candidate = raw as Partial<EnabledStats>;
  return {
    mana: typeof candidate.mana === 'boolean' ? candidate.mana : true,
    hunger: typeof candidate.hunger === 'boolean' ? candidate.hunger : true,
    thirst: typeof candidate.thirst === 'boolean' ? candidate.thirst : true,
  };
}

export function sanitizeAttributes(
  raw: unknown,
  fallback: CharacterAttribute[],
): CharacterAttribute[] {
  if (!Array.isArray(raw)) return fallback;
  const attrs: CharacterAttribute[] = [];
  for (const entry of raw.slice(0, 20)) {
    if (!entry || typeof entry !== 'object') continue;
    const attr = entry as Partial<CharacterAttribute>;
    const name = typeof attr.name === 'string' ? attr.name.trim().slice(0, 40) : '';
    if (!name) continue;
    const id =
      typeof attr.id === 'string' && attr.id.length > 0
        ? attr.id.slice(0, 48)
        : createLocalId('attr');
    const value =
      typeof attr.value === 'number' && Number.isFinite(attr.value)
        ? clamp(attr.value, -999, 9999)
        : 0;
    attrs.push({ id, name, value });
  }
  return attrs;
}

export function sanitizeSkills(
  raw: unknown,
  fallback: CharacterSkill[] = [],
): CharacterSkill[] {
  if (!Array.isArray(raw)) return fallback;
  const skills: CharacterSkill[] = [];
  for (const entry of raw.slice(0, 40)) {
    if (!entry || typeof entry !== 'object') continue;
    const sk = entry as Partial<CharacterSkill>;
    const name = typeof sk.name === 'string' ? sk.name.trim().slice(0, 40) : '';
    if (!name) continue;
    const id =
      typeof sk.id === 'string' && sk.id.length > 0
        ? sk.id.slice(0, 48)
        : createLocalId('skill');
    const attributeCode =
      typeof sk.attributeCode === 'string'
        ? sk.attributeCode.trim().toUpperCase().slice(0, 12)
        : '';
    const value =
      typeof sk.value === 'number' && Number.isFinite(sk.value)
        ? clamp(sk.value, -99, 999)
        : 0;
    const notes =
      typeof sk.notes === 'string' ? sk.notes.trim().slice(0, 120) : '';
    skills.push({ id, name, attributeCode, value, notes });
  }
  return skills;
}

export function sanitizeYjClassId(raw: unknown): YjClassId | '' {
  const valid: YjClassId[] = ['capita', 'atacante', 'zagueira', 'goleira', 'reserva'];
  return typeof raw === 'string' && valid.includes(raw as YjClassId)
    ? (raw as YjClassId)
    : '';
}

export function sanitizeSavagery(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return clamp(raw, 0, 100);
}

export function sanitizeYjHierarchyRole(raw: unknown): YjHierarchyRole | '' {
  const valid: YjHierarchyRole[] = ['sobrevivente', 'profetiza', 'lider', 'rainha'];
  return typeof raw === 'string' && valid.includes(raw as YjHierarchyRole)
    ? (raw as YjHierarchyRole)
    : '';
}

export function sanitizeYjSkillPicks(raw: unknown): YjSkillPick[] {
  if (!Array.isArray(raw)) return [];
  const picks: YjSkillPick[] = [];
  const seenLevels = new Set<number>();
  for (const entry of raw.slice(0, 5)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<YjSkillPick>;
    const level =
      typeof item.level === 'number' && Number.isFinite(item.level)
        ? clamp(item.level, 1, 5)
        : 0;
    if (level < 1 || level > 5 || seenLevels.has(level)) continue;
    const side = item.side === 'left' || item.side === 'right' ? item.side : null;
    if (!side) continue;
    const skillId = typeof item.skillId === 'string' ? item.skillId.trim().slice(0, 80) : '';
    const skillName = typeof item.skillName === 'string' ? item.skillName.trim().slice(0, 80) : '';
    if (!skillId || !skillName) continue;
    seenLevels.add(level);
    picks.push({ level, side, skillId, skillName });
  }
  return picks.sort((a, b) => a.level - b.level);
}

export function loadCharacterState(): CharacterState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CHARACTER;
    const parsed = JSON.parse(raw) as Partial<CharacterState>;
    const possessionLevel =
      typeof parsed.possessionLevel === 'number' &&
      Number.isFinite(parsed.possessionLevel)
        ? clamp(parsed.possessionLevel, 0, 5)
        : 0;
    return {
      name:
        typeof parsed.name === 'string' ? parsed.name : DEFAULT_CHARACTER.name,
      level:
        typeof parsed.level === 'number' && Number.isFinite(parsed.level)
          ? clamp(parsed.level, 1, 999)
          : DEFAULT_CHARACTER.level,
      avatar: sanitizeAvatar(parsed.avatar),
      theme: sanitizeTheme(parsed.theme),
      enabledStats: sanitizeEnabledStats(parsed.enabledStats),
      condition: sanitizeCondition(parsed.condition),
      possessionLevel,
      attributes: sanitizeAttributes(
        parsed.attributes,
        DEFAULT_CHARACTER.attributes,
      ),
      skills: Array.isArray(parsed.skills) ? sanitizeSkills(parsed.skills, []) : undefined,
      yjClassId: parsed.yjClassId ? sanitizeYjClassId(parsed.yjClassId) : undefined,
      yjSkillPicks: Array.isArray(parsed.yjSkillPicks)
        ? sanitizeYjSkillPicks(parsed.yjSkillPicks)
        : undefined,
      savagery:
        typeof parsed.savagery === 'number' && Number.isFinite(parsed.savagery)
          ? sanitizeSavagery(parsed.savagery)
          : 0,
      yjHierarchyRole: parsed.yjHierarchyRole
        ? sanitizeYjHierarchyRole(parsed.yjHierarchyRole)
        : undefined,
      hp: sanitizeMeter(parsed.hp, DEFAULT_CHARACTER.hp),
      shield:
        typeof parsed.shield === 'number' && Number.isFinite(parsed.shield)
          ? clamp(parsed.shield, 0, 9999)
          : 0,
      mana: sanitizeMeter(parsed.mana, DEFAULT_CHARACTER.mana),
      stamina: sanitizeMeter(parsed.stamina, DEFAULT_CHARACTER.stamina),
      hunger: sanitizeMeter(parsed.hunger, DEFAULT_CHARACTER.hunger),
      thirst: sanitizeMeter(parsed.thirst, DEFAULT_CHARACTER.thirst),
      inventory: sanitizeInventory(parsed.inventory, DEFAULT_CHARACTER.inventory),
      spells: sanitizeSpells(parsed.spells, DEFAULT_CHARACTER.spells),
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      money:
        typeof parsed.money === 'number' && Number.isFinite(parsed.money)
          ? clamp(parsed.money, -999999, 999999)
          : 0,
      fame:
        typeof parsed.fame === 'number' && Number.isFinite(parsed.fame)
          ? clamp(parsed.fame, -999999, 999999)
          : 0,
    };
  } catch {
    return DEFAULT_CHARACTER;
  }
}

export function saveCharacterState(state: CharacterState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
