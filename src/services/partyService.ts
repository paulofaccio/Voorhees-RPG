import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isGlobalAdminUser,
} from '../firebase';
import {
  CharacterAttribute,
  CharacterCondition,
  CharacterSkill,
  CharacterState,
  InventoryItem,
  ItemVisualType,
  RpgIconId,
  SpellItem,
  ThemeId,
  VALID_ICON_IDS,
  YjClassId,
  YjHierarchyRole,
  YjSkillPick,
  clamp,
  clampWeight,
  isValidHexColor,
  sanitizeAttributes,
  sanitizeSavagery,
  sanitizeSkills,
  sanitizeYjClassId,
  sanitizeYjHierarchyRole,
  sanitizeYjSkillPicks,
} from '../types/character';
import {
  ALL_PURCHASABLE_SKILLS_BY_ID,
  PurchasedSkillSource,
  RpgGangId,
  VALID_GANG_IDS,
} from '../data/escolaBiblicaCatalog';
import { AmbientEffectId } from '../utils/backgrounds';
import {
  ACHIEVEMENT_BY_ID,
  AchievementCategory,
  EventCardCategory,
  TimelineCategory,
} from '../data/campaignSystemsCatalog';
import {
  YELLOWJACKETS_STARTER_CATALOG,
  YJ_CLASSES,
  YJ_HIVE_SKILLS,
  YellowjacketsCatalogKind,
  YellowjacketsRequirement,
  YjClothingSlot,
  convertYjFoodTextToPositive,
  isOfficialYellowjacketsEntryId,
  matchesIngredientName,
} from '../data/yellowjacketsDefaults';

export type DiceTurnStatus = 'idle' | 'allowed' | 'rolled';
export type LobbyEventKind = '' | 'damage' | 'heal' | 'shield' | 'levelup';
export type RpgUniverse = 'escola' | 'scream' | 'yellowjackets';

export interface LivePartyDoc {
  partyId: string;
  ownerId: string;
  ownerName: string;
  partyName: string;
  characterName: string;
  level?: number;
  themeId: ThemeId;
  universe?: RpgUniverse;
  customAccent: string;
  condition: CharacterCondition;
  possessionLevel: number;
  hpCurrent: number;
  hpMax: number;
  shield?: number;
  manaCurrent: number;
  manaMax: number;
  staminaCurrent: number;
  staminaMax: number;
  hungerCurrent: number;
  hungerMax: number;
  thirstCurrent: number;
  thirstMax: number;
  maxWeight: number;
  notes: string;
  showMana?: boolean;
  showHunger?: boolean;
  showThirst?: boolean;
  bgImage?: string;
  bgOverlay?: number;
  avatarType?: ItemVisualType;
  avatarIcon?: RpgIconId;
  avatarPhotoUrl?: string;
  diceActivePlayerId?: string;
  diceActivePlayerName?: string;
  diceStatus?: DiceTurnStatus;
  diceLastExpression?: string;
  diceLastTotal?: number;
  diceLastBreakdown?: string;
  diceLastBy?: string;
  diceLastFlag?: '' | 'crit' | 'fail';
  diceLastSeq?: number;
  ambientRain?: boolean;
  ambientWind?: boolean;
  ambientFire?: boolean;
  ambientOcean?: boolean;
  ambientCrickets?: boolean;
  ambientCave?: boolean;
  ambientStorm?: boolean;
  ambientDrone?: boolean;
  ambientMusic?: string;
  screenEffect?: string;
  lobbyOpen?: boolean;
  lobbyClosedSeq?: number;
  sfxId?: string;
  sfxSeq?: number;
  timerDurationSec?: number;
  timerEndsAtMs?: number;
  timerRunning?: boolean;
  timerSeq?: number;
  liveEventCardSeq?: number;
  liveEventCardTitle?: string;
  liveEventCardCategory?: EventCardCategory | '';
  liveEventCardDesc?: string;
  liveEventCardColor?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DiceRollResultDoc {
  id: string;
  partyId: string;
  playerUid: string;
  playerName: string;
  isGm: boolean;
  expression: string;
  total: number;
  breakdown: string;
  flag: '' | 'crit' | 'fail';
  seq: number;
  createdAt?: Timestamp;
}

export type NotificationKind = 'event' | 'session' | 'alert' | 'message';

export interface PartyNotificationDoc {
  id: string;
  partyId: string;
  ownerId: string;
  authorName: string;
  kind: NotificationKind;
  title: string;
  message: string;
  eventDate: string;
  imageUrl?: string;
  createdAt?: Timestamp;
}

export interface GlobalNotificationDoc {
  id: string;
  authorUid: string;
  authorName: string;
  kind: NotificationKind;
  title: string;
  message: string;
  eventDate: string;
  imageUrl: string;
  createdAt?: Timestamp;
}

export interface UserPresenceProfile {
  uid: string;
  displayName: string;
  friendCode: string;
  isOnline: boolean;
  statusText: string;
  avatarPhotoUrl?: string;
  bio?: string;
  accentColor?: string;
  bannerColor?: string;
  bannerImage?: string;
  profileTitle?: string;
  characterClass?: string;
  currentLobbyPartyId?: string;
  lastSeen?: Timestamp;
  updatedAt?: Timestamp;
}

export type HomeBgMode = 'default' | 'preset' | 'upload' | 'url';
export type PreLobbyBgMode = HomeBgMode | 'slideshow';

export interface PreLobbySlideDoc {
  id: string;
  imageUrl: string;
  sortOrder: number;
  updatedAt?: Timestamp;
}

const VALID_AMBIENT_EFFECT_IDS: AmbientEffectId[] = [
  'none',
  'embers',
  'fireflies',
  'fog',
  'rain',
  'storm',
  'snow',
  'magic',
  'stars',
  'ash',
];

export type VoorheesSocialPlatform =
  | 'instagram'
  | 'youtube'
  | 'twitch'
  | 'tiktok'
  | 'discord'
  | 'x'
  | 'website';

export interface VoorheesSocialLink {
  id: string;
  platform: VoorheesSocialPlatform;
  label: string;
  url: string;
}

export interface HomeConfigDoc {
  bgMode: HomeBgMode;
  presetId: string;
  bgImage: string;
  bgOverlay: number;
  preLobbyBgMode?: PreLobbyBgMode;
  preLobbyPresetId?: string;
  preLobbyBgImage?: string;
  preLobbyBgOverlay?: number;
  preLobbyEffect?: AmbientEffectId;
  preLobbySlideDurationSec?: number;
  preLobbySlideCount?: number;
  activePartyId?: string;
  activePartyName?: string;
  activeLobbyOpen?: boolean;
  screamBgMode?: HomeBgMode;
  screamPresetId?: string;
  screamBgImage?: string;
  screamBgOverlay?: number;
  screamActivePartyId?: string;
  screamActivePartyName?: string;
  screamActiveLobbyOpen?: boolean;
  activeCidadeRoomId?: string;
  activeCidadeOpen?: boolean;
  voorheesBio?: string;
  voorheesSocials?: VoorheesSocialLink[];
  worldEscolaCoverImage?: string;
  worldScreamCoverImage?: string;
  worldWitchCoverImage?: string;
  worldCidadeCoverImage?: string;
  worldYellowjacketsCoverImage?: string;
  yellowjacketsUnlocked?: boolean;
  yellowjacketsBgMode?: HomeBgMode;
  yellowjacketsPresetId?: string;
  yellowjacketsBgImage?: string;
  yellowjacketsBgOverlay?: number;
  yellowjacketsActivePartyId?: string;
  yellowjacketsActivePartyName?: string;
  yellowjacketsActiveLobbyOpen?: boolean;
  updatedByName: string;
  updatedAt?: Timestamp;
}

export const DEFAULT_HOME_CONFIG: HomeConfigDoc = {
  bgMode: 'default',
  presetId: '',
  bgImage: '',
  bgOverlay: 42,
  preLobbyBgMode: 'default',
  preLobbyPresetId: '',
  preLobbyBgImage: '',
  preLobbyBgOverlay: 48,
  preLobbyEffect: 'none',
  preLobbySlideDurationSec: 15,
  preLobbySlideCount: 0,
  activePartyId: '',
  activePartyName: '',
  activeLobbyOpen: true,
  screamBgMode: 'default',
  screamPresetId: '',
  screamBgImage: '',
  screamBgOverlay: 50,
  screamActivePartyId: '',
  screamActivePartyName: '',
  screamActiveLobbyOpen: true,
  activeCidadeRoomId: '',
  activeCidadeOpen: false,
  voorheesBio: '',
  voorheesSocials: [],
  worldEscolaCoverImage: '',
  worldScreamCoverImage: '',
  worldWitchCoverImage: '',
  worldCidadeCoverImage: '',
  worldYellowjacketsCoverImage: '',
  yellowjacketsUnlocked: false,
  yellowjacketsBgMode: 'default',
  yellowjacketsPresetId: '',
  yellowjacketsBgImage: '',
  yellowjacketsBgOverlay: 50,
  yellowjacketsActivePartyId: '',
  yellowjacketsActivePartyName: '',
  yellowjacketsActiveLobbyOpen: true,
  updatedByName: 'Admin',
};

export type HomeWallpaperSlotId =
  | 'home'
  | 'prelobby'
  | 'scream'
  | 'yellowjackets'
  | 'cover_escola'
  | 'cover_scream'
  | 'cover_witch'
  | 'cover_cidade'
  | 'cover_yellowjackets';

export type HomeWallpaperMap = Partial<Record<HomeWallpaperSlotId, string>>;

export type FriendRequestStatus = 'pending' | 'accepted';

export interface FriendRequestDoc {
  id: string;
  fromUid: string;
  fromName: string;
  fromCode: string;
  toUid: string;
  toName: string;
  status: FriendRequestStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type ChatKind = 'dm' | 'npc';

export interface PartyChatDoc {
  id: string;
  partyId: string;
  ownerId: string;
  kind: ChatKind;
  participantIds: string[];
  participantAId: string;
  participantAName: string;
  participantBId: string;
  participantBName: string;
  npcName: string;
  npcIcon: RpgIconId;
  npcPhotoUrl: string;
  isLocked: boolean;
  lastMessageText: string;
  lastMessageSenderName: string;
  lastMessageSenderId?: string;
  lastMessageAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ChatMessageDoc {
  id: string;
  chatId: string;
  senderUid: string;
  senderName: string;
  senderIcon: string;
  senderPhotoUrl: string;
  isNpc: boolean;
  text: string;
  createdAt?: Timestamp;
}

export interface LiveViewer {
  viewerId: string;
  displayName: string;
  seatNumber?: number;
  joinedAt?: Timestamp;
}

export interface LiveLobbyCharacter {
  id: string;
  ownerId: string;
  name: string;
  level: number;
  condition: CharacterCondition;
  possessionLevel: number;
  hpCurrent: number;
  hpMax: number;
  shield: number;
  manaCurrent: number;
  manaMax: number;
  showMana: boolean;
  staminaCurrent: number;
  staminaMax: number;
  hungerCurrent: number;
  hungerMax: number;
  showHunger: boolean;
  thirstCurrent: number;
  thirstMax: number;
  showThirst: boolean;
  avatarType: ItemVisualType;
  avatarIcon: RpgIconId;
  avatarPhotoUrl: string;
  assignedPlayerId: string;
  assignedPlayerName: string;
  gangId?: RpgGangId | '';
  attributes?: CharacterAttribute[];
  skills?: CharacterSkill[];
  yjClassId?: YjClassId | '';
  yjSkillPicks?: YjSkillPick[];
  savagery?: number;
  yjHierarchyRole?: YjHierarchyRole | '';
  money?: number;
  fame?: number;
  lastEventKind: LobbyEventKind;
  lastEventDelta: number;
  lastEventSeq: number;
  lastTxId?: string;
  sortOrder: number;
  updatedAt?: Timestamp;
}

export interface LobbyRosterEntry {
  id: string;
  character: CharacterState;
  assignedPlayerId: string;
  assignedPlayerName: string;
  lastEventKind: LobbyEventKind;
  lastEventDelta: number;
  lastEventSeq: number;
}

const VALID_THEME_IDS: ThemeId[] = [
  'dark',
  'medieval',
  'gothic',
  'school',
  'slasher',
];
const VALID_CONDITIONS: CharacterCondition[] = [
  'alive',
  'dead',
  'stunned',
  'possessed',
  'celestial',
];

export function sanitizeRemoteId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `id-${Date.now()}`;
}

export function generatePartyCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789abcdefghjkmnpqrstuvwxyz';
  let result = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(10);
    crypto.getRandomValues(arr);
    for (let i = 0; i < arr.length; i += 1) {
      result += chars[arr[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 10; i += 1) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return result;
}

export function isValidPartyCode(code: string): boolean {
  return (
    code.length >= 4 &&
    code.length <= 64 &&
    /^[a-zA-Z0-9_-]+$/.test(code)
  );
}

export function buildLivePartyInviteLink(partyId: string): string {
  const base = window.location.href.split('#')[0];
  return `${base}#party=${encodeURIComponent(partyId)}`;
}

export function parseLivePartyIdFromHash(): string | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#party=')) return null;
    const raw = decodeURIComponent(hash.slice('#party='.length)).trim();
    return isValidPartyCode(raw) ? raw : null;
  } catch {
    return null;
  }
}

function safeOwnerName(rawName: string | null | undefined): string {
  const trimmed = (rawName ?? '').trim().slice(0, 80);
  return trimmed || 'Mestre';
}

function safePhotoUrl(url: string | null): string {
  if (!url) return '';
  if (
    url.startsWith('/src/assets/images/') &&
    url.length <= 200 &&
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(url)
  ) {
    return url;
  }
  return '';
}

function buildPartyScalarFields(
  character: CharacterState,
  partyName: string,
  ownerName: string | null | undefined,
) {
  const hpMax = clamp(Math.round(character.hp.max), 1, 9999);
  const manaMax = clamp(Math.round(character.mana.max), 1, 9999);
  const staminaMax = clamp(Math.round(character.stamina.max), 1, 9999);
  const hungerMax = clamp(Math.round(character.hunger.max), 1, 999);
  const thirstMax = clamp(Math.round(character.thirst.max), 1, 999);

  return {
    ownerName: safeOwnerName(ownerName),
    partyName: (partyName.trim() || 'Grupo de RPG').slice(0, 60),
    characterName: character.name.slice(0, 60),
    level: clamp(Math.round(character.level ?? 1), 1, 999),
    themeId: VALID_THEME_IDS.includes(character.theme.id)
      ? character.theme.id
      : 'dark',
    customAccent:
      character.theme.customAccent &&
      isValidHexColor(character.theme.customAccent)
        ? character.theme.customAccent
        : '',
    condition: VALID_CONDITIONS.includes(character.condition)
      ? character.condition
      : 'alive',
    possessionLevel: clamp(Math.round(character.possessionLevel), 0, 5),
    hpCurrent: clamp(Math.round(character.hp.current), 0, hpMax),
    hpMax,
    shield: clamp(Math.round(character.shield ?? 0), 0, 9999),
    manaCurrent: clamp(Math.round(character.mana.current), 0, manaMax),
    manaMax,
    staminaCurrent: clamp(Math.round(character.stamina.current), 0, staminaMax),
    staminaMax,
    hungerCurrent: clamp(Math.round(character.hunger.current), 0, hungerMax),
    hungerMax,
    thirstCurrent: clamp(Math.round(character.thirst.current), 0, thirstMax),
    thirstMax,
    maxWeight: clampWeight(character.inventory.maxWeight, 1, 9999),
    notes: character.notes.slice(0, 5000),
    showMana: character.enabledStats?.mana !== false,
    showHunger: character.enabledStats?.hunger !== false,
    showThirst: character.enabledStats?.thirst !== false,
    bgImage: safePhotoUrl(character.theme?.backgroundImage ?? null),
    bgOverlay: clamp(Math.round(character.theme?.backgroundOverlay ?? 72), 30, 95),
    avatarType:
      character.avatar?.visualType === 'photo' &&
      safePhotoUrl(character.avatar?.photoDataUrl ?? null)
        ? 'photo'
        : 'icon',
    avatarIcon: VALID_ICON_IDS.includes(character.avatar?.icon ?? 'crown')
      ? (character.avatar?.icon ?? 'crown')
      : 'crown',
    avatarPhotoUrl: safePhotoUrl(character.avatar?.photoDataUrl ?? null),
  };
}

function buildRemoteItemFields(item: InventoryItem, ownerId: string) {
  const safePhoto = safePhotoUrl(item.photoDataUrl);
  const visualType: ItemVisualType =
    item.visualType === 'photo' && safePhoto ? 'photo' : 'icon';
  const icon: RpgIconId = VALID_ICON_IDS.includes(item.icon)
    ? item.icon
    : 'backpack';

  return {
    id: sanitizeRemoteId(item.id),
    ownerId: sanitizeRemoteId(ownerId),
    name: (item.name.trim() || 'Item').slice(0, 60),
    quantity: clamp(item.quantity, 1, 999),
    weight: clampWeight(item.weight, 0, 9999),
    description: item.description.slice(0, 300),
    visualType,
    icon,
    photoUrl: visualType === 'photo' ? safePhoto : '',
  };
}

function buildRemoteSpellFields(spell: SpellItem, ownerId: string) {
  const safePhoto = safePhotoUrl(spell.photoDataUrl);
  const visualType: ItemVisualType =
    spell.visualType === 'photo' && safePhoto ? 'photo' : 'icon';
  const icon: RpgIconId = VALID_ICON_IDS.includes(spell.icon)
    ? spell.icon
    : 'wand';

  return {
    id: sanitizeRemoteId(spell.id),
    ownerId: sanitizeRemoteId(ownerId),
    name: (spell.name.trim() || 'Magia').slice(0, 60),
    manaCost: clamp(spell.manaCost, 0, 999),
    description: spell.description.slice(0, 300),
    visualType,
    icon,
    photoUrl: visualType === 'photo' ? safePhoto : '',
  };
}

function buildRemoteAttributeFields(attr: CharacterAttribute, ownerId: string) {
  return {
    id: sanitizeRemoteId(attr.id),
    ownerId: sanitizeRemoteId(ownerId),
    name: (attr.name.trim() || 'Atributo').slice(0, 40),
    value: clamp(attr.value, -999, 9999),
  };
}

function buildRemoteLobbyCharacterFields(
  entry: LobbyRosterEntry,
  sortOrder: number,
  ownerId: string,
) {
  const c = entry.character;
  const hpMax = clamp(c.hp.max, 1, 9999);
  const manaMax = clamp(c.mana.max, 1, 9999);
  const staminaMax = clamp(c.stamina.max, 1, 9999);
  const hungerMax = clamp(c.hunger.max, 1, 999);
  const thirstMax = clamp(c.thirst.max, 1, 999);
  const safeAvatarPhoto = safePhotoUrl(c.avatar?.photoDataUrl ?? null);
  const avatarType: ItemVisualType =
    c.avatar?.visualType === 'photo' && safeAvatarPhoto ? 'photo' : 'icon';
  const avatarIcon: RpgIconId = VALID_ICON_IDS.includes(
    c.avatar?.icon ?? 'crown',
  )
    ? (c.avatar?.icon ?? 'crown')
    : 'crown';
  const safePlayerId = entry.assignedPlayerId
    ? sanitizeRemoteId(entry.assignedPlayerId)
    : '';
  const validEvents: LobbyEventKind[] = [
    '',
    'damage',
    'heal',
    'shield',
    'levelup',
  ];

  const safeAttributes = sanitizeAttributes(c.attributes, []).map((a) => ({
    id: sanitizeRemoteId(a.id).slice(0, 48),
    name: a.name.slice(0, 40),
    value: clamp(a.value, -999, 9999),
  }));
  const safeSkills = sanitizeSkills(c.skills, []).map((sk) => ({
    id: sanitizeRemoteId(sk.id).slice(0, 48),
    name: sk.name.slice(0, 40),
    attributeCode: (sk.attributeCode || '').slice(0, 12),
    value: clamp(sk.value, -99, 999),
    notes: (sk.notes || '').slice(0, 120),
  }));
  const safeYjClassId = sanitizeYjClassId(c.yjClassId);
  const safeYjSkillPicks = sanitizeYjSkillPicks(c.yjSkillPicks).map((p) => ({
    level: clamp(p.level, 1, 5),
    side: p.side,
    skillId: sanitizeRemoteId(p.skillId).slice(0, 80),
    skillName: p.skillName.slice(0, 80),
  }));
  const safeSavagery = sanitizeSavagery(c.savagery);
  const safeYjHierarchyRole = sanitizeYjHierarchyRole(c.yjHierarchyRole);

  return {
    id: sanitizeRemoteId(entry.id),
    ownerId: sanitizeRemoteId(ownerId),
    name: c.name.slice(0, 60),
    level: clamp(c.level ?? 1, 1, 999),
    condition: VALID_CONDITIONS.includes(c.condition) ? c.condition : 'alive',
    possessionLevel: clamp(c.possessionLevel, 0, 5),
    hpCurrent: clamp(c.hp.current, 0, hpMax),
    hpMax,
    shield: clamp(c.shield ?? 0, 0, 9999),
    manaCurrent: clamp(c.mana.current, 0, manaMax),
    manaMax,
    showMana: c.enabledStats?.mana !== false,
    staminaCurrent: clamp(c.stamina.current, 0, staminaMax),
    staminaMax,
    hungerCurrent: clamp(c.hunger.current, 0, hungerMax),
    hungerMax,
    showHunger: c.enabledStats?.hunger !== false,
    thirstCurrent: clamp(c.thirst.current, 0, thirstMax),
    thirstMax,
    showThirst: c.enabledStats?.thirst !== false,
    avatarType,
    avatarIcon,
    avatarPhotoUrl: avatarType === 'photo' ? safeAvatarPhoto : '',
    assignedPlayerId: safePlayerId,
    assignedPlayerName: (entry.assignedPlayerName ?? '').trim().slice(0, 80),
    gangId: '' as string,
    attributes: safeAttributes,
    skills: safeSkills,
    yjClassId: safeYjClassId,
    yjSkillPicks: safeYjSkillPicks,
    savagery: safeSavagery,
    yjHierarchyRole: safeYjHierarchyRole,
    money: clamp(c.money ?? 0, -999999, 999999),
    fame: clamp(c.fame ?? 0, -999999, 999999),
    lastEventKind: validEvents.includes(entry.lastEventKind)
      ? entry.lastEventKind
      : '',
    lastEventDelta: clamp(entry.lastEventDelta ?? 0, -9999, 9999),
    lastEventSeq: clamp(entry.lastEventSeq ?? 0, 0, 1000000),
    sortOrder: clamp(sortOrder, 0, 11),
  };
}

export async function createLiveParty(
  partyName: string,
  character: CharacterState,
  universe: RpgUniverse = 'escola',
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Entre com sua conta para criar uma mesa ao vivo.');
  if (!isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode criar ou editar a mesa.');
  }

  const partyId = generatePartyCode();
  const partyPath = `parties/${partyId}`;
  const scalar = buildPartyScalarFields(
    character,
    partyName,
    user.displayName,
  );
  const resolvedUniverse: RpgUniverse =
    universe === 'yellowjackets'
      ? 'yellowjackets'
      : universe === 'scream'
        ? 'scream'
        : 'escola';

  try {
    await runWithAdminTokenRetry(partyPath, () =>
      setDoc(doc(db, 'parties', partyId), {
        partyId,
        ownerId: user.uid,
        ...scalar,
        universe: resolvedUniverse,
        diceActivePlayerId: '',
        diceActivePlayerName: '',
        diceStatus: 'idle',
        diceLastExpression: '',
        diceLastTotal: 0,
        diceLastBreakdown: '',
        diceLastBy: '',
        diceLastFlag: '',
        diceLastSeq: 0,
        ambientMusic: '',
        screenEffect: '',
        lobbyOpen: true,
        lobbyClosedSeq: 0,
        timerDurationSec: 0,
        timerEndsAtMs: 0,
        timerRunning: false,
        timerSeq: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, partyPath);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível criar a mesa ao vivo.');
    }
  }

  // Push existing items, spells & attributes in a single batch (bounded)
  const itemsToPush = character.inventory.items.slice(0, 100);
  const spellsToPush = character.spells.slice(0, 100);
  const attrsToPush = (character.attributes ?? []).slice(0, 50);
  if (
    itemsToPush.length > 0 ||
    spellsToPush.length > 0 ||
    attrsToPush.length > 0
  ) {
    const batch = writeBatch(db);
    for (const item of itemsToPush) {
      const payload = buildRemoteItemFields(item, user.uid);
      batch.set(doc(db, 'parties', partyId, 'items', payload.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    for (const spell of spellsToPush) {
      const payload = buildRemoteSpellFields(spell, user.uid);
      batch.set(doc(db, 'parties', partyId, 'spells', payload.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    for (const attr of attrsToPush) {
      const payload = buildRemoteAttributeFields(attr, user.uid);
      batch.set(doc(db, 'parties', partyId, 'attributes', payload.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await runWithAdminTokenRetry(`${partyPath}/batch`, () => batch.commit());
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${partyPath}/batch`);
    }
  }

  return partyId;
}

export async function syncPartyScalars(
  partyId: string,
  partyName: string,
  character: CharacterState,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const partyPath = `parties/${partyId}`;
  const scalar = buildPartyScalarFields(
    character,
    partyName,
    user.displayName,
  );

  try {
    await updateDoc(doc(db, 'parties', partyId), {
      ...scalar,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, partyPath);
  }
}

export async function upsertRemoteItem(
  partyId: string,
  item: InventoryItem,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const payload = buildRemoteItemFields(item, user.uid);
  const itemPath = `parties/${partyId}/items/${payload.id}`;
  const ref = doc(db, 'parties', partyId, 'items', payload.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        quantity: payload.quantity,
        weight: payload.weight,
        description: payload.description,
        visualType: payload.visualType,
        icon: payload.icon,
        photoUrl: payload.photoUrl,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, itemPath);
  }
}

export async function deleteRemoteItem(
  partyId: string,
  itemId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(itemId);
  const itemPath = `parties/${partyId}/items/${safeId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'items', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, itemPath);
  }
}

export async function upsertRemoteSpell(
  partyId: string,
  spell: SpellItem,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const payload = buildRemoteSpellFields(spell, user.uid);
  const spellPath = `parties/${partyId}/spells/${payload.id}`;
  const ref = doc(db, 'parties', partyId, 'spells', payload.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        manaCost: payload.manaCost,
        description: payload.description,
        visualType: payload.visualType,
        icon: payload.icon,
        photoUrl: payload.photoUrl,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, spellPath);
  }
}

export async function deleteRemoteSpell(
  partyId: string,
  spellId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(spellId);
  const spellPath = `parties/${partyId}/spells/${safeId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'spells', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, spellPath);
  }
}

export async function upsertRemoteAttribute(
  partyId: string,
  attr: CharacterAttribute,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const payload = buildRemoteAttributeFields(attr, user.uid);
  const attrPath = `parties/${partyId}/attributes/${payload.id}`;
  const ref = doc(db, 'parties', partyId, 'attributes', payload.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        value: payload.value,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, attrPath);
  }
}

export async function deleteRemoteAttribute(
  partyId: string,
  attrId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(attrId);
  const attrPath = `parties/${partyId}/attributes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'attributes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, attrPath);
  }
}

export async function upsertRemoteLobbyCharacter(
  partyId: string,
  entry: LobbyRosterEntry,
  sortOrder: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const payload = buildRemoteLobbyCharacterFields(entry, sortOrder, user.uid);
  const path = `parties/${partyId}/characters/${payload.id}`;
  const ref = doc(db, 'parties', partyId, 'characters', payload.id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const {
        id: _id,
        ownerId: _ownerId,
        gangId: _gangId,
        money: _money,
        fame: _fame,
        yjClassId: _yjClassId,
        yjSkillPicks: _yjSkillPicks,
        ...mutable
      } = payload;
      await updateDoc(ref, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } else {
      const isAdmin = isGlobalAdminUser(user);
      await setDoc(ref, {
        ...payload,
        gangId: '',
        money: isAdmin ? payload.money : 0,
        fame: isAdmin ? payload.fame : 0,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateLobbyCharacterEconomy(
  partyId: string,
  charId: string,
  money: number,
  fame: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(charId);
  const path = `parties/${partyId}/characters/${safeId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId, 'characters', safeId), {
      money: clamp(money, -999999, 999999),
      fame: clamp(fame, -999999, 999999),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateLobbyCharacterGang(
  partyId: string,
  charId: string,
  gangId: RpgGangId | '',
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode atribuir ou alterar a gangue de um jogador.');
  }
  const safeGangId: RpgGangId | '' =
    gangId !== '' && VALID_GANG_IDS.includes(gangId) ? gangId : '';
  const safeId = sanitizeRemoteId(charId);
  const path = `parties/${partyId}/characters/${safeId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId, 'characters', safeId), {
      gangId: safeGangId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível atualizar a gangue do personagem.',
      );
    }
  }
}

export async function deleteRemoteLobbyCharacter(
  partyId: string,
  charId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(charId);
  const path = `parties/${partyId}/characters/${safeId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'characters', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function grantDiceTurn(
  partyId: string,
  playerUid: string,
  playerName: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Entre com sua conta de Mestre para liberar o dado.');
  }
  const safeUid = sanitizeRemoteId(playerUid);
  const safePlayerName = (playerName ?? '').trim().slice(0, 80) || 'Jogador';
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      diceActivePlayerId: safeUid,
      diceActivePlayerName: safePlayerName,
      diceStatus: 'allowed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível liberar o dado agora.',
      );
    }
  }
}

export async function endDiceTurn(partyId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      diceActivePlayerId: '',
      diceActivePlayerName: '',
      diceStatus: 'idle',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível encerrar o turno agora.',
      );
    }
  }
}

export interface TurnRollPayload {
  expression: string;
  total: number;
  breakdown: string;
  flag: '' | 'crit' | 'fail';
}

function isPermissionError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const msg =
    err instanceof Error
      ? err.message.toLowerCase()
      : String(err ?? '').toLowerCase();
  return (
    code.includes('permission-denied') ||
    msg.includes('permission-denied') ||
    msg.includes('insufficient permissions')
  );
}

async function runWithAdminTokenRetry<T>(
  targetPath: string,
  fn: () => Promise<T>,
  onFailPath?: (failedPath: string) => void,
): Promise<T> {
  const user = auth.currentUser;
  try {
    return await fn();
  } catch (err) {
    onFailPath?.(targetPath);
    if (!isPermissionError(err) || !user) {
      throw err;
    }
    await user.getIdToken(true).catch(() => {});
    try {
      return await fn();
    } catch (retryErr) {
      onFailPath?.(targetPath);
      const tokenRes = await user.getIdTokenResult(false).catch(() => null);
      const rawCode =
        retryErr && typeof retryErr === 'object' && 'code' in retryErr
          ? String((retryErr as { code?: unknown }).code ?? '')
          : '';
      console.error('[adminWriteRetry] failed', {
        targetPath,
        code: rawCode,
        message: retryErr instanceof Error ? retryErr.message : String(retryErr),
        email: user.email,
        emailVerified: user.emailVerified,
        tokenEmail: tokenRes?.claims?.email,
        tokenEmailVerified: tokenRes?.claims?.email_verified,
      });
      throw retryErr;
    }
  }
}

export function toReadableServiceError(
  error: unknown,
  fallbackMessage: string,
): Error {
  if (error instanceof Error) {
    const msg = error.message || '';
    const lower = msg.toLowerCase();
    if (lower.includes('maximum allowed size') || lower.includes('too large')) {
      return new Error('A imagem escolhida ultrapassa o limite permitido. Tente uma foto menor.');
    }
    if (lower.includes('not-found') || lower.includes('no document to update')) {
      return new Error('O registro da mesa não foi encontrado no servidor.');
    }
    if (!msg.startsWith('{') && !msg.includes('"authInfo"')) {
      if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
        return new Error('Permissão negada para realizar esta ação na mesa.');
      }
      return error;
    }
    try {
      const parsed = JSON.parse(msg) as { error?: string };
      const inner = (parsed?.error || '').toLowerCase();
      if (inner.includes('permission-denied') || inner.includes('insufficient permissions')) {
        return new Error('Permissão negada para realizar esta ação na mesa.');
      }
      if (inner.includes('maximum allowed size') || inner.includes('too large')) {
        return new Error('A imagem escolhida ultrapassa o limite permitido. Tente uma foto menor.');
      }
      if (inner.includes('not-found') || inner.includes('no document to update')) {
        return new Error('O registro da mesa não foi encontrado no servidor.');
      }
    } catch {
      // ignore parse errors
    }
  }
  return new Error(fallbackMessage);
}

export async function submitTurnDiceRoll(
  partyId: string,
  roll: TurnRollPayload,
  playerName: string,
  _currentSeq?: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) {
    throw new Error('Entre na sua conta para jogar o dado na mesa.');
  }
  const path = `parties/${partyId}`;
  const partyRef = doc(db, 'parties', partyId);
  const safePlayerName =
    (playerName ?? user.displayName ?? '').trim().slice(0, 80) || 'Jogador';
  const safeTotal = clamp(Math.round(roll.total), -99999, 99999);
  const safeExpr = (roll.expression || '1d20').slice(0, 60);
  const safeBreakdown = (roll.breakdown || '').slice(0, 240);
  const safeFlag: '' | 'crit' | 'fail' =
    roll.flag === 'crit' || roll.flag === 'fail' ? roll.flag : '';

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(partyRef);
      if (!snap.exists()) {
        throw new Error('A mesa não foi encontrada.');
      }
      const data = snap.data() as LivePartyDoc;
      if (data.lobbyOpen === false) {
        throw new Error('A sessão foi encerrada pelo Mestre.');
      }
      if (data.diceActivePlayerId !== user.uid) {
        throw new Error('Não é o seu turno de dado no momento.');
      }
      const currentStatus = data.diceStatus ?? 'idle';
      if (currentStatus !== 'allowed' && currentStatus !== 'rolled') {
        throw new Error(
          'O Mestre ainda não liberou seu turno de dado.',
        );
      }
      const freshSeq =
        typeof data.diceLastSeq === 'number' && Number.isFinite(data.diceLastSeq)
          ? Math.max(0, Math.round(data.diceLastSeq))
          : 0;
      const nextSeq = clamp(freshSeq + 1, 1, 1000000);
      const rollId = sanitizeRemoteId(`dr_${nextSeq}_${user.uid.slice(0, 14)}`);
      tx.update(partyRef, {
        diceStatus: 'rolled',
        diceLastExpression: safeExpr,
        diceLastTotal: safeTotal,
        diceLastBreakdown: safeBreakdown,
        diceLastBy: safePlayerName,
        diceLastFlag: safeFlag,
        diceLastSeq: nextSeq,
        updatedAt: serverTimestamp(),
      });
      tx.set(doc(db, 'parties', partyId, 'diceRollResults', rollId), {
        id: rollId,
        partyId,
        playerUid: user.uid,
        playerName: safePlayerName,
        isGm: false,
        expression: safeExpr,
        total: safeTotal,
        breakdown: safeBreakdown,
        flag: safeFlag,
        seq: nextSeq,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível registrar sua rolagem de dado.',
      );
    }
  }
}

export async function broadcastOwnerDiceRoll(
  partyId: string,
  roll: TurnRollPayload,
  ownerName: string,
  _currentSeq?: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  const partyRef = doc(db, 'parties', partyId);
  const safeTotal = clamp(Math.round(roll.total), -99999, 99999);
  const safeExpr = (roll.expression || '1d20').slice(0, 60);
  const safeBreakdown = (roll.breakdown || '').slice(0, 240);
  const safeFlag: '' | 'crit' | 'fail' =
    roll.flag === 'crit' || roll.flag === 'fail' ? roll.flag : '';
  const safeName = safeOwnerName(ownerName);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(partyRef);
      if (!snap.exists()) return;
      const data = snap.data() as LivePartyDoc;
      const freshSeq =
        typeof data.diceLastSeq === 'number' && Number.isFinite(data.diceLastSeq)
          ? Math.max(0, Math.round(data.diceLastSeq))
          : 0;
      const nextSeq = clamp(freshSeq + 1, 1, 1000000);
      const rollId = sanitizeRemoteId(`dr_${nextSeq}_gm_${user.uid.slice(0, 10)}`);
      tx.update(partyRef, {
        diceLastExpression: safeExpr,
        diceLastTotal: safeTotal,
        diceLastBreakdown: safeBreakdown,
        diceLastBy: safeName,
        diceLastFlag: safeFlag,
        diceLastSeq: nextSeq,
        updatedAt: serverTimestamp(),
      });
      tx.set(doc(db, 'parties', partyId, 'diceRollResults', rollId), {
        id: rollId,
        partyId,
        playerUid: user.uid,
        playerName: safeName,
        isGm: true,
        expression: safeExpr,
        total: safeTotal,
        breakdown: safeBreakdown,
        flag: safeFlag,
        seq: nextSeq,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível registrar a rolagem do Mestre na mesa.',
      );
    }
  }
}

export function subscribeToDiceRollResults(
  partyId: string,
  onResults: (results: DiceRollResultDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onResults([]);
    return () => {};
  }
  const path = `parties/${partyId}/diceRollResults`;
  return onSnapshot(
    query(
      collection(db, 'parties', partyId, 'diceRollResults'),
      orderBy('createdAt', 'desc'),
      limit(30),
    ),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as DiceRollResultDoc)
        .sort((a, b) => {
          if ((b.seq ?? 0) !== (a.seq ?? 0)) return (b.seq ?? 0) - (a.seq ?? 0);
          const at = a.createdAt?.toMillis?.() ?? Date.now();
          const bt = b.createdAt?.toMillis?.() ?? Date.now();
          return bt - at;
        });
      onResults(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function deleteDiceRollResult(
  partyId: string,
  rollId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode apagar o histórico de dados.');
  }
  const safeRollId = sanitizeRemoteId(rollId);
  if (!safeRollId) return;
  const path = `parties/${partyId}/diceRollResults/${safeRollId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'diceRollResults', safeRollId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearDiceRollResults(partyId: string): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode limpar o histórico de dados.');
  }
  const path = `parties/${partyId}/diceRollResults`;
  let deleted = 0;
  try {
    for (let round = 0; round < 10; round += 1) {
      const snap = await getDocs(
        query(collection(db, 'parties', partyId, 'diceRollResults'), limit(350)),
      );
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      deleted += snap.size;
      if (snap.size < 350) break;
    }
    return deleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToPartyCharacterIds(
  partyId: string,
  onIds: (ids: string[]) => void,
  onCharacters?: (chars: LiveLobbyCharacter[]) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onIds([]);
    onCharacters?.([]);
    return () => {};
  }
  return onSnapshot(
    query(collection(db, 'parties', partyId, 'characters'), limit(20)),
    (snap) => {
      onIds(snap.docs.map((d) => d.id));
      if (onCharacters) {
        const chars = snap.docs
          .map((d) => d.data() as LiveLobbyCharacter)
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        onCharacters(chars);
      }
    },
    () => {},
  );
}

export async function startLobbyTimer(
  partyId: string,
  durationSec: number,
  prevSeq: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas a conta administradora pode iniciar o temporizador.');
  }
  const safeDuration = clamp(Math.round(durationSec), 1, 3600);
  const nextSeq = clamp(Math.round(prevSeq) + 1, 1, 1000000);
  const endsAtMs = Date.now() + safeDuration * 1000;
  const path = `parties/${partyId}`;
  try {
    await runWithAdminTokenRetry(path, () =>
      updateDoc(doc(db, 'parties', partyId), {
        timerDurationSec: safeDuration,
        timerEndsAtMs: endsAtMs,
        timerRunning: true,
        timerSeq: nextSeq,
        updatedAt: serverTimestamp(),
      }),
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível iniciar o temporizador.');
    }
  }
}

export async function stopLobbyTimer(
  partyId: string,
  prevSeq: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) return;
  const nextSeq = clamp(Math.round(prevSeq) + 1, 1, 1000000);
  const path = `parties/${partyId}`;
  try {
    await runWithAdminTokenRetry(path, () =>
      updateDoc(doc(db, 'parties', partyId), {
        timerDurationSec: 0,
        timerEndsAtMs: 0,
        timerRunning: false,
        timerSeq: nextSeq,
        updatedAt: serverTimestamp(),
      }),
    );
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível parar o temporizador.');
    }
  }
}

export async function fetchMyParties(ownerId: string): Promise<LivePartyDoc[]> {
  const path = 'parties';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', ownerId),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LivePartyDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteLiveParty(partyId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const partyPath = `parties/${partyId}`;
  try {
    const subcollections = [
      'items',
      'spells',
      'attributes',
      'viewers',
      'seats',
      'characters',
      'purchasedSkills',
      'notifications',
      'timeline',
      'yjBackpacks',
      'yjBuildings',
      'yjTraumas',
      'yjDonations',
      'vaultItems',
      'vaultConfig',
      'tradeOffers',
      'skillCheck',
      'skillCheckResults',
      'diceRollResults',
    ];
    const snaps = await Promise.all(
      subcollections.map((sub) =>
        getDocs(query(collection(db, 'parties', partyId, sub), limit(300))).catch(() => null),
      ),
    );
    const refs = snaps.flatMap((snap) => (snap ? snap.docs.map((d) => d.ref) : []));
    refs.push(doc(db, 'parties', partyId));

    for (let i = 0; i < refs.length; i += 400) {
      const chunk = refs.slice(i, i + 400);
      await runWithAdminTokenRetry(partyPath, async () => {
        const batch = writeBatch(db);
        for (const ref of chunk) {
          batch.delete(ref);
        }
        await batch.commit();
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, partyPath);
  }
}

export async function registerAsViewer(partyId: string): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) {
    throw new Error('Entre na sua conta para confirmar presença no lobby.');
  }
  const viewerPath = `parties/${partyId}/viewers/${user.uid}`;
  try {
    // If already joined, return existing seat number
    const existingViewerSnap = await getDoc(
      doc(db, 'parties', partyId, 'viewers', user.uid),
    );
    if (existingViewerSnap.exists()) {
      const existingData = existingViewerSnap.data() as LiveViewer;
      return existingData.seatNumber ?? 1;
    }

    // Reserve first available seat 1..12 atomically
    const seatsSnap = await getDocs(
      query(collection(db, 'parties', partyId, 'seats'), limit(20)),
    );
    const taken = new Set<number>();
    seatsSnap.forEach((d) => {
      const n = parseInt(d.id, 10);
      if (Number.isFinite(n) && n >= 1 && n <= 12) taken.add(n);
    });

    let freeSeat = 0;
    for (let s = 1; s <= 12; s += 1) {
      if (!taken.has(s)) {
        freeSeat = s;
        break;
      }
    }

    if (freeSeat === 0) {
      throw new Error('O lobby já atingiu o limite máximo de 12 jogadores.');
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'parties', partyId, 'seats', String(freeSeat)), {
      seatNumber: freeSeat,
      viewerId: user.uid,
      joinedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'parties', partyId, 'viewers', user.uid), {
      viewerId: user.uid,
      displayName: safeOwnerName(user.displayName || `Jogador ${freeSeat}`),
      seatNumber: freeSeat,
      joinedAt: serverTimestamp(),
    });
    await batch.commit();
    return freeSeat;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('limite máximo de 12')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, viewerPath);
  }
}

export async function removePartyViewer(
  partyId: string,
  viewerUid: string,
  seatNumber?: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeUid = sanitizeRemoteId(viewerUid);
  const isSelf = safeUid === user.uid;
  if (!isSelf && !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode remover outro jogador da sessão.');
  }
  const viewerPath = `parties/${partyId}/viewers/${safeUid}`;
  try {
    let resolvedSeat = seatNumber;
    if (!resolvedSeat) {
      const viewerSnap = await getDoc(doc(db, 'parties', partyId, 'viewers', safeUid)).catch(() => null);
      if (viewerSnap?.exists()) {
        const vData = viewerSnap.data() as LiveViewer;
        resolvedSeat = vData.seatNumber;
      }
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, 'parties', partyId, 'viewers', safeUid));
    if (resolvedSeat && resolvedSeat >= 1 && resolvedSeat <= 12) {
      batch.delete(doc(db, 'parties', partyId, 'seats', String(resolvedSeat)));
    }

    if (isGlobalAdminUser(user)) {
      const [partySnap, charsSnap] = await Promise.all([
        getDoc(doc(db, 'parties', partyId)).catch(() => null),
        getDocs(
          query(
            collection(db, 'parties', partyId, 'characters'),
            where('assignedPlayerId', '==', safeUid),
            limit(12),
          ),
        ).catch(() => null),
      ]);
      if (partySnap?.exists()) {
        const pData = partySnap.data() as LivePartyDoc;
        if (pData.diceActivePlayerId === safeUid) {
          batch.update(doc(db, 'parties', partyId), {
            diceActivePlayerId: '',
            diceActivePlayerName: '',
            diceStatus: 'idle',
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (charsSnap && !charsSnap.empty) {
        charsSnap.forEach((charDoc) => {
          batch.update(charDoc.ref, {
            assignedPlayerId: '',
            assignedPlayerName: '',
            updatedAt: serverTimestamp(),
          });
        });
      }
    }

    await batch.commit();
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, viewerPath);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível remover o jogador da mesa.',
      );
    }
  }
}

export function subscribeToLiveParty(
  partyId: string,
  callbacks: {
    onParty: (party: LivePartyDoc | null) => void;
    onItems: (items: InventoryItem[]) => void;
    onSpells: (spells: SpellItem[]) => void;
    onAttributes?: (attrs: CharacterAttribute[]) => void;
    onCharacters?: (chars: LiveLobbyCharacter[]) => void;
    onError: (err: unknown) => void;
  },
) {
  const partyPath = `parties/${partyId}`;
  const itemsPath = `parties/${partyId}/items`;
  const spellsPath = `parties/${partyId}/spells`;
  const attrsPath = `parties/${partyId}/attributes`;
  const charsPath = `parties/${partyId}/characters`;

  const unsubParty = onSnapshot(
    doc(db, 'parties', partyId),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onParty(null);
        return;
      }
      callbacks.onParty(snap.data() as LivePartyDoc);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, partyPath);
      } catch (wrapped) {
        callbacks.onError(wrapped);
      }
    },
  );

  const unsubItems = onSnapshot(
    query(collection(db, 'parties', partyId, 'items'), limit(100)),
    (snap) => {
      const items: InventoryItem[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const photoUrl =
          typeof data.photoUrl === 'string' &&
          data.photoUrl.startsWith('/src/assets/images/')
            ? data.photoUrl
            : null;
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          name: typeof data.name === 'string' ? data.name : 'Item',
          quantity: typeof data.quantity === 'number' ? data.quantity : 1,
          weight: typeof data.weight === 'number' ? data.weight : 0,
          description:
            typeof data.description === 'string' ? data.description : '',
          visualType:
            data.visualType === 'photo' && photoUrl ? 'photo' : 'icon',
          icon:
            typeof data.icon === 'string' &&
            VALID_ICON_IDS.includes(data.icon as RpgIconId)
              ? (data.icon as RpgIconId)
              : 'backpack',
          photoDataUrl: photoUrl,
        };
      });
      callbacks.onItems(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, itemsPath);
      } catch (wrapped) {
        callbacks.onError(wrapped);
      }
    },
  );

  const unsubSpells = onSnapshot(
    query(collection(db, 'parties', partyId, 'spells'), limit(100)),
    (snap) => {
      const spells: SpellItem[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const photoUrl =
          typeof data.photoUrl === 'string' &&
          data.photoUrl.startsWith('/src/assets/images/')
            ? data.photoUrl
            : null;
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          name: typeof data.name === 'string' ? data.name : 'Magia',
          manaCost: typeof data.manaCost === 'number' ? data.manaCost : 0,
          description:
            typeof data.description === 'string' ? data.description : '',
          visualType:
            data.visualType === 'photo' && photoUrl ? 'photo' : 'icon',
          icon:
            typeof data.icon === 'string' &&
            VALID_ICON_IDS.includes(data.icon as RpgIconId)
              ? (data.icon as RpgIconId)
              : 'wand',
          photoDataUrl: photoUrl,
        };
      });
      callbacks.onSpells(spells);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, spellsPath);
      } catch (wrapped) {
        callbacks.onError(wrapped);
      }
    },
  );

  const unsubAttrs = onSnapshot(
    query(collection(db, 'parties', partyId, 'attributes'), limit(50)),
    (snap) => {
      const attrs: CharacterAttribute[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          name: typeof data.name === 'string' ? data.name : 'Atributo',
          value: typeof data.value === 'number' ? data.value : 0,
        };
      });
      callbacks.onAttributes?.(attrs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, attrsPath);
      } catch (wrapped) {
        callbacks.onError(wrapped);
      }
    },
  );

  const unsubChars = onSnapshot(
    query(collection(db, 'parties', partyId, 'characters'), limit(20)),
    (snap) => {
      const chars: LiveLobbyCharacter[] = snap.docs
        .map((d) => d.data() as LiveLobbyCharacter)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      callbacks.onCharacters?.(chars);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, charsPath);
      } catch (wrapped) {
        callbacks.onError(wrapped);
      }
    },
  );

  return () => {
    unsubParty();
    unsubItems();
    unsubSpells();
    unsubAttrs();
    unsubChars();
  };
}

