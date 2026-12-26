import type { HomeConfigDoc, PreLobbySlideDoc } from '../services/partyService';

const HOME_CONFIG_CACHE_KEY = 'rpg_home_config_cache_v1';
const IDB_NAME = 'rpg_prelobby_media_db_v1';
const IDB_STORE = 'prelobby_slides';
const IDB_KEY = 'active_slides';

export interface CachedPreLobbySlide {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

export function loadCachedHomeConfig(): HomeConfigDoc | null {
  try {
    const raw = window.localStorage.getItem(HOME_CONFIG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<HomeConfigDoc> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      bgMode: parsed.bgMode ?? 'default',
      presetId: typeof parsed.presetId === 'string' ? parsed.presetId : '',
      bgImage: typeof parsed.bgImage === 'string' ? parsed.bgImage : '',
      bgOverlay: typeof parsed.bgOverlay === 'number' ? parsed.bgOverlay : 42,
      preLobbyBgMode: parsed.preLobbyBgMode ?? 'default',
      preLobbyPresetId:
        typeof parsed.preLobbyPresetId === 'string' ? parsed.preLobbyPresetId : '',
      preLobbyBgImage:
        typeof parsed.preLobbyBgImage === 'string' ? parsed.preLobbyBgImage : '',
      preLobbyBgOverlay:
        typeof parsed.preLobbyBgOverlay === 'number' ? parsed.preLobbyBgOverlay : 48,
      preLobbyEffect: parsed.preLobbyEffect ?? 'none',
      preLobbySlideDurationSec:
        typeof parsed.preLobbySlideDurationSec === 'number'
          ? parsed.preLobbySlideDurationSec
          : 15,
      preLobbySlideCount:
        typeof parsed.preLobbySlideCount === 'number' ? parsed.preLobbySlideCount : 0,
      activePartyId:
        typeof parsed.activePartyId === 'string' ? parsed.activePartyId : '',
      activePartyName:
        typeof parsed.activePartyName === 'string' ? parsed.activePartyName : '',
      activeLobbyOpen:
        typeof parsed.activeLobbyOpen === 'boolean' ? parsed.activeLobbyOpen : true,
      screamBgMode: parsed.screamBgMode ?? 'default',
      screamPresetId:
        typeof parsed.screamPresetId === 'string' ? parsed.screamPresetId : '',
      screamBgImage:
        typeof parsed.screamBgImage === 'string' ? parsed.screamBgImage : '',
      screamBgOverlay:
        typeof parsed.screamBgOverlay === 'number' ? parsed.screamBgOverlay : 50,
      screamActivePartyId:
        typeof parsed.screamActivePartyId === 'string'
          ? parsed.screamActivePartyId
          : '',
      screamActivePartyName:
        typeof parsed.screamActivePartyName === 'string'
          ? parsed.screamActivePartyName
          : '',
      screamActiveLobbyOpen:
        typeof parsed.screamActiveLobbyOpen === 'boolean'
          ? parsed.screamActiveLobbyOpen
          : true,
      activeCidadeRoomId:
        typeof parsed.activeCidadeRoomId === 'string'
          ? parsed.activeCidadeRoomId
          : '',
      activeCidadeOpen:
        typeof parsed.activeCidadeOpen === 'boolean' ? parsed.activeCidadeOpen : false,
      voorheesBio: typeof parsed.voorheesBio === 'string' ? parsed.voorheesBio : '',
      voorheesSocials: Array.isArray(parsed.voorheesSocials)
        ? parsed.voorheesSocials
        : [],
      worldEscolaCoverImage:
        typeof parsed.worldEscolaCoverImage === 'string'
          ? parsed.worldEscolaCoverImage
          : '',
      worldScreamCoverImage:
        typeof parsed.worldScreamCoverImage === 'string'
          ? parsed.worldScreamCoverImage
          : '',
      worldWitchCoverImage:
        typeof parsed.worldWitchCoverImage === 'string'
          ? parsed.worldWitchCoverImage
          : '',
      worldCidadeCoverImage:
        typeof parsed.worldCidadeCoverImage === 'string'
          ? parsed.worldCidadeCoverImage
          : '',
      worldYellowjacketsCoverImage:
        typeof parsed.worldYellowjacketsCoverImage === 'string'
          ? parsed.worldYellowjacketsCoverImage
          : '',
      yellowjacketsUnlocked:
        typeof parsed.yellowjacketsUnlocked === 'boolean'
          ? parsed.yellowjacketsUnlocked
          : false,
      yellowjacketsBgMode: parsed.yellowjacketsBgMode ?? 'default',
      yellowjacketsPresetId:
        typeof parsed.yellowjacketsPresetId === 'string'
          ? parsed.yellowjacketsPresetId
          : '',
      yellowjacketsBgImage:
        typeof parsed.yellowjacketsBgImage === 'string'
          ? parsed.yellowjacketsBgImage
          : '',
      yellowjacketsBgOverlay:
        typeof parsed.yellowjacketsBgOverlay === 'number'
          ? parsed.yellowjacketsBgOverlay
          : 50,
      yellowjacketsActivePartyId:
        typeof parsed.yellowjacketsActivePartyId === 'string'
          ? parsed.yellowjacketsActivePartyId
          : '',
      yellowjacketsActivePartyName:
        typeof parsed.yellowjacketsActivePartyName === 'string'
          ? parsed.yellowjacketsActivePartyName
          : '',
      yellowjacketsActiveLobbyOpen:
        typeof parsed.yellowjacketsActiveLobbyOpen === 'boolean'
          ? parsed.yellowjacketsActiveLobbyOpen
          : true,
      updatedByName:
        typeof parsed.updatedByName === 'string' ? parsed.updatedByName : 'Admin',
    };
  } catch {
    return null;
  }
}

export function saveCachedHomeConfig(config: HomeConfigDoc): void {
  const { updatedAt: _ignored, ...serializable } = config;
  try {
    window.localStorage.setItem(HOME_CONFIG_CACHE_KEY, JSON.stringify(serializable));
  } catch {
    // Fallback without large base64 data URLs if localStorage quota is tight
    try {
      const compact: HomeConfigDoc = {
        ...serializable,
        bgImage: serializable.bgImage.startsWith('data:') ? '' : serializable.bgImage,
        preLobbyBgImage: serializable.preLobbyBgImage?.startsWith('data:')
          ? ''
          : serializable.preLobbyBgImage,
        screamBgImage: serializable.screamBgImage?.startsWith('data:')
          ? ''
          : serializable.screamBgImage,
        yellowjacketsBgImage: serializable.yellowjacketsBgImage?.startsWith('data:')
          ? ''
          : serializable.yellowjacketsBgImage,
        worldEscolaCoverImage: serializable.worldEscolaCoverImage?.startsWith('data:')
          ? ''
          : serializable.worldEscolaCoverImage,
        worldScreamCoverImage: serializable.worldScreamCoverImage?.startsWith('data:')
          ? ''
          : serializable.worldScreamCoverImage,
        worldWitchCoverImage: serializable.worldWitchCoverImage?.startsWith('data:')
          ? ''
          : serializable.worldWitchCoverImage,
        worldCidadeCoverImage: serializable.worldCidadeCoverImage?.startsWith('data:')
          ? ''
          : serializable.worldCidadeCoverImage,
        worldYellowjacketsCoverImage: serializable.worldYellowjacketsCoverImage?.startsWith('data:')
          ? ''
          : serializable.worldYellowjacketsCoverImage,
      };
      window.localStorage.setItem(HOME_CONFIG_CACHE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }
}

function openSlidesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

export async function loadCachedPreLobbySlides(): Promise<CachedPreLobbySlide[]> {
  try {
    const db = await openSlidesDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const raw = req.result;
        if (!Array.isArray(raw)) {
          resolve([]);
          return;
        }
        const cleaned = raw
          .filter(
            (item): item is CachedPreLobbySlide =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.imageUrl === 'string' &&
              item.imageUrl.length > 0 &&
              typeof item.sortOrder === 'number',
          )
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .slice(0, 10);
        resolve(cleaned);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveCachedPreLobbySlides(
  slides: Array<Pick<PreLobbySlideDoc, 'id' | 'imageUrl' | 'sortOrder'>>,
): Promise<void> {
  try {
    const db = await openSlidesDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const clean: CachedPreLobbySlide[] = slides.slice(0, 10).map((s, idx) => ({
        id: s.id,
        imageUrl: s.imageUrl,
        sortOrder: typeof s.sortOrder === 'number' ? s.sortOrder : idx,
      }));
      store.put(clean, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore cache write errors
  }
}
