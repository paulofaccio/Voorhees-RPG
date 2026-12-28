/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  ArrowLeft,
  Bell,
  Check,
  Dices,
  Home,
  MessageCircle,
  Minus,
  Moon,
  Palette,
  Pencil,
  Plus,
  Radio,
  Share2,
  SlidersHorizontal,
  Star,
  Type,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  auth,
  isGlobalAdminUser,
  signOutUser,
  testConnection,
} from './firebase';
import {
  CONDITION_OPTIONS,
  CharacterAttribute,
  CharacterAvatar,
  CharacterCondition,
  CharacterSkill,
  CharacterState,
  DEFAULT_CHARACTER,
  EnabledStats,
  InventoryItem,
  MAX_LOBBY_CHARACTERS,
  POSSESSION_STAGES,
  SLASHER_BANNER_URL,
  SpellItem,
  THEME_PRESETS,
  ThemeId,
  YjClassId,
  YjHierarchyRole,
  calculateTotalWeight,
  clamp,
  clampWeight,
  createLocalId,
  formatWeight,
  getContrastColor,
  hexToRgba,
  loadCharacterState,
  sanitizeSavagery,
  sanitizeSkills,
  sanitizeYjClassId,
  sanitizeYjHierarchyRole,
  sanitizeYjSkillPicks,
  saveCharacterState,
} from './types/character';
import {
  SharedSnapshotPayload,
  parseReadOnlySnapshotFromHash,
} from './types/party';
import {
  DEFAULT_HOME_CONFIG,
  DEFAULT_SKILL_CHECK_CONFIG,
  DUEL_KIND_LABELS,
  DiceRollResultDoc,
  DirectChatDoc,
  DuelKind,
  FriendRequestDoc,
  GlobalChatMessageDoc,
  GlobalNotificationDoc,
  HomeConfigDoc,
  HomeWallpaperMap,
  LiveLobbyCharacter,
  LivePartyDoc,
  LiveViewer,
  LobbyEventKind,
  LobbyRosterEntry,
  NotificationKind,
  NpcRelationshipDoc,
  PartyChatDoc,
  PartyNotificationDoc,
  PartyPurchasedSkillDoc,
  PartyTimelineEntryDoc,
  PartyTradeOfferDoc,
  PartyVaultConfigDoc,
  PartyVaultItemDoc,
  PreLobbySlideDoc,
  RpgClueDoc,
  RpgEventCardDoc,
  RpgMapPinDoc,
  RpgQuestDoc,
  RpgUniverse,
  RpgWorldStateDoc,
  SKILL_CHECK_SPEED_META,
  ScreamCatalogEntry,
  SkillCheckConfigDoc,
  SkillCheckFormat,
  SkillCheckModeSetting,
  SkillCheckResultDoc,
  SkillCheckSpeed,
  TUG_PREP_COUNTDOWN_MS,
  TugDuelDoc,
  UserPresenceProfile,
  YellowjacketsCatalogEntry,
  YjBackpackDoc,
  YjBuildingDoc,
  YjTraumaDoc,
  acceptFriendRequest,
  assignLobbyCharacterYjClass,
  broadcastOwnerDiceRoll,
  buildLivePartyInviteLink,
  clearDiceRollResults,
  clearSkillCheckResults,
  closeLobbySession,
  createDefaultRpgWorldState,
  createGlobalNotification,
  createLiveParty,
  createPartyNotification,
  deleteDiceRollResult,
  deleteFriendRequest,
  deleteGlobalChatMessage,
  deleteGlobalNotification,
  deleteLiveParty,
  deletePartyNotification,
  deleteRemoteAttribute,
  deleteRemoteItem,
  deleteRemoteLobbyCharacter,
  deleteRemoteSpell,
  deleteSkillCheckResult,
  endDiceTurn,
  fetchUserProfilesByIds,
  findMyOwnedParties,
  getFriendCodeForUid,
  getOrCreateDirectChat,
  grantDiceTurn,
  incrementTugDuelTaps,
  isCompetitionDuelMode,
  livePartyToCharacterState,
  mergeHomeConfigWithWallpapers,
  parseLivePartyIdFromHash,
  publishHomeActiveParty,
  purchaseLobbySkill,
  purchaseYjHiveSkill,
  refundLobbySkill,
  registerAsViewer,
  removePartyViewer,
  reopenLobbySession,
  resetYjCharacterHivePick,
  saveRpgWorldStatePartial,
  sendFriendRequestByCode,
  sendFriendRequestByUid,
  sendGlobalChatMessage,
  startLobbyTimer,
  stopLobbyTimer,
  submitSkillCheckResult,
  submitTurnDiceRoll,
  subscribeToDiceRollResults,
  subscribeToFriendProfile,
  subscribeToGlobalChat,
  subscribeToGlobalNotifications,
  subscribeToHomeConfig,
  subscribeToHomeWallpapers,
  subscribeToLiveParty,
  subscribeToMyDirectChats,
  subscribeToMyFriendRequests,
  subscribeToMyUserProfile,
  subscribeToPartyCharacterIds,
  subscribeToPartyChats,
  subscribeToPartyNotifications,
  subscribeToPartyPurchasedSkills,
  subscribeToPartyTimeline,
  subscribeToPartyTradeOffers,
  subscribeToPartyVaultConfig,
  subscribeToPartyVaultItems,
  subscribeToPartyViewers,
  subscribeToPartyYjBackpacks,
  subscribeToPartyYjBuildings,
  subscribeToPartyYjTraumas,
  subscribeToPreLobbySlides,
  subscribeToRpgClues,
  subscribeToRpgEventCards,
  subscribeToRpgMapPins,
  subscribeToRpgQuests,
  subscribeToRpgWorldState,
  subscribeToScreamCatalog,
  subscribeToSkillCheckConfig,
  subscribeToSkillCheckResults,
  subscribeToTugDuel,
  subscribeToUserNpcRelationships,
  subscribeToUserProfilesByIds,
  subscribeToYellowjacketsCatalog,
  addPartyTimelineEntry,
  syncPartyScalars,
  toReadableServiceError,
  triggerLiveSkillCheck,
  triggerLiveTugDuel,
  triggerLobbySfx,
  unlockStandardAchievement,
  updateHomeConfig,
  updateLobbyAmbient,
  updateLobbyCharacterEconomy,
  updateLobbyCharacterGang,
  updateLobbyCharacterSavagery,
  updateLobbyMusic,
  updateLobbyScreenEffect,
  updateSkillCheckSettings,
  upsertMyPresence,
  upsertRemoteAttribute,
  upsertRemoteItem,
  upsertRemoteLobbyCharacter,
  upsertRemoteSpell,
} from './services/partyService';
import { subscribeToCidadeRanking } from './services/cidadeDormeService';
import { EventCardCategory } from './data/campaignSystemsCatalog';
import {
  ALL_PURCHASABLE_SKILLS_BY_ID,
  RPG_GANGS_BY_ID,
  RpgGangId,
} from './data/escolaBiblicaCatalog';
import {
  ChatReadState,
  countUnreadGlobalMessages,
  getThreadKey,
  isThreadUnread,
  loadChatReadState,
  saveChatReadState,
} from './utils/chatReadState';
import {
  loadCachedHomeConfig,
  loadCachedPreLobbySlides,
  saveCachedHomeConfig,
  saveCachedPreLobbySlides,
} from './utils/preLobbyCache';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { DiceRollResult } from './utils/dice';
import { StatMeter } from './components/StatMeter';
import { StatusPanel } from './components/StatusPanel';
import { SurvivalPanel } from './components/SurvivalPanel';
import { AttributesPanel } from './components/AttributesPanel';
import { LongRestModal } from './components/LongRestModal';
import { InventoryPanel } from './components/InventoryPanel';
import { NotesPanel } from './components/NotesPanel';
import { ThemeModal } from './components/ThemeModal';
import { StatsConfigModal } from './components/StatsConfigModal';
import { PartyModal } from './components/PartyModal';
import { DiceRollerModal } from './components/DiceRollerModal';
import { ViewerCard } from './components/ViewerCard';
import { LobbyView } from './components/LobbyView';
import { GmLobbyBar } from './components/GmLobbyBar';
import { VisualThumbnail } from './components/IconLibrary';
import { AnimatedBackground } from './components/AnimatedBackground';
import {
  AmbientRainOverlay,
  ScreenVisualEffectId,
} from './components/AmbientRainOverlay';
import { PersonalBackgroundModal, PersonalPrefsTab } from './components/PersonalBackgroundModal';
import { SoundboardModal, AmbientFieldKey } from './components/SoundboardModal';
import { HomeHubView } from './components/HomeHubView';
import {
  HomeChatsDrawer,
  HomeChatsDrawerTab,
} from './components/HomeChatsDrawer';
import { ChatFriendOption, ChatHubView } from './components/ChatHubView';
import {
  NotificationScope,
  NotificationsModal,
} from './components/NotificationsModal';
import { FriendsModal } from './components/FriendsModal';
import { AccountProfileModal } from './components/AccountProfileModal';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import {
  HomeBackgroundModal,
  HomeBgTarget,
} from './components/HomeBackgroundModal';
import { PreLobbyView, WorldCoverField } from './components/PreLobbyView';
import { VoorheesModal } from './components/VoorheesModal';
import {
  CatalogMainTab,
  EscolaBiblicaHomeModal,
} from './components/EscolaBiblicaCatalog';
import { ScreamHomeModal } from './components/ScreamCatalog';
import {
  YellowjacketsCraftModal,
  YellowjacketsHomeModal,
  YellowjacketsTab,
} from './components/YellowjacketsCatalog';
import {
  YELLOWJACKETS_STARTER_CATALOG,
  YJ_BASE_ATTRIBUTES,
  YJ_BASE_SKILLS,
  YellowjacketsCraftKind,
  applyYjClassBonusDelta,
  createYellowjacketsBaseAttributes,
  createYellowjacketsBaseSkills,
  getYjClassMeta,
  getYjSavageryStage,
  normalizeYellowjacketsAttributes,
} from './data/yellowjacketsDefaults';
import { NpcCharactersModal } from './components/NpcCharactersModal';
import { CampaignCluesModal } from './components/CampaignCluesModal';
import { CampaignMapModal } from './components/CampaignMapModal';
import { TurnOrderModal } from './components/TurnOrderModal';
import { CampaignRecapModal } from './components/CampaignRecapModal';
import { CampaignQuestsModal } from './components/CampaignQuestsModal';
import { PartyTimelineModal } from './components/PartyTimelineModal';
import { EventDeckModal } from './components/EventDeckModal';
import { PartyVaultTradeModal } from './components/PartyVaultTradeModal';
import {
  ActiveLiveEventCard,
  LiveEventCardOverlay,
} from './components/LiveEventCardOverlay';
import {
  ActiveSkillCheckInstance,
  SkillCheckOverlay,
  SkillCheckResolution,
} from './components/SkillCheckOverlay';
import {
  ActiveTugDuelInstance,
  TugOfWarOverlay,
} from './components/TugOfWarOverlay';
import { SkillCheckBroadcastBanner } from './components/SkillCheckBroadcastBanner';
import { DiceBroadcastBanner } from './components/DiceBroadcastBanner';
import {
  AudioUnlockBanner,
  SessionTimerBanner,
} from './components/SessionTimerBanner';
import {
  AmbientEffectId,
  EffectiveBackground,
  PersonalBackgroundSettings,
  applyPersonalVisuals,
  getBackgroundPresetById,
  loadPersonalBackground,
  resolveEffectiveBackground,
  resolveEffectiveBackgroundWithGlobal,
  savePersonalBackground,
} from './utils/backgrounds';
import {
  PersonalFontId,
  applyPersonalFont,
  loadPersonalFont,
  savePersonalFont,
} from './utils/fonts';
import {
  AMBIENT_MUSIC_TRACKS,
  MusicTrackId,
  SOUNDBOARD_SFX,
  SoundEffectId,
  SoundPreferences,
  loadSoundPreferences,
  saveSoundPreferences,
  soundEngine,
} from './utils/soundEngine';

const CidadeDormeView = lazy(() =>
  import('./components/CidadeDormeView').then((m) => ({
    default: m.CidadeDormeView,
  })),
);

function parseCidadeRoomIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!hash.startsWith('#cidade=')) return null;
  const raw = decodeURIComponent(hash.slice('#cidade='.length)).trim();
  return /^[A-Za-z0-9_-]{4,40}$/.test(raw) ? raw : null;
}

type MeterKey = 'hp' | 'mana' | 'stamina' | 'hunger' | 'thirst';

const ACTIVE_PARTY_KEY = 'rpg_active_party_id_v1';
const PARTY_NAME_KEY = 'rpg_party_name_v1';
const ROSTER_STORAGE_KEY = 'rpg_lobby_roster_v1';
const ACTIVE_CHAR_ID_KEY = 'rpg_active_char_id_v1';
const SCREAM_ACTIVE_PARTY_KEY = 'rpg_scream_active_party_id_v1';
const SCREAM_PARTY_NAME_KEY = 'rpg_scream_party_name_v1';
const SCREAM_ROSTER_STORAGE_KEY = 'rpg_scream_lobby_roster_v1';
const SCREAM_ACTIVE_CHAR_ID_KEY = 'rpg_scream_active_char_id_v1';
const YJ_ACTIVE_PARTY_KEY = 'rpg_yj_active_party_id_v1';
const YJ_PARTY_NAME_KEY = 'rpg_yj_party_name_v1';
const YJ_ROSTER_STORAGE_KEY = 'rpg_yj_lobby_roster_v1';
const YJ_ACTIVE_CHAR_ID_KEY = 'rpg_yj_active_char_id_v1';
const LAST_SEEN_NOTIF_KEY = 'rpg_last_seen_notif_v1';

function resolveSafeUniverse(value?: string | null): RpgUniverse {
  if (value === 'scream') return 'scream';
  if (value === 'yellowjackets') return 'yellowjackets';
  return 'escola';
}

function getDefaultUniversePartyName(
  universe: RpgUniverse,
  fallbackEscola = 'Mesa de RPG',
): string {
  if (universe === 'scream') return 'Mesa Scream';
  if (universe === 'yellowjackets') return 'Mesa Yellowjackets';
  return fallbackEscola;
}

function getUniverseStorageKeys(universe: RpgUniverse) {
  if (universe === 'scream') {
    return {
      partyKey: SCREAM_ACTIVE_PARTY_KEY,
      nameKey: SCREAM_PARTY_NAME_KEY,
      rosterKey: SCREAM_ROSTER_STORAGE_KEY,
      charIdKey: SCREAM_ACTIVE_CHAR_ID_KEY,
    };
  }
  if (universe === 'yellowjackets') {
    return {
      partyKey: YJ_ACTIVE_PARTY_KEY,
      nameKey: YJ_PARTY_NAME_KEY,
      rosterKey: YJ_ROSTER_STORAGE_KEY,
      charIdKey: YJ_ACTIVE_CHAR_ID_KEY,
    };
  }
  return {
    partyKey: ACTIVE_PARTY_KEY,
    nameKey: PARTY_NAME_KEY,
    rosterKey: ROSTER_STORAGE_KEY,
    charIdKey: ACTIVE_CHAR_ID_KEY,
  };
}

function loadInitialRoster(universe: RpgUniverse = 'escola'): LobbyRosterEntry[] {
  const { rosterKey } = getUniverseStorageKeys(universe);
  try {
    const raw = window.localStorage.getItem(rosterKey);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned: LobbyRosterEntry[] = parsed
          .slice(0, MAX_LOBBY_CHARACTERS)
          .filter(
            (e): e is LobbyRosterEntry =>
              Boolean(e && typeof e === 'object' && 'id' in e && 'character' in e),
          )
          .map((e) => {
            const rawAttrs = Array.isArray(e.character?.attributes)
              ? e.character.attributes
              : [];
            const rawSkills = sanitizeSkills(e.character?.skills);
            return {
              id: typeof e.id === 'string' && e.id ? e.id : createLocalId('char'),
              character: {
                ...DEFAULT_CHARACTER,
                ...e.character,
                level: clamp(e.character?.level ?? 1, 1, 999),
                money: clamp(e.character?.money ?? 0, -999999, 999999),
                fame: clamp(e.character?.fame ?? 0, -999999, 999999),
                attributes:
                  universe === 'yellowjackets'
                    ? normalizeYellowjacketsAttributes(
                        rawAttrs,
                        sanitizeYjClassId(e.character?.yjClassId),
                      ).attributes
                    : rawAttrs,
                skills:
                  universe === 'yellowjackets' && rawSkills.length === 0
                    ? createYellowjacketsBaseSkills()
                    : rawSkills,
                yjClassId: sanitizeYjClassId(e.character?.yjClassId),
                yjSkillPicks: sanitizeYjSkillPicks(e.character?.yjSkillPicks),
                savagery: sanitizeSavagery(e.character?.savagery),
                yjHierarchyRole: sanitizeYjHierarchyRole(e.character?.yjHierarchyRole),
              },
              assignedPlayerId:
                typeof e.assignedPlayerId === 'string' ? e.assignedPlayerId : '',
              assignedPlayerName:
                typeof e.assignedPlayerName === 'string' ? e.assignedPlayerName : '',
              lastEventKind: e.lastEventKind ?? '',
              lastEventDelta:
                typeof e.lastEventDelta === 'number' ? e.lastEventDelta : 0,
              lastEventSeq:
                typeof e.lastEventSeq === 'number' ? e.lastEventSeq : 0,
            };
          });
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch {
    // fallback to single character
  }
  const baseChar =
    universe === 'scream'
      ? {
          ...DEFAULT_CHARACTER,
          name: 'Sobrevivente 1',
          theme: { ...DEFAULT_CHARACTER.theme, id: 'slasher' as ThemeId },
        }
      : universe === 'yellowjackets'
        ? {
            ...DEFAULT_CHARACTER,
            name: 'Sobrevivente 1',
            theme: { ...DEFAULT_CHARACTER.theme, id: 'dark' as ThemeId },
            attributes: createYellowjacketsBaseAttributes(),
            skills: createYellowjacketsBaseSkills(),
            yjClassId: '' as const,
            yjSkillPicks: [],
            savagery: 0,
            yjHierarchyRole: 'sobrevivente' as const,
          }
        : loadCharacterState();
  return [
    {
      id:
        universe === 'scream'
          ? 'scream-char-main'
          : universe === 'yellowjackets'
            ? 'yj-char-main'
            : 'char-main',
      character: baseChar,
      assignedPlayerId: '',
      assignedPlayerName: '',
      lastEventKind: '',
      lastEventDelta: 0,
      lastEventSeq: 0,
    },
  ];
}

function saveRoster(entries: LobbyRosterEntry[], universe: RpgUniverse = 'escola') {
  const { rosterKey } = getUniverseStorageKeys(universe);
  try {
    window.localStorage.setItem(rosterKey, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

function formatRollBreakdown(result: DiceRollResult): string {
  const parts = result.terms.map((t, i) => {
    const prefix = i === 0 ? (t.sign < 0 ? '-' : '') : t.sign < 0 ? ' - ' : ' + ';
    return `${prefix}[${t.rolls.join(', ')}]`;
  });
  if (result.modifier > 0) parts.push(` + ${result.modifier}`);
  else if (result.modifier < 0) parts.push(` - ${Math.abs(result.modifier)}`);
  return parts.join('').slice(0, 240);
}

function resolveHomeHubBackground(
  homeConfig: HomeConfigDoc,
  personalBg: PersonalBackgroundSettings,
  fallbackTableImage: string | null,
  fallbackOverlay: number,
): EffectiveBackground {
  if (homeConfig.bgMode === 'preset' && homeConfig.presetId) {
    const preset = getBackgroundPresetById(homeConfig.presetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: homeConfig.bgOverlay,
        effect: preset.defaultEffect,
        label: preset.title,
      };
    }
  }
  if (
    (homeConfig.bgMode === 'upload' || homeConfig.bgMode === 'url') &&
    homeConfig.bgImage
  ) {
    return {
      imageUrl: homeConfig.bgImage,
      sceneBackdrop: null,
      overlay: homeConfig.bgOverlay,
      effect: 'none',
      label: 'Fundo global do Início',
    };
  }
  return resolveEffectiveBackground(
    personalBg,
    fallbackTableImage,
    fallbackOverlay,
    'cozy-campfire',
  );
}

interface ResolvedPreLobbyBackground extends EffectiveBackground {
  slideshowUrls?: string[];
  slideDurationSec?: number;
}

function resolvePreLobbyBackground(
  homeConfig: HomeConfigDoc,
  _personalBg: PersonalBackgroundSettings,
  homeConfigLoaded: boolean,
  preLobbySlides: PreLobbySlideDoc[],
): ResolvedPreLobbyBackground {
  if (!homeConfigLoaded) {
    return {
      imageUrl: null,
      sceneBackdrop: null,
      overlay: 72,
      effect: 'none',
      label: 'Carregando...',
    };
  }

  const globalEffect = homeConfig.preLobbyEffect ?? 'none';
  const resolveEffectiveEffect = (
    presetDefault?: AmbientEffectId,
  ): AmbientEffectId => {
    if (globalEffect !== 'none') return globalEffect;
    return presetDefault ?? 'none';
  };

  if (homeConfig.preLobbyBgMode === 'slideshow') {
    const slideUrls = preLobbySlides
      .map((s) => s.imageUrl)
      .filter((url) => typeof url === 'string' && url.length > 0);
    if (slideUrls.length === 0 && homeConfig.preLobbyBgImage) {
      slideUrls.push(homeConfig.preLobbyBgImage);
    }
    if (slideUrls.length > 0) {
      return {
        imageUrl: slideUrls[0],
        slideshowUrls: slideUrls,
        slideDurationSec: homeConfig.preLobbySlideDurationSec ?? 15,
        sceneBackdrop: null,
        overlay: homeConfig.preLobbyBgOverlay ?? 48,
        effect: resolveEffectiveEffect('none'),
        label: 'Slideshow do Pré-Início',
      };
    }
  }

  if (homeConfig.preLobbyBgMode === 'preset' && homeConfig.preLobbyPresetId) {
    const preset = getBackgroundPresetById(homeConfig.preLobbyPresetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: homeConfig.preLobbyBgOverlay ?? 48,
        effect: resolveEffectiveEffect(preset.defaultEffect),
        label: preset.title,
      };
    }
  }
  if (
    (homeConfig.preLobbyBgMode === 'upload' || homeConfig.preLobbyBgMode === 'url') &&
    homeConfig.preLobbyBgImage
  ) {
    return {
      imageUrl: homeConfig.preLobbyBgImage,
      sceneBackdrop: null,
      overlay: homeConfig.preLobbyBgOverlay ?? 48,
      effect: resolveEffectiveEffect('none'),
      label: 'Fundo global do Pré-Início',
    };
  }
  const defaultPreset = getBackgroundPresetById('cozy-campfire');
  return {
    imageUrl: defaultPreset?.imageUrl ?? null,
    imageFilter: defaultPreset?.imageFilter,
    sceneBackdrop: defaultPreset?.sceneBackdrop ?? null,
    overlay: homeConfig.preLobbyBgOverlay ?? 48,
    effect: resolveEffectiveEffect(defaultPreset?.defaultEffect ?? 'embers'),
    label: defaultPreset?.title ?? 'Fogueira do Acampamento',
  };
}

function resolveScreamHubBackground(
  homeConfig: HomeConfigDoc,
  personalBg: PersonalBackgroundSettings,
  fallbackTableImage: string | null,
  fallbackOverlay: number,
): EffectiveBackground {
  if (homeConfig.screamBgMode === 'preset' && homeConfig.screamPresetId) {
    const preset = getBackgroundPresetById(homeConfig.screamPresetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: homeConfig.screamBgOverlay ?? 50,
        effect: preset.defaultEffect,
        label: preset.title,
      };
    }
  }
  if (
    (homeConfig.screamBgMode === 'upload' || homeConfig.screamBgMode === 'url') &&
    homeConfig.screamBgImage
  ) {
    return {
      imageUrl: homeConfig.screamBgImage,
      sceneBackdrop: null,
      overlay: homeConfig.screamBgOverlay ?? 50,
      effect: 'none',
      label: 'Fundo global do RPG de Scream',
    };
  }
  return resolveEffectiveBackground(
    personalBg,
    fallbackTableImage,
    fallbackOverlay,
    'hcozy-neon-motel',
  );
}

function resolveYellowjacketsHubBackground(
  homeConfig: HomeConfigDoc,
  personalBg: PersonalBackgroundSettings,
  fallbackTableImage: string | null,
  fallbackOverlay: number,
): EffectiveBackground {
  if (
    homeConfig.yellowjacketsBgMode === 'preset' &&
    homeConfig.yellowjacketsPresetId
  ) {
    const preset = getBackgroundPresetById(homeConfig.yellowjacketsPresetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
        effect: preset.defaultEffect,
        label: preset.title,
      };
    }
  }
  if (
    (homeConfig.yellowjacketsBgMode === 'upload' ||
      homeConfig.yellowjacketsBgMode === 'url') &&
    homeConfig.yellowjacketsBgImage
  ) {
    return {
      imageUrl: homeConfig.yellowjacketsBgImage,
      sceneBackdrop: null,
      overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
      effect: 'none',
      label: 'Fundo global do RPG Yellowjackets',
    };
  }
  return resolveEffectiveBackground(
    personalBg,
    fallbackTableImage,
    fallbackOverlay,
    'cozy-campfire',
  );
}