export function subscribeToPartyViewers(
  partyId: string,
  onViewers: (viewers: LiveViewer[]) => void,
  onError: (err: unknown) => void,
) {
  const viewersPath = `parties/${partyId}/viewers`;
  return onSnapshot(
    query(collection(db, 'parties', partyId, 'viewers'), limit(20)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as LiveViewer)
        .sort((a, b) => (a.seatNumber ?? 99) - (b.seatNumber ?? 99));
      onViewers(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, viewersPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function livePartyToCharacterState(
  party: LivePartyDoc,
  items: InventoryItem[],
  spells: SpellItem[],
  attributes: CharacterAttribute[] = [],
): CharacterState {
  return {
    name: party.characterName || 'Personagem',
    level: clamp(party.level ?? 1, 1, 999),
    avatar: {
      visualType:
        party.avatarType === 'photo' &&
        safePhotoUrl(party.avatarPhotoUrl ?? null)
          ? 'photo'
          : 'icon',
      icon:
        party.avatarIcon && VALID_ICON_IDS.includes(party.avatarIcon)
          ? party.avatarIcon
          : 'crown',
      photoDataUrl: safePhotoUrl(party.avatarPhotoUrl ?? null) || null,
    },
    theme: {
      id: VALID_THEME_IDS.includes(party.themeId) ? party.themeId : 'dark',
      customAccent:
        party.customAccent && isValidHexColor(party.customAccent)
          ? party.customAccent
          : null,
      backgroundImage: safePhotoUrl(party.bgImage ?? null) || null,
      backgroundOverlay: clamp(party.bgOverlay ?? 72, 30, 95),
    },
    enabledStats: {
      mana: party.showMana !== false,
      hunger: party.showHunger !== false,
      thirst: party.showThirst !== false,
    },
    condition: VALID_CONDITIONS.includes(party.condition)
      ? party.condition
      : 'alive',
    possessionLevel: clamp(party.possessionLevel, 0, 5),
    attributes,
    hp: {
      current: clamp(party.hpCurrent, 0, Math.max(1, party.hpMax)),
      max: clamp(party.hpMax, 1, 9999),
    },
    shield: clamp(party.shield ?? 0, 0, 9999),
    mana: {
      current: clamp(party.manaCurrent, 0, Math.max(1, party.manaMax)),
      max: clamp(party.manaMax, 1, 9999),
    },
    stamina: {
      current: clamp(party.staminaCurrent, 0, Math.max(1, party.staminaMax)),
      max: clamp(party.staminaMax, 1, 9999),
    },
    hunger: {
      current: clamp(party.hungerCurrent, 0, Math.max(1, party.hungerMax)),
      max: clamp(party.hungerMax, 1, 999),
    },
    thirst: {
      current: clamp(party.thirstCurrent, 0, Math.max(1, party.thirstMax)),
      max: clamp(party.thirstMax, 1, 999),
    },
    inventory: {
      items,
      maxWeight: clampWeight(party.maxWeight, 1, 9999),
    },
    spells,
    notes: party.notes ?? '',
  };
}

// ============================================================================
// Live Lobby Soundboard (GM -> All Players)
// ============================================================================

export async function updateLobbyAmbient(
  partyId: string,
  patch: Partial<{
    ambientRain: boolean;
    ambientWind: boolean;
    ambientFire: boolean;
    ambientOcean: boolean;
    ambientCrickets: boolean;
    ambientCave: boolean;
    ambientStorm: boolean;
    ambientDrone: boolean;
  }>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function triggerLobbySfx(
  partyId: string,
  sfxId: string,
  prevSeq: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      sfxId: sfxId.slice(0, 32),
      sfxSeq: Math.min(1000000, Math.max(0, Math.round(prevSeq) + 1)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// Private Player-to-Player Chats & GM NPC Roleplay Profiles
// ============================================================================

function generateChatId(prefix: string): string {
  const rnd =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return sanitizeRemoteId(`${prefix}-${Date.now().toString(36)}-${rnd}`);
}

export async function createPartyChat(
  partyId: string,
  ownerId: string,
  params: {
    kind: ChatKind;
    participantAId: string;
    participantAName: string;
    participantBId: string;
    participantBName: string;
    npcName?: string;
    npcIcon?: RpgIconId;
    npcPhotoUrl?: string | null;
    isLocked?: boolean;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) {
    throw new Error('Entre na sua conta para iniciar uma conversa.');
  }
  const chatId = generateChatId(params.kind === 'npc' ? 'npc' : 'dm');
  const path = `parties/${partyId}/chats/${chatId}`;
  const cleanA = sanitizeRemoteId(params.participantAId);
  const cleanB = sanitizeRemoteId(params.participantBId);
  const cleanOwner = sanitizeRemoteId(ownerId);
  const isOwner = user.uid === cleanOwner;

  try {
    await setDoc(doc(db, 'parties', partyId, 'chats', chatId), {
      id: chatId,
      partyId,
      ownerId: cleanOwner,
      kind: params.kind,
      participantIds: [cleanA, cleanB],
      participantAId: cleanA,
      participantAName: (params.participantAName.trim() || 'Jogador').slice(0, 80),
      participantBId: cleanB,
      participantBName: (params.participantBName.trim() || 'Jogador').slice(0, 80),
      npcName: params.kind === 'npc' ? (params.npcName?.trim() || 'Desconhecido').slice(0, 60) : '',
      npcIcon: params.kind === 'npc' ? (params.npcIcon || 'ghost') : '',
      npcPhotoUrl: params.kind === 'npc' ? safePhotoUrl(params.npcPhotoUrl ?? null) : '',
      isLocked: isOwner ? Boolean(params.isLocked) : false,
      lastMessageText: '',
      lastMessageSenderName: '',
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePartyChatSettings(
  partyId: string,
  chatId: string,
  patch: Partial<{
    isLocked: boolean;
    npcName: string;
    npcIcon: RpgIconId;
    npcPhotoUrl: string | null;
  }>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeChatId = sanitizeRemoteId(chatId);
  const path = `parties/${partyId}/chats/${safeChatId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.isLocked === 'boolean') payload.isLocked = patch.isLocked;
  if (typeof patch.npcName === 'string') {
    payload.npcName = (patch.npcName.trim() || 'Desconhecido').slice(0, 60);
  }
  if (typeof patch.npcIcon === 'string') payload.npcIcon = patch.npcIcon.slice(0, 32);
  if (patch.npcPhotoUrl !== undefined) {
    payload.npcPhotoUrl = safePhotoUrl(patch.npcPhotoUrl);
  }
  try {
    await updateDoc(doc(db, 'parties', partyId, 'chats', safeChatId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePartyChat(
  partyId: string,
  chatId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeChatId = sanitizeRemoteId(chatId);
  const path = `parties/${partyId}/chats/${safeChatId}`;
  try {
    // Delete recent messages inside chat first (best effort for owner)
    const msgSnap = await getDocs(
      query(collection(db, 'parties', partyId, 'chats', safeChatId, 'messages'), limit(100)),
    ).catch(() => null);
    if (msgSnap && msgSnap.docs.length > 0 && msgSnap.docs.length <= 400) {
      const batch = writeBatch(db);
      msgSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, 'parties', partyId, 'chats', safeChatId));
      await batch.commit();
      return;
    }
    await deleteDoc(doc(db, 'parties', partyId, 'chats', safeChatId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function sendChatMessage(
  partyId: string,
  chat: PartyChatDoc,
  text: string,
  senderDisplayName: string,
  sendAsNpc: boolean,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const cleanText = text.trim().slice(0, 1000);
  if (!cleanText) return;

  const safeChatId = sanitizeRemoteId(chat.id);
  const msgId = generateChatId('msg');
  const path = `parties/${partyId}/chats/${safeChatId}/messages/${msgId}`;
  const isOwner = user.uid === chat.ownerId;
  const useNpc = isOwner && sendAsNpc && chat.kind === 'npc';

  const senderName = (
    useNpc
      ? chat.npcName || 'Desconhecido'
      : senderDisplayName.trim() || user.displayName || 'Jogador'
  ).slice(0, 80);

  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'parties', partyId, 'chats', safeChatId, 'messages', msgId),
      {
        id: msgId,
        chatId: safeChatId,
        senderUid: user.uid,
        senderName,
        senderIcon: useNpc ? chat.npcIcon || 'ghost' : '',
        senderPhotoUrl: useNpc ? safePhotoUrl(chat.npcPhotoUrl) : '',
        isNpc: useNpc,
        text: cleanText,
        createdAt: serverTimestamp(),
      },
    );
    batch.update(doc(db, 'parties', partyId, 'chats', safeChatId), {
      lastMessageText: cleanText.slice(0, 160),
      lastMessageSenderName: senderName,
      lastMessageSenderId: user.uid,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToPartyChats(
  partyId: string,
  userId: string,
  isOwner: boolean,
  onChats: (chats: PartyChatDoc[]) => void,
  onError: (err: unknown) => void,
) {
  const chatsPath = `parties/${partyId}/chats`;
  const q = isOwner
    ? query(
        collection(db, 'parties', partyId, 'chats'),
        where('ownerId', '==', userId),
        limit(50),
      )
    : query(
        collection(db, 'parties', partyId, 'chats'),
        where('participantIds', 'array-contains', userId),
        limit(50),
      );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PartyChatDoc)
        .sort((a, b) => {
          const at = a.lastMessageAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bt = b.lastMessageAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onChats(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, chatsPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeToChatMessages(
  partyId: string,
  chatId: string,
  onMessages: (messages: ChatMessageDoc[]) => void,
  onError: (err: unknown) => void,
) {
  const safeChatId = sanitizeRemoteId(chatId);
  const path = `parties/${partyId}/chats/${safeChatId}/messages`;
  return onSnapshot(
    query(collection(db, 'parties', partyId, 'chats', safeChatId, 'messages'), limit(150)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ChatMessageDoc)
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return at - bt;
        });
      onMessages(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

// ============================================================================
// Live Music & Screen Visual Effects (GM -> All Players)
// ============================================================================

export async function updateLobbyMusic(
  partyId: string,
  track: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      ambientMusic: track.slice(0, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateLobbyScreenEffect(
  partyId: string,
  effect: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const path = `parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'parties', partyId), {
      screenEffect: effect.slice(0, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// Saved Parties Discovery & Close / Reopen Lobby Session
// ============================================================================

export async function findMyOwnedParties(
  ownerUid: string,
  universe?: RpgUniverse,
): Promise<LivePartyDoc[]> {
  if (!ownerUid) return [];
  const matchesUniverse = (p: LivePartyDoc) => {
    if (!universe) return true;
    if (universe === 'yellowjackets') return p.universe === 'yellowjackets';
    if (universe === 'scream') return p.universe === 'scream';
    return p.universe !== 'scream' && p.universe !== 'yellowjackets';
  };
  try {
    const snap = await getDocs(
      query(collection(db, 'parties'), where('ownerId', '==', ownerUid), limit(10)),
    );
    const owned = snap.docs
      .map((d) => d.data() as LivePartyDoc)
      .filter(matchesUniverse);
    if (owned.length > 0) {
      return owned.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
    }
    if (auth.currentUser && isGlobalAdminUser(auth.currentUser)) {
      const adminSnap = await getDocs(query(collection(db, 'parties'), limit(16)));
      return adminSnap.docs
        .map((d) => d.data() as LivePartyDoc)
        .filter(matchesUniverse)
        .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
    }
    return [];
  } catch {
    return [];
  }
}

export async function closeLobbySession(
  partyId: string,
  prevClosedSeq: number,
  partyName: string,
): Promise<'closed' | 'not_found'> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Entre com a conta administradora para encerrar a sessão.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Nenhuma mesa ativa encontrada para encerrar.');
  }
  const path = `parties/${partyId}`;
  const partyRef = doc(db, 'parties', partyId);
  try {
    const res = await runWithAdminTokenRetry(path, async () => {
      const snap = await getDoc(partyRef);
      if (!snap.exists()) {
        return 'not_found' as const;
      }
      const existingData = snap.data() as Partial<LivePartyDoc>;
      const existingClosedSeq =
        typeof existingData.lobbyClosedSeq === 'number' &&
        Number.isFinite(existingData.lobbyClosedSeq)
          ? Math.round(existingData.lobbyClosedSeq)
          : 0;
      const baseSeq = Math.max(Math.round(prevClosedSeq || 0), existingClosedSeq);
      const safeTimerSeq =
        typeof existingData.timerSeq === 'number' &&
        Number.isFinite(existingData.timerSeq)
          ? clamp(Math.round(existingData.timerSeq), 0, 1000000)
          : 0;

      await updateDoc(partyRef, {
        lobbyOpen: false,
        lobbyClosedSeq: clamp(baseSeq + 1, 1, 1000000),
        diceActivePlayerId: '',
        diceActivePlayerName: '',
        diceStatus: 'idle',
        timerRunning: false,
        timerDurationSec: 0,
        timerEndsAtMs: 0,
        timerSeq: safeTimerSeq,
        updatedAt: serverTimestamp(),
      });
      return 'closed' as const;
    });
    if (res === 'not_found') return 'not_found';
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível encerrar a sessão. Tente novamente.',
      );
    }
  }

  try {
    await createPartyNotification(partyId, {
      title: 'Sessão encerrada',
      message: `O lobby "${(partyName || 'Mesa de RPG').slice(0, 50)}" foi encerrado pelo Mestre, mantendo personagens, fichas e histórico salvos.`,
      kind: 'session',
      eventDate: '',
    });
  } catch {
    // Notification is best-effort and must not fail session closure
  }
  return 'closed';
}

export async function reopenLobbySession(
  partyId: string,
  partyName: string,
): Promise<'reopened' | 'not_found'> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Entre com a conta administradora para reabrir a sessão.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Nenhuma mesa ativa encontrada para reabrir.');
  }
  const path = `parties/${partyId}`;
  const partyRef = doc(db, 'parties', partyId);
  try {
    const res = await runWithAdminTokenRetry(path, async () => {
      const snap = await getDoc(partyRef);
      if (!snap.exists()) {
        return 'not_found' as const;
      }
      const existingData = snap.data() as Partial<LivePartyDoc>;
      const safeTimerDuration =
        typeof existingData.timerDurationSec === 'number' &&
        Number.isFinite(existingData.timerDurationSec)
          ? clamp(Math.round(existingData.timerDurationSec), 0, 3600)
          : 0;
      const safeTimerEndsAtMs =
        typeof existingData.timerEndsAtMs === 'number' &&
        Number.isFinite(existingData.timerEndsAtMs)
          ? Math.max(0, Math.round(existingData.timerEndsAtMs))
          : 0;
      const safeTimerSeq =
        typeof existingData.timerSeq === 'number' &&
        Number.isFinite(existingData.timerSeq)
          ? clamp(Math.round(existingData.timerSeq), 0, 1000000)
          : 0;

      await updateDoc(partyRef, {
        lobbyOpen: true,
        timerRunning: Boolean(existingData.timerRunning),
        timerDurationSec: safeTimerDuration,
        timerEndsAtMs: safeTimerEndsAtMs,
        timerSeq: safeTimerSeq,
        updatedAt: serverTimestamp(),
      });
      return 'reopened' as const;
    });
    if (res === 'not_found') return 'not_found';
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível reabrir a sessão. Tente novamente.',
      );
    }
  }

  try {
    await createPartyNotification(partyId, {
      title: 'Sessão aberta!',
      message: `O lobby "${(partyName || 'Mesa de RPG').slice(0, 50)}" foi reaberto pelo Mestre. Você já pode entrar novamente!`,
      kind: 'session',
      eventDate: 'Agora',
    });
  } catch {
    // Notification is best-effort and must not fail session reopen
  }
  return 'reopened';
}

// ============================================================================
// Notifications & Events Bell
// ============================================================================

export function safeNotificationImageUrl(url?: string | null): string {
  if (!url) return '';
  if (
    url.startsWith('/src/assets/images/') &&
    url.length <= 200 &&
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(url)
  ) {
    return url;
  }
  if (
    url.length <= 220000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)
  ) {
    return url;
  }
  return '';
}

export async function createPartyNotification(
  partyId: string,
  payload: {
    title: string;
    message: string;
    kind: NotificationKind;
    eventDate: string;
    imageUrl?: string;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) {
    throw new Error('Entre na sua conta para criar notificações.');
  }
  const notifId = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `parties/${partyId}/notifications/${notifId}`;
  try {
    await setDoc(doc(db, 'parties', partyId, 'notifications', notifId), {
      id: notifId,
      partyId,
      ownerId: user.uid,
      authorName: (user.displayName || 'Mestre').slice(0, 80),
      kind: payload.kind,
      title: payload.title.trim().slice(0, 80),
      message: payload.message.trim().slice(0, 400),
      eventDate: payload.eventDate.trim().slice(0, 60),
      imageUrl: safeNotificationImageUrl(payload.imageUrl),
      createdAt: serverTimestamp(),
    });
    return notifId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePartyNotification(
  partyId: string,
  notifId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeId = sanitizeRemoteId(notifId);
  const path = `parties/${partyId}/notifications/${safeId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'notifications', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToPartyNotifications(
  partyId: string,
  onList: (items: PartyNotificationDoc[]) => void,
  onError: (err: unknown) => void,
) {
  const path = `parties/${partyId}/notifications`;
  return onSnapshot(
    query(collection(db, 'parties', partyId, 'notifications'), limit(40)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PartyNotificationDoc)
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onList(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function createGlobalNotification(payload: {
  title: string;
  message: string;
  kind: NotificationKind;
  eventDate: string;
  imageUrl?: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode enviar notificações globais.');
  }
  const notifId = `gntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `appNotifications/${notifId}`;
  try {
    await setDoc(doc(db, 'appNotifications', notifId), {
      id: notifId,
      authorUid: user.uid,
      authorName: (user.displayName || 'Mestre').slice(0, 80),
      kind: payload.kind,
      title: payload.title.trim().slice(0, 80),
      message: payload.message.trim().slice(0, 400),
      eventDate: payload.eventDate.trim().slice(0, 60),
      imageUrl: safeNotificationImageUrl(payload.imageUrl),
      createdAt: serverTimestamp(),
    });
    return notifId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGlobalNotification(notifId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return;
  const safeId = sanitizeRemoteId(notifId);
  const path = `appNotifications/${safeId}`;
  try {
    await deleteDoc(doc(db, 'appNotifications', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToGlobalNotifications(
  onList: (items: GlobalNotificationDoc[]) => void,
  onError: (err: unknown) => void,
) {
  const path = 'appNotifications';
  return onSnapshot(
    query(collection(db, 'appNotifications'), limit(40)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as GlobalNotificationDoc)
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onList(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

// ============================================================================
// Friends System & Live Online Presence
// ============================================================================

export function getFriendCodeForUid(uid: string): string {
  // Deterministic 8-char uppercase alphanumeric code from UID
  let hash = 2166136261;
  for (let i = 0; i < uid.length; i += 1) {
    hash ^= uid.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const partA = Math.abs(hash).toString(36).toUpperCase().padStart(4, '0').slice(0, 4);
  const partB = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4).padEnd(4, 'X');
  return `${partA}${partB}`.slice(0, 8);
}

export function safeProfilePhotoUrl(url?: string | null): string {
  return safeNotificationImageUrl(url);
}

export function safeHomeBgImageUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    (trimmed.startsWith('/src/assets/images/') &&
      trimmed.length <= 200 &&
      /^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(trimmed)) ||
    (trimmed.startsWith('/assets/aistudio/') &&
      trimmed.length <= 200 &&
      /^\/assets\/aistudio\/[a-zA-Z0-9_\-.]+$/.test(trimmed))
  ) {
    return trimmed;
  }
  if (
    trimmed.length <= 1000 &&
    /^https:\/\/[^\s]+$/.test(trimmed)
  ) {
    return trimmed;
  }
  if (
    trimmed.length <= 380000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

const VALID_VOORHEES_PLATFORMS: VoorheesSocialPlatform[] = [
  'instagram',
  'youtube',
  'twitch',
  'tiktok',
  'discord',
  'x',
  'website',
];

export function safeVoorheesSocialUrl(raw?: string | null): string {
  if (typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^http:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed.slice(7)}`;
  } else if (!/^https:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  if (trimmed.length < 8 || trimmed.length > 300 || !/^https:\/\/[^\s]+$/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

function sanitizeVoorheesSocials(raw: unknown): VoorheesSocialLink[] {
  if (!Array.isArray(raw)) return [];
  const out: VoorheesSocialLink[] = [];
  for (let i = 0; i < raw.length && out.length < 8; i += 1) {
    const item = raw[i] as Partial<VoorheesSocialLink> | null;
    if (!item || typeof item !== 'object') continue;
    const rawId = typeof item.id === 'string' ? item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
    const id = (rawId || `soc_${i + 1}`).slice(0, 32);
    const platform: VoorheesSocialPlatform =
      item.platform && VALID_VOORHEES_PLATFORMS.includes(item.platform)
        ? item.platform
        : 'website';
    const label = (typeof item.label === 'string' ? item.label.trim() : '').slice(0, 40);
    const url = safeVoorheesSocialUrl(item.url);
    if (!label || !url) continue;
    out.push({ id, platform, label, url });
  }
  return out;
}

export function subscribeToHomeConfig(
  onConfig: (config: HomeConfigDoc) => void,
  onError?: (err: unknown) => void,
) {
  const path = 'appConfig/home';
  return onSnapshot(
    doc(db, 'appConfig', 'home'),
    (snap) => {
      if (!snap.exists()) {
        onConfig(DEFAULT_HOME_CONFIG);
        return;
      }
      const data = snap.data() as Partial<HomeConfigDoc>;
      const validModes: HomeBgMode[] = ['default', 'preset', 'upload', 'url'];
      const validPreLobbyModes: PreLobbyBgMode[] = [...validModes, 'slideshow'];
      const bgMode: HomeBgMode =
        data.bgMode && validModes.includes(data.bgMode) ? data.bgMode : 'default';
      const preLobbyBgMode: PreLobbyBgMode =
        data.preLobbyBgMode && validPreLobbyModes.includes(data.preLobbyBgMode)
          ? data.preLobbyBgMode
          : 'default';
      const preLobbyEffect: AmbientEffectId =
        data.preLobbyEffect && VALID_AMBIENT_EFFECT_IDS.includes(data.preLobbyEffect)
          ? data.preLobbyEffect
          : 'none';
      const screamBgMode: HomeBgMode =
        data.screamBgMode && validModes.includes(data.screamBgMode)
          ? data.screamBgMode
          : 'default';
      const yellowjacketsBgMode: HomeBgMode =
        data.yellowjacketsBgMode && validModes.includes(data.yellowjacketsBgMode)
          ? data.yellowjacketsBgMode
          : 'default';
      onConfig({
        bgMode,
        presetId: typeof data.presetId === 'string' ? data.presetId.slice(0, 64) : '',
        bgImage: safeHomeBgImageUrl(data.bgImage),
        bgOverlay: clamp(data.bgOverlay ?? 42, 20, 90),
        preLobbyBgMode,
        preLobbyPresetId:
          typeof data.preLobbyPresetId === 'string'
            ? data.preLobbyPresetId.slice(0, 64)
            : '',
        preLobbyBgImage: safeHomeBgImageUrl(data.preLobbyBgImage),
        preLobbyBgOverlay: clamp(data.preLobbyBgOverlay ?? 48, 20, 90),
        preLobbyEffect,
        preLobbySlideDurationSec: clamp(
          Math.round(data.preLobbySlideDurationSec ?? 15),
          5,
          60,
        ),
        preLobbySlideCount: clamp(
          Math.round(data.preLobbySlideCount ?? 0),
          0,
          10,
        ),
        activePartyId:
          typeof data.activePartyId === 'string' && isValidPartyCode(data.activePartyId)
            ? data.activePartyId
            : '',
        activePartyName:
          typeof data.activePartyName === 'string' ? data.activePartyName.slice(0, 60) : '',
        activeLobbyOpen:
          typeof data.activeLobbyOpen === 'boolean' ? data.activeLobbyOpen : true,
        screamBgMode,
        screamPresetId:
          typeof data.screamPresetId === 'string' ? data.screamPresetId.slice(0, 64) : '',
        screamBgImage: safeHomeBgImageUrl(data.screamBgImage),
        screamBgOverlay: clamp(data.screamBgOverlay ?? 50, 20, 90),
        screamActivePartyId:
          typeof data.screamActivePartyId === 'string' && isValidPartyCode(data.screamActivePartyId)
            ? data.screamActivePartyId
            : '',
        screamActivePartyName:
          typeof data.screamActivePartyName === 'string'
            ? data.screamActivePartyName.slice(0, 60)
            : '',
        screamActiveLobbyOpen:
          typeof data.screamActiveLobbyOpen === 'boolean' ? data.screamActiveLobbyOpen : true,
        activeCidadeRoomId:
          typeof data.activeCidadeRoomId === 'string' && isValidPartyCode(data.activeCidadeRoomId)
            ? data.activeCidadeRoomId
            : '',
        activeCidadeOpen:
          typeof data.activeCidadeOpen === 'boolean' ? data.activeCidadeOpen : false,
        voorheesBio:
          typeof data.voorheesBio === 'string' ? data.voorheesBio.slice(0, 500) : '',
        voorheesSocials: sanitizeVoorheesSocials(data.voorheesSocials),
        worldEscolaCoverImage: safeNotificationImageUrl(data.worldEscolaCoverImage),
        worldScreamCoverImage: safeNotificationImageUrl(data.worldScreamCoverImage),
        worldWitchCoverImage: safeNotificationImageUrl(data.worldWitchCoverImage),
        worldCidadeCoverImage: safeNotificationImageUrl(data.worldCidadeCoverImage),
        worldYellowjacketsCoverImage: safeNotificationImageUrl(data.worldYellowjacketsCoverImage),
        yellowjacketsUnlocked:
          typeof data.yellowjacketsUnlocked === 'boolean' ? data.yellowjacketsUnlocked : false,
        yellowjacketsBgMode,
        yellowjacketsPresetId:
          typeof data.yellowjacketsPresetId === 'string'
            ? data.yellowjacketsPresetId.slice(0, 64)
            : '',
        yellowjacketsBgImage: safeHomeBgImageUrl(data.yellowjacketsBgImage),
        yellowjacketsBgOverlay: clamp(data.yellowjacketsBgOverlay ?? 50, 20, 90),
        yellowjacketsActivePartyId:
          typeof data.yellowjacketsActivePartyId === 'string' &&
          isValidPartyCode(data.yellowjacketsActivePartyId)
            ? data.yellowjacketsActivePartyId
            : '',
        yellowjacketsActivePartyName:
          typeof data.yellowjacketsActivePartyName === 'string'
            ? data.yellowjacketsActivePartyName.slice(0, 60)
            : '',
        yellowjacketsActiveLobbyOpen:
          typeof data.yellowjacketsActiveLobbyOpen === 'boolean'
            ? data.yellowjacketsActiveLobbyOpen
            : true,
        updatedByName:
          typeof data.updatedByName === 'string' && data.updatedByName.trim()
            ? data.updatedByName.slice(0, 80)
            : 'Admin',
        updatedAt: data.updatedAt,
      });
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

const VALID_WALLPAPER_SLOTS: HomeWallpaperSlotId[] = [
  'home',
  'prelobby',
  'scream',
  'yellowjackets',
  'cover_escola',
  'cover_scream',
  'cover_witch',
  'cover_cidade',
  'cover_yellowjackets',
];

export function subscribeToHomeWallpapers(
  onWallpapers: (wallpapers: HomeWallpaperMap) => void,
  onError?: (err: unknown) => void,
) {
  const path = 'appConfig/home/wallpapers';
  return onSnapshot(
    query(collection(db, 'appConfig', 'home', 'wallpapers'), limit(20)),
    (snap) => {
      const next: HomeWallpaperMap = {};
      for (const docSnap of snap.docs) {
        const slot = docSnap.id as HomeWallpaperSlotId;
        if (!VALID_WALLPAPER_SLOTS.includes(slot)) continue;
        const raw = docSnap.data() as { imageUrl?: string };
        const safeUrl = safeHomeBgImageUrl(raw.imageUrl);
        if (safeUrl) {
          next[slot] = safeUrl;
        }
      }
      onWallpapers(next);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export function mergeHomeConfigWithWallpapers(
  config: HomeConfigDoc,
  wallpapers: HomeWallpaperMap,
): HomeConfigDoc {
  return {
    ...config,
    bgImage:
      config.bgMode === 'upload'
        ? wallpapers.home || config.bgImage
        : config.bgImage || wallpapers.home || '',
    preLobbyBgImage:
      config.preLobbyBgMode === 'upload' || config.preLobbyBgMode === 'slideshow'
        ? wallpapers.prelobby || config.preLobbyBgImage || ''
        : config.preLobbyBgImage || wallpapers.prelobby || '',
    screamBgImage:
      config.screamBgMode === 'upload'
        ? wallpapers.scream || config.screamBgImage || ''
        : config.screamBgImage || wallpapers.scream || '',
    yellowjacketsBgImage:
      config.yellowjacketsBgMode === 'upload'
        ? wallpapers.yellowjackets || config.yellowjacketsBgImage || ''
        : config.yellowjacketsBgImage || wallpapers.yellowjackets || '',
    worldEscolaCoverImage: wallpapers.cover_escola || config.worldEscolaCoverImage || '',
    worldScreamCoverImage: wallpapers.cover_scream || config.worldScreamCoverImage || '',
    worldWitchCoverImage: wallpapers.cover_witch || config.worldWitchCoverImage || '',
    worldCidadeCoverImage: wallpapers.cover_cidade || config.worldCidadeCoverImage || '',
    worldYellowjacketsCoverImage:
      wallpapers.cover_yellowjackets || config.worldYellowjacketsCoverImage || '',
  };
}

export async function updateHomeConfig(payload: {
  bgMode?: HomeBgMode;
  presetId?: string;
  bgImage?: string;
  bgOverlay?: number;
  preLobbyBgMode?: PreLobbyBgMode;
  preLobbyPresetId?: string;
  preLobbyBgImage?: string;
  preLobbyBgOverlay?: number;
  preLobbyEffect?: AmbientEffectId;
  preLobbySlideDurationSec?: number;
  preLobbySlideCount?: number;
  activePartyId?: string;
  activePartyName?: string;
  activeLobbyOpen?: boolean;
  screamBgMode?: HomeBgMode;
  screamPresetId?: string;
  screamBgImage?: string;
  screamBgOverlay?: number;
  screamActivePartyId?: string;
  screamActivePartyName?: string;
  screamActiveLobbyOpen?: boolean;
  activeCidadeRoomId?: string;
  activeCidadeOpen?: boolean;
  voorheesBio?: string;
  voorheesSocials?: VoorheesSocialLink[];
  worldEscolaCoverImage?: string;
  worldScreamCoverImage?: string;
  worldWitchCoverImage?: string;
  worldCidadeCoverImage?: string;
  worldYellowjacketsCoverImage?: string;
  yellowjacketsUnlocked?: boolean;
  yellowjacketsBgMode?: HomeBgMode;
  yellowjacketsPresetId?: string;
  yellowjacketsBgImage?: string;
  yellowjacketsBgOverlay?: number;
  yellowjacketsActivePartyId?: string;
  yellowjacketsActivePartyName?: string;
  yellowjacketsActiveLobbyOpen?: boolean;
  updatedByName?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error(
      user?.email?.toLowerCase() === 'paulosergiofaccio@gmail.com' && !user.emailVerified
        ? 'Sua conta precisa estar com e-mail verificado (login Google) para alterar configurações globais.'
        : 'Apenas a conta administradora pode editar os fundos globais.',
    );
  }
  const path = 'appConfig/home';
  let lastFailedPath = path;
  const validModes: HomeBgMode[] = ['default', 'preset', 'upload', 'url'];
  const validPreLobbyModes: PreLobbyBgMode[] = [...validModes, 'slideshow'];
  try {
    let prev: Partial<HomeConfigDoc> | null = null;
    const needsPrev =
      payload.bgMode === undefined ||
      payload.preLobbyBgMode === undefined ||
      payload.preLobbyEffect === undefined ||
      payload.preLobbySlideDurationSec === undefined ||
      payload.preLobbySlideCount === undefined ||
      payload.activePartyId === undefined ||
      payload.screamBgMode === undefined ||
      payload.screamActivePartyId === undefined ||
      payload.activeCidadeRoomId === undefined ||
      payload.voorheesBio === undefined ||
      payload.voorheesSocials === undefined ||
      payload.worldEscolaCoverImage === undefined ||
      payload.worldScreamCoverImage === undefined ||
      payload.worldWitchCoverImage === undefined ||
      payload.worldCidadeCoverImage === undefined ||
      payload.worldYellowjacketsCoverImage === undefined ||
      payload.yellowjacketsUnlocked === undefined ||
      payload.yellowjacketsBgMode === undefined ||
      payload.yellowjacketsActivePartyId === undefined;
    if (needsPrev) {
      const snap = await getDoc(doc(db, 'appConfig', 'home'));
      if (snap.exists()) {
        prev = snap.data() as Partial<HomeConfigDoc>;
      }
    }

    const safeInt = (val: unknown, fallback: number, min: number, max: number): number => {
      const n = Number(val);
      return Number.isFinite(n) ? clamp(Math.round(n), min, max) : fallback;
    };

    const nextBgMode: HomeBgMode =
      payload.bgMode !== undefined
        ? validModes.includes(payload.bgMode)
          ? payload.bgMode
          : 'default'
        : prev?.bgMode && validModes.includes(prev.bgMode)
          ? prev.bgMode
          : 'default';
    const nextPresetId =
      payload.presetId !== undefined
        ? String(payload.presetId).trim().slice(0, 64)
        : typeof prev?.presetId === 'string'
          ? prev.presetId.slice(0, 64)
          : '';
    const nextBgImage =
      payload.bgImage !== undefined
        ? safeHomeBgImageUrl(payload.bgImage)
        : safeHomeBgImageUrl(prev?.bgImage);
    const nextBgOverlay = safeInt(
      payload.bgOverlay !== undefined ? payload.bgOverlay : prev?.bgOverlay,
      42,
      20,
      90,
    );

    const nextPreLobbyBgMode: PreLobbyBgMode =
      payload.preLobbyBgMode !== undefined
        ? validPreLobbyModes.includes(payload.preLobbyBgMode)
          ? payload.preLobbyBgMode
          : 'default'
        : prev?.preLobbyBgMode && validPreLobbyModes.includes(prev.preLobbyBgMode)
          ? prev.preLobbyBgMode
          : 'default';
    const nextPreLobbyPresetId =
      payload.preLobbyPresetId !== undefined
        ? String(payload.preLobbyPresetId).trim().slice(0, 64)
        : typeof prev?.preLobbyPresetId === 'string'
          ? prev.preLobbyPresetId.slice(0, 64)
          : '';
    const nextPreLobbyBgImage =
      payload.preLobbyBgImage !== undefined
        ? safeHomeBgImageUrl(payload.preLobbyBgImage)
        : safeHomeBgImageUrl(prev?.preLobbyBgImage);
    const nextPreLobbyBgOverlay = safeInt(
      payload.preLobbyBgOverlay !== undefined
        ? payload.preLobbyBgOverlay
        : prev?.preLobbyBgOverlay,
      48,
      20,
      90,
    );
    const nextPreLobbyEffect: AmbientEffectId =
      payload.preLobbyEffect !== undefined
        ? VALID_AMBIENT_EFFECT_IDS.includes(payload.preLobbyEffect)
          ? payload.preLobbyEffect
          : 'none'
        : prev?.preLobbyEffect && VALID_AMBIENT_EFFECT_IDS.includes(prev.preLobbyEffect)
          ? prev.preLobbyEffect
          : 'none';
    const nextPreLobbySlideDurationSec = safeInt(
      payload.preLobbySlideDurationSec !== undefined
        ? payload.preLobbySlideDurationSec
        : prev?.preLobbySlideDurationSec,
      15,
      5,
      60,
    );
    const nextPreLobbySlideCount = safeInt(
      payload.preLobbySlideCount !== undefined
        ? payload.preLobbySlideCount
        : prev?.preLobbySlideCount,
      0,
      0,
      10,
    );

    const nextScreamBgMode: HomeBgMode =
      payload.screamBgMode !== undefined
        ? validModes.includes(payload.screamBgMode)
          ? payload.screamBgMode
          : 'default'
        : prev?.screamBgMode && validModes.includes(prev.screamBgMode)
          ? prev.screamBgMode
          : 'default';
    const nextScreamPresetId =
      payload.screamPresetId !== undefined
        ? String(payload.screamPresetId).trim().slice(0, 64)
        : typeof prev?.screamPresetId === 'string'
          ? prev.screamPresetId.slice(0, 64)
          : '';
    const nextScreamBgImage =
      payload.screamBgImage !== undefined
        ? safeHomeBgImageUrl(payload.screamBgImage)
        : safeHomeBgImageUrl(prev?.screamBgImage);
    const nextScreamBgOverlay = safeInt(
      payload.screamBgOverlay !== undefined ? payload.screamBgOverlay : prev?.screamBgOverlay,
      50,
      20,
      90,
    );

    const existingPartyId =
      typeof prev?.activePartyId === 'string' && isValidPartyCode(prev.activePartyId)
        ? prev.activePartyId
        : '';
    const existingPartyName =
      typeof prev?.activePartyName === 'string' ? prev.activePartyName.slice(0, 60) : '';
    const existingLobbyOpen =
      typeof prev?.activeLobbyOpen === 'boolean' ? prev.activeLobbyOpen : true;
    const existingScreamPartyId =
      typeof prev?.screamActivePartyId === 'string' && isValidPartyCode(prev.screamActivePartyId)
        ? prev.screamActivePartyId
        : '';
    const existingScreamPartyName =
      typeof prev?.screamActivePartyName === 'string'
        ? prev.screamActivePartyName.slice(0, 60)
        : '';
    const existingScreamLobbyOpen =
      typeof prev?.screamActiveLobbyOpen === 'boolean' ? prev.screamActiveLobbyOpen : true;
    const existingCidadeRoomId =
      typeof prev?.activeCidadeRoomId === 'string' && isValidPartyCode(prev.activeCidadeRoomId)
        ? prev.activeCidadeRoomId
        : '';
    const existingCidadeOpen =
      typeof prev?.activeCidadeOpen === 'boolean' ? prev.activeCidadeOpen : false;
    const existingVoorheesBio =
      typeof prev?.voorheesBio === 'string' ? prev.voorheesBio.slice(0, 500) : '';
    const existingVoorheesSocials = sanitizeVoorheesSocials(prev?.voorheesSocials);

    const nextPartyId =
      payload.activePartyId !== undefined
        ? isValidPartyCode(payload.activePartyId)
          ? payload.activePartyId
          : ''
        : existingPartyId;
    const nextPartyName =
      payload.activePartyName !== undefined
        ? payload.activePartyName.trim().slice(0, 60)
        : existingPartyName;
    const nextLobbyOpen = Boolean(
      payload.activeLobbyOpen !== undefined ? payload.activeLobbyOpen : existingLobbyOpen,
    );
    const nextScreamPartyId =
      payload.screamActivePartyId !== undefined
        ? isValidPartyCode(payload.screamActivePartyId)
          ? payload.screamActivePartyId
          : ''
        : existingScreamPartyId;
    const nextScreamPartyName =
      payload.screamActivePartyName !== undefined
        ? payload.screamActivePartyName.trim().slice(0, 60)
        : existingScreamPartyName;
    const nextScreamLobbyOpen = Boolean(
      payload.screamActiveLobbyOpen !== undefined
        ? payload.screamActiveLobbyOpen
        : existingScreamLobbyOpen,
    );
    const nextCidadeRoomId =
      payload.activeCidadeRoomId !== undefined
        ? isValidPartyCode(payload.activeCidadeRoomId)
          ? payload.activeCidadeRoomId
          : ''
        : existingCidadeRoomId;
    const nextCidadeOpen = Boolean(
      payload.activeCidadeOpen !== undefined ? payload.activeCidadeOpen : existingCidadeOpen,
    );
    const nextVoorheesBio =
      payload.voorheesBio !== undefined
        ? payload.voorheesBio.trim().slice(0, 500)
        : existingVoorheesBio;
    const nextVoorheesSocials =
      payload.voorheesSocials !== undefined
        ? sanitizeVoorheesSocials(payload.voorheesSocials)
        : existingVoorheesSocials;
    const nextWorldEscolaCoverImage =
      payload.worldEscolaCoverImage !== undefined
        ? safeHomeBgImageUrl(payload.worldEscolaCoverImage)
        : safeHomeBgImageUrl(prev?.worldEscolaCoverImage);
    const nextWorldScreamCoverImage =
      payload.worldScreamCoverImage !== undefined
        ? safeHomeBgImageUrl(payload.worldScreamCoverImage)
        : safeHomeBgImageUrl(prev?.worldScreamCoverImage);
    const nextWorldWitchCoverImage =
      payload.worldWitchCoverImage !== undefined
        ? safeHomeBgImageUrl(payload.worldWitchCoverImage)
        : safeHomeBgImageUrl(prev?.worldWitchCoverImage);
    const nextWorldCidadeCoverImage =
      payload.worldCidadeCoverImage !== undefined
        ? safeHomeBgImageUrl(payload.worldCidadeCoverImage)
        : safeHomeBgImageUrl(prev?.worldCidadeCoverImage);
    const nextWorldYellowjacketsCoverImage =
      payload.worldYellowjacketsCoverImage !== undefined
        ? safeHomeBgImageUrl(payload.worldYellowjacketsCoverImage)
        : safeHomeBgImageUrl(prev?.worldYellowjacketsCoverImage);

    const nextYjUnlocked =
      payload.yellowjacketsUnlocked !== undefined
        ? Boolean(payload.yellowjacketsUnlocked)
        : typeof prev?.yellowjacketsUnlocked === 'boolean'
          ? prev.yellowjacketsUnlocked
          : false;
    const nextYjBgMode: HomeBgMode =
      payload.yellowjacketsBgMode !== undefined
        ? validModes.includes(payload.yellowjacketsBgMode)
          ? payload.yellowjacketsBgMode
          : 'default'
        : prev?.yellowjacketsBgMode && validModes.includes(prev.yellowjacketsBgMode)
          ? prev.yellowjacketsBgMode
          : 'default';
    const nextYjPresetId =
      payload.yellowjacketsPresetId !== undefined
        ? String(payload.yellowjacketsPresetId).trim().slice(0, 64)
        : typeof prev?.yellowjacketsPresetId === 'string'
          ? prev.yellowjacketsPresetId.slice(0, 64)
          : '';
    const nextYjBgImage =
      payload.yellowjacketsBgImage !== undefined
        ? safeHomeBgImageUrl(payload.yellowjacketsBgImage)
        : safeHomeBgImageUrl(prev?.yellowjacketsBgImage);
    const nextYjBgOverlay = safeInt(
      payload.yellowjacketsBgOverlay !== undefined
        ? payload.yellowjacketsBgOverlay
        : prev?.yellowjacketsBgOverlay,
      50,
      20,
      90,
    );
    const nextYjPartyId =
      payload.yellowjacketsActivePartyId !== undefined
        ? isValidPartyCode(payload.yellowjacketsActivePartyId)
          ? payload.yellowjacketsActivePartyId
          : ''
        : typeof prev?.yellowjacketsActivePartyId === 'string' &&
            isValidPartyCode(prev.yellowjacketsActivePartyId)
          ? prev.yellowjacketsActivePartyId
          : '';
    const nextYjPartyName =
      payload.yellowjacketsActivePartyName !== undefined
        ? payload.yellowjacketsActivePartyName.trim().slice(0, 60)
        : typeof prev?.yellowjacketsActivePartyName === 'string'
          ? prev.yellowjacketsActivePartyName.slice(0, 60)
          : '';
    const nextYjLobbyOpen = Boolean(
      payload.yellowjacketsActiveLobbyOpen !== undefined
        ? payload.yellowjacketsActiveLobbyOpen
        : typeof prev?.yellowjacketsActiveLobbyOpen === 'boolean'
          ? prev.yellowjacketsActiveLobbyOpen
          : true,
    );

    // Offload heavy data:image/... strings to dedicated appConfig/home/wallpapers/{slotId} docs
    // so appConfig/home stays lightweight (< 10 KB) and never exceeds Firestore's 1 MiB doc limit.
    // Untouched slots (explicitValue === undefined) are left untouched in Firestore.
    const resolveAndPersistSlot = async (
      slotId: HomeWallpaperSlotId,
      explicitValue: string | undefined,
      prevValue: string,
    ): Promise<string> => {
      if (explicitValue === undefined) {
        return prevValue.startsWith('data:image/') ? '' : prevValue;
      }
      const candidate = safeHomeBgImageUrl(explicitValue);
      if (explicitValue.trim().startsWith('data:image/') && !candidate) {
        throw new Error(
          'A imagem escolhida excede o tamanho máximo suportado (380 KB). Tente uma foto menor.',
        );
      }
      if (candidate.startsWith('data:image/')) {
        const wallpaperPath = `appConfig/home/wallpapers/${slotId}`;
        try {
          await runWithAdminTokenRetry(
            wallpaperPath,
            () =>
              setDoc(doc(db, 'appConfig', 'home', 'wallpapers', slotId), {
                id: slotId,
                imageUrl: candidate,
                updatedAt: serverTimestamp(),
              }),
            (p) => {
              lastFailedPath = p;
            },
          );
        } catch (wpErr) {
          lastFailedPath = wallpaperPath;
          handleFirestoreError(wpErr, OperationType.WRITE, wallpaperPath);
        }
        return '';
      }
      try {
        await deleteDoc(doc(db, 'appConfig', 'home', 'wallpapers', slotId));
      } catch {
        // Ignore missing wallpaper docs
      }
      return candidate;
    };

    const [
      persistedBgImage,
      persistedPreLobbyBgImage,
      persistedScreamBgImage,
      persistedYjBgImage,
      persistedCoverEscola,
      persistedCoverScream,
      persistedCoverWitch,
      persistedCoverCidade,
      persistedCoverYj,
    ] = await Promise.all([
      resolveAndPersistSlot('home', payload.bgImage, nextBgImage),
      resolveAndPersistSlot('prelobby', payload.preLobbyBgImage, nextPreLobbyBgImage),
      resolveAndPersistSlot('scream', payload.screamBgImage, nextScreamBgImage),
      resolveAndPersistSlot('yellowjackets', payload.yellowjacketsBgImage, nextYjBgImage),
      resolveAndPersistSlot('cover_escola', payload.worldEscolaCoverImage, nextWorldEscolaCoverImage),
      resolveAndPersistSlot('cover_scream', payload.worldScreamCoverImage, nextWorldScreamCoverImage),
      resolveAndPersistSlot('cover_witch', payload.worldWitchCoverImage, nextWorldWitchCoverImage),
      resolveAndPersistSlot('cover_cidade', payload.worldCidadeCoverImage, nextWorldCidadeCoverImage),
      resolveAndPersistSlot('cover_yellowjackets', payload.worldYellowjacketsCoverImage, nextWorldYellowjacketsCoverImage),
    ]);

    const nextHomePayload = {
      bgMode: nextBgMode,
      presetId: nextPresetId,
      bgImage: persistedBgImage,
      bgOverlay: nextBgOverlay,
      preLobbyBgMode: nextPreLobbyBgMode,
      preLobbyPresetId: nextPreLobbyPresetId,
      preLobbyBgImage: persistedPreLobbyBgImage,
      preLobbyBgOverlay: nextPreLobbyBgOverlay,
      preLobbyEffect: nextPreLobbyEffect,
      preLobbySlideDurationSec: nextPreLobbySlideDurationSec,
      preLobbySlideCount: nextPreLobbySlideCount,
      activePartyId: nextPartyId,
      activePartyName: nextPartyName,
      activeLobbyOpen: nextLobbyOpen,
      screamBgMode: nextScreamBgMode,
      screamPresetId: nextScreamPresetId,
      screamBgImage: persistedScreamBgImage,
      screamBgOverlay: nextScreamBgOverlay,
      screamActivePartyId: nextScreamPartyId,
      screamActivePartyName: nextScreamPartyName,
      screamActiveLobbyOpen: nextScreamLobbyOpen,
      activeCidadeRoomId: nextCidadeRoomId,
      activeCidadeOpen: nextCidadeOpen,
      voorheesBio: nextVoorheesBio,
      voorheesSocials: nextVoorheesSocials,
      worldEscolaCoverImage: persistedCoverEscola,
      worldScreamCoverImage: persistedCoverScream,
      worldWitchCoverImage: persistedCoverWitch,
      worldCidadeCoverImage: persistedCoverCidade,
      worldYellowjacketsCoverImage: persistedCoverYj,
      yellowjacketsUnlocked: nextYjUnlocked,
      yellowjacketsBgMode: nextYjBgMode,
      yellowjacketsPresetId: nextYjPresetId,
      yellowjacketsBgImage: persistedYjBgImage,
      yellowjacketsBgOverlay: nextYjBgOverlay,
      yellowjacketsActivePartyId: nextYjPartyId,
      yellowjacketsActivePartyName: nextYjPartyName,
      yellowjacketsActiveLobbyOpen: nextYjLobbyOpen,
      updatedByName: (payload.updatedByName || user.displayName || 'Admin').trim().slice(0, 80) || 'Admin',
      updatedAt: serverTimestamp(),
    };

    await runWithAdminTokenRetry(
      path,
      () => setDoc(doc(db, 'appConfig', 'home'), nextHomePayload),
      (p) => {
        lastFailedPath = p;
      },
    );
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message.toLowerCase() : '';
    const errCode =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
    if (
      errCode.toLowerCase().includes('permission-denied') ||
      rawMsg.includes('permission-denied') ||
      rawMsg.includes('insufficient permissions')
    ) {
      throw new Error(
        `Permissão negada no servidor (${lastFailedPath}${errCode ? ` · ${errCode}` : ''}) para ${user.email ?? 'sua conta'}. Tente sair e entrar novamente pelo Google.`,
      );
    }
    if (error instanceof Error && error.message.startsWith('{"error":')) {
      throw toReadableServiceError(
        error,
        'Não foi possível salvar a configuração global.',
      );
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, lastFailedPath);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível salvar a configuração global.',
      );
    }
  }
}

export async function updateVoorheesProfile(payload: {
  bio: string;
  socials: VoorheesSocialLink[];
  currentConfig?: HomeConfigDoc;
  updatedByName?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar o painel Conheça Voorhees.');
  }
  return updateHomeConfig({
    voorheesBio: payload.bio,
    voorheesSocials: payload.socials,
    updatedByName: payload.updatedByName || user.displayName || 'Admin',
  });
}

export async function publishHomeActiveParty(payload: {
  partyId: string;
  partyName: string;
  lobbyOpen: boolean;
  universe?: RpgUniverse;
  currentConfig?: HomeConfigDoc;
  updatedByName?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return;
  if (payload.universe === 'yellowjackets') {
    return updateHomeConfig({
      yellowjacketsActivePartyId: payload.partyId,
      yellowjacketsActivePartyName: payload.partyName,
      yellowjacketsActiveLobbyOpen: payload.lobbyOpen,
      updatedByName: payload.updatedByName || user.displayName || 'Admin',
    });
  }
  if (payload.universe === 'scream') {
    return updateHomeConfig({
      screamActivePartyId: payload.partyId,
      screamActivePartyName: payload.partyName,
      screamActiveLobbyOpen: payload.lobbyOpen,
      updatedByName: payload.updatedByName || user.displayName || 'Admin',
    });
  }
  return updateHomeConfig({
    activePartyId: payload.partyId,
    activePartyName: payload.partyName,
    activeLobbyOpen: payload.lobbyOpen,
    updatedByName: payload.updatedByName || user.displayName || 'Admin',
  });
}

export async function publishHomeActiveCidadeRoom(payload: {
  roomId: string;
  open: boolean;
  currentConfig?: HomeConfigDoc;
  updatedByName?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return;
  return updateHomeConfig({
    activeCidadeRoomId: payload.roomId,
    activeCidadeOpen: payload.open,
    updatedByName: payload.updatedByName || user.displayName || 'Admin',
  });
}

export async function resetHomeConfig(updatedByName?: string): Promise<void> {
  return updateHomeConfig({
    bgMode: 'default',
    presetId: '',
    bgImage: '',
    bgOverlay: 42,
    updatedByName,
  });
}

export function subscribeToPreLobbySlides(
  onSlides: (slides: PreLobbySlideDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  const path = 'appConfig/home/preLobbySlides';
  return onSnapshot(
    query(collection(db, 'appConfig', 'home', 'preLobbySlides'), orderBy('sortOrder', 'asc'), limit(10)),
    (snap) => {
      const list: PreLobbySlideDoc[] = [];
      for (const docSnap of snap.docs) {
        const raw = docSnap.data() as Partial<PreLobbySlideDoc>;
        const safeUrl = safeHomeBgImageUrl(raw.imageUrl);
        if (!safeUrl) continue;
        list.push({
          id: typeof raw.id === 'string' && raw.id ? raw.id : docSnap.id,
          imageUrl: safeUrl,
          sortOrder: typeof raw.sortOrder === 'number' ? clamp(Math.round(raw.sortOrder), 0, 9) : list.length,
          updatedAt: raw.updatedAt,
        });
      }
      list.sort((a, b) => a.sortOrder - b.sortOrder);
      onSlides(list.slice(0, 10));
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function publishPreLobbySlideshow(payload: {
  images: string[];
  effect: AmbientEffectId;
  overlay: number;
  durationSec?: number;
  updatedByName?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode editar o slideshow do Pré-Início.');
  }
  const cleanImages = payload.images
    .map((img) => safeHomeBgImageUrl(img))
    .filter((img) => img.length > 0)
    .slice(0, 10);
  if (cleanImages.length === 0) {
    throw new Error('Adicione pelo menos 1 foto antes de publicar o slideshow.');
  }

  const slidesCol = collection(db, 'appConfig', 'home', 'preLobbySlides');
  const slidesPath = 'appConfig/home/preLobbySlides';
  const commitSlides = async () => {
    const existingSnap = await getDocs(query(slidesCol, limit(20)));
    const nextIds = new Set(cleanImages.map((_, idx) => `slide_${idx + 1}`));
    const batch = writeBatch(db);
    existingSnap.docs.forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });
    cleanImages.forEach((imageUrl, idx) => {
      const slideId = `slide_${idx + 1}`;
      batch.set(doc(slidesCol, slideId), {
        id: slideId,
        imageUrl,
        sortOrder: idx,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  };

  try {
    try {
      await commitSlides();
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('permission-denied') || msg.includes('insufficient permissions')) {
        await user.getIdToken(true).catch(() => {});
        await commitSlides();
      } else {
        throw err;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, slidesPath);
  }

  await updateHomeConfig({
    preLobbyBgMode: 'slideshow',
    preLobbyPresetId: '',
    preLobbyBgImage: cleanImages[0],
    preLobbyBgOverlay: clamp(payload.overlay, 20, 90),
    preLobbyEffect: payload.effect,
    preLobbySlideDurationSec: clamp(Math.round(payload.durationSec ?? 15), 5, 60),
    preLobbySlideCount: cleanImages.length,
    updatedByName: payload.updatedByName,
  });
}

export async function resetPreLobbyConfig(updatedByName?: string): Promise<void> {
  return updateHomeConfig({
    preLobbyBgMode: 'default',
    preLobbyPresetId: '',
    preLobbyBgImage: '',
    preLobbyBgOverlay: 48,
    preLobbyEffect: 'none',
    preLobbySlideDurationSec: 15,
    preLobbySlideCount: 0,
    updatedByName,
  });
}

export async function resetScreamHomeConfig(updatedByName?: string): Promise<void> {
  return updateHomeConfig({
    screamBgMode: 'default',
    screamPresetId: '',
    screamBgImage: '',
    screamBgOverlay: 50,
    updatedByName,
  });
}

export async function resetYellowjacketsHomeConfig(updatedByName?: string): Promise<void> {
  return updateHomeConfig({
    yellowjacketsBgMode: 'default',
    yellowjacketsPresetId: '',
    yellowjacketsBgImage: '',
    yellowjacketsBgOverlay: 50,
    updatedByName,
  });
}

export function subscribeToMyUserProfile(
  uid: string,
  onProfile: (profile: UserPresenceProfile | null) => void,
) {
  if (!uid) {
    onProfile(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onProfile(snap.exists() ? (snap.data() as UserPresenceProfile) : null);
    },
    () => onProfile(null),
  );
}

export function safeHexColorOptional(raw?: string | null): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : '';
}

export async function upsertMyPresence(
  displayName: string,
  isOnline: boolean,
  statusText: string,
  profilePatch?: {
    avatarPhotoUrl?: string;
    bio?: string;
    statusText?: string;
    accentColor?: string;
    bannerColor?: string;
    bannerImage?: string;
    profileTitle?: string;
    characterClass?: string;
    currentLobbyPartyId?: string;
  },
): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const code = getFriendCodeForUid(user.uid);
  const safeName = (displayName || user.displayName || 'Jogador').trim().slice(0, 60) || 'Jogador';
  const fallbackStatus = statusText.trim().slice(0, 80) || (isOnline ? 'Online' : 'Offline');
  try {
    let existingPhoto = '';
    let existingBio = '';
    let existingStatus = '';
    let existingAccent = '';
    let existingBannerColor = '';
    let existingBannerImage = '';
    let existingTitle = '';
    let existingClass = '';
    let existingLobbyPartyId = '';

    const needsExistingRead =
      profilePatch?.avatarPhotoUrl === undefined ||
      profilePatch?.bio === undefined ||
      profilePatch?.statusText === undefined ||
      profilePatch?.accentColor === undefined ||
      profilePatch?.bannerColor === undefined ||
      profilePatch?.bannerImage === undefined ||
      profilePatch?.profileTitle === undefined ||
      profilePatch?.characterClass === undefined ||
      profilePatch?.currentLobbyPartyId === undefined;

    if (needsExistingRead) {
      const existingSnap = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
      if (existingSnap?.exists()) {
        const data = existingSnap.data() as Partial<UserPresenceProfile>;
        existingPhoto = safeProfilePhotoUrl(data.avatarPhotoUrl);
        existingBio = typeof data.bio === 'string' ? data.bio.slice(0, 160) : '';
        existingStatus = typeof data.statusText === 'string' ? data.statusText.trim().slice(0, 80) : '';
        existingAccent = safeHexColorOptional(data.accentColor);
        existingBannerColor = safeHexColorOptional(data.bannerColor);
        existingBannerImage = safeProfilePhotoUrl(data.bannerImage);
        existingTitle = typeof data.profileTitle === 'string' ? data.profileTitle.slice(0, 40) : '';
        existingClass = typeof data.characterClass === 'string' ? data.characterClass.slice(0, 32) : '';
        existingLobbyPartyId =
          typeof data.currentLobbyPartyId === 'string' && isValidPartyCode(data.currentLobbyPartyId)
            ? data.currentLobbyPartyId.slice(0, 64)
            : '';
      }
    }

    const finalPhoto =
      profilePatch?.avatarPhotoUrl !== undefined
        ? safeProfilePhotoUrl(profilePatch.avatarPhotoUrl)
        : existingPhoto;
    const finalBio =
      profilePatch?.bio !== undefined
        ? profilePatch.bio.trim().slice(0, 160)
        : existingBio;
    const finalStatus =
      profilePatch?.statusText !== undefined
        ? profilePatch.statusText.trim().slice(0, 80) || 'Online'
        : existingStatus && existingStatus !== 'Online' && existingStatus !== 'Offline'
          ? existingStatus
          : fallbackStatus;
    const finalAccent =
      profilePatch?.accentColor !== undefined
        ? safeHexColorOptional(profilePatch.accentColor)
        : existingAccent;
    const finalBannerColor =
      profilePatch?.bannerColor !== undefined
        ? safeHexColorOptional(profilePatch.bannerColor)
        : existingBannerColor;
    const finalBannerImage =
      profilePatch?.bannerImage !== undefined
        ? safeProfilePhotoUrl(profilePatch.bannerImage)
        : existingBannerImage;
    const finalTitle =
      profilePatch?.profileTitle !== undefined
        ? profilePatch.profileTitle.trim().slice(0, 40)
        : existingTitle;
    const finalClass =
      profilePatch?.characterClass !== undefined
        ? profilePatch.characterClass.trim().slice(0, 32)
        : existingClass;
    const rawPatchPartyId =
      profilePatch?.currentLobbyPartyId !== undefined
        ? profilePatch.currentLobbyPartyId.trim().slice(0, 64)
        : existingLobbyPartyId;
    const finalLobbyPartyId =
      rawPatchPartyId && isValidPartyCode(rawPatchPartyId) ? rawPatchPartyId : '';

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', user.uid), {
      uid: user.uid,
      displayName: safeName,
      friendCode: code,
      isOnline,
      statusText: finalStatus,
      avatarPhotoUrl: finalPhoto,
      bio: finalBio,
      accentColor: finalAccent,
      bannerColor: finalBannerColor,
      bannerImage: finalBannerImage,
      profileTitle: finalTitle,
      characterClass: finalClass,
      currentLobbyPartyId: finalLobbyPartyId,
      lastSeen: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'friendCodes', code), {
      code,
      uid: user.uid,
      displayName: safeName,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return code;
  } catch {
    return code;
  }
}

export async function sendFriendRequestByUid(
  targetUidRaw: string,
  targetNameRaw: string,
  myDisplayName: string,
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Entre na sua conta para adicionar amigos.');
  const targetUid = sanitizeRemoteId(targetUidRaw);
  if (!targetUid || targetUid === user.uid) {
    throw new Error('Não é possível enviar pedido para você mesmo.');
  }
  const targetName = (targetNameRaw || 'Jogador').trim().slice(0, 60) || 'Jogador';
  const myCode = getFriendCodeForUid(user.uid);
  const pairA = [user.uid, targetUid].sort();
  const requestId = `${pairA[0]}__${pairA[1]}`.slice(0, 120);

  const existingSnap = await getDoc(doc(db, 'friendRequests', requestId));
  if (existingSnap.exists()) {
    const data = existingSnap.data() as FriendRequestDoc;
    if (data.status === 'accepted') {
      throw new Error(`${targetName} já está na sua lista de amigos!`);
    }
    throw new Error('Já existe um pedido de amizade pendente com esse jogador.');
  }

  const path = `friendRequests/${requestId}`;
  try {
    await setDoc(doc(db, 'friendRequests', requestId), {
      id: requestId,
      fromUid: user.uid,
      fromName: (myDisplayName || user.displayName || 'Jogador').trim().slice(0, 60) || 'Jogador',
      fromCode: myCode,
      toUid: targetUid,
      toName: targetName,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return targetName;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function sendFriendRequestByCode(
  targetCodeRaw: string,
  myDisplayName: string,
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Entre na sua conta para adicionar amigos.');
  const code = targetCodeRaw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 4 || code.length > 10) {
    throw new Error('Código de amigo inválido.');
  }
  const myCode = getFriendCodeForUid(user.uid);
  if (code === myCode) {
    throw new Error('Você não pode adicionar o próprio código.');
  }

  const codeSnap = await getDoc(doc(db, 'friendCodes', code));
  if (!codeSnap.exists()) {
    throw new Error('Nenhum jogador encontrado com esse código.');
  }
  const target = codeSnap.data() as { uid: string; displayName: string };
  if (target.uid === user.uid) {
    throw new Error('Esse já é o seu próprio perfil.');
  }

  return sendFriendRequestByUid(target.uid, target.displayName, myDisplayName);
}

export async function acceptFriendRequest(requestId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeId = sanitizeRemoteId(requestId);
  const path = `friendRequests/${safeId}`;
  try {
    await updateDoc(doc(db, 'friendRequests', safeId), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFriendRequest(requestId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeId = sanitizeRemoteId(requestId);
  const path = `friendRequests/${safeId}`;
  try {
    await deleteDoc(doc(db, 'friendRequests', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToMyFriendRequests(
  uid: string,
  onUpdate: (list: FriendRequestDoc[]) => void,
) {
  let sent: FriendRequestDoc[] = [];
  let received: FriendRequestDoc[] = [];
  const merge = () => {
    const map = new Map<string, FriendRequestDoc>();
    [...sent, ...received].forEach((r) => map.set(r.id, r));
    onUpdate(Array.from(map.values()));
  };
  const unsub1 = onSnapshot(
    query(collection(db, 'friendRequests'), where('fromUid', '==', uid), limit(50)),
    (snap) => {
      sent = snap.docs.map((d) => d.data() as FriendRequestDoc);
      merge();
    },
    () => {},
  );
  const unsub2 = onSnapshot(
    query(collection(db, 'friendRequests'), where('toUid', '==', uid), limit(50)),
    (snap) => {
      received = snap.docs.map((d) => d.data() as FriendRequestDoc);
      merge();
    },
    () => {},
  );
  return () => {
    unsub1();
    unsub2();
  };
}

export function subscribeToFriendProfile(
  friendUid: string,
  onUpdate: (profile: UserPresenceProfile | null) => void,
) {
  if (!friendUid) return () => {};
  return onSnapshot(
    doc(db, 'users', friendUid),
    (snap) => {
      onUpdate(snap.exists() ? (snap.data() as UserPresenceProfile) : null);
    },
    () => onUpdate(null),
  );
}

// ============================================================================
// External Direct Friend Chats (Works without any Lobby/Group)
// ============================================================================

export interface DirectChatDoc {
  id: string;
  participantIds: string[];
  participantAId: string;
  participantAName: string;
  participantBId: string;
  participantBName: string;
  lastMessageText: string;
  lastMessageSenderName: string;
  lastMessageSenderId?: string;
  lastMessageAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function getDirectChatId(uidA: string, uidB: string): string {
  const pair = [sanitizeRemoteId(uidA), sanitizeRemoteId(uidB)].sort();
  return `${pair[0]}__${pair[1]}`.slice(0, 120);
}

export async function getOrCreateDirectChat(
  otherUid: string,
  otherName: string,
  myDisplayName: string,
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Entre na sua conta para iniciar um chat.');
  const cleanOther = sanitizeRemoteId(otherUid);
  if (cleanOther === user.uid) {
    throw new Error('Selecione outro jogador para conversar.');
  }
  const chatId = getDirectChatId(user.uid, cleanOther);
  const path = `directChats/${chatId}`;
  const ref = doc(db, 'directChats', chatId);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      return chatId;
    }
    const pair = [user.uid, cleanOther].sort();
    const isMeA = pair[0] === user.uid;
    const mySafeName = (myDisplayName || user.displayName || 'Jogador').trim().slice(0, 80) || 'Jogador';
    const otherSafeName = (otherName || 'Amigo').trim().slice(0, 80) || 'Amigo';
    await setDoc(ref, {
      id: chatId,
      participantIds: pair,
      participantAId: pair[0],
      participantAName: isMeA ? mySafeName : otherSafeName,
      participantBId: pair[1],
      participantBName: isMeA ? otherSafeName : mySafeName,
      lastMessageText: '',
      lastMessageSenderName: '',
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function sendDirectMessage(
  chatId: string,
  text: string,
  senderDisplayName: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanText = text.trim().slice(0, 1000);
  if (!cleanText) return;
  const safeChatId = sanitizeRemoteId(chatId);
  const msgId = generateChatId('dmsg');
  const path = `directChats/${safeChatId}/messages/${msgId}`;
  const senderName = (senderDisplayName.trim() || user.displayName || 'Jogador').slice(0, 80);

  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'directChats', safeChatId, 'messages', msgId),
      {
        id: msgId,
        chatId: safeChatId,
        senderUid: user.uid,
        senderName,
        senderIcon: '',
        senderPhotoUrl: '',
        isNpc: false,
        text: cleanText,
        createdAt: serverTimestamp(),
      },
    );
    batch.update(doc(db, 'directChats', safeChatId), {
      lastMessageText: cleanText.slice(0, 160),
      lastMessageSenderName: senderName,
      lastMessageSenderId: user.uid,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDirectChat(chatId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeChatId = sanitizeRemoteId(chatId);
  const path = `directChats/${safeChatId}`;
  try {
    const msgSnap = await getDocs(
      query(collection(db, 'directChats', safeChatId, 'messages'), limit(100)),
    ).catch(() => null);
    if (msgSnap && msgSnap.docs.length > 0 && msgSnap.docs.length <= 400) {
      const batch = writeBatch(db);
      msgSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, 'directChats', safeChatId));
      await batch.commit();
      return;
    }
    await deleteDoc(doc(db, 'directChats', safeChatId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToMyDirectChats(
  uid: string,
  onChats: (chats: DirectChatDoc[]) => void,
  onError: (err: unknown) => void,
) {
  if (!uid) {
    onChats([]);
    return () => {};
  }
  const path = 'directChats';
  return onSnapshot(
    query(
      collection(db, 'directChats'),
      where('participantIds', 'array-contains', uid),
      limit(50),
    ),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as DirectChatDoc)
        .sort((a, b) => {
          const at = a.lastMessageAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bt = b.lastMessageAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onChats(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeToDirectMessages(
  chatId: string,
  onMessages: (messages: ChatMessageDoc[]) => void,
  onError: (err: unknown) => void,
) {
  const safeChatId = sanitizeRemoteId(chatId);
  const path = `directChats/${safeChatId}/messages`;
  return onSnapshot(
    query(collection(db, 'directChats', safeChatId, 'messages'), limit(150)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ChatMessageDoc)
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return at - bt;
        });
      onMessages(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

// ============================================================================
// Live 2-Second Skill Check System (Admin-Only Trigger + Lobby Results)
// ============================================================================

export type DuelKind = 'tug' | 'targets' | 'precision' | 'sequence';
export type SkillCheckFormat =
  | 'needle'
  | 'tap'
  | 'shrink'
  | 'mash'
  | 'pressure'
  | DuelKind;
export type SkillCheckModeSetting = SkillCheckFormat | 'random';
export type SkillCheckSpeed = 'normal' | 'fast' | 'extreme';

export const COMPETITION_DUEL_MODES: readonly DuelKind[] = [
  'tug',
  'targets',
  'precision',
  'sequence',
] as const;

export const DUEL_KIND_LABELS: Record<DuelKind, string> = {
  tug: 'Cabo de Guerra',
  targets: 'Chuva de Alvos',
  precision: 'Duelo de Precisão',
  sequence: 'Sequência Relâmpago',
};

export function isCompetitionDuelMode(mode: SkillCheckModeSetting): mode is DuelKind {
  return (
    mode === 'tug' ||
    mode === 'targets' ||
    mode === 'precision' ||
    mode === 'sequence'
  );
}

export const SKILL_CHECK_SPEED_META: Record<
  SkillCheckSpeed,
  {
    label: string;
    shortLabel: string;
    durationMs: number;
    needleZoneDeg: number;
    shrinkTolerance: number;
    tapSizePx: number;
    mashDurationMs: number;
    mashTargetTaps: number;
    pressureDurationMs: number;
    pressureDecayPerSec: number;
    tugDurationMs: number;
    competitionDurationMs: number;
  }
> = {
  normal: {
    label: 'Normal (2s)',
    shortLabel: '2s',
    durationMs: 2000,
    needleZoneDeg: 58,
    shrinkTolerance: 13,
    tapSizePx: 112,
    mashDurationMs: 5000,
    mashTargetTaps: 16,
    pressureDurationMs: 5500,
    pressureDecayPerSec: 34,
    tugDurationMs: 8500,
    competitionDurationMs: 11000,
  },
  fast: {
    label: 'Rápida (1,2s)',
    shortLabel: '1,2s',
    durationMs: 1200,
    needleZoneDeg: 38,
    shrinkTolerance: 9,
    tapSizePx: 88,
    mashDurationMs: 4200,
    mashTargetTaps: 19,
    pressureDurationMs: 4800,
    pressureDecayPerSec: 46,
    tugDurationMs: 6500,
    competitionDurationMs: 9000,
  },
  extreme: {
    label: 'Extrema (0,8s)',
    shortLabel: '0,8s',
    durationMs: 800,
    needleZoneDeg: 24,
    shrinkTolerance: 6,
    tapSizePx: 68,
    mashDurationMs: 3400,
    mashTargetTaps: 22,
    pressureDurationMs: 4200,
    pressureDecayPerSec: 60,
    tugDurationMs: 5000,
    competitionDurationMs: 7500,
  },
};

export interface SkillCheckConfigDoc {
  enabled: boolean;
  mode: SkillCheckModeSetting;
  activeMode: SkillCheckFormat;
  targetUid: string;
  targetUids: string[];
  targetName: string;
  speed: SkillCheckSpeed;
  prompt: string;
  seq: number;
  updatedAt?: Timestamp;
}

export interface TugDuelDoc {
  partyId: string;
  seq: number;
  duelKind?: DuelKind;
  speed: SkillCheckSpeed;
  prompt: string;
  playerAUid: string;
  playerAName: string;
  playerBUid: string;
  playerBName: string;
  tapsA: number;
  tapsB: number;
  durationMs: number;
  endsAtMs: number;
  active: boolean;
  updatedAt?: Timestamp;
}

export const DEFAULT_SKILL_CHECK_CONFIG: SkillCheckConfigDoc = {
  enabled: false,
  mode: 'needle',
  activeMode: 'needle',
  targetUid: '',
  targetUids: [],
  targetName: 'Todos os jogadores',
  speed: 'normal',
  prompt: 'Teste de Reflexo!',
  seq: 0,
};

export interface SkillCheckResultDoc {
  id: string;
  partyId: string;
  playerUid: string;
  playerName: string;
  seq: number;
  mode: SkillCheckFormat;
  speed?: SkillCheckSpeed;
  passed: boolean;
  reactionMs: number;
  createdAt?: Timestamp;
}

const VALID_SKILL_FORMATS: SkillCheckFormat[] = [
  'needle',
  'tap',
  'shrink',
  'mash',
  'pressure',
  'tug',
  'targets',
  'precision',
  'sequence',
];
const VALID_SKILL_SOLO_FORMATS: SkillCheckFormat[] = ['needle', 'tap', 'shrink', 'mash', 'pressure'];
const VALID_SKILL_MODE_SETTINGS: SkillCheckModeSetting[] = [
  'needle',
  'tap',
  'shrink',
  'mash',
  'pressure',
  'tug',
  'targets',
  'precision',
  'sequence',
  'random',
];
const VALID_SKILL_SPEEDS: SkillCheckSpeed[] = ['normal', 'fast', 'extreme'];

function normalizeSkillCheckSpeed(speed?: unknown): SkillCheckSpeed {
  return typeof speed === 'string' && VALID_SKILL_SPEEDS.includes(speed as SkillCheckSpeed)
    ? (speed as SkillCheckSpeed)
    : 'normal';
}

function sanitizeTargetUids(uids?: unknown[]): string[] {
  if (!Array.isArray(uids)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of uids) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const clean = sanitizeRemoteId(trimmed);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 12) break;
  }
  return out;
}

function resolveSkillCheckActiveMode(mode: SkillCheckModeSetting): SkillCheckFormat {
  if (mode === 'random') {
    return VALID_SKILL_SOLO_FORMATS[Math.floor(Math.random() * VALID_SKILL_SOLO_FORMATS.length)];
  }
  return VALID_SKILL_FORMATS.includes(mode) ? mode : 'needle';
}

export function subscribeToSkillCheckConfig(
  partyId: string,
  onConfig: (config: SkillCheckConfigDoc) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onConfig(DEFAULT_SKILL_CHECK_CONFIG);
    return () => {};
  }
  const path = `parties/${partyId}/skillCheck/config`;
  return onSnapshot(
    doc(db, 'parties', partyId, 'skillCheck', 'config'),
    (snap) => {
      if (!snap.exists()) {
        onConfig(DEFAULT_SKILL_CHECK_CONFIG);
        return;
      }
      const data = snap.data() as Partial<SkillCheckConfigDoc>;
      const mode: SkillCheckModeSetting =
        data.mode && VALID_SKILL_MODE_SETTINGS.includes(data.mode) ? data.mode : 'needle';
      const activeMode: SkillCheckFormat =
        data.activeMode && VALID_SKILL_FORMATS.includes(data.activeMode)
          ? data.activeMode
          : 'needle';
      const rawList = Array.isArray(data.targetUids)
        ? data.targetUids
            .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
            .map((id) => id.trim().slice(0, 128))
            .slice(0, 12)
        : [];
      const singleFallback =
        typeof data.targetUid === 'string' && data.targetUid.trim()
          ? data.targetUid.trim().slice(0, 128)
          : '';
      const targetUids =
        rawList.length > 0
          ? rawList
          : Array.isArray(data.targetUids)
            ? []
            : singleFallback
              ? [singleFallback]
              : [];
      const targetUid = targetUids.length === 1 ? targetUids[0] : '';
      onConfig({
        enabled: Boolean(data.enabled),
        mode,
        activeMode,
        targetUid,
        targetUids,
        targetName:
          typeof data.targetName === 'string' && data.targetName.trim()
            ? data.targetName.slice(0, 80)
            : targetUids.length === 0
              ? 'Todos os jogadores'
              : targetUids.length === 1
                ? '1 jogador'
                : `${targetUids.length} jogadores`,
        speed: normalizeSkillCheckSpeed(data.speed),
        prompt:
          typeof data.prompt === 'string'
            ? data.prompt.slice(0, 60)
            : DEFAULT_SKILL_CHECK_CONFIG.prompt,
        seq: clamp(data.seq ?? 0, 0, 1000000),
        updatedAt: data.updatedAt,
      });
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function updateSkillCheckSettings(
  partyId: string,
  prevConfig: SkillCheckConfigDoc,
  patch: Partial<{
    enabled: boolean;
    mode: SkillCheckModeSetting;
    targetUid: string;
    targetUids: string[];
    targetName: string;
    speed: SkillCheckSpeed;
    prompt: string;
  }>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode configurar a Skill Check.');
  }
  if (!isValidPartyCode(partyId)) return;
  const mode = patch.mode ?? prevConfig.mode ?? 'needle';
  const activeMode =
    mode === 'random'
      ? prevConfig.activeMode || 'needle'
      : VALID_SKILL_FORMATS.includes(mode)
        ? mode
        : 'needle';
  const cleanTargetUids =
    patch.targetUids !== undefined
      ? sanitizeTargetUids(patch.targetUids)
      : patch.targetUid !== undefined
        ? patch.targetUid.trim()
          ? sanitizeTargetUids([patch.targetUid])
          : []
        : prevConfig.targetUids && prevConfig.targetUids.length > 0
          ? sanitizeTargetUids(prevConfig.targetUids)
          : prevConfig.targetUid
            ? sanitizeTargetUids([prevConfig.targetUid])
            : [];
  const cleanTargetUid = cleanTargetUids.length === 1 ? cleanTargetUids[0] : '';
  const fallbackName =
    cleanTargetUids.length === 0
      ? 'Todos os jogadores'
      : cleanTargetUids.length === 1
        ? '1 jogador'
        : `${cleanTargetUids.length} jogadores`;
  const speed =
    patch.speed !== undefined
      ? normalizeSkillCheckSpeed(patch.speed)
      : normalizeSkillCheckSpeed(prevConfig.speed);
  const path = `parties/${partyId}/skillCheck/config`;
  try {
    await setDoc(doc(db, 'parties', partyId, 'skillCheck', 'config'), {
      enabled: patch.enabled ?? prevConfig.enabled,
      mode,
      activeMode,
      targetUid: cleanTargetUid,
      targetUids: cleanTargetUids,
      targetName: ((patch.targetName ?? prevConfig.targetName) || fallbackName)
        .trim()
        .slice(0, 80),
      speed,
      prompt: (patch.prompt ?? prevConfig.prompt ?? '').trim().slice(0, 60),
      seq: clamp(prevConfig.seq ?? 0, 0, 1000000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function triggerLiveSkillCheck(
  partyId: string,
  prevConfig: SkillCheckConfigDoc,
  overrides?: Partial<{
    mode: SkillCheckModeSetting;
    targetUid: string;
    targetUids: string[];
    targetName: string;
    speed: SkillCheckSpeed;
    prompt: string;
  }>,
): Promise<SkillCheckFormat> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode ativar a Skill Check.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Abra o lobby ao vivo antes de disparar para os jogadores.');
  }
  const mode = overrides?.mode ?? prevConfig.mode ?? 'needle';
  const activeMode = resolveSkillCheckActiveMode(mode);
  const cleanTargetUids =
    overrides?.targetUids !== undefined
      ? sanitizeTargetUids(overrides.targetUids)
      : overrides?.targetUid !== undefined
        ? overrides.targetUid.trim()
          ? sanitizeTargetUids([overrides.targetUid])
          : []
        : prevConfig.targetUids && prevConfig.targetUids.length > 0
          ? sanitizeTargetUids(prevConfig.targetUids)
          : prevConfig.targetUid
            ? sanitizeTargetUids([prevConfig.targetUid])
            : [];
  const cleanTargetUid = cleanTargetUids.length === 1 ? cleanTargetUids[0] : '';
  const fallbackName =
    cleanTargetUids.length === 0
      ? 'Todos os jogadores'
      : cleanTargetUids.length === 1
        ? '1 jogador'
        : `${cleanTargetUids.length} jogadores`;
  const speed =
    overrides?.speed !== undefined
      ? normalizeSkillCheckSpeed(overrides.speed)
      : normalizeSkillCheckSpeed(prevConfig.speed);
  const nextSeq = clamp((prevConfig.seq ?? 0) + 1, 1, 1000000);
  const path = `parties/${partyId}/skillCheck/config`;
  try {
    await setDoc(doc(db, 'parties', partyId, 'skillCheck', 'config'), {
      enabled: true,
      mode,
      activeMode,
      targetUid: cleanTargetUid,
      targetUids: cleanTargetUids,
      targetName: ((overrides?.targetName ?? prevConfig.targetName) || fallbackName)
        .trim()
        .slice(0, 80),
      speed,
      prompt: (overrides?.prompt ?? prevConfig.prompt ?? 'Teste de Reflexo!').trim().slice(0, 60),
      seq: nextSeq,
      updatedAt: serverTimestamp(),
    });
    return activeMode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToSkillCheckResults(
  partyId: string,
  onResults: (results: SkillCheckResultDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onResults([]);
    return () => {};
  }
  const path = `parties/${partyId}/skillCheckResults`;
  return onSnapshot(
    query(
      collection(db, 'parties', partyId, 'skillCheckResults'),
      orderBy('createdAt', 'desc'),
      limit(30),
    ),
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const raw = d.data() as SkillCheckResultDoc;
          return {
            ...raw,
            speed: raw.speed ? normalizeSkillCheckSpeed(raw.speed) : undefined,
          };
        })
        .sort((a, b) => {
          if ((b.seq ?? 0) !== (a.seq ?? 0)) return (b.seq ?? 0) - (a.seq ?? 0);
          const at = a.createdAt?.toMillis?.() ?? Date.now();
          const bt = b.createdAt?.toMillis?.() ?? Date.now();
          return bt - at;
        });
      onResults(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function submitSkillCheckResult(
  partyId: string,
  payload: {
    seq: number;
    mode: SkillCheckFormat;
    speed?: SkillCheckSpeed;
    passed: boolean;
    reactionMs: number;
    playerName: string;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) {
    throw new Error('Entre na sua conta para registrar o resultado na mesa.');
  }
  const safeSeq = clamp(payload.seq, 1, 1000000);
  const resultId = sanitizeRemoteId(`${user.uid}_${safeSeq}`);
  const path = `parties/${partyId}/skillCheckResults/${resultId}`;
  try {
    await setDoc(doc(db, 'parties', partyId, 'skillCheckResults', resultId), {
      id: resultId,
      partyId,
      playerUid: user.uid,
      playerName: (payload.playerName || user.displayName || 'Jogador').trim().slice(0, 80) || 'Jogador',
      seq: safeSeq,
      mode: VALID_SKILL_FORMATS.includes(payload.mode) ? payload.mode : 'needle',
      speed: normalizeSkillCheckSpeed(payload.speed),
      passed: Boolean(payload.passed),
      reactionMs: clamp(Math.round(payload.reactionMs), 0, 20000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSkillCheckResult(
  partyId: string,
  resultId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode apagar resultados de Skill Check.');
  }
  const safeResultId = sanitizeRemoteId(resultId);
  if (!safeResultId) return;
  const path = `parties/${partyId}/skillCheckResults/${safeResultId}`;
  try {
    await deleteDoc(doc(db, 'parties', partyId, 'skillCheckResults', safeResultId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearSkillCheckResults(partyId: string): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode limpar o histórico de Skill Checks.');
  }
  const path = `parties/${partyId}/skillCheckResults`;
  let deleted = 0;
  try {
    for (let round = 0; round < 10; round += 1) {
      const snap = await getDocs(
        query(collection(db, 'parties', partyId, 'skillCheckResults'), limit(350)),
      );
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      deleted += snap.size;
      if (snap.size < 350) break;
    }
    return deleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToTugDuel(
  partyId: string,
  onDuel: (duel: TugDuelDoc | null) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onDuel(null);
    return () => {};
  }
  const path = `parties/${partyId}/skillCheck/duel`;
  return onSnapshot(
    doc(db, 'parties', partyId, 'skillCheck', 'duel'),
    (snap) => {
      if (!snap.exists()) {
        onDuel(null);
        return;
      }
      const raw = snap.data() as Partial<TugDuelDoc>;
      if (!raw.playerAUid || !raw.playerBUid || !raw.seq) {
        onDuel(null);
        return;
      }
      const duelKind: DuelKind =
        raw.duelKind && COMPETITION_DUEL_MODES.includes(raw.duelKind)
          ? raw.duelKind
          : 'tug';
      onDuel({
        partyId,
        seq: clamp(raw.seq ?? 1, 1, 1000000),
        duelKind,
        speed: normalizeSkillCheckSpeed(raw.speed),
        prompt:
          typeof raw.prompt === 'string' && raw.prompt.trim()
            ? raw.prompt.slice(0, 60)
            : DUEL_KIND_LABELS[duelKind],
        playerAUid: raw.playerAUid,
        playerAName: (raw.playerAName || 'Jogador 1').slice(0, 80),
        playerBUid: raw.playerBUid,
        playerBName: (raw.playerBName || 'Jogador 2').slice(0, 80),
        tapsA: clamp(raw.tapsA ?? 0, 0, 10000),
        tapsB: clamp(raw.tapsB ?? 0, 0, 10000),
        durationMs: clamp(raw.durationMs ?? 8500, 2000, 20000),
        endsAtMs: typeof raw.endsAtMs === 'number' && Number.isFinite(raw.endsAtMs) ? Math.max(0, Math.round(raw.endsAtMs)) : 0,
        active: Boolean(raw.active),
        updatedAt: raw.updatedAt,
      });
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export const TUG_PREP_COUNTDOWN_MS = 3000;

export async function triggerLiveTugDuel(
  partyId: string,
  payload: {
    duelKind?: DuelKind;
    playerAUid: string;
    playerAName: string;
    playerBUid: string;
    playerBName: string;
    speed: SkillCheckSpeed;
    prompt: string;
    prevSeq: number;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas a conta administradora pode iniciar o duelo.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Abra o lobby ao vivo antes de iniciar o duelo.');
  }
  const safeA = sanitizeRemoteId(payload.playerAUid);
  const safeB = sanitizeRemoteId(payload.playerBUid);
  if (!safeA || !safeB || safeA === safeB) {
    throw new Error('Escolha 2 jogadores diferentes para o duelo.');
  }
  const duelKind: DuelKind =
    payload.duelKind && COMPETITION_DUEL_MODES.includes(payload.duelKind)
      ? payload.duelKind
      : 'tug';
  const speed = normalizeSkillCheckSpeed(payload.speed);
  const durationMs =
    duelKind === 'tug'
      ? SKILL_CHECK_SPEED_META[speed].tugDurationMs
      : SKILL_CHECK_SPEED_META[speed].competitionDurationMs;
  const nextSeq = clamp((payload.prevSeq ?? 0) + 1, 1, 1000000);
  const endsAtMs = Date.now() + TUG_PREP_COUNTDOWN_MS + durationMs;
  const defaultTitle = `${DUEL_KIND_LABELS[duelKind]}!`;
  const path = `parties/${partyId}/skillCheck/duel`;
  try {
    await setDoc(doc(db, 'parties', partyId, 'skillCheck', 'duel'), {
      partyId,
      seq: nextSeq,
      duelKind,
      speed,
      prompt: (payload.prompt || defaultTitle).trim().slice(0, 60) || defaultTitle,
      playerAUid: safeA,
      playerAName: (payload.playerAName || 'Jogador 1').trim().slice(0, 80) || 'Jogador 1',
      playerBUid: safeB,
      playerBName: (payload.playerBName || 'Jogador 2').trim().slice(0, 80) || 'Jogador 2',
      tapsA: 0,
      tapsB: 0,
      durationMs,
      endsAtMs,
      active: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function incrementTugDuelTaps(
  partyId: string,
  side: 'A' | 'B',
  delta: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidPartyCode(partyId)) return;
  const safeDelta = clamp(Math.round(delta), 1, 30);
  const field = side === 'A' ? 'tapsA' : 'tapsB';
  await updateDoc(doc(db, 'parties', partyId, 'skillCheck', 'duel'), {
    [field]: increment(safeDelta),
    updatedAt: serverTimestamp(),
  });
}

// ============================================================================
// Global Server Chat (Readable & Writable by All Signed-in Users on Home)
// ============================================================================

export interface GlobalChatMessageDoc {
  id: string;
  senderUid: string;
  senderName: string;
  senderPhotoUrl: string;
  senderTitle: string;
  senderClass: string;
  senderAccentColor: string;
  isAdmin: boolean;
  text: string;
  createdAt?: Timestamp;
}

export function subscribeToGlobalChat(
  onMessages: (messages: GlobalChatMessageDoc[]) => void,
  onError?: (err: unknown) => void,
  limitCount = 80,
) {
  const path = 'globalChat';
  const q = query(
    collection(db, 'globalChat'),
    orderBy('createdAt', 'desc'),
    limit(clamp(limitCount, 10, 120)),
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as GlobalChatMessageDoc)
        .reverse();
      onMessages(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function sendGlobalChatMessage(payload: {
  text: string;
  senderName: string;
  senderPhotoUrl?: string;
  senderTitle?: string;
  senderClass?: string;
  senderAccentColor?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Entre na sua conta para conversar no bate-papo global.');
  }
  const cleanText = payload.text.trim().slice(0, 400);
  if (!cleanText) return;
  const messageId = sanitizeRemoteId(
    `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  );
  const path = `globalChat/${messageId}`;
  try {
    await setDoc(doc(db, 'globalChat', messageId), {
      id: messageId,
      senderUid: user.uid,
      senderName:
        (payload.senderName || user.displayName || 'Jogador').trim().slice(0, 60) ||
        'Jogador',
      senderPhotoUrl: safeProfilePhotoUrl(payload.senderPhotoUrl),
      senderTitle: (payload.senderTitle || '').trim().slice(0, 40),
      senderClass: (payload.senderClass || '').trim().slice(0, 32),
      senderAccentColor: safeHexColorOptional(payload.senderAccentColor),
      isAdmin: isGlobalAdminUser(user),
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGlobalChatMessage(messageId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeId = sanitizeRemoteId(messageId);
  const path = `globalChat/${safeId}`;
  try {
    await deleteDoc(doc(db, 'globalChat', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// Escola Bíblica de Férias RPG — Purchased Skills & Assigned Avatar Lookup
// ============================================================================

export type PurchasedSkillCurrency = 'money' | 'fame';
export type AnyPurchasedSkillSource =
  | PurchasedSkillSource
  | 'scream_skill'
  | 'scream_class'
  | 'yj_hive';

export interface PartyPurchasedSkillDoc {
  id: string;
  partyId: string;
  charId: string;
  skillId: string;
  skillName: string;
  description: string;
  source: AnyPurchasedSkillSource;
  categoryLabel: string;
  gangId?: RpgGangId | '';
  yjClassId?: YjClassId | '';
  hiveLevel?: number;
  hiveSide?: 'left' | 'right' | '';
  currency: PurchasedSkillCurrency;
  cost: number;
  buyerUid: string;
  createdAt?: Timestamp;
}

export type ScreamCatalogKind = 'skill' | 'class' | 'item';

export interface ScreamCatalogEntry {
  id: string;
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
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function subscribeToScreamCatalog(
  enabled: boolean,
  onEntries: (entries: ScreamCatalogEntry[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onEntries([]);
    return () => {};
  }
  const path = 'screamCatalog';
  return onSnapshot(
    query(collection(db, 'screamCatalog'), limit(300)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ScreamCatalogEntry)
        .sort((a, b) => {
          const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0);
        });
      onEntries(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertScreamCatalogEntry(
  payload: Omit<ScreamCatalogEntry, 'createdAt' | 'updatedAt' | 'id'> & { id?: string },
): Promise<ScreamCatalogEntry> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar o catálogo de Scream.');
  }
  const isNew = !payload.id?.trim();
  const safeId = isNew
    ? sanitizeRemoteId(`sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`).slice(0, 50)
    : sanitizeRemoteId(payload.id!).slice(0, 50);
  const path = `screamCatalog/${safeId}`;
  const validKind: ScreamCatalogKind =
    payload.kind === 'class' || payload.kind === 'item' ? payload.kind : 'skill';
  const entryRef = doc(db, 'screamCatalog', safeId);

  const cleanName = (payload.name || '').trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('Informe um nome válido.');
  }

  let createdAtValue: Timestamp | ReturnType<typeof serverTimestamp> = serverTimestamp();
  if (!isNew) {
    try {
      const existingSnap = await getDoc(entryRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Partial<ScreamCatalogEntry>;
        if (existingData.createdAt) {
          createdAtValue = existingData.createdAt;
        }
      }
    } catch {
      // fall through
    }
  }

  const baseDoc: Omit<ScreamCatalogEntry, 'createdAt' | 'updatedAt'> = {
    id: safeId,
    kind: validKind,
    name: cleanName,
    subtitle: (payload.subtitle || '').trim().slice(0, 80),
    description: (payload.description || '').trim().slice(0, 600),
    currency: payload.currency === 'fame' ? 'fame' : 'money',
    cost: clamp(Math.round(payload.cost ?? 0), 0, 999),
    attributes: (payload.attributes || '').trim().slice(0, 240),
    passive: (payload.passive || '').trim().slice(0, 360),
    weakness: (payload.weakness || '').trim().slice(0, 360),
    exclusiveSkillName: (payload.exclusiveSkillName || '').trim().slice(0, 80),
    exclusiveSkillDesc: (payload.exclusiveSkillDesc || '').trim().slice(0, 360),
    exclusiveSkillCurrency: payload.exclusiveSkillCurrency === 'fame' ? 'fame' : 'money',
    exclusiveSkillCost: clamp(Math.round(payload.exclusiveSkillCost ?? 0), 0, 999),
    imageUrl: safeHomeBgImageUrl(payload.imageUrl),
    sortOrder: clamp(Math.round(payload.sortOrder ?? 0), 0, 10000),
  };

  try {
    await setDoc(entryRef, {
      ...baseDoc,
      createdAt: createdAtValue,
      updatedAt: serverTimestamp(),
    });
    return baseDoc;
  } catch (error) {
    try {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar no catálogo de Scream.');
    }
  }
}

export async function deleteScreamCatalogEntry(entryId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir itens do catálogo de Scream.');
  }
  const safeId = sanitizeRemoteId(entryId).slice(0, 80);
  const path = `screamCatalog/${safeId}`;
  try {
    await deleteDoc(doc(db, 'screamCatalog', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToPartyPurchasedSkills(
  partyId: string,
  onSkills: (skills: PartyPurchasedSkillDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!isValidPartyCode(partyId)) {
    onSkills([]);
    return () => {};
  }
  const path = `parties/${partyId}/purchasedSkills`;
  return onSnapshot(
    query(collection(db, 'parties', partyId, 'purchasedSkills'), limit(300)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PartyPurchasedSkillDoc)
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onSkills(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function purchaseLobbySkill(
  partyId: string,
  charId: string,
  skillId: string,
): Promise<PartyPurchasedSkillDoc> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Entre na sua conta para comprar habilidades.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Mesa ao vivo inválida.');
  }

  const staticDef = ALL_PURCHASABLE_SKILLS_BY_ID[skillId];
  const isScreamSkill = !staticDef && skillId.startsWith('scream_skill_');
  const isScreamClassSkill = !staticDef && skillId.startsWith('scream_class_');

  if (!staticDef && !isScreamSkill && !isScreamClassSkill) {
    throw new Error('Habilidade não encontrada no catálogo.');
  }

  const safeCharId = sanitizeRemoteId(charId);
  const safeSkillId = sanitizeRemoteId(staticDef ? staticDef.id : skillId).slice(0, 80);
  const purchaseId = `${safeCharId}__${safeSkillId}`;
  if (purchaseId.length > 128) {
    throw new Error('Identificador de compra inválido.');
  }

  const screamEntryId = isScreamSkill
    ? safeSkillId.slice('scream_skill_'.length)
    : isScreamClassSkill
      ? safeSkillId.slice('scream_class_'.length)
      : '';

  const path = `parties/${partyId}/purchasedSkills/${purchaseId}`;

  const partyRef = doc(db, 'parties', partyId);
  const charRef = doc(db, 'parties', partyId, 'characters', safeCharId);
  const purchaseRef = doc(
    db,
    'parties',
    partyId,
    'purchasedSkills',
    purchaseId,
  );
  const screamRef = screamEntryId ? doc(db, 'screamCatalog', screamEntryId) : null;

  try {
    let createdDoc: PartyPurchasedSkillDoc | null = null;
    await runTransaction(db, async (tx) => {
      const [partySnap, charSnap, purchaseSnap, screamSnap] = await Promise.all([
        tx.get(partyRef),
        tx.get(charRef),
        tx.get(purchaseRef),
        screamRef ? tx.get(screamRef) : Promise.resolve(null),
      ]);

      if (!partySnap.exists()) {
        throw new Error('A mesa não foi encontrada.');
      }
      const partyData = partySnap.data() as LivePartyDoc;
      if (partyData.lobbyOpen === false) {
        throw new Error('Só é possível comprar habilidades com o lobby aberto.');
      }

      if (!charSnap.exists()) {
        throw new Error('Personagem não encontrado no lobby.');
      }
      const charData = charSnap.data() as LiveLobbyCharacter;
      if (!charData.assignedPlayerId || charData.assignedPlayerId !== user.uid) {
        throw new Error(
          'Apenas o jogador vinculado a este personagem pode comprar habilidades para ele.',
        );
      }

      let resolvedSkillName = '';
      let resolvedDesc = '';
      let resolvedSource: AnyPurchasedSkillSource = 'shop';
      let resolvedCategoryLabel = 'Scream';
      let resolvedGangId: RpgGangId | undefined;
      let resolvedCurrency: PurchasedSkillCurrency = 'money';
      let resolvedCost = 0;

      if (staticDef) {
        if (staticDef.source === 'gang') {
          if (!staticDef.gangId) {
            throw new Error('Habilidade de gangue inválida.');
          }
          const charGangId = typeof charData.gangId === 'string' ? charData.gangId : '';
          if (charGangId !== staticDef.gangId) {
            throw new Error(
              `Apenas membros autorizados pelo Mestre em "${staticDef.categoryLabel}" podem comprar esta habilidade.`,
            );
          }
          resolvedGangId = staticDef.gangId;
        }
        resolvedSkillName = staticDef.name;
        resolvedDesc = staticDef.description;
        resolvedSource = staticDef.source;
        resolvedCategoryLabel = staticDef.categoryLabel;
        resolvedCurrency = staticDef.currency === '★' ? 'fame' : 'money';
        resolvedCost = clamp(Math.round(staticDef.cost), 0, 999);
      } else {
        if (!screamSnap || !screamSnap.exists()) {
          throw new Error('Habilidade de Scream não encontrada no catálogo.');
        }
        const entry = screamSnap.data() as ScreamCatalogEntry;
        if (isScreamSkill) {
          if (entry.kind !== 'skill') {
            throw new Error('Item do catálogo inválido para compra.');
          }
          resolvedSkillName = entry.name;
          resolvedDesc = entry.description || entry.subtitle || 'Habilidade de Scream';
          resolvedSource = 'scream_skill';
          resolvedCategoryLabel = (entry.subtitle || 'Scream').slice(0, 40);
          resolvedCurrency = entry.currency === 'fame' ? 'fame' : 'money';
          resolvedCost = clamp(Math.round(entry.cost ?? 0), 0, 999);
        } else {
          if (entry.kind !== 'class' || !entry.exclusiveSkillName.trim()) {
            throw new Error('Habilidade exclusiva da classe não encontrada.');
          }
          resolvedSkillName = entry.exclusiveSkillName;
          resolvedDesc = entry.exclusiveSkillDesc || `Exclusiva de ${entry.name}`;
          resolvedSource = 'scream_class';
          resolvedCategoryLabel = (entry.name || 'Classe').slice(0, 40);
          resolvedCurrency = entry.exclusiveSkillCurrency === 'fame' ? 'fame' : 'money';
          resolvedCost = clamp(Math.round(entry.exclusiveSkillCost ?? 0), 0, 999);
        }
      }

      if (purchaseSnap.exists()) {
        throw new Error('Este personagem já possui essa habilidade.');
      }

      const currentMoney =
        typeof charData.money === 'number' && Number.isFinite(charData.money)
          ? Math.round(charData.money)
          : 0;
      const currentFame =
        typeof charData.fame === 'number' && Number.isFinite(charData.fame)
          ? Math.round(charData.fame)
          : 0;

      if (resolvedCost > 0) {
        if (resolvedCurrency === 'money') {
          if (currentMoney < resolvedCost) {
            throw new Error(
              `Dinheiro insuficiente ($${currentMoney} disponível, precisa de $${resolvedCost}).`,
            );
          }
          tx.update(charRef, {
            money: clamp(currentMoney - resolvedCost, 0, 999999),
            fame: clamp(currentFame, -999999, 999999),
            updatedAt: serverTimestamp(),
          });
        } else {
          if (currentFame < resolvedCost) {
            throw new Error(
              `Fama insuficiente (★${currentFame} disponível, precisa de ★${resolvedCost}).`,
            );
          }
          tx.update(charRef, {
            money: clamp(currentMoney, -999999, 999999),
            fame: clamp(currentFame - resolvedCost, 0, 999999),
            updatedAt: serverTimestamp(),
          });
        }
      }

      const baseDoc: Omit<PartyPurchasedSkillDoc, 'createdAt'> = {
        id: purchaseId,
        partyId,
        charId: safeCharId,
        skillId: safeSkillId,
        skillName: resolvedSkillName.slice(0, 80),
        description: (resolvedDesc.trim() || resolvedSkillName).slice(0, 360),
        source: resolvedSource,
        categoryLabel: (resolvedCategoryLabel.trim() || 'Scream').slice(0, 40),
        ...(resolvedGangId ? { gangId: resolvedGangId } : {}),
        currency: resolvedCurrency,
        cost: resolvedCost,
        buyerUid: user.uid,
      };
      tx.set(purchaseRef, {
        ...baseDoc,
        createdAt: serverTimestamp(),
      });
      createdDoc = baseDoc;
    });

    if (!createdDoc) {
      throw new Error('Não foi possível concluir a compra.');
    }
    return createdDoc;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível comprar esta habilidade agora.',
      );
    }
  }
}

export async function refundLobbySkill(
  partyId: string,
  purchaseId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode remover e reembolsar habilidades.');
  }
  const safePurchaseId = sanitizeRemoteId(purchaseId);
  const path = `parties/${partyId}/purchasedSkills/${safePurchaseId}`;
  const purchaseRef = doc(
    db,
    'parties',
    partyId,
    'purchasedSkills',
    safePurchaseId,
  );

  try {
    await runTransaction(db, async (tx) => {
      const purchaseSnap = await tx.get(purchaseRef);
      if (!purchaseSnap.exists()) return;
      const pData = purchaseSnap.data() as PartyPurchasedSkillDoc;
      const charRef = doc(db, 'parties', partyId, 'characters', pData.charId);
      const charSnap = await tx.get(charRef);

      tx.delete(purchaseRef);

      if (charSnap.exists()) {
        const charData = charSnap.data() as LiveLobbyCharacter;
        const currentMoney =
          typeof charData.money === 'number' && Number.isFinite(charData.money)
            ? Math.round(charData.money)
            : 0;
        const currentFame =
          typeof charData.fame === 'number' && Number.isFinite(charData.fame)
            ? Math.round(charData.fame)
            : 0;
        const refundAmount = clamp(Math.round(pData.cost ?? 0), 0, 999);

        if (refundAmount > 0) {
          if (pData.currency === 'money') {
            tx.update(charRef, {
              money: clamp(currentMoney + refundAmount, -999999, 999999),
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.update(charRef, {
              fame: clamp(currentFame + refundAmount, -999999, 999999),
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível remover esta habilidade agora.',
      );
    }
  }
}

export async function fetchUserProfilesByIds(
  uids: string[],
): Promise<Record<string, UserPresenceProfile>> {
  const user = auth.currentUser;
  if (!user || uids.length === 0) return {};
  const unique = Array.from(
    new Set(uids.map((u) => u.trim()).filter((u) => u.length > 0)),
  ).slice(0, 16);
  const results: Record<string, UserPresenceProfile> = {};
  await Promise.all(
    unique.map(async (uid) => {
      const safeUid = sanitizeRemoteId(uid);
      try {
        const snap = await getDoc(doc(db, 'users', safeUid));
        if (snap.exists()) {
          results[safeUid] = snap.data() as UserPresenceProfile;
        }
      } catch {
        // Ignore single missing profile
      }
    }),
  );
  return results;
}

export function subscribeToUserProfilesByIds(
  uids: string[],
  onUpdate: (profiles: Record<string, UserPresenceProfile>) => void,
): () => void {
  const unique = Array.from(
    new Set(
      uids
        .map((u) => sanitizeRemoteId(u.trim()))
        .filter((u) => u.length > 0),
    ),
  ).slice(0, 16);
  if (unique.length === 0) {
    onUpdate({});
    return () => {};
  }
  const cache: Record<string, UserPresenceProfile> = {};
  const unsubs = unique.map((safeUid) =>
    onSnapshot(
      doc(db, 'users', safeUid),
      (snap) => {
        if (snap.exists()) {
          cache[safeUid] = snap.data() as UserPresenceProfile;
        } else {
          delete cache[safeUid];
        }
        onUpdate({ ...cache });
      },
      () => {
        // Ignore single missing or transient profile error
      },
    ),
  );
  return () => {
    unsubs.forEach((unsub) => unsub());
  };
}

export interface NpcProfileDoc {
  npcId: string;
  photoUrl: string;
  updatedByUid: string;
  updatedAt?: Timestamp;
}

export interface NpcRelationshipHistoryEntry {
  level: number;
  status: string;
  reason: string;
  atMs: number;
}

export interface NpcRelationshipDoc {
  npcId: string;
  targetUid: string;
  level: number;
  status: string;
  reason?: string;
  history?: NpcRelationshipHistoryEntry[];
  updatedByUid: string;
  updatedAt?: Timestamp;
}

export function subscribeToNpcProfiles(
  enabled: boolean,
  onProfiles: (profiles: Record<string, NpcProfileDoc>) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onProfiles({});
    return () => {};
  }
  const path = 'npcProfiles';
  return onSnapshot(
    query(collection(db, 'npcProfiles'), limit(60)),
    (snap) => {
      const map: Record<string, NpcProfileDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as NpcProfileDoc;
        if (data?.npcId) {
          map[data.npcId] = data;
        }
      });
      onProfiles(map);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertNpcProfilePhoto(
  npcId: string,
  photoUrl: string,
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode alterar fotos dos personagens.');
  }
  const safeNpcId = sanitizeRemoteId(npcId).slice(0, 64);
  if (!safeNpcId) {
    throw new Error('Identificador do personagem inválido.');
  }
  const trimmedPhoto = (photoUrl || '').trim();
  const safePhoto = trimmedPhoto ? safeProfilePhotoUrl(trimmedPhoto) : '';
  if (trimmedPhoto && !safePhoto) {
    throw new Error('Formato de imagem inválido ou muito grande para sincronização.');
  }
  const path = `npcProfiles/${safeNpcId}`;
  try {
    await setDoc(doc(db, 'npcProfiles', safeNpcId), {
      npcId: safeNpcId,
      photoUrl: safePhoto,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
    return safePhoto;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar a foto do personagem.');
    }
  }
  return safePhoto;
}

export function subscribeToUserNpcRelationships(
  targetUid: string | null | undefined,
  enabled: boolean,
  onRelationships: (relations: Record<string, NpcRelationshipDoc>) => void,
  onError?: (err: unknown) => void,
) {
  const cleanUid = (targetUid || '').trim();
  if (!enabled || !cleanUid) {
    onRelationships({});
    return () => {};
  }
  const safeUid = sanitizeRemoteId(cleanUid);
  const path = `users/${safeUid}/npcRelationships`;
  return onSnapshot(
    query(collection(db, 'users', safeUid, 'npcRelationships'), limit(60)),
    (snap) => {
      const map: Record<string, NpcRelationshipDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as NpcRelationshipDoc;
        if (data?.npcId) {
          map[data.npcId] = data;
        }
      });
      onRelationships(map);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

function sanitizeNpcRelHistory(raw: unknown): NpcRelationshipHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: NpcRelationshipHistoryEntry[] = [];
  for (let i = 0; i < raw.length && out.length < 5; i += 1) {
    const item = raw[i] as Partial<NpcRelationshipHistoryEntry> | null;
    if (!item || typeof item !== 'object') continue;
    const lvl = typeof item.level === 'number' ? clamp(Math.round(item.level), 1, 10) : 1;
    const st = typeof item.status === 'string' ? item.status.trim().slice(0, 32) : '';
    const rsn = typeof item.reason === 'string' ? item.reason.trim().slice(0, 120) : '';
    const atMs = typeof item.atMs === 'number' && Number.isFinite(item.atMs) && item.atMs >= 0 ? Math.round(item.atMs) : 0;
    out.push({ level: lvl, status: st, reason: rsn, atMs });
  }
  return out;
}

export async function upsertUserNpcRelationship(
  targetUid: string,
  npcId: string,
  level: number,
  status: string,
  reason = '',
  previousHistory: NpcRelationshipHistoryEntry[] = [],
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar níveis de relacionamento.');
  }
  const safeUid = sanitizeRemoteId(targetUid);
  const safeNpcId = sanitizeRemoteId(npcId).slice(0, 64);
  if (!safeUid || !safeNpcId) {
    throw new Error('Jogador ou personagem inválido.');
  }
  const safeLevel = clamp(Math.round(level), 1, 10);
  const cleanStatus = (status || '').trim().slice(0, 32);
  const cleanReason = (reason || '').trim().slice(0, 120);
  const sanitizedPrev = sanitizeNpcRelHistory(previousHistory);
  const nextHistory: NpcRelationshipHistoryEntry[] = [
    {
      level: safeLevel,
      status: cleanStatus || 'Desconhecido',
      reason: cleanReason,
      atMs: Date.now(),
    },
    ...sanitizedPrev,
  ].slice(0, 5);

  const path = `users/${safeUid}/npcRelationships/${safeNpcId}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'npcRelationships', safeNpcId), {
      npcId: safeNpcId,
      targetUid: safeUid,
      level: safeLevel,
      status: cleanStatus,
      reason: cleanReason,
      history: nextHistory,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar o relacionamento.');
    }
  }
}

export async function fetchAllRegisteredUsers(
  maxUsers = 100,
): Promise<UserPresenceProfile[]> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    return [];
  }
  const path = 'users';
  try {
    const snap = await getDocs(
      query(collection(db, 'users'), orderBy('updatedAt', 'desc'), limit(maxUsers)),
    );
    return snap.docs.map((d) => d.data() as UserPresenceProfile);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível carregar as contas cadastradas.');
    }
  }
}

// ============================================================================
// Universe Campaign Tools: Clues Board, Interactive Map, Turn Order & Recap
// ============================================================================

export type RpgClueCategory = 'evidence' | 'note' | 'suspect' | 'location';

export interface RpgClueDoc {
  id: string;
  universeId: RpgUniverse;
  title: string;
  category: RpgClueCategory;
  description: string;
  imageUrl: string;
  revealed: boolean;
  createdByUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type RpgMapPinKind = 'campus' | 'danger' | 'clue' | 'safe';

export interface RpgMapPinDoc {
  id: string;
  universeId: RpgUniverse;
  title: string;
  description: string;
  x: number; // 0..1000 permille
  y: number; // 0..1000 permille
  color: string;
  kind: RpgMapPinKind;
  unlocked: boolean;
  updatedAt?: Timestamp;
}

export type RpgTurnKind = 'player' | 'enemy' | 'npc';

export interface RpgTurnEntry {
  id: string;
  name: string;
  kind: RpgTurnKind;
  initiative: number;
  note: string;
  defeated: boolean;
}

export interface RpgWorldStateDoc {
  universeId: RpgUniverse;
  recapEpisode: string;
  recapTitle: string;
  recapText: string;
  recapUpdatedAtMs: number;
  mapTitle: string;
  mapImageUrl: string;
  turnRound: number;
  turnActiveIndex: number;
  turnEntries: RpgTurnEntry[];
  seasonName?: string;
  requiredTemperature?: number;
  updatedByUid: string;
  updatedAt?: Timestamp;
}

export function createDefaultRpgWorldState(universeId: RpgUniverse): RpgWorldStateDoc {
  return {
    universeId,
    recapEpisode: '',
    recapTitle: '',
    recapText: '',
    recapUpdatedAtMs: 0,
    mapTitle:
      universeId === 'yellowjackets'
        ? 'Mapa do Acampamento'
        : universeId === 'scream'
          ? 'Mapa de Woodsboro'
          : 'Mapa do Internato',
    mapImageUrl: '',
    turnRound: 1,
    turnActiveIndex: 0,
    turnEntries: [],
    seasonName: universeId === 'yellowjackets' ? 'Outono' : '',
    requiredTemperature: universeId === 'yellowjackets' ? 20 : 0,
    updatedByUid: '',
  };
}

function sanitizeTurnEntries(raw: unknown): RpgTurnEntry[] {
  if (!Array.isArray(raw)) return [];
  const validKinds: RpgTurnKind[] = ['player', 'enemy', 'npc'];
  const out: RpgTurnEntry[] = [];
  for (let i = 0; i < raw.length && out.length < 16; i += 1) {
    const item = raw[i] as Partial<RpgTurnEntry> | null;
    if (!item || typeof item !== 'object') continue;
    const id = sanitizeRemoteId(typeof item.id === 'string' ? item.id : `turn_${i + 1}`).slice(0, 48);
    const name = (typeof item.name === 'string' ? item.name.trim() : '').slice(0, 60);
    if (!id || !name) continue;
    const kind: RpgTurnKind =
      item.kind && validKinds.includes(item.kind) ? item.kind : 'player';
    const initiative =
      typeof item.initiative === 'number' && Number.isFinite(item.initiative)
        ? clamp(Math.round(item.initiative), -99, 999)
        : 0;
    const note = (typeof item.note === 'string' ? item.note.trim() : '').slice(0, 80);
    const defeated = Boolean(item.defeated);
    out.push({ id, name, kind, initiative, note, defeated });
  }
  return out;
}

function parseRpgWorldState(
  universeId: RpgUniverse,
  raw: Partial<RpgWorldStateDoc> | undefined,
): RpgWorldStateDoc {
  const base = createDefaultRpgWorldState(universeId);
  if (!raw) return base;
  const entries = sanitizeTurnEntries(raw.turnEntries);
  const maxIdx = Math.max(0, entries.length - 1);
  return {
    universeId,
    recapEpisode: typeof raw.recapEpisode === 'string' ? raw.recapEpisode.slice(0, 32) : '',
    recapTitle: typeof raw.recapTitle === 'string' ? raw.recapTitle.slice(0, 80) : '',
    recapText: typeof raw.recapText === 'string' ? raw.recapText.slice(0, 1200) : '',
    recapUpdatedAtMs:
      typeof raw.recapUpdatedAtMs === 'number' && Number.isFinite(raw.recapUpdatedAtMs)
        ? Math.max(0, Math.round(raw.recapUpdatedAtMs))
        : 0,
    mapTitle:
      typeof raw.mapTitle === 'string' && raw.mapTitle.trim()
        ? raw.mapTitle.slice(0, 80)
        : base.mapTitle,
    mapImageUrl: safeHomeBgImageUrl(raw.mapImageUrl),
    turnRound:
      typeof raw.turnRound === 'number' && Number.isFinite(raw.turnRound)
        ? clamp(Math.round(raw.turnRound), 1, 999)
        : 1,
    turnActiveIndex:
      typeof raw.turnActiveIndex === 'number' && Number.isFinite(raw.turnActiveIndex)
        ? clamp(Math.round(raw.turnActiveIndex), 0, maxIdx)
        : 0,
    turnEntries: entries,
    seasonName:
      typeof raw.seasonName === 'string' && raw.seasonName.trim()
        ? raw.seasonName.trim().slice(0, 40)
        : base.seasonName,
    requiredTemperature:
      typeof raw.requiredTemperature === 'number' && Number.isFinite(raw.requiredTemperature)
        ? clamp(Math.round(raw.requiredTemperature), 0, 100)
        : base.requiredTemperature,
    updatedByUid: typeof raw.updatedByUid === 'string' ? raw.updatedByUid : '',
    updatedAt: raw.updatedAt,
  };
}

export function subscribeToRpgWorldState(
  universeId: RpgUniverse,
  enabled: boolean,
  onState: (state: RpgWorldStateDoc) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onState(createDefaultRpgWorldState(universeId));
    return () => {};
  }
  const path = `rpgWorlds/${universeId}`;
  return onSnapshot(
    doc(db, 'rpgWorlds', universeId),
    (snap) => {
      onState(
        parseRpgWorldState(
          universeId,
          snap.exists() ? (snap.data() as Partial<RpgWorldStateDoc>) : undefined,
        ),
      );
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function saveRpgWorldStatePartial(
  universeId: RpgUniverse,
  patch: Partial<
    Pick<
      RpgWorldStateDoc,
      | 'recapEpisode'
      | 'recapTitle'
      | 'recapText'
      | 'recapUpdatedAtMs'
      | 'mapTitle'
      | 'mapImageUrl'
      | 'turnRound'
      | 'turnActiveIndex'
      | 'turnEntries'
      | 'seasonName'
      | 'requiredTemperature'
    >
  >,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar os dados da campanha.');
  }
  const path = `rpgWorlds/${universeId}`;
  try {
    const snap = await getDoc(doc(db, 'rpgWorlds', universeId));
    const current = parseRpgWorldState(
      universeId,
      snap.exists() ? (snap.data() as Partial<RpgWorldStateDoc>) : undefined,
    );
    const nextEntries =
      patch.turnEntries !== undefined
        ? sanitizeTurnEntries(patch.turnEntries)
        : current.turnEntries;
    const maxIdx = Math.max(0, nextEntries.length - 1);
    const nextActiveIndex =
      patch.turnActiveIndex !== undefined
        ? clamp(Math.round(patch.turnActiveIndex), 0, maxIdx)
        : clamp(current.turnActiveIndex, 0, maxIdx);

    const trimmedMapUrl =
      patch.mapImageUrl !== undefined ? patch.mapImageUrl.trim() : current.mapImageUrl;
    const nextMapUrl = trimmedMapUrl ? safeHomeBgImageUrl(trimmedMapUrl) : '';
    if (patch.mapImageUrl !== undefined && trimmedMapUrl && !nextMapUrl) {
      throw new Error('Imagem de mapa inválida ou muito grande.');
    }

    const nextSeasonName = (
      patch.seasonName !== undefined ? patch.seasonName : current.seasonName || ''
    )
      .trim()
      .slice(0, 40);
    const nextRequiredTemperature = clamp(
      Math.round(
        Number(
          patch.requiredTemperature !== undefined
            ? patch.requiredTemperature
            : current.requiredTemperature ?? 20,
        ),
      ),
      0,
      100,
    );

    await setDoc(doc(db, 'rpgWorlds', universeId), {
      universeId,
      recapEpisode: (patch.recapEpisode ?? current.recapEpisode).trim().slice(0, 32),
      recapTitle: (patch.recapTitle ?? current.recapTitle).trim().slice(0, 80),
      recapText: (patch.recapText ?? current.recapText).trim().slice(0, 1200),
      recapUpdatedAtMs:
        patch.recapUpdatedAtMs !== undefined
          ? Math.max(0, Math.round(patch.recapUpdatedAtMs))
          : current.recapUpdatedAtMs,
      mapTitle:
        (patch.mapTitle ?? current.mapTitle).trim().slice(0, 80) ||
        createDefaultRpgWorldState(universeId).mapTitle,
      mapImageUrl: nextMapUrl,
      turnRound: clamp(Math.round(patch.turnRound ?? current.turnRound), 1, 999),
      turnActiveIndex: nextActiveIndex,
      turnEntries: nextEntries,
      seasonName: nextSeasonName,
      requiredTemperature: nextRequiredTemperature,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar os dados da campanha.');
    }
  }
}

export function subscribeToRpgClues(
  universeId: RpgUniverse,
  isAdmin: boolean,
  enabled: boolean,
  onClues: (clues: RpgClueDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onClues([]);
    return () => {};
  }
  const path = `rpgWorlds/${universeId}/clues`;
  const q = isAdmin
    ? query(collection(db, 'rpgWorlds', universeId, 'clues'), limit(80))
    : query(
        collection(db, 'rpgWorlds', universeId, 'clues'),
        where('revealed', '==', true),
        limit(80),
      );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as RpgClueDoc)
        .sort((a, b) => {
          const at = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bt = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onClues(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertRpgClue(
  universeId: RpgUniverse,
  payload: {
    id?: string;
    title: string;
    category: RpgClueCategory;
    description: string;
    imageUrl?: string;
    revealed: boolean;
    existingCreatedByUid?: string;
    existingCreatedAt?: Timestamp;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode gerenciar pistas.');
  }
  const clueId = sanitizeRemoteId(
    payload.id || `clue_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const title = payload.title.trim().slice(0, 80);
  if (!title) throw new Error('Informe o título da pista.');
  const validCategories: RpgClueCategory[] = ['evidence', 'note', 'suspect', 'location'];
  const category = validCategories.includes(payload.category) ? payload.category : 'evidence';
  const rawImg = (payload.imageUrl || '').trim();
  const safeImg = rawImg ? safeProfilePhotoUrl(rawImg) : '';
  if (rawImg && !safeImg) {
    throw new Error('Imagem da pista inválida ou muito grande.');
  }
  const path = `rpgWorlds/${universeId}/clues/${clueId}`;
  try {
    await setDoc(doc(db, 'rpgWorlds', universeId, 'clues', clueId), {
      id: clueId,
      universeId,
      title,
      category,
      description: payload.description.trim().slice(0, 800),
      imageUrl: safeImg,
      revealed: Boolean(payload.revealed),
      createdByUid: payload.existingCreatedByUid || user.uid,
      createdAt: payload.existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clueId;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar a pista.');
    }
  }
  return clueId;
}

export async function deleteRpgClue(universeId: RpgUniverse, clueId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir pistas.');
  }
  const safeId = sanitizeRemoteId(clueId);
  const path = `rpgWorlds/${universeId}/clues/${safeId}`;
  try {
    await deleteDoc(doc(db, 'rpgWorlds', universeId, 'clues', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToRpgMapPins(
  universeId: RpgUniverse,
  isAdmin: boolean,
  enabled: boolean,
  onPins: (pins: RpgMapPinDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onPins([]);
    return () => {};
  }
  const path = `rpgWorlds/${universeId}/mapPins`;
  const q = isAdmin
    ? query(collection(db, 'rpgWorlds', universeId, 'mapPins'), limit(60))
    : query(
        collection(db, 'rpgWorlds', universeId, 'mapPins'),
        where('unlocked', '==', true),
        limit(60),
      );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as RpgMapPinDoc)
        .sort((a, b) => a.title.localeCompare(b.title));
      onPins(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertRpgMapPin(
  universeId: RpgUniverse,
  payload: {
    id?: string;
    title: string;
    description: string;
    x: number;
    y: number;
    color: string;
    kind: RpgMapPinKind;
    unlocked: boolean;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar pontos do mapa.');
  }
  const pinId = sanitizeRemoteId(
    payload.id || `pin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const title = payload.title.trim().slice(0, 60);
  if (!title) throw new Error('Informe o nome do local no mapa.');
  const validKinds: RpgMapPinKind[] = ['campus', 'danger', 'clue', 'safe'];
  const kind = validKinds.includes(payload.kind) ? payload.kind : 'campus';
  const cleanColor = safeHexColorOptional(payload.color) || '#f59e0b';
  const path = `rpgWorlds/${universeId}/mapPins/${pinId}`;
  try {
    await setDoc(doc(db, 'rpgWorlds', universeId, 'mapPins', pinId), {
      id: pinId,
      universeId,
      title,
      description: payload.description.trim().slice(0, 400),
      x: clamp(Math.round(payload.x), 0, 1000),
      y: clamp(Math.round(payload.y), 0, 1000),
      color: cleanColor,
      kind,
      unlocked: Boolean(payload.unlocked),
      updatedAt: serverTimestamp(),
    });
    return pinId;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar o ponto no mapa.');
    }
  }
  return pinId;
}

export async function deleteRpgMapPin(universeId: RpgUniverse, pinId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir pontos do mapa.');
  }
  const safeId = sanitizeRemoteId(pinId);
  const path = `rpgWorlds/${universeId}/mapPins/${safeId}`;
  try {
    await deleteDoc(doc(db, 'rpgWorlds', universeId, 'mapPins', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// 1) Sistema de Missões e Recompensas (Quests per Universe)
// ============================================================================

export type RpgQuestKind = 'main' | 'side';
export type RpgQuestStatus = 'active' | 'completed' | 'failed';

export interface RpgQuestDoc {
  id: string;
  universeId: RpgUniverse;
  title: string;
  description: string;
  kind: RpgQuestKind;
  status: RpgQuestStatus;
  revealed: boolean;
  rewardMoney: number;
  rewardFame: number;
  rewardItemName: string;
  rewardNote: string;
  createdByUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function subscribeToRpgQuests(
  universeId: RpgUniverse,
  isAdmin: boolean,
  enabled: boolean,
  onQuests: (quests: RpgQuestDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onQuests([]);
    return () => {};
  }
  const path = `rpgWorlds/${universeId}/quests`;
  const q = isAdmin
    ? query(collection(db, 'rpgWorlds', universeId, 'quests'), limit(80))
    : query(
        collection(db, 'rpgWorlds', universeId, 'quests'),
        where('revealed', '==', true),
        limit(80),
      );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as RpgQuestDoc)
        .sort((a, b) => {
          const orderRank = (s: RpgQuestStatus) => (s === 'active' ? 0 : s === 'completed' ? 1 : 2);
          const diff = orderRank(a.status) - orderRank(b.status);
          if (diff !== 0) return diff;
          const at = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bt = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onQuests(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertRpgQuest(
  universeId: RpgUniverse,
  payload: {
    id?: string;
    title: string;
    description: string;
    kind: RpgQuestKind;
    status: RpgQuestStatus;
    revealed: boolean;
    rewardMoney: number;
    rewardFame: number;
    rewardItemName?: string;
    rewardNote?: string;
    existingCreatedByUid?: string;
    existingCreatedAt?: Timestamp;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode gerenciar missões.');
  }
  const questId = sanitizeRemoteId(
    payload.id || `quest_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const title = payload.title.trim().slice(0, 80);
  if (!title) throw new Error('Informe o título da missão.');
  const kind: RpgQuestKind = payload.kind === 'side' ? 'side' : 'main';
  const validStatuses: RpgQuestStatus[] = ['active', 'completed', 'failed'];
  const status: RpgQuestStatus = validStatuses.includes(payload.status) ? payload.status : 'active';
  const path = `rpgWorlds/${universeId}/quests/${questId}`;
  try {
    await setDoc(doc(db, 'rpgWorlds', universeId, 'quests', questId), {
      id: questId,
      universeId,
      title,
      description: payload.description.trim().slice(0, 800),
      kind,
      status,
      revealed: Boolean(payload.revealed),
      rewardMoney: clamp(Math.round(payload.rewardMoney || 0), 0, 99999),
      rewardFame: clamp(Math.round(payload.rewardFame || 0), 0, 99999),
      rewardItemName: (payload.rewardItemName || '').trim().slice(0, 60),
      rewardNote: (payload.rewardNote || '').trim().slice(0, 120),
      createdByUid: payload.existingCreatedByUid || user.uid,
      createdAt: payload.existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return questId;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar a missão.');
    }
  }
  return questId;
}

export async function deleteRpgQuest(universeId: RpgUniverse, questId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir missões.');
  }
  const safeId = sanitizeRemoteId(questId);
  const path = `rpgWorlds/${universeId}/quests/${safeId}`;
  try {
    await deleteDoc(doc(db, 'rpgWorlds', universeId, 'quests', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function completeQuestAndRewardCharacters(params: {
  universeId: RpgUniverse;
  questId: string;
  partyId?: string;
  targetCharIds: string[];
}): Promise<{ questTitle: string; rewardedCount: number; rewardMoney: number; rewardFame: number }> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode concluir missões e entregar recompensas.');
  }
  const safeQuestId = sanitizeRemoteId(params.questId);
  const safePartyId = params.partyId ? sanitizeRemoteId(params.partyId) : '';
  const uniqueCharIds = Array.from(
    new Set(params.targetCharIds.map((c) => sanitizeRemoteId(c)).filter(Boolean)),
  ).slice(0, 12);

  const questRef = doc(db, 'rpgWorlds', params.universeId, 'quests', safeQuestId);
  const path = `rpgWorlds/${params.universeId}/quests/${safeQuestId}`;
  try {
    const result = await runTransaction(db, async (tx) => {
      const questSnap = await tx.get(questRef);
      if (!questSnap.exists()) {
        throw new Error('Missão não encontrada.');
      }
      const quest = questSnap.data() as RpgQuestDoc;
      const charDocs: Array<{ ref: ReturnType<typeof doc>; data: LiveLobbyCharacter }> = [];
      if (safePartyId && uniqueCharIds.length > 0 && (quest.rewardMoney > 0 || quest.rewardFame > 0)) {
        for (const cid of uniqueCharIds) {
          const cRef = doc(db, 'parties', safePartyId, 'characters', cid);
          const cSnap = await tx.get(cRef);
          if (cSnap.exists()) {
            charDocs.push({ ref: cRef, data: cSnap.data() as LiveLobbyCharacter });
          }
        }
      }

      tx.update(questRef, {
        status: 'completed',
        revealed: true,
        updatedAt: serverTimestamp(),
      });

      for (const entry of charDocs) {
        const nextMoney = clamp((entry.data.money ?? 0) + (quest.rewardMoney || 0), -999999, 999999);
        const nextFame = clamp((entry.data.fame ?? 0) + (quest.rewardFame || 0), -999999, 999999);
        tx.update(entry.ref, {
          money: nextMoney,
          fame: nextFame,
          updatedAt: serverTimestamp(),
        });
      }

      return {
        questTitle: quest.title,
        rewardedCount: charDocs.length,
        rewardMoney: quest.rewardMoney || 0,
        rewardFame: quest.rewardFame || 0,
      };
    });
    return result;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível concluir a missão.');
    }
    throw error;
  }
}

// ============================================================================
// 2) Cartas de Evento Aleatório ao Vivo (Deck + Live Party Broadcast)
// ============================================================================

export interface RpgEventCardDoc {
  id: string;
  universeId: RpgUniverse;
  title: string;
  category: EventCardCategory;
  description: string;
  color: string;
  createdByUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function subscribeToRpgEventCards(
  universeId: RpgUniverse,
  enabled: boolean,
  onCards: (cards: RpgEventCardDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onCards([]);
    return () => {};
  }
  const path = `rpgWorlds/${universeId}/eventCards`;
  return onSnapshot(
    query(collection(db, 'rpgWorlds', universeId, 'eventCards'), limit(80)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as RpgEventCardDoc)
        .sort((a, b) => {
          const at = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bt = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
      onCards(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertRpgEventCard(
  universeId: RpgUniverse,
  payload: {
    id?: string;
    title: string;
    category: EventCardCategory;
    description: string;
    color: string;
    existingCreatedByUid?: string;
    existingCreatedAt?: Timestamp;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode gerenciar o baralho de eventos.');
  }
  const cardId = sanitizeRemoteId(
    payload.id || `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const title = payload.title.trim().slice(0, 80);
  if (!title) throw new Error('Informe o título da carta.');
  const validCategories: EventCardCategory[] = ['weather', 'combat', 'mystery', 'reward', 'twist'];
  const category = validCategories.includes(payload.category) ? payload.category : 'twist';
  const cleanColor = safeHexColorOptional(payload.color) || '#f59e0b';
  const path = `rpgWorlds/${universeId}/eventCards/${cardId}`;
  try {
    await setDoc(doc(db, 'rpgWorlds', universeId, 'eventCards', cardId), {
      id: cardId,
      universeId,
      title,
      category,
      description: payload.description.trim().slice(0, 320),
      color: cleanColor,
      createdByUid: payload.existingCreatedByUid || user.uid,
      createdAt: payload.existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cardId;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar a carta.');
    }
  }
  return cardId;
}

export async function deleteRpgEventCard(universeId: RpgUniverse, cardId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir cartas.');
  }
  const safeId = sanitizeRemoteId(cardId);
  const path = `rpgWorlds/${universeId}/eventCards/${safeId}`;
  try {
    await deleteDoc(doc(db, 'rpgWorlds', universeId, 'eventCards', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function triggerPartyEventCard(
  partyId: string,
  card: {
    title: string;
    category: EventCardCategory;
    description: string;
    color: string;
  },
  currentSeq?: number,
): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode sortear cartas ao vivo.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const path = `parties/${safePartyId}`;
  try {
    const nextSeq = await runTransaction(db, async (tx) => {
      const partyRef = doc(db, 'parties', safePartyId);
      const snap = await tx.get(partyRef);
      if (!snap.exists()) {
        throw new Error('Mesa ao vivo não encontrada.');
      }
      const existingSeq =
        typeof snap.data()?.liveEventCardSeq === 'number'
          ? snap.data().liveEventCardSeq
          : currentSeq || 0;
      const computed = Math.min(1000000, Math.max(1, existingSeq + 1));
      tx.update(partyRef, {
        liveEventCardSeq: computed,
        liveEventCardTitle: card.title.trim().slice(0, 80) || 'Evento Inesperado',
        liveEventCardCategory: card.category || 'twist',
        liveEventCardDesc: card.description.trim().slice(0, 320),
        liveEventCardColor: safeHexColorOptional(card.color) || '#f59e0b',
        updatedAt: serverTimestamp(),
      });
      return computed;
    });
    return nextSeq;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível revelar a carta na mesa.');
    }
    throw error;
  }
}

// ============================================================================
// 3) Linha do Tempo Automática da Sessão (Timeline)
// ============================================================================

export interface PartyTimelineEntryDoc {
  id: string;
  partyId: string;
  category: TimelineCategory;
  title: string;
  detail: string;
  actorName: string;
  actorUid: string;
  accentColor: string;
  createdAt?: Timestamp;
}

export function subscribeToPartyTimeline(
  partyId: string | null,
  enabled: boolean,
  onEntries: (entries: PartyTimelineEntryDoc[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!partyId || !enabled) {
    onEntries([]);
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const path = `parties/${safePartyId}/timeline`;
  const q = query(
    collection(db, 'parties', safePartyId, 'timeline'),
    orderBy('createdAt', 'desc'),
    limit(60),
  );
  return onSnapshot(
    q,
    (snap) => {
      onEntries(snap.docs.map((d) => d.data() as PartyTimelineEntryDoc));
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function addPartyTimelineEntry(
  partyId: string,
  payload: {
    category: TimelineCategory;
    title: string;
    detail: string;
    actorName?: string;
    accentColor?: string;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const entryId = sanitizeRemoteId(
    `tl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const validCategories: TimelineCategory[] = ['dice', 'quest', 'event', 'trade', 'status', 'social'];
  const category = validCategories.includes(payload.category) ? payload.category : 'event';
  const title = payload.title.trim().slice(0, 80);
  if (!title) return;
  const actorName =
    (payload.actorName || user.displayName || user.email?.split('@')[0] || 'Jogador')
      .trim()
      .slice(0, 80) || 'Jogador';
  const accentColor = safeHexColorOptional(payload.accentColor || '') || '';
  const path = `parties/${safePartyId}/timeline/${entryId}`;
  try {
    await setDoc(doc(db, 'parties', safePartyId, 'timeline', entryId), {
      id: entryId,
      partyId: safePartyId,
      category,
      title,
      detail: payload.detail.trim().slice(0, 240),
      actorName,
      actorUid: user.uid,
      accentColor,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Timeline logging is non-blocking auxiliary telemetry; swallow transient rule skips quietly
    console.warn('Timeline entry skipped:', path, error);
  }
}

export async function clearPartyTimeline(partyId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const snap = await getDocs(query(collection(db, 'parties', safePartyId, 'timeline'), limit(60)));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

// ============================================================================
// 4) Baú do Grupo & Trocas entre Jogadores (Atomic Vault + Trade Offers)
// ============================================================================

export interface PartyVaultConfigDoc {
  goldBalance: number;
  lastActorUid: string;
  lastActorName: string;
  lastTxCharId: string;
  updatedAt?: Timestamp;
}

export interface PartyVaultItemDoc {
  id: string;
  partyId: string;
  name: string;
  quantity: number;
  weight: number;
  description: string;
  addedByUid: string;
  addedByName: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type TradeOfferStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface PartyTradeOfferDoc {
  id: string;
  partyId: string;
  fromUid: string;
  fromCharId: string;
  fromName: string;
  toUid: string;
  toCharId: string;
  toName: string;
  offerMoney: number;
  itemName: string;
  itemQty: number;
  itemDesc: string;
  status: TradeOfferStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function subscribeToPartyVaultConfig(
  partyId: string | null,
  enabled: boolean,
  onConfig: (cfg: PartyVaultConfigDoc) => void,
) {
  if (!partyId || !enabled) {
    onConfig({ goldBalance: 0, lastActorUid: '', lastActorName: '', lastTxCharId: '' });
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  return onSnapshot(
    doc(db, 'parties', safePartyId, 'vaultConfig', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onConfig({ goldBalance: 0, lastActorUid: '', lastActorName: '', lastTxCharId: '' });
        return;
      }
      const d = snap.data() as Partial<PartyVaultConfigDoc>;
      onConfig({
        goldBalance: typeof d.goldBalance === 'number' ? Math.max(0, Math.round(d.goldBalance)) : 0,
        lastActorUid: typeof d.lastActorUid === 'string' ? d.lastActorUid : '',
        lastActorName: typeof d.lastActorName === 'string' ? d.lastActorName : '',
        lastTxCharId: typeof d.lastTxCharId === 'string' ? d.lastTxCharId : '',
        updatedAt: d.updatedAt,
      });
    },
    () => {
      onConfig({ goldBalance: 0, lastActorUid: '', lastActorName: '', lastTxCharId: '' });
    },
  );
}

export function subscribeToPartyVaultItems(
  partyId: string | null,
  enabled: boolean,
  onItems: (items: PartyVaultItemDoc[]) => void,
) {
  if (!partyId || !enabled) {
    onItems([]);
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  return onSnapshot(
    query(collection(db, 'parties', safePartyId, 'vaultItems'), limit(80)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PartyVaultItemDoc)
        .sort((a, b) => a.name.localeCompare(b.name));
      onItems(list);
    },
    () => onItems([]),
  );
}

export function subscribeToPartyTradeOffers(
  partyId: string | null,
  currentUid: string | null,
  isPartyAdmin: boolean,
  enabled: boolean,
  onTrades: (trades: PartyTradeOfferDoc[]) => void,
) {
  if (!partyId || !currentUid || !enabled) {
    onTrades([]);
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  if (isPartyAdmin) {
    return onSnapshot(
      query(collection(db, 'parties', safePartyId, 'tradeOffers'), limit(60)),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as PartyTradeOfferDoc)
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        onTrades(list);
      },
      () => onTrades([]),
    );
  }
  // Merge incoming and outgoing offers for regular participants to satisfy Firestore security rules list query
  let incomingList: PartyTradeOfferDoc[] = [];
  let outgoingList: PartyTradeOfferDoc[] = [];
  const emit = () => {
    const merged = new Map<string, PartyTradeOfferDoc>();
    incomingList.forEach((t) => merged.set(t.id, t));
    outgoingList.forEach((t) => merged.set(t.id, t));
    const sorted = Array.from(merged.values()).sort(
      (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
    onTrades(sorted);
  };
  const unsubIn = onSnapshot(
    query(
      collection(db, 'parties', safePartyId, 'tradeOffers'),
      where('toUid', '==', currentUid),
      limit(30),
    ),
    (snap) => {
      incomingList = snap.docs.map((d) => d.data() as PartyTradeOfferDoc);
      emit();
    },
    () => {},
  );
  const unsubOut = onSnapshot(
    query(
      collection(db, 'parties', safePartyId, 'tradeOffers'),
      where('fromUid', '==', currentUid),
      limit(30),
    ),
    (snap) => {
      outgoingList = snap.docs.map((d) => d.data() as PartyTradeOfferDoc);
      emit();
    },
    () => {},
  );
  return () => {
    unsubIn();
    unsubOut();
  };
}

export async function depositVaultGold(
  partyId: string,
  charId: string,
  amount: number,
  actorName: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para usar o Baú do Grupo.');
  const cleanAmount = Math.round(amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error('Informe uma quantia válida maior que zero.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const charRef = doc(db, 'parties', safePartyId, 'characters', safeCharId);
  const vaultRef = doc(db, 'parties', safePartyId, 'vaultConfig', 'main');
  try {
    await runTransaction(db, async (tx) => {
      const [charSnap, vaultSnap] = await Promise.all([tx.get(charRef), tx.get(vaultRef)]);
      if (!charSnap.exists()) throw new Error('Ficha do personagem não encontrada no Lobby.');
      const cData = charSnap.data() as LiveLobbyCharacter;
      const currentMoney = cData.money ?? 0;
      if (currentMoney < cleanAmount) {
        throw new Error('Ouro insuficiente na carteira do personagem.');
      }
      const prevGold = vaultSnap.exists()
        ? Math.max(0, Number(vaultSnap.data()?.goldBalance ?? 0))
        : 0;
      tx.update(charRef, {
        money: currentMoney - cleanAmount,
        lastTxId: 'vault',
        updatedAt: serverTimestamp(),
      });
      tx.set(vaultRef, {
        goldBalance: Math.min(9999999, prevGold + cleanAmount),
        lastActorUid: user.uid,
        lastActorName: actorName.trim().slice(0, 80) || 'Jogador',
        lastTxCharId: safeCharId,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível depositar no Baú do Grupo.');
  }
}

export async function withdrawVaultGold(
  partyId: string,
  charId: string,
  amount: number,
  actorName: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para retirar do Baú do Grupo.');
  const cleanAmount = Math.round(amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error('Informe uma quantia válida maior que zero.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const charRef = doc(db, 'parties', safePartyId, 'characters', safeCharId);
  const vaultRef = doc(db, 'parties', safePartyId, 'vaultConfig', 'main');
  try {
    await runTransaction(db, async (tx) => {
      const [charSnap, vaultSnap] = await Promise.all([tx.get(charRef), tx.get(vaultRef)]);
      if (!charSnap.exists()) throw new Error('Ficha do personagem não encontrada no Lobby.');
      if (!vaultSnap.exists()) throw new Error('O Baú do Grupo ainda está vazio.');
      const prevGold = Math.max(0, Number(vaultSnap.data()?.goldBalance ?? 0));
      if (prevGold < cleanAmount) {
        throw new Error('Ouro insuficiente no Baú do Grupo.');
      }
      const cData = charSnap.data() as LiveLobbyCharacter;
      const currentMoney = cData.money ?? 0;
      tx.update(charRef, {
        money: Math.min(999999, currentMoney + cleanAmount),
        lastTxId: 'vault',
        updatedAt: serverTimestamp(),
      });
      tx.set(vaultRef, {
        goldBalance: prevGold - cleanAmount,
        lastActorUid: user.uid,
        lastActorName: actorName.trim().slice(0, 80) || 'Jogador',
        lastTxCharId: safeCharId,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível retirar do Baú do Grupo.');
  }
}

export async function adjustVaultGoldAsGm(
  partyId: string,
  newGoldBalance: number,
  actorName: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode ajustar diretamente o ouro do baú.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const cleanGold = clamp(Math.round(newGoldBalance), 0, 9999999);
  await setDoc(doc(db, 'parties', safePartyId, 'vaultConfig', 'main'), {
    goldBalance: cleanGold,
    lastActorUid: user.uid,
    lastActorName: actorName.trim().slice(0, 80) || 'Mestre',
    lastTxCharId: '',
    updatedAt: serverTimestamp(),
  });
}

export async function depositVaultItem(
  partyId: string,
  payload: {
    name: string;
    quantity: number;
    weight?: number;
    description?: string;
    addedByName: string;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para guardar itens no Baú.');
  const safePartyId = sanitizeRemoteId(partyId);
  const name = payload.name.trim().slice(0, 60);
  if (!name) throw new Error('Informe o nome do item.');
  const itemId = sanitizeRemoteId(
    `vitem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const path = `parties/${safePartyId}/vaultItems/${itemId}`;
  try {
    await setDoc(doc(db, 'parties', safePartyId, 'vaultItems', itemId), {
      id: itemId,
      partyId: safePartyId,
      name,
      quantity: clamp(Math.round(payload.quantity || 1), 1, 999),
      weight: clampWeight(payload.weight ?? 0),
      description: (payload.description || '').trim().slice(0, 300),
      addedByUid: user.uid,
      addedByName: payload.addedByName.trim().slice(0, 80) || 'Jogador',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível guardar o item no baú.');
  }
}

export async function takeVaultItem(
  partyId: string,
  item: PartyVaultItemDoc,
  takeQty: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para pegar itens do Baú.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeItemId = sanitizeRemoteId(item.id);
  const qty = clamp(Math.round(takeQty || 1), 1, item.quantity);
  const ref = doc(db, 'parties', safePartyId, 'vaultItems', safeItemId);
  try {
    if (qty >= item.quantity) {
      await deleteDoc(ref);
    } else {
      await updateDoc(ref, {
        quantity: item.quantity - qty,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível retirar o item do baú.');
  }
}

export async function createTradeOffer(
  partyId: string,
  payload: {
    fromCharId: string;
    fromName: string;
    toUid: string;
    toCharId: string;
    toName: string;
    offerMoney: number;
    itemName?: string;
    itemQty?: number;
    itemDesc?: string;
  },
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para enviar uma proposta de troca.');
  const safePartyId = sanitizeRemoteId(partyId);
  const tradeId = sanitizeRemoteId(
    `trade_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  ).slice(0, 80);
  const offerMoney = clamp(Math.round(payload.offerMoney || 0), 0, 99999);
  const itemName = (payload.itemName || '').trim().slice(0, 60);
  const itemQty = itemName ? clamp(Math.round(payload.itemQty || 1), 1, 999) : 0;
  if (offerMoney <= 0 && (!itemName || itemQty <= 0)) {
    throw new Error('Inclua ouro ou um item na troca.');
  }
  const path = `parties/${safePartyId}/tradeOffers/${tradeId}`;
  try {
    await setDoc(doc(db, 'parties', safePartyId, 'tradeOffers', tradeId), {
      id: tradeId,
      partyId: safePartyId,
      fromUid: user.uid,
      fromCharId: sanitizeRemoteId(payload.fromCharId),
      fromName: payload.fromName.trim().slice(0, 60) || 'Remetente',
      toUid: sanitizeRemoteId(payload.toUid),
      toCharId: sanitizeRemoteId(payload.toCharId),
      toName: payload.toName.trim().slice(0, 60) || 'Destinatário',
      offerMoney,
      itemName,
      itemQty,
      itemDesc: (payload.itemDesc || '').trim().slice(0, 240),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return tradeId;
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível enviar a proposta de troca.');
  }
}

export async function acceptTradeOffer(
  partyId: string,
  tradeId: string,
): Promise<PartyTradeOfferDoc> {
  const user = auth.currentUser;
  if (!user) throw new Error('Faça login para aceitar a troca.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeTradeId = sanitizeRemoteId(tradeId);
  const tradeRef = doc(db, 'parties', safePartyId, 'tradeOffers', safeTradeId);
  try {
    const acceptedTrade = await runTransaction(db, async (tx) => {
      const tradeSnap = await tx.get(tradeRef);
      if (!tradeSnap.exists()) throw new Error('Proposta de troca não encontrada.');
      const tData = tradeSnap.data() as PartyTradeOfferDoc;
      if (tData.status !== 'pending') {
        throw new Error('Esta proposta já foi finalizada.');
      }

      if (tData.offerMoney > 0) {
        const fromCharRef = doc(db, 'parties', safePartyId, 'characters', tData.fromCharId);
        const toCharRef = doc(db, 'parties', safePartyId, 'characters', tData.toCharId);
        const [fromSnap, toSnap] = await Promise.all([tx.get(fromCharRef), tx.get(toCharRef)]);
        if (!fromSnap.exists() || !toSnap.exists()) {
          throw new Error('Personagens da troca não estão mais no Lobby.');
        }
        const fromMoney = (fromSnap.data() as LiveLobbyCharacter).money ?? 0;
        const toMoney = (toSnap.data() as LiveLobbyCharacter).money ?? 0;
        if (fromMoney < tData.offerMoney) {
          throw new Error(`${tData.fromName} não tem mais $ ${tData.offerMoney} disponível.`);
        }
        tx.update(fromCharRef, {
          money: fromMoney - tData.offerMoney,
          lastTxId: safeTradeId,
          updatedAt: serverTimestamp(),
        });
        tx.update(toCharRef, {
          money: Math.min(999999, toMoney + tData.offerMoney),
          lastTxId: safeTradeId,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(tradeRef, {
        status: 'accepted',
        updatedAt: serverTimestamp(),
      });
      return { ...tData, status: 'accepted' as const };
    });
    return acceptedTrade;
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível concluir a troca.');
  }
}

export async function declineOrCancelTradeOffer(
  partyId: string,
  tradeId: string,
  nextStatus: 'declined' | 'cancelled',
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const safeTradeId = sanitizeRemoteId(tradeId);
  try {
    await updateDoc(doc(db, 'parties', safePartyId, 'tradeOffers', safeTradeId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw toReadableServiceError(error, 'Não foi possível atualizar a proposta.');
  }
}

// ============================================================================
// 5) Conquistas e Medalhas no Perfil (User Achievements + GM Medals)
// ============================================================================

export interface UserAchievementDoc {
  id: string;
  uid: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  color: string;
  grantedByUid: string;
  unlockedAt?: Timestamp;
}

export function subscribeToUserAchievements(
  uid: string | null,
  enabled: boolean,
  onAchievements: (items: UserAchievementDoc[]) => void,
) {
  if (!uid || !enabled) {
    onAchievements([]);
    return () => {};
  }
  const safeUid = sanitizeRemoteId(uid);
  return onSnapshot(
    query(collection(db, 'users', safeUid, 'achievements'), limit(60)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as UserAchievementDoc)
        .sort((a, b) => (b.unlockedAt?.toMillis?.() ?? 0) - (a.unlockedAt?.toMillis?.() ?? 0));
      onAchievements(list);
    },
    () => onAchievements([]),
  );
}

const sessionAwardedAchievementsCache = new Set<string>();

export async function unlockStandardAchievement(achievementId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  const def = ACHIEVEMENT_BY_ID[achievementId];
  if (!def || def.category === 'gm') return false;
  const cacheKey = `${user.uid}::${def.id}`;
  if (sessionAwardedAchievementsCache.has(cacheKey)) return false;
  sessionAwardedAchievementsCache.add(cacheKey);
  const ref = doc(db, 'users', user.uid, 'achievements', def.id);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) return false;
    await setDoc(ref, {
      id: def.id,
      uid: user.uid,
      title: def.title,
      description: def.description,
      category: def.category,
      icon: def.icon,
      color: def.color,
      grantedByUid: user.uid,
      unlockedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    sessionAwardedAchievementsCache.delete(cacheKey);
    console.warn('Achievement unlock skipped:', error);
    return false;
  }
}

export async function grantGmAchievement(
  targetUid: string,
  payload: {
    id: string;
    title: string;
    description: string;
    icon: string;
    color: string;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode conceder medalhas especiais.');
  }
  const safeTargetUid = sanitizeRemoteId(targetUid);
  const safeId = sanitizeRemoteId(payload.id).slice(0, 80);
  if (!safeTargetUid || !safeId) throw new Error('Jogador inválido.');
  await setDoc(doc(db, 'users', safeTargetUid, 'achievements', safeId), {
    id: safeId,
    uid: safeTargetUid,
    title: payload.title.trim().slice(0, 60) || 'Medalha do Mestre',
    description: payload.description.trim().slice(0, 200) || 'Reconhecimento oficial do Mestre.',
    category: 'gm',
    icon: payload.icon.trim().slice(0, 32) || 'star',
    color: safeHexColorOptional(payload.color) || '#c084fc',
    grantedByUid: user.uid,
    unlockedAt: serverTimestamp(),
  });
}

export async function revokeUserAchievement(targetUid: string, achievementId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode remover medalhas.');
  }
  await deleteDoc(
    doc(db, 'users', sanitizeRemoteId(targetUid), 'achievements', sanitizeRemoteId(achievementId)),
  );
}

// ============================================================================
// 8) Sistema Yellowjackets (Catálogo Editável, Mochilas, Cozinha, Construções e Traumas)
// ============================================================================

export type {
  YellowjacketsCatalogKind,
  YellowjacketsCraftKind,
  YellowjacketsRequirement,
  YjClothingSlot,
} from '../data/yellowjacketsDefaults';

export interface YellowjacketsCatalogEntry {
  id: string;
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
  clothingSlot?: YjClothingSlot | '';
  warmthBonus?: number;
  yjClassId?: YjClassId | '';
  attributeCode?: string;
  hiveLevel?: number;
  hiveSide?: 'left' | 'right' | '';
  skillCost?: number;
  skillCurrency?: 'money' | 'fame';
  maxPlayers?: number;
  deleted?: boolean;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type YjBackpackCategory = 'resource' | 'food' | 'weapon' | 'item' | 'clothing';

export interface YjBackpackItem {
  id: string;
  name: string;
  quantity: number;
  category: YjBackpackCategory;
  imageUrl: string;
  notes: string;
  clothingSlot?: YjClothingSlot | '';
  warmthBonus?: number;
  craftedFromSewing?: boolean;
  catalogId?: string;
}

export interface YjEquippedSlotEntry {
  itemId: string;
  name: string;
  slot: YjClothingSlot;
  warmthBonus: number;
  imageUrl: string;
  catalogId: string;
  craftedFromSewing: true;
}

export type YjEquippedClothingMap = Partial<Record<YjClothingSlot, YjEquippedSlotEntry | null>>;

export interface YjBackpackDoc {
  charId: string;
  partyId: string;
  items: YjBackpackItem[];
  equippedClothing?: YjEquippedClothingMap;
  updatedAt?: Timestamp;
}

export interface YjBuildingDoc {
  id: string;
  partyId: string;
  catalogId: string;
  name: string;
  description: string;
  imageUrl: string;
  builtCount: number;
  builtByUid: string;
  builtByName: string;
  updatedAt?: Timestamp;
}

export interface YjTraumaDoc {
  charId: string;
  partyId: string;
  traumaId: string;
  title: string;
  description: string;
  effect: string;
  imageUrl: string;
  assignedByUid: string;
  updatedAt?: Timestamp;
}

const VALID_YJ_KINDS: YellowjacketsCatalogKind[] = [
  'class',
  'animal',
  'material',
  'weapon',
  'item',
  'recipe',
  'building',
  'sewing',
  'mechanic',
  'trauma',
  'skill',
  'hive_skill',
];

const VALID_YJ_BACKPACK_CATEGORIES: YjBackpackCategory[] = [
  'resource',
  'food',
  'weapon',
  'item',
  'clothing',
];

const VALID_YJ_CLOTHING_SLOTS: YjClothingSlot[] = ['head', 'torso', 'legs', 'feet', 'accessory'];

function sanitizeYjClothingSlot(raw: unknown): YjClothingSlot | '' {
  return typeof raw === 'string' && VALID_YJ_CLOTHING_SLOTS.includes(raw as YjClothingSlot)
    ? (raw as YjClothingSlot)
    : '';
}

export function computeSurvivorWarmth(backpack?: YjBackpackDoc | null): number {
  if (!backpack?.equippedClothing) return 0;
  const itemsById = new Map((backpack.items || []).map((it) => [it.id, it]));
  let total = 0;
  for (const slot of VALID_YJ_CLOTHING_SLOTS) {
    const equipped = backpack.equippedClothing[slot];
    if (!equipped || equipped.craftedFromSewing !== true || equipped.slot !== slot) continue;
    if (itemsById.size > 0) {
      const backing = itemsById.get(equipped.itemId);
      if (
        !backing ||
        backing.quantity <= 0 ||
        backing.category !== 'clothing' ||
        backing.craftedFromSewing !== true ||
        backing.clothingSlot !== slot
      ) {
        continue;
      }
    }
    const bonus = Math.round(Number(equipped.warmthBonus || 0));
    if (Number.isFinite(bonus) && bonus > 0) {
      total += clamp(bonus, 0, 100);
    }
  }
  return total;
}

function sanitizeYjImageUrl(raw: string | undefined): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (val.startsWith('/src/assets/images/') && val.length <= 200) return val;
  if (
    val.startsWith('/assets/aistudio/') &&
    val.length <= 200 &&
    /^\/assets\/aistudio\/[a-zA-Z0-9_\-.]+$/.test(val)
  ) {
    return val;
  }
  if (/^https:\/\/[^\s]+$/.test(val) && val.length <= 1000) return val;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val) && val.length <= 380000) {
    return val;
  }
  return '';
}

function sanitizeYjRequirements(list: YellowjacketsRequirement[] | undefined): YellowjacketsRequirement[] {
  if (!Array.isArray(list)) return [];
  const result: YellowjacketsRequirement[] = [];
  for (const req of list) {
    const itemName = (req?.itemName || '').trim().slice(0, 60);
    if (!itemName) continue;
    const qty = clamp(Math.round(Number(req?.qty || 1)), 1, 99);
    result.push({ itemName, qty });
    if (result.length >= 6) break;
  }
  return result;
}

function sanitizeYjGallery(list: string[] | undefined): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((u) => sanitizeYjImageUrl(u))
    .filter((u) => u.length > 0)
    .slice(0, 4);
}

export function subscribeToYellowjacketsCatalog(
  enabled: boolean,
  onEntries: (entries: YellowjacketsCatalogEntry[]) => void,
  onError?: (err: unknown) => void,
) {
  if (!enabled) {
    onEntries([]);
    return () => {};
  }
  const path = 'yellowjacketsCatalog';
  return onSnapshot(
    query(collection(db, 'yellowjacketsCatalog'), limit(500)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as YellowjacketsCatalogEntry)
        .sort((a, b) => {
          const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
          if (orderDiff !== 0) return orderDiff;
          return (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0);
        });
      onEntries(list);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function upsertYellowjacketsCatalogEntry(
  payload: Omit<YellowjacketsCatalogEntry, 'createdAt' | 'updatedAt' | 'id'> & { id?: string },
): Promise<YellowjacketsCatalogEntry> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode editar o catálogo de Yellowjackets.');
  }
  const isNew = !payload.id?.trim();
  const safeId = isNew
    ? sanitizeRemoteId(`yj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`).slice(0, 60)
    : sanitizeRemoteId(payload.id!).slice(0, 80);
  if (!safeId) throw new Error('Identificador inválido.');
  const path = `yellowjacketsCatalog/${safeId}`;
  const validKind: YellowjacketsCatalogKind = VALID_YJ_KINDS.includes(payload.kind)
    ? payload.kind
    : 'item';
  const cleanName = (payload.name || '').trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('Informe o nome do registro.');
  }
  const entryRef = doc(db, 'yellowjacketsCatalog', safeId);
  let createdAtValue: Timestamp | ReturnType<typeof serverTimestamp> = serverTimestamp();
  if (!isNew) {
    try {
      const existingSnap = await getDoc(entryRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Partial<YellowjacketsCatalogEntry>;
        if (existingData.createdAt) {
          createdAtValue = existingData.createdAt;
        }
      }
    } catch {
      // fall through with serverTimestamp
    }
  }

  const resolvedClothingSlot =
    validKind === 'sewing' ? sanitizeYjClothingSlot(payload.clothingSlot) : '';
  const resolvedWarmthBonus =
    validKind === 'sewing' ? clamp(Math.round(Number(payload.warmthBonus || 0)), 0, 100) : 0;
  const resolvedYjClassId =
    validKind === 'class' || validKind === 'hive_skill'
      ? sanitizeYjClassId(payload.yjClassId)
      : '';
  const resolvedAttributeCode =
    validKind === 'skill'
      ? (payload.attributeCode || '').trim().toUpperCase().slice(0, 12)
      : '';
  const resolvedHiveLevel =
    validKind === 'hive_skill'
      ? clamp(Math.round(Number(payload.hiveLevel || 1)), 1, 5)
      : 0;
  const resolvedHiveSide: 'left' | 'right' | '' =
    validKind === 'hive_skill'
      ? payload.hiveSide === 'left' || payload.hiveSide === 'right'
        ? payload.hiveSide
        : 'left'
      : '';
  const resolvedSkillCost =
    validKind === 'hive_skill'
      ? clamp(Math.round(Number(payload.skillCost ?? 1)), 0, 999)
      : 0;
  const resolvedSkillCurrency: 'money' | 'fame' =
    payload.skillCurrency === 'fame' ? 'fame' : 'money';
  const resolvedMaxPlayers =
    validKind === 'class'
      ? clamp(Math.round(Number(payload.maxPlayers ?? 0)), 0, 12)
      : 0;

  const baseDoc: Omit<YellowjacketsCatalogEntry, 'createdAt' | 'updatedAt'> = {
    id: safeId,
    kind: validKind,
    name: cleanName,
    subtitle: (payload.subtitle || '').trim().slice(0, 80),
    description: (payload.description || '').trim().slice(0, 1200),
    attributes: (payload.attributes || '').trim().slice(0, 240),
    passive: (payload.passive || '').trim().slice(0, 360),
    weakness: (payload.weakness || '').trim().slice(0, 360),
    imageUrl: sanitizeYjImageUrl(payload.imageUrl),
    galleryImages: sanitizeYjGallery(payload.galleryImages),
    requirements: sanitizeYjRequirements(payload.requirements),
    outputQty: clamp(Math.round(Number(payload.outputQty || 1)), 1, 99),
    clothingSlot: resolvedClothingSlot,
    warmthBonus: resolvedWarmthBonus,
    ...(resolvedYjClassId ? { yjClassId: resolvedYjClassId } : {}),
    ...(resolvedAttributeCode ? { attributeCode: resolvedAttributeCode } : {}),
    ...(resolvedHiveLevel > 0 ? { hiveLevel: resolvedHiveLevel } : {}),
    ...(resolvedHiveSide ? { hiveSide: resolvedHiveSide } : {}),
    ...(validKind === 'hive_skill'
      ? { skillCost: resolvedSkillCost, skillCurrency: resolvedSkillCurrency }
      : {}),
    ...(resolvedMaxPlayers > 0 ? { maxPlayers: resolvedMaxPlayers } : {}),
    sortOrder: clamp(Math.round(Number(payload.sortOrder || 0)), 0, 10000),
  };

  try {
    await runWithAdminTokenRetry(path, () =>
      setDoc(entryRef, {
        ...baseDoc,
        createdAt: createdAtValue,
        updatedAt: serverTimestamp(),
      }),
    );
    return baseDoc;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível salvar no catálogo de Yellowjackets.');
    }
    throw error;
  }
}

export async function deleteYellowjacketsCatalogEntry(
  entryOrId: string | YellowjacketsCatalogEntry,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode excluir registros de Yellowjackets.');
  }
  const rawId = typeof entryOrId === 'string' ? entryOrId : entryOrId.id;
  const safeId = sanitizeRemoteId(rawId).slice(0, 80);
  if (!safeId) return;
  const path = `yellowjacketsCatalog/${safeId}`;
  const ref = doc(db, 'yellowjacketsCatalog', safeId);

  try {
    if (isOfficialYellowjacketsEntryId(safeId)) {
      const fallbackTpl = YELLOWJACKETS_STARTER_CATALOG.find((item) => item.id === safeId);
      const source = typeof entryOrId === 'object' ? entryOrId : fallbackTpl;
      let existingCreatedAt: Timestamp | ReturnType<typeof serverTimestamp> = serverTimestamp();
      let existingData: Partial<YellowjacketsCatalogEntry> | null = null;
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          existingData = snap.data() as Partial<YellowjacketsCatalogEntry>;
          if (existingData.createdAt) {
            existingCreatedAt = existingData.createdAt;
          }
        }
      } catch {
        // fallback to serverTimestamp
      }

      const validKind: YellowjacketsCatalogKind =
        source && VALID_YJ_KINDS.includes(source.kind)
          ? source.kind
          : existingData?.kind && VALID_YJ_KINDS.includes(existingData.kind)
            ? existingData.kind
            : 'item';

      await runWithAdminTokenRetry(path, () =>
        setDoc(ref, {
          id: safeId,
          kind: validKind,
          name: ((existingData?.name || source?.name || safeId) as string).trim().slice(0, 80) || safeId,
          subtitle: ((existingData?.subtitle ?? source?.subtitle) || '').trim().slice(0, 80),
          description: ((existingData?.description ?? source?.description) || '').trim().slice(0, 1200),
          attributes: ((existingData?.attributes ?? source?.attributes) || '').trim().slice(0, 240),
          passive: ((existingData?.passive ?? source?.passive) || '').trim().slice(0, 360),
          weakness: ((existingData?.weakness ?? source?.weakness) || '').trim().slice(0, 360),
          imageUrl: '',
          galleryImages: [],
          requirements: sanitizeYjRequirements(existingData?.requirements ?? source?.requirements),
          outputQty: clamp(Math.round(Number(existingData?.outputQty ?? source?.outputQty ?? 1)), 1, 99),
          clothingSlot:
            validKind === 'sewing'
              ? sanitizeYjClothingSlot(existingData?.clothingSlot ?? source?.clothingSlot)
              : '',
          warmthBonus:
            validKind === 'sewing'
              ? clamp(Math.round(Number(existingData?.warmthBonus ?? source?.warmthBonus ?? 0)), 0, 100)
              : 0,
          deleted: true,
          sortOrder: clamp(Math.round(Number(existingData?.sortOrder ?? source?.sortOrder ?? 0)), 0, 10000),
          createdAt: existingCreatedAt,
          updatedAt: serverTimestamp(),
        }),
      );
      return;
    }

    await runWithAdminTokenRetry(path, () => deleteDoc(ref));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.DELETE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível excluir este item.');
    }
  }
}

function buildYjStarterPayload(
  item: (typeof YELLOWJACKETS_STARTER_CATALOG)[number],
  prev?: YellowjacketsCatalogEntry,
) {
  const safeId = sanitizeRemoteId(item.id).slice(0, 80);
  return {
    safeId,
    data: {
      id: safeId,
      kind: item.kind,
      name: item.name.trim().slice(0, 80),
      subtitle: item.subtitle.trim().slice(0, 80),
      description: item.description.trim().slice(0, 1200),
      attributes: item.attributes.trim().slice(0, 240),
      passive: item.passive.trim().slice(0, 360),
      weakness: item.weakness.trim().slice(0, 360),
      imageUrl: sanitizeYjImageUrl(prev?.imageUrl || item.imageUrl),
      galleryImages: sanitizeYjGallery(
        prev?.galleryImages && prev.galleryImages.length > 0
          ? prev.galleryImages
          : item.galleryImages,
      ),
      requirements: sanitizeYjRequirements(item.requirements),
      outputQty: clamp(Math.round(item.outputQty || 1), 1, 99),
      clothingSlot: item.kind === 'sewing' ? sanitizeYjClothingSlot(item.clothingSlot) : '',
      warmthBonus:
        item.kind === 'sewing' ? clamp(Math.round(Number(item.warmthBonus || 0)), 0, 100) : 0,
      ...(item.yjClassId ? { yjClassId: item.yjClassId } : {}),
      ...(item.attributeCode ? { attributeCode: item.attributeCode } : {}),
      ...(typeof item.hiveLevel === 'number' && item.hiveLevel > 0 ? { hiveLevel: item.hiveLevel } : {}),
      ...(item.hiveSide ? { hiveSide: item.hiveSide } : {}),
      ...(item.kind === 'hive_skill'
        ? {
            skillCost: clamp(Math.round(item.skillCost ?? 1), 0, 999),
            skillCurrency: item.skillCurrency === 'fame' ? 'fame' : 'money',
          }
        : {}),
      ...(typeof item.maxPlayers === 'number' && item.maxPlayers > 0
        ? { maxPlayers: item.maxPlayers }
        : {}),
      sortOrder: clamp(Math.round(item.sortOrder || 0), 0, 10000),
      createdAt: prev?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
  };
}

export async function seedYellowjacketsStarterCatalog(
  onlyKinds?: YellowjacketsCatalogKind[],
): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode carregar os modelos iniciais.');
  }
  const existingSnap = await runWithAdminTokenRetry('yellowjacketsCatalog/seed', () =>
    getDocs(query(collection(db, 'yellowjacketsCatalog'), limit(500))),
  );
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  const kindFilter = onlyKinds && onlyKinds.length > 0 ? new Set(onlyKinds) : null;
  const toCreate = YELLOWJACKETS_STARTER_CATALOG.filter(
    (item) => (!kindFilter || kindFilter.has(item.kind)) && !existingIds.has(item.id),
  );
  if (toCreate.length === 0) return 0;

  for (let i = 0; i < toCreate.length; i += 400) {
    const chunk = toCreate.slice(i, i + 400);
    await runWithAdminTokenRetry('yellowjacketsCatalog/seedBatch', async () => {
      const batch = writeBatch(db);
      for (const item of chunk) {
        const { safeId, data } = buildYjStarterPayload(item);
        batch.set(doc(db, 'yellowjacketsCatalog', safeId), data);
      }
      await batch.commit();
    });
  }
  return toCreate.length;
}

/**
 * Sincroniza as 5 Classes oficiais (Capitã, Atacante, Zagueira, Goleira, Reserva)
 * e todas as 50 Habilidades da Colmeia sem remover itens personalizados criados pelo Mestre.
 */
export async function syncOfficialYellowjacketsClassesAndHive(
  resetClassCards = false,
): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode sincronizar as classes e Colmeia oficiais.');
  }
  const existingSnap = await runWithAdminTokenRetry('yellowjacketsCatalog/syncHive', () =>
    getDocs(query(collection(db, 'yellowjacketsCatalog'), limit(500))),
  );
  const existingById = new Map(
    existingSnap.docs.map((d) => [d.id, d.data() as YellowjacketsCatalogEntry]),
  );

  const batch = writeBatch(db);
  let writes = 0;

  // Remove antigos templates genéricos de classes caso existam
  const legacyClassIds = [
    'yj_class_cacadora',
    'yj_class_curandeira',
    'yj_class_batedora',
    'yj_class_mistica',
  ];
  for (const legacyId of legacyClassIds) {
    if (existingById.has(legacyId)) {
      batch.delete(doc(db, 'yellowjacketsCatalog', legacyId));
      writes += 1;
    }
  }

  for (let i = 0; i < YJ_CLASSES.length; i += 1) {
    const cls = YJ_CLASSES[i];
    const prev = existingById.get(cls.catalogId);
    if (prev?.deleted) continue;
    if (!prev || resetClassCards || !prev.yjClassId) {
      batch.set(doc(db, 'yellowjacketsCatalog', cls.catalogId), {
        id: cls.catalogId,
        kind: 'class',
        name: cls.name,
        subtitle: `${cls.subtitle} · Limite: ${cls.limitLabel}`,
        description: cls.description,
        attributes: cls.attributesSummary,
        passive: 'Colmeia de Habilidades Nível 1 ao 5 (Ultimate no Nível 5)',
        weakness: prev?.weakness || '',
        imageUrl: prev?.imageUrl || '',
        galleryImages: prev?.galleryImages || [],
        requirements: [],
        outputQty: 1,
        clothingSlot: '',
        warmthBonus: 0,
        yjClassId: cls.id,
        maxPlayers: cls.maxPlayers,
        sortOrder: (i + 1) * 10,
        createdAt: prev?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      writes += 1;
    }
  }

  for (let i = 0; i < YJ_HIVE_SKILLS.length; i += 1) {
    const sk = YJ_HIVE_SKILLS[i];
    const prevSk = existingById.get(sk.id);
    if (!prevSk) {
      batch.set(doc(db, 'yellowjacketsCatalog', sk.id), {
        id: sk.id,
        kind: 'hive_skill',
        name: sk.name,
        subtitle: `Nível ${sk.level}${sk.level === 5 ? ' · Ultimate' : ''} · ${sk.side === 'left' ? 'Esquerda' : 'Direita'}`,
        description: sk.description,
        attributes: '',
        passive: '',
        weakness: '',
        imageUrl: '',
        galleryImages: [],
        requirements: [],
        outputQty: 1,
        clothingSlot: '',
        warmthBonus: 0,
        yjClassId: sk.yjClassId,
        hiveLevel: sk.level,
        hiveSide: sk.side,
        skillCost: sk.defaultCost,
        skillCurrency: sk.defaultCurrency,
        sortOrder: i + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      writes += 1;
    }
  }

  if (writes > 0) {
    await runWithAdminTokenRetry('yellowjacketsCatalog/commitHive', () => batch.commit());
  }
  return writes;
}

export async function assignLobbyCharacterYjClass(
  partyId: string,
  charId: string,
  nextClassId: YjClassId | '',
  nextAttributes: CharacterAttribute[],
  nextSkills: CharacterSkill[],
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode atribuir classe em Yellowjackets.');
  }
  const safeCharId = sanitizeRemoteId(charId);
  const safeClassId = sanitizeYjClassId(nextClassId);
  const path = `parties/${partyId}/characters/${safeCharId}`;

  const cleanAttrs = sanitizeAttributes(nextAttributes, []).map((a) => ({
    id: sanitizeRemoteId(a.id).slice(0, 48),
    name: a.name.slice(0, 40),
    value: clamp(a.value, -999, 9999),
  }));
  const cleanSkills = sanitizeSkills(nextSkills, []).map((sk) => ({
    id: sanitizeRemoteId(sk.id).slice(0, 48),
    name: sk.name.slice(0, 40),
    attributeCode: (sk.attributeCode || '').slice(0, 12),
    value: clamp(sk.value, -99, 999),
    notes: (sk.notes || '').slice(0, 120),
  }));

  try {
    await updateDoc(doc(db, 'parties', partyId, 'characters', safeCharId), {
      yjClassId: safeClassId,
      attributes: cleanAttrs,
      skills: cleanSkills,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível atribuir a classe.');
    }
  }
}

export async function updateLobbyCharacterSavagery(
  partyId: string,
  charId: string,
  savagery: number,
  yjHierarchyRole?: YjHierarchyRole | '',
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode editar a Selvageria em Yellowjackets.');
  }
  const safeCharId = sanitizeRemoteId(charId);
  const safeSavagery = sanitizeSavagery(savagery);
  const path = `parties/${partyId}/characters/${safeCharId}`;
  const patch: Record<string, unknown> = {
    savagery: safeSavagery,
    updatedAt: serverTimestamp(),
  };
  if (yjHierarchyRole !== undefined) {
    patch.yjHierarchyRole = sanitizeYjHierarchyRole(yjHierarchyRole);
  }
  try {
    await updateDoc(doc(db, 'parties', partyId, 'characters', safeCharId), patch);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível atualizar a Selvageria.');
    }
  }
}

export async function syncOfficialYellowjacketsMechanics(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode sincronizar as mecânicas oficiais.');
  }
  const existingSnap = await runWithAdminTokenRetry('yellowjacketsCatalog/syncMech', () =>
    getDocs(query(collection(db, 'yellowjacketsCatalog'), limit(500))),
  );
  const existingById = new Map(
    existingSnap.docs.map((d) => [d.id, d.data() as YellowjacketsCatalogEntry]),
  );
  const officialMechs = YELLOWJACKETS_STARTER_CATALOG.filter((item) => item.kind === 'mechanic');
  const batch = writeBatch(db);
  let writes = 0;

  for (const item of officialMechs) {
    const prev = existingById.get(item.id);
    if (prev?.deleted) continue;
    const { safeId, data } = buildYjStarterPayload(item, prev);
    batch.set(doc(db, 'yellowjacketsCatalog', safeId), data);
    writes += 1;
  }
  if (writes > 0) {
    await runWithAdminTokenRetry('yellowjacketsCatalog/commitMech', () => batch.commit());
  }
  return writes;
}

export async function migrateYellowjacketsFoodSignsInFirestore(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) return 0;
  const existingSnap = await runWithAdminTokenRetry('yellowjacketsCatalog/migrateFoods', () =>
    getDocs(query(collection(db, 'yellowjacketsCatalog'), limit(500))),
  );
  const updates: { id: string; patch: Record<string, unknown> }[] = [];
  for (const snapDoc of existingSnap.docs) {
    const data = snapDoc.data() as YellowjacketsCatalogEntry;
    if (data.deleted || data.kind !== 'recipe') continue;
    const nextSubtitle = convertYjFoodTextToPositive(data.subtitle || '').slice(0, 80);
    const nextAttributes = convertYjFoodTextToPositive(data.attributes || '').slice(0, 240);
    const nextDescription = convertYjFoodTextToPositive(data.description || '').slice(0, 1200);
    const nextPassive = convertYjFoodTextToPositive(data.passive || '').slice(0, 360);
    if (
      nextSubtitle !== (data.subtitle || '') ||
      nextAttributes !== (data.attributes || '') ||
      nextDescription !== (data.description || '') ||
      nextPassive !== (data.passive || '')
    ) {
      updates.push({
        id: snapDoc.id,
        patch: {
          subtitle: nextSubtitle,
          attributes: nextAttributes,
          description: nextDescription,
          passive: nextPassive,
          updatedAt: serverTimestamp(),
        },
      });
    }
  }
  if (updates.length === 0) return 0;
  for (let i = 0; i < updates.length; i += 400) {
    const chunk = updates.slice(i, i + 400);
    await runWithAdminTokenRetry('yellowjacketsCatalog/commitFoodSigns', async () => {
      const batch = writeBatch(db);
      for (const u of chunk) {
        batch.update(doc(db, 'yellowjacketsCatalog', u.id), u.patch);
      }
      await batch.commit();
    });
  }
  return updates.length;
}

export async function syncOfficialYellowjacketsSurvivalCatalog(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode sincronizar os itens e receitas oficiais.');
  }
  const existingSnap = await runWithAdminTokenRetry('yellowjacketsCatalog/syncSurvival', () =>
    getDocs(query(collection(db, 'yellowjacketsCatalog'), limit(500))),
  );
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  const survivalKinds = new Set<YellowjacketsCatalogKind>([
    'material',
    'recipe',
    'item',
    'weapon',
    'building',
    'sewing',
  ]);
  const toCreate = YELLOWJACKETS_STARTER_CATALOG.filter(
    (item) => survivalKinds.has(item.kind) && !existingIds.has(item.id),
  );

  let totalWrites = 0;
  for (let i = 0; i < toCreate.length; i += 400) {
    const chunk = toCreate.slice(i, i + 400);
    await runWithAdminTokenRetry('yellowjacketsCatalog/commitSurvival', async () => {
      const batch = writeBatch(db);
      for (const item of chunk) {
        const { safeId, data } = buildYjStarterPayload(item);
        batch.set(doc(db, 'yellowjacketsCatalog', safeId), data);
      }
      await batch.commit();
    });
    totalWrites += chunk.length;
  }

  const migratedFoods = await migrateYellowjacketsFoodSignsInFirestore();
  return totalWrites + migratedFoods;
}

export async function syncAllOfficialYellowjackets(): Promise<{
  classesAndHiveWrites: number;
  mechanicsWrites: number;
  survivalWrites: number;
}> {
  const classesAndHiveWrites = await syncOfficialYellowjacketsClassesAndHive(false);
  const mechanicsWrites = await syncOfficialYellowjacketsMechanics();
  const survivalWrites = await syncOfficialYellowjacketsSurvivalCatalog();
  return { classesAndHiveWrites, mechanicsWrites, survivalWrites };
}

export async function purchaseYjHiveSkill(
  partyId: string,
  charId: string,
  skillInput: {
    id: string;
    name: string;
    description: string;
    yjClassId: YjClassId;
    hiveLevel: number;
    hiveSide: 'left' | 'right';
    skillCost: number;
    skillCurrency: PurchasedSkillCurrency;
  },
): Promise<PartyPurchasedSkillDoc> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Entre na sua conta para comprar habilidades da Colmeia.');
  }
  if (!isValidPartyCode(partyId)) {
    throw new Error('Mesa ao vivo inválida.');
  }

  const safeCharId = sanitizeRemoteId(charId);
  const safeSkillId = sanitizeRemoteId(skillInput.id).slice(0, 80);
  const purchaseId = `${safeCharId}__${safeSkillId}`;
  if (purchaseId.length > 128) {
    throw new Error('Identificador de habilidade inválido.');
  }

  const partyRef = doc(db, 'parties', partyId);
  const charRef = doc(db, 'parties', partyId, 'characters', safeCharId);
  const purchaseRef = doc(db, 'parties', partyId, 'purchasedSkills', purchaseId);
  const catalogRef = doc(db, 'yellowjacketsCatalog', safeSkillId);
  const path = `parties/${partyId}/purchasedSkills/${purchaseId}`;

  try {
    let createdDoc: PartyPurchasedSkillDoc | null = null;
    await runTransaction(db, async (tx) => {
      const [partySnap, charSnap, purchaseSnap, catalogSnap] = await Promise.all([
        tx.get(partyRef),
        tx.get(charRef),
        tx.get(purchaseRef),
        tx.get(catalogRef),
      ]);

      if (!partySnap.exists()) {
        throw new Error('A mesa não foi encontrada.');
      }
      const partyData = partySnap.data() as LivePartyDoc;
      if (partyData.lobbyOpen === false) {
        throw new Error('Só é possível comprar habilidades com o lobby aberto.');
      }
      if (!charSnap.exists()) {
        throw new Error('Personagem não encontrado no lobby.');
      }
      const charData = charSnap.data() as LiveLobbyCharacter;
      if (!charData.assignedPlayerId || charData.assignedPlayerId !== user.uid) {
        throw new Error('Apenas o jogador vinculado a este personagem pode comprar habilidades.');
      }
      if (purchaseSnap.exists()) {
        throw new Error('Você já comprou esta habilidade.');
      }

      // Resolve valores autoritativos do catálogo caso o Mestre tenha editado descrição/custo
      const catEntry = catalogSnap.exists()
        ? (catalogSnap.data() as YellowjacketsCatalogEntry)
        : null;
      const targetClassId = sanitizeYjClassId(catEntry?.yjClassId || skillInput.yjClassId);
      if (!targetClassId) {
        throw new Error('Classe da habilidade inválida.');
      }
      const targetLevel = clamp(
        Math.round(catEntry?.hiveLevel ?? skillInput.hiveLevel),
        1,
        5,
      );
      const targetSide: 'left' | 'right' =
        (catEntry?.hiveSide || skillInput.hiveSide) === 'right' ? 'right' : 'left';
      const resolvedCost = clamp(
        Math.round(catEntry?.skillCost ?? skillInput.skillCost ?? 0),
        0,
        999,
      );
      const resolvedCurrency: PurchasedSkillCurrency =
        (catEntry?.skillCurrency || skillInput.skillCurrency) === 'fame' ? 'fame' : 'money';
      const resolvedName = (catEntry?.name || skillInput.name || 'Habilidade').trim().slice(0, 80);
      const resolvedDesc = (
        catEntry?.description ||
        skillInput.description ||
        resolvedName
      )
        .trim()
        .slice(0, 360);

      const charClassId = sanitizeYjClassId(charData.yjClassId);
      if (charClassId !== targetClassId) {
        const clsName =
          YJ_CLASSES.find((c) => c.id === targetClassId)?.name || targetClassId;
        throw new Error(
          `Apenas quem possui a classe ${clsName} atribuída pelo Mestre pode comprar esta habilidade.`,
        );
      }

      const charLevel = clamp(Math.round(charData.level ?? 1), 1, 999);
      if (charLevel < targetLevel) {
        throw new Error(
          `Nível insuficiente: esta habilidade exige Nível ${targetLevel} (seu personagem está no Nível ${charLevel}).`,
        );
      }

      const existingPicks = sanitizeYjSkillPicks(charData.yjSkillPicks);
      if (existingPicks.some((p) => p.level === targetLevel)) {
        throw new Error(
          `Você já escolheu uma habilidade para o Nível ${targetLevel}. Só é permitido 1 lado por nível.`,
        );
      }

      const currentMoney =
        typeof charData.money === 'number' && Number.isFinite(charData.money)
          ? Math.round(charData.money)
          : 0;
      const currentFame =
        typeof charData.fame === 'number' && Number.isFinite(charData.fame)
          ? Math.round(charData.fame)
          : 0;

      let nextMoney = currentMoney;
      let nextFame = currentFame;

      if (resolvedCost > 0) {
        if (resolvedCurrency === 'money') {
          if (currentMoney < resolvedCost) {
            throw new Error(
              `Saldo insuficiente ($${currentMoney} disponível, custa $${resolvedCost}).`,
            );
          }
          nextMoney = clamp(currentMoney - resolvedCost, 0, 999999);
        } else {
          if (currentFame < resolvedCost) {
            throw new Error(
              `Fama insuficiente (★${currentFame} disponível, custa ★${resolvedCost}).`,
            );
          }
          nextFame = clamp(currentFame - resolvedCost, 0, 999999);
        }
      }

      const nextPicks: YjSkillPick[] = [
        ...existingPicks,
        {
          level: targetLevel,
          side: targetSide,
          skillId: safeSkillId,
          skillName: resolvedName,
        },
      ].sort((a, b) => a.level - b.level);

      tx.update(charRef, {
        yjSkillPicks: nextPicks,
        money: nextMoney,
        fame: nextFame,
        updatedAt: serverTimestamp(),
      });

      const classMeta = YJ_CLASSES.find((c) => c.id === targetClassId);
      const baseDoc: Omit<PartyPurchasedSkillDoc, 'createdAt'> = {
        id: purchaseId,
        partyId,
        charId: safeCharId,
        skillId: safeSkillId,
        skillName: resolvedName,
        description: resolvedDesc,
        source: 'yj_hive',
        yjClassId: targetClassId,
        hiveLevel: targetLevel,
        hiveSide: targetSide,
        categoryLabel: `${classMeta?.name || 'Colmeia'} · N${targetLevel}`.slice(0, 40),
        currency: resolvedCurrency,
        cost: resolvedCost,
        buyerUid: user.uid,
      };
      tx.set(purchaseRef, {
        ...baseDoc,
        createdAt: serverTimestamp(),
      });
      createdDoc = baseDoc;
    });

    if (!createdDoc) {
      throw new Error('Não foi possível concluir a compra da habilidade.');
    }
    return createdDoc;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(
        wrapped,
        'Não foi possível comprar esta habilidade da Colmeia agora.',
      );
    }
  }
}

export async function resetYjCharacterHivePick(
  partyId: string,
  charId: string,
  levelToReset: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user) || !isValidPartyCode(partyId)) {
    throw new Error('Apenas o Mestre pode resetar escolhas da Colmeia.');
  }
  const safeCharId = sanitizeRemoteId(charId);
  const targetLevel = clamp(Math.round(levelToReset), 1, 5);
  const charRef = doc(db, 'parties', partyId, 'characters', safeCharId);
  const path = `parties/${partyId}/characters/${safeCharId}`;

  try {
    await runTransaction(db, async (tx) => {
      const charSnap = await tx.get(charRef);
      if (!charSnap.exists()) return;
      const charData = charSnap.data() as LiveLobbyCharacter;
      const existingPicks = sanitizeYjSkillPicks(charData.yjSkillPicks);
      const removed = existingPicks.find((p) => p.level === targetLevel);
      if (!removed) return;

      const nextPicks = existingPicks.filter((p) => p.level !== targetLevel);
      const purchaseId = `${safeCharId}__${sanitizeRemoteId(removed.skillId).slice(0, 80)}`;
      const purchaseRef = doc(db, 'parties', partyId, 'purchasedSkills', purchaseId);
      const purchaseSnap = await tx.get(purchaseRef);

      let nextMoney =
        typeof charData.money === 'number' && Number.isFinite(charData.money)
          ? Math.round(charData.money)
          : 0;
      let nextFame =
        typeof charData.fame === 'number' && Number.isFinite(charData.fame)
          ? Math.round(charData.fame)
          : 0;

      if (purchaseSnap.exists()) {
        const pData = purchaseSnap.data() as PartyPurchasedSkillDoc;
        const refundAmount = clamp(Math.round(pData.cost ?? 0), 0, 999);
        if (refundAmount > 0) {
          if (pData.currency === 'fame') {
            nextFame = clamp(nextFame + refundAmount, -999999, 999999);
          } else {
            nextMoney = clamp(nextMoney + refundAmount, -999999, 999999);
          }
        }
        tx.delete(purchaseRef);
      }

      tx.update(charRef, {
        yjSkillPicks: nextPicks,
        money: nextMoney,
        fame: nextFame,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível resetar a escolha deste nível.');
    }
  }
}

export function subscribeToPartyYjBackpacks(
  partyId: string | null,
  enabled: boolean,
  onBackpacks: (byCharId: Record<string, YjBackpackDoc>) => void,
) {
  if (!partyId || !enabled) {
    onBackpacks({});
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  return onSnapshot(
    query(collection(db, 'parties', safePartyId, 'yjBackpacks'), limit(30)),
    (snap) => {
      const map: Record<string, YjBackpackDoc> = {};
      for (const d of snap.docs) {
        const data = d.data() as YjBackpackDoc;
        const items = Array.isArray(data.items) ? data.items : [];
        map[d.id] = {
          ...data,
          charId: data.charId || d.id,
          partyId: data.partyId || safePartyId,
          items,
          equippedClothing: sanitizeYjEquippedClothing(data.equippedClothing, items),
        };
      }
      onBackpacks(map);
    },
    () => onBackpacks({}),
  );
}

function sanitizeBackpackItemsList(items: YjBackpackItem[]): YjBackpackItem[] {
  const cleaned: YjBackpackItem[] = [];
  for (const raw of items) {
    const cleanName = (raw.name || '').trim().slice(0, 60);
    const qty = Math.round(Number(raw.quantity || 0));
    if (!cleanName || qty <= 0) continue;
    const cat: YjBackpackCategory = VALID_YJ_BACKPACK_CATEGORIES.includes(raw.category)
      ? raw.category
      : 'item';
    const safeItemId =
      sanitizeRemoteId(raw.id || `bpi_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`).slice(
        0,
        80,
      ) || `bpi_${cleaned.length}`;
    const entry: YjBackpackItem = {
      id: safeItemId,
      name: cleanName,
      quantity: clamp(qty, 1, 999),
      category: cat,
      imageUrl: sanitizeYjImageUrl(raw.imageUrl),
      notes: (raw.notes || '').trim().slice(0, 240),
    };
    const slot = sanitizeYjClothingSlot(raw.clothingSlot);
    if (cat === 'clothing' && slot) {
      entry.clothingSlot = slot;
      entry.warmthBonus = clamp(Math.round(Number(raw.warmthBonus || 0)), 0, 100);
      entry.craftedFromSewing = Boolean(raw.craftedFromSewing);
      if (typeof raw.catalogId === 'string' && raw.catalogId.trim()) {
        const safeCatalogId = sanitizeRemoteId(raw.catalogId).slice(0, 80);
        if (safeCatalogId) entry.catalogId = safeCatalogId;
      }
    }
    cleaned.push(entry);
    if (cleaned.length >= 30) break;
  }
  return cleaned;
}

function sanitizeYjEquippedClothing(
  rawEquipped: YjEquippedClothingMap | undefined,
  currentItems: YjBackpackItem[],
): YjEquippedClothingMap {
  const out: YjEquippedClothingMap = {};
  if (!rawEquipped || typeof rawEquipped !== 'object') return out;
  const itemsById = new Map(currentItems.map((it) => [it.id, it]));
  for (const slot of VALID_YJ_CLOTHING_SLOTS) {
    const rawSlot = rawEquipped[slot];
    if (!rawSlot || typeof rawSlot !== 'object') continue;
    if (rawSlot.craftedFromSewing !== true || rawSlot.slot !== slot) continue;
    const itemId = sanitizeRemoteId(rawSlot.itemId || '').slice(0, 80);
    const catalogId = sanitizeRemoteId(rawSlot.catalogId || '').slice(0, 80);
    const backing = itemsById.get(itemId);
    if (
      !itemId ||
      !catalogId ||
      !backing ||
      backing.quantity <= 0 ||
      backing.category !== 'clothing' ||
      backing.craftedFromSewing !== true ||
      backing.clothingSlot !== slot
    ) {
      continue;
    }
    out[slot] = {
      itemId,
      name: (backing.name || rawSlot.name || '').trim().slice(0, 60),
      slot,
      warmthBonus: clamp(Math.round(Number(backing.warmthBonus ?? rawSlot.warmthBonus ?? 0)), 0, 100),
      imageUrl: sanitizeYjImageUrl(backing.imageUrl || rawSlot.imageUrl),
      catalogId,
      craftedFromSewing: true,
    };
  }
  return out;
}

export async function upsertYjBackpackItem(
  partyId: string,
  charId: string,
  payload: {
    name: string;
    quantity: number;
    category: YjBackpackCategory;
    imageUrl?: string;
    notes?: string;
    id?: string;
  },
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) throw new Error('Sessão ou sobrevivente inválido.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const cleanName = (payload.name || '').trim().slice(0, 60);
  if (!cleanName) throw new Error('Informe o nome do item.');
  const addQty = clamp(Math.round(Number(payload.quantity || 1)), 1, 999);
  const cat: YjBackpackCategory = VALID_YJ_BACKPACK_CATEGORIES.includes(payload.category)
    ? payload.category
    : 'item';
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      const currentItems: YjBackpackItem[] = snap.exists()
        ? [...((snap.data() as YjBackpackDoc).items || [])]
        : [];
      const normalizedTarget = cleanName.toLowerCase();
      const idx = currentItems.findIndex(
        (it) =>
          (payload.id && it.id === payload.id) ||
          it.name.trim().toLowerCase() === normalizedTarget,
      );
      if (idx >= 0) {
        const existing = currentItems[idx];
        currentItems[idx] = {
          ...existing,
          name: cleanName,
          quantity: clamp(existing.quantity + addQty, 1, 999),
          category: cat,
          imageUrl: sanitizeYjImageUrl(payload.imageUrl) || existing.imageUrl || '',
          notes: (payload.notes ?? existing.notes ?? '').trim().slice(0, 240),
        };
      } else {
        if (currentItems.length >= 30) {
          throw new Error('Mochila cheia (máximo de 30 tipos de item).');
        }
        currentItems.push({
          id: sanitizeRemoteId(`bpi_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`).slice(0, 80),
          name: cleanName,
          quantity: addQty,
          category: cat,
          imageUrl: sanitizeYjImageUrl(payload.imageUrl),
          notes: (payload.notes || '').trim().slice(0, 240),
        });
      }
      const cleanedItems = sanitizeBackpackItemsList(currentItems);
      const currentEquipped = snap.exists() ? (snap.data() as YjBackpackDoc).equippedClothing : undefined;
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(currentEquipped, cleanedItems),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Mochila cheia')) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível atualizar a mochila.');
    }
  }
}

export async function adjustYjBackpackItemQty(
  partyId: string,
  charId: string,
  itemId: string,
  delta: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId || !itemId) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      if (!snap.exists()) return;
      const snapDoc = snap.data() as YjBackpackDoc;
      const items = [...(snapDoc.items || [])];
      const next: YjBackpackItem[] = [];
      for (const it of items) {
        if (it.id === itemId) {
          const newQty = it.quantity + Math.round(delta);
          if (newQty > 0) {
            next.push({ ...it, quantity: clamp(newQty, 1, 999) });
          }
        } else {
          next.push(it);
        }
      }
      const cleanedItems = sanitizeBackpackItemsList(next);
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(snapDoc.equippedClothing, cleanedItems),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível ajustar a quantidade.');
    }
  }
}

export async function removeYjBackpackItem(
  partyId: string,
  charId: string,
  itemId: string,
): Promise<void> {
  return adjustYjBackpackItemQty(partyId, charId, itemId, -9999);
}

function deductRequirementsFromItems(
  currentItems: YjBackpackItem[],
  requirements: YellowjacketsRequirement[],
): YjBackpackItem[] {
  const working = currentItems.map((it) => ({ ...it }));
  for (const req of requirements) {
    const exactLower = req.itemName.trim().toLowerCase();
    let remaining = Math.max(1, Math.round(req.qty));

    // Pass 1: exact name match first
    for (const item of working) {
      if (item.name.trim().toLowerCase() === exactLower && item.quantity > 0) {
        const take = Math.min(item.quantity, remaining);
        item.quantity -= take;
        remaining -= take;
        if (remaining <= 0) break;
      }
    }
    // Pass 2: tolerant accent/plural/synonym match (e.g. Pedregulho <-> Pedra, Pena <-> Penas)
    if (remaining > 0) {
      for (const item of working) {
        if (item.quantity > 0 && matchesIngredientName(item.name, req.itemName)) {
          const take = Math.min(item.quantity, remaining);
          item.quantity -= take;
          remaining -= take;
          if (remaining <= 0) break;
        }
      }
    }

    if (remaining > 0) {
      throw new Error(`Falta "${req.itemName}" na mochila (${req.qty}x necessários).`);
    }
  }
  return working.filter((it) => it.quantity > 0);
}

export async function donateYjBackpackItem(
  partyId: string,
  fromCharId: string,
  toCharId: string,
  itemId: string,
  qtyInput: number,
  fromCharName?: string,
  toCharName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !fromCharId || !toCharId || !itemId) {
    throw new Error('Selecione os sobreviventes e o item para doar.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeFromCharId = sanitizeRemoteId(fromCharId);
  const safeToCharId = sanitizeRemoteId(toCharId);
  if (safeFromCharId === safeToCharId) {
    throw new Error('Escolha outro jogador para receber a doação.');
  }
  const qty = clamp(Math.round(Number(qtyInput || 1)), 1, 999);
  const donationId = sanitizeRemoteId(
    `don_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
  ).slice(0, 80);
  const cleanFromName =
    (fromCharName || user.displayName || 'Sobrevivente').trim().slice(0, 60) || 'Sobrevivente';
  const cleanToName = (toCharName || 'Colega').trim().slice(0, 60) || 'Colega';

  const fromBackpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeFromCharId);
  const toBackpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeToCharId);
  const donationRef = doc(db, 'parties', safePartyId, 'yjDonations', donationId);
  const path = `parties/${safePartyId}/yjDonations/${donationId}`;

  let donatedItemName = '';

  try {
    await runTransaction(db, async (tx) => {
      const [fromSnap, toSnap] = await Promise.all([
        tx.get(fromBackpackRef),
        tx.get(toBackpackRef),
      ]);
      if (!fromSnap.exists()) {
        throw new Error('A mochila do doador está vazia.');
      }
      const fromDoc = fromSnap.data() as YjBackpackDoc;
      const fromItems = [...(fromDoc.items || [])].map((it) => ({ ...it }));
      const sourceIdx = fromItems.findIndex((it) => it.id === itemId);
      if (sourceIdx < 0 || fromItems[sourceIdx].quantity < qty) {
        throw new Error('Quantidade insuficiente na mochila para doar.');
      }

      const sourceItem = fromItems[sourceIdx];
      const isEquippedInDonor = fromDoc.equippedClothing
        ? Object.values(fromDoc.equippedClothing).some(
            (slotEntry) => slotEntry?.itemId === sourceItem.id,
          )
        : false;
      if (isEquippedInDonor && sourceItem.quantity - qty < 1) {
        throw new Error('Desequipe esta roupa no Vestiário antes de doar a última unidade.');
      }

      donatedItemName = sourceItem.name.trim().slice(0, 60);
      sourceItem.quantity -= qty;
      const cleanedFromItems = sanitizeBackpackItemsList(fromItems.filter((it) => it.quantity > 0));

      const toDocExists = toSnap.exists();
      const toDoc = toDocExists ? (toSnap.data() as YjBackpackDoc) : undefined;
      const toItems = toDoc ? [...(toDoc.items || [])].map((it) => ({ ...it })) : [];
      const normName = donatedItemName.toLowerCase();
      const existingTargetIdx = toItems.findIndex(
        (it) =>
          it.name.trim().toLowerCase() === normName &&
          it.category === sourceItem.category &&
          (it.catalogId || '') === (sourceItem.catalogId || '') &&
          (it.clothingSlot || '') === (sourceItem.clothingSlot || ''),
      );

      if (existingTargetIdx >= 0) {
        toItems[existingTargetIdx] = {
          ...toItems[existingTargetIdx],
          quantity: clamp(toItems[existingTargetIdx].quantity + qty, 1, 999),
          imageUrl: toItems[existingTargetIdx].imageUrl || sanitizeYjImageUrl(sourceItem.imageUrl),
        };
      } else {
        if (toItems.length >= 30) {
          throw new Error(`A mochila de ${cleanToName} está cheia (máximo 30 tipos).`);
        }
        toItems.push({
          ...sourceItem,
          id: sanitizeRemoteId(
            `bpi_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          ).slice(0, 80),
          quantity: qty,
        });
      }
      const cleanedToItems = sanitizeBackpackItemsList(toItems);

      tx.set(donationRef, {
        id: donationId,
        partyId: safePartyId,
        fromUid: user.uid,
        fromCharId: safeFromCharId,
        fromCharName: cleanFromName,
        toCharId: safeToCharId,
        toCharName: cleanToName,
        itemName: donatedItemName,
        qty,
        createdAt: serverTimestamp(),
      });

      tx.set(fromBackpackRef, {
        charId: safeFromCharId,
        partyId: safePartyId,
        items: cleanedFromItems,
        equippedClothing: sanitizeYjEquippedClothing(fromDoc.equippedClothing, cleanedFromItems),
        lastDonationId: donationId,
        updatedAt: serverTimestamp(),
      });

      if (toDocExists) {
        tx.update(toBackpackRef, {
          items: cleanedToItems,
          lastDonationId: donationId,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(toBackpackRef, {
          charId: safeToCharId,
          partyId: safePartyId,
          items: cleanedToItems,
          lastDonationId: donationId,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('mochila') ||
        error.message.includes('Quantidade') ||
        error.message.includes('Desequipe') ||
        error.message.includes('Escolha outro'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível concluir a doação.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'trade',
    title: `Doou ${qty}x ${donatedItemName} para ${cleanToName}`,
    detail: `Transferência direta: ${cleanFromName} -> ${cleanToName}`,
    actorName: cleanFromName,
    accentColor: '#38bdf8',
  });
}

export async function cookYjRecipe(
  partyId: string,
  charId: string,
  recipe: YellowjacketsCatalogEntry,
  actorName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) throw new Error('Selecione um sobrevivente ativo.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;
  const reqs = sanitizeYjRequirements(recipe.requirements);
  if (reqs.length === 0) {
    throw new Error('Esta receita exige ingredientes configurados para cozinhar.');
  }
  const outQty = clamp(Math.round(recipe.outputQty || 1), 1, 99);
  const foodName = recipe.name.trim().slice(0, 60);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      const currentItems: YjBackpackItem[] = snap.exists()
        ? [...((snap.data() as YjBackpackDoc).items || [])]
        : [];
      if (currentItems.length === 0) {
        throw new Error('A mochila deste sobrevivente está vazia.');
      }
      const afterDeduction = deductRequirementsFromItems(currentItems, reqs);
      const normFood = foodName.toLowerCase();
      const existingFoodIdx = afterDeduction.findIndex(
        (it) => it.name.trim().toLowerCase() === normFood && it.category === 'food',
      );
      if (existingFoodIdx >= 0) {
        afterDeduction[existingFoodIdx] = {
          ...afterDeduction[existingFoodIdx],
          quantity: clamp(afterDeduction[existingFoodIdx].quantity + outQty, 1, 999),
          imageUrl: sanitizeYjImageUrl(recipe.imageUrl) || afterDeduction[existingFoodIdx].imageUrl || '',
        };
      } else {
        if (afterDeduction.length >= 30) {
          throw new Error('Mochila cheia (máximo de 30 tipos de item).');
        }
        afterDeduction.push({
          id: sanitizeRemoteId(`food_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`).slice(0, 80),
          name: foodName,
          quantity: outQty,
          category: 'food',
          imageUrl: sanitizeYjImageUrl(recipe.imageUrl),
          notes: (recipe.passive || recipe.subtitle || 'Refeição preparada').trim().slice(0, 240),
        });
      }
      const cleanedItems = sanitizeBackpackItemsList(afterDeduction);
      const currentEquipped = snap.exists() ? (snap.data() as YjBackpackDoc).equippedClothing : undefined;
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(currentEquipped, cleanedItems),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Falta "') ||
        error.message.includes('mochila') ||
        error.message.includes('exige') ||
        error.message.includes('Mochila cheia'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível preparar esta receita.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'event',
    title: `Cozinhou ${outQty}x ${foodName}`,
    detail: `Consumiu: ${reqs.map((r) => `${r.qty}x ${r.itemName}`).join(', ')}`,
    actorName: actorName || user.displayName || 'Sobrevivente',
    accentColor: '#f59e0b',
  });
}

export async function craftYjBackpackEntry(
  partyId: string,
  charId: string,
  entry: YellowjacketsCatalogEntry,
  actorName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) throw new Error('Selecione um sobrevivente ativo.');
  if (entry.kind !== 'item' && entry.kind !== 'weapon') {
    throw new Error('Tipo de criação inválido para mochila.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;
  const reqs = sanitizeYjRequirements(entry.requirements);
  if (reqs.length === 0) {
    throw new Error('Esta criação exige materiais configurados na mochila.');
  }
  const outQty = clamp(Math.round(entry.outputQty || 1), 1, 99);
  const craftName = entry.name.trim().slice(0, 60);
  const targetCategory: YjBackpackCategory = entry.kind === 'weapon' ? 'weapon' : 'item';

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      const currentItems: YjBackpackItem[] = snap.exists()
        ? [...((snap.data() as YjBackpackDoc).items || [])]
        : [];
      if (currentItems.length === 0) {
        throw new Error('A mochila deste sobrevivente está vazia.');
      }
      const afterDeduction = deductRequirementsFromItems(currentItems, reqs);
      const normName = craftName.toLowerCase();
      const existingIdx = afterDeduction.findIndex(
        (it) => it.name.trim().toLowerCase() === normName && it.category === targetCategory,
      );
      if (existingIdx >= 0) {
        afterDeduction[existingIdx] = {
          ...afterDeduction[existingIdx],
          quantity: clamp(afterDeduction[existingIdx].quantity + outQty, 1, 999),
          imageUrl: sanitizeYjImageUrl(entry.imageUrl) || afterDeduction[existingIdx].imageUrl || '',
        };
      } else {
        if (afterDeduction.length >= 30) {
          throw new Error('Mochila cheia (máximo de 30 tipos de item).');
        }
        afterDeduction.push({
          id: sanitizeRemoteId(
            `${targetCategory}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          ).slice(0, 80),
          name: craftName,
          quantity: outQty,
          category: targetCategory,
          imageUrl: sanitizeYjImageUrl(entry.imageUrl),
          notes: (entry.passive || entry.attributes || entry.subtitle || 'Item criado via Craft')
            .trim()
            .slice(0, 240),
        });
      }
      const cleanedItems = sanitizeBackpackItemsList(afterDeduction);
      const currentEquipped = snap.exists() ? (snap.data() as YjBackpackDoc).equippedClothing : undefined;
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(currentEquipped, cleanedItems),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Falta "') ||
        error.message.includes('mochila') ||
        error.message.includes('exige') ||
        error.message.includes('Mochila cheia'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível criar este item na mochila.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'event',
    title: `Criou ${outQty}x ${craftName}`,
    detail: `Consumiu: ${reqs.map((r) => `${r.qty}x ${r.itemName}`).join(', ')}`,
    actorName: actorName || user.displayName || 'Sobrevivente',
    accentColor: '#f59e0b',
  });
}

export async function sewYjClothing(
  partyId: string,
  charId: string,
  entry: YellowjacketsCatalogEntry,
  actorName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) throw new Error('Selecione um sobrevivente ativo.');
  if (entry.kind !== 'sewing') {
    throw new Error('Este item não pertence à estação Costurar.');
  }
  const slot = sanitizeYjClothingSlot(entry.clothingSlot);
  if (!slot) {
    throw new Error('Configure um slot fixo (Cabeça, Torso, Calças, Pés ou Acessório) para esta roupa.');
  }
  const reqs = sanitizeYjRequirements(entry.requirements);
  if (reqs.length === 0) {
    throw new Error('Esta roupa exige ingredientes corretos configurados para costurar.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const safeCatalogId = sanitizeRemoteId(entry.id).slice(0, 80);
  if (!safeCatalogId) throw new Error('Roupa inválida.');
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;
  const outQty = clamp(Math.round(entry.outputQty || 1), 1, 99);
  const warmthBonus = clamp(Math.round(Number(entry.warmthBonus || 0)), 0, 100);
  const clothName = entry.name.trim().slice(0, 60);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      const snapDoc = snap.exists() ? (snap.data() as YjBackpackDoc) : undefined;
      const currentItems: YjBackpackItem[] = snapDoc ? [...(snapDoc.items || [])] : [];
      if (currentItems.length === 0) {
        throw new Error('A mochila deste sobrevivente está vazia.');
      }
      const afterDeduction = deductRequirementsFromItems(currentItems, reqs);
      const normName = clothName.toLowerCase();
      const existingIdx = afterDeduction.findIndex(
        (it) =>
          it.category === 'clothing' &&
          it.craftedFromSewing === true &&
          it.catalogId === safeCatalogId &&
          it.clothingSlot === slot &&
          it.name.trim().toLowerCase() === normName,
      );
      if (existingIdx >= 0) {
        afterDeduction[existingIdx] = {
          ...afterDeduction[existingIdx],
          quantity: clamp(afterDeduction[existingIdx].quantity + outQty, 1, 999),
          warmthBonus,
          imageUrl: sanitizeYjImageUrl(entry.imageUrl) || afterDeduction[existingIdx].imageUrl || '',
        };
      } else {
        if (afterDeduction.length >= 30) {
          throw new Error('Mochila cheia (máximo de 30 tipos de item).');
        }
        afterDeduction.push({
          id: sanitizeRemoteId(
            `cloth_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          ).slice(0, 80),
          name: clothName,
          quantity: outQty,
          category: 'clothing',
          imageUrl: sanitizeYjImageUrl(entry.imageUrl),
          notes: (entry.passive || entry.subtitle || `Roupa costurada (+${warmthBonus}°C)`)
            .trim()
            .slice(0, 240),
          clothingSlot: slot,
          warmthBonus,
          craftedFromSewing: true,
          catalogId: safeCatalogId,
        });
      }
      const cleanedItems = sanitizeBackpackItemsList(afterDeduction);
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(snapDoc?.equippedClothing, cleanedItems),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Falta "') ||
        error.message.includes('mochila') ||
        error.message.includes('exige') ||
        error.message.includes('Mochila cheia') ||
        error.message.includes('slot'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível costurar esta roupa.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'event',
    title: `Costurou ${outQty}x ${clothName} (+${warmthBonus}°C)`,
    detail: `Usou: ${reqs.map((r) => `${r.qty}x ${r.itemName}`).join(', ')}`,
    actorName: actorName || user.displayName || 'Sobrevivente',
    accentColor: '#f59e0b',
  });
}

export async function equipYjClothingItem(
  partyId: string,
  charId: string,
  slot: YjClothingSlot,
  itemId: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId || !itemId) {
    throw new Error('Selecione um sobrevivente e uma roupa válida.');
  }
  const safeSlot = sanitizeYjClothingSlot(slot);
  if (!safeSlot) throw new Error('Slot de vestuário inválido.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      if (!snap.exists()) {
        throw new Error('Costure uma roupa na estação Costurar antes de equipar.');
      }
      const snapDoc = snap.data() as YjBackpackDoc;
      const items = sanitizeBackpackItemsList(snapDoc.items || []);
      const target = items.find((it) => it.id === itemId);
      if (
        !target ||
        target.quantity <= 0 ||
        target.category !== 'clothing' ||
        target.craftedFromSewing !== true ||
        target.clothingSlot !== safeSlot ||
        !target.catalogId
      ) {
        throw new Error(
          'Somente roupas legítimas costuradas com os ingredientes corretos podem ser equipadas neste slot.',
        );
      }

      const nextEquipped = sanitizeYjEquippedClothing(snapDoc.equippedClothing, items);
      nextEquipped[safeSlot] = {
        itemId: target.id,
        name: target.name,
        slot: safeSlot,
        warmthBonus: clamp(Math.round(Number(target.warmthBonus || 0)), 0, 100),
        imageUrl: sanitizeYjImageUrl(target.imageUrl),
        catalogId: sanitizeRemoteId(target.catalogId).slice(0, 80),
        craftedFromSewing: true,
      };

      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items,
        equippedClothing: nextEquipped,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Costure') || error.message.includes('Somente roupas'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível equipar esta peça.');
    }
  }
}

export async function unequipYjClothingSlot(
  partyId: string,
  charId: string,
  slot: YjClothingSlot,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) return;
  const safeSlot = sanitizeYjClothingSlot(slot);
  if (!safeSlot) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const path = `parties/${safePartyId}/yjBackpacks/${safeCharId}`;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(backpackRef);
      if (!snap.exists()) return;
      const snapDoc = snap.data() as YjBackpackDoc;
      const items = sanitizeBackpackItemsList(snapDoc.items || []);
      const nextEquipped = sanitizeYjEquippedClothing(snapDoc.equippedClothing, items);
      delete nextEquipped[safeSlot];
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items,
        equippedClothing: nextEquipped,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível desequipar esta peça.');
    }
  }
}

export function subscribeToPartyYjBuildings(
  partyId: string | null,
  enabled: boolean,
  onBuildings: (list: YjBuildingDoc[]) => void,
) {
  if (!partyId || !enabled) {
    onBuildings([]);
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  return onSnapshot(
    query(collection(db, 'parties', safePartyId, 'yjBuildings'), limit(40)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as YjBuildingDoc)
        .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      onBuildings(list);
    },
    () => onBuildings([]),
  );
}

export async function buildYjStructure(
  partyId: string,
  charId: string,
  building: YellowjacketsCatalogEntry,
  actorName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !partyId || !charId) throw new Error('Selecione um sobrevivente ativo.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const safeBuildId = sanitizeRemoteId(building.id).slice(0, 80);
  const backpackRef = doc(db, 'parties', safePartyId, 'yjBackpacks', safeCharId);
  const buildRef = doc(db, 'parties', safePartyId, 'yjBuildings', safeBuildId);
  const reqs = sanitizeYjRequirements(building.requirements);
  if (reqs.length === 0) {
    throw new Error('Esta construção exige recursos configurados na mochila.');
  }
  const outQty = clamp(Math.round(building.outputQty || 1), 1, 99);
  const builderName =
    (actorName || user.displayName || user.email?.split('@')[0] || 'Sobrevivente')
      .trim()
      .slice(0, 80) || 'Sobrevivente';
  const path = `parties/${safePartyId}/yjBuildings/${safeBuildId}`;

  try {
    await runTransaction(db, async (tx) => {
      const backpackSnap = await tx.get(backpackRef);
      const buildSnap = await tx.get(buildRef);

      const currentItems: YjBackpackItem[] = backpackSnap.exists()
        ? [...((snapData(backpackSnap) as YjBackpackDoc).items || [])]
        : [];
      if (currentItems.length === 0) {
        throw new Error('A mochila deste sobrevivente está vazia.');
      }
      const afterDeduction = deductRequirementsFromItems(currentItems, reqs);
      const prevCount = buildSnap.exists() ? Number((buildSnap.data() as YjBuildingDoc).builtCount || 0) : 0;

      const cleanedItems = sanitizeBackpackItemsList(afterDeduction);
      const currentEquipped = backpackSnap.exists()
        ? (snapData(backpackSnap) as YjBackpackDoc).equippedClothing
        : undefined;
      tx.set(backpackRef, {
        charId: safeCharId,
        partyId: safePartyId,
        items: cleanedItems,
        equippedClothing: sanitizeYjEquippedClothing(currentEquipped, cleanedItems),
        updatedAt: serverTimestamp(),
      });
      tx.set(buildRef, {
        id: safeBuildId,
        partyId: safePartyId,
        catalogId: safeBuildId,
        name: building.name.trim().slice(0, 80),
        description: (building.description || building.passive || '').trim().slice(0, 400),
        imageUrl: sanitizeYjImageUrl(building.imageUrl),
        builtCount: clamp(prevCount + outQty, 1, 999),
        builtByUid: user.uid,
        builtByName: builderName,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Falta "') ||
        error.message.includes('mochila') ||
        error.message.includes('exige'))
    ) {
      throw error;
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível concluir esta construção.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'event',
    title: `Construiu: ${building.name}`,
    detail: `Recursos usados: ${reqs.map((r) => `${r.qty}x ${r.itemName}`).join(', ')}`,
    actorName: builderName,
    accentColor: '#10b981',
  });
}

function snapData(snap: { data: () => unknown }) {
  return snap.data();
}

export async function deleteYjBuilding(partyId: string, buildId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode remover construções do acampamento.');
  }
  const safePartyId = sanitizeRemoteId(partyId);
  const safeBuildId = sanitizeRemoteId(buildId);
  await deleteDoc(doc(db, 'parties', safePartyId, 'yjBuildings', safeBuildId));
}

export function subscribeToPartyYjTraumas(
  partyId: string | null,
  enabled: boolean,
  onTraumas: (byCharId: Record<string, YjTraumaDoc>) => void,
) {
  if (!partyId || !enabled) {
    onTraumas({});
    return () => {};
  }
  const safePartyId = sanitizeRemoteId(partyId);
  return onSnapshot(
    query(collection(db, 'parties', safePartyId, 'yjTraumas'), limit(30)),
    (snap) => {
      const map: Record<string, YjTraumaDoc> = {};
      for (const d of snap.docs) {
        map[d.id] = d.data() as YjTraumaDoc;
      }
      onTraumas(map);
    },
    () => onTraumas({}),
  );
}

export async function assignCharacterTrauma(
  partyId: string,
  charId: string,
  trauma: YellowjacketsCatalogEntry,
  targetCharName?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode atribuir traumas.');
  }
  if (!partyId || !charId) throw new Error('Personagem inválido.');
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  const safeTraumaId = sanitizeRemoteId(trauma.id).slice(0, 80);
  const path = `parties/${safePartyId}/yjTraumas/${safeCharId}`;
  try {
    await setDoc(doc(db, 'parties', safePartyId, 'yjTraumas', safeCharId), {
      charId: safeCharId,
      partyId: safePartyId,
      traumaId: safeTraumaId,
      title: trauma.name.trim().slice(0, 80),
      description: (trauma.description || '').trim().slice(0, 500),
      effect: (trauma.weakness || trauma.passive || trauma.subtitle || '').trim().slice(0, 360),
      imageUrl: sanitizeYjImageUrl(trauma.imageUrl),
      assignedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (wrapped) {
      throw toReadableServiceError(wrapped, 'Não foi possível atribuir o trauma.');
    }
  }

  await addPartyTimelineEntry(safePartyId, {
    category: 'status',
    title: `Trauma atribuído: ${trauma.name}`,
    detail: targetCharName ? `Sobrevivente marcado: ${targetCharName}` : 'Novo trauma ativo.',
    actorName: 'Mestre',
    accentColor: '#f43f5e',
  });
}

export async function clearCharacterTrauma(partyId: string, charId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isGlobalAdminUser(user)) {
    throw new Error('Apenas o Mestre pode remover traumas.');
  }
  if (!partyId || !charId) return;
  const safePartyId = sanitizeRemoteId(partyId);
  const safeCharId = sanitizeRemoteId(charId);
  await deleteDoc(doc(db, 'parties', safePartyId, 'yjTraumas', safeCharId));
}










