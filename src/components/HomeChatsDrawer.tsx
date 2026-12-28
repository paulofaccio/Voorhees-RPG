import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Hammer,
  Handshake,
  LogIn,
  MessageCircle,
  ScrollText,
  Send,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DirectChatDoc,
  FriendRequestDoc,
  GlobalChatMessageDoc,
  LiveViewer,
  PartyChatDoc,
  PartyTimelineEntryDoc,
  UserPresenceProfile,
  safeHexColorOptional,
  safeProfilePhotoUrl,
} from '../services/partyService';
import { ChatReadState } from '../utils/chatReadState';
import { ChatFriendOption, ChatHubView } from './ChatHubView';

export type HomeChatsDrawerTab = 'global' | 'private' | 'friends' | 'activity';

interface HomeChatsDrawerProps {
  open: boolean;
  initialTab?: HomeChatsDrawerTab;
  currentUserId: string | null;
  currentUserName: string;
  isGlobalAdmin: boolean;
  partyId: string | null;
  partyOwnerId: string;
  partyOwnerName: string;
  isOwnerOfParty: boolean;
  viewers: LiveViewer[];
  chats: PartyChatDoc[];
  directChats: DirectChatDoc[];
  friends: ChatFriendOption[];
  myFriendCode: string;
  friendRequests: FriendRequestDoc[];
  friendProfiles: Record<string, UserPresenceProfile>;
  chatProfiles?: Record<string, UserPresenceProfile>;
  readState?: ChatReadState;
  unreadGlobalCount?: number;
  unreadPrivateCount?: number;
  globalChatMessages: GlobalChatMessageDoc[];
  timelineEntries?: PartyTimelineEntryDoc[];
  activeDirectChatId: string | null;
  onClearActiveDirectChat: () => void;
  onMarkGlobalRead?: (latestMs?: number) => void;
  onMarkThreadRead?: (scope: 'direct' | 'party', chatId: string, lastAtMs?: number) => void;
  onSendGlobalChat: (text: string) => Promise<void>;
  onDeleteGlobalChat: (messageId: string) => Promise<void>;
  onOpenPlayerProfile: (uid: string, fallbackName: string) => void;
  onAddFriendByCode: (code: string) => Promise<void>;
  onAcceptFriend: (req: FriendRequestDoc) => Promise<void>;
  onRemoveFriend: (reqId: string) => Promise<void>;
  onCopyFriendCode: () => void;
  onStartChatWithFriend: (friendUid: string, friendName: string) => Promise<void> | void;
  onSignIn: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

function formatMessageTime(msg: GlobalChatMessageDoc): string {
  const date = msg.createdAt?.toDate ? msg.createdAt.toDate() : null;
  if (!date) return '';
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function isRecentlyOnline(profile?: UserPresenceProfile): boolean {
  if (!profile || !profile.isOnline) return false;
  const ms = profile.lastSeen?.toMillis ? profile.lastSeen.toMillis() : 0;
  if (!ms) return profile.isOnline;
  return Date.now() - ms < 5 * 60 * 1000;
}

export function HomeChatsDrawer({
  open,
  initialTab = 'global',
  currentUserId,
  currentUserName,
  isGlobalAdmin,
  partyId,
  partyOwnerId,
  partyOwnerName,
  isOwnerOfParty,
  viewers,
  chats,
  directChats,
  friends,
  myFriendCode,
  friendRequests,
  friendProfiles,
  chatProfiles = {},
  readState,
  unreadGlobalCount = 0,
  unreadPrivateCount = 0,
  globalChatMessages,
  timelineEntries = [],
  activeDirectChatId,
  onClearActiveDirectChat,
  onMarkGlobalRead,
  onMarkThreadRead,
  onSendGlobalChat,
  onDeleteGlobalChat,
  onOpenPlayerProfile,
  onAddFriendByCode,
  onAcceptFriend,
  onRemoveFriend,
  onCopyFriendCode,
  onStartChatWithFriend,
  onSignIn,
  onNotify,
  onClose,
}: HomeChatsDrawerProps) {
  const [tab, setTab] = useState<HomeChatsDrawerTab>(initialTab);
  const [globalDraft, setGlobalDraft] = useState('');
  const [sendingGlobal, setSendingGlobal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [friendSubTab, setFriendSubTab] = useState<'online' | 'all' | 'requests'>('online');
  const [activityFilter, setActivityFilter] = useState<'all' | 'crafts' | 'donations'>('all');
  const [codeDraft, setCodeDraft] = useState('');
  const [addingFriend, setAddingFriend] = useState(false);
  const globalFeedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (open && activeDirectChatId) {
      setTab('private');
    }
  }, [open, activeDirectChatId]);

  useEffect(() => {
    if (!open || tab !== 'global' || !currentUserId || !onMarkGlobalRead) return;
    const latestMs = globalChatMessages.reduce((max, msg) => {
      const ms = msg.createdAt?.toMillis?.() ?? 0;
      return ms > max ? ms : max;
    }, 0);
    onMarkGlobalRead(Math.max(Date.now(), latestMs));
  }, [open, tab, currentUserId, globalChatMessages, onMarkGlobalRead]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || tab !== 'global' || !globalFeedRef.current) return;
    globalFeedRef.current.scrollTop = globalFeedRef.current.scrollHeight;
  }, [open, tab, globalChatMessages.length]);

  if (!open) return null;

  const acceptedFriends = friendRequests.filter((r) => r.status === 'accepted');
  const incomingPending = friendRequests.filter(
    (r) => r.status === 'pending' && r.toUid === currentUserId,
  );
  const outgoingPending = friendRequests.filter(
    (r) => r.status === 'pending' && r.fromUid === currentUserId,
  );

  const friendsList = acceptedFriends.map((req) => {
    const isFromMe = req.fromUid === currentUserId;
    const uid = isFromMe ? req.toUid : req.fromUid;
    const fallbackName = isFromMe ? req.toName : req.fromName;
    const profile = friendProfiles[uid];
    const online = isRecentlyOnline(profile);
    return {
      reqId: req.id,
      uid,
      name: profile?.displayName || fallbackName,
      statusText: profile?.statusText || (online ? 'Online' : 'Offline'),
      avatarPhotoUrl: safeProfilePhotoUrl(profile?.avatarPhotoUrl),
      bio: profile?.bio || '',
      online,
    };
  });
  const onlineFriends = friendsList.filter((f) => f.online);

  const handleGlobalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = globalDraft.trim();
    if (!clean || !currentUserId || sendingGlobal) return;
    setSendingGlobal(true);
    try {
      await onSendGlobalChat(clean);
      setGlobalDraft('');
    } finally {
      setSendingGlobal(false);
    }
  };

  const handleFriendAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeDraft.trim().toUpperCase();
    if (cleaned.length < 4 || addingFriend) return;
    setAddingFriend(true);
    try {
      await onAddFriendByCode(cleaned);
      setCodeDraft('');
    } finally {
      setAddingFriend(false);
    }
  };

  const handleOpenFriendChat = async (uid: string, name: string) => {
    await onStartChatWithFriend(uid, name);
    setTab('private');
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[55] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chats-drawer-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="animate-drawer-in relative flex h-dvh w-full max-w-lg flex-col border-l p-4 sm:p-5 pb-safe"
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: 'var(--theme-border-strong)',
          boxShadow: 'var(--theme-shadow-elevated)',
        }}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--theme-divider)' }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="chats-drawer-title" className="theme-heading text-lg font-bold truncate">
                Chats & Registros
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Chat Geral · Privados · Amigos · Registros
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar aba de chats"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] hover:bg-white/5"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Abas de conversa"
          className="mt-3 grid grid-cols-4 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'global'}
            onClick={() => setTab('global')}
            className="touch-btn flex min-h-[40px] items-center justify-center gap-1 rounded-[calc(var(--theme-radius-sm)-2px)] px-1.5 text-[11px] sm:text-xs font-bold transition-colors"
            style={
              tab === 'global'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-secondary)' }
            }
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Geral</span>
            {unreadGlobalCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold tabular-nums text-white">
                {unreadGlobalCount > 9 ? '9+' : unreadGlobalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'private'}
            onClick={() => setTab('private')}
            className="touch-btn flex min-h-[40px] items-center justify-center gap-1 rounded-[calc(var(--theme-radius-sm)-2px)] px-1.5 text-[11px] sm:text-xs font-bold transition-colors"
            style={
              tab === 'private'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-secondary)' }
            }
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Privados</span>
            {unreadPrivateCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold tabular-nums text-white">
                {unreadPrivateCount > 9 ? '9+' : unreadPrivateCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'friends'}
            onClick={() => setTab('friends')}
            className="touch-btn flex min-h-[40px] items-center justify-center gap-1 rounded-[calc(var(--theme-radius-sm)-2px)] px-1.5 text-[11px] sm:text-xs font-bold transition-colors"
            style={
              tab === 'friends'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-secondary)' }
            }
          >
            <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate tabular-nums">
              Amigos{incomingPending.length > 0 ? ` (${incomingPending.length})` : ''}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'activity'}
            onClick={() => setTab('activity')}
            className="touch-btn flex min-h-[40px] items-center justify-center gap-1 rounded-[calc(var(--theme-radius-sm)-2px)] px-1.5 text-[11px] sm:text-xs font-bold transition-colors"
            style={
              tab === 'activity'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-secondary)' }
            }
          >
            <ScrollText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate tabular-nums">Registros</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="mt-3 flex-1 min-h-0 flex flex-col overflow-hidden">
          {!currentUserId ? (
            <div className="theme-card-inset my-auto p-6 text-center space-y-3">
              <p className="text-sm font-semibold">
                Entre na sua conta para acessar os chats e amigos
              </p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Converse no Chat Geral do servidor, mande mensagens privadas e adicione amigos pelo código.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="touch-btn theme-btn-primary inline-flex h-11 items-center gap-2 px-5 text-xs font-bold"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Entrar / Criar Conta
              </button>
            </div>
          ) : tab === 'global' ? (
            <div className="flex flex-1 min-h-0 flex-col gap-3">
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Conversa aberta de todo o servidor · toque em um nome para ver o perfil
              </p>
              <div
                ref={globalFeedRef}
                className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1"
              >
                {globalChatMessages.length === 0 ? (
                  <div className="theme-card-inset p-6 text-center text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    Nenhuma mensagem ainda. Mande um oi para o servidor!
                  </div>
                ) : (
                  globalChatMessages.map((msg) => {
                    const isMine = msg.senderUid === currentUserId;
                    const canDelete = isMine || isGlobalAdmin;
                    const liveProfile = chatProfiles[msg.senderUid];
                    const accent =
                      safeHexColorOptional(liveProfile?.accentColor || msg.senderAccentColor) ||
                      'var(--theme-accent)';
                    const photo =
                      safeProfilePhotoUrl(liveProfile?.avatarPhotoUrl) ||
                      safeProfilePhotoUrl(msg.senderPhotoUrl);
                    const timeStr = formatMessageTime(msg);
                    const meta = [
                      liveProfile?.profileTitle || msg.senderTitle,
                      liveProfile?.characterClass || msg.senderClass,
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <div
                        key={msg.id}
                        className="theme-card-inset flex items-start gap-2.5 px-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenPlayerProfile(msg.senderUid, msg.senderName)}
                          title={`Ver perfil de ${msg.senderName}`}
                          className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
                          style={{
                            borderColor: accent,
                            backgroundColor: 'var(--theme-surface)',
                          }}
                        >
                          {photo ? (
                            <img
                              src={photo}
                              alt={msg.senderName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserIcon className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => onOpenPlayerProfile(msg.senderUid, msg.senderName)}
                                className="text-xs font-bold hover:underline truncate max-w-[160px] cursor-pointer"
                                style={{ color: accent }}
                              >
                                {msg.senderName}
                                {isMine ? ' (Você)' : ''}
                              </button>
                              {msg.isAdmin && (
                                <ShieldCheck
                                  className="h-3.5 w-3.5 shrink-0 text-amber-300"
                                  aria-label="Admin"
                                />
                              )}
                              {meta && (
                                <span
                                  className="text-[10px] truncate max-w-[160px]"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  · {meta}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {timeStr && (
                                <span
                                  className="font-mono text-[10px] tabular-nums"
                                  style={{ color: 'var(--theme-text-subtle)' }}
                                >
                                  {timeStr}
                                </span>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={deletingId === msg.id}
                                  onClick={async () => {
                                    setDeletingId(msg.id);
                                    try {
                                      await onDeleteGlobalChat(msg.id);
                                    } finally {
                                      setDeletingId((cur) => (cur === msg.id ? null : cur));
                                    }
                                  }}
                                  aria-label="Apagar mensagem"
                                  className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-red-500/15 text-zinc-400 hover:text-red-300 cursor-pointer disabled:opacity-40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="mt-1 text-xs sm:text-sm leading-relaxed break-words">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={(e) => void handleGlobalSubmit(e)} className="flex gap-2 pt-1">
                <input
                  type="text"
                  maxLength={400}
                  value={globalDraft}
                  onChange={(e) => setGlobalDraft(e.target.value)}
                  placeholder="Escreva no Chat Geral..."
                  aria-label="Mensagem no Chat Geral"
                  className="theme-input h-11 flex-1 px-3.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={sendingGlobal || !globalDraft.trim()}
                  className="touch-btn theme-btn-primary flex h-11 items-center gap-1.5 px-4 text-xs font-bold whitespace-nowrap disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {sendingGlobal ? '...' : 'Enviar'}
                </button>
              </form>
            </div>
          ) : tab === 'private' ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <ChatHubView
                compact
                partyId={partyId}
                partyOwnerId={partyOwnerId}
                partyOwnerName={partyOwnerName}
                currentUserId={currentUserId}
                currentUserName={currentUserName}
                isOwner={isOwnerOfParty}
                viewers={viewers}
                chats={chats}
                directChats={directChats}
                friends={friends}
                chatProfiles={chatProfiles}
                readState={readState}
                initialDirectChatId={activeDirectChatId}
                onClearInitialDirectChat={onClearActiveDirectChat}
                onMarkThreadRead={onMarkThreadRead}
                onOpenFriends={() => setTab('friends')}
                onNotify={onNotify}
                onBack={onClose}
              />
            </div>
          ) : tab === 'friends' ? (
            <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
              {/* My Friend Code */}
              <div className="theme-card-inset flex items-center justify-between gap-3 p-3.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                    Seu código de amigo
                  </p>
                  <p className="font-mono text-base font-bold tracking-widest mt-0.5">
                    {myFriendCode || '--------'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCopyFriendCode}
                  disabled={!myFriendCode}
                  className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold shrink-0 disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </button>
              </div>

              {/* Add by Code */}
              <form onSubmit={(e) => void handleFriendAddSubmit(e)} className="flex gap-2">
                <input
                  type="text"
                  maxLength={12}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                  placeholder="Digite o código do amigo..."
                  aria-label="Código do amigo"
                  className="theme-input h-11 flex-1 px-3 font-mono text-xs uppercase tracking-wider"
                />
                <button
                  type="submit"
                  disabled={addingFriend || codeDraft.trim().length < 4}
                  className="touch-btn theme-btn-primary flex h-11 items-center gap-1.5 px-4 text-xs font-bold whitespace-nowrap disabled:opacity-40"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {addingFriend ? '...' : 'Adicionar'}
                </button>
              </form>

              {/* Friend Sub-Tabs */}
              <div
                role="tablist"
                aria-label="Filtrar amigos"
                className="grid grid-cols-3 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
                style={{
                  backgroundColor: 'var(--theme-surface-inset)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                {(
                  [
                    { id: 'online', label: `Online (${onlineFriends.length})` },
                    { id: 'all', label: `Amigos (${friendsList.length})` },
                    {
                      id: 'requests',
                      label: `Pedidos${incomingPending.length > 0 ? ` (${incomingPending.length})` : ''}`,
                    },
                  ] as const
                ).map((sub) => {
                  const active = friendSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFriendSubTab(sub.id)}
                      className="touch-btn h-9 rounded-[calc(var(--theme-radius-sm)-2px)] px-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : { color: 'var(--theme-text-secondary)' }
                      }
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {friendSubTab === 'online' && (
                <div className="space-y-2">
                  {onlineFriends.length === 0 ? (
                    <div className="theme-card-inset p-5 text-center space-y-1">
                      <p className="text-sm font-semibold">Nenhum amigo online agora</p>
                      <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                        Quando seus amigos abrirem o app, aparecerão aqui.
                      </p>
                    </div>
                  ) : (
                    onlineFriends.map((f) => (
                      <div
                        key={f.uid}
                        className="theme-card-inset flex items-center justify-between gap-3 p-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {f.avatarPhotoUrl ? (
                            <img
                              src={f.avatarPhotoUrl}
                              alt={f.name}
                              className="h-9 w-9 shrink-0 rounded-full object-cover border border-emerald-400/60"
                            />
                          ) : (
                            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{f.name}</p>
                            <p className="text-[11px] truncate text-emerald-400/90">
                              {f.bio ? `${f.statusText} · ${f.bio}` : f.statusText}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleOpenFriendChat(f.uid, f.name)}
                          className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-3 text-xs font-semibold"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Chat
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {friendSubTab === 'all' && (
                <div className="space-y-2">
                  {friendsList.length === 0 ? (
                    <div className="theme-card-inset p-5 text-center space-y-1">
                      <p className="text-sm font-semibold">Lista de amigos vazia</p>
                      <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                        Compartilhe seu código acima ou digite o código de alguém.
                      </p>
                    </div>
                  ) : (
                    friendsList.map((f) => (
                      <div
                        key={f.uid}
                        className="theme-card-inset flex items-center justify-between gap-3 p-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {f.avatarPhotoUrl ? (
                            <img
                              src={f.avatarPhotoUrl}
                              alt={f.name}
                              className={`h-9 w-9 shrink-0 rounded-full object-cover border ${
                                f.online ? 'border-emerald-400/70' : 'border-zinc-600/60 opacity-75'
                              }`}
                            />
                          ) : (
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                f.online
                                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                                  : 'bg-zinc-500/70'
                              }`}
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{f.name}</p>
                            <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                              {f.online ? (f.bio ? `${f.statusText} · ${f.bio}` : f.statusText) : f.bio || 'Offline'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleOpenFriendChat(f.uid, f.name)}
                            className="touch-btn flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-sm)] theme-btn-ghost"
                            title="Abrir conversa"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onRemoveFriend(f.reqId)}
                            aria-label={`Remover amigo ${f.name}`}
                            className="touch-btn flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-sm)] hover:bg-red-500/15"
                            style={{ color: 'var(--theme-text-subtle)' }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {friendSubTab === 'requests' && (
                <div className="space-y-2">
                  {incomingPending.length === 0 && outgoingPending.length === 0 ? (
                    <div className="theme-card-inset p-5 text-center">
                      <p className="text-sm font-semibold">Nenhum pedido pendente</p>
                    </div>
                  ) : (
                    <>
                      {incomingPending.map((req) => (
                        <div
                          key={req.id}
                          className="theme-card-inset flex items-center justify-between gap-2 p-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{req.fromName}</p>
                            <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                              Quer ser seu amigo · {req.fromCode}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => void onAcceptFriend(req)}
                              className="touch-btn theme-btn-primary flex h-9 items-center gap-1 px-3 text-xs font-bold"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Aceitar
                            </button>
                            <button
                              type="button"
                              onClick={() => void onRemoveFriend(req.id)}
                              aria-label="Recusar pedido"
                              className="touch-btn flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-sm)] theme-btn-ghost"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {outgoingPending.map((req) => (
                        <div
                          key={req.id}
                          className="theme-card-inset flex items-center justify-between gap-2 p-3 opacity-80"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold truncate">{req.toName}</p>
                            <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                              Pedido enviado · aguardando
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void onRemoveFriend(req.id)}
                            className="touch-btn theme-btn-ghost h-9 px-3 text-xs font-semibold"
                          >
                            Cancelar
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-1 min-h-0 flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Histórico automático de criações, construções e doações da mesa
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filtrar registros"
                className="grid grid-cols-3 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
                style={{
                  backgroundColor: 'var(--theme-surface-inset)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                {(
                  [
                    { id: 'all', label: `Tudo (${timelineEntries.length})` },
                    {
                      id: 'crafts',
                      label: `Criações (${
                        timelineEntries.filter(
                          (e) =>
                            e.category === 'event' &&
                            (e.title.startsWith('Criou') ||
                              e.title.startsWith('Cozinhou') ||
                              e.title.startsWith('Costurou') ||
                              e.title.startsWith('Construiu')),
                        ).length
                      })`,
                    },
                    {
                      id: 'donations',
                      label: `Doações (${
                        timelineEntries.filter((e) => e.category === 'trade').length
                      })`,
                    },
                  ] as const
                ).map((sub) => {
                  const active = activityFilter === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActivityFilter(sub.id)}
                      className="touch-btn h-9 rounded-[calc(var(--theme-radius-sm)-2px)] px-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : { color: 'var(--theme-text-secondary)' }
                      }
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const filteredTimeline = timelineEntries.filter((entry) => {
                  if (activityFilter === 'crafts') {
                    return (
                      entry.category === 'event' &&
                      (entry.title.startsWith('Criou') ||
                        entry.title.startsWith('Cozinhou') ||
                        entry.title.startsWith('Costurou') ||
                        entry.title.startsWith('Construiu'))
                    );
                  }
                  if (activityFilter === 'donations') {
                    return entry.category === 'trade';
                  }
                  return true;
                });

                if (!partyId) {
                  return (
                    <div
                      className="theme-card-inset my-auto p-6 text-center text-xs space-y-1"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      <p className="text-sm font-semibold">Nenhuma mesa ativa no momento</p>
                      <p>Entre ou abra uma mesa para acompanhar o chat de registros.</p>
                    </div>
                  );
                }

                if (filteredTimeline.length === 0) {
                  return (
                    <div
                      className="theme-card-inset p-6 text-center text-xs"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      Nenhum registro encontrado nesta categoria ainda.
                    </div>
                  );
                }

                return (
                  <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                    {filteredTimeline.map((entry) => {
                      const isTrade = entry.category === 'trade';
                      const isCraft =
                        entry.category === 'event' &&
                        (entry.title.startsWith('Criou') ||
                          entry.title.startsWith('Cozinhou') ||
                          entry.title.startsWith('Costurou') ||
                          entry.title.startsWith('Construiu'));
                      const createdDate = entry.createdAt?.toDate ? entry.createdAt.toDate() : null;
                      const timeText = createdDate
                        ? createdDate.toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Agora';

                      return (
                        <div
                          key={entry.id}
                          className="theme-card-inset flex items-start gap-2.5 px-3 py-2.5"
                        >
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                              isTrade
                                ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
                                : isCraft
                                  ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                                  : 'border-white/15 bg-white/5 text-zinc-300'
                            }`}
                          >
                            {isTrade ? (
                              <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : isCraft ? (
                              <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-extrabold truncate text-amber-100">
                                {entry.actorName || 'Sobrevivente'}
                              </p>
                              <span
                                className="font-mono text-[10px] tabular-nums shrink-0"
                                style={{ color: 'var(--theme-text-subtle)' }}
                              >
                                {timeText}
                              </span>
                            </div>
                            <p className="text-xs font-semibold leading-snug mt-0.5 break-words">
                              {entry.title}
                            </p>
                            {entry.detail && (
                              <p
                                className="text-[11px] leading-snug mt-0.5 break-words"
                                style={{ color: 'var(--theme-text-muted)' }}
                              >
                                {entry.detail}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