export default function App() {
  const [activeUniverse, setActiveUniverse] = useState<RpgUniverse>('escola');
  const [roster, setRoster] = useState<LobbyRosterEntry[]>(() =>
    loadInitialRoster('escola'),
  );
  const [activeCharId, setActiveCharId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_CHAR_ID_KEY) ?? 'char-main';
    } catch {
      return 'char-main';
    }
  });
  const activeRosterEntry =
    roster.find((r) => r.id === activeCharId) ?? roster[0];
  const character = activeRosterEntry.character;

  const setCharacter: React.Dispatch<React.SetStateAction<CharacterState>> = (
    action,
  ) => {
    setRoster((prev) => {
      const targetId =
        prev.some((e) => e.id === activeCharId) ? activeCharId : prev[0].id;
      return prev.map((entry) => {
        if (entry.id !== targetId) return entry;
        const nextChar =
          typeof action === 'function' ? action(entry.character) : action;

        // Track compact lobby event for real-time FX across all clients
        let lastEventKind: LobbyEventKind = entry.lastEventKind;
        let lastEventDelta = entry.lastEventDelta;
        let lastEventSeq = entry.lastEventSeq;
        const hpDiff = nextChar.hp.current - entry.character.hp.current;
        const shieldDiff = (nextChar.shield ?? 0) - (entry.character.shield ?? 0);
        const levelDiff = (nextChar.level ?? 1) - (entry.character.level ?? 1);

        if (hpDiff < 0) {
          lastEventKind = 'damage';
          lastEventDelta = hpDiff;
          lastEventSeq += 1;
        } else if (hpDiff > 0) {
          lastEventKind = 'heal';
          lastEventDelta = hpDiff;
          lastEventSeq += 1;
        } else if (shieldDiff !== 0) {
          lastEventKind = 'shield';
          lastEventDelta = shieldDiff;
          lastEventSeq += 1;
        } else if (levelDiff > 0) {
          lastEventKind = 'levelup';
          lastEventDelta = nextChar.level ?? 1;
          lastEventSeq += 1;
        }

        return {
          ...entry,
          character: nextChar,
          lastEventKind,
          lastEventDelta,
          lastEventSeq,
        };
      });
    });
  };

  const [groupName, setGroupName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(PARTY_NAME_KEY) ?? '';
    } catch {
      return '';
    }
  });

  // Firebase Auth state & profile
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserPresenceProfile | null>(
    null,
  );
  const [rawHomeConfig, setRawHomeConfig] = useState<HomeConfigDoc>(
    () => loadCachedHomeConfig() ?? DEFAULT_HOME_CONFIG,
  );
  const [homeWallpapers, setHomeWallpapers] = useState<HomeWallpaperMap>({});
  const homeConfig = mergeHomeConfigWithWallpapers(rawHomeConfig, homeWallpapers);
  const [homeConfigLoaded, setHomeConfigLoaded] = useState<boolean>(
    () => loadCachedHomeConfig() !== null,
  );
  const [preLobbySlides, setPreLobbySlides] = useState<PreLobbySlideDoc[]>([]);
  const [skillCheckConfig, setSkillCheckConfig] =
    useState<SkillCheckConfigDoc>(DEFAULT_SKILL_CHECK_CONFIG);
  const [skillCheckResults, setSkillCheckResults] = useState<
    SkillCheckResultDoc[]
  >([]);
  const isGlobalAdmin = isGlobalAdminUser(user);

  // Live Party (Owner)
  const [activePartyId, setActivePartyId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_PARTY_KEY);
    } catch {
      return null;
    }
  });
  const [ownerLiveParty, setOwnerLiveParty] = useState<LivePartyDoc | null>(
    null,
  );
  const [viewers, setViewers] = useState<LiveViewer[]>([]);
  const [syncStatus, setSyncStatus] = useState<
    'idle' | 'syncing' | 'synced' | 'error'
  >('idle');

  // Live Party Viewer (from #party=CODE)
  const [watchPartyId, setWatchPartyId] = useState<string | null>(() =>
    parseLivePartyIdFromHash(),
  );
  const [watchedParty, setWatchedParty] = useState<LivePartyDoc | null>(null);
  const [watchedItems, setWatchedItems] = useState<InventoryItem[]>([]);
  const [watchedSpells, setWatchedSpells] = useState<SpellItem[]>([]);
  const [watchedAttributes, setWatchedAttributes] = useState<
    CharacterAttribute[]
  >([]);
  const [watchedCharacters, setWatchedCharacters] = useState<
    LiveLobbyCharacter[]
  >([]);
  const [watchedViewers, setWatchedViewers] = useState<LiveViewer[]>([]);
  const [watchLoading, setWatchLoading] = useState(false);
  const [watchMissing, setWatchMissing] = useState(false);
  const [watchError, setWatchError] = useState<string | null>(null);
  const [liveReconnectSeq, setLiveReconnectSeq] = useState(0);
  const [viewerJoined, setViewerJoined] = useState(false);
  const [viewerInspectChar, setViewerInspectChar] =
    useState<LiveLobbyCharacter | null>(null);

  // Legacy offline snapshot (#consulta=...)
  const [sharedSnapshot, setSharedSnapshot] =
    useState<SharedSnapshotPayload | null>(() =>
      parseReadOnlySnapshotFromHash(),
    );

  // UI state
  const [restModalOpen, setRestModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [diceModalOpen, setDiceModalOpen] = useState(false);
  const [bgModalOpen, setBgModalOpen] = useState(false);
  const [bgModalTab, setBgModalTab] = useState<PersonalPrefsTab>('font');
  const [soundboardOpen, setSoundboardOpen] = useState(false);
  const [cidadeRoomId, setCidadeRoomId] = useState<string | null>(() =>
    parseCidadeRoomIdFromHash(),
  );
  const [appScreen, setAppScreen] = useState<'prelobby' | 'sheet' | 'home' | 'chats' | 'cidade'>(() =>
    parseCidadeRoomIdFromHash() ? 'cidade' : 'prelobby',
  );
  const [viewerScreen, setViewerScreen] = useState<'prelobby' | 'home' | 'lobby' | 'chats' | 'cidade'>(() =>
    parseCidadeRoomIdFromHash() ? 'cidade' : 'prelobby',
  );
  const [personalBg, setPersonalBg] = useState<PersonalBackgroundSettings>(() =>
    loadPersonalBackground(),
  );
  const [fontId, setFontId] = useState<PersonalFontId>(() => loadPersonalFont());
  const [soundPrefs, setSoundPrefs] = useState<SoundPreferences>(() =>
    loadSoundPreferences(),
  );
  const [localAmbient, setLocalAmbient] = useState<Record<AmbientFieldKey, boolean>>({
    ambientRain: false,
    ambientStorm: false,
    ambientFire: false,
    ambientWind: false,
    ambientOcean: false,
    ambientCrickets: false,
    ambientCave: false,
    ambientDrone: false,
  });
  const [localMusic, setLocalMusic] = useState<MusicTrackId | ''>('');
  const [localScreenEffect, setLocalScreenEffect] = useState<ScreenVisualEffectId>('');
  const prevOwnerMusicPartyIdRef = useRef<string | null>(null);
  const [lightningFlashKey, setLightningFlashKey] = useState(0);
  const [warmFlashKey, setWarmFlashKey] = useState(0);
  const [jumpscareFlashKey, setJumpscareFlashKey] = useState(0);
  const [screenShaking, setScreenShaking] = useState(false);

  const [notificationsModalOpen, setNotificationsModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<PartyNotificationDoc[]>([]);
  const [globalNotifications, setGlobalNotifications] = useState<GlobalNotificationDoc[]>([]);
  const [lastSeenNotifMs, setLastSeenNotifMs] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(LAST_SEEN_NOTIF_KEY);
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const [friendsModalOpen, setFriendsModalOpen] = useState(false);
  const [friendRequests, setFriendRequests] = useState<FriendRequestDoc[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<Record<string, UserPresenceProfile>>({});
  const [directChats, setDirectChats] = useState<DirectChatDoc[]>([]);
  const [activeDirectChatId, setActiveDirectChatId] = useState<string | null>(null);
  const [globalChatMessages, setGlobalChatMessages] = useState<GlobalChatMessageDoc[]>([]);
  const [chatReadState, setChatReadState] = useState<ChatReadState>(() =>
    loadChatReadState(null),
  );
  const [inspectedPlayer, setInspectedPlayer] = useState<{ uid: string; name: string } | null>(null);

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [homeBgModalOpen, setHomeBgModalOpen] = useState(false);
  const [homeBgModalTarget, setHomeBgModalTarget] = useState<HomeBgTarget>('home');
  const [homeChatsDrawerOpen, setHomeChatsDrawerOpen] = useState(false);
  const [homeChatsDrawerTab, setHomeChatsDrawerTab] =
    useState<HomeChatsDrawerTab>('global');
  const [voorheesModalOpen, setVoorheesModalOpen] = useState(false);
  const [activeSkillCheck, setActiveSkillCheck] =
    useState<ActiveSkillCheckInstance | null>(null);
  const [liveTugDuel, setLiveTugDuel] = useState<TugDuelDoc | null>(null);
  const [activeTugDuel, setActiveTugDuel] =
    useState<ActiveTugDuelInstance | null>(null);
  const [broadcastSkillResults, setBroadcastSkillResults] = useState<
    SkillCheckResultDoc[]
  >([]);
  const [diceRollResults, setDiceRollResults] = useState<DiceRollResultDoc[]>([]);
  const [broadcastDiceResults, setBroadcastDiceResults] = useState<
    DiceRollResultDoc[]
  >([]);
  const [closingSession, setClosingSession] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(() =>
    soundEngine.isAudioBlocked(),
  );
  const [audioMuted, setAudioMuted] = useState(() =>
    soundEngine.isMutedOrDisabled(),
  );
  const [remotePartyCharIds, setRemotePartyCharIds] = useState<string[]>([]);
  const [ownerRemoteChars, setOwnerRemoteChars] = useState<LiveLobbyCharacter[]>([]);
  const [purchasedSkills, setPurchasedSkills] = useState<PartyPurchasedSkillDoc[]>([]);
  const [screamCatalogEntries, setScreamCatalogEntries] = useState<ScreamCatalogEntry[]>([]);
  const [yjCatalogEntries, setYjCatalogEntries] = useState<YellowjacketsCatalogEntry[]>([]);
  const [yjBackpacksByChar, setYjBackpacksByChar] = useState<Record<string, YjBackpackDoc>>({});
  const [yjBuildings, setYjBuildings] = useState<YjBuildingDoc[]>([]);
  const [yjTraumasByChar, setYjTraumasByChar] = useState<Record<string, YjTraumaDoc>>({});
  const [yjHomeModalOpen, setYjHomeModalOpen] = useState(false);
  const [yjHomeInitialTab, setYjHomeInitialTab] = useState<YellowjacketsTab>('class');
  const [yjCraftModalOpen, setYjCraftModalOpen] = useState(false);
  const [yjCraftScope, setYjCraftScope] = useState<'craft' | 'criar' | 'cook'>('criar');
  const [yjCraftInitialFilter, setYjCraftInitialFilter] = useState<'all' | YellowjacketsCraftKind>('all');
  const [assignedPlayerProfiles, setAssignedPlayerProfiles] = useState<
    Record<string, UserPresenceProfile>
  >({});
  const [skillShopModalOpen, setSkillShopModalOpen] = useState(false);
  const [skillShopInitialTab, setSkillShopInitialTab] =
    useState<CatalogMainTab>('shop');
  const [npcModalOpen, setNpcModalOpen] = useState(false);
  const [cluesModalOpen, setCluesModalOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [turnOrderModalOpen, setTurnOrderModalOpen] = useState(false);
  const [recapModalOpen, setRecapModalOpen] = useState(false);
  const [questsModalOpen, setQuestsModalOpen] = useState(false);
  const [eventDeckModalOpen, setEventDeckModalOpen] = useState(false);
  const [timelineModalOpen, setTimelineModalOpen] = useState(false);
  const [vaultTradeModalOpen, setVaultTradeModalOpen] = useState(false);
  const [worldState, setWorldState] = useState<RpgWorldStateDoc>(() =>
    createDefaultRpgWorldState('escola'),
  );
  const [rpgClues, setRpgClues] = useState<RpgClueDoc[]>([]);
  const [rpgMapPins, setRpgMapPins] = useState<RpgMapPinDoc[]>([]);
  const [rpgQuests, setRpgQuests] = useState<RpgQuestDoc[]>([]);
  const [rpgEventCards, setRpgEventCards] = useState<RpgEventCardDoc[]>([]);
  const [partyTimeline, setPartyTimeline] = useState<PartyTimelineEntryDoc[]>([]);
  const [vaultConfig, setVaultConfig] = useState<PartyVaultConfigDoc>({
    goldBalance: 0,
    lastActorUid: '',
    lastActorName: '',
    lastTxCharId: '',
  });
  const [vaultItems, setVaultItems] = useState<PartyVaultItemDoc[]>([]);
  const [tradeOffers, setTradeOffers] = useState<PartyTradeOfferDoc[]>([]);
  const [activeLiveEventCard, setActiveLiveEventCard] =
    useState<ActiveLiveEventCard | null>(null);
  const prevEventCardBaselineRef = useRef<{ partyId: string; seq: number } | null>(
    null,
  );
  const [myNpcRelationships, setMyNpcRelationships] = useState<
    Record<string, NpcRelationshipDoc>
  >({});
  const [npcSeenAtMs, setNpcSeenAtMs] = useState<number>(0);
  const prevNpcRelMaxMsRef = useRef<number | null>(null);
  const npcModalOpenRef = useRef(npcModalOpen);
  npcModalOpenRef.current = npcModalOpen;

  const [ownerChats, setOwnerChats] = useState<PartyChatDoc[]>([]);
  const [watchedChats, setWatchedChats] = useState<PartyChatDoc[]>([]);
  const [previewViewer, setPreviewViewer] = useState(false);
  const [previewLobby, setPreviewLobby] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string>(
    'Salvo automaticamente',
  );
  const [toast, setToast] = useState<string | null>(null);
  const [hpVignette, setHpVignette] = useState<{
    id: number;
    kind: 'damage' | 'heal' | 'shield';
  } | null>(null);

  const isFirstRender = useRef(true);
  const toastTimer = useRef<number | null>(null);
  const vignetteTimer = useRef<number | null>(null);
  const shakeTimer = useRef<number | null>(null);
  const vignetteCounter = useRef(0);
  const scalarSyncTimer = useRef<number | null>(null);
  const lobbyCharSyncTimers = useRef<Record<string, number>>({});
  const itemQtyTimers = useRef<Record<string, number>>({});
  const attrValueTimers = useRef<Record<string, number>>({});
  const lastScalarSignature = useRef<string>('');
  const liveOwnerReady = useRef(false);
  const prevViewerTurnStatus = useRef<string>('idle');
  const prevOwnerRollSeq = useRef<number>(0);
  const prevSfxBaselineRef = useRef<{ partyId: string; seq: number } | null>(null);
  const prevTopNotifIdRef = useRef<string | null>(null);
  const prevTopGlobalNotifIdRef = useRef<string | null>(null);
  const prevClosedSeqRef = useRef<number | null>(null);
  const wasViewerJoinedRef = useRef(false);
  const latestWatchedLobbyOpenRef = useRef(true);
  const lastSeenSkillCheckSeqRef = useRef<number | null>(null);
  const lastSeenTugSeqRef = useRef<number | null>(null);
  const localSkillCheckKeyRef = useRef(0);
  const seenSkillResultIdsRef = useRef<Set<string> | null>(null);
  const broadcastSkillTimerRef = useRef<number | null>(null);
  const seenDiceResultIdsRef = useRef<Set<string> | null>(null);
  const broadcastDiceTimerRef = useRef<number | null>(null);
  const deletingGhostIdsRef = useRef<Set<string>>(new Set());
  const lastSyncedRosterCharSigsRef = useRef<Record<string, string>>({});
  const latestWatchedPartyRef = useRef<LivePartyDoc | null>(null);
  const latestCharacterRef = useRef<CharacterState>(character);
  const latestRosterRef = useRef<LobbyRosterEntry[]>(roster);
  const latestGroupNameRef = useRef<string>(groupName);
  const latestPartyIdRef = useRef<string | null>(activePartyId);
  const latestUserRef = useRef<User | null>(user);
  const latestUniverseRef = useRef<RpgUniverse>(activeUniverse);
  const latestIsReadOnlyRef = useRef<boolean>(false);

  latestWatchedPartyRef.current = watchedParty;
  latestCharacterRef.current = character;
  latestRosterRef.current = roster;
  latestGroupNameRef.current = groupName;
  latestPartyIdRef.current = activePartyId;
  latestUserRef.current = user;
  latestUniverseRef.current = activeUniverse;
  latestWatchedLobbyOpenRef.current = watchedParty?.lobbyOpen !== false;

  const latestHomeConfigRef = useRef(homeConfig);
  latestHomeConfigRef.current = homeConfig;

  const publishedUniversePartyId =
    activeUniverse === 'scream'
      ? isGlobalAdmin
        ? homeConfig.screamActivePartyId || ''
        : ''
      : activeUniverse === 'yellowjackets'
        ? homeConfig.yellowjacketsActivePartyId || ''
        : homeConfig.activePartyId || '';
  const effectiveWatchPartyId =
    watchPartyId ??
    (!isGlobalAdmin && publishedUniversePartyId ? publishedUniversePartyId : null);

  const isWatchingOwnParty =
    effectiveWatchPartyId !== null &&
    user !== null &&
    watchedParty !== null &&
    (watchedParty.ownerId === user.uid || isGlobalAdmin);

  const isLiveViewerMode = effectiveWatchPartyId !== null && !isWatchingOwnParty;
  const isLegacyReadOnly = sharedSnapshot !== null && effectiveWatchPartyId === null;
  const isReadOnly = !isGlobalAdmin || isLiveViewerMode || isLegacyReadOnly;
  const confirmedOwnedPartyId =
    isGlobalAdmin &&
    user &&
    activePartyId &&
    ownerLiveParty &&
    ownerLiveParty.partyId === activePartyId &&
    resolveSafeUniverse(ownerLiveParty.universe) === activeUniverse &&
    (ownerLiveParty.ownerId === user.uid || isGlobalAdmin)
      ? activePartyId
      : null;
  latestPartyIdRef.current = confirmedOwnedPartyId;
  latestIsReadOnlyRef.current = isReadOnly;

  const activeCharacter: CharacterState = isLiveViewerMode && watchedParty
    ? livePartyToCharacterState(
        watchedParty,
        watchedItems,
        watchedSpells,
        watchedAttributes,
      )
    : isLegacyReadOnly && sharedSnapshot
      ? sharedSnapshot.character
      : character;

  // Startup connection validation, global audio auto-unlock & auth listener
  useEffect(() => {
    void testConnection();
    soundEngine.initAutoUnlock();
    const refreshAudioStatus = () => {
      setAudioBlocked(soundEngine.isAudioBlocked());
      setAudioMuted(soundEngine.isMutedOrDisabled());
    };
    refreshAudioStatus();
    const unsubAudio = soundEngine.subscribeAudioStatus(refreshAudioStatus);
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (isGlobalAdminUser(currentUser)) {
        void currentUser?.getIdToken(true).catch(() => {});
      }
    });
    return () => {
      unsubAudio();
      unsubAuth();
    };
  }, []);

  // Listen to hash changes (#party=..., #cidade=..., or #consulta=...)
  useEffect(() => {
    const onHashChange = () => {
      const nextCidadeId = parseCidadeRoomIdFromHash();
      if (nextCidadeId) {
        setCidadeRoomId(nextCidadeId);
        setAppScreen('cidade');
        setViewerScreen('cidade');
        setSharedSnapshot(null);
        return;
      }
      const nextPartyId = parseLivePartyIdFromHash();
      setWatchPartyId(nextPartyId);
      setViewerJoined(false);
      setSharedSnapshot(nextPartyId ? null : parseReadOnlySnapshotFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Persist local character & full lobby roster state scoped to activeUniverse
  useEffect(() => {
    const ok = activeUniverse === 'escola' ? saveCharacterState(character) : true;
    saveRoster(roster, activeUniverse);
    const { charIdKey } = getUniverseStorageKeys(activeUniverse);
    try {
      window.localStorage.setItem(charIdKey, activeCharId);
    } catch {
      // ignore storage errors
    }
    if (isFirstRender.current) {
      isFirstRender.current = false;
      setSaveMessage(
        ok ? 'Salvo automaticamente' : 'Espaço do navegador indisponível',
      );
      return;
    }
    setSaveMessage(ok ? 'Salvo' : 'Espaço cheio — remova uma foto');
  }, [character, roster, activeCharId, activeUniverse]);

  // Persist local party metadata scoped to activeUniverse
  useEffect(() => {
    const { nameKey } = getUniverseStorageKeys(activeUniverse);
    try {
      window.localStorage.setItem(nameKey, groupName);
    } catch {
      // ignore storage errors
    }
  }, [groupName, activeUniverse]);

  // Persist local personal background choice (never affects other players)
  useEffect(() => {
    savePersonalBackground(personalBg);
  }, [personalBg]);

  // Apply & persist personal font choice (strictly local)
  useEffect(() => {
    savePersonalFont(fontId);
    applyPersonalFont(fontId);
  }, [fontId]);

  // Sync & persist personal sound preferences
  useEffect(() => {
    saveSoundPreferences(soundPrefs);
    soundEngine.setPreferences(soundPrefs);
  }, [soundPrefs]);

  // Keep initial Pré-Início entry unless user joins a party while already inside
  useEffect(() => {
    if (watchPartyId && !user) {
      setViewerScreen('prelobby');
    }
  }, [watchPartyId, user]);

  // Ensure non-admins cannot retain owner state or remain on editable sheet/preview screens
  useEffect(() => {
    if (!authReady || isGlobalAdmin) return;
    if (activePartyId) {
      setActivePartyId(null);
      setOwnerLiveParty(null);
      setViewers([]);
    }
    if (previewLobby) setPreviewLobby(false);
    if (previewViewer) setPreviewViewer(false);
    if (appScreen === 'sheet') setAppScreen('home');
    const yjLockedForPlayer =
      homeConfigLoaded && !homeConfig.yellowjacketsUnlocked;
    if (
      activeUniverse === 'scream' ||
      watchedParty?.universe === 'scream' ||
      ((activeUniverse === 'yellowjackets' ||
        watchedParty?.universe === 'yellowjackets') &&
        yjLockedForPlayer)
    ) {
      if (watchPartyId) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        setWatchPartyId(null);
      }
      setWatchedParty(null);
      setViewerJoined(false);
      setViewerInspectChar(null);
      setActiveUniverse('escola');
      setNpcModalOpen(false);
      setYjHomeModalOpen(false);
      setAppScreen('prelobby');
      setViewerScreen('prelobby');
    }
  }, [authReady, isGlobalAdmin, activePartyId, previewLobby, previewViewer, appScreen, activeUniverse, watchedParty, watchPartyId, homeConfigLoaded, homeConfig.yellowjacketsUnlocked]);

  // Bind activePartyId when global admin opens a party via #party= link
  useEffect(() => {
    if (!authReady || !isGlobalAdmin || !watchPartyId || !watchedParty || !user) return;
    if ((watchedParty.ownerId === user.uid || isGlobalAdmin) && activePartyId !== watchPartyId) {
      setActivePartyId(watchPartyId);
      if (!groupName.trim() && watchedParty.partyName) {
        setGroupName(watchedParty.partyName);
      }
      liveOwnerReady.current = true;
    }
  }, [authReady, isGlobalAdmin, watchPartyId, watchedParty, user, activePartyId, groupName]);

  // Subscribe to private chats for owner or live viewer
  useEffect(() => {
    if (!authReady || !user || !confirmedOwnedPartyId || isLiveViewerMode) {
      setOwnerChats([]);
      return;
    }
    return subscribeToPartyChats(
      confirmedOwnedPartyId,
      user.uid,
      true,
      (list) => setOwnerChats(list),
      () => setOwnerChats([]),
    );
  }, [authReady, user, confirmedOwnedPartyId, isLiveViewerMode]);

  useEffect(() => {
    if (!authReady || !user || !effectiveWatchPartyId || !isLiveViewerMode) {
      setWatchedChats([]);
      return;
    }
    return subscribeToPartyChats(
      effectiveWatchPartyId,
      user.uid,
      false,
      (list) => setWatchedChats(list),
      () => setWatchedChats([]),
    );
  }, [authReady, user, effectiveWatchPartyId, isLiveViewerMode]);

  // Sync live lobby ambient audio loops (8 loops), music tracks, screen effects & SFX triggers
  const liveAudioParty = isLiveViewerMode ? watchedParty : ownerLiveParty;
  const ambientState: Record<AmbientFieldKey, boolean> = isLiveViewerMode
    ? {
        ambientRain: Boolean(watchedParty?.ambientRain),
        ambientStorm: Boolean(watchedParty?.ambientStorm),
        ambientFire: Boolean(watchedParty?.ambientFire),
        ambientWind: Boolean(watchedParty?.ambientWind),
        ambientOcean: Boolean(watchedParty?.ambientOcean),
        ambientCrickets: Boolean(watchedParty?.ambientCrickets),
        ambientCave: Boolean(watchedParty?.ambientCave),
        ambientDrone: Boolean(watchedParty?.ambientDrone),
      }
    : localAmbient;
  const effectiveRain = ambientState.ambientRain || ambientState.ambientStorm;
  const effectiveMusic = (
    isLiveViewerMode ? (watchedParty?.ambientMusic ?? '') : localMusic
  ) as MusicTrackId | '';
  const effectiveScreenEffect = (
    isLiveViewerMode ? (watchedParty?.screenEffect ?? '') : localScreenEffect
  ) as ScreenVisualEffectId;

  useEffect(() => {
    if (!ownerLiveParty) {
      prevOwnerMusicPartyIdRef.current = null;
      return;
    }
    if (prevOwnerMusicPartyIdRef.current !== ownerLiveParty.partyId) {
      prevOwnerMusicPartyIdRef.current = ownerLiveParty.partyId;
      const remoteMusic = (ownerLiveParty.ambientMusic ?? '') as MusicTrackId | '';
      if (remoteMusic) {
        setLocalMusic(remoteMusic);
      }
      const remoteFx = (ownerLiveParty.screenEffect ?? '') as ScreenVisualEffectId;
      if (remoteFx) {
        setLocalScreenEffect(remoteFx);
      }
      const remoteAmbient: Record<AmbientFieldKey, boolean> = {
        ambientRain: Boolean(ownerLiveParty.ambientRain),
        ambientStorm: Boolean(ownerLiveParty.ambientStorm),
        ambientFire: Boolean(ownerLiveParty.ambientFire),
        ambientWind: Boolean(ownerLiveParty.ambientWind),
        ambientOcean: Boolean(ownerLiveParty.ambientOcean),
        ambientCrickets: Boolean(ownerLiveParty.ambientCrickets),
        ambientCave: Boolean(ownerLiveParty.ambientCave),
        ambientDrone: Boolean(ownerLiveParty.ambientDrone),
      };
      if (Object.values(remoteAmbient).some(Boolean)) {
        setLocalAmbient((prev) => ({
          ambientRain: prev.ambientRain || remoteAmbient.ambientRain,
          ambientStorm: prev.ambientStorm || remoteAmbient.ambientStorm,
          ambientFire: prev.ambientFire || remoteAmbient.ambientFire,
          ambientWind: prev.ambientWind || remoteAmbient.ambientWind,
          ambientOcean: prev.ambientOcean || remoteAmbient.ambientOcean,
          ambientCrickets: prev.ambientCrickets || remoteAmbient.ambientCrickets,
          ambientCave: prev.ambientCave || remoteAmbient.ambientCave,
          ambientDrone: prev.ambientDrone || remoteAmbient.ambientDrone,
        }));
      }
    }
  }, [ownerLiveParty]);

  const triggerShakeAnimation = () => {
    setScreenShaking(false);
    window.requestAnimationFrame(() => {
      setScreenShaking(true);
    });
    if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => setScreenShaking(false), 540);
  };

  useEffect(() => {
    soundEngine.syncAmbientLoops({
      rain: ambientState.ambientRain,
      storm: ambientState.ambientStorm,
      fire: ambientState.ambientFire,
      wind: ambientState.ambientWind,
      ocean: ambientState.ambientOcean,
      crickets: ambientState.ambientCrickets,
      cave: ambientState.ambientCave,
      dark_drone: ambientState.ambientDrone,
    });
    setAudioBlocked(soundEngine.isAudioBlocked());
    setAudioMuted(soundEngine.isMutedOrDisabled());
  }, [
    ambientState.ambientRain,
    ambientState.ambientStorm,
    ambientState.ambientFire,
    ambientState.ambientWind,
    ambientState.ambientOcean,
    ambientState.ambientCrickets,
    ambientState.ambientCave,
    ambientState.ambientDrone,
  ]);

  useEffect(() => {
    soundEngine.syncMusicTrack(effectiveMusic);
    setAudioBlocked(soundEngine.isAudioBlocked());
    setAudioMuted(soundEngine.isMutedOrDisabled());
  }, [effectiveMusic]);

  const activeTrackLabel =
    AMBIENT_MUSIC_TRACKS.find((t) => t.id === effectiveMusic)?.label ?? '';

  const handleEnableTableAudio = () => {
    soundEngine.forceEnableAndUnlock();
    setSoundPrefs((prev) => ({
      enabled: true,
      volume: prev.volume > 0 ? prev.volume : 45,
    }));
    setAudioBlocked(false);
    setAudioMuted(false);
    showToast('Áudio da mesa ativado!');
  };

  useEffect(() => {
    const partyId = liveAudioParty?.partyId ?? '';
    const seq = liveAudioParty?.sfxSeq ?? 0;
    const sfxId = (liveAudioParty?.sfxId ?? '') as SoundEffectId | '';
    if (!partyId) {
      prevSfxBaselineRef.current = null;
      return;
    }
    const prev = prevSfxBaselineRef.current;
    if (!prev || prev.partyId !== partyId) {
      prevSfxBaselineRef.current = { partyId, seq };
      return;
    }
    if (seq > prev.seq && sfxId) {
      soundEngine.playSfx(sfxId);
      const flash = SOUNDBOARD_SFX.find((s) => s.id === sfxId)?.flash;
      if (flash === 'lightning') {
        setLightningFlashKey((p) => p + 1);
      } else if (flash === 'warm') {
        setWarmFlashKey((p) => p + 1);
      } else if (flash === 'jumpscare') {
        setJumpscareFlashKey((p) => p + 1);
        triggerShakeAnimation();
      } else if (flash === 'shake') {
        triggerShakeAnimation();
      }
    }
    prevSfxBaselineRef.current = { partyId, seq };
  }, [liveAudioParty?.partyId, liveAudioParty?.sfxSeq, liveAudioParty?.sfxId]);

  // Live Event Card overlay reveal (guards against replay on first connect / refresh)
  useEffect(() => {
    const partyId = liveAudioParty?.partyId ?? '';
    const seq = liveAudioParty?.liveEventCardSeq ?? 0;
    const title = liveAudioParty?.liveEventCardTitle ?? '';
    if (!partyId) {
      prevEventCardBaselineRef.current = null;
      return;
    }
    const prev = prevEventCardBaselineRef.current;
    if (!prev || prev.partyId !== partyId) {
      prevEventCardBaselineRef.current = { partyId, seq };
      return;
    }
    if (seq > prev.seq && title) {
      soundEngine.playCue('levelup');
      setActiveLiveEventCard({
        seq,
        title,
        category: (liveAudioParty?.liveEventCardCategory || 'twist') as EventCardCategory,
        description: liveAudioParty?.liveEventCardDesc ?? '',
        color: liveAudioParty?.liveEventCardColor || '#f59e0b',
      });
    }
    prevEventCardBaselineRef.current = { partyId, seq };
  }, [
    liveAudioParty?.partyId,
    liveAudioParty?.liveEventCardSeq,
    liveAudioParty?.liveEventCardTitle,
    liveAudioParty?.liveEventCardCategory,
    liveAudioParty?.liveEventCardDesc,
    liveAudioParty?.liveEventCardColor,
  ]);

  useEffect(() => {
    return () => {
      soundEngine.stopAllLoops();
      soundEngine.syncMusicTrack('');
      if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    };
  }, []);

  // Subscribe to Global App Notifications (visible to everyone on Home screen & in-app)
  useEffect(() => {
    if (!authReady) return;
    return subscribeToGlobalNotifications(
      (list) => {
        setGlobalNotifications(list);
        const top = list[0];
        if (
          top &&
          prevTopGlobalNotifIdRef.current !== null &&
          top.id !== prevTopGlobalNotifIdRef.current
        ) {
          soundEngine.playCue('notification');
          showToast(`Nova notificação: ${top.title}`);
        }
        prevTopGlobalNotifIdRef.current = top ? top.id : '';
      },
      () => setGlobalNotifications([]),
    );
  }, [authReady]);

  // Subscribe publicly to Global Home Start-Screen Config & Pre-Lobby Slideshow immediately on mount
  useEffect(() => {
    let active = true;
    void loadCachedPreLobbySlides().then((cached) => {
      if (!active || cached.length === 0) return;
      setPreLobbySlides((prev) => (prev.length > 0 ? prev : cached));
    });

    const unsubHome = subscribeToHomeConfig(
      (cfg) => {
        setRawHomeConfig(cfg);
        setHomeConfigLoaded(true);
        saveCachedHomeConfig(cfg);
      },
      () => {
        setRawHomeConfig((prev) => prev);
        setHomeConfigLoaded(true);
      },
    );

    const unsubWallpapers = subscribeToHomeWallpapers(
      (wallpapers) => {
        setHomeWallpapers(wallpapers);
      },
      () => {},
    );

    const unsubSlides = subscribeToPreLobbySlides(
      (slides) => {
        setPreLobbySlides(slides);
        void saveCachedPreLobbySlides(slides);
      },
      () => {},
    );

    return () => {
      active = false;
      unsubHome();
      unsubWallpapers();
      unsubSlides();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setScreamCatalogEntries([]);
      setYjCatalogEntries([]);
      return;
    }
    const unsubScream = subscribeToScreamCatalog(
      true,
      (entries) => setScreamCatalogEntries(entries),
      () => setScreamCatalogEntries([]),
    );
    const unsubYj = subscribeToYellowjacketsCatalog(
      true,
      (entries) => setYjCatalogEntries(entries),
      () => setYjCatalogEntries([]),
    );
    return () => {
      unsubScream();
      unsubYj();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user?.uid) {
      setUserProfile(null);
      return;
    }
    return subscribeToMyUserProfile(user.uid, setUserProfile);
  }, [authReady, user?.uid]);

  const currentCampaignUniverse: RpgUniverse =
    isLiveViewerMode && watchedParty
      ? resolveSafeUniverse(watchedParty.universe)
      : activeUniverse;

  const activeYellowjacketsPartyId =
    currentCampaignUniverse === 'yellowjackets' ||
    activeUniverse === 'yellowjackets' ||
    watchedParty?.universe === 'yellowjackets'
      ? effectiveWatchPartyId ||
        confirmedOwnedPartyId ||
        activePartyId ||
        homeConfig.yellowjacketsActivePartyId ||
        null
      : null;

  useEffect(() => {
    if (!authReady || !user || !activeYellowjacketsPartyId) {
      setYjBackpacksByChar({});
      setYjBuildings([]);
      setYjTraumasByChar({});
      return;
    }
    const unsubBackpacks = subscribeToPartyYjBackpacks(
      activeYellowjacketsPartyId,
      true,
      (map) => setYjBackpacksByChar(map),
    );
    const unsubBuildings = subscribeToPartyYjBuildings(
      activeYellowjacketsPartyId,
      true,
      (docs) => setYjBuildings(docs),
    );
    const unsubTraumas = subscribeToPartyYjTraumas(
      activeYellowjacketsPartyId,
      true,
      (map) => setYjTraumasByChar(map),
    );
    return () => {
      unsubBackpacks();
      unsubBuildings();
      unsubTraumas();
    };
  }, [authReady, user, activeYellowjacketsPartyId]);

  // Subscribe to Universe Campaign Tools (Clues, Interactive Map, Turn Order, Recap, Quests, Event Cards)
  useEffect(() => {
    if (!authReady || !user) {
      setWorldState(createDefaultRpgWorldState(currentCampaignUniverse));
      setRpgClues([]);
      setRpgMapPins([]);
      setRpgQuests([]);
      setRpgEventCards([]);
      return;
    }
    setWorldState(createDefaultRpgWorldState(currentCampaignUniverse));
    const unsubWorld = subscribeToRpgWorldState(
      currentCampaignUniverse,
      true,
      setWorldState,
    );
    const unsubClues = subscribeToRpgClues(
      currentCampaignUniverse,
      isGlobalAdmin,
      true,
      setRpgClues,
    );
    const unsubPins = subscribeToRpgMapPins(
      currentCampaignUniverse,
      isGlobalAdmin,
      true,
      setRpgMapPins,
    );
    const unsubQuests = subscribeToRpgQuests(
      currentCampaignUniverse,
      isGlobalAdmin,
      true,
      setRpgQuests,
    );
    const unsubEventCards = subscribeToRpgEventCards(
      currentCampaignUniverse,
      true,
      setRpgEventCards,
    );
    return () => {
      unsubWorld();
      unsubClues();
      unsubPins();
      unsubQuests();
      unsubEventCards();
    };
  }, [authReady, user, currentCampaignUniverse, isGlobalAdmin]);

  const effectiveCampaignPartyId = isLiveViewerMode
    ? effectiveWatchPartyId
    : confirmedOwnedPartyId;

  // Subscribe to Party Timeline, Shared Vault & Player Trade Offers
  useEffect(() => {
    if (!authReady || !user || !effectiveCampaignPartyId) {
      setPartyTimeline([]);
      setVaultConfig({
        goldBalance: 0,
        lastActorUid: '',
        lastActorName: '',
        lastTxCharId: '',
      });
      setVaultItems([]);
      setTradeOffers([]);
      return;
    }
    const unsubTimeline = subscribeToPartyTimeline(
      effectiveCampaignPartyId,
      true,
      setPartyTimeline,
    );
    const unsubVaultCfg = subscribeToPartyVaultConfig(
      effectiveCampaignPartyId,
      true,
      setVaultConfig,
    );
    const unsubVaultItems = subscribeToPartyVaultItems(
      effectiveCampaignPartyId,
      true,
      setVaultItems,
    );
    const unsubTrades = subscribeToPartyTradeOffers(
      effectiveCampaignPartyId,
      user.uid,
      isGlobalAdmin,
      true,
      setTradeOffers,
    );
    return () => {
      unsubTimeline();
      unsubVaultCfg();
      unsubVaultItems();
      unsubTrades();
    };
  }, [authReady, user, effectiveCampaignPartyId, isGlobalAdmin]);

  // Sync Cidade Dorme ranking milestones into Profile Achievements automatically
  useEffect(() => {
    if (!authReady || !user?.uid) return;
    return subscribeToCidadeRanking((entries) => {
      const myEntry = entries.find((e) => e.uid === user.uid);
      if (!myEntry) return;
      if (myEntry.wins >= 1) void unlockStandardAchievement('cidade_first_win');
      if (myEntry.wins >= 5) void unlockStandardAchievement('cidade_5_wins');
      if (myEntry.gamesPlayed >= 10) void unlockStandardAchievement('cidade_10_games');
    });
  }, [authReady, user?.uid]);

  // Sync completed campaign quest milestones for players participating in the party
  useEffect(() => {
    if (!authReady || !user?.uid || rpgQuests.length === 0) return;
    const hasCharInParty =
      isGlobalAdmin ||
      watchedCharacters.some((c) => c.assignedPlayerId === user.uid);
    if (!hasCharInParty) return;
    const completedVisibleCount = rpgQuests.filter(
      (q) => q.status === 'completed' && q.revealed,
    ).length;
    if (completedVisibleCount >= 1) void unlockStandardAchievement('rpg_quest_first');
    if (completedVisibleCount >= 3) void unlockStandardAchievement('rpg_quest_3');
  }, [authReady, user?.uid, isGlobalAdmin, rpgQuests, watchedCharacters]);

  // Track non-admin player's NPC relationship updates & discreet notification badge
  useEffect(() => {
    prevNpcRelMaxMsRef.current = null;
    if (!authReady || !user?.uid || isGlobalAdmin) {
      setMyNpcRelationships({});
      setNpcSeenAtMs(0);
      return;
    }
    try {
      const stored = Number(
        window.localStorage.getItem(`rpg_npc_seen_ms_${user.uid}`) || '0',
      );
      setNpcSeenAtMs(Number.isFinite(stored) ? stored : 0);
    } catch {
      setNpcSeenAtMs(0);
    }
    return subscribeToUserNpcRelationships(
      user.uid,
      true,
      (relMap) => {
        setMyNpcRelationships(relMap);
        let maxMs = 0;
        for (const rel of Object.values(relMap)) {
          const ms = rel.updatedAt?.toMillis?.() ?? 0;
          if (ms > maxMs) maxMs = ms;
        }
        if (
          prevNpcRelMaxMsRef.current !== null &&
          maxMs > prevNpcRelMaxMsRef.current &&
          !npcModalOpenRef.current
        ) {
          soundEngine.playCue('notification');
          showToast('Seu relacionamento com um personagem mudou!');
        }
        prevNpcRelMaxMsRef.current = maxMs;
      },
      () => setMyNpcRelationships({}),
    );
  }, [authReady, user?.uid, isGlobalAdmin]);

  // Subscribe to Notifications & Events for the active or watched party
  const effectivePartyId = isLiveViewerMode
    ? effectiveWatchPartyId
    : (confirmedOwnedPartyId ?? (isGlobalAdmin ? activePartyId : null));
  useEffect(() => {
    if (!effectivePartyId) {
      setNotifications([]);
      prevTopNotifIdRef.current = null;
      return;
    }
    return subscribeToPartyNotifications(
      effectivePartyId,
      (list) => {
        setNotifications(list);
        const top = list[0];
        if (top && prevTopNotifIdRef.current !== null && top.id !== prevTopNotifIdRef.current) {
          soundEngine.playCue('notification');
          showToast(`Novo aviso: ${top.title}`);
        }
        prevTopNotifIdRef.current = top ? top.id : '';
      },
      () => setNotifications([]),
    );
  }, [effectivePartyId]);

  // Subscribe to live Skill Checks & public Dice Roll History for the active party
  useEffect(() => {
    if (!effectivePartyId) {
      setSkillCheckConfig(DEFAULT_SKILL_CHECK_CONFIG);
      setSkillCheckResults([]);
      setBroadcastSkillResults([]);
      setDiceRollResults([]);
      setBroadcastDiceResults([]);
      setPurchasedSkills([]);
      setLiveTugDuel(null);
      setActiveTugDuel((prev) => (prev?.isLocalTest ? prev : null));
      lastSeenSkillCheckSeqRef.current = null;
      lastSeenTugSeqRef.current = null;
      seenSkillResultIdsRef.current = null;
      seenDiceResultIdsRef.current = null;
      return;
    }

    lastSeenSkillCheckSeqRef.current = null;
    lastSeenTugSeqRef.current = null;
    seenSkillResultIdsRef.current = null;
    seenDiceResultIdsRef.current = null;
    setBroadcastSkillResults([]);
    setBroadcastDiceResults([]);

    const unsubCfg = subscribeToSkillCheckConfig(
      effectivePartyId,
      (cfg) => {
        setSkillCheckConfig(cfg);
        if (lastSeenSkillCheckSeqRef.current === null) {
          lastSeenSkillCheckSeqRef.current = cfg.seq;
          return;
        }
        if (cfg.enabled && cfg.seq > lastSeenSkillCheckSeqRef.current) {
          lastSeenSkillCheckSeqRef.current = cfg.seq;
          const currentUid = latestUserRef.current?.uid ?? '';
          const hasMultiTargets = Array.isArray(cfg.targetUids) && cfg.targetUids.length > 0;
          const matchesTarget = hasMultiTargets
            ? Boolean(currentUid) && cfg.targetUids.includes(currentUid)
            : !cfg.targetUid || (Boolean(currentUid) && cfg.targetUid === currentUid);
          if (matchesTarget) {
            localSkillCheckKeyRef.current += 1;
            setActiveSkillCheck({
              key: cfg.seq * 1000 + localSkillCheckKeyRef.current,
              seq: cfg.seq,
              mode: cfg.activeMode,
              speed: cfg.speed,
              prompt: cfg.prompt || 'Teste de Reflexo!',
              isLocalTest: false,
            });
          }
        } else if (cfg.seq > lastSeenSkillCheckSeqRef.current) {
          lastSeenSkillCheckSeqRef.current = cfg.seq;
        }
      },
      () => setSkillCheckConfig(DEFAULT_SKILL_CHECK_CONFIG),
    );

    const unsubResults = subscribeToSkillCheckResults(
      effectivePartyId,
      (list) => {
        setSkillCheckResults(list);
        if (seenSkillResultIdsRef.current === null) {
          seenSkillResultIdsRef.current = new Set(list.map((r) => r.id));
          return;
        }
        const seen = seenSkillResultIdsRef.current;
        const fresh = list.filter((r) => !seen.has(r.id));
        if (fresh.length === 0) return;

        fresh.forEach((r) => seen.add(r.id));
        const currentUid = latestUserRef.current?.uid ?? '';
        const peerResult = fresh.find((r) => r.playerUid !== currentUid);
        if (peerResult) {
          soundEngine.playCue(peerResult.passed ? 'skill_pass' : 'skill_fail');
        }
        setBroadcastSkillResults((prev) => {
          const freshIds = new Set(fresh.map((r) => r.id));
          return [...fresh, ...prev.filter((r) => !freshIds.has(r.id))].slice(0, 6);
        });
        if (broadcastSkillTimerRef.current !== null) {
          window.clearTimeout(broadcastSkillTimerRef.current);
        }
        broadcastSkillTimerRef.current = window.setTimeout(() => {
          setBroadcastSkillResults([]);
          broadcastSkillTimerRef.current = null;
        }, 6500);
      },
      () => setSkillCheckResults([]),
    );

    const unsubDice = subscribeToDiceRollResults(
      effectivePartyId,
      (list) => {
        setDiceRollResults(list);
        if (seenDiceResultIdsRef.current === null) {
          seenDiceResultIdsRef.current = new Set(list.map((r) => r.id));
          return;
        }
        const seen = seenDiceResultIdsRef.current;
        const fresh = list.filter((r) => !seen.has(r.id));
        if (fresh.length === 0) return;

        fresh.forEach((r) => seen.add(r.id));
        const currentUid = latestUserRef.current?.uid ?? '';
        const peerRoll = fresh.find((r) => r.playerUid !== currentUid);
        if (peerRoll) {
          soundEngine.playCue('dice');
        }
        setBroadcastDiceResults((prev) => {
          const freshIds = new Set(fresh.map((r) => r.id));
          return [...fresh, ...prev.filter((r) => !freshIds.has(r.id))].slice(0, 4);
        });
        if (broadcastDiceTimerRef.current !== null) {
          window.clearTimeout(broadcastDiceTimerRef.current);
        }
        broadcastDiceTimerRef.current = window.setTimeout(() => {
          setBroadcastDiceResults([]);
          broadcastDiceTimerRef.current = null;
        }, 7000);
      },
      () => setDiceRollResults([]),
    );

    const unsubDuel = subscribeToTugDuel(
      effectivePartyId,
      (duel) => {
        setLiveTugDuel(duel);
        if (!duel) {
          if (lastSeenTugSeqRef.current === null) {
            lastSeenTugSeqRef.current = 0;
          }
          return;
        }
        if (lastSeenTugSeqRef.current === null) {
          lastSeenTugSeqRef.current = duel.seq;
          if (duel.active && duel.endsAtMs > Date.now() + 1200) {
            setActiveTugDuel({ ...duel, isLocalTest: false });
          }
          return;
        }
        if (duel.seq > lastSeenTugSeqRef.current) {
          lastSeenTugSeqRef.current = duel.seq;
          setActiveTugDuel({ ...duel, isLocalTest: false });
          return;
        }
        setActiveTugDuel((prev) =>
          prev && !prev.isLocalTest && prev.seq === duel.seq
            ? {
                ...prev,
                tapsA: duel.tapsA,
                tapsB: duel.tapsB,
                active: duel.active,
              }
            : prev,
        );
      },
      () => setLiveTugDuel(null),
    );

    const unsubPurchasedSkills = subscribeToPartyPurchasedSkills(
      effectivePartyId,
      setPurchasedSkills,
      () => setPurchasedSkills([]),
    );

    return () => {
      unsubCfg();
      unsubResults();
      unsubDice();
      unsubDuel();
      unsubPurchasedSkills();
      if (broadcastSkillTimerRef.current !== null) {
        window.clearTimeout(broadcastSkillTimerRef.current);
        broadcastSkillTimerRef.current = null;
      }
      if (broadcastDiceTimerRef.current !== null) {
        window.clearTimeout(broadcastDiceTimerRef.current);
        broadcastDiceTimerRef.current = null;
      }
    };
  }, [effectivePartyId]);

  const unreadNotifications = [...globalNotifications, ...notifications].filter((n) => {
    const ms = n.createdAt?.toMillis?.() ?? 0;
    return ms > lastSeenNotifMs;
  }).length;

  // Friends, Online Presence, Global Chat & External Direct Chats
  useEffect(() => {
    if (!authReady || !user) {
      setFriendRequests([]);
      setDirectChats([]);
      setGlobalChatMessages([]);
      return;
    }
    const unsubReqs = subscribeToMyFriendRequests(user.uid, setFriendRequests);
    const unsubDirect = subscribeToMyDirectChats(
      user.uid,
      setDirectChats,
      () => setDirectChats([]),
    );
    const unsubGlobalChat = subscribeToGlobalChat(
      setGlobalChatMessages,
      () => setGlobalChatMessages([]),
    );
    return () => {
      unsubReqs();
      unsubDirect();
      unsubGlobalChat();
    };
  }, [authReady, user]);

  // Subscribe to profiles of accepted friends
  const acceptedFriendUidsKey = friendRequests
    .filter((r) => r.status === 'accepted' && user)
    .map((r) => (r.fromUid === user?.uid ? r.toUid : r.fromUid))
    .sort()
    .join(',');

  useEffect(() => {
    if (!user || !acceptedFriendUidsKey) {
      setFriendProfiles({});
      return;
    }
    const uids = acceptedFriendUidsKey.split(',').filter(Boolean);
    const unsubs = uids.map((fUid) =>
      subscribeToFriendProfile(fUid, (profile) => {
        setFriendProfiles((prev) => {
          if (!profile) return prev;
          return { ...prev, [fUid]: profile };
        });
      }),
    );
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [user, acceptedFriendUidsKey]);

  useEffect(() => {
    setChatReadState(loadChatReadState(user?.uid ?? null));
  }, [user?.uid]);

  const markGlobalChatRead = useCallback(
    (latestMs = Date.now()) => {
      if (!user?.uid) return;
      setChatReadState((prev) => {
        if (latestMs <= prev.globalLastSeenMs) return prev;
        const next: ChatReadState = {
          ...prev,
          globalLastSeenMs: latestMs,
        };
        saveChatReadState(user.uid, next);
        return next;
      });
    },
    [user?.uid],
  );

  const markChatThreadRead = useCallback(
    (scope: 'direct' | 'party', chatId: string, lastAtMs = Date.now()) => {
      if (!user?.uid || !chatId) return;
      const key = getThreadKey(scope, chatId);
      setChatReadState((prev) => {
        const current = prev.threads[key] ?? 0;
        if (lastAtMs <= current) return prev;
        const next: ChatReadState = {
          ...prev,
          threads: {
            ...prev.threads,
            [key]: lastAtMs,
          },
        };
        saveChatReadState(user.uid, next);
        return next;
      });
    },
    [user?.uid],
  );

  // Fetch profile photos for players assigned to lobby character cards and chat participants
  const assignedLobbyPlayerUidsKey = Array.from(
    new Set(
      [
        ...(isLiveViewerMode ? watchedCharacters : []),
        ...(!isLiveViewerMode && isGlobalAdmin
          ? roster.map((r) => ({ assignedPlayerId: r.assignedPlayerId }))
          : []),
      ]
        .map((c) => c.assignedPlayerId?.trim() || '')
        .concat(
          directChats.flatMap((c) => [c.participantAId, c.participantBId]),
          watchedChats.flatMap((c) => [c.participantAId, c.participantBId, c.ownerId]),
          ownerChats.flatMap((c) => [c.participantAId, c.participantBId, c.ownerId]),
          watchedViewers.map((v) => v.viewerId),
          viewers.map((v) => v.viewerId),
          globalChatMessages.map((m) => m.senderUid),
          friendRequests.flatMap((r) => [r.fromUid, r.toUid]),
          watchedParty?.ownerId ? [watchedParty.ownerId] : [],
          ownerLiveParty?.ownerId ? [ownerLiveParty.ownerId] : [],
        )
        .filter((uid) => Boolean(uid && uid.trim().length > 0)),
    ),
  )
    .sort()
    .join(',');

  useEffect(() => {
    if (!authReady || !user || !assignedLobbyPlayerUidsKey) {
      setAssignedPlayerProfiles({});
      return;
    }
    const needed = assignedLobbyPlayerUidsKey
      .split(',')
      .filter((uid) => uid.length > 0 && uid !== user.uid);
    if (needed.length === 0) {
      setAssignedPlayerProfiles({});
      return;
    }
    return subscribeToUserProfilesByIds(needed, (profiles) => {
      setAssignedPlayerProfiles(profiles);
    });
  }, [authReady, user, assignedLobbyPlayerUidsKey]);

  const resolvedLobbyPlayerProfiles: Record<string, UserPresenceProfile> = {
    ...assignedPlayerProfiles,
    ...friendProfiles,
    ...(user && userProfile ? { [user.uid]: userProfile } : {}),
  };

  // Keep user's online presence & active lobby room ID up-to-date in real time
  useEffect(() => {
    if (!authReady || !user) return;
    const activeLobbyPartyId = isLiveViewerMode
      ? viewerScreen === 'lobby' && effectiveWatchPartyId
        ? effectiveWatchPartyId
        : ''
      : previewLobby && confirmedOwnedPartyId
        ? confirmedOwnedPartyId
        : '';
    const statusLabel = isLiveViewerMode
      ? viewerScreen === 'lobby'
        ? `No lobby: ${watchedParty?.partyName || 'Mesa'}`
        : 'Na central'
      : activePartyId
        ? previewLobby
          ? `Mestrando: ${groupName || 'Lobby'}`
          : 'Na ficha (ao vivo)'
        : 'Online';
    const name = userProfile?.displayName || user.displayName || 'Jogador';
    void upsertMyPresence(name, true, statusLabel, {
      currentLobbyPartyId: activeLobbyPartyId,
    });

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void upsertMyPresence(name, true, statusLabel, {
          currentLobbyPartyId: activeLobbyPartyId,
        });
      }
    }, 45000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void upsertMyPresence(name, true, 'Ausente', {
          currentLobbyPartyId: '',
        });
      } else {
        void upsertMyPresence(name, true, statusLabel, {
          currentLobbyPartyId: activeLobbyPartyId,
        });
      }
    };

    const onHide = () => {
      void upsertMyPresence(name, false, 'Offline', {
        currentLobbyPartyId: '',
      });
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onHide);
    };
  }, [
    authReady,
    user,
    userProfile?.displayName,
    isLiveViewerMode,
    viewerScreen,
    effectiveWatchPartyId,
    watchedParty?.partyName,
    activePartyId,
    confirmedOwnedPartyId,
    previewLobby,
    groupName,
  ]);

  const chatFriends: ChatFriendOption[] = user
    ? friendRequests
        .filter((r) => r.status === 'accepted')
        .map((req) => {
          const isFromMe = req.fromUid === user.uid;
          const uid = isFromMe ? req.toUid : req.fromUid;
          const fallbackName = isFromMe ? req.toName : req.fromName;
          const prof = friendProfiles[uid];
          const lastMs = prof?.lastSeen?.toMillis ? prof.lastSeen.toMillis() : 0;
          const online = Boolean(
            prof?.isOnline && (!lastMs || Date.now() - lastMs < 5 * 60 * 1000),
          );
          return {
            uid,
            name: prof?.displayName || fallbackName,
            online,
          };
        })
    : [];

  const onlineFriendsCount = chatFriends.filter((f) => f.online).length;
  const pendingFriendRequests = user
    ? friendRequests.filter((r) => r.status === 'pending' && r.toUid === user.uid).length
    : 0;
  const myFriendCode = user ? getFriendCodeForUid(user.uid) : '';

  useEffect(() => {
    const { partyKey } = getUniverseStorageKeys(activeUniverse);
    try {
      if (activePartyId) {
        window.localStorage.setItem(partyKey, activePartyId);
      } else {
        window.localStorage.removeItem(partyKey);
      }
    } catch {
      // ignore storage errors
    }
  }, [activePartyId, activeUniverse]);

  // Auto-discover owner's saved or active party for the activeUniverse after Google Sign-In
  useEffect(() => {
    if (!authReady || !user || !isGlobalAdmin || activePartyId || watchPartyId) return;
    let cancelled = false;
    void findMyOwnedParties(user.uid, activeUniverse)
      .then((parties) => {
        if (cancelled || parties.length === 0) return;
        const first = parties[0];
        setActivePartyId(first.partyId);
        if (!groupName.trim()) {
          setGroupName(first.partyName);
        }
        liveOwnerReady.current = true;
      })
      .catch(() => {
        // handled silently on auto-discovery
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, isGlobalAdmin, activePartyId, watchPartyId, groupName, activeUniverse]);

  // Publish GM's active table to homeConfig so players find & join it automatically
  const lastPublishedHomeRef = useRef<string>('');
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !isGlobalAdmin ||
      !confirmedOwnedPartyId ||
      !ownerLiveParty
    ) {
      return;
    }
    const partyUniverse: RpgUniverse = resolveSafeUniverse(ownerLiveParty.universe);
    if (partyUniverse !== activeUniverse) return;
    const targetId = confirmedOwnedPartyId;
    const targetName = (
      ownerLiveParty.partyName ||
      groupName.trim() ||
      getDefaultUniversePartyName(partyUniverse)
    ).slice(0, 60);
    const targetOpen = ownerLiveParty.lobbyOpen !== false;
    const sig = `${partyUniverse}|${targetId}|${targetName}|${targetOpen}`;
    const existingId =
      partyUniverse === 'scream'
        ? homeConfig.screamActivePartyId
        : partyUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActivePartyId
          : homeConfig.activePartyId;
    const existingName =
      partyUniverse === 'scream'
        ? homeConfig.screamActivePartyName
        : partyUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActivePartyName
          : homeConfig.activePartyName;
    const existingOpen =
      partyUniverse === 'scream'
        ? homeConfig.screamActiveLobbyOpen !== false
        : partyUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActiveLobbyOpen !== false
          : homeConfig.activeLobbyOpen !== false;

    if (
      existingId === targetId &&
      existingName === targetName &&
      existingOpen === targetOpen
    ) {
      lastPublishedHomeRef.current = sig;
      return;
    }
    if (lastPublishedHomeRef.current === sig) return;
    lastPublishedHomeRef.current = sig;
    void publishHomeActiveParty({
      partyId: targetId,
      partyName: targetName,
      lobbyOpen: targetOpen,
      universe: partyUniverse,
      currentConfig: homeConfig,
      updatedByName: user.displayName || 'Mestre',
    }).catch(() => {
      lastPublishedHomeRef.current = '';
    });
  }, [
    authReady,
    user,
    isGlobalAdmin,
    confirmedOwnedPartyId,
    ownerLiveParty,
    groupName,
    homeConfig,
    activeUniverse,
  ]);

  // Subscribe to live party when watching via #party=CODE or GM's published home table
  useEffect(() => {
    if (!effectiveWatchPartyId) {
      setWatchedParty(null);
      setWatchedItems([]);
      setWatchedSpells([]);
      setWatchedAttributes([]);
      setWatchedCharacters([]);
      setWatchedViewers([]);
      setViewerInspectChar(null);
      setWatchLoading(false);
      setWatchMissing(false);
      setWatchError(null);
      return;
    }

    setWatchedParty(null);
    setWatchedItems([]);
    setWatchedSpells([]);
    setWatchedAttributes([]);
    setWatchedCharacters([]);
    setViewerInspectChar(null);
    setWatchLoading(true);
    setWatchMissing(false);
    setWatchError(null);

    const unsub = subscribeToLiveParty(effectiveWatchPartyId, {
      onParty: (partyDoc) => {
        setWatchLoading(false);
        setWatchError(null);
        if (!partyDoc) {
          setWatchedParty(null);
          setWatchedCharacters([]);
          setWatchMissing(true);
          return;
        }
        setWatchMissing(false);
        if (partyDoc.universe === 'scream' && (!authReady || !isGlobalAdmin)) {
          if (authReady && !isGlobalAdmin) {
            setWatchedParty(null);
            setWatchedCharacters([]);
            setWatchPartyId(null);
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            setViewerJoined(false);
            setViewerInspectChar(null);
            setAppScreen('prelobby');
            setViewerScreen('prelobby');
            showToast('O RPG de Scream está temporariamente trancado pelo Mestre.');
            return;
          }
          setWatchedParty(partyDoc);
          return;
        }
        if (
          partyDoc.universe === 'yellowjackets' &&
          !latestHomeConfigRef.current.yellowjacketsUnlocked &&
          (!authReady || !isGlobalAdmin)
        ) {
          if (authReady && !isGlobalAdmin) {
            setWatchedParty(null);
            setWatchedCharacters([]);
            setWatchPartyId(null);
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            setViewerJoined(false);
            setViewerInspectChar(null);
            setAppScreen('prelobby');
            setViewerScreen('prelobby');
            showToast('O RPG de Yellowjackets está trancado pelo Mestre.');
            return;
          }
          setWatchedParty(partyDoc);
          return;
        }
        setWatchedParty(partyDoc);
        if (
          partyDoc.universe === 'scream' ||
          partyDoc.universe === 'escola' ||
          partyDoc.universe === 'yellowjackets'
        ) {
          const docUniverse: RpgUniverse = resolveSafeUniverse(partyDoc.universe);
          setActiveUniverse((prev) => (prev === docUniverse ? prev : docUniverse));
        }
      },
      onItems: (items) => {
        setWatchedItems(items);
      },
      onSpells: (spells) => {
        setWatchedSpells(spells);
      },
      onAttributes: (attrs) => {
        setWatchedAttributes(attrs);
      },
      onCharacters: (chars) => {
        setWatchLoading(false);
        setWatchError(null);
        setWatchedCharacters(chars);
      },
      onError: () => {
        setWatchLoading(false);
        if (!latestWatchedPartyRef.current) {
          setWatchError(
            'Não foi possível conectar ao grupo ao vivo. Verifique o código ou sua conexão.',
          );
        }
      },
    });

    return unsub;
  }, [effectiveWatchPartyId, authReady, user?.uid, liveReconnectSeq]);

  // Auto-recover live watch listeners when tab becomes visible or network returns after an error
  useEffect(() => {
    if (!effectiveWatchPartyId || !watchError) return;
    const retry = () => {
      if (document.visibilityState === 'visible') {
        setLiveReconnectSeq((n) => n + 1);
      }
    };
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', retry);
    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', retry);
    };
  }, [effectiveWatchPartyId, watchError]);

  // Keep inspected character cleared if removed by GM while player is watching
  useEffect(() => {
    if (!viewerInspectChar) return;
    if (watchedCharacters.length > 0 && !watchedCharacters.some((c) => c.id === viewerInspectChar.id)) {
      setViewerInspectChar(null);
    }
  }, [viewerInspectChar, watchedCharacters]);

  // Notify viewer immediately when the GM grants them a dice roll
  useEffect(() => {
    if (!isLiveViewerMode || !watchedParty || !user) return;
    const isMine = watchedParty.diceActivePlayerId === user.uid;
    const status = watchedParty.diceStatus ?? 'idle';
    const isTurnActive = isMine && (status === 'allowed' || status === 'rolled');
    const key = isTurnActive ? `active:${watchedParty.partyId}` : 'inactive';
    if (key !== prevViewerTurnStatus.current) {
      if (isTurnActive) {
        showToast('O Mestre liberou você para jogar o dado!');
      }
      prevViewerTurnStatus.current = key;
    }
  }, [isLiveViewerMode, watchedParty, user]);

  // Notify live viewers with centered closed-session lock screen instead of kicking silently
  useEffect(() => {
    if (!isLiveViewerMode || !watchedParty) {
      prevClosedSeqRef.current = null;
      return;
    }
    const seq = watchedParty.lobbyClosedSeq ?? 0;
    const isClosed = watchedParty.lobbyOpen === false;
    if (prevClosedSeqRef.current === null) {
      prevClosedSeqRef.current = seq;
    } else if (seq > prevClosedSeqRef.current && isClosed) {
      setDiceModalOpen(false);
      showToast('A sessão foi encerrada pelo Mestre.');
    }
    prevClosedSeqRef.current = seq;
  }, [isLiveViewerMode, watchedParty]);

  // Subscribe to viewers list for signed-in viewer inside the lobby (and detect kick)
  useEffect(() => {
    if (!isLiveViewerMode || !effectiveWatchPartyId || !user) {
      wasViewerJoinedRef.current = false;
      setWatchedViewers([]);
      return;
    }
    const unsub = subscribeToPartyViewers(
      effectiveWatchPartyId,
      (list) => {
        setWatchedViewers(list);
        const stillJoined = list.some((v) => v.viewerId === user.uid);
        if (
          wasViewerJoinedRef.current &&
          !stillJoined &&
          !isGlobalAdmin &&
          latestWatchedLobbyOpenRef.current
        ) {
          wasViewerJoinedRef.current = false;
          setViewerJoined(false);
          setViewerInspectChar(null);
          setDiceModalOpen(false);
          setViewerScreen('home');
          showToast('Você foi removido da mesa pelo Mestre.');
          return;
        }
        wasViewerJoinedRef.current = stillJoined;
        setViewerJoined(stillJoined);
      },
      () => {
        setWatchedViewers([]);
      },
    );
    return unsub;
  }, [isLiveViewerMode, effectiveWatchPartyId, user, isGlobalAdmin]);

  // Verify activePartyId exists & belongs to current user (or global admin), and subscribe to dice turns
  useEffect(() => {
    if (!authReady || !user || !activePartyId) {
      setViewers([]);
      setOwnerLiveParty(null);
      liveOwnerReady.current = false;
      return;
    }
    const unsubPartyDoc = onSnapshot(
      doc(db, 'parties', activePartyId),
      (snap) => {
        if (!snap.exists()) {
          setOwnerLiveParty(null);
          setViewers([]);
          liveOwnerReady.current = false;
          setActivePartyId(null);
          return;
        }
        const data = snap.data() as LivePartyDoc;
        if (data.ownerId !== user.uid && !isGlobalAdmin) {
          setOwnerLiveParty(null);
          setViewers([]);
          liveOwnerReady.current = false;
          setActivePartyId(null);
          return;
        }
        if (resolveSafeUniverse(data.universe) !== activeUniverse) {
          setOwnerLiveParty(null);
          setViewers([]);
          liveOwnerReady.current = false;
          setActivePartyId(null);
          return;
        }
        setOwnerLiveParty(data);
        const seq = data.diceLastSeq ?? 0;
        if (
          prevOwnerRollSeq.current > 0 &&
          seq > prevOwnerRollSeq.current &&
          data.diceLastBy
        ) {
          showToast(
            `${data.diceLastBy} rolou ${data.diceLastExpression} = ${data.diceLastTotal}!`,
          );
        }
        prevOwnerRollSeq.current = seq;
      },
      () => {
        setOwnerLiveParty(null);
        setViewers([]);
        liveOwnerReady.current = false;
      },
    );
    return () => {
      unsubPartyDoc();
    };
  }, [authReady, user, activePartyId, isGlobalAdmin]);

  // Subscribe to viewers and auto-remove ghost characters missing from GM local roster
  useEffect(() => {
    if (!authReady || !user || !confirmedOwnedPartyId) {
      setViewers([]);
      setRemotePartyCharIds([]);
      setOwnerRemoteChars([]);
      return;
    }
    const unsubViewers = subscribeToPartyViewers(
      confirmedOwnedPartyId,
      (list) => setViewers(list),
      () => {
        setViewers([]);
      },
    );
    const unsubCharIds = isGlobalAdmin
      ? subscribeToPartyCharacterIds(
          confirmedOwnedPartyId,
          setRemotePartyCharIds,
          setOwnerRemoteChars,
        )
      : () => {};
    return () => {
      unsubViewers();
      unsubCharIds();
    };
  }, [authReady, user, isGlobalAdmin, confirmedOwnedPartyId]);

  // Keep owner's local roster economy & Yellowjackets progression synced with remote skill purchases/resets/class assignments
  useEffect(() => {
    if (!confirmedOwnedPartyId || ownerRemoteChars.length === 0) return;
    const remoteById = new Map(ownerRemoteChars.map((c) => [c.id, c]));
    setRoster((prev) => {
      let changed = false;
      const next = prev.map((entry) => {
        const remote = remoteById.get(entry.id);
        if (!remote) return entry;
        const rMoney = remote.money ?? 0;
        const rFame = remote.fame ?? 0;
        const lMoney = entry.character.money ?? 0;
        const lFame = entry.character.fame ?? 0;
        const rYjClass = sanitizeYjClassId(remote.yjClassId);
        const lYjClass = sanitizeYjClassId(entry.character.yjClassId);
        const rYjPicks = sanitizeYjSkillPicks(remote.yjSkillPicks);
        const lYjPicks = sanitizeYjSkillPicks(entry.character.yjSkillPicks);
        const picksChanged = JSON.stringify(rYjPicks) !== JSON.stringify(lYjPicks);
        if (
          rMoney === lMoney &&
          rFame === lFame &&
          rYjClass === lYjClass &&
          !picksChanged
        ) {
          return entry;
        }
        changed = true;
        return {
          ...entry,
          character: {
            ...entry.character,
            money: rMoney,
            fame: rFame,
            yjClassId: rYjClass,
            yjSkillPicks: rYjPicks,
          },
        };
      });
      return changed ? next : prev;
    });
  }, [confirmedOwnedPartyId, ownerRemoteChars]);

  // Auto-migrate existing Yellowjackets roster sheets with legacy 4 attributes to the 6 base attributes
  useEffect(() => {
    if (activeUniverse !== 'yellowjackets') return;
    setRoster((prev) => {
      let anyChanged = false;
      const next = prev.map((entry) => {
        const res = normalizeYellowjacketsAttributes(
          entry.character.attributes,
          sanitizeYjClassId(entry.character.yjClassId),
        );
        if (!res.changed) return entry;
        anyChanged = true;
        return {
          ...entry,
          character: {
            ...entry.character,
            attributes: res.attributes,
          },
        };
      });
      return anyChanged ? next : prev;
    });
  }, [activeUniverse, roster]);

  useEffect(() => {
    if (
      !confirmedOwnedPartyId ||
      !isGlobalAdmin ||
      !user ||
      !ownerLiveParty ||
      resolveSafeUniverse(ownerLiveParty.universe) !== activeUniverse ||
      remotePartyCharIds.length === 0
    ) {
      return;
    }
    const localIds = new Set(roster.map((r) => r.id));
    remotePartyCharIds.forEach((remoteId) => {
      if (!localIds.has(remoteId) && !deletingGhostIdsRef.current.has(remoteId)) {
        deletingGhostIdsRef.current.add(remoteId);
        void deleteRemoteLobbyCharacter(confirmedOwnedPartyId, remoteId).finally(() => {
          deletingGhostIdsRef.current.delete(remoteId);
        });
      }
    });
  }, [confirmedOwnedPartyId, isGlobalAdmin, user, ownerLiveParty, activeUniverse, roster, remotePartyCharIds]);

  // Sync ALL roster characters to Firestore /characters/{id} in real time (not just activeRosterEntry)
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !confirmedOwnedPartyId ||
      isReadOnly ||
      !ownerLiveParty ||
      resolveSafeUniverse(ownerLiveParty.universe) !== activeUniverse
    ) {
      return;
    }

    const remoteIdSet = new Set(remotePartyCharIds);
    roster.forEach((entry, entryIndex) => {
      const sigKey = `${confirmedOwnedPartyId}:${entry.id}`;
      const photoUrl = entry.character.avatar?.photoDataUrl?.startsWith('/src/assets/images/')
        ? entry.character.avatar.photoDataUrl
        : '';
      const charSig = JSON.stringify({
        idx: entryIndex,
        name: entry.character.name,
        level: entry.character.level ?? 1,
        condition: entry.character.condition,
        possession: entry.character.possessionLevel,
        hp: entry.character.hp,
        shield: entry.character.shield ?? 0,
        mana: entry.character.mana,
        stamina: entry.character.stamina,
        hunger: entry.character.hunger,
        thirst: entry.character.thirst,
        enabledStats: entry.character.enabledStats,
        avatarType: entry.character.avatar?.visualType ?? 'icon',
        avatarIcon: entry.character.avatar?.icon ?? 'crown',
        avatarPhoto: photoUrl,
        assignedPlayerId: entry.assignedPlayerId ?? '',
        assignedPlayerName: entry.assignedPlayerName ?? '',
        attributes: entry.character.attributes ?? [],
        skills: entry.character.skills ?? [],
        savagery: sanitizeSavagery(entry.character.savagery),
        yjHierarchyRole: sanitizeYjHierarchyRole(entry.character.yjHierarchyRole),
        lastEventKind: entry.lastEventKind ?? '',
        lastEventDelta: entry.lastEventDelta ?? 0,
        lastEventSeq: entry.lastEventSeq ?? 0,
      });

      const needsInitialPush = !remoteIdSet.has(entry.id) && !deletingGhostIdsRef.current.has(entry.id);
      if (!needsInitialPush && lastSyncedRosterCharSigsRef.current[sigKey] === charSig) {
        return;
      }

      const timerId = lobbyCharSyncTimers.current[entry.id];
      if (timerId) window.clearTimeout(timerId);
      lobbyCharSyncTimers.current[entry.id] = window.setTimeout(() => {
        lastSyncedRosterCharSigsRef.current[sigKey] = charSig;
        void upsertRemoteLobbyCharacter(
          confirmedOwnedPartyId,
          entry,
          entryIndex,
        ).catch(() => {
          delete lastSyncedRosterCharSigsRef.current[sigKey];
        });
        delete lobbyCharSyncTimers.current[entry.id];
      }, needsInitialPush ? 80 : 320);
    });
  }, [
    authReady,
    user,
    confirmedOwnedPartyId,
    isReadOnly,
    ownerLiveParty,
    activeUniverse,
    roster,
    remotePartyCharIds,
  ]);

  // Debounced live scalar sync for the owner (batched >= 1s, skipping no-ops)
  useEffect(() => {
    if (!authReady || !user || !confirmedOwnedPartyId || isReadOnly) return;

    const sig = JSON.stringify({
      groupName,
      name: character.name,
      level: character.level ?? 1,
      avatar: {
        visualType: character.avatar?.visualType ?? 'icon',
        icon: character.avatar?.icon ?? 'crown',
        photoDataUrl: character.avatar?.photoDataUrl?.startsWith(
          '/src/assets/images/',
        )
          ? character.avatar.photoDataUrl
          : '',
      },
      theme: {
        id: character.theme.id,
        customAccent: character.theme.customAccent,
        backgroundImage: character.theme.backgroundImage?.startsWith(
          '/src/assets/images/',
        )
          ? character.theme.backgroundImage
          : '',
        backgroundOverlay: character.theme.backgroundOverlay ?? 72,
      },
      enabledStats: character.enabledStats,
      condition: character.condition,
      possessionLevel: character.possessionLevel,
      hp: character.hp,
      shield: character.shield ?? 0,
      mana: character.mana,
      stamina: character.stamina,
      hunger: character.hunger,
      thirst: character.thirst,
      maxWeight: character.inventory.maxWeight,
      notes: character.notes,
    });

    if (!liveOwnerReady.current) {
      liveOwnerReady.current = true;
      lastScalarSignature.current = sig;
      return;
    }

    if (sig === lastScalarSignature.current) return;

    if (scalarSyncTimer.current !== null) {
      window.clearTimeout(scalarSyncTimer.current);
    }

    setSyncStatus('syncing');
    scalarSyncTimer.current = window.setTimeout(() => {
      lastScalarSignature.current = sig;
      void syncPartyScalars(confirmedOwnedPartyId, groupName, character)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 1000);

    return () => {
      if (scalarSyncTimer.current !== null) {
        window.clearTimeout(scalarSyncTimer.current);
      }
    };
  }, [
    authReady,
    user,
    confirmedOwnedPartyId,
    isReadOnly,
    groupName,
    character.name,
    character.level,
    character.avatar,
    character.theme,
    character.enabledStats,
    character.condition,
    character.possessionLevel,
    character.hp,
    character.shield,
    character.mana,
    character.stamina,
    character.hunger,
    character.thirst,
    character.inventory.maxWeight,
    character.notes,
  ]);

  // Apply active theme tokens and optional custom accent override
  useEffect(() => {
    const onScreamHub =
      activeUniverse === 'scream' &&
      !previewLobby &&
      !previewViewer &&
      !viewerInspectChar &&
      (appScreen === 'home' || (isLiveViewerMode && viewerScreen === 'home'));
    const onYjHub =
      activeUniverse === 'yellowjackets' &&
      !previewLobby &&
      !previewViewer &&
      !viewerInspectChar &&
      (appScreen === 'home' || (isLiveViewerMode && viewerScreen === 'home'));
    const themeSettings = activeCharacter.theme ?? {
      id: 'dark',
      customAccent: null,
    };
    const effectiveThemeId = onScreamHub
      ? 'slasher'
      : onYjHub
        ? 'dark'
        : themeSettings.id;
    const preset =
      THEME_PRESETS.find((p) => p.id === effectiveThemeId) ?? THEME_PRESETS[0];

    const root = document.documentElement;
    root.setAttribute('data-theme', preset.id);
    if (preset.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (themeSettings.customAccent) {
      const hex = themeSettings.customAccent;
      root.style.setProperty('--theme-accent', hex);
      root.style.setProperty('--theme-accent-contrast', getContrastColor(hex));
      root.style.setProperty(
        '--theme-accent-soft',
        hexToRgba(hex, preset.isDark ? 0.2 : 0.14),
      );
      root.style.setProperty('--theme-accent-text', hex);
    } else {
      root.style.removeProperty('--theme-accent');
      root.style.removeProperty('--theme-accent-contrast');
      root.style.removeProperty('--theme-accent-soft');
      root.style.removeProperty('--theme-accent-text');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', preset.metaThemeColor);
    }

    const effectiveGlassUniverse = watchedParty?.universe
      ? resolveSafeUniverse(watchedParty.universe)
      : activeUniverse;
    const isYjParty =
      effectiveGlassUniverse === 'yellowjackets' ||
      (Boolean(homeConfig.yellowjacketsActivePartyId) &&
        effectiveWatchPartyId === homeConfig.yellowjacketsActivePartyId);
    const universeGlobalGlassOverride = isYjParty
      ? {
          mode: homeConfig.yellowjacketsBgMode,
          presetId: homeConfig.yellowjacketsPresetId,
          imageUrl: homeConfig.yellowjacketsBgImage,
          overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
          customLabel: 'Fundo global de Yellowjackets',
        }
      : effectiveGlassUniverse === 'scream'
        ? {
            mode: homeConfig.screamBgMode,
            presetId: homeConfig.screamPresetId,
            imageUrl: homeConfig.screamBgImage,
            overlay: homeConfig.screamBgOverlay ?? 50,
            customLabel: 'Fundo global de Scream',
          }
        : {
            mode: homeConfig.bgMode,
            presetId: homeConfig.presetId,
            imageUrl: homeConfig.bgImage,
            overlay: homeConfig.bgOverlay ?? 50,
            customLabel: 'Fundo global do Início',
          };

    const resolvedForGlass = resolveEffectiveBackgroundWithGlobal(
      personalBg,
      isLiveViewerMode
        ? watchedParty?.bgImage || null
        : activeCharacter.theme?.backgroundImage ?? null,
      isLiveViewerMode
        ? watchedParty?.bgOverlay ?? 58
        : activeCharacter.theme?.backgroundOverlay ?? 58,
      effectiveGlassUniverse === 'scream' ? 'hcozy-neon-motel' : 'cozy-campfire',
      universeGlobalGlassOverride,
    );
    applyPersonalVisuals(
      personalBg,
      Boolean(
        resolvedForGlass.imageUrl ||
          resolvedForGlass.sceneBackdrop ||
          resolvedForGlass.effect !== 'none',
      ),
    );
  }, [
    activeCharacter.theme,
    personalBg,
    isLiveViewerMode,
    watchedParty?.bgImage,
    watchedParty?.bgOverlay,
    watchedParty?.universe,
    effectiveWatchPartyId,
    activeUniverse,
    appScreen,
    viewerScreen,
    previewLobby,
    previewViewer,
    viewerInspectChar,
    homeConfig.bgMode,
    homeConfig.presetId,
    homeConfig.bgImage,
    homeConfig.bgOverlay,
    homeConfig.screamBgMode,
    homeConfig.screamPresetId,
    homeConfig.screamBgImage,
    homeConfig.screamBgOverlay,
    homeConfig.yellowjacketsBgMode,
    homeConfig.yellowjacketsPresetId,
    homeConfig.yellowjacketsBgImage,
    homeConfig.yellowjacketsBgOverlay,
    homeConfig.yellowjacketsActivePartyId,
  ]);

  // Auto-save locally and flush pending cloud syncs when leaving/closing/hiding the app
  useEffect(() => {
    const flushOnExit = () => {
      const latestChar = latestCharacterRef.current;
      const latestUniv = latestUniverseRef.current;
      if (latestUniv === 'escola') {
        saveCharacterState(latestChar);
      }
      saveRoster(latestRosterRef.current, latestUniv);
      try {
        const { nameKey } = getUniverseStorageKeys(latestUniv);
        window.localStorage.setItem(nameKey, latestGroupNameRef.current);
      } catch {
        // ignore storage errors
      }

      const pid = latestPartyIdRef.current;
      const currentUser = latestUserRef.current;
      if (!pid || !currentUser || latestIsReadOnlyRef.current) return;

      const pendingCharIds = Object.keys(lobbyCharSyncTimers.current);
      for (const id of pendingCharIds) {
        window.clearTimeout(lobbyCharSyncTimers.current[id]);
        delete lobbyCharSyncTimers.current[id];
        const idx = latestRosterRef.current.findIndex((r) => r.id === id);
        if (idx >= 0) {
          void upsertRemoteLobbyCharacter(
            pid,
            latestRosterRef.current[idx],
            idx,
          ).catch(() => {});
        }
      }

      if (scalarSyncTimer.current !== null) {
        window.clearTimeout(scalarSyncTimer.current);
        scalarSyncTimer.current = null;
        void syncPartyScalars(pid, latestGroupNameRef.current, latestChar).catch(
          () => {},
        );
      }
      const pendingItemIds = Object.keys(itemQtyTimers.current);
      if (pendingItemIds.length > 0) {
        for (const id of pendingItemIds) {
          window.clearTimeout(itemQtyTimers.current[id]);
          delete itemQtyTimers.current[id];
          const item = latestChar.inventory.items.find((i) => i.id === id);
          if (item) void upsertRemoteItem(pid, item).catch(() => {});
        }
      }
      const pendingAttrIds = Object.keys(attrValueTimers.current);
      if (pendingAttrIds.length > 0) {
        for (const id of pendingAttrIds) {
          window.clearTimeout(attrValueTimers.current[id]);
          delete attrValueTimers.current[id];
          const attr = (latestChar.attributes ?? []).find((a) => a.id === id);
          if (attr) void upsertRemoteAttribute(pid, attr).catch(() => {});
        }
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushOnExit();
      }
    };

    window.addEventListener('pagehide', flushOnExit);
    window.addEventListener('beforeunload', flushOnExit);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', flushOnExit);
      window.removeEventListener('beforeunload', flushOnExit);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
      if (vignetteTimer.current !== null) {
        window.clearTimeout(vignetteTimer.current);
      }
      if (scalarSyncTimer.current !== null) {
        window.clearTimeout(scalarSyncTimer.current);
      }
      Object.values(lobbyCharSyncTimers.current).forEach((timerId) =>
        window.clearTimeout(timerId),
      );
      Object.values(itemQtyTimers.current).forEach((timerId) =>
        window.clearTimeout(timerId),
      );
      Object.values(attrValueTimers.current).forEach((timerId) =>
        window.clearTimeout(timerId),
      );
    };
  }, []);

  const showToast = (message: string) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const triggerHpVignette = (kind: 'damage' | 'heal' | 'shield') => {
    if (vignetteTimer.current !== null) {
      window.clearTimeout(vignetteTimer.current);
    }
    vignetteCounter.current += 1;
    setHpVignette({ id: vignetteCounter.current, kind });
    soundEngine.playCue(kind);
    vignetteTimer.current = window.setTimeout(() => setHpVignette(null), 640);
  };

  const openPersonalModal = (tab: PersonalPrefsTab) => {
    setBgModalTab(tab);
    setBgModalOpen(true);
  };

  const handleToggleSound = () => {
    setSoundPrefs((prev) => {
      const next = { ...prev, enabled: !prev.enabled };
      if (next.enabled) {
        soundEngine.unlock();
        soundEngine.playCue('heal');
      }
      return next;
    });
  };

  const handleToggleAmbient = (key: AmbientFieldKey) => {
    if (isLiveViewerMode) return;
    soundEngine.unlock();
    const current = ambientState[key];
    const nextVal = !current;
    setLocalAmbient((prev) => ({ ...prev, [key]: nextVal }));
    if (user && confirmedOwnedPartyId) {
      void updateLobbyAmbient(confirmedOwnedPartyId, { [key]: nextVal }).catch(() => {
        showToast('Som tocando para você (erro ao enviar ao lobby).');
      });
    }
    if (key === 'ambientRain') {
      showToast(nextVal ? 'Chuva ativada para todos no lobby!' : 'Chuva desativada para todos.');
    } else if (key === 'ambientStorm') {
      showToast(nextVal ? 'Tempestade ativada para todos!' : 'Tempestade desativada.');
    }
  };

  const handleStopAllAmbient = () => {
    if (isLiveViewerMode) return;
    const cleared: Record<AmbientFieldKey, boolean> = {
      ambientRain: false,
      ambientStorm: false,
      ambientFire: false,
      ambientWind: false,
      ambientOcean: false,
      ambientCrickets: false,
      ambientCave: false,
      ambientDrone: false,
    };
    setLocalAmbient(cleared);
    if (user && confirmedOwnedPartyId) {
      void updateLobbyAmbient(confirmedOwnedPartyId, cleared).catch(() => {
        showToast('Sons locais parados (erro ao sincronizar lobby).');
      });
    }
    showToast('Todos os sons ambientes foram silenciados.');
  };

  const handleTriggerSfx = (sfxId: SoundEffectId) => {
    if (isLiveViewerMode) return;
    soundEngine.playSfx(sfxId);
    const flash = SOUNDBOARD_SFX.find((s) => s.id === sfxId)?.flash;
    if (flash === 'lightning') {
      setLightningFlashKey((prev) => prev + 1);
    } else if (flash === 'warm') {
      setWarmFlashKey((prev) => prev + 1);
    } else if (flash === 'jumpscare') {
      setJumpscareFlashKey((prev) => prev + 1);
      triggerShakeAnimation();
    } else if (flash === 'shake') {
      triggerShakeAnimation();
    }
    if (user && confirmedOwnedPartyId) {
      void triggerLobbySfx(confirmedOwnedPartyId, sfxId, ownerLiveParty?.sfxSeq ?? 0).catch(() => {});
    }
  };

  const handleSelectMusic = (track: MusicTrackId | '') => {
    if (isLiveViewerMode) return;
    soundEngine.unlock();
    setLocalMusic(track);
    if (user && confirmedOwnedPartyId) {
      void updateLobbyMusic(confirmedOwnedPartyId, track).catch(() => {
        showToast('Música tocando para você (erro ao enviar ao lobby).');
      });
    }
    showToast(track ? 'Música ambiente ativada!' : 'Música parada.');
  };

  const handleSelectScreenEffect = (effect: ScreenVisualEffectId) => {
    if (isLiveViewerMode) return;
    setLocalScreenEffect(effect);
    if (user && confirmedOwnedPartyId) {
      void updateLobbyScreenEffect(confirmedOwnedPartyId, effect).catch(() => {
        showToast('Efeito aplicado para você (erro ao enviar ao lobby).');
      });
    }
    showToast(effect ? 'Efeito visual aplicado na tela de todos!' : 'Efeito de tela limpo.');
  };

  const handleOpenNotifications = () => {
    setNotificationsModalOpen(true);
    const now = Date.now();
    setLastSeenNotifMs(now);
    try {
      window.localStorage.setItem(LAST_SEEN_NOTIF_KEY, String(now));
    } catch {
      // ignore storage errors
    }
  };

  const handleCreateNotification = async (payload: {
    scope: NotificationScope;
    title: string;
    message: string;
    kind: NotificationKind;
    eventDate: string;
    imageUrl: string;
  }) => {
    if (payload.scope === 'party' && activePartyId) {
      await createPartyNotification(activePartyId, {
        title: payload.title,
        message: payload.message,
        kind: payload.kind,
        eventDate: payload.eventDate,
        imageUrl: payload.imageUrl,
      });
    } else {
      await createGlobalNotification({
        title: payload.title,
        message: payload.message,
        kind: payload.kind,
        eventDate: payload.eventDate,
        imageUrl: payload.imageUrl,
      });
    }
    const now = Date.now();
    setLastSeenNotifMs(now);
    try {
      window.localStorage.setItem(LAST_SEEN_NOTIF_KEY, String(now));
    } catch {
      // ignore
    }
    showToast(
      payload.scope === 'party'
        ? 'Aviso publicado para a mesa!'
        : 'Notificação publicada para todos no app!',
    );
  };

  const handleDeleteNotification = async (
    notifId: string,
    scope: NotificationScope,
  ) => {
    if (scope === 'global') {
      await deleteGlobalNotification(notifId);
    } else if (activePartyId) {
      await deletePartyNotification(activePartyId, notifId);
    }
    showToast('Notificação removida.');
  };

  const resolveAdminPartyId = async (createIfMissing = false): Promise<string | null> => {
    if (!isGlobalAdmin || !user) return null;
    const sameUniverseWatchId =
      effectiveWatchPartyId &&
      (!watchedParty || resolveSafeUniverse(watchedParty.universe) === activeUniverse)
        ? effectiveWatchPartyId
        : null;
    const sameUniverseActiveId =
      activePartyId &&
      (!ownerLiveParty || resolveSafeUniverse(ownerLiveParty.universe) === activeUniverse)
        ? activePartyId
        : null;
    const direct =
      confirmedOwnedPartyId ||
      sameUniverseActiveId ||
      sameUniverseWatchId ||
      (publishedUniversePartyId || null);
    if (direct) return direct;
    const owned = await findMyOwnedParties(user.uid, activeUniverse).catch(() => []);
    if (owned.length > 0) {
      const foundId = owned[0].partyId;
      setActivePartyId(foundId);
      liveOwnerReady.current = true;
      return foundId;
    }
    if (!createIfMissing) return null;
    const cleanName =
      groupName.trim() ||
      character.name.trim() ||
      getDefaultUniversePartyName(activeUniverse);
    const newId = await createLiveParty(cleanName, character, activeUniverse);
    setGroupName(cleanName);
    setActivePartyId(newId);
    setSyncStatus('synced');
    liveOwnerReady.current = true;
    roster.forEach((entry, idx) => {
      void upsertRemoteLobbyCharacter(newId, entry, idx).catch(() => {});
    });
    lastPublishedHomeRef.current = `${activeUniverse}|${newId}|${cleanName}|true`;
    void publishHomeActiveParty({
      partyId: newId,
      partyName: cleanName,
      lobbyOpen: true,
      universe: activeUniverse,
      currentConfig: homeConfig,
      updatedByName: user.displayName || 'Mestre',
    }).catch(() => {});
    return newId;
  };

  const handleCloseSession = async () => {
    if (!isGlobalAdmin || !user) {
      setAccountModalOpen(true);
      showToast('Entre com a conta do Mestre para encerrar a sessão.');
      return;
    }
    if (closingSession) return;
    setClosingSession(true);
    try {
      let targetPartyId = await resolveAdminPartyId(false);
      const partyLabel =
        groupName.trim() ||
        ownerLiveParty?.partyName ||
        watchedParty?.partyName ||
        getDefaultUniversePartyName(activeUniverse, 'Lobby de RPG');
      const targetUniverse: RpgUniverse = resolveSafeUniverse(
        ownerLiveParty && ownerLiveParty.partyId === targetPartyId
          ? (ownerLiveParty.universe ?? activeUniverse)
          : activeUniverse,
      );

      if (!targetPartyId) {
        targetPartyId = await resolveAdminPartyId(true);
      }

      if (targetPartyId) {
        const res = await closeLobbySession(
          targetPartyId,
          ownerLiveParty?.lobbyClosedSeq ?? watchedParty?.lobbyClosedSeq ?? 0,
          partyLabel,
        );
        if (res === 'not_found') {
          setOwnerLiveParty(null);
          setActivePartyId(null);
          liveOwnerReady.current = false;
          const owned = await findMyOwnedParties(user.uid, activeUniverse).catch(() => []);
          const fallbackParty = owned.find((p) => p.partyId !== targetPartyId) ?? null;
          if (fallbackParty) {
            targetPartyId = fallbackParty.partyId;
            setActivePartyId(targetPartyId);
            liveOwnerReady.current = true;
            await closeLobbySession(
              targetPartyId,
              fallbackParty.lobbyClosedSeq ?? 0,
              fallbackParty.partyName || partyLabel,
            );
          } else {
            targetPartyId = await createLiveParty(partyLabel, character, targetUniverse);
            setActivePartyId(targetPartyId);
            setGroupName(partyLabel);
            setSyncStatus('synced');
            liveOwnerReady.current = true;
            roster.forEach((entry, idx) => {
              void upsertRemoteLobbyCharacter(targetPartyId!, entry, idx).catch(() => {});
            });
            await closeLobbySession(targetPartyId, 0, partyLabel);
          }
        }
      }

      if (!targetPartyId) {
        showToast('Nenhuma mesa ativa encontrada para encerrar.');
        return;
      }

      lastPublishedHomeRef.current = `${targetUniverse}|${targetPartyId}|${partyLabel}|false`;
      await publishHomeActiveParty({
        partyId: targetPartyId,
        partyName: partyLabel,
        lobbyOpen: false,
        universe: targetUniverse,
        currentConfig: homeConfig,
        updatedByName: user.displayName || 'Mestre',
      });
      showToast('Sessão encerrada! A sala foi travada e os dados continuam salvos.');
    } catch (err) {
      showToast(
        toReadableServiceError(err, 'Não foi possível encerrar a sessão.').message,
      );
    } finally {
      setClosingSession(false);
    }
  };

  const handleReopenSession = async () => {
    if (!isGlobalAdmin || !user) {
      setAccountModalOpen(true);
      showToast('Entre com a conta do Mestre para reabrir a sessão.');
      return;
    }
    const partyLabel =
      groupName.trim() ||
      ownerLiveParty?.partyName ||
      watchedParty?.partyName ||
      getDefaultUniversePartyName(activeUniverse, 'Lobby de RPG');
    const targetUniverse: RpgUniverse = resolveSafeUniverse(
      ownerLiveParty?.universe ?? activeUniverse,
    );
    try {
      let targetPartyId = await resolveAdminPartyId(false);
      if (!targetPartyId) {
        targetPartyId = await resolveAdminPartyId(true);
      }
      if (!targetPartyId) {
        showToast('Nenhuma mesa salva encontrada para reabrir.');
        return;
      }
      const res = await reopenLobbySession(targetPartyId, partyLabel);
      if (res === 'not_found') {
        setOwnerLiveParty(null);
        setActivePartyId(null);
        liveOwnerReady.current = false;
        const owned = await findMyOwnedParties(user.uid, activeUniverse).catch(() => []);
        const fallbackParty = owned.find((p) => p.partyId !== targetPartyId) ?? null;
        if (fallbackParty) {
          targetPartyId = fallbackParty.partyId;
          setActivePartyId(targetPartyId);
          liveOwnerReady.current = true;
          await reopenLobbySession(targetPartyId, fallbackParty.partyName || partyLabel);
        } else {
          targetPartyId = await createLiveParty(partyLabel, character, targetUniverse);
          setActivePartyId(targetPartyId);
          setGroupName(partyLabel);
          setSyncStatus('synced');
          liveOwnerReady.current = true;
        }
      }
      lastPublishedHomeRef.current = `${targetUniverse}|${targetPartyId}|${partyLabel}|true`;
      await publishHomeActiveParty({
        partyId: targetPartyId,
        partyName: partyLabel,
        lobbyOpen: true,
        universe: targetUniverse,
        currentConfig: homeConfig,
        updatedByName: user.displayName || 'Mestre',
      });
      showToast('Sessão reaberta! Os jogadores já podem entrar.');
    } catch (err) {
      showToast(
        toReadableServiceError(err, 'Não foi possível reabrir a sessão.').message,
      );
    }
  };

  const handleStartTimer = async (seconds: number) => {
    if (!isGlobalAdmin || !user) {
      showToast('Apenas o Mestre pode iniciar o temporizador.');
      return;
    }
    const prevSeq = ownerLiveParty?.timerSeq ?? watchedParty?.timerSeq ?? 0;
    try {
      const targetPartyId = await resolveAdminPartyId(true);
      if (!targetPartyId) {
        showToast('Abra uma mesa ao vivo para usar o temporizador.');
        return;
      }
      await startLobbyTimer(targetPartyId, seconds, prevSeq);
      showToast(
        seconds >= 60
          ? 'Temporizador de 1 minuto iniciado para todos!'
          : `Temporizador de ${seconds}s iniciado para todos!`,
      );
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      showToast(
        rawMsg && !rawMsg.startsWith('{')
          ? rawMsg
          : 'Não foi possível iniciar o temporizador.',
      );
    }
  };

  const handleStopTimer = async () => {
    if (!isGlobalAdmin || !user) return;
    const targetPartyId = await resolveAdminPartyId(false);
    if (!targetPartyId) return;
    const prevSeq = ownerLiveParty?.timerSeq ?? watchedParty?.timerSeq ?? 0;
    try {
      await stopLobbyTimer(targetPartyId, prevSeq);
      showToast('Temporizador parado.');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      showToast(
        rawMsg && !rawMsg.startsWith('{')
          ? rawMsg
          : 'Não foi possível parar o temporizador.',
      );
    }
  };

  const handleViewerLeaveClosedRoom = () => {
    wasViewerJoinedRef.current = false;
    if (user && effectiveWatchPartyId) {
      const myViewer = watchedViewers.find((v) => v.viewerId === user.uid);
      if (myViewer) {
        void removePartyViewer(
          effectiveWatchPartyId,
          user.uid,
          myViewer.seatNumber,
        ).catch(() => {});
      }
    }
    setViewerJoined(false);
    setViewerInspectChar(null);
    setDiceModalOpen(false);
    setBroadcastSkillResults([]);
    setBroadcastDiceResults([]);
    if (window.location.hash.includes('#party=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
    setWatchPartyId(null);
    setViewerScreen('home');
  };

  const handleAddFriendByCode = async (code: string) => {
    const addedName = await sendFriendRequestByCode(
      code,
      resolvedDisplayName || user?.displayName || character.name || 'Jogador',
    );
    showToast(`Pedido de amizade enviado para ${addedName}!`);
  };

  const handleSendFriendRequestByUid = async (targetUid: string, targetName: string) => {
    const addedName = await sendFriendRequestByUid(
      targetUid,
      targetName,
      resolvedDisplayName || user?.displayName || character.name || 'Jogador',
    );
    showToast(`Pedido de amizade enviado para ${addedName}!`);
  };

  const handleSendGlobalChatMessage = async (text: string) => {
    if (!user) {
      setAccountModalOpen(true);
      return;
    }
    try {
      await sendGlobalChatMessage({
        text,
        senderName: resolvedDisplayName || user.displayName || 'Jogador',
        senderPhotoUrl: resolvedPhotoUrl || '',
        senderTitle: userProfile?.profileTitle || '',
        senderClass: userProfile?.characterClass || '',
        senderAccentColor: userProfile?.accentColor || '',
      });
      markGlobalChatRead(Date.now());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível enviar mensagem.');
      throw err;
    }
  };

  const handleDeleteGlobalChatMessage = async (messageId: string) => {
    try {
      await deleteGlobalChatMessage(messageId);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível apagar a mensagem.');
    }
  };

  const openPlayerProfile = (uid: string, fallbackName: string) => {
    if (!uid) return;
    setInspectedPlayer({ uid, name: fallbackName || 'Jogador' });
  };

  const handleAcceptFriend = async (req: FriendRequestDoc) => {
    await acceptFriendRequest(req.id);
    showToast(`Você e ${req.fromName} agora são amigos!`);
  };

  const handleRemoveFriend = async (reqId: string) => {
    await deleteFriendRequest(reqId);
    showToast('Atualizado.');
  };

  const handleCopyFriendCode = async () => {
    if (!myFriendCode) return;
    try {
      await navigator.clipboard.writeText(myFriendCode);
      showToast('Código de amigo copiado!');
    } catch {
      showToast(`Seu código: ${myFriendCode}`);
    }
  };

  const handleStartChatWithFriend = async (friendUid: string, friendName: string) => {
    try {
      const chatId = await getOrCreateDirectChat(
        friendUid,
        friendName,
        user?.displayName || character.name || 'Jogador',
      );
      setActiveDirectChatId(chatId);
      setFriendsModalOpen(false);
      setInspectedPlayer(null);
      if (homeChatsDrawerOpen) {
        setHomeChatsDrawerTab('private');
        return;
      }
      setPreviewLobby(false);
      setPreviewViewer(false);
      if (isLiveViewerMode) {
        setViewerScreen('chats');
      } else {
        setAppScreen('chats');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível abrir o chat.');
    }
  };

  const exitReadOnlyMode = () => {
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    );
    setWatchPartyId(null);
    setSharedSnapshot(null);
    setViewerInspectChar(null);
    if (!publishedUniversePartyId) {
      setViewerJoined(false);
    }
  };

  const resolvedDisplayName = user
    ? userProfile?.displayName || user.displayName || 'Jogador'
    : null;
  const resolvedPhotoUrl =
    userProfile?.avatarPhotoUrl || user?.photoURL || null;

  const activePartyChats = isLiveViewerMode
    ? watchedChats
    : isGlobalAdmin
      ? ownerChats
      : [];
  const unreadGlobalCount = user
    ? countUnreadGlobalMessages(globalChatMessages, user.uid, chatReadState)
    : 0;
  const unreadPrivateCount = user
    ? directChats.filter((c) =>
        isThreadUnread(c, 'direct', user.uid, resolvedDisplayName, chatReadState),
      ).length +
      activePartyChats.filter((c) =>
        isThreadUnread(c, 'party', user.uid, resolvedDisplayName, chatReadState),
      ).length
    : 0;
  const unreadChatCount = unreadGlobalCount + unreadPrivateCount;

  const unreadNpcUpdateCount =
    !isGlobalAdmin && user
      ? Object.values(myNpcRelationships).filter(
          (rel) => (rel.updatedAt?.toMillis?.() ?? 0) > npcSeenAtMs,
        ).length
      : 0;

  const handleOpenNpcCharacters = () => {
    if (user?.uid && !isGlobalAdmin) {
      const now = Date.now();
      setNpcSeenAtMs(now);
      try {
        window.localStorage.setItem(`rpg_npc_seen_ms_${user.uid}`, String(now));
      } catch {
        // ignore storage quota errors
      }
    }
    setNpcModalOpen(true);
  };

  const handleUpdateWorldCover = async (
    field: WorldCoverField,
    coverDataUrl: string,
  ) => {
    await updateHomeConfig({ [field]: coverDataUrl });
  };

  const campaignLobbyCharacters: LiveLobbyCharacter[] = isLiveViewerMode
    ? watchedCharacters
    : ownerRemoteChars.length > 0
      ? ownerRemoteChars
      : roster.map((entry, idx) => ({
          id: entry.id,
          ownerId: user?.uid ?? 'owner',
          name: entry.character.name,
          level: entry.character.level ?? 1,
          condition: entry.character.condition,
          possessionLevel: entry.character.possessionLevel,
          hpCurrent: entry.character.hp.current,
          hpMax: entry.character.hp.max,
          shield: entry.character.shield ?? 0,
          manaCurrent: entry.character.mana.current,
          manaMax: entry.character.mana.max,
          showMana: entry.character.enabledStats?.mana !== false,
          staminaCurrent: entry.character.stamina.current,
          staminaMax: entry.character.stamina.max,
          hungerCurrent: entry.character.hunger.current,
          hungerMax: entry.character.hunger.max,
          showHunger: entry.character.enabledStats?.hunger !== false,
          thirstCurrent: entry.character.thirst.current,
          thirstMax: entry.character.thirst.max,
          showThirst: entry.character.enabledStats?.thirst !== false,
          avatarType: entry.character.avatar?.visualType ?? 'icon',
          avatarIcon: entry.character.avatar?.icon ?? 'crown',
          avatarPhotoUrl: entry.character.avatar?.photoDataUrl ?? '',
          assignedPlayerId: entry.assignedPlayerId,
          assignedPlayerName: entry.assignedPlayerName,
          money: entry.character.money ?? 0,
          fame: entry.character.fame ?? 0,
          attributes: entry.character.attributes ?? [],
          skills: entry.character.skills ?? [],
          yjClassId: sanitizeYjClassId(entry.character.yjClassId),
          yjSkillPicks: sanitizeYjSkillPicks(entry.character.yjSkillPicks),
          savagery: sanitizeSavagery(entry.character.savagery),
          yjHierarchyRole: sanitizeYjHierarchyRole(entry.character.yjHierarchyRole),
          lastEventKind: entry.lastEventKind,
          lastEventDelta: entry.lastEventDelta,
          lastEventSeq: entry.lastEventSeq,
          sortOrder: idx,
        }));

  const campaignPartyCharacters = campaignLobbyCharacters.map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const campaignAccentColor =
    currentCampaignUniverse === 'scream'
      ? '#ef4444'
      : currentCampaignUniverse === 'yellowjackets'
        ? '#f59e0b'
        : '#f59e0b';

  const activeCampaignPartyName =
    liveAudioParty?.partyName ||
    groupName.trim() ||
    getDefaultUniversePartyName(currentCampaignUniverse, 'Mesa da Campanha');

  const pendingIncomingTradesCount = user?.uid
    ? tradeOffers.filter((t) => t.status === 'pending' && t.toUid === user.uid)
        .length
    : 0;

  const activeQuestsVisibleCount = rpgQuests.filter(
    (q) => q.status === 'active' && (isGlobalAdmin || q.revealed),
  ).length;

  const handleReceiveVaultOrTradeItem = (incoming: {
    name: string;
    quantity: number;
    weight: number;
    description: string;
  }) => {
    const cleanName = incoming.name.trim();
    const cleanQty = Math.max(1, Math.round(incoming.quantity || 1));
    if (!cleanName) return;
    setCharacter((prev) => {
      const existing = prev.inventory.items.find(
        (it) => it.name.trim().toLowerCase() === cleanName.toLowerCase(),
      );
      if (existing) {
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            items: prev.inventory.items.map((it) =>
              it.id === existing.id
                ? { ...it, quantity: clamp(it.quantity + cleanQty, 1, 999) }
                : it,
            ),
          },
        };
      }
      const created: InventoryItem = {
        id: createLocalId('item'),
        name: cleanName,
        quantity: clamp(cleanQty, 1, 999),
        weight: clampWeight(incoming.weight || 0),
        description: incoming.description || '',
        visualType: 'icon',
        icon: 'backpack',
        photoDataUrl: null,
      };
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          items: [...prev.inventory.items, created],
        },
      };
    });
  };

  const handleRemoveVaultItemQty = (itemName: string, qty: number) => {
    const cleanName = itemName.trim().toLowerCase();
    const cleanQty = Math.max(1, Math.round(qty || 1));
    if (!cleanName) return;
    setCharacter((prev) => {
      let remaining = cleanQty;
      const nextItems: InventoryItem[] = [];
      for (const it of prev.inventory.items) {
        if (remaining > 0 && it.name.trim().toLowerCase() === cleanName) {
          if (it.quantity > remaining) {
            nextItems.push({ ...it, quantity: it.quantity - remaining });
            remaining = 0;
          } else {
            remaining -= it.quantity;
          }
        } else {
          nextItems.push(it);
        }
      }
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          items: nextItems,
        },
      };
    });
  };

  const campaignModalsEl = (
    <>
      <CampaignCluesModal
        open={cluesModalOpen}
        universe={currentCampaignUniverse}
        clues={rpgClues}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setCluesModalOpen(false)}
        onNotify={showToast}
      />
      <CampaignMapModal
        open={mapModalOpen}
        universe={currentCampaignUniverse}
        worldState={worldState}
        pins={rpgMapPins}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setMapModalOpen(false)}
        onNotify={showToast}
      />
      <TurnOrderModal
        open={turnOrderModalOpen}
        universe={currentCampaignUniverse}
        worldState={worldState}
        partyCharacters={campaignPartyCharacters}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setTurnOrderModalOpen(false)}
        onNotify={showToast}
      />
      <CampaignRecapModal
        open={recapModalOpen}
        universe={currentCampaignUniverse}
        worldState={worldState}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setRecapModalOpen(false)}
        onNotify={showToast}
      />
      <CampaignQuestsModal
        open={questsModalOpen}
        universe={currentCampaignUniverse}
        quests={rpgQuests}
        isGlobalAdmin={isGlobalAdmin}
        activePartyId={effectiveCampaignPartyId}
        lobbyCharacters={campaignLobbyCharacters}
        onClose={() => setQuestsModalOpen(false)}
        onNotify={showToast}
        onQuestCompleted={(info) => {
          if (effectiveCampaignPartyId) {
            void addPartyTimelineEntry(effectiveCampaignPartyId, {
              category: 'quest',
              title: `Missão concluída: ${info.questTitle}`,
              detail: `${info.rewardedCount} personagem(ns) receberam +$${info.rewardMoney} e +${info.rewardFame} Fama.`,
              actorName: resolvedDisplayName || 'Mestre',
              accentColor: '#4ade80',
            });
          }
        }}
      />
      <EventDeckModal
        open={eventDeckModalOpen}
        universe={currentCampaignUniverse}
        customCards={rpgEventCards}
        partyId={effectiveCampaignPartyId}
        party={liveAudioParty ?? null}
        isGlobalAdmin={isGlobalAdmin}
        onClose={() => setEventDeckModalOpen(false)}
        onNotify={showToast}
        onCardDrawn={(card) => {
          if (effectiveCampaignPartyId) {
            void addPartyTimelineEntry(effectiveCampaignPartyId, {
              category: 'event',
              title: `Carta de Evento: ${card.title}`,
              detail: card.description,
              actorName: resolvedDisplayName || 'Mestre',
              accentColor: card.color,
            });
          }
        }}
      />
      <PartyTimelineModal
        open={timelineModalOpen}
        partyId={effectiveCampaignPartyId}
        partyName={activeCampaignPartyName}
        entries={partyTimeline}
        isGlobalAdmin={isGlobalAdmin}
        accentColor={campaignAccentColor}
        onClose={() => setTimelineModalOpen(false)}
        onNotify={showToast}
      />
      <PartyVaultTradeModal
        open={vaultTradeModalOpen}
        partyId={effectiveCampaignPartyId}
        partyName={activeCampaignPartyName}
        currentUid={user?.uid ?? null}
        currentDisplayName={resolvedDisplayName || 'Jogador'}
        isGlobalAdmin={isGlobalAdmin}
        lobbyCharacters={campaignLobbyCharacters}
        localInventoryItems={character.inventory.items}
        vaultConfig={vaultConfig}
        vaultItems={vaultItems}
        tradeOffers={tradeOffers}
        accentColor={campaignAccentColor}
        onClose={() => setVaultTradeModalOpen(false)}
        onNotify={showToast}
        onReceiveLocalItem={handleReceiveVaultOrTradeItem}
        onRemoveLocalItemQty={handleRemoveVaultItemQty}
        onEconomyActivity={({ kind, title, detail }) => {
          if (effectiveCampaignPartyId) {
            void addPartyTimelineEntry(effectiveCampaignPartyId, {
              category: 'trade',
              title,
              detail,
              actorName: resolvedDisplayName || 'Jogador',
              accentColor: '#38bdf8',
            });
          }
          void unlockStandardAchievement(
            kind === 'vault' ? 'rpg_vault_contributor' : 'rpg_trade_generous',
          );
        }}
      />
      <LiveEventCardOverlay
        card={activeLiveEventCard}
        onDismiss={() => setActiveLiveEventCard(null)}
      />
    </>
  );

  const playerProfileModalEl = (
    <PlayerProfileModal
      open={Boolean(inspectedPlayer)}
      targetUid={inspectedPlayer?.uid ?? null}
      fallbackName={inspectedPlayer?.name ?? 'Jogador'}
      currentUserId={user?.uid ?? null}
      isGlobalAdmin={isGlobalAdmin}
      friendRequests={friendRequests}
      onSendFriendRequestByUid={handleSendFriendRequestByUid}
      onAcceptFriendRequest={handleAcceptFriend}
      onRemoveFriendRequest={handleRemoveFriend}
      onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
      onOpenMyProfile={() => setAccountModalOpen(true)}
      onSignIn={() => setAccountModalOpen(true)}
      onNotify={showToast}
      onClose={() => setInspectedPlayer(null)}
    />
  );

  // Party Auth & Actions (opens quick Nickname/Password or Google modal)
  const handleSignIn = async () => {
    setAccountModalOpen(true);
  };

  const handleSignOut = async () => {
    if (user) {
      await upsertMyPresence(
        resolvedDisplayName || 'Jogador',
        false,
        'Offline',
      ).catch(() => {});
    }
    await signOutUser();
    setViewers([]);
    setPreviewLobby(false);
    setPreviewViewer(false);
    setAppScreen('prelobby');
    setViewerScreen('prelobby');
    showToast('Sessão encerrada.');
  };

  // Admin-Only Economy Controls (Dinheiro & Fama)
  const handleChangeActiveEconomy = (nextMoney: number, nextFame: number) => {
    if (!isGlobalAdmin || isReadOnly) return;
    const safeMoney = clamp(Math.round(nextMoney), -999999, 999999);
    const safeFame = clamp(Math.round(nextFame), -999999, 999999);
    setCharacter((prev) => ({
      ...prev,
      money: safeMoney,
      fame: safeFame,
    }));
    if (user && confirmedOwnedPartyId) {
      void updateLobbyCharacterEconomy(
        confirmedOwnedPartyId,
        activeRosterEntry.id,
        safeMoney,
        safeFame,
      ).catch(() => {});
    }
  };

  const handleAdjustLobbyCharacterEconomy = async (
    charId: string,
    nextMoney: number,
    nextFame: number,
  ) => {
    if (!isGlobalAdmin) {
      showToast('Apenas a conta administradora pode editar Dinheiro e Fama.');
      return;
    }
    const safeMoney = clamp(Math.round(nextMoney), -999999, 999999);
    const safeFame = clamp(Math.round(nextFame), -999999, 999999);
    if (!isLiveViewerMode) {
      setRoster((prev) =>
        prev.map((entry) =>
          entry.id === charId
            ? {
                ...entry,
                character: {
                  ...entry.character,
                  money: safeMoney,
                  fame: safeFame,
                },
              }
            : entry,
        ),
      );
      if (user && confirmedOwnedPartyId) {
        await updateLobbyCharacterEconomy(
          confirmedOwnedPartyId,
          charId,
          safeMoney,
          safeFame,
        );
      }
      showToast('Dinheiro e Fama atualizados!');
      return;
    }
    if (effectiveWatchPartyId) {
      await updateLobbyCharacterEconomy(
        effectiveWatchPartyId,
        charId,
        safeMoney,
        safeFame,
      );
      showToast('Dinheiro e Fama atualizados!');
    }
  };

  const handleOpenSkillShopModal = (initialTab: CatalogMainTab = 'shop') => {
    setSkillShopInitialTab(initialTab);
    setSkillShopModalOpen(true);
  };

  const handlePurchaseLobbySkill = async (charId: string, skillId: string) => {
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId;
    if (!targetPartyId) {
      showToast('Entre em uma mesa ao vivo para comprar habilidades.');
      return;
    }
    try {
      await purchaseLobbySkill(targetPartyId, charId, skillId);
      soundEngine.playCue('heal');
      const def = ALL_PURCHASABLE_SKILLS_BY_ID[skillId];
      showToast(
        def
          ? `Habilidade "${def.name}" adquirida!`
          : 'Habilidade adquirida com sucesso!',
      );
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível comprar esta habilidade.',
      );
    }
  };

  const handleRefundLobbySkill = async (purchaseId: string) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode remover habilidades.');
      return;
    }
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId;
    if (!targetPartyId) return;
    try {
      await refundLobbySkill(targetPartyId, purchaseId);
      showToast('Habilidade removida e saldo reembolsado.');
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível remover a habilidade.',
      );
    }
  };

  const handleAssignLobbyCharacterGang = async (
    charId: string,
    gangId: RpgGangId | '',
  ) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode atribuir ou alterar a gangue de um jogador.');
      return;
    }
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId;
    if (!targetPartyId) {
      showToast('Abra a mesa ao vivo para atribuir gangues aos personagens.');
      return;
    }
    try {
      await updateLobbyCharacterGang(targetPartyId, charId, gangId);
      if (gangId) {
        const gang = RPG_GANGS_BY_ID[gangId];
        showToast(
          gang
            ? `Gangue "${gang.name}" atribuída ao personagem!`
            : 'Gangue atribuída!',
        );
      } else {
        showToast('Personagem removido da gangue.');
      }
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível atualizar a gangue.',
      );
    }
  };

  const handleSaveYjClimate = async (
    nextSeasonName: string,
    nextRequiredTemp: number,
  ) => {
    await saveRpgWorldStatePartial('yellowjackets', {
      seasonName: nextSeasonName,
      requiredTemperature: nextRequiredTemp,
    });
    showToast(`Clima atualizado: ${nextSeasonName} (${nextRequiredTemp} °C)`);
  };

  const handleAssignLobbyCharacterYjClass = async (
    charId: string,
    nextClassId: YjClassId | '',
  ) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode atribuir classes em Yellowjackets.');
      return;
    }
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId ||
        activePartyId ||
        (publishedUniversePartyId && activeUniverse === 'yellowjackets'
          ? publishedUniversePartyId
          : null);
    if (!targetPartyId) {
      showToast('Abra a mesa ao vivo de Yellowjackets para atribuir classes.');
      return;
    }
    const allSourceChars = isLiveViewerMode ? watchedCharacters : campaignLobbyCharacters;
    const liveChar = allSourceChars.find((c) => c.id === charId);
    const localEntry = roster.find((r) => r.id === charId);
    const prevClassId = sanitizeYjClassId(
      liveChar?.yjClassId ?? localEntry?.character.yjClassId ?? '',
    );
    const extraCatalogSkills = yjCatalogEntries
      .filter((e) => e.kind === 'skill')
      .map((e) => ({ id: e.id, name: e.name, attributeCode: e.attributeCode }));
    const currentAttrs =
      (liveChar?.attributes && liveChar.attributes.length > 0
        ? liveChar.attributes
        : localEntry?.character.attributes) ?? createYellowjacketsBaseAttributes();
    const currentSkills =
      (liveChar?.skills && liveChar.skills.length > 0
        ? liveChar.skills
        : localEntry?.character.skills) ?? createYellowjacketsBaseSkills(extraCatalogSkills);

    const { attributes: nextAttrs, skills: nextSkills } = applyYjClassBonusDelta(
      currentAttrs.length > 0 ? currentAttrs : createYellowjacketsBaseAttributes(),
      currentSkills.length > 0
        ? currentSkills
        : createYellowjacketsBaseSkills(extraCatalogSkills),
      prevClassId,
      nextClassId,
    );

    const nextClassMeta = getYjClassMeta(nextClassId);
    const existingInNextClass = nextClassId
      ? allSourceChars.filter((c) => c.id !== charId && c.yjClassId === nextClassId).length
      : 0;
    const exceedsSlotCap = Boolean(
      nextClassMeta && existingInNextClass + 1 > nextClassMeta.maxPlayers,
    );

    setRoster((prev) =>
      prev.map((entry) =>
        entry.id === charId
          ? {
              ...entry,
              character: {
                ...entry.character,
                attributes: nextAttrs,
                skills: nextSkills,
                yjClassId: nextClassId,
              },
            }
          : entry,
      ),
    );

    try {
      await assignLobbyCharacterYjClass(
        targetPartyId,
        charId,
        nextClassId,
        nextAttrs,
        nextSkills,
      );
      if (nextClassMeta) {
        if (exceedsSlotCap) {
          showToast(
            `Aviso: ${nextClassMeta.name} ficou com ${existingInNextClass + 1}/${nextClassMeta.maxPlayers} vagas (limite excedido).`,
          );
        } else {
          showToast(
            `Classe ${nextClassMeta.name} atribuída com bônus iniciais aplicados!`,
          );
        }
      } else {
        showToast('Classe removida e bônus iniciais revertidos.');
      }
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível atribuir a classe.',
      );
    }
  };

  const handleUpdateCharacterYjSavagery = async (
    charId: string,
    nextSavagery: number,
    nextRole?: YjHierarchyRole | '',
  ) => {
    const safeSavagery = sanitizeSavagery(nextSavagery);
    const safeRole = nextRole !== undefined ? sanitizeYjHierarchyRole(nextRole) : undefined;
    setRoster((prev) =>
      prev.map((entry) =>
        entry.id === charId
          ? {
              ...entry,
              character: {
                ...entry.character,
                savagery: safeSavagery,
                ...(safeRole !== undefined ? { yjHierarchyRole: safeRole } : {}),
              },
            }
          : entry,
      ),
    );
    const targetPartyId =
      confirmedOwnedPartyId ||
      activePartyId ||
      (isGlobalAdmin && publishedUniversePartyId ? publishedUniversePartyId : null);
    if (!targetPartyId) return;
    try {
      await updateLobbyCharacterSavagery(targetPartyId, charId, safeSavagery, safeRole);
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível atualizar a Selvageria.',
      );
    }
  };

  const handlePurchaseYjHiveSkill = async (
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
  ) => {
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId ||
        activePartyId ||
        (homeConfig.yellowjacketsActivePartyId || null);
    if (!targetPartyId) {
      throw new Error('Entre na mesa ao vivo para comprar habilidades da Colmeia.');
    }
    const created = await purchaseYjHiveSkill(targetPartyId, charId, skillInput);
    showToast(`Habilidade "${created.skillName}" desbloqueada na Colmeia!`);
  };

  const handleResetYjHivePick = async (charId: string, level: number) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode resetar habilidades da Colmeia.');
      return;
    }
    const targetPartyId = isLiveViewerMode
      ? effectiveWatchPartyId
      : confirmedOwnedPartyId ||
        activePartyId ||
        (homeConfig.yellowjacketsActivePartyId || null);
    if (!targetPartyId) {
      showToast('Abra a mesa ao vivo para resetar habilidades da Colmeia.');
      return;
    }
    try {
      await resetYjCharacterHivePick(targetPartyId, charId, level);
      showToast(`Escolha do Nível ${level} resetada (custo devolvido).`);
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível resetar a habilidade.',
      );
    }
  };

  // Admin-Only Skill Check Handlers
  const handleUpdateSkillCheckConfig = async (
    patch: Partial<{
      enabled: boolean;
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => {
    if (!isGlobalAdmin) {
      showToast('Apenas a conta administradora pode configurar a Skill Check.');
      return;
    }
    if (!effectivePartyId) {
      setSkillCheckConfig((prev) => ({
        ...prev,
        ...patch,
        targetUid:
          patch.targetUids !== undefined
            ? patch.targetUids.length === 1
              ? patch.targetUids[0]
              : ''
            : patch.targetUid ?? prev.targetUid,
      }));
      return;
    }
    try {
      await updateSkillCheckSettings(effectivePartyId, skillCheckConfig, patch);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a configuração da Skill Check.',
      );
    }
  };

  const handleTestSkillCheck = (
    mode: SkillCheckModeSetting,
    prompt: string,
    speed?: SkillCheckSpeed,
  ) => {
    const usedSpeed = speed ?? skillCheckConfig.speed ?? 'normal';
    if (isCompetitionDuelMode(mode)) {
      localSkillCheckKeyRef.current += 1;
      const durationMs =
        mode === 'tug'
          ? SKILL_CHECK_SPEED_META[usedSpeed].tugDurationMs
          : SKILL_CHECK_SPEED_META[usedSpeed].competitionDurationMs;
      setActiveTugDuel({
        partyId: effectivePartyId || 'local',
        seq: localSkillCheckKeyRef.current,
        duelKind: mode,
        speed: usedSpeed,
        prompt: prompt.trim() || `${DUEL_KIND_LABELS[mode]}!`,
        playerAUid: user?.uid || 'gm_test',
        playerAName: resolvedDisplayName || 'Você',
        playerBUid: 'bot_rival',
        playerBName: 'Bot Rival',
        tapsA: 0,
        tapsB: 0,
        durationMs,
        endsAtMs: Date.now() + TUG_PREP_COUNTDOWN_MS + durationMs,
        active: true,
        isLocalTest: true,
      });
      return;
    }
    const formats: SkillCheckFormat[] = ['needle', 'tap', 'shrink', 'mash', 'pressure'];
    const resolvedMode: SkillCheckFormat =
      mode === 'random'
        ? formats[Math.floor(Math.random() * formats.length)]
        : mode;
    localSkillCheckKeyRef.current += 1;
    setActiveSkillCheck({
      key: localSkillCheckKeyRef.current,
      seq: 0,
      mode: resolvedMode,
      speed: usedSpeed,
      prompt: prompt.trim() || 'Teste de Reflexo!',
      isLocalTest: true,
    });
  };

  const handleTriggerSkillCheck = async (
    overrides?: Partial<{
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => {
    if (!isGlobalAdmin) {
      showToast('Apenas a conta administradora pode ativar a Skill Check.');
      return;
    }
    const usedSpeed = overrides?.speed ?? skillCheckConfig.speed ?? 'normal';
    if (!effectivePartyId) {
      handleTestSkillCheck(
        overrides?.mode ?? skillCheckConfig.mode,
        overrides?.prompt ?? skillCheckConfig.prompt,
        usedSpeed,
      );
      showToast(
        'Teste local iniciado! Crie ou entre em um grupo ao vivo para enviar aos jogadores.',
      );
      return;
    }
    try {
      await triggerLiveSkillCheck(effectivePartyId, skillCheckConfig, overrides);
      showToast(`Skill Check (${SKILL_CHECK_SPEED_META[usedSpeed].shortLabel}) enviada!`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar a Skill Check agora.',
      );
    }
  };

  const handleTriggerTugDuel = async (duel: {
    duelKind?: DuelKind;
    playerAUid: string;
    playerAName: string;
    playerBUid: string;
    playerBName: string;
    speed: SkillCheckSpeed;
    prompt: string;
  }) => {
    const duelKind: DuelKind = duel.duelKind ?? 'tug';
    const duelLabel = DUEL_KIND_LABELS[duelKind];
    if (!isGlobalAdmin) {
      showToast(`Apenas a conta administradora pode iniciar ${duelLabel}.`);
      return;
    }
    if (!effectivePartyId) {
      handleTestSkillCheck(duelKind, duel.prompt, duel.speed);
      showToast(`Teste local de ${duelLabel} iniciado!`);
      return;
    }
    try {
      await triggerLiveTugDuel(effectivePartyId, {
        ...duel,
        duelKind,
        prevSeq: Math.max(liveTugDuel?.seq ?? 0, skillCheckConfig.seq),
      });
      showToast(`${duelLabel} (${SKILL_CHECK_SPEED_META[duel.speed].shortLabel}) iniciado!`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : `Não foi possível iniciar ${duelLabel} agora.`,
      );
    }
  };

  const handleSendTugTaps = async (side: 'A' | 'B', delta: number) => {
    if (!effectivePartyId || !activeTugDuel || activeTugDuel.isLocalTest) return;
    await incrementTugDuelTaps(effectivePartyId, side, delta);
  };

  const handleResolveTugDuelParticipant = (res: {
    seq: number;
    duelKind: DuelKind;
    speed: SkillCheckSpeed;
    passed: boolean;
    isTie?: boolean;
    reactionMs: number;
    isLocalTest?: boolean;
  }) => {
    const label = DUEL_KIND_LABELS[res.duelKind] || 'Duelo';
    if (!res.isLocalTest && !res.isTie && effectivePartyId && res.seq > 0 && user) {
      void submitSkillCheckResult(effectivePartyId, {
        seq: res.seq,
        mode: res.duelKind,
        speed: res.speed,
        passed: res.passed,
        reactionMs: res.reactionMs,
        playerName: resolvedDisplayName || character.name || 'Jogador',
      }).catch((err) => {
        showToast(
          err instanceof Error && err.message
            ? err.message
            : 'Não foi possível registrar o resultado do duelo.',
        );
      });
    }
    showToast(
      res.isTie
        ? `Empate em ${label}!`
        : res.passed
          ? `Você venceu em ${label}!`
          : `Você perdeu em ${label}!`,
    );
  };

  const handleResolveSkillCheck = (res: SkillCheckResolution) => {
    if (!res.isLocalTest && effectivePartyId && res.seq > 0) {
      if (!user) {
        showToast('Entre na sua conta para registrar seu resultado na mesa!');
      } else {
        void submitSkillCheckResult(effectivePartyId, {
          seq: res.seq,
          mode: res.mode,
          speed: res.speed,
          passed: res.passed,
          reactionMs: res.reactionMs,
          playerName: resolvedDisplayName || character.name || 'Jogador',
        }).catch((err) => {
          showToast(
            err instanceof Error && err.message
              ? err.message
              : 'Não foi possível enviar o resultado da Skill Check para a mesa.',
          );
        });
      }
    }
    showToast(
      res.passed
        ? 'Você acertou a Skill Check!'
        : 'Você errou a Skill Check!',
    );
  };

  // GM-only history deletion handlers
  const handleDeleteSkillCheckResult = async (resultId: string) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode apagar resultados.');
      return;
    }
    if (!effectivePartyId) return;
    try {
      await deleteSkillCheckResult(effectivePartyId, resultId);
      showToast('Resultado de Skill Check apagado.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível apagar o resultado.');
    }
  };

  const handleClearSkillCheckResults = async () => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode limpar o histórico.');
      return;
    }
    if (!effectivePartyId) return;
    try {
      await clearSkillCheckResults(effectivePartyId);
      showToast('Histórico de Skill Checks limpo!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível limpar os resultados.');
    }
  };

  const handleDeleteDiceRollResult = async (resultId: string) => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode apagar rolagens.');
      return;
    }
    if (!effectivePartyId) return;
    try {
      await deleteDiceRollResult(effectivePartyId, resultId);
      showToast('Rolagem de dado apagada.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível apagar a rolagem.');
    }
  };

  const handleClearDiceRollResults = async () => {
    if (!isGlobalAdmin) {
      showToast('Apenas o Mestre pode limpar o histórico.');
      return;
    }
    if (!effectivePartyId) return;
    try {
      await clearDiceRollResults(effectivePartyId);
      showToast('Histórico de dados limpo!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não foi possível limpar o histórico.');
    }
  };

  const handleSwitchUniverse = (nextUniverse: RpgUniverse) => {
    if (nextUniverse === 'scream' && !isGlobalAdmin) {
      showToast('O RPG de Scream está temporariamente trancado pelo Mestre.');
      return;
    }
    if (
      nextUniverse === 'yellowjackets' &&
      !isGlobalAdmin &&
      !homeConfig.yellowjacketsUnlocked
    ) {
      showToast('O RPG de Yellowjackets está trancado pelo Mestre. Aguarde ele abrir!');
      return;
    }
    if (nextUniverse !== activeUniverse) {
      // Flush current universe state to storage before switching
      saveRoster(roster, activeUniverse);
      const curKeys = getUniverseStorageKeys(activeUniverse);
      try {
        window.localStorage.setItem(curKeys.nameKey, groupName);
        window.localStorage.setItem(curKeys.charIdKey, activeCharId);
        if (activePartyId) {
          window.localStorage.setItem(curKeys.partyKey, activePartyId);
        } else {
          window.localStorage.removeItem(curKeys.partyKey);
        }
      } catch {
        // ignore storage errors
      }

      const nextKeys = getUniverseStorageKeys(nextUniverse);
      const nextRoster = loadInitialRoster(nextUniverse);
      let nextCharId = nextRoster[0].id;
      let nextName = '';
      let nextPartyId: string | null = null;
      try {
        const storedCharId = window.localStorage.getItem(nextKeys.charIdKey);
        if (storedCharId && nextRoster.some((r) => r.id === storedCharId)) {
          nextCharId = storedCharId;
        }
        nextName = window.localStorage.getItem(nextKeys.nameKey) ?? '';
        nextPartyId = window.localStorage.getItem(nextKeys.partyKey);
      } catch {
        // ignore storage errors
      }

      liveOwnerReady.current = false;
      lastPublishedHomeRef.current = '';
      setOwnerLiveParty(null);
      setViewers([]);
      setRemotePartyCharIds([]);
      setOwnerRemoteChars([]);
      setSyncStatus('idle');
      setRoster(nextRoster);
      setActiveCharId(nextCharId);
      setGroupName(nextName);
      setActivePartyId(nextPartyId);
      setActiveUniverse(nextUniverse);
    }
    if (watchPartyId) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setWatchPartyId(null);
    }
    setViewerJoined(false);
    setViewerInspectChar(null);
    setPreviewLobby(false);
    setPreviewViewer(false);
    setSkillShopModalOpen(false);
    setNpcModalOpen(false);
    setYjHomeModalOpen(false);
    setAppScreen('home');
    setViewerScreen('home');
  };

  const handleCreateLiveParty = async (partyName: string) => {
    if (!isGlobalAdmin) {
      throw new Error('Apenas a conta do Mestre pode criar uma mesa ao vivo.');
    }
    const cleanName =
      partyName.trim() || getDefaultUniversePartyName(activeUniverse);
    const newId = await createLiveParty(cleanName, character, activeUniverse);
    setGroupName(cleanName);
    setActivePartyId(newId);
    setSyncStatus('synced');
    liveOwnerReady.current = true;
    // Push all existing lobby characters right away
    roster.forEach((entry, idx) => {
      void upsertRemoteLobbyCharacter(newId, entry, idx).catch(() => {});
    });
    lastPublishedHomeRef.current = `${activeUniverse}|${newId}|${cleanName}|true`;
    void publishHomeActiveParty({
      partyId: newId,
      partyName: cleanName,
      lobbyOpen: true,
      universe: activeUniverse,
      currentConfig: homeConfig,
      updatedByName: user?.displayName || 'Mestre',
    }).catch(() => {});
    showToast('Mesa ao vivo criada! Agora os jogadores podem entrar e você pode convidá-los.');
  };

  const handleCreateQuickParty = async () => {
    if (!isGlobalAdmin || !user) {
      setAccountModalOpen(true);
      showToast('Entre com a conta do Mestre para abrir a mesa ao vivo.');
      return;
    }
    try {
      await handleCreateLiveParty(
        groupName.trim() ||
          character.name.trim() ||
          getDefaultUniversePartyName(activeUniverse),
      );
    } catch (err) {
      showToast(
        toReadableServiceError(err, 'Não foi possível abrir a mesa ao vivo.').message,
      );
    }
  };

  const handleInvitePlayers = async () => {
    if (!isGlobalAdmin || !user) {
      setAccountModalOpen(true);
      showToast('Entre com sua conta de Mestre para convidar jogadores.');
      return;
    }
    let targetPartyId =
      confirmedOwnedPartyId ||
      activePartyId ||
      (isWatchingOwnParty ? effectiveWatchPartyId : null);
    if (!targetPartyId) {
      try {
        const cleanName =
          groupName.trim() ||
          character.name.trim() ||
          getDefaultUniversePartyName(activeUniverse);
        targetPartyId = await createLiveParty(cleanName, character, activeUniverse);
        setGroupName(cleanName);
        setActivePartyId(targetPartyId);
        setSyncStatus('synced');
        liveOwnerReady.current = true;
        roster.forEach((entry, idx) => {
          void upsertRemoteLobbyCharacter(targetPartyId!, entry, idx).catch(() => {});
        });
        lastPublishedHomeRef.current = `${activeUniverse}|${targetPartyId}|${cleanName}|true`;
        void publishHomeActiveParty({
          partyId: targetPartyId,
          partyName: cleanName,
          lobbyOpen: true,
          universe: activeUniverse,
          currentConfig: homeConfig,
          updatedByName: user.displayName || 'Mestre',
        }).catch(() => {});
      } catch (err) {
        showToast(
          toReadableServiceError(err, 'Não foi possível abrir a mesa para convidar.').message,
        );
        return;
      }
    }
    const inviteUrl = buildLivePartyInviteLink(targetPartyId);
    const tableLabel =
      groupName.trim() || ownerLiveParty?.partyName || 'Mesa de RPG';
    let shared = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Convite · ${tableLabel}`,
          text: `Entre na minha mesa "${tableLabel}" (código: ${targetPartyId})`,
          url: inviteUrl,
        });
        shared = true;
      } catch {
        // Ignore user cancel or share failure and fall back to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(inviteUrl);
      showToast(
        shared
          ? `Convite enviado! Código ${targetPartyId} copiado.`
          : `Link de convite copiado! Código: ${targetPartyId}`,
      );
    } catch {
      if (!shared) {
        setPartyModalOpen(true);
        showToast(`Código da mesa: ${targetPartyId}`);
      }
    }
  };

  const handleDisconnectParty = () => {
    setActivePartyId(null);
    setViewers([]);
    setOwnerLiveParty(null);
    setSyncStatus('idle');
    showToast('Desconectado do grupo ao vivo.');
  };

  const handleDeleteLiveParty = async () => {
    if (!activePartyId) return;
    await deleteLiveParty(activePartyId);
    lastPublishedHomeRef.current = `${activeUniverse}|||true`;
    void publishHomeActiveParty({
      partyId: '',
      partyName: '',
      lobbyOpen: true,
      universe: activeUniverse,
      currentConfig: homeConfig,
      updatedByName: user?.displayName || 'Mestre',
    }).catch(() => {});
    setActivePartyId(null);
    setViewers([]);
    setOwnerLiveParty(null);
    setSyncStatus('idle');
    showToast('Grupo encerrado e removido.');
  };

  const handleSelectCidadeRoom = (nextRoomId: string | null) => {
    setCidadeRoomId(nextRoomId);
    if (nextRoomId) {
      window.history.replaceState(null, '', `#cidade=${encodeURIComponent(nextRoomId)}`);
    } else if (window.location.hash.startsWith('#cidade=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleOpenCidadeDorme = (explicitRoomId?: string | null) => {
    const resolvedRoom = explicitRoomId !== undefined ? explicitRoomId : null;
    handleSelectCidadeRoom(resolvedRoom || null);
    setPreviewLobby(false);
    setPreviewViewer(false);
    setAppScreen('cidade');
    if (isLiveViewerMode) {
      setViewerScreen('cidade');
    }
  };

  const handleJoinByCode = (code: string) => {
    const cleaned = code.trim();
    if (cleaned.startsWith('#cidade=')) {
      const extracted = decodeURIComponent(cleaned.slice('#cidade='.length)).trim();
      if (extracted.length >= 4) {
        handleOpenCidadeDorme(extracted);
        return;
      }
    }
    window.location.hash = `#party=${encodeURIComponent(cleaned)}`;
    setWatchPartyId(cleaned);
    setSharedSnapshot(null);
    setViewerJoined(false);
    setViewerInspectChar(null);
    setViewerScreen('home');
    setAppScreen('home');
  };

  const handleViewerConfirmPresence = async () => {
    if (!effectiveWatchPartyId) return;
    if (watchedParty?.lobbyOpen === false) {
      showToast('Esta sessão foi encerrada pelo Mestre. Aguarde ele reabrir!');
      return;
    }
    try {
      if (!auth.currentUser) {
        setAccountModalOpen(true);
        showToast('Entre ou crie uma conta para confirmar presença na mesa.');
        return;
      }
      const seat = await registerAsViewer(effectiveWatchPartyId);
      setViewerJoined(true);
      showToast(`Você entrou na mesa (Vaga #${seat}/12).`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Não foi possível entrar na mesa agora.',
      );
    }
  };

  const handleRemoveViewer = async (viewerUid: string, seatNumber?: number) => {
    if (!isGlobalAdmin || !user) {
      showToast('Apenas o Mestre pode remover jogadores da mesa.');
      return;
    }
    try {
      const targetPartyId = await resolveAdminPartyId(false);
      if (!targetPartyId) {
        showToast('Nenhuma mesa ativa encontrada para remover o jogador.');
        return;
      }
      await removePartyViewer(targetPartyId, viewerUid, seatNumber);
      setRoster((prev) =>
        prev.map((entry) =>
          entry.assignedPlayerId === viewerUid
            ? { ...entry, assignedPlayerId: '', assignedPlayerName: '' }
            : entry,
        ),
      );
      showToast('Jogador removido da mesa.');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      showToast(
        rawMsg && !rawMsg.startsWith('{')
          ? rawMsg
          : 'Erro ao remover jogador da mesa.',
      );
    }
  };

  // Lobby Roster & Dice Turn Handlers
  const handleAddCharacter = () => {
    if (roster.length >= MAX_LOBBY_CHARACTERS) {
      showToast(`Limite máximo de ${MAX_LOBBY_CHARACTERS} personagens atingido.`);
      return;
    }
    const newId = createLocalId('char');
    const extraCatalogSkills =
      activeUniverse === 'yellowjackets'
        ? yjCatalogEntries
            .filter((e) => e.kind === 'skill')
            .map((e) => ({ id: e.id, name: e.name, attributeCode: e.attributeCode }))
        : [];
    const newEntry: LobbyRosterEntry = {
      id: newId,
      character: {
        ...DEFAULT_CHARACTER,
        name: `Personagem ${roster.length + 1}`,
        level: 1,
        money: 0,
        fame: 0,
        theme: character.theme,
        inventory: { items: [], maxWeight: 30 },
        attributes:
          activeUniverse === 'yellowjackets'
            ? createYellowjacketsBaseAttributes()
            : [],
        skills:
          activeUniverse === 'yellowjackets'
            ? createYellowjacketsBaseSkills(extraCatalogSkills)
            : [],
        yjClassId: '',
        yjSkillPicks: [],
        savagery: 0,
        yjHierarchyRole: activeUniverse === 'yellowjackets' ? 'sobrevivente' : '',
        spells: [],
        notes: '',
      },
      assignedPlayerId: '',
      assignedPlayerName: '',
      lastEventKind: '',
      lastEventDelta: 0,
      lastEventSeq: 0,
    };
    const nextRoster = [...roster, newEntry];
    setRoster(nextRoster);
    setActiveCharId(newId);
    const targetPartyId =
      confirmedOwnedPartyId ||
      activePartyId ||
      (isGlobalAdmin && publishedUniversePartyId ? publishedUniversePartyId : null);
    if (user && targetPartyId) {
      void upsertRemoteLobbyCharacter(
        targetPartyId,
        newEntry,
        nextRoster.length - 1,
      ).catch(() => {});
    }
    showToast(`${newEntry.character.name} adicionado ao lobby.`);
  };

  const handleRemoveCharacter = (id: string) => {
    if (roster.length <= 1) return;
    const next = roster.filter((r) => r.id !== id);
    setRoster(next);
    if (activeCharId === id) {
      setActiveCharId(next[0].id);
    }
    const targetPartyId =
      confirmedOwnedPartyId ||
      activePartyId ||
      (isGlobalAdmin && publishedUniversePartyId ? publishedUniversePartyId : null);
    if (user && targetPartyId) {
      void deleteRemoteLobbyCharacter(targetPartyId, id).catch(() => {});
    }
    showToast('Personagem removido do lobby.');
  };

  const handleAssignPlayer = (
    charId: string,
    viewerId: string,
    viewerName: string,
  ) => {
    const updatedIndex = roster.findIndex((e) => e.id === charId);
    if (updatedIndex < 0) return;
    const updatedEntry: LobbyRosterEntry = {
      ...roster[updatedIndex],
      assignedPlayerId: viewerId,
      assignedPlayerName: viewerName,
    };
    setRoster((prev) =>
      prev.map((e) =>
        e.id === charId
          ? {
              ...e,
              assignedPlayerId: viewerId,
              assignedPlayerName: viewerName,
            }
          : e,
      ),
    );
    const targetPartyId =
      confirmedOwnedPartyId ||
      activePartyId ||
      (isGlobalAdmin && publishedUniversePartyId ? publishedUniversePartyId : null);
    if (user && targetPartyId) {
      void upsertRemoteLobbyCharacter(
        targetPartyId,
        updatedEntry,
        updatedIndex,
      ).catch(() => {});
    }
    if (viewerName) {
      showToast(`Personagem atribuído a ${viewerName}.`);
    }
  };

  const handleGrantDiceTurn = async (viewer: LiveViewer) => {
    const targetPartyId = await resolveAdminPartyId(false);
    if (!targetPartyId) {
      showToast('Abra uma mesa ao vivo para liberar o dado.');
      return;
    }
    try {
      await grantDiceTurn(targetPartyId, viewer.viewerId, viewer.displayName);
      showToast(`Dado liberado para ${viewer.displayName}!`);
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível liberar o dado agora.',
      );
    }
  };

  const handleEndDiceTurn = async (partyIdOverride?: string) => {
    const pid = partyIdOverride ?? (await resolveAdminPartyId(false));
    if (!pid) return;
    try {
      await endDiceTurn(pid);
      showToast('Turno encerrado.');
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível encerrar o turno.',
      );
    }
  };

  const handleOwnerRollComplete = async (result: DiceRollResult) => {
    if (!user || !isGlobalAdmin) return;
    const targetPartyId = await resolveAdminPartyId(previewLobby).catch(() => null);
    if (!targetPartyId) return;
    const flag = result.isCritSuccess
      ? 'crit'
      : result.isCritFailure
        ? 'fail'
        : '';
    const breakdown = formatRollBreakdown(result);
    try {
      await broadcastOwnerDiceRoll(
        targetPartyId,
        {
          expression: result.expression,
          total: result.total,
          breakdown,
          flag,
        },
        user.displayName || 'Mestre',
        ownerLiveParty?.diceLastSeq ?? watchedParty?.diceLastSeq ?? 0,
      );
      if (result.isCritSuccess && result.terms.some((t) => t.sides === 20)) {
        void unlockStandardAchievement('rpg_nat20');
      }
      if (flag) {
        void addPartyTimelineEntry(targetPartyId, {
          category: 'dice',
          title:
            flag === 'crit'
              ? `Crítico na mesa! (${result.total})`
              : `Falha Crítica! (${result.total})`,
          detail: `${result.expression} — ${breakdown}`,
          actorName: user.displayName || 'Mestre',
          accentColor: flag === 'crit' ? '#fbbf24' : '#f87171',
        });
      }
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      showToast(
        rawMsg && !rawMsg.startsWith('{')
          ? rawMsg
          : 'Não foi possível enviar sua rolagem para a mesa.',
      );
    }
  };

  const handleViewerRollComplete = async (result: DiceRollResult) => {
    if (!user || !effectiveWatchPartyId || !watchedParty) {
      throw new Error('Entre na sua conta e conecte-se à mesa para jogar o dado.');
    }
    const flag = result.isCritSuccess
      ? 'crit'
      : result.isCritFailure
        ? 'fail'
        : '';
    const breakdown = formatRollBreakdown(result);
    const rollerName = resolvedDisplayName || user.displayName || 'Jogador';
    try {
      await submitTurnDiceRoll(
        effectiveWatchPartyId,
        {
          expression: result.expression,
          total: result.total,
          breakdown,
          flag,
        },
        rollerName,
        watchedParty.diceLastSeq ?? 0,
      );
      if (result.isCritSuccess && result.terms.some((t) => t.sides === 20)) {
        void unlockStandardAchievement('rpg_nat20');
      }
      if (flag) {
        void addPartyTimelineEntry(effectiveWatchPartyId, {
          category: 'dice',
          title:
            flag === 'crit'
              ? `${rollerName} tirou Crítico! (${result.total})`
              : `${rollerName} tirou Falha Crítica (${result.total})`,
          detail: `${result.expression} — ${breakdown}`,
          actorName: rollerName,
          accentColor: flag === 'crit' ? '#fbbf24' : '#f87171',
        });
      }
      showToast('Rolagem enviada para a mesa!');
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível enviar a rolagem para a mesa.';
      showToast(msg);
      throw new Error(msg);
    }
  };

  // Character mutations
  const updateMeterCurrent = (key: MeterKey, next: number) => {
    setCharacter((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        current: clamp(next, 0, prev[key].max),
      },
    }));
  };

  const updateMeterMax = (key: MeterKey, nextMax: number) => {
    const maxLimit = key === 'hunger' || key === 'thirst' ? 999 : 9999;
    const safeMax = clamp(nextMax, 1, maxLimit);
    setCharacter((prev) => ({
      ...prev,
      [key]: {
        max: safeMax,
        current: clamp(prev[key].current, 0, safeMax),
      },
    }));
  };

  const adjustMeter = (key: MeterKey, delta: number) => {
    if (key === 'hp' && delta < 0) {
      const incomingDamage = Math.abs(delta);
      const currentShield = Math.max(0, character.shield ?? 0);
      if (currentShield > 0) {
        const absorbed = Math.min(currentShield, incomingDamage);
        const remainingDamage = incomingDamage - absorbed;
        setCharacter((prev) => ({
          ...prev,
          shield: Math.max(0, (prev.shield ?? 0) - absorbed),
          hp: {
            ...prev.hp,
            current: clamp(prev.hp.current - remainingDamage, 0, prev.hp.max),
          },
        }));
        showToast(
          remainingDamage > 0
            ? `Escudo absorveu ${absorbed} de dano (-${remainingDamage} Vida).`
            : `Escudo absorveu ${absorbed} de dano!`,
        );
        return;
      }
    }
    setCharacter((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        current: clamp(prev[key].current + delta, 0, prev[key].max),
      },
    }));
  };

  const handleChangeShield = (next: number) => {
    setCharacter((prev) => ({
      ...prev,
      shield: clamp(next, 0, 9999),
    }));
  };

  const handleAdjustShield = (delta: number) => {
    setCharacter((prev) => ({
      ...prev,
      shield: clamp((prev.shield ?? 0) + delta, 0, 9999),
    }));
  };

  const activeShowMana = activeCharacter.enabledStats?.mana !== false;
  const activeShowHunger = activeCharacter.enabledStats?.hunger !== false;
  const activeShowThirst = activeCharacter.enabledStats?.thirst !== false;
  const hasSurvivalVisible = activeShowHunger || activeShowThirst;

  const isAlreadyFull =
    character.hp.current >= character.hp.max &&
    (!activeShowMana || character.mana.current >= character.mana.max) &&
    character.stamina.current >= character.stamina.max;

  const handleConfirmLongRest = () => {
    setCharacter((prev) => ({
      ...prev,
      hp: { ...prev.hp, current: prev.hp.max },
      mana:
        prev.enabledStats?.mana !== false
          ? { ...prev.mana, current: prev.mana.max }
          : prev.mana,
      stamina: { ...prev.stamina, current: prev.stamina.max },
    }));
    setRestModalOpen(false);
    showToast(
      character.enabledStats?.mana !== false
        ? 'Vida, Mana e Estamina restauradas.'
        : 'Vida e Estamina restauradas.',
    );
  };

  const handleSaveItem = (
    itemData: Omit<InventoryItem, 'id'>,
    editId?: string,
  ) => {
    const targetId = editId ?? createLocalId('item');
    const fullItem: InventoryItem = { id: targetId, ...itemData };

    if (editId) {
      setCharacter((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          items: prev.inventory.items.map((item) =>
            item.id === editId ? fullItem : item,
          ),
        },
      }));
      showToast(`${itemData.name} atualizado.`);
    } else {
      setCharacter((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          items: [...prev.inventory.items, fullItem],
        },
      }));
      showToast(`${itemData.name} adicionado aos itens.`);
    }

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void upsertRemoteItem(activePartyId, fullItem)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleUpdateItemQuantity = (id: string, nextQuantity: number) => {
    const clampedQty = clamp(nextQuantity, 1, 999);
    let updatedItem: InventoryItem | null = null;
    setCharacter((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        items: prev.inventory.items.map((item) => {
          if (item.id !== id) return item;
          updatedItem = { ...item, quantity: clampedQty };
          return updatedItem;
        }),
      },
    }));

    if (user && activePartyId && updatedItem) {
      const snapshotItem = updatedItem;
      if (itemQtyTimers.current[id]) {
        window.clearTimeout(itemQtyTimers.current[id]);
      }
      setSyncStatus('syncing');
      itemQtyTimers.current[id] = window.setTimeout(() => {
        void upsertRemoteItem(activePartyId, snapshotItem)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }, 750);
    }
  };

  const handleRemoveItem = (id: string) => {
    setCharacter((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        items: prev.inventory.items.filter((item) => item.id !== id),
      },
    }));

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void deleteRemoteItem(activePartyId, id)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleSaveSpell = (
    spellData: Omit<SpellItem, 'id'>,
    editId?: string,
  ) => {
    const targetId = editId ?? createLocalId('spell');
    const fullSpell: SpellItem = { id: targetId, ...spellData };

    if (editId) {
      setCharacter((prev) => ({
        ...prev,
        spells: prev.spells.map((spell) =>
          spell.id === editId ? fullSpell : spell,
        ),
      }));
      showToast(`${spellData.name} atualizada.`);
    } else {
      setCharacter((prev) => ({
        ...prev,
        spells: [...prev.spells, fullSpell],
      }));
      showToast(`${spellData.name} adicionada às magias.`);
    }

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void upsertRemoteSpell(activePartyId, fullSpell)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleCastSpell = (spell: SpellItem) => {
    if (character.enabledStats?.mana !== false) {
      if (character.mana.current < spell.manaCost) {
        showToast(`Mana insuficiente para lançar ${spell.name}.`);
        return;
      }
      setCharacter((prev) => ({
        ...prev,
        mana: {
          ...prev.mana,
          current: clamp(prev.mana.current - spell.manaCost, 0, prev.mana.max),
        },
      }));
      showToast(
        spell.manaCost > 0
          ? `${spell.name} lançada (-${spell.manaCost} Mana).`
          : `${spell.name} lançada.`,
      );
      return;
    }
    showToast(`${spell.name} lançada.`);
  };

  const handleRemoveSpell = (id: string) => {
    setCharacter((prev) => ({
      ...prev,
      spells: prev.spells.filter((spell) => spell.id !== id),
    }));

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void deleteRemoteSpell(activePartyId, id)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleChangeMaxWeight = (next: number) => {
    setCharacter((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        maxWeight: clampWeight(next, 1, 9999),
      },
    }));
  };

  const handleSelectTheme = (id: ThemeId) => {
    setCharacter((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        id,
        customAccent: null,
      },
    }));
  };

  const handleChangeAccent = (customAccent: string | null) => {
    setCharacter((prev) => ({
      ...prev,
      theme: { ...prev.theme, customAccent },
    }));
  };


  const handleChangeAvatar = (avatar: CharacterAvatar) => {
    setCharacter((prev) => ({ ...prev, avatar }));
  };

  const handleChangeCondition = (condition: CharacterCondition) => {
    setCharacter((prev) => ({ ...prev, condition }));
  };

  const handleChangePossessionLevel = (level: number) => {
    setCharacter((prev) => ({
      ...prev,
      possessionLevel: clamp(level, 0, 5),
    }));
  };

  const handleChangeSavagery = (nextSavagery: number) => {
    setCharacter((prev) => ({
      ...prev,
      savagery: sanitizeSavagery(nextSavagery),
    }));
  };

  const handleChangeYjHierarchyRole = (nextRole: YjHierarchyRole) => {
    setCharacter((prev) => ({
      ...prev,
      yjHierarchyRole: sanitizeYjHierarchyRole(nextRole),
    }));
  };

  const handleToggleStat = (key: keyof EnabledStats) => {
    setCharacter((prev) => ({
      ...prev,
      enabledStats: {
        mana: prev.enabledStats?.mana !== false,
        hunger: prev.enabledStats?.hunger !== false,
        thirst: prev.enabledStats?.thirst !== false,
        [key]: !(prev.enabledStats?.[key] !== false),
      },
    }));
  };

  const handleSaveAttribute = (
    data: Omit<CharacterAttribute, 'id'>,
    editId?: string,
  ) => {
    const targetId = editId ?? createLocalId('attr');
    const fullAttr: CharacterAttribute = { id: targetId, ...data };

    setCharacter((prev) => {
      const list = prev.attributes ?? [];
      return {
        ...prev,
        attributes: editId
          ? list.map((a) => (a.id === editId ? fullAttr : a))
          : [...list, fullAttr],
      };
    });
    showToast(
      editId
        ? `${data.name} atualizado.`
        : `${data.name} adicionado aos atributos.`,
    );

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void upsertRemoteAttribute(activePartyId, fullAttr)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleUpdateAttributeValue = (id: string, nextValue: number) => {
    const safeValue = clamp(nextValue, -999, 9999);
    let updatedAttr: CharacterAttribute | null = null;
    setCharacter((prev) => ({
      ...prev,
      attributes: (prev.attributes ?? []).map((a) => {
        if (a.id !== id) return a;
        updatedAttr = { ...a, value: safeValue };
        return updatedAttr;
      }),
    }));

    if (user && activePartyId && updatedAttr) {
      const snapshotAttr = updatedAttr;
      if (attrValueTimers.current[id]) {
        window.clearTimeout(attrValueTimers.current[id]);
      }
      setSyncStatus('syncing');
      attrValueTimers.current[id] = window.setTimeout(() => {
        void upsertRemoteAttribute(activePartyId, snapshotAttr)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }, 650);
    }
  };

  const handleRemoveAttribute = (id: string) => {
    setCharacter((prev) => ({
      ...prev,
      attributes: (prev.attributes ?? []).filter((a) => a.id !== id),
    }));

    if (user && activePartyId) {
      setSyncStatus('syncing');
      void deleteRemoteAttribute(activePartyId, id)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleSaveSkill = (
    data: Omit<CharacterSkill, 'id'>,
    editId?: string,
  ) => {
    const targetId = editId ?? createLocalId('skill');
    const fullSkill: CharacterSkill = {
      id: targetId,
      name: data.name.trim(),
      attributeCode: (data.attributeCode || '').trim(),
      value: clamp(data.value ?? 0, -99, 999),
      notes: (data.notes || '').trim(),
    };
    setCharacter((prev) => {
      const list = prev.skills ?? [];
      return {
        ...prev,
        skills: editId
          ? list.map((s) => (s.id === editId ? fullSkill : s))
          : [...list, fullSkill],
      };
    });
    showToast(
      editId
        ? `Perícia "${fullSkill.name}" atualizada.`
        : `Perícia "${fullSkill.name}" adicionada.`,
    );
  };

  const handleUpdateSkillValue = (id: string, nextValue: number) => {
    const safeValue = clamp(nextValue, -99, 999);
    setCharacter((prev) => ({
      ...prev,
      skills: (prev.skills ?? []).map((sk) =>
        sk.id === id ? { ...sk, value: safeValue } : sk,
      ),
    }));
  };

  const handleRemoveSkill = (id: string) => {
    setCharacter((prev) => ({
      ...prev,
      skills: (prev.skills ?? []).filter((sk) => sk.id !== id),
    }));
  };

  const handleEnsureYjDefaults = () => {
    const extraCatalogSkills = yjCatalogEntries
      .filter((e) => e.kind === 'skill')
      .map((e) => ({ name: e.name, attributeCode: e.attributeCode }));
    setCharacter((prev) => {
      const curAttrs = prev.attributes ?? [];
      const { attributes: mergedAttrs } = normalizeYellowjacketsAttributes(
        curAttrs,
        sanitizeYjClassId(prev.yjClassId),
      );

      const curSkills = prev.skills ?? [];
      const skillNames = new Set(curSkills.map((s) => s.name.trim().toLowerCase()));
      const mergedSkills = [...curSkills];
      for (const baseSk of YJ_BASE_SKILLS) {
        if (!skillNames.has(baseSk.name.toLowerCase())) {
          skillNames.add(baseSk.name.toLowerCase());
          mergedSkills.push({
            id: baseSk.id,
            name: baseSk.name,
            attributeCode: baseSk.attributeCode,
            value: 0,
            notes: '',
          });
        }
      }
      for (const custom of extraCatalogSkills) {
        const key = custom.name.trim().toLowerCase();
        if (key && !skillNames.has(key)) {
          skillNames.add(key);
          mergedSkills.push({
            id: createLocalId('skill'),
            name: custom.name.trim(),
            attributeCode: (custom.attributeCode || '').trim(),
            value: 0,
            notes: '',
          });
        }
      }

      return {
        ...prev,
        attributes: mergedAttrs,
        skills: mergedSkills,
      };
    });
    showToast('Atributos e perícias base de Yellowjackets sincronizados na ficha!');
  };

  const activeCondition: CharacterCondition =
    activeCharacter.condition ?? 'alive';
  const activePossession = clamp(activeCharacter.possessionLevel ?? 0, 0, 5);
  const activeConditionMeta =
    CONDITION_OPTIONS.find((opt) => opt.id === activeCondition) ??
    CONDITION_OPTIONS[0];
  const activePossessionMeta =
    POSSESSION_STAGES[activePossession] ?? POSSESSION_STAGES[0];

  const totalWeight = calculateTotalWeight(activeCharacter.inventory.items);
  const activePreset =
    THEME_PRESETS.find((p) => p.id === activeCharacter.theme?.id) ??
    THEME_PRESETS[0];

  // Missing or loading state for #party=CODE
  if (watchPartyId && !isWatchingOwnParty && (watchLoading || watchMissing || watchError)) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-4">
        <div className="theme-card max-w-md w-full p-6 text-center">
          <h1 className="theme-heading text-xl font-bold">
            {watchLoading
              ? 'Conectando ao grupo...'
              : 'Grupo não encontrado'}
          </h1>
          <p
            className="mt-2 text-sm"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {watchLoading
              ? 'Aguardando os dados em tempo real da ficha.'
              : watchError ||
                'Este link pode estar incorreto ou o grupo foi encerrado pelo criador.'}
          </p>
          <button
            type="button"
            onClick={exitReadOnlyMode}
            className="touch-btn theme-btn-primary mt-5 inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  // Cidade Dorme lazy-loaded mode (accessible from Home or #cidade=CODE)
  if (appScreen === 'cidade' || (isLiveViewerMode && viewerScreen === 'cidade')) {
    const cidadeBg = resolveHomeHubBackground(
      homeConfig,
      personalBg,
      activeCharacter.theme?.backgroundImage ?? null,
      activeCharacter.theme?.backgroundOverlay ?? 58,
    );
    return (
      <div className="relative min-h-dvh">
        <AnimatedBackground
          imageUrl={cidadeBg.imageUrl}
          imageFilter={cidadeBg.imageFilter}
          sceneBackdrop={cidadeBg.sceneBackdrop}
          overlay={cidadeBg.overlay}
          effect={cidadeBg.effect}
          bgBlur={0}
          bgBrightness={100}
          intensity="vivid"
        />
        <Suspense
          fallback={
            <div className="relative z-10 flex min-h-dvh items-center justify-center p-6">
              <div className="theme-card p-6 text-center">
                <p className="theme-heading text-lg font-bold">Carregando Cidade Dorme...</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Preparando papéis, climas e sala em tempo real.
                </p>
              </div>
            </div>
          }
        >
          <CidadeDormeView
            roomId={cidadeRoomId}
            activeHomeRoomId={homeConfig.activeCidadeRoomId ?? ''}
            activeHomeOpen={Boolean(homeConfig.activeCidadeOpen)}
            currentUserId={user?.uid ?? null}
            displayName={resolvedDisplayName || user?.displayName || 'Jogador'}
            avatarPhotoUrl={resolvedPhotoUrl}
            userProfile={userProfile}
            isGlobalAdmin={isGlobalAdmin}
            homeConfig={homeConfig}
            onSelectRoom={handleSelectCidadeRoom}
            onOpenAccount={() => setAccountModalOpen(true)}
            onBackHome={() => {
              if (window.location.hash.startsWith('#cidade=')) {
                window.history.replaceState(
                  null,
                  '',
                  window.location.pathname + window.location.search,
                );
              }
              setAppScreen('prelobby');
              setViewerScreen('prelobby');
            }}
            onToast={showToast}
          />
        </Suspense>
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  // Pré-Início (Pre-Lobby Gateway: Login -> Enter RPG World + Locked Next RPG)
  const isOnPreLobby =
    !previewLobby &&
    !previewViewer &&
    !viewerInspectChar &&
    !isLegacyReadOnly &&
    (!isLiveViewerMode ? appScreen === 'prelobby' : viewerScreen === 'prelobby');

  if (isOnPreLobby) {
    const preLobbyBg = resolvePreLobbyBackground(
      homeConfig,
      personalBg,
      homeConfigLoaded,
      preLobbySlides,
    );
    return (
      <div className={`relative min-h-dvh ${screenShaking ? 'animate-screen-shake' : ''}`}>
        <AnimatedBackground
          imageUrl={preLobbyBg.imageUrl}
          slideshowUrls={preLobbyBg.slideshowUrls}
          slideDurationSec={preLobbyBg.slideDurationSec}
          imageFilter={preLobbyBg.imageFilter}
          sceneBackdrop={preLobbyBg.sceneBackdrop}
          overlay={preLobbyBg.overlay}
          effect={preLobbyBg.effect}
          bgBlur={0}
          bgBrightness={100}
          intensity="vivid"
        />
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        <PreLobbyView
          user={user}
          authReady={authReady}
          userDisplayName={resolvedDisplayName}
          userPhotoUrl={resolvedPhotoUrl}
          userProfile={userProfile}
          isGlobalAdmin={isGlobalAdmin}
          homeConfig={homeConfig}
          activeCidadeRoomId={homeConfig.activeCidadeRoomId}
          activeCidadeOpen={homeConfig.activeCidadeOpen}
          onEnterWorld={() => handleSwitchUniverse('escola')}
          onEnterScream={() => handleSwitchUniverse('scream')}
          onEnterYellowjackets={() => handleSwitchUniverse('yellowjackets')}
          onToggleYellowjacketsLock={
            isGlobalAdmin
              ? async () => {
                  const nextUnlocked = !homeConfig.yellowjacketsUnlocked;
                  try {
                    await updateHomeConfig({
                      yellowjacketsUnlocked: nextUnlocked,
                      updatedByName: resolvedDisplayName || 'Mestre',
                    });
                    showToast(
                      nextUnlocked
                        ? 'RPG Yellowjackets aberto para os jogadores!'
                        : 'RPG Yellowjackets trancado para jogadores.',
                    );
                  } catch (err) {
                    showToast(
                      toReadableServiceError(
                        err,
                        'Não foi possível alterar a trava de Yellowjackets.',
                      ).message,
                    );
                  }
                }
              : undefined
          }
          onOpenCidadeDorme={handleOpenCidadeDorme}
          onOpenAccount={() => setAccountModalOpen(true)}
          onSignOut={() => void handleSignOut()}
          onEditPreLobbyBg={
            isGlobalAdmin
              ? () => {
                  setHomeBgModalTarget('prelobby');
                  setHomeBgModalOpen(true);
                }
              : undefined
          }
          onUpdateWorldCover={isGlobalAdmin ? handleUpdateWorldCover : undefined}
          onNotify={showToast}
        />
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        <HomeBackgroundModal
          open={homeBgModalOpen}
          config={homeConfig}
          preLobbySlides={preLobbySlides}
          adminDisplayName={resolvedDisplayName || 'Admin'}
          initialTab="upload"
          initialTarget={homeBgModalTarget}
          onClose={() => setHomeBgModalOpen(false)}
          onNotify={showToast}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  // Single-card unified read-only consultation view OR Lobby view (live viewers, legacy link, or owner preview)
  if (isLiveViewerMode && watchedParty) {
    const watchedLobbyOpen = watchedParty.lobbyOpen !== false;
    const isMyDiceTurn = Boolean(
      user && watchedParty.diceActivePlayerId === user.uid,
    );
    const canViewerRoll =
      isMyDiceTurn &&
      (watchedParty.diceStatus === 'allowed' || watchedParty.diceStatus === 'rolled') &&
      watchedLobbyOpen;
    const viewerLockReason = !watchedLobbyOpen
      ? 'A sessão foi encerrada pelo Mestre.'
      : !user
        ? 'Entre na sua conta para participar dos dados.'
        : 'Aguarde o Mestre liberar sua vez para jogar o dado.';

    if (viewerInspectChar) {
      const liveInspectedChar =
        watchedCharacters.find((c) => c.id === viewerInspectChar.id) ??
        viewerInspectChar;
      const inspectedState: CharacterState = {
        ...activeCharacter,
        name: liveInspectedChar.name || 'Personagem',
        level: liveInspectedChar.level ?? 1,
        condition: liveInspectedChar.condition,
        possessionLevel: liveInspectedChar.possessionLevel,
        money: liveInspectedChar.money ?? 0,
        fame: liveInspectedChar.fame ?? 0,
        hp: {
          current: liveInspectedChar.hpCurrent,
          max: liveInspectedChar.hpMax,
        },
        shield: liveInspectedChar.shield ?? 0,
        mana: {
          current: liveInspectedChar.manaCurrent,
          max: liveInspectedChar.manaMax,
        },
        stamina: {
          current: liveInspectedChar.staminaCurrent,
          max: liveInspectedChar.staminaMax,
        },
        hunger: {
          current: liveInspectedChar.hungerCurrent,
          max: liveInspectedChar.hungerMax,
        },
        thirst: {
          current: liveInspectedChar.thirstCurrent,
          max: liveInspectedChar.thirstMax,
        },
        enabledStats: {
          mana: liveInspectedChar.showMana,
          hunger: liveInspectedChar.showHunger,
          thirst: liveInspectedChar.showThirst,
        },
        attributes:
          resolveSafeUniverse(watchedParty.universe) === 'yellowjackets'
            ? normalizeYellowjacketsAttributes(
                liveInspectedChar.attributes,
                sanitizeYjClassId(liveInspectedChar.yjClassId),
              ).attributes
            : (liveInspectedChar.attributes ?? []),
        skills: liveInspectedChar.skills ?? [],
        yjClassId: sanitizeYjClassId(liveInspectedChar.yjClassId),
        yjSkillPicks: sanitizeYjSkillPicks(liveInspectedChar.yjSkillPicks),
        savagery: sanitizeSavagery(liveInspectedChar.savagery),
        yjHierarchyRole: sanitizeYjHierarchyRole(liveInspectedChar.yjHierarchyRole),
        avatar: {
          visualType: liveInspectedChar.avatarType,
          icon: liveInspectedChar.avatarIcon,
          photoDataUrl: liveInspectedChar.avatarPhotoUrl || null,
        },
      };
      return (
        <div className={screenShaking ? 'animate-screen-shake' : ''}>
          <AmbientRainOverlay
            rainActive={effectiveRain}
            lightningFlashKey={lightningFlashKey}
            warmFlashKey={warmFlashKey}
            jumpscareFlashKey={jumpscareFlashKey}
            screenEffect={effectiveScreenEffect}
          />
          <ViewerCard
            character={inspectedState}
            partyName={watchedParty.partyName}
            ownerName={watchedParty.ownerName}
            universe={resolveSafeUniverse(watchedParty.universe)}
            homeConfig={homeConfig}
            isLive
            viewerJoined={viewerJoined}
            isGlobalAdmin={isGlobalAdmin}
            personalBg={personalBg}
            canRollDice={isGlobalAdmin ? true : canViewerRoll}
            diceLockReason={isGlobalAdmin ? undefined : viewerLockReason}
            showEndDiceTurn={!isGlobalAdmin && isMyDiceTurn}
            onRollDiceComplete={
              isGlobalAdmin ? handleOwnerRollComplete : handleViewerRollComplete
            }
            onEndOwnDiceTurn={
              !isGlobalAdmin
                ? () => void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
                : undefined
            }
            sessionClosedLock={!isGlobalAdmin && !watchedLobbyOpen}
            onLeaveClosedRoom={handleViewerLeaveClosedRoom}
            showAudioBanner={audioBlocked}
            audioMuted={audioMuted}
            audioTrackLabel={activeTrackLabel}
            onEnableAudio={handleEnableTableAudio}
            onOpenFonts={() => openPersonalModal('font')}
            onConfirmPresence={() => void handleViewerConfirmPresence()}
            onAdjustEconomy={(nextMoney, nextFame) =>
              handleAdjustLobbyCharacterEconomy(
                liveInspectedChar.id,
                nextMoney,
                nextFame,
              )
            }
            purchasedSkills={purchasedSkills.filter(
              (ps) => ps.charId === liveInspectedChar.id,
            )}
            gangId={liveInspectedChar.gangId ?? ''}
            hideGang={
              watchedParty.universe === 'scream' ||
              watchedParty.universe === 'yellowjackets'
            }
            onRefundSkill={isGlobalAdmin ? handleRefundLobbySkill : undefined}
            onExit={() => setViewerInspectChar(null)}
          />
          <PersonalBackgroundModal
            open={bgModalOpen}
            initialTab={bgModalTab}
            settings={personalBg}
            fontId={fontId}
            soundPrefs={soundPrefs}
            hasTableBackground={Boolean(watchedParty.bgImage)}
            isLobbyContext
            onChange={setPersonalBg}
            onChangeFont={setFontId}
            onChangeSound={setSoundPrefs}
            onClose={() => setBgModalOpen(false)}
          />
          <SkillCheckOverlay
            activeCheck={activeSkillCheck}
            onResolve={handleResolveSkillCheck}
            onCompleteDisplay={() => setActiveSkillCheck(null)}
          />
          <TugOfWarOverlay
            duel={activeTugDuel}
            currentUserId={user?.uid ?? null}
            onSendTaps={handleSendTugTaps}
            onResolveDuelParticipant={handleResolveTugDuelParticipant}
            onCompleteDisplay={() => setActiveTugDuel(null)}
          />
          <SkillCheckBroadcastBanner
            results={broadcastSkillResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastSkillResults([])}
          />
          <DiceBroadcastBanner
            results={broadcastDiceResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastDiceResults([])}
          />
          <SessionTimerBanner
            timerDurationSec={watchedParty.timerDurationSec}
            timerEndsAtMs={watchedParty.timerEndsAtMs}
            timerRunning={watchedParty.timerRunning}
            timerSeq={watchedParty.timerSeq}
          />
        </div>
      );
    }

    const isWatchedYjParty =
      watchedParty.universe === 'yellowjackets' ||
      (Boolean(homeConfig.yellowjacketsActivePartyId) &&
        watchedParty.partyId === homeConfig.yellowjacketsActivePartyId);
    const effectiveViewerUniverse: RpgUniverse = resolveSafeUniverse(
      isWatchedYjParty ? 'yellowjackets' : (watchedParty.universe ?? activeUniverse),
    );
    const viewerEffectiveBg = resolveEffectiveBackgroundWithGlobal(
      personalBg,
      watchedParty.bgImage || null,
      watchedParty.bgOverlay ?? 58,
      effectiveViewerUniverse === 'scream' ? 'hcozy-neon-motel' : 'cozy-campfire',
      effectiveViewerUniverse === 'yellowjackets'
        ? {
            mode: homeConfig.yellowjacketsBgMode,
            presetId: homeConfig.yellowjacketsPresetId,
            imageUrl: homeConfig.yellowjacketsBgImage,
            overlay: homeConfig.yellowjacketsBgOverlay ?? 50,
            customLabel: 'Fundo global de Yellowjackets',
          }
        : effectiveViewerUniverse === 'scream'
          ? {
              mode: homeConfig.screamBgMode,
              presetId: homeConfig.screamPresetId,
              imageUrl: homeConfig.screamBgImage,
              overlay: homeConfig.screamBgOverlay ?? 50,
              customLabel: 'Fundo global de Scream',
            }
          : {
              mode: homeConfig.bgMode,
              presetId: homeConfig.presetId,
              imageUrl: homeConfig.bgImage,
              overlay: homeConfig.bgOverlay ?? 50,
              customLabel: 'Fundo global do Início',
            },
    );
    const viewerHomeBg =
      effectiveViewerUniverse === 'scream'
        ? resolveScreamHubBackground(
            homeConfig,
            personalBg,
            watchedParty.bgImage || null,
            watchedParty.bgOverlay ?? 58,
          )
        : effectiveViewerUniverse === 'yellowjackets'
          ? resolveYellowjacketsHubBackground(
              homeConfig,
              personalBg,
              watchedParty.bgImage || null,
              watchedParty.bgOverlay ?? 58,
            )
          : resolveHomeHubBackground(
              homeConfig,
              personalBg,
              watchedParty.bgImage || null,
              watchedParty.bgOverlay ?? 58,
            );
    const screamCounts = {
      skills: screamCatalogEntries.filter((e) => e.kind === 'skill').length,
      classes: screamCatalogEntries.filter((e) => e.kind === 'class').length,
      items: screamCatalogEntries.filter((e) => e.kind === 'item').length,
    };
    const viewerYjCounts = {
      classes: yjCatalogEntries.filter((e) => e.kind === 'class').length,
      animals: yjCatalogEntries.filter((e) => e.kind === 'animal').length,
      materials:
        yjCatalogEntries.filter((e) => e.kind === 'material').length ||
        YELLOWJACKETS_STARTER_CATALOG.filter((e) => e.kind === 'material').length,
      mechanics: yjCatalogEntries.filter((e) => e.kind === 'mechanic').length,
      traumas: Object.values(yjTraumasByChar).filter((t) => Boolean(t?.title)).length,
      sewing: yjCatalogEntries.filter((e) => e.kind === 'sewing').length,
      craft: yjCatalogEntries.filter(
        (e) =>
          e.kind === 'sewing' ||
          e.kind === 'item' ||
          e.kind === 'weapon' ||
          e.kind === 'building' ||
          e.kind === 'recipe',
      ).length,
    };

    if (viewerScreen === 'home') {
      return (
        <div className={`relative min-h-dvh ${screenShaking ? 'animate-screen-shake' : ''}`}>
          <AnimatedBackground
            imageUrl={viewerHomeBg.imageUrl}
            imageFilter={viewerHomeBg.imageFilter}
            sceneBackdrop={viewerHomeBg.sceneBackdrop}
            overlay={viewerHomeBg.overlay}
            effect={viewerHomeBg.effect}
            bgBlur={0}
            bgBrightness={100}
            intensity="vivid"
          />
          <AmbientRainOverlay
            rainActive={effectiveRain}
            lightningFlashKey={lightningFlashKey}
            warmFlashKey={warmFlashKey}
            jumpscareFlashKey={jumpscareFlashKey}
            screenEffect={effectiveScreenEffect}
          />
          {audioBlocked && (
            <div className="relative z-20 mx-auto w-full max-w-4xl px-4 pt-3 sm:px-6">
              <AudioUnlockBanner
                visible={audioBlocked}
                isMuted={audioMuted}
                trackLabel={activeTrackLabel}
                onEnableAudio={handleEnableTableAudio}
              />
            </div>
          )}
          <HomeHubView
            userDisplayName={resolvedDisplayName}
            userPhotoUrl={resolvedPhotoUrl}
            currentUserId={user?.uid ?? null}
            userProfile={userProfile}
            isGlobalAdmin={isGlobalAdmin}
            hasActiveParty
            lobbyOpen={watchedLobbyOpen}
            partyName={watchedParty.partyName}
            partyCode={effectiveWatchPartyId}
            chatCount={unreadChatCount}
            unreadNotifications={unreadNotifications}
            onlineFriendsCount={onlineFriendsCount}
            pendingFriendRequests={pendingFriendRequests}
            isOwnerOfParty={false}
            soundPrefs={soundPrefs}
            voorheesBio={homeConfig.voorheesBio}
            voorheesSocialLabels={(homeConfig.voorheesSocials ?? []).map((s) => s.label)}
            onToggleSound={handleToggleSound}
            onChangeVolume={(volume) => setSoundPrefs((prev) => ({ ...prev, volume }))}
            onOpenEditHomeBackground={
              isGlobalAdmin
                ? () => {
                    setHomeBgModalTarget(
                      effectiveViewerUniverse === 'scream'
                        ? 'scream'
                        : effectiveViewerUniverse === 'yellowjackets'
                          ? 'yellowjackets'
                          : 'home',
                    );
                    setHomeBgModalOpen(true);
                  }
                : undefined
            }
            onOpenFonts={() => openPersonalModal('font')}
            onBackToPreLobby={() => {
              setAppScreen('prelobby');
              setViewerScreen('prelobby');
            }}
            onOpenNotifications={handleOpenNotifications}
            onEnterLobby={() => {
              if (!watchedLobbyOpen) {
                showToast('O lobby está encerrado por enquanto. Aguarde o Mestre reabrir!');
                return;
              }
              setViewerScreen('lobby');
            }}
            onOpenChats={() => {
              setHomeChatsDrawerTab('global');
              setHomeChatsDrawerOpen(true);
            }}
            onOpenSheet={exitReadOnlyMode}
            onJoinByCode={handleJoinByCode}
            onOpenAccount={() => setAccountModalOpen(true)}
            onSignIn={() => setAccountModalOpen(true)}
            onSignOut={() => void handleSignOut()}
            onOpenVoorhees={() => setVoorheesModalOpen(true)}
            onOpenSkillShop={handleOpenSkillShopModal}
            onOpenCharacters={
              effectiveViewerUniverse === 'escola' ? handleOpenNpcCharacters : undefined
            }
            hasNpcUpdate={unreadNpcUpdateCount > 0}
            npcUpdateCount={unreadNpcUpdateCount}
            worldState={worldState}
            cluesCount={rpgClues.length}
            mapPinsCount={rpgMapPins.length}
            questsCount={activeQuestsVisibleCount}
            timelineCount={partyTimeline.length}
            vaultGoldBalance={vaultConfig.goldBalance}
            pendingTradesCount={pendingIncomingTradesCount}
            onOpenClues={() => setCluesModalOpen(true)}
            onOpenMap={() => setMapModalOpen(true)}
            onOpenTurnOrder={() => setTurnOrderModalOpen(true)}
            onOpenRecap={() => setRecapModalOpen(true)}
            onOpenQuests={() => setQuestsModalOpen(true)}
            onOpenEventDeck={() => setEventDeckModalOpen(true)}
            onOpenTimeline={() => setTimelineModalOpen(true)}
            onOpenVaultTrade={() => setVaultTradeModalOpen(true)}
            universe={effectiveViewerUniverse}
            screamCounts={screamCounts}
            onOpenYellowjacketsHub={(tab) => {
              setYjHomeInitialTab(tab === 'craft' ? 'class' : tab ?? 'class');
              setYjHomeModalOpen(true);
            }}
            onOpenYellowjacketsCraft={(target) => {
              if (target === 'cook' || target === 'recipe') {
                setYjCraftScope('cook');
                setYjCraftInitialFilter('recipe');
              } else {
                setYjCraftScope('criar');
                setYjCraftInitialFilter(target === 'criar' || !target ? 'all' : target);
              }
              setYjCraftModalOpen(true);
            }}
            onSaveYjClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
            yellowjacketsCounts={viewerYjCounts}
          />
          {effectiveViewerUniverse === 'scream' ? (
            <ScreamHomeModal
              open={skillShopModalOpen}
              initialTab={skillShopInitialTab === 'items' || skillShopInitialTab === 'classes' ? skillShopInitialTab : 'shop'}
              isGlobalAdmin={isGlobalAdmin}
              entries={screamCatalogEntries}
              onClose={() => setSkillShopModalOpen(false)}
            />
          ) : effectiveViewerUniverse === 'escola' ? (
            <EscolaBiblicaHomeModal
              open={skillShopModalOpen}
              initialTab={skillShopInitialTab}
              onClose={() => setSkillShopModalOpen(false)}
            />
          ) : null}
          {effectiveViewerUniverse === 'yellowjackets' && (
            <>
              <YellowjacketsHomeModal
                open={yjHomeModalOpen}
                initialTab={yjHomeInitialTab}
                partyId={effectiveWatchPartyId || homeConfig.yellowjacketsActivePartyId || null}
                partyName={watchedParty.partyName}
                lobbyOpen={watchedLobbyOpen}
                isGlobalAdmin={isGlobalAdmin}
                currentUserId={user?.uid ?? null}
                allCharacters={watchedCharacters}
                entries={yjCatalogEntries}
                backpacksByChar={yjBackpacksByChar}
                buildings={yjBuildings}
                traumasByChar={yjTraumasByChar}
                seasonName={worldState.seasonName || 'Outono'}
                requiredTemperature={worldState.requiredTemperature ?? 20}
                onSaveClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
                onAssignCharacterYjClass={
                  isGlobalAdmin ? handleAssignLobbyCharacterYjClass : undefined
                }
                onPurchaseYjHiveSkill={handlePurchaseYjHiveSkill}
                onResetYjHivePick={isGlobalAdmin ? handleResetYjHivePick : undefined}
                onOpenActivityLog={() => {
                  setHomeChatsDrawerTab('activity');
                  setHomeChatsDrawerOpen(true);
                }}
                onOpenCraftArea={(filter) => {
                  setYjHomeModalOpen(false);
                  if (filter === 'recipe') {
                    setYjCraftScope('cook');
                    setYjCraftInitialFilter('recipe');
                  } else {
                    setYjCraftScope('criar');
                    setYjCraftInitialFilter(filter ?? 'all');
                  }
                  setYjCraftModalOpen(true);
                }}
                onClose={() => setYjHomeModalOpen(false)}
              />
              <YellowjacketsCraftModal
                open={yjCraftModalOpen}
                scope={yjCraftScope}
                initialFilter={yjCraftInitialFilter}
                partyId={effectiveWatchPartyId || homeConfig.yellowjacketsActivePartyId || null}
                partyName={watchedParty.partyName}
                lobbyOpen={watchedLobbyOpen}
                isGlobalAdmin={isGlobalAdmin}
                currentUserId={user?.uid ?? null}
                allCharacters={watchedCharacters}
                entries={yjCatalogEntries}
                backpacksByChar={yjBackpacksByChar}
                buildings={yjBuildings}
                onOpenActivityLog={() => {
                  setHomeChatsDrawerTab('activity');
                  setHomeChatsDrawerOpen(true);
                }}
                onClose={() => setYjCraftModalOpen(false)}
              />
            </>
          )}
          <NpcCharactersModal
            open={npcModalOpen && activeUniverse === 'escola'}
            currentUserId={user?.uid ?? null}
            currentUserDisplayName={resolvedDisplayName || 'Jogador'}
            isGlobalAdmin={isGlobalAdmin}
            onClose={() => setNpcModalOpen(false)}
            onNotify={showToast}
          />
          <NotificationsModal
            open={notificationsModalOpen}
            variant="drawer"
            currentUserId={user?.uid ?? null}
            isOwner={isGlobalAdmin}
            hasActiveParty={Boolean(effectiveWatchPartyId)}
            partyNotifications={notifications}
            globalNotifications={globalNotifications}
            onSignIn={() => setAccountModalOpen(true)}
            onCreateNotification={handleCreateNotification}
            onDeleteNotification={handleDeleteNotification}
            onClose={() => setNotificationsModalOpen(false)}
          />
          <HomeChatsDrawer
            open={homeChatsDrawerOpen}
            initialTab={homeChatsDrawerTab}
            currentUserId={user?.uid ?? null}
            currentUserName={resolvedDisplayName || 'Jogador'}
            isGlobalAdmin={isGlobalAdmin}
            partyId={effectiveWatchPartyId}
            partyOwnerId={watchedParty.ownerId}
            partyOwnerName={watchedParty.ownerName}
            isOwnerOfParty={false}
            viewers={watchedViewers}
            chats={watchedChats}
            directChats={directChats}
            friends={chatFriends}
            myFriendCode={myFriendCode}
            friendRequests={friendRequests}
            friendProfiles={friendProfiles}
            chatProfiles={resolvedLobbyPlayerProfiles}
            readState={chatReadState}
            unreadGlobalCount={unreadGlobalCount}
            unreadPrivateCount={unreadPrivateCount}
            globalChatMessages={globalChatMessages}
            timelineEntries={partyTimeline}
            activeDirectChatId={activeDirectChatId}
            onClearActiveDirectChat={() => setActiveDirectChatId(null)}
            onMarkGlobalRead={markGlobalChatRead}
            onMarkThreadRead={markChatThreadRead}
            onSendGlobalChat={handleSendGlobalChatMessage}
            onDeleteGlobalChat={handleDeleteGlobalChatMessage}
            onOpenPlayerProfile={openPlayerProfile}
            onAddFriendByCode={handleAddFriendByCode}
            onAcceptFriend={handleAcceptFriend}
            onRemoveFriend={handleRemoveFriend}
            onCopyFriendCode={() => void handleCopyFriendCode()}
            onStartChatWithFriend={handleStartChatWithFriend}
            onSignIn={() => setAccountModalOpen(true)}
            onNotify={showToast}
            onClose={() => setHomeChatsDrawerOpen(false)}
          />
          <FriendsModal
            open={friendsModalOpen}
            currentUserId={user?.uid ?? null}
            myFriendCode={myFriendCode}
            requests={friendRequests}
            friendProfiles={friendProfiles}
            onSignIn={() => setAccountModalOpen(true)}
            onAddByCode={handleAddFriendByCode}
            onAcceptRequest={handleAcceptFriend}
            onRemoveRequest={handleRemoveFriend}
            onCopyCode={() => void handleCopyFriendCode()}
            onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
            onClose={() => setFriendsModalOpen(false)}
          />
          <PersonalBackgroundModal
            open={bgModalOpen}
            initialTab={bgModalTab}
            settings={personalBg}
            fontId={fontId}
            soundPrefs={soundPrefs}
            hasTableBackground={Boolean(watchedParty.bgImage)}
            isLobbyContext
            onChange={setPersonalBg}
            onChangeFont={setFontId}
            onChangeSound={setSoundPrefs}
            onClose={() => setBgModalOpen(false)}
          />
          <AccountProfileModal
            open={accountModalOpen}
            user={user}
            isGlobalAdmin={isGlobalAdmin}
            userProfile={userProfile}
            onClose={() => setAccountModalOpen(false)}
            onNotify={showToast}
          />
          {playerProfileModalEl}
          {campaignModalsEl}
          <HomeBackgroundModal
            open={homeBgModalOpen}
            config={homeConfig}
            preLobbySlides={preLobbySlides}
            adminDisplayName={resolvedDisplayName || 'Admin'}
            initialTab="upload"
            initialTarget={homeBgModalTarget}
            onClose={() => setHomeBgModalOpen(false)}
            onNotify={showToast}
          />
          <VoorheesModal
            open={voorheesModalOpen}
            config={homeConfig}
            isGlobalAdmin={isGlobalAdmin}
            adminDisplayName={resolvedDisplayName || 'Voorhees_S2'}
            onClose={() => setVoorheesModalOpen(false)}
            onNotify={showToast}
          />
          {(canViewerRoll || isGlobalAdmin) && (
            <button
              type="button"
              onClick={() => setDiceModalOpen(true)}
              aria-label={
                canViewerRoll && !isGlobalAdmin
                  ? 'Sua vez! Jogar dado'
                  : 'Abrir rolador de dados'
              }
              className={`touch-btn fixed right-5 bottom-5 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold shadow-lg transition-transform active:scale-95 ${
                canViewerRoll && !isGlobalAdmin
                  ? 'animate-turn-glow bg-amber-500 text-zinc-950'
                  : 'theme-btn-primary'
              }`}
            >
              <Dices className="h-5 w-5" aria-hidden="true" />
              <span>{canViewerRoll && !isGlobalAdmin ? 'Jogar dado!' : 'Dados'}</span>
            </button>
          )}
          <DiceRollerModal
            open={diceModalOpen}
            canRoll={isGlobalAdmin ? true : canViewerRoll}
            lockReason={isGlobalAdmin ? undefined : viewerLockReason}
            showEndTurn={!isGlobalAdmin && isMyDiceTurn}
            onRollComplete={
              isGlobalAdmin ? handleOwnerRollComplete : handleViewerRollComplete
            }
            onEndOwnTurn={() =>
              void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
            }
            onClose={() => setDiceModalOpen(false)}
          />
          <SkillCheckOverlay
            activeCheck={activeSkillCheck}
            onResolve={handleResolveSkillCheck}
            onCompleteDisplay={() => setActiveSkillCheck(null)}
          />
          <TugOfWarOverlay
            duel={activeTugDuel}
            currentUserId={user?.uid ?? null}
            onSendTaps={handleSendTugTaps}
            onResolveDuelParticipant={handleResolveTugDuelParticipant}
            onCompleteDisplay={() => setActiveTugDuel(null)}
          />
          <SkillCheckBroadcastBanner
            results={broadcastSkillResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastSkillResults([])}
          />
          <DiceBroadcastBanner
            results={broadcastDiceResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastDiceResults([])}
          />
          <SessionTimerBanner
            timerDurationSec={watchedParty.timerDurationSec}
            timerEndsAtMs={watchedParty.timerEndsAtMs}
            timerRunning={watchedParty.timerRunning}
            timerSeq={watchedParty.timerSeq}
          />
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
            >
              {toast}
            </div>
          )}
        </div>
      );
    }

    if (viewerScreen === 'chats') {
      return (
        <div className={`relative min-h-dvh px-4 py-5 sm:px-6 sm:py-8 ${screenShaking ? 'animate-screen-shake' : ''}`}>
          <AnimatedBackground
            imageUrl={viewerEffectiveBg.imageUrl}
            imageFilter={viewerEffectiveBg.imageFilter}
            sceneBackdrop={viewerEffectiveBg.sceneBackdrop}
            overlay={viewerEffectiveBg.overlay}
            effect={viewerEffectiveBg.effect}
            bgBlur={0}
            bgBrightness={100}
            intensity="vivid"
          />
          <AmbientRainOverlay
            rainActive={effectiveRain}
            lightningFlashKey={lightningFlashKey}
            warmFlashKey={warmFlashKey}
            jumpscareFlashKey={jumpscareFlashKey}
            screenEffect={effectiveScreenEffect}
          />
          {user ? (
            <ChatHubView
              partyId={effectiveWatchPartyId}
              partyOwnerId={watchedParty.ownerId}
              partyOwnerName={watchedParty.ownerName}
              currentUserId={user.uid}
              currentUserName={resolvedDisplayName || 'Jogador'}
              isOwner={false}
              viewers={watchedViewers}
              chats={watchedChats}
              directChats={directChats}
              friends={chatFriends}
              chatProfiles={resolvedLobbyPlayerProfiles}
              readState={chatReadState}
              initialDirectChatId={activeDirectChatId}
              onClearInitialDirectChat={() => setActiveDirectChatId(null)}
              onMarkThreadRead={markChatThreadRead}
              onOpenFriends={() => setFriendsModalOpen(true)}
              onNotify={showToast}
              onOpenSoundFonts={() => openPersonalModal('font')}
              onBack={() => setViewerScreen('home')}
            />
          ) : (
            <div className="relative z-10 mx-auto max-w-md theme-card p-6 text-center space-y-4">
              <p className="text-sm font-semibold">Entre na sua conta para usar os chats privados.</p>
              <button
                type="button"
                onClick={() => setAccountModalOpen(true)}
                className="touch-btn theme-btn-primary h-11 px-5 text-sm font-bold"
              >
                Entrar / Criar Conta
              </button>
            </div>
          )}
          <FriendsModal
            open={friendsModalOpen}
            currentUserId={user?.uid ?? null}
            myFriendCode={myFriendCode}
            requests={friendRequests}
            friendProfiles={friendProfiles}
            onSignIn={() => setAccountModalOpen(true)}
            onAddByCode={handleAddFriendByCode}
            onAcceptRequest={handleAcceptFriend}
            onRemoveRequest={handleRemoveFriend}
            onCopyCode={() => void handleCopyFriendCode()}
            onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
            onClose={() => setFriendsModalOpen(false)}
          />
          <PersonalBackgroundModal
            open={bgModalOpen}
            initialTab={bgModalTab}
            settings={personalBg}
            fontId={fontId}
            soundPrefs={soundPrefs}
            hasTableBackground={Boolean(watchedParty.bgImage)}
            isLobbyContext
            onChange={setPersonalBg}
            onChangeFont={setFontId}
            onChangeSound={setSoundPrefs}
            onClose={() => setBgModalOpen(false)}
          />
          <AccountProfileModal
            open={accountModalOpen}
            user={user}
            isGlobalAdmin={isGlobalAdmin}
            userProfile={userProfile}
            onClose={() => setAccountModalOpen(false)}
            onNotify={showToast}
          />
          {(canViewerRoll || isGlobalAdmin) && (
            <button
              type="button"
              onClick={() => setDiceModalOpen(true)}
              aria-label={
                canViewerRoll && !isGlobalAdmin
                  ? 'Sua vez! Jogar dado'
                  : 'Abrir rolador de dados'
              }
              className={`touch-btn fixed right-5 bottom-5 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold shadow-lg transition-transform active:scale-95 ${
                canViewerRoll && !isGlobalAdmin
                  ? 'animate-turn-glow bg-amber-500 text-zinc-950'
                  : 'theme-btn-primary'
              }`}
            >
              <Dices className="h-5 w-5" aria-hidden="true" />
              <span>{canViewerRoll && !isGlobalAdmin ? 'Jogar dado!' : 'Dados'}</span>
            </button>
          )}
          <DiceRollerModal
            open={diceModalOpen}
            canRoll={isGlobalAdmin ? true : canViewerRoll}
            lockReason={isGlobalAdmin ? undefined : viewerLockReason}
            showEndTurn={!isGlobalAdmin && isMyDiceTurn}
            onRollComplete={
              isGlobalAdmin ? handleOwnerRollComplete : handleViewerRollComplete
            }
            onEndOwnTurn={() =>
              void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
            }
            onClose={() => setDiceModalOpen(false)}
          />
          <SkillCheckOverlay
            activeCheck={activeSkillCheck}
            onResolve={handleResolveSkillCheck}
            onCompleteDisplay={() => setActiveSkillCheck(null)}
          />
          <TugOfWarOverlay
            duel={activeTugDuel}
            currentUserId={user?.uid ?? null}
            onSendTaps={handleSendTugTaps}
            onResolveDuelParticipant={handleResolveTugDuelParticipant}
            onCompleteDisplay={() => setActiveTugDuel(null)}
          />
          <SkillCheckBroadcastBanner
            results={broadcastSkillResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastSkillResults([])}
          />
          <DiceBroadcastBanner
            results={broadcastDiceResults}
            currentUserId={user?.uid ?? null}
            onDismiss={() => setBroadcastDiceResults([])}
          />
          <SessionTimerBanner
            timerDurationSec={watchedParty.timerDurationSec}
            timerEndsAtMs={watchedParty.timerEndsAtMs}
            timerRunning={watchedParty.timerRunning}
            timerSeq={watchedParty.timerSeq}
          />
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
            >
              {toast}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className={screenShaking ? 'animate-screen-shake' : ''}>
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        <LobbyView
          party={watchedParty}
          characters={watchedCharacters}
          viewers={watchedViewers}
          currentUserId={user?.uid ?? null}
          currentUserName={resolvedDisplayName}
          viewerJoined={viewerJoined}
          isGlobalAdmin={isGlobalAdmin}
          personalBg={personalBg}
          homeConfig={homeConfig}
          soundEnabled={soundPrefs.enabled}
          unreadNotifications={unreadNotifications}
          unreadChatCount={unreadPrivateCount}
          skillCheckConfig={skillCheckConfig}
          skillCheckResults={skillCheckResults}
          diceRollResults={diceRollResults}
          closingSession={closingSession}
          showAudioBanner={audioBlocked}
          audioMuted={audioMuted}
          audioTrackLabel={activeTrackLabel}
          onEnableAudio={handleEnableTableAudio}
          onStartTimer={isGlobalAdmin ? handleStartTimer : undefined}
          onStopTimer={isGlobalAdmin ? handleStopTimer : undefined}
          onLeaveClosedRoom={handleViewerLeaveClosedRoom}
          onToggleSound={handleToggleSound}
          onOpenFonts={() => openPersonalModal('font')}
          onOpenEditHomeBackground={
            isGlobalAdmin
              ? () => {
                  setHomeBgModalTarget(
                    watchedParty.universe === 'yellowjackets'
                      ? 'yellowjackets'
                      : watchedParty.universe === 'scream'
                        ? 'scream'
                        : 'home',
                  );
                  setHomeBgModalOpen(true);
                }
              : undefined
          }
          onOpenHome={() => setViewerScreen('home')}
          onOpenChats={() => setViewerScreen('chats')}
          onOpenNotifications={handleOpenNotifications}
          onOpenFriends={() => setFriendsModalOpen(true)}
          onInvitePlayers={isGlobalAdmin ? () => void handleInvitePlayers() : undefined}
          onCloseSession={isGlobalAdmin ? () => void handleCloseSession() : undefined}
          onReopenSession={isGlobalAdmin ? () => void handleReopenSession() : undefined}
          onConfirmPresence={() => void handleViewerConfirmPresence()}
          onOpenDice={() => setDiceModalOpen(true)}
          onEndOwnTurn={() =>
            void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
          }
          onInspectCharacter={(char) => setViewerInspectChar(char)}
          onAdjustCharacterEconomy={
            isGlobalAdmin ? handleAdjustLobbyCharacterEconomy : undefined
          }
          onUpdateSkillCheckConfig={
            isGlobalAdmin ? handleUpdateSkillCheckConfig : undefined
          }
          onTriggerSkillCheck={
            isGlobalAdmin ? handleTriggerSkillCheck : undefined
          }
          onTriggerTugDuel={
            isGlobalAdmin ? handleTriggerTugDuel : undefined
          }
          onTestSkillCheck={isGlobalAdmin ? handleTestSkillCheck : undefined}
          onDeleteSkillCheckResult={
            isGlobalAdmin ? handleDeleteSkillCheckResult : undefined
          }
          onClearSkillCheckResults={
            isGlobalAdmin ? handleClearSkillCheckResults : undefined
          }
          onDeleteDiceRollResult={
            isGlobalAdmin ? handleDeleteDiceRollResult : undefined
          }
          onClearDiceRollResults={
            isGlobalAdmin ? handleClearDiceRollResults : undefined
          }
          onGrantDiceTurn={isGlobalAdmin ? (v) => void handleGrantDiceTurn(v) : undefined}
          onEndDiceTurn={
            isGlobalAdmin
              ? () => void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
              : undefined
          }
          onRemoveViewer={
            isGlobalAdmin
              ? (v) => void handleRemoveViewer(v.viewerId, v.seatNumber)
              : undefined
          }
          onOpenPlayerProfile={openPlayerProfile}
          assignedPlayerProfiles={resolvedLobbyPlayerProfiles}
          purchasedSkills={purchasedSkills}
          screamCatalogEntries={screamCatalogEntries}
          onPurchaseSkill={handlePurchaseLobbySkill}
          onRefundSkill={isGlobalAdmin ? handleRefundLobbySkill : undefined}
          onAssignCharacterGang={
            isGlobalAdmin ? handleAssignLobbyCharacterGang : undefined
          }
          worldState={worldState}
          cluesCount={rpgClues.length}
          mapPinsCount={rpgMapPins.length}
          questsCount={activeQuestsVisibleCount}
          timelineCount={partyTimeline.length}
          vaultGoldBalance={vaultConfig.goldBalance}
          pendingTradesCount={pendingIncomingTradesCount}
          onOpenClues={() => setCluesModalOpen(true)}
          onOpenMap={() => setMapModalOpen(true)}
          onOpenTurnOrder={() => setTurnOrderModalOpen(true)}
          onOpenRecap={() => setRecapModalOpen(true)}
          onOpenQuests={() => setQuestsModalOpen(true)}
          onOpenEventDeck={() => setEventDeckModalOpen(true)}
          onOpenTimeline={() => setTimelineModalOpen(true)}
          onOpenVaultTrade={() => setVaultTradeModalOpen(true)}
          yjCatalogEntries={yjCatalogEntries}
          yjBackpacksByChar={yjBackpacksByChar}
          yjBuildings={yjBuildings}
          yjTraumasByChar={yjTraumasByChar}
          onSaveYjClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
          onAssignCharacterYjClass={
            isGlobalAdmin ? handleAssignLobbyCharacterYjClass : undefined
          }
          onUpdateCharacterYjSavagery={
            isGlobalAdmin ? handleUpdateCharacterYjSavagery : undefined
          }
          onPurchaseYjHiveSkill={handlePurchaseYjHiveSkill}
          onResetYjHivePick={isGlobalAdmin ? handleResetYjHivePick : undefined}
          onExit={exitReadOnlyMode}
        />
        <NotificationsModal
          open={notificationsModalOpen}
          currentUserId={user?.uid ?? null}
          isOwner={isGlobalAdmin}
          hasActiveParty={Boolean(effectiveWatchPartyId)}
          partyNotifications={notifications}
          globalNotifications={globalNotifications}
          onSignIn={() => setAccountModalOpen(true)}
          onCreateNotification={handleCreateNotification}
          onDeleteNotification={handleDeleteNotification}
          onClose={() => setNotificationsModalOpen(false)}
        />
        <FriendsModal
          open={friendsModalOpen}
          currentUserId={user?.uid ?? null}
          myFriendCode={myFriendCode}
          requests={friendRequests}
          friendProfiles={friendProfiles}
          onSignIn={() => setAccountModalOpen(true)}
          onAddByCode={handleAddFriendByCode}
          onAcceptRequest={handleAcceptFriend}
          onRemoveRequest={handleRemoveFriend}
          onCopyCode={() => void handleCopyFriendCode()}
          onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
          onClose={() => setFriendsModalOpen(false)}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(watchedParty.bgImage)}
          isLobbyContext
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
        <DiceRollerModal
          open={diceModalOpen}
          canRoll={isGlobalAdmin ? true : canViewerRoll}
          lockReason={isGlobalAdmin ? undefined : viewerLockReason}
          showEndTurn={!isGlobalAdmin && isMyDiceTurn}
          onRollComplete={
            isGlobalAdmin ? handleOwnerRollComplete : handleViewerRollComplete
          }
          onEndOwnTurn={() =>
            void handleEndDiceTurn(effectiveWatchPartyId ?? undefined)
          }
          onClose={() => setDiceModalOpen(false)}
        />
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        <HomeBackgroundModal
          open={homeBgModalOpen}
          config={homeConfig}
          preLobbySlides={preLobbySlides}
          adminDisplayName={resolvedDisplayName || 'Admin'}
          initialTab="upload"
          initialTarget={homeBgModalTarget}
          onClose={() => setHomeBgModalOpen(false)}
          onNotify={showToast}
        />
        {playerProfileModalEl}
        {campaignModalsEl}
        <SkillCheckOverlay
          activeCheck={activeSkillCheck}
          onResolve={handleResolveSkillCheck}
          onCompleteDisplay={() => setActiveSkillCheck(null)}
        />
        <TugOfWarOverlay
          duel={activeTugDuel}
          currentUserId={user?.uid ?? null}
          onSendTaps={handleSendTugTaps}
          onResolveDuelParticipant={handleResolveTugDuelParticipant}
          onCompleteDisplay={() => setActiveTugDuel(null)}
        />
        <SkillCheckBroadcastBanner
          results={broadcastSkillResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastSkillResults([])}
        />
        <DiceBroadcastBanner
          results={broadcastDiceResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastDiceResults([])}
        />
        <SessionTimerBanner
          timerDurationSec={watchedParty.timerDurationSec}
          timerEndsAtMs={watchedParty.timerEndsAtMs}
          timerRunning={watchedParty.timerRunning}
          timerSeq={watchedParty.timerSeq}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (isLegacyReadOnly && sharedSnapshot) {
    return (
      <>
        <ViewerCard
          character={sharedSnapshot.character}
          partyName={sharedSnapshot.partyName}
          isLive={false}
          personalBg={personalBg}
          onOpenFonts={() => openPersonalModal('font')}
          onExit={exitReadOnlyMode}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(sharedSnapshot.character.theme?.backgroundImage)}
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
      </>
    );
  }

  if (previewLobby && isGlobalAdmin) {
    const previewParty: LivePartyDoc = ownerLiveParty
      ? {
          ...ownerLiveParty,
          universe: resolveSafeUniverse(ownerLiveParty.universe ?? activeUniverse),
        }
      : {
          partyId: activePartyId ?? 'previa',
          ownerId: user?.uid ?? 'owner',
          ownerName: user?.displayName ?? 'Você',
          partyName:
            groupName.trim() ||
            getDefaultUniversePartyName(activeUniverse, 'Grupo de RPG'),
          universe: activeUniverse,
      characterName: character.name,
      level: character.level ?? 1,
      themeId: character.theme.id,
      customAccent: character.theme.customAccent ?? '',
      condition: character.condition,
      possessionLevel: character.possessionLevel,
      hpCurrent: character.hp.current,
      hpMax: character.hp.max,
      shield: character.shield ?? 0,
      manaCurrent: character.mana.current,
      manaMax: character.mana.max,
      staminaCurrent: character.stamina.current,
      staminaMax: character.stamina.max,
      hungerCurrent: character.hunger.current,
      hungerMax: character.hunger.max,
      thirstCurrent: character.thirst.current,
      thirstMax: character.thirst.max,
      maxWeight: character.inventory.maxWeight,
      notes: character.notes,
      bgImage: character.theme.backgroundImage?.startsWith('/src/assets/images/')
        ? character.theme.backgroundImage
        : '',
      bgOverlay: character.theme.backgroundOverlay ?? 72,
      lobbyOpen: true,
    };
    const previewChars: LiveLobbyCharacter[] = roster.map((entry, idx) => {
      const remoteMatch = ownerRemoteChars.find((rc) => rc.id === entry.id);
      return {
        id: entry.id,
        ownerId: user?.uid ?? 'owner',
        name: entry.character.name,
        level: entry.character.level ?? 1,
        condition: entry.character.condition,
        possessionLevel: entry.character.possessionLevel,
        hpCurrent: entry.character.hp.current,
        hpMax: entry.character.hp.max,
        shield: entry.character.shield ?? 0,
        manaCurrent: entry.character.mana.current,
        manaMax: entry.character.mana.max,
        showMana: entry.character.enabledStats?.mana !== false,
        staminaCurrent: entry.character.stamina.current,
        staminaMax: entry.character.stamina.max,
        hungerCurrent: entry.character.hunger.current,
        hungerMax: entry.character.hunger.max,
        showHunger: entry.character.enabledStats?.hunger !== false,
        thirstCurrent: entry.character.thirst.current,
        thirstMax: entry.character.thirst.max,
        showThirst: entry.character.enabledStats?.thirst !== false,
        avatarType: entry.character.avatar?.visualType ?? 'icon',
        avatarIcon: entry.character.avatar?.icon ?? 'crown',
        avatarPhotoUrl: entry.character.avatar?.photoDataUrl ?? '',
        assignedPlayerId: entry.assignedPlayerId,
        assignedPlayerName: entry.assignedPlayerName,
        gangId: remoteMatch?.gangId ?? '',
        money: remoteMatch?.money ?? entry.character.money ?? 0,
        fame: remoteMatch?.fame ?? entry.character.fame ?? 0,
        attributes: entry.character.attributes ?? [],
        skills: entry.character.skills ?? [],
        yjClassId: sanitizeYjClassId(
          remoteMatch?.yjClassId ?? entry.character.yjClassId,
        ),
        yjSkillPicks: sanitizeYjSkillPicks(
          remoteMatch?.yjSkillPicks ?? entry.character.yjSkillPicks,
        ),
        savagery: sanitizeSavagery(
          entry.character.savagery ?? remoteMatch?.savagery,
        ),
        yjHierarchyRole: sanitizeYjHierarchyRole(
          entry.character.yjHierarchyRole ?? remoteMatch?.yjHierarchyRole,
        ),
        lastEventKind: entry.lastEventKind,
        lastEventDelta: entry.lastEventDelta,
        lastEventSeq: entry.lastEventSeq,
        sortOrder: idx,
      };
    });
    return (
      <div className={screenShaking ? 'animate-screen-shake' : ''}>
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        <LobbyView
          party={previewParty}
          characters={previewChars}
          viewers={viewers}
          currentUserId={user?.uid ?? null}
          currentUserName={resolvedDisplayName}
          viewerJoined
          isPreview
          isGlobalAdmin={isGlobalAdmin}
          personalBg={personalBg}
          homeConfig={homeConfig}
          soundEnabled={soundPrefs.enabled}
          unreadNotifications={unreadNotifications}
          unreadChatCount={unreadPrivateCount}
          skillCheckConfig={skillCheckConfig}
          skillCheckResults={skillCheckResults}
          diceRollResults={diceRollResults}
          closingSession={closingSession}
          showAudioBanner={audioBlocked}
          audioMuted={audioMuted}
          audioTrackLabel={activeTrackLabel}
          onEnableAudio={handleEnableTableAudio}
          onStartTimer={isGlobalAdmin ? handleStartTimer : undefined}
          onStopTimer={isGlobalAdmin ? handleStopTimer : undefined}
          onToggleSound={handleToggleSound}
          onOpenFonts={() => openPersonalModal('font')}
          onOpenEditHomeBackground={
            isGlobalAdmin
              ? () => {
                  setHomeBgModalTarget(
                    previewParty.universe === 'yellowjackets'
                      ? 'yellowjackets'
                      : previewParty.universe === 'scream'
                        ? 'scream'
                        : 'home',
                  );
                  setHomeBgModalOpen(true);
                }
              : undefined
          }
          onOpenHome={() => {
            setPreviewLobby(false);
            setAppScreen('home');
          }}
          onOpenChats={() => {
            setPreviewLobby(false);
            setAppScreen('chats');
          }}
          onOpenNotifications={handleOpenNotifications}
          onOpenFriends={() => setFriendsModalOpen(true)}
          onOpenSoundboard={() => setSoundboardOpen(true)}
          onInvitePlayers={() => void handleInvitePlayers()}
          onCloseSession={isGlobalAdmin ? () => void handleCloseSession() : undefined}
          onReopenSession={isGlobalAdmin ? () => void handleReopenSession() : undefined}
          onConfirmPresence={() => {}}
          onOpenDice={() => setDiceModalOpen(true)}
          onEndOwnTurn={() => {}}
          onInspectCharacter={(char) => {
            setActiveCharId(char.id);
            setPreviewLobby(false);
            setAppScreen('sheet');
            showToast(`Editando ${char.name || 'personagem'}!`);
          }}
          onAdjustCharacterEconomy={
            isGlobalAdmin ? handleAdjustLobbyCharacterEconomy : undefined
          }
          onUpdateSkillCheckConfig={
            isGlobalAdmin ? handleUpdateSkillCheckConfig : undefined
          }
          onTriggerSkillCheck={
            isGlobalAdmin ? handleTriggerSkillCheck : undefined
          }
          onTriggerTugDuel={
            isGlobalAdmin ? handleTriggerTugDuel : undefined
          }
          onTestSkillCheck={isGlobalAdmin ? handleTestSkillCheck : undefined}
          onDeleteSkillCheckResult={
            isGlobalAdmin ? handleDeleteSkillCheckResult : undefined
          }
          onClearSkillCheckResults={
            isGlobalAdmin ? handleClearSkillCheckResults : undefined
          }
          onDeleteDiceRollResult={
            isGlobalAdmin ? handleDeleteDiceRollResult : undefined
          }
          onClearDiceRollResults={
            isGlobalAdmin ? handleClearDiceRollResults : undefined
          }
          onGrantDiceTurn={
            isGlobalAdmin ? (v) => void handleGrantDiceTurn(v) : undefined
          }
          onEndDiceTurn={
            isGlobalAdmin ? () => void handleEndDiceTurn() : undefined
          }
          onRemoveViewer={
            isGlobalAdmin
              ? (v) => void handleRemoveViewer(v.viewerId, v.seatNumber)
              : undefined
          }
          onOpenPlayerProfile={openPlayerProfile}
          assignedPlayerProfiles={resolvedLobbyPlayerProfiles}
          purchasedSkills={purchasedSkills}
          screamCatalogEntries={screamCatalogEntries}
          onPurchaseSkill={handlePurchaseLobbySkill}
          onRefundSkill={isGlobalAdmin ? handleRefundLobbySkill : undefined}
          onAssignCharacterGang={
            isGlobalAdmin ? handleAssignLobbyCharacterGang : undefined
          }
          worldState={worldState}
          cluesCount={rpgClues.length}
          mapPinsCount={rpgMapPins.length}
          questsCount={activeQuestsVisibleCount}
          timelineCount={partyTimeline.length}
          vaultGoldBalance={vaultConfig.goldBalance}
          pendingTradesCount={pendingIncomingTradesCount}
          onOpenClues={() => setCluesModalOpen(true)}
          onOpenMap={() => setMapModalOpen(true)}
          onOpenTurnOrder={() => setTurnOrderModalOpen(true)}
          onOpenRecap={() => setRecapModalOpen(true)}
          onOpenQuests={() => setQuestsModalOpen(true)}
          onOpenEventDeck={() => setEventDeckModalOpen(true)}
          onOpenTimeline={() => setTimelineModalOpen(true)}
          onOpenVaultTrade={() => setVaultTradeModalOpen(true)}
          yjCatalogEntries={yjCatalogEntries}
          yjBackpacksByChar={yjBackpacksByChar}
          yjBuildings={yjBuildings}
          yjTraumasByChar={yjTraumasByChar}
          onSaveYjClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
          onAssignCharacterYjClass={
            isGlobalAdmin ? handleAssignLobbyCharacterYjClass : undefined
          }
          onUpdateCharacterYjSavagery={
            isGlobalAdmin ? handleUpdateCharacterYjSavagery : undefined
          }
          onPurchaseYjHiveSkill={handlePurchaseYjHiveSkill}
          onResetYjHivePick={isGlobalAdmin ? handleResetYjHivePick : undefined}
          onExit={() => {
            setPreviewLobby(false);
            setAppScreen('sheet');
          }}
        />
        <SoundboardModal
          open={soundboardOpen}
          isLive={Boolean(user && activePartyId)}
          ambientState={ambientState}
          activeMusic={effectiveMusic}
          activeScreenEffect={effectiveScreenEffect}
          onToggleAmbient={handleToggleAmbient}
          onStopAllAmbient={handleStopAllAmbient}
          onSelectMusic={handleSelectMusic}
          onSelectScreenEffect={handleSelectScreenEffect}
          onTriggerSfx={handleTriggerSfx}
          onClose={() => setSoundboardOpen(false)}
        />
        <NotificationsModal
          open={notificationsModalOpen}
          currentUserId={user?.uid ?? null}
          isOwner={isGlobalAdmin}
          hasActiveParty={Boolean(activePartyId)}
          partyNotifications={notifications}
          globalNotifications={globalNotifications}
          onSignIn={() => setAccountModalOpen(true)}
          onCreateNotification={handleCreateNotification}
          onDeleteNotification={handleDeleteNotification}
          onClose={() => setNotificationsModalOpen(false)}
        />
        <FriendsModal
          open={friendsModalOpen}
          currentUserId={user?.uid ?? null}
          myFriendCode={myFriendCode}
          requests={friendRequests}
          friendProfiles={friendProfiles}
          onSignIn={() => setAccountModalOpen(true)}
          onAddByCode={handleAddFriendByCode}
          onAcceptRequest={handleAcceptFriend}
          onRemoveRequest={handleRemoveFriend}
          onCopyCode={() => void handleCopyFriendCode()}
          onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
          onClose={() => setFriendsModalOpen(false)}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(previewParty.bgImage)}
          isLobbyContext
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
        <DiceRollerModal
          open={diceModalOpen}
          onRollComplete={isGlobalAdmin && user ? handleOwnerRollComplete : undefined}
          onClose={() => setDiceModalOpen(false)}
        />
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        <HomeBackgroundModal
          open={homeBgModalOpen}
          config={homeConfig}
          preLobbySlides={preLobbySlides}
          adminDisplayName={resolvedDisplayName || 'Admin'}
          initialTab="upload"
          initialTarget={homeBgModalTarget}
          onClose={() => setHomeBgModalOpen(false)}
          onNotify={showToast}
        />
        {playerProfileModalEl}
        {campaignModalsEl}
        <SkillCheckOverlay
          activeCheck={activeSkillCheck}
          onResolve={handleResolveSkillCheck}
          onCompleteDisplay={() => setActiveSkillCheck(null)}
        />
        <TugOfWarOverlay
          duel={activeTugDuel}
          currentUserId={user?.uid ?? null}
          onSendTaps={handleSendTugTaps}
          onResolveDuelParticipant={handleResolveTugDuelParticipant}
          onCompleteDisplay={() => setActiveTugDuel(null)}
        />
        <SkillCheckBroadcastBanner
          results={broadcastSkillResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastSkillResults([])}
        />
        <DiceBroadcastBanner
          results={broadcastDiceResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastDiceResults([])}
        />
        <SessionTimerBanner
          timerDurationSec={ownerLiveParty?.timerDurationSec}
          timerEndsAtMs={ownerLiveParty?.timerEndsAtMs}
          timerRunning={ownerLiveParty?.timerRunning}
          timerSeq={ownerLiveParty?.timerSeq}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (previewViewer && isGlobalAdmin) {
    return (
      <div className={screenShaking ? 'animate-screen-shake' : ''}>
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        <ViewerCard
          character={character}
          partyName={groupName.trim() || getDefaultUniversePartyName(activeUniverse, 'Grupo de RPG')}
          ownerName={resolvedDisplayName || 'Você'}
          universe={activeUniverse}
          homeConfig={homeConfig}
          isLive={Boolean(user && activePartyId)}
          isPreview
          isGlobalAdmin={isGlobalAdmin}
          hideGang={
            activeUniverse === 'scream' || activeUniverse === 'yellowjackets'
          }
          personalBg={personalBg}
          onOpenFonts={() => openPersonalModal('font')}
          onAdjustEconomy={
            isGlobalAdmin ? handleChangeActiveEconomy : undefined
          }
          onExit={() => setPreviewViewer(false)}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(character.theme?.backgroundImage)}
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
        <SkillCheckOverlay
          activeCheck={activeSkillCheck}
          onResolve={handleResolveSkillCheck}
          onCompleteDisplay={() => setActiveSkillCheck(null)}
        />
        <TugOfWarOverlay
          duel={activeTugDuel}
          currentUserId={user?.uid ?? null}
          onSendTaps={handleSendTugTaps}
          onResolveDuelParticipant={handleResolveTugDuelParticipant}
          onCompleteDisplay={() => setActiveTugDuel(null)}
        />
        <SkillCheckBroadcastBanner
          results={broadcastSkillResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastSkillResults([])}
        />
      </div>
    );
  }

  if (appScreen === 'chats') {
    const ownerChatBg =
      activeUniverse === 'scream'
        ? resolveScreamHubBackground(
            homeConfig,
            personalBg,
            activeCharacter.theme?.backgroundImage ?? null,
            activeCharacter.theme?.backgroundOverlay ?? 58,
          )
        : activeUniverse === 'yellowjackets'
          ? resolveYellowjacketsHubBackground(
              homeConfig,
              personalBg,
              activeCharacter.theme?.backgroundImage ?? null,
              activeCharacter.theme?.backgroundOverlay ?? 58,
            )
          : resolveHomeHubBackground(
              homeConfig,
              personalBg,
              activeCharacter.theme?.backgroundImage ?? null,
              activeCharacter.theme?.backgroundOverlay ?? 58,
            );
    return (
      <div className={`relative min-h-dvh px-4 py-5 sm:px-6 sm:py-8 ${screenShaking ? 'animate-screen-shake' : ''}`}>
        <AnimatedBackground
          imageUrl={ownerChatBg.imageUrl}
          imageFilter={ownerChatBg.imageFilter}
          sceneBackdrop={ownerChatBg.sceneBackdrop}
          overlay={ownerChatBg.overlay}
          effect={ownerChatBg.effect}
          bgBlur={0}
          bgBrightness={100}
          intensity="vivid"
        />
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        {user ? (
          <ChatHubView
            partyId={isGlobalAdmin ? activePartyId : null}
            partyOwnerId={user.uid}
            partyOwnerName={resolvedDisplayName || 'Mestre'}
            currentUserId={user.uid}
            currentUserName={resolvedDisplayName || 'Mestre'}
            isOwner={Boolean(isGlobalAdmin && activePartyId)}
            viewers={viewers}
            chats={isGlobalAdmin ? ownerChats : []}
            directChats={directChats}
            friends={chatFriends}
            chatProfiles={resolvedLobbyPlayerProfiles}
            readState={chatReadState}
            initialDirectChatId={activeDirectChatId}
            onClearInitialDirectChat={() => setActiveDirectChatId(null)}
            onMarkThreadRead={markChatThreadRead}
            onOpenFriends={() => setFriendsModalOpen(true)}
            onNotify={showToast}
            onOpenSoundFonts={() => openPersonalModal('font')}
            onBack={() => setAppScreen('home')}
          />
        ) : (
          <div className="relative z-10 mx-auto max-w-md theme-card p-6 text-center space-y-4">
            <h2 className="theme-heading text-lg font-bold">Chats Privados</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              Entre na sua conta para conversar com seus amigos e jogadores por fora da mesa.
            </p>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setAppScreen('home')}
                className="touch-btn theme-btn-ghost h-10 px-4 text-xs font-semibold"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => setAccountModalOpen(true)}
                className="touch-btn theme-btn-primary h-10 px-4 text-xs font-bold"
              >
                Entrar / Criar Conta
              </button>
            </div>
          </div>
        )}
        <FriendsModal
          open={friendsModalOpen}
          currentUserId={user?.uid ?? null}
          myFriendCode={myFriendCode}
          requests={friendRequests}
          friendProfiles={friendProfiles}
          onSignIn={() => setAccountModalOpen(true)}
          onAddByCode={handleAddFriendByCode}
          onAcceptRequest={handleAcceptFriend}
          onRemoveRequest={handleRemoveFriend}
          onCopyCode={() => void handleCopyFriendCode()}
          onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
          onClose={() => setFriendsModalOpen(false)}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(activeCharacter.theme?.backgroundImage)}
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        <SkillCheckOverlay
          activeCheck={activeSkillCheck}
          onResolve={handleResolveSkillCheck}
          onCompleteDisplay={() => setActiveSkillCheck(null)}
        />
        <TugOfWarOverlay
          duel={activeTugDuel}
          currentUserId={user?.uid ?? null}
          onSendTaps={handleSendTugTaps}
          onResolveDuelParticipant={handleResolveTugDuelParticipant}
          onCompleteDisplay={() => setActiveTugDuel(null)}
        />
        <SkillCheckBroadcastBanner
          results={broadcastSkillResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastSkillResults([])}
        />
        <DiceBroadcastBanner
          results={broadcastDiceResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastDiceResults([])}
        />
        <SessionTimerBanner
          timerDurationSec={ownerLiveParty?.timerDurationSec}
          timerEndsAtMs={ownerLiveParty?.timerEndsAtMs}
          timerRunning={ownerLiveParty?.timerRunning}
          timerSeq={ownerLiveParty?.timerSeq}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (appScreen === 'home' || !isGlobalAdmin) {
    const ownerHubBg =
      activeUniverse === 'scream'
        ? resolveScreamHubBackground(
            homeConfig,
            personalBg,
            activeCharacter.theme?.backgroundImage ?? null,
            activeCharacter.theme?.backgroundOverlay ?? 58,
          )
        : activeUniverse === 'yellowjackets'
          ? resolveYellowjacketsHubBackground(
              homeConfig,
              personalBg,
              activeCharacter.theme?.backgroundImage ?? null,
              activeCharacter.theme?.backgroundOverlay ?? 58,
            )
          : resolveHomeHubBackground(
              homeConfig,
              personalBg,
              activeCharacter.theme?.backgroundImage ?? null,
              activeCharacter.theme?.backgroundOverlay ?? 58,
            );
    const nonAdminPublishedPartyId =
      activeUniverse === 'scream'
        ? homeConfig.screamActivePartyId || ''
        : activeUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActivePartyId || ''
          : homeConfig.activePartyId || '';
    const nonAdminPublishedPartyName =
      activeUniverse === 'scream'
        ? homeConfig.screamActivePartyName || 'Mesa Scream'
        : activeUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActivePartyName || 'Mesa Yellowjackets'
          : homeConfig.activePartyName || 'Ficha de Status RPG';
    const nonAdminPublishedLobbyOpen =
      activeUniverse === 'scream'
        ? homeConfig.screamActiveLobbyOpen !== false
        : activeUniverse === 'yellowjackets'
          ? homeConfig.yellowjacketsActiveLobbyOpen !== false
          : homeConfig.activeLobbyOpen !== false;
    const ownerScreamCounts = {
      skills: screamCatalogEntries.filter((e) => e.kind === 'skill').length,
      classes: screamCatalogEntries.filter((e) => e.kind === 'class').length,
      items: screamCatalogEntries.filter((e) => e.kind === 'item').length,
    };
    const ownerYjCounts = {
      classes: yjCatalogEntries.filter((e) => e.kind === 'class').length,
      animals: yjCatalogEntries.filter((e) => e.kind === 'animal').length,
      materials:
        yjCatalogEntries.filter((e) => e.kind === 'material').length ||
        YELLOWJACKETS_STARTER_CATALOG.filter((e) => e.kind === 'material').length,
      mechanics: yjCatalogEntries.filter((e) => e.kind === 'mechanic').length,
      traumas: Object.values(yjTraumasByChar).filter((t) => Boolean(t?.title)).length,
      sewing: yjCatalogEntries.filter((e) => e.kind === 'sewing').length,
      craft: yjCatalogEntries.filter(
        (e) =>
          e.kind === 'sewing' ||
          e.kind === 'item' ||
          e.kind === 'weapon' ||
          e.kind === 'building' ||
          e.kind === 'recipe',
      ).length,
    };

    return (
      <div className={`relative min-h-dvh ${screenShaking ? 'animate-screen-shake' : ''}`}>
        <AnimatedBackground
          imageUrl={ownerHubBg.imageUrl}
          imageFilter={ownerHubBg.imageFilter}
          sceneBackdrop={ownerHubBg.sceneBackdrop}
          overlay={ownerHubBg.overlay}
          effect={ownerHubBg.effect}
          bgBlur={0}
          bgBrightness={100}
          intensity="vivid"
        />
        <AmbientRainOverlay
          rainActive={effectiveRain}
          lightningFlashKey={lightningFlashKey}
          warmFlashKey={warmFlashKey}
          jumpscareFlashKey={jumpscareFlashKey}
          screenEffect={effectiveScreenEffect}
        />
        <HomeHubView
          userDisplayName={resolvedDisplayName}
          userPhotoUrl={resolvedPhotoUrl}
          currentUserId={user?.uid ?? null}
          userProfile={userProfile}
          isGlobalAdmin={isGlobalAdmin}
          hasActiveParty={isGlobalAdmin ? Boolean(activePartyId) : Boolean(nonAdminPublishedPartyId)}
          lobbyOpen={
            isGlobalAdmin
              ? ownerLiveParty
                ? ownerLiveParty.lobbyOpen !== false
                : true
              : nonAdminPublishedLobbyOpen
          }
          partyName={
            isGlobalAdmin
              ? groupName.trim() ||
                getDefaultUniversePartyName(activeUniverse, 'Ficha de Status RPG')
              : nonAdminPublishedPartyName
          }
          partyCode={isGlobalAdmin ? activePartyId : nonAdminPublishedPartyId || null}
          chatCount={unreadChatCount}
          unreadNotifications={unreadNotifications}
          onlineFriendsCount={onlineFriendsCount}
          pendingFriendRequests={pendingFriendRequests}
          isOwnerOfParty={Boolean(isGlobalAdmin && activePartyId)}
          soundPrefs={soundPrefs}
          voorheesBio={homeConfig.voorheesBio}
          voorheesSocialLabels={(homeConfig.voorheesSocials ?? []).map((s) => s.label)}
          onToggleSound={handleToggleSound}
          onChangeVolume={(volume) => setSoundPrefs((prev) => ({ ...prev, volume }))}
          onOpenEditHomeBackground={
            isGlobalAdmin
              ? () => {
                  setHomeBgModalTarget(
                    activeUniverse === 'scream'
                      ? 'scream'
                      : activeUniverse === 'yellowjackets'
                        ? 'yellowjackets'
                        : 'home',
                  );
                  setHomeBgModalOpen(true);
                }
              : undefined
          }
          onOpenFonts={() => openPersonalModal('font')}
          onBackToPreLobby={() => {
            setAppScreen('prelobby');
            setViewerScreen('prelobby');
          }}
          onOpenNotifications={handleOpenNotifications}
          onEnterLobby={() => {
            if (isGlobalAdmin) {
              setPreviewLobby(true);
              return;
            }
            if (!nonAdminPublishedPartyId) {
              showToast('Aguarde o Mestre abrir a mesa ou cole um código abaixo.');
              return;
            }
            handleJoinByCode(nonAdminPublishedPartyId);
            setViewerScreen('lobby');
          }}
          onOpenChats={() => {
            setHomeChatsDrawerTab('global');
            setHomeChatsDrawerOpen(true);
          }}
          onOpenSheet={() => {
            if (isGlobalAdmin) {
              setAppScreen('sheet');
            }
          }}
          onJoinByCode={handleJoinByCode}
          onInvitePlayers={isGlobalAdmin ? () => void handleInvitePlayers() : undefined}
          onOpenPartyModal={isGlobalAdmin ? () => setPartyModalOpen(true) : undefined}
          onCreateQuickParty={isGlobalAdmin ? () => void handleCreateQuickParty() : undefined}
          onCloseSession={
            isGlobalAdmin ? () => void handleCloseSession() : undefined
          }
          onReopenSession={
            isGlobalAdmin ? () => void handleReopenSession() : undefined
          }
          closingSession={closingSession}
          onOpenAccount={() => setAccountModalOpen(true)}
          onSignIn={() => setAccountModalOpen(true)}
          onSignOut={() => void handleSignOut()}
          onOpenVoorhees={() => setVoorheesModalOpen(true)}
          onOpenSkillShop={handleOpenSkillShopModal}
          onOpenCharacters={
            activeUniverse === 'escola' ? handleOpenNpcCharacters : undefined
          }
          hasNpcUpdate={unreadNpcUpdateCount > 0}
          npcUpdateCount={unreadNpcUpdateCount}
          worldState={worldState}
          cluesCount={rpgClues.length}
          mapPinsCount={rpgMapPins.length}
          questsCount={activeQuestsVisibleCount}
          timelineCount={partyTimeline.length}
          vaultGoldBalance={vaultConfig.goldBalance}
          pendingTradesCount={pendingIncomingTradesCount}
          onOpenClues={() => setCluesModalOpen(true)}
          onOpenMap={() => setMapModalOpen(true)}
          onOpenTurnOrder={() => setTurnOrderModalOpen(true)}
          onOpenRecap={() => setRecapModalOpen(true)}
          onOpenQuests={() => setQuestsModalOpen(true)}
          onOpenEventDeck={() => setEventDeckModalOpen(true)}
          onOpenTimeline={() => setTimelineModalOpen(true)}
          onOpenVaultTrade={() => setVaultTradeModalOpen(true)}
          universe={activeUniverse}
          screamCounts={ownerScreamCounts}
          onOpenYellowjacketsHub={(tab) => {
            setYjHomeInitialTab(tab === 'craft' ? 'class' : tab ?? 'class');
            setYjHomeModalOpen(true);
          }}
          onOpenYellowjacketsCraft={(target) => {
            if (target === 'cook' || target === 'recipe') {
              setYjCraftScope('cook');
              setYjCraftInitialFilter('recipe');
            } else {
              setYjCraftScope('criar');
              setYjCraftInitialFilter(target === 'criar' || !target ? 'all' : target);
            }
            setYjCraftModalOpen(true);
          }}
          onSaveYjClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
          yellowjacketsCounts={ownerYjCounts}
        />
        {activeUniverse === 'scream' ? (
          <ScreamHomeModal
            open={skillShopModalOpen}
            initialTab={skillShopInitialTab === 'items' || skillShopInitialTab === 'classes' ? skillShopInitialTab : 'shop'}
            isGlobalAdmin={isGlobalAdmin}
            entries={screamCatalogEntries}
            onClose={() => setSkillShopModalOpen(false)}
          />
        ) : activeUniverse === 'escola' ? (
          <EscolaBiblicaHomeModal
            open={skillShopModalOpen}
            initialTab={skillShopInitialTab}
            onClose={() => setSkillShopModalOpen(false)}
          />
        ) : null}
        {activeUniverse === 'yellowjackets' && (
          <>
            <YellowjacketsHomeModal
              open={yjHomeModalOpen}
              initialTab={yjHomeInitialTab}
              partyId={
                isGlobalAdmin
                  ? confirmedOwnedPartyId ||
                    activePartyId ||
                    homeConfig.yellowjacketsActivePartyId ||
                    null
                  : nonAdminPublishedPartyId || null
              }
              partyName={
                isGlobalAdmin
                  ? groupName.trim() || 'Mesa Yellowjackets'
                  : nonAdminPublishedPartyName
              }
              lobbyOpen={
                isGlobalAdmin
                  ? ownerLiveParty
                    ? ownerLiveParty.lobbyOpen !== false
                    : true
                  : nonAdminPublishedLobbyOpen
              }
              isGlobalAdmin={isGlobalAdmin}
              currentUserId={user?.uid ?? null}
              allCharacters={campaignLobbyCharacters}
              entries={yjCatalogEntries}
              backpacksByChar={yjBackpacksByChar}
              buildings={yjBuildings}
              traumasByChar={yjTraumasByChar}
              seasonName={worldState.seasonName || 'Outono'}
              requiredTemperature={worldState.requiredTemperature ?? 20}
              onSaveClimate={isGlobalAdmin ? handleSaveYjClimate : undefined}
              onAssignCharacterYjClass={
                isGlobalAdmin ? handleAssignLobbyCharacterYjClass : undefined
              }
              onPurchaseYjHiveSkill={handlePurchaseYjHiveSkill}
              onResetYjHivePick={isGlobalAdmin ? handleResetYjHivePick : undefined}
              onOpenActivityLog={() => {
                setHomeChatsDrawerTab('activity');
                setHomeChatsDrawerOpen(true);
              }}
              onOpenCraftArea={(filter) => {
                setYjHomeModalOpen(false);
                if (filter === 'recipe') {
                  setYjCraftScope('cook');
                  setYjCraftInitialFilter('recipe');
                } else {
                  setYjCraftScope('criar');
                  setYjCraftInitialFilter(filter ?? 'all');
                }
                setYjCraftModalOpen(true);
              }}
              onClose={() => setYjHomeModalOpen(false)}
            />
            <YellowjacketsCraftModal
              open={yjCraftModalOpen}
              scope={yjCraftScope}
              initialFilter={yjCraftInitialFilter}
              partyId={
                isGlobalAdmin
                  ? confirmedOwnedPartyId ||
                    activePartyId ||
                    homeConfig.yellowjacketsActivePartyId ||
                    null
                  : nonAdminPublishedPartyId || null
              }
              partyName={
                isGlobalAdmin
                  ? groupName.trim() || 'Mesa Yellowjackets'
                  : nonAdminPublishedPartyName
              }
              lobbyOpen={
                isGlobalAdmin
                  ? ownerLiveParty
                    ? ownerLiveParty.lobbyOpen !== false
                    : true
                  : nonAdminPublishedLobbyOpen
              }
              isGlobalAdmin={isGlobalAdmin}
              currentUserId={user?.uid ?? null}
              allCharacters={campaignLobbyCharacters}
              entries={yjCatalogEntries}
              backpacksByChar={yjBackpacksByChar}
              buildings={yjBuildings}
              onOpenActivityLog={() => {
                setHomeChatsDrawerTab('activity');
                setHomeChatsDrawerOpen(true);
              }}
              onClose={() => setYjCraftModalOpen(false)}
            />
          </>
        )}
        <NpcCharactersModal
          open={npcModalOpen && activeUniverse === 'escola'}
          currentUserId={user?.uid ?? null}
          currentUserDisplayName={resolvedDisplayName || (isGlobalAdmin ? 'Mestre' : 'Jogador')}
          isGlobalAdmin={isGlobalAdmin}
          onClose={() => setNpcModalOpen(false)}
          onNotify={showToast}
        />
        <NotificationsModal
          open={notificationsModalOpen}
          variant="drawer"
          currentUserId={user?.uid ?? null}
          isOwner={isGlobalAdmin}
          hasActiveParty={Boolean(activePartyId)}
          partyNotifications={notifications}
          globalNotifications={globalNotifications}
          onSignIn={() => setAccountModalOpen(true)}
          onCreateNotification={handleCreateNotification}
          onDeleteNotification={handleDeleteNotification}
          onClose={() => setNotificationsModalOpen(false)}
        />
        <HomeChatsDrawer
          open={homeChatsDrawerOpen}
          initialTab={homeChatsDrawerTab}
          currentUserId={user?.uid ?? null}
          currentUserName={resolvedDisplayName || (isGlobalAdmin ? 'Mestre' : 'Jogador')}
          isGlobalAdmin={isGlobalAdmin}
          partyId={isGlobalAdmin ? activePartyId : nonAdminPublishedPartyId || null}
          partyOwnerId={user?.uid ?? ''}
          partyOwnerName={resolvedDisplayName || 'Mestre'}
          isOwnerOfParty={Boolean(isGlobalAdmin && activePartyId)}
          viewers={viewers}
          chats={isGlobalAdmin ? ownerChats : []}
          directChats={directChats}
          friends={chatFriends}
          myFriendCode={myFriendCode}
          friendRequests={friendRequests}
          friendProfiles={friendProfiles}
          chatProfiles={resolvedLobbyPlayerProfiles}
          readState={chatReadState}
          unreadGlobalCount={unreadGlobalCount}
          unreadPrivateCount={unreadPrivateCount}
          globalChatMessages={globalChatMessages}
          timelineEntries={partyTimeline}
          activeDirectChatId={activeDirectChatId}
          onClearActiveDirectChat={() => setActiveDirectChatId(null)}
          onMarkGlobalRead={markGlobalChatRead}
          onMarkThreadRead={markChatThreadRead}
          onSendGlobalChat={handleSendGlobalChatMessage}
          onDeleteGlobalChat={handleDeleteGlobalChatMessage}
          onOpenPlayerProfile={openPlayerProfile}
          onAddFriendByCode={handleAddFriendByCode}
          onAcceptFriend={handleAcceptFriend}
          onRemoveFriend={handleRemoveFriend}
          onCopyFriendCode={() => void handleCopyFriendCode()}
          onStartChatWithFriend={handleStartChatWithFriend}
          onSignIn={() => setAccountModalOpen(true)}
          onNotify={showToast}
          onClose={() => setHomeChatsDrawerOpen(false)}
        />
        <FriendsModal
          open={friendsModalOpen}
          currentUserId={user?.uid ?? null}
          myFriendCode={myFriendCode}
          requests={friendRequests}
          friendProfiles={friendProfiles}
          onSignIn={() => setAccountModalOpen(true)}
          onAddByCode={handleAddFriendByCode}
          onAcceptRequest={handleAcceptFriend}
          onRemoveRequest={handleRemoveFriend}
          onCopyCode={() => void handleCopyFriendCode()}
          onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
          onClose={() => setFriendsModalOpen(false)}
        />
        <PersonalBackgroundModal
          open={bgModalOpen}
          initialTab={bgModalTab}
          settings={personalBg}
          fontId={fontId}
          soundPrefs={soundPrefs}
          hasTableBackground={Boolean(activeCharacter.theme?.backgroundImage)}
          onChange={setPersonalBg}
          onChangeFont={setFontId}
          onChangeSound={setSoundPrefs}
          onClose={() => setBgModalOpen(false)}
        />
        <AccountProfileModal
          open={accountModalOpen}
          user={user}
          isGlobalAdmin={isGlobalAdmin}
          userProfile={userProfile}
          onClose={() => setAccountModalOpen(false)}
          onNotify={showToast}
        />
        {playerProfileModalEl}
        {campaignModalsEl}
        <HomeBackgroundModal
          open={homeBgModalOpen}
          config={homeConfig}
          preLobbySlides={preLobbySlides}
          adminDisplayName={resolvedDisplayName || 'Admin'}
          initialTab="upload"
          initialTarget={homeBgModalTarget}
          onClose={() => setHomeBgModalOpen(false)}
          onNotify={showToast}
        />
        <VoorheesModal
          open={voorheesModalOpen}
          config={homeConfig}
          isGlobalAdmin={isGlobalAdmin}
          adminDisplayName={resolvedDisplayName || 'Voorhees_S2'}
          onClose={() => setVoorheesModalOpen(false)}
          onNotify={showToast}
        />
        {isGlobalAdmin && (
          <PartyModal
            open={partyModalOpen}
            user={user}
            authReady={authReady}
            activePartyId={activePartyId}
            lobbyOpen={ownerLiveParty ? ownerLiveParty.lobbyOpen !== false : true}
            groupName={groupName}
            viewers={viewers}
            syncStatus={syncStatus}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onChangeGroupName={setGroupName}
            onCreateLiveParty={handleCreateLiveParty}
            onShareInvite={handleInvitePlayers}
            onCloseSession={isGlobalAdmin ? handleCloseSession : undefined}
            onReopenSession={isGlobalAdmin ? handleReopenSession : undefined}
            onDisconnectParty={handleDisconnectParty}
            onDeleteLiveParty={handleDeleteLiveParty}
            onJoinByCode={handleJoinByCode}
            onRemoveViewer={handleRemoveViewer}
            onOpenPreview={() => setPreviewViewer(true)}
            onClose={() => setPartyModalOpen(false)}
          />
        )}
        <SkillCheckOverlay
          activeCheck={activeSkillCheck}
          onResolve={handleResolveSkillCheck}
          onCompleteDisplay={() => setActiveSkillCheck(null)}
        />
        <TugOfWarOverlay
          duel={activeTugDuel}
          currentUserId={user?.uid ?? null}
          onSendTaps={handleSendTugTaps}
          onResolveDuelParticipant={handleResolveTugDuelParticipant}
          onCompleteDisplay={() => setActiveTugDuel(null)}
        />
        <SkillCheckBroadcastBanner
          results={broadcastSkillResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastSkillResults([])}
        />
        <DiceBroadcastBanner
          results={broadcastDiceResults}
          currentUserId={user?.uid ?? null}
          onDismiss={() => setBroadcastDiceResults([])}
        />
        <SessionTimerBanner
          timerDurationSec={ownerLiveParty?.timerDurationSec}
          timerEndsAtMs={ownerLiveParty?.timerEndsAtMs}
          timerRunning={ownerLiveParty?.timerRunning}
          timerSeq={ownerLiveParty?.timerSeq}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  const effectiveBg =
    activeUniverse === 'scream'
      ? resolveScreamHubBackground(
          homeConfig,
          personalBg,
          activeCharacter.theme?.backgroundImage ?? null,
          activeCharacter.theme?.backgroundOverlay ?? 68,
        )
      : activeUniverse === 'yellowjackets'
        ? resolveYellowjacketsHubBackground(
            homeConfig,
            personalBg,
            activeCharacter.theme?.backgroundImage ?? null,
            activeCharacter.theme?.backgroundOverlay ?? 68,
          )
        : resolveHomeHubBackground(
            homeConfig,
            personalBg,
            activeCharacter.theme?.backgroundImage ?? null,
            activeCharacter.theme?.backgroundOverlay ?? 68,
          );
  const activeAvatar = activeCharacter.avatar ?? {
    visualType: 'icon' as const,
    icon: 'crown' as const,
    photoDataUrl: null,
  };

  return (
    <div className={`relative min-h-dvh pb-safe ${screenShaking ? 'animate-screen-shake' : ''}`}>
      {hpVignette && (
        <div
          key={`vig-${hpVignette.id}`}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-50 ${
            hpVignette.kind === 'damage'
              ? 'hp-vignette-damage'
              : hpVignette.kind === 'shield'
                ? 'hp-vignette-shield'
                : 'hp-vignette-heal'
          }`}
        />
      )}
      <AnimatedBackground
        imageUrl={effectiveBg.imageUrl}
        imageFilter={effectiveBg.imageFilter}
        sceneBackdrop={effectiveBg.sceneBackdrop}
        overlay={effectiveBg.overlay}
        effect={effectiveBg.effect}
        bgBlur={0}
        bgBrightness={100}
        intensity="vivid"
      />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        {activePreset.id === 'slasher' && (
          <div
            className="relative mb-5 h-28 sm:h-36 w-full overflow-hidden rounded-[var(--theme-radius)] border"
            style={{ borderColor: 'var(--theme-border)' }}
          >
            <img
              src={SLASHER_BANNER_URL}
              alt="Corredor iluminado por velas de uma capela noturna"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080607] via-[#080607]/45 to-transparent"
            />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
              <span className="theme-heading text-xs sm:text-sm font-semibold tracking-widest text-red-200/95">
                Acampamento da Capela · Arquivo 1999
              </span>
            </div>
          </div>
        )}

        <header
          className="pb-6 border-b"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-3.5 min-w-0 flex-1">
              {!isReadOnly ? (
                <button
                  type="button"
                  onClick={() => setThemeModalOpen(true)}
                  title="Alterar foto ou ícone do personagem"
                  aria-label="Alterar foto ou ícone do personagem"
                  className="touch-btn shrink-0 rounded-[var(--theme-radius-sm)] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2"
                >
                  <VisualThumbnail
                    visualType={activeAvatar.visualType}
                    icon={activeAvatar.icon}
                    photoDataUrl={activeAvatar.photoDataUrl}
                    alt={activeCharacter.name || 'Personagem'}
                    sizeClass="h-14 w-14 sm:h-16 sm:w-16"
                  />
                </button>
              ) : (
                <VisualThumbnail
                  visualType={activeAvatar.visualType}
                  icon={activeAvatar.icon}
                  photoDataUrl={activeAvatar.photoDataUrl}
                  alt={activeCharacter.name || 'Personagem'}
                  sizeClass="h-14 w-14 sm:h-16 sm:w-16"
                />
              )}

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="character-name"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  <span>Personagem</span>
                  {!isReadOnly && (
                    <Pencil
                      className="h-3 w-3"
                      style={{ color: 'var(--theme-text-subtle)' }}
                      aria-hidden="true"
                    />
                  )}
                  {!isReadOnly && groupName.trim() && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{groupName}</span>
                    </>
                  )}
                </label>

                {isReadOnly ? (
                  <h1 className="theme-heading text-[26px] sm:text-3xl lg:text-4xl font-bold truncate">
                    {activeCharacter.name || 'Personagem sem nome'}
                  </h1>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      id="character-name"
                      type="text"
                      value={character.name}
                      onChange={(e) =>
                        setCharacter((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Nome do personagem"
                      maxLength={60}
                      className="theme-heading min-w-[180px] flex-1 rounded-[var(--theme-radius-sm)] border border-transparent bg-transparent px-1 -mx-1 py-1 text-[26px] sm:text-3xl lg:text-4xl font-bold outline-none transition-colors focus:px-3 focus:-mx-3 focus:border-[var(--theme-border-strong)] focus:bg-[var(--theme-surface)]"
                    />
                    <div
                      className="theme-card-inset flex items-center gap-1 px-2 py-1 shrink-0"
                      aria-label="Nível do personagem"
                    >
                      <Star
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: 'var(--theme-accent-text)' }}
                        aria-hidden="true"
                      />
                      <span
                        className="text-[11px] font-semibold mr-0.5"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        Nv.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCharacter((prev) => ({
                            ...prev,
                            level: clamp((prev.level ?? 1) - 1, 1, 999),
                          }))
                        }
                        disabled={(character.level ?? 1) <= 1}
                        aria-label="Diminuir nível"
                        className="touch-btn theme-btn-ghost flex h-7 w-7 items-center justify-center disabled:opacity-35"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={999}
                        value={character.level ?? 1}
                        onChange={(e) => {
                          const parsed = parseInt(e.target.value, 10);
                          if (!Number.isNaN(parsed)) {
                            setCharacter((prev) => ({
                              ...prev,
                              level: clamp(parsed, 1, 999),
                            }));
                          }
                        }}
                        aria-label="Valor do nível"
                        className="w-10 bg-transparent text-center font-mono text-sm font-bold tabular-nums outline-none"
                        style={{ color: 'var(--theme-text)' }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCharacter((prev) => ({
                            ...prev,
                            level: clamp((prev.level ?? 1) + 1, 1, 999),
                          }))
                        }
                        disabled={(character.level ?? 1) >= 999}
                        aria-label="Aumentar nível"
                        className="touch-btn theme-btn-ghost flex h-7 w-7 items-center justify-center disabled:opacity-35"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {!isReadOnly && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAppScreen('home')}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>Início</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFriendsModalOpen(true)}
                  aria-label="Abrir amigos e quem está online"
                  className="touch-btn theme-btn-ghost relative flex h-11 items-center gap-2 px-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Amigos</span>
                  {(onlineFriendsCount > 0 || pendingFriendRequests > 0) && (
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                      style={{
                        backgroundColor:
                          pendingFriendRequests > 0 ? '#ef4444' : '#10b981',
                      }}
                    >
                      {pendingFriendRequests > 0
                        ? pendingFriendRequests
                        : onlineFriendsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    handleOpenNotifications();
                  }}
                  aria-label="Abrir notificações e eventos"
                  className="touch-btn theme-btn-ghost relative flex h-11 w-11 items-center justify-center transition-transform active:scale-[0.97]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAppScreen('chats')}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chats</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    setSoundboardOpen(true);
                  }}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  {soundPrefs.enabled ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Sons</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleInvitePlayers()}
                  className="touch-btn theme-btn-primary flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Convidar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPartyModalOpen(true)}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  {user && activePartyId ? (
                    <Radio
                      className="h-4 w-4"
                      style={{ color: 'var(--theme-accent-text)' }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Users className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{user && activePartyId ? 'Ao vivo' : 'Grupo'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatsModalOpen(true)}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Módulos</span>
                </button>

                <button
                  type="button"
                  onClick={() => openPersonalModal('font')}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <Type className="h-4 w-4" aria-hidden="true" />
                  <span>Som &amp; Fontes</span>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeModalOpen(true)}
                  className="touch-btn theme-btn-ghost flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
                >
                  <Palette className="h-4 w-4" aria-hidden="true" />
                  <span>Tema</span>
                </button>
              </div>
            )}
          </div>

          {/* Quiet unboxed summary line */}
          <div
            className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <span className="font-mono font-semibold tabular-nums">
              Nível {activeCharacter.level ?? 1}
            </span>
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            <span
              className="font-semibold"
              style={{ color: activeConditionMeta.color }}
            >
              {activeConditionMeta.label}
            </span>
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            {activeUniverse === 'yellowjackets' ? (
              (() => {
                const safeSav = sanitizeSavagery(activeCharacter.savagery);
                const savStage = getYjSavageryStage(safeSav);
                return (
                  <span
                    className="font-mono font-semibold tabular-nums"
                    style={{ color: savStage.color }}
                  >
                    Selvageria {safeSav}% ({savStage.title})
                  </span>
                );
              })()
            ) : (
              <span
                className="font-mono tabular-nums"
                style={{
                  color:
                    activePossession > 0
                      ? activePossessionMeta.color
                      : 'var(--theme-text-muted)',
                }}
              >
                Possessão {activePossession}/5
              </span>
            )}
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Vida {activeCharacter.hp.current}/{activeCharacter.hp.max}
              {(activeCharacter.shield ?? 0) > 0 && (
                <span className="ml-1 text-sky-400">
                  (+{activeCharacter.shield} Esc.)
                </span>
              )}
            </span>
            {activeShowMana && (
              <>
                <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Mana {activeCharacter.mana.current}/{activeCharacter.mana.max}
                </span>
              </>
            )}
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Estamina {activeCharacter.stamina.current}/{activeCharacter.stamina.max}
            </span>
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Peso {formatWeight(totalWeight)}/{formatWeight(activeCharacter.inventory.maxWeight)} kg
            </span>
            <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
              ·
            </span>
            <span>{activePreset.name}</span>
            {!isReadOnly && (
              <>
                <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {user && activePartyId
                    ? syncStatus === 'syncing'
                      ? 'Sincronizando...'
                      : syncStatus === 'error'
                        ? 'Salvo local (erro ao sincronizar)'
                        : 'Salvo ao vivo'
                    : saveMessage}
                </span>
              </>
            )}
          </div>
        </header>

        <main className="mt-6 space-y-5 sm:space-y-6">
          {/* GM Lobby Roster (up to 12) & Turn-based Dice Control */}
          {!isReadOnly && (
            <GmLobbyBar
              roster={roster}
              activeCharId={activeRosterEntry.id}
              viewers={viewers}
              isLive={Boolean(user && activePartyId)}
              lobbyOpen={ownerLiveParty ? ownerLiveParty.lobbyOpen !== false : true}
              isGlobalAdmin={isGlobalAdmin}
              currentUserId={user?.uid ?? null}
              skillCheckConfig={skillCheckConfig}
              skillCheckResults={skillCheckResults}
              diceRollResults={diceRollResults}
              timerRunning={Boolean(ownerLiveParty?.timerRunning)}
              closingSession={closingSession}
              diceActivePlayerId={ownerLiveParty?.diceActivePlayerId ?? ''}
              diceActivePlayerName={ownerLiveParty?.diceActivePlayerName ?? ''}
              diceStatus={ownerLiveParty?.diceStatus ?? 'idle'}
              diceLastExpression={ownerLiveParty?.diceLastExpression ?? ''}
              diceLastTotal={ownerLiveParty?.diceLastTotal ?? 0}
              diceLastBy={ownerLiveParty?.diceLastBy ?? ''}
              diceLastFlag={ownerLiveParty?.diceLastFlag ?? ''}
              onSelectCharacter={setActiveCharId}
              onAddCharacter={handleAddCharacter}
              onRemoveCharacter={handleRemoveCharacter}
              onAssignPlayer={handleAssignPlayer}
              onGrantDiceTurn={(v) => void handleGrantDiceTurn(v)}
              onEndDiceTurn={() => void handleEndDiceTurn()}
              onRemoveViewer={
                isGlobalAdmin
                  ? (v) => void handleRemoveViewer(v.viewerId, v.seatNumber)
                  : undefined
              }
              onStartTimer={isGlobalAdmin ? handleStartTimer : undefined}
              onStopTimer={isGlobalAdmin ? handleStopTimer : undefined}
              onUpdateSkillCheckConfig={
                isGlobalAdmin ? handleUpdateSkillCheckConfig : undefined
              }
              onTriggerSkillCheck={
                isGlobalAdmin ? handleTriggerSkillCheck : undefined
              }
              onTriggerTugDuel={
                isGlobalAdmin ? handleTriggerTugDuel : undefined
              }
              onTestSkillCheck={isGlobalAdmin ? handleTestSkillCheck : undefined}
              onDeleteSkillCheckResult={
                isGlobalAdmin ? handleDeleteSkillCheckResult : undefined
              }
              onClearSkillCheckResults={
                isGlobalAdmin ? handleClearSkillCheckResults : undefined
              }
              onDeleteDiceRollResult={
                isGlobalAdmin ? handleDeleteDiceRollResult : undefined
              }
              onClearDiceRollResults={
                isGlobalAdmin ? handleClearDiceRollResults : undefined
              }
              onOpenLobbyPreview={() => setPreviewLobby(true)}
              onInvitePlayers={() => void handleInvitePlayers()}
              onOpenPartyModal={() => setPartyModalOpen(true)}
              onCloseSession={isGlobalAdmin ? () => void handleCloseSession() : undefined}
              onReopenSession={isGlobalAdmin ? () => void handleReopenSession() : undefined}
              onOpenPlayerProfile={openPlayerProfile}
            />
          )}

          {/* Primary Vital Meters: HP, Mana (optional), Estamina */}
          <div
            className={`grid grid-cols-1 gap-5 ${
              activeShowMana
                ? 'md:grid-cols-2 lg:grid-cols-3'
                : 'md:grid-cols-2'
            }`}
          >
            <StatMeter
              variant="hp"
              label="Vida (HP)"
              current={activeCharacter.hp.current}
              max={activeCharacter.hp.max}
              shield={activeCharacter.shield ?? 0}
              readOnly={isReadOnly}
              onChangeCurrent={(val) => updateMeterCurrent('hp', val)}
              onChangeMax={(val) => updateMeterMax('hp', val)}
              onAdjust={(delta) => adjustMeter('hp', delta)}
              onChangeShield={handleChangeShield}
              onAdjustShield={handleAdjustShield}
              onHpEffect={triggerHpVignette}
            />

            {activeShowMana && (
              <StatMeter
                variant="mana"
                label="Mana (Energia)"
                current={activeCharacter.mana.current}
                max={activeCharacter.mana.max}
                readOnly={isReadOnly}
                onChangeCurrent={(val) => updateMeterCurrent('mana', val)}
                onChangeMax={(val) => updateMeterMax('mana', val)}
                onAdjust={(delta) => adjustMeter('mana', delta)}
              />
            )}

            <div className={activeShowMana ? 'md:col-span-2 lg:col-span-1' : ''}>
              <StatMeter
                variant="stamina"
                label="Estamina"
                current={activeCharacter.stamina.current}
                max={activeCharacter.stamina.max}
                readOnly={isReadOnly}
                onChangeCurrent={(val) => updateMeterCurrent('stamina', val)}
                onChangeMax={(val) => updateMeterMax('stamina', val)}
                onAdjust={(delta) => adjustMeter('stamina', delta)}
              />
            </div>
          </div>

          {/* Character Status, Economy (Dinheiro/Fama) & Possession Level (0..5) */}
          <StatusPanel
            condition={activeCondition}
            possessionLevel={activePossession}
            money={activeCharacter.money ?? 0}
            fame={activeCharacter.fame ?? 0}
            universe={activeUniverse}
            savagery={sanitizeSavagery(activeCharacter.savagery)}
            yjHierarchyRole={sanitizeYjHierarchyRole(activeCharacter.yjHierarchyRole)}
            canEditEconomy={isGlobalAdmin && !isReadOnly}
            readOnly={isReadOnly}
            onChangeCondition={handleChangeCondition}
            onChangePossessionLevel={handleChangePossessionLevel}
            onChangeEconomy={handleChangeActiveEconomy}
            onChangeSavagery={handleChangeSavagery}
            onChangeYjHierarchyRole={handleChangeYjHierarchyRole}
          />

          {/* Editable Attributes & Skills Panel */}
          <AttributesPanel
            attributes={activeCharacter.attributes ?? []}
            skills={activeCharacter.skills ?? []}
            universe={activeUniverse}
            isAdmin={isGlobalAdmin}
            yjClassId={sanitizeYjClassId(activeCharacter.yjClassId)}
            readOnly={isReadOnly}
            onSaveAttribute={handleSaveAttribute}
            onUpdateValue={handleUpdateAttributeValue}
            onRemoveAttribute={handleRemoveAttribute}
            onSaveSkill={handleSaveSkill}
            onUpdateSkillValue={handleUpdateSkillValue}
            onRemoveSkill={handleRemoveSkill}
            onEnsureYjDefaults={
              activeUniverse === 'yellowjackets' && isGlobalAdmin
                ? handleEnsureYjDefaults
                : undefined
            }
          />

          {/* Survival Trackers (Fome & Sede) + Quick Action (Descanso Longo) */}
          {(hasSurvivalVisible || !isReadOnly) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {hasSurvivalVisible && (
                <div className={isReadOnly ? 'lg:col-span-12' : 'lg:col-span-8'}>
                  <SurvivalPanel
                    hunger={activeCharacter.hunger}
                    thirst={activeCharacter.thirst}
                    showHunger={activeShowHunger}
                    showThirst={activeShowThirst}
                    readOnly={isReadOnly}
                    onChangeCurrent={(key, val) => updateMeterCurrent(key, val)}
                    onChangeMax={(key, val) => updateMeterMax(key, val)}
                    onAdjust={(key, delta) => adjustMeter(key, delta)}
                  />
                </div>
              )}

              {!isReadOnly && (
                <section
                  aria-label="Ações rápidas"
                  className={`theme-card flex flex-col justify-between gap-4 p-5 sm:p-6 ${
                    hasSurvivalVisible ? 'lg:col-span-4' : 'lg:col-span-12 sm:flex-row sm:items-center'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                      style={{
                        backgroundColor: 'var(--theme-accent-soft)',
                        color: 'var(--theme-accent-text)',
                      }}
                      aria-hidden="true"
                    >
                      <Moon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="theme-heading text-base font-bold">
                        Descanso Longo
                      </h2>
                      <p
                        className="mt-0.5 text-sm"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {isAlreadyFull
                          ? activeShowMana
                            ? 'Vida, Mana e Estamina já estão no máximo.'
                            : 'Vida e Estamina já estão no máximo.'
                          : activeShowMana
                            ? 'Restaura Vida, Mana e Estamina ao valor máximo.'
                            : 'Restaura Vida e Estamina ao valor máximo.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRestModalOpen(true)}
                    disabled={isAlreadyFull}
                    className={`touch-btn theme-btn-primary flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98] ${
                      hasSurvivalVisible ? 'w-full' : 'w-full sm:w-auto shrink-0'
                    }`}
                  >
                    <Moon className="h-4 w-4" aria-hidden="true" />
                    {isAlreadyFull ? 'Pontos cheios' : 'Descanso Longo'}
                  </button>
                </section>
              )}
            </div>
          )}

          {/* Items/Spells & Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <InventoryPanel
                items={activeCharacter.inventory.items}
                spells={activeCharacter.spells}
                maxWeight={activeCharacter.inventory.maxWeight}
                manaCurrent={activeCharacter.mana.current}
                manaMax={activeCharacter.mana.max}
                showMana={activeShowMana}
                readOnly={isReadOnly}
                onChangeMaxWeight={handleChangeMaxWeight}
                onSaveItem={handleSaveItem}
                onUpdateQuantity={handleUpdateItemQuantity}
                onRemoveItem={handleRemoveItem}
                onSaveSpell={handleSaveSpell}
                onCastSpell={handleCastSpell}
                onRemoveSpell={handleRemoveSpell}
              />
            </div>

            <div className="lg:col-span-5">
              <NotesPanel
                notes={activeCharacter.notes}
                readOnly={isReadOnly}
                onChange={(notes) => setCharacter((prev) => ({ ...prev, notes }))}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      {!isReadOnly && (
        <>
          <LongRestModal
            open={restModalOpen}
            hpCurrent={character.hp.current}
            hpMax={character.hp.max}
            manaCurrent={character.mana.current}
            manaMax={character.mana.max}
            staminaCurrent={character.stamina.current}
            staminaMax={character.stamina.max}
            showMana={activeShowMana}
            showHunger={activeShowHunger}
            showThirst={activeShowThirst}
            onConfirm={handleConfirmLongRest}
            onCancel={() => setRestModalOpen(false)}
          />

          <StatsConfigModal
            open={statsModalOpen}
            enabledStats={{
              mana: activeShowMana,
              hunger: activeShowHunger,
              thirst: activeShowThirst,
            }}
            onToggleStat={handleToggleStat}
            onClose={() => setStatsModalOpen(false)}
          />

          <ThemeModal
            open={themeModalOpen}
            theme={character.theme}
            avatar={activeAvatar}
            onSelectTheme={handleSelectTheme}
            onChangeAccent={handleChangeAccent}
            onChangeAvatar={handleChangeAvatar}
            onClose={() => setThemeModalOpen(false)}
          />

          <PartyModal
            open={partyModalOpen}
            user={user}
            authReady={authReady}
            activePartyId={activePartyId}
            lobbyOpen={ownerLiveParty ? ownerLiveParty.lobbyOpen !== false : true}
            groupName={groupName}
            viewers={viewers}
            syncStatus={syncStatus}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onChangeGroupName={setGroupName}
            onCreateLiveParty={handleCreateLiveParty}
            onShareInvite={handleInvitePlayers}
            onCloseSession={isGlobalAdmin ? handleCloseSession : undefined}
            onReopenSession={isGlobalAdmin ? handleReopenSession : undefined}
            onDisconnectParty={handleDisconnectParty}
            onDeleteLiveParty={handleDeleteLiveParty}
            onJoinByCode={handleJoinByCode}
            onRemoveViewer={handleRemoveViewer}
            onOpenPreview={() => setPreviewViewer(true)}
            onClose={() => setPartyModalOpen(false)}
          />
        </>
      )}

      {/* Floating quick-access Dice Roller button */}
      <button
        type="button"
        onClick={() => setDiceModalOpen(true)}
        aria-label="Abrir rolador de dados"
        className="touch-btn theme-btn-primary fixed right-5 bottom-5 z-30 flex h-14 items-center gap-2 rounded-full px-5 text-sm font-bold shadow-lg transition-transform active:scale-95"
      >
        <Dices className="h-5 w-5" aria-hidden="true" />
        <span>Dados</span>
      </button>

      <AmbientRainOverlay
        rainActive={effectiveRain}
        lightningFlashKey={lightningFlashKey}
        warmFlashKey={warmFlashKey}
        jumpscareFlashKey={jumpscareFlashKey}
        screenEffect={effectiveScreenEffect}
      />

      {!isReadOnly && (
        <SoundboardModal
          open={soundboardOpen}
          isLive={Boolean(user && activePartyId)}
          ambientState={ambientState}
          activeMusic={effectiveMusic}
          activeScreenEffect={effectiveScreenEffect}
          onToggleAmbient={handleToggleAmbient}
          onStopAllAmbient={handleStopAllAmbient}
          onSelectMusic={handleSelectMusic}
          onSelectScreenEffect={handleSelectScreenEffect}
          onTriggerSfx={handleTriggerSfx}
          onClose={() => setSoundboardOpen(false)}
        />
      )}

      <NotificationsModal
        open={notificationsModalOpen}
        currentUserId={user?.uid ?? null}
        isOwner={isGlobalAdmin}
        hasActiveParty={Boolean(effectivePartyId)}
        partyNotifications={notifications}
        globalNotifications={globalNotifications}
        onSignIn={() => void handleSignIn()}
        onCreateNotification={handleCreateNotification}
        onDeleteNotification={handleDeleteNotification}
        onClose={() => setNotificationsModalOpen(false)}
      />

      <FriendsModal
        open={friendsModalOpen}
        currentUserId={user?.uid ?? null}
        myFriendCode={myFriendCode}
        requests={friendRequests}
        friendProfiles={friendProfiles}
        onSignIn={() => void handleSignIn()}
        onAddByCode={handleAddFriendByCode}
        onAcceptRequest={handleAcceptFriend}
        onRemoveRequest={handleRemoveFriend}
        onCopyCode={() => void handleCopyFriendCode()}
        onStartChatWithFriend={(uid, name) => void handleStartChatWithFriend(uid, name)}
        onClose={() => setFriendsModalOpen(false)}
      />

      <PersonalBackgroundModal
        open={bgModalOpen}
        initialTab={bgModalTab}
        settings={personalBg}
        fontId={fontId}
        soundPrefs={soundPrefs}
        hasTableBackground={Boolean(activeCharacter.theme?.backgroundImage)}
        onChange={setPersonalBg}
        onChangeFont={setFontId}
        onChangeSound={setSoundPrefs}
        onClose={() => setBgModalOpen(false)}
      />

      <DiceRollerModal
        open={diceModalOpen}
        onRollComplete={isGlobalAdmin && user ? handleOwnerRollComplete : undefined}
        onClose={() => setDiceModalOpen(false)}
      />

      <AccountProfileModal
        open={accountModalOpen}
        user={user}
        isGlobalAdmin={isGlobalAdmin}
        userProfile={userProfile}
        onClose={() => setAccountModalOpen(false)}
        onNotify={showToast}
      />

      {playerProfileModalEl}

      <LiveEventCardOverlay
        card={activeLiveEventCard}
        onDismiss={() => setActiveLiveEventCard(null)}
      />

      <SkillCheckOverlay
        activeCheck={activeSkillCheck}
        onResolve={handleResolveSkillCheck}
        onCompleteDisplay={() => setActiveSkillCheck(null)}
      />

      <TugOfWarOverlay
        duel={activeTugDuel}
        currentUserId={user?.uid ?? null}
        onSendTaps={handleSendTugTaps}
        onResolveDuelParticipant={handleResolveTugDuelParticipant}
        onCompleteDisplay={() => setActiveTugDuel(null)}
      />

      <SkillCheckBroadcastBanner
        results={broadcastSkillResults}
        currentUserId={user?.uid ?? null}
        onDismiss={() => setBroadcastSkillResults([])}
      />

      <DiceBroadcastBanner
        results={broadcastDiceResults}
        currentUserId={user?.uid ?? null}
        onDismiss={() => setBroadcastDiceResults([])}
      />

      <SessionTimerBanner
        timerDurationSec={ownerLiveParty?.timerDurationSec}
        timerEndsAtMs={ownerLiveParty?.timerEndsAtMs}
        timerRunning={ownerLiveParty?.timerRunning}
        timerSeq={ownerLiveParty?.timerSeq}
      />

      {/* Ephemeral confirmation toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-sheet-up theme-card pointer-events-none fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 px-4 py-2.5 text-sm font-medium whitespace-nowrap"
          style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
