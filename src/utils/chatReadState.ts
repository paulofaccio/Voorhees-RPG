import {
  DirectChatDoc,
  GlobalChatMessageDoc,
  PartyChatDoc,
} from '../services/partyService';

export interface ChatReadState {
  initializedAtMs: number;
  globalLastSeenMs: number;
  threads: Record<string, number>;
}

const STORAGE_PREFIX = 'ficha_chat_read_v1_';

function storageKey(uid: string): string {
  return `${STORAGE_PREFIX}${uid}`;
}

export function loadChatReadState(uid: string | null): ChatReadState {
  const now = Date.now();
  if (!uid) {
    return {
      initializedAtMs: now,
      globalLastSeenMs: now,
      threads: {},
    };
  }
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ChatReadState>;
      if (
        typeof parsed.initializedAtMs === 'number' &&
        typeof parsed.globalLastSeenMs === 'number'
      ) {
        return {
          initializedAtMs: parsed.initializedAtMs,
          globalLastSeenMs: parsed.globalLastSeenMs,
          threads:
            parsed.threads && typeof parsed.threads === 'object'
              ? parsed.threads
              : {},
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const fresh: ChatReadState = {
    initializedAtMs: now,
    globalLastSeenMs: now,
    threads: {},
  };
  saveChatReadState(uid, fresh);
  return fresh;
}

export function saveChatReadState(uid: string | null, state: ChatReadState): void {
  if (!uid) return;
  try {
    window.localStorage.setItem(storageKey(uid), JSON.stringify(state));
  } catch {
    // Ignore quota/storage write errors
  }
}

export function getThreadKey(scope: 'direct' | 'party', chatId: string): string {
  return `${scope}:${chatId}`;
}

export function isThreadUnread(
  chat: Pick<
    DirectChatDoc | PartyChatDoc,
    'id' | 'lastMessageText' | 'lastMessageSenderName' | 'lastMessageSenderId' | 'lastMessageAt'
  >,
  scope: 'direct' | 'party',
  currentUserId: string | null,
  currentUserName: string | null,
  readState: ChatReadState,
): boolean {
  if (!currentUserId) return false;
  if (!chat.lastMessageText || !chat.lastMessageText.trim()) return false;

  if (chat.lastMessageSenderId) {
    if (chat.lastMessageSenderId === currentUserId) return false;
  } else if (
    currentUserName &&
    chat.lastMessageSenderName &&
    chat.lastMessageSenderName.trim().toLowerCase() ===
      currentUserName.trim().toLowerCase()
  ) {
    return false;
  }

  const lastAtMs = chat.lastMessageAt?.toMillis?.() ?? 0;
  if (!lastAtMs) return false;

  const key = getThreadKey(scope, chat.id);
  const seenMs = Math.max(
    readState.threads[key] ?? 0,
    readState.initializedAtMs,
  );
  return lastAtMs > seenMs;
}

export function countUnreadGlobalMessages(
  messages: GlobalChatMessageDoc[],
  currentUserId: string | null,
  readState: ChatReadState,
): number {
  if (!currentUserId || messages.length === 0) return 0;
  const seenMs = Math.max(readState.globalLastSeenMs, readState.initializedAtMs);
  let count = 0;
  for (const msg of messages) {
    if (msg.senderUid === currentUserId) continue;
    const msgMs = msg.createdAt?.toMillis?.() ?? 0;
    if (msgMs > seenMs) {
      count += 1;
    }
  }
  return count;
}
