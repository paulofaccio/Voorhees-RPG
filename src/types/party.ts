import { CharacterState, createLocalId } from './character';

export interface PartyMember {
  id: string;
  name: string;
  addedAt: number;
}

export interface PartyState {
  groupName: string;
  members: PartyMember[];
}

export const PARTY_STORAGE_KEY = 'rpg_status_party_v1';

export const DEFAULT_PARTY: PartyState = {
  groupName: '',
  members: [],
};

export function loadPartyState(): PartyState {
  try {
    const raw = window.localStorage.getItem(PARTY_STORAGE_KEY);
    if (!raw) return DEFAULT_PARTY;
    const parsed = JSON.parse(raw) as Partial<PartyState>;
    const groupName = typeof parsed.groupName === 'string' ? parsed.groupName : '';
    const members: PartyMember[] = Array.isArray(parsed.members)
      ? parsed.members
          .filter(
            (m): m is PartyMember =>
              !!m && typeof m === 'object' && typeof m.name === 'string' && m.name.trim().length > 0,
          )
          .map((m) => ({
            id: typeof m.id === 'string' && m.id ? m.id : createLocalId('member'),
            name: m.name.trim(),
            addedAt: typeof m.addedAt === 'number' ? m.addedAt : Date.now(),
          }))
      : [];
    return { groupName, members };
  } catch {
    return DEFAULT_PARTY;
  }
}

export function savePartyState(party: PartyState): boolean {
  try {
    window.localStorage.setItem(PARTY_STORAGE_KEY, JSON.stringify(party));
    return true;
  } catch {
    return false;
  }
}

export interface SharedSnapshotPayload {
  partyName: string;
  exportedAt: number;
  character: CharacterState;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Generates a shareable read-only snapshot link (#consulta=...) that strips
 * heavy photo data URLs so the URL remains compact and fast to share.
 */
export function buildReadOnlyShareLink(
  character: CharacterState,
  partyName: string,
): string {
  const lightCharacter: CharacterState = {
    ...character,
    inventory: {
      ...character.inventory,
      items: character.inventory.items.map((item) => {
        const keepPhoto =
          item.visualType === 'photo' &&
          !!item.photoDataUrl &&
          item.photoDataUrl.startsWith('/src/assets/images/');
        return {
          ...item,
          visualType: keepPhoto ? 'photo' : 'icon',
          photoDataUrl: keepPhoto ? item.photoDataUrl : null,
        };
      }),
    },
    spells: character.spells.map((spell) => {
      const keepPhoto =
        spell.visualType === 'photo' &&
        !!spell.photoDataUrl &&
        spell.photoDataUrl.startsWith('/src/assets/images/');
      return {
        ...spell,
        visualType: keepPhoto ? 'photo' : 'icon',
        photoDataUrl: keepPhoto ? spell.photoDataUrl : null,
      };
    }),
  };

  const payload: SharedSnapshotPayload = {
    partyName: partyName.trim() || 'Grupo de RPG',
    exportedAt: Date.now(),
    character: lightCharacter,
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const baseUrl = window.location.href.split('#')[0];
  return `${baseUrl}#consulta=${encoded}`;
}

export function parseReadOnlySnapshotFromHash(): SharedSnapshotPayload | null {
  try {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#consulta=')) return null;
    const encoded = hash.slice('#consulta='.length);
    if (!encoded) return null;
    const json = fromBase64Url(encoded);
    const parsed = JSON.parse(json) as Partial<SharedSnapshotPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.character) return null;
    return {
      partyName:
        typeof parsed.partyName === 'string' && parsed.partyName.trim()
          ? parsed.partyName.trim()
          : 'Grupo de RPG',
      exportedAt:
        typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
      character: parsed.character,
    };
  } catch {
    return null;
  }
}
