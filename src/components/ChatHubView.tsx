import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  Send,
  Trash2,
  Unlock,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { RpgIconId } from '../types/character';
import {
  ChatMessageDoc,
  DirectChatDoc,
  LiveViewer,
  PartyChatDoc,
  UserPresenceProfile,
  createPartyChat,
  deleteDirectChat,
  deletePartyChat,
  getOrCreateDirectChat,
  safeProfilePhotoUrl,
  sendChatMessage,
  sendDirectMessage,
  subscribeToChatMessages,
  subscribeToDirectMessages,
  updatePartyChatSettings,
} from '../services/partyService';
import { ChatReadState, isThreadUnread } from '../utils/chatReadState';
import { GAME_GALLERY, RPG_ICONS, VisualThumbnail } from './IconLibrary';

export interface ChatFriendOption {
  uid: string;
  name: string;
  online: boolean;
}

interface ChatHubViewProps {
  partyId: string | null;
  partyOwnerId: string;
  partyOwnerName: string;
  currentUserId: string;
  currentUserName: string;
  isOwner: boolean;
  viewers: LiveViewer[];
  chats: PartyChatDoc[];
  directChats: DirectChatDoc[];
  friends: ChatFriendOption[];
  chatProfiles?: Record<string, UserPresenceProfile>;
  readState?: ChatReadState;
  initialDirectChatId?: string | null;
  compact?: boolean;
  onClearInitialDirectChat?: () => void;
  onMarkThreadRead?: (scope: 'direct' | 'party', chatId: string, lastAtMs?: number) => void;
  onOpenFriends?: () => void;
  onNotify: (msg: string) => void;
  onOpenSoundFonts?: () => void;
  onBack: () => void;
}

type SelectedThreadRef =
  | { scope: 'direct'; id: string }
  | { scope: 'party'; id: string };

export function ChatHubView({
  partyId,
  partyOwnerId,
  partyOwnerName,
  currentUserId,
  currentUserName,
  isOwner,
  viewers,
  chats,
  directChats,
  friends,
  chatProfiles = {},
  readState,
  initialDirectChatId,
  compact = false,
  onClearInitialDirectChat,
  onMarkThreadRead,
  onOpenFriends,
  onNotify,
  onOpenSoundFonts,
  onBack,
}: ChatHubViewProps) {
  const [selectedRef, setSelectedRef] = useState<SelectedThreadRef | null>(null);
  const [messages, setMessages] = useState<ChatMessageDoc[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  // New chat modal state
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newMode, setNewMode] = useState<'friend' | 'npc' | 'dm'>('friend');
  const [targetId, setTargetId] = useState('');
  const [npcName, setNpcName] = useState('');
  const [npcIcon, setNpcIcon] = useState<RpgIconId>('ghost');
  const [npcPhotoUrl, setNpcPhotoUrl] = useState<string | null>(null);
  const [startLocked, setStartLocked] = useState(false);

  // Edit fake profile modal state
  const [editingChat, setEditingChat] = useState<PartyChatDoc | null>(null);
  const [editNpcName, setEditNpcName] = useState('');
  const [editNpcIcon, setEditNpcIcon] = useState<RpgIconId>('ghost');
  const [editNpcPhotoUrl, setEditNpcPhotoUrl] = useState<string | null>(null);

  // Inline delete confirm
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDirectChatId) {
      setSelectedRef({ scope: 'direct', id: initialDirectChatId });
      onClearInitialDirectChat?.();
    }
  }, [initialDirectChatId, onClearInitialDirectChat]);

  const selectedDirect =
    selectedRef?.scope === 'direct'
      ? directChats.find((c) => c.id === selectedRef.id) ?? null
      : null;
  const selectedParty =
    selectedRef?.scope === 'party'
      ? chats.find((c) => c.id === selectedRef.id) ?? null
      : null;
  const hasSelection = Boolean(selectedDirect || selectedParty);

  useEffect(() => {
    if (selectedRef?.scope === 'direct') {
      return subscribeToDirectMessages(
        selectedRef.id,
        (list) => setMessages(list),
        () => setMessages([]),
      );
    }
    if (selectedRef?.scope === 'party' && partyId) {
      return subscribeToChatMessages(
        partyId,
        selectedRef.id,
        (list) => setMessages(list),
        () => setMessages([]),
      );
    }
    setMessages([]);
    return undefined;
  }, [partyId, selectedRef]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedRef]);

  useEffect(() => {
    if (!selectedRef || !onMarkThreadRead) return;
    const thread =
      selectedRef.scope === 'direct'
        ? directChats.find((c) => c.id === selectedRef.id)
        : chats.find((c) => c.id === selectedRef.id);
    if (!thread) return;
    const lastAtMs = thread.lastMessageAt?.toMillis?.() ?? 0;
    onMarkThreadRead(selectedRef.scope, selectedRef.id, Math.max(Date.now(), lastAtMs));
  }, [
    selectedRef,
    messages.length,
    directChats,
    chats,
    onMarkThreadRead,
  ]);

  // Selectable players from the current/saved lobby
  const selectableLobbyPlayers = useMemo(() => {
    const list: { id: string; name: string }[] = [];
    if (partyId && !isOwner && partyOwnerId && partyOwnerId !== currentUserId) {
      list.push({ id: partyOwnerId, name: `${partyOwnerName} (Mestre)` });
    }
    viewers.forEach((v) => {
      if (v.viewerId !== currentUserId && !list.some((p) => p.id === v.viewerId)) {
        list.push({ id: v.viewerId, name: v.displayName });
      }
    });
    // Also include friends as fallback targets for NPC/DM inside a party
    if (partyId) {
      friends.forEach((f) => {
        if (f.uid !== currentUserId && !list.some((p) => p.id === f.uid)) {
          list.push({ id: f.uid, name: `${f.name} (Amigo)` });
        }
      });
    }
    return list;
  }, [partyId, isOwner, partyOwnerId, partyOwnerName, currentUserId, viewers, friends]);

  const unifiedList = useMemo(() => {
    const directItems = directChats.map((c) => {
      const otherUid = c.participantAId === currentUserId ? c.participantBId : c.participantAId;
      const otherName =
        c.participantAId === currentUserId ? c.participantBName : c.participantAName;
      const friendMatch = friends.find((f) => f.uid === otherUid);
      const otherProfile = chatProfiles[otherUid];
      const syncedPhoto = safeProfilePhotoUrl(otherProfile?.avatarPhotoUrl);
      const unread = readState
        ? isThreadUnread(c, 'direct', currentUserId, currentUserName, readState)
        : false;
      return {
        scope: 'direct' as const,
        key: `direct:${c.id}`,
        id: c.id,
        title: otherProfile?.displayName || friendMatch?.name || otherName,
        subtitle: friendMatch?.online ? 'Amigo · Online' : 'Amigo · por fora',
        lastMessageText: c.lastMessageText,
        unread,
        isLocked: false,
        online: Boolean(friendMatch?.online),
        visualType: syncedPhoto ? ('photo' as const) : ('icon' as const),
        icon: 'users' as RpgIconId,
        photoUrl: syncedPhoto || null,
        lastAtMs: c.lastMessageAt?.toMillis?.() ?? 0,
        ts: c.lastMessageAt?.toMillis?.() ?? c.createdAt?.toMillis?.() ?? 0,
      };
    });

    const partyItems = chats.map((chat) => {
      const unread = readState
        ? isThreadUnread(chat, 'party', currentUserId, currentUserName, readState)
        : false;
      if (chat.kind === 'npc') {
        const targetName =
          chat.participantAId === partyOwnerId
            ? chat.participantBName
            : chat.participantAName;
        return {
          scope: 'party' as const,
          key: `party:${chat.id}`,
          id: chat.id,
          title: chat.npcName || 'Desconhecido',
          subtitle: isOwner ? `Perfil falso · para ${targetName}` : 'Mensagem privada',
          lastMessageText: chat.lastMessageText,
          unread,
          isLocked: chat.isLocked,
          online: false,
          visualType: chat.npcPhotoUrl ? ('photo' as const) : ('icon' as const),
          icon: (chat.npcIcon || 'ghost') as RpgIconId,
          photoUrl: chat.npcPhotoUrl || null,
          lastAtMs: chat.lastMessageAt?.toMillis?.() ?? 0,
          ts: chat.lastMessageAt?.toMillis?.() ?? chat.createdAt?.toMillis?.() ?? 0,
        };
      }
      const otherUid =
        chat.participantAId === currentUserId
          ? chat.participantBId
          : chat.participantAId;
      const otherName =
        chat.participantAId === currentUserId
          ? chat.participantBName
          : chat.participantAName;
      const otherProfile = chatProfiles[otherUid];
      const syncedPhoto = safeProfilePhotoUrl(otherProfile?.avatarPhotoUrl);
      return {
        scope: 'party' as const,
        key: `party:${chat.id}`,
        id: chat.id,
        title: otherProfile?.displayName || otherName,
        subtitle: 'Conversa da mesa',
        lastMessageText: chat.lastMessageText,
        unread,
        isLocked: chat.isLocked,
        online: false,
        visualType: syncedPhoto ? ('photo' as const) : ('icon' as const),
        icon: 'crown' as RpgIconId,
        photoUrl: syncedPhoto || null,
        lastAtMs: chat.lastMessageAt?.toMillis?.() ?? 0,
        ts: chat.lastMessageAt?.toMillis?.() ?? chat.createdAt?.toMillis?.() ?? 0,
      };
    });

    return [...directItems, ...partyItems].sort((a, b) => b.ts - a.ts);
  }, [
    directChats,
    chats,
    friends,
    chatProfiles,
    readState,
    currentUserId,
    currentUserName,
    partyOwnerId,
    isOwner,
  ]);

  const openNewModal = () => {
    if (friends.length > 0) {
      setNewMode('friend');
      setTargetId(friends[0].uid);
    } else if (partyId && isOwner) {
      setNewMode('npc');
      setTargetId(selectableLobbyPlayers[0]?.id ?? '');
    } else if (partyId) {
      setNewMode('dm');
      setTargetId(selectableLobbyPlayers[0]?.id ?? '');
    } else {
      setNewMode('friend');
      setTargetId('');
    }
    setNewModalOpen(true);
  };

  const handleModeChange = (mode: 'friend' | 'npc' | 'dm') => {
    setNewMode(mode);
    if (mode === 'friend') {
      setTargetId(friends[0]?.uid ?? '');
    } else {
      setTargetId(selectableLobbyPlayers[0]?.id ?? '');
    }
  };

  const handleCreateChat = async (e: FormEvent) => {
    e.preventDefault();
    if (newMode === 'friend') {
      const chosenFriend = friends.find((f) => f.uid === targetId) ?? friends[0];
      if (!chosenFriend) {
        onNotify('Adicione um amigo pelo código primeiro.');
        return;
      }
      try {
        const chatId = await getOrCreateDirectChat(
          chosenFriend.uid,
          chosenFriend.name,
          currentUserName,
        );
        setNewModalOpen(false);
        setSelectedRef({ scope: 'direct', id: chatId });
        onNotify(`Chat com ${chosenFriend.name} aberto!`);
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Erro ao abrir chat.');
      }
      return;
    }

    if (!partyId) {
      onNotify('Entre ou crie uma mesa para usar perfis falsos.');
      return;
    }

    const chosen =
      selectableLobbyPlayers.find((p) => p.id === targetId) ??
      selectableLobbyPlayers[0];
    if (!chosen) {
      onNotify('Aguarde um jogador entrar ou adicione um amigo primeiro.');
      return;
    }
    if (newMode === 'npc' && !npcName.trim()) {
      onNotify('Digite o nome do perfil/personagem.');
      return;
    }
    try {
      const newId = await createPartyChat(partyId, partyOwnerId, {
        kind: isOwner ? newMode : 'dm',
        participantAId: currentUserId,
        participantAName: currentUserName,
        participantBId: chosen.id,
        participantBName: chosen.name,
        npcName: newMode === 'npc' ? npcName.trim() : '',
        npcIcon,
        npcPhotoUrl,
        isLocked: isOwner && startLocked,
      });
      setNewModalOpen(false);
      setNpcName('');
      setNpcPhotoUrl(null);
      setStartLocked(false);
      setSelectedRef({ scope: 'party', id: newId });
      onNotify('Conversa criada!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Erro ao criar conversa.');
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    if (selectedDirect) {
      setSending(true);
      try {
        await sendDirectMessage(selectedDirect.id, draft, currentUserName);
        setDraft('');
      } catch {
        onNotify('Não foi possível enviar a mensagem.');
      } finally {
        setSending(false);
      }
      return;
    }
    if (selectedParty && partyId) {
      if (!isOwner && selectedParty.isLocked) return;
      setSending(true);
      try {
        await sendChatMessage(
          partyId,
          selectedParty,
          draft,
          currentUserName,
          isOwner && selectedParty.kind === 'npc',
        );
        setDraft('');
      } catch {
        onNotify('Não foi possível enviar a mensagem.');
      } finally {
        setSending(false);
      }
    }
  };

  const handleToggleLock = async (chat: PartyChatDoc) => {
    if (!partyId) return;
    try {
      await updatePartyChatSettings(partyId, chat.id, { isLocked: !chat.isLocked });
      onNotify(
        !chat.isLocked
          ? 'Respostas do jogador bloqueadas.'
          : 'Jogador liberado para responder novamente.',
      );
    } catch {
      onNotify('Erro ao atualizar bloqueio.');
    }
  };

  const handleSaveEditNpc = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingChat || !partyId) return;
    try {
      await updatePartyChatSettings(partyId, editingChat.id, {
        npcName: editNpcName.trim() || 'Desconhecido',
        npcIcon: editNpcIcon,
        npcPhotoUrl: editNpcPhotoUrl,
      });
      setEditingChat(null);
      onNotify('Perfil atualizado!');
    } catch {
      onNotify('Erro ao atualizar perfil.');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedDirect) {
      try {
        await deleteDirectChat(selectedDirect.id);
        setConfirmDeleteKey(null);
        setSelectedRef(null);
        onNotify('Conversa removida.');
      } catch {
        onNotify('Erro ao remover conversa.');
      }
      return;
    }
    if (selectedParty && partyId) {
      try {
        await deletePartyChat(partyId, selectedParty.id);
        setConfirmDeleteKey(null);
        setSelectedRef(null);
        onNotify('Conversa excluída.');
      } catch {
        onNotify('Erro ao excluir conversa.');
      }
    }
  };

  const openEditModal = (chat: PartyChatDoc) => {
    setEditingChat(chat);
    setEditNpcName(chat.npcName || 'Desconhecido');
    setEditNpcIcon((chat.npcIcon || 'ghost') as RpgIconId);
    setEditNpcPhotoUrl(chat.npcPhotoUrl || null);
  };

  const activeHeader = (() => {
    if (selectedDirect) {
      const otherUid =
        selectedDirect.participantAId === currentUserId
          ? selectedDirect.participantBId
          : selectedDirect.participantAId;
      const otherName =
        selectedDirect.participantAId === currentUserId
          ? selectedDirect.participantBName
          : selectedDirect.participantAName;
      const friendMatch = friends.find((f) => f.uid === otherUid);
      const otherProfile = chatProfiles[otherUid];
      const syncedPhoto = safeProfilePhotoUrl(otherProfile?.avatarPhotoUrl);
      return {
        key: `direct:${selectedDirect.id}`,
        title: otherProfile?.displayName || friendMatch?.name || otherName,
        subtitle: friendMatch?.online ? 'Amigo · Online agora' : 'Chat privado com amigo',
        visualType: syncedPhoto ? ('photo' as const) : ('icon' as const),
        icon: 'users' as RpgIconId,
        photoUrl: syncedPhoto || null,
        canReply: true,
        canDelete: true,
        isNpc: false,
        isLocked: false,
      };
    }
    if (selectedParty) {
      const isNpc = selectedParty.kind === 'npc';
      const targetName =
        selectedParty.participantAId === partyOwnerId
          ? selectedParty.participantBName
          : selectedParty.participantAName;
      const otherUid =
        selectedParty.participantAId === currentUserId
          ? selectedParty.participantBId
          : selectedParty.participantAId;
      const otherName =
        selectedParty.participantAId === currentUserId
          ? selectedParty.participantBName
          : selectedParty.participantAName;
      const otherProfile = chatProfiles[otherUid];
      const syncedPhoto = safeProfilePhotoUrl(otherProfile?.avatarPhotoUrl);
      return {
        key: `party:${selectedParty.id}`,
        title: isNpc
          ? selectedParty.npcName || 'Desconhecido'
          : otherProfile?.displayName || otherName,
        subtitle: isNpc
          ? isOwner
            ? `Perfil falso · para ${targetName}`
            : 'Mensagem privada'
          : 'Conversa privada',
        visualType: isNpc
          ? selectedParty.npcPhotoUrl
            ? ('photo' as const)
            : ('icon' as const)
          : syncedPhoto
            ? ('photo' as const)
            : ('icon' as const),
        icon: (isNpc ? selectedParty.npcIcon || 'ghost' : 'crown') as RpgIconId,
        photoUrl: isNpc ? selectedParty.npcPhotoUrl || null : syncedPhoto || null,
        canReply: isOwner || !selectedParty.isLocked,
        canDelete: isOwner || selectedParty.kind === 'dm',
        isNpc,
        isLocked: selectedParty.isLocked,
      };
    }
    return null;
  })();

  return (
    <div className={compact ? 'flex h-full min-h-0 flex-col space-y-3' : 'relative z-10 mx-auto w-full max-w-5xl space-y-4'}>
      {/* Header */}
      {compact ? (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Mensagens diretas e conversas secretas da mesa.
          </p>
          <button
            type="button"
            onClick={openNewModal}
            className="touch-btn theme-btn-primary flex h-10 shrink-0 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nova conversa
          </button>
        </div>
      ) : (
        <div className="theme-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar ao início"
              className="touch-btn theme-btn-ghost flex h-10 w-10 shrink-0 items-center justify-center"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="theme-heading text-lg sm:text-xl font-bold truncate">
                Chats Privados
              </h1>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Converse por fora com amigos e jogadores, sem precisar estar em um lobby aberto.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenFriends && (
              <button
                type="button"
                onClick={onOpenFriends}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Amigos ({friends.length})
              </button>
            )}
            {onOpenSoundFonts && (
              <button
                type="button"
                onClick={onOpenSoundFonts}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Som &amp; Fontes
              </button>
            )}
            <button
              type="button"
              onClick={openNewModal}
              className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-3.5 text-xs font-bold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nova conversa
            </button>
          </div>
        </div>
      )}

      {/* Main Split Pane */}
      <div className={compact ? 'flex flex-1 min-h-0 flex-col' : 'grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch'}>
        {/* Conversations List */}
        <aside
          className={
            compact
              ? `theme-card-inset flex flex-1 min-h-0 flex-col overflow-hidden ${hasSelection ? 'hidden' : 'flex'}`
              : `theme-card md:col-span-4 flex flex-col overflow-hidden ${hasSelection ? 'hidden md:flex' : 'flex'}`
          }
          style={compact ? { minHeight: '320px' } : { minHeight: '420px', maxHeight: '72dvh' }}
        >
          <div
            className="border-b px-4 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-between"
            style={{ borderColor: 'var(--theme-divider)', color: 'var(--theme-text-muted)' }}
          >
            <span>Conversas ({unifiedList.length})</span>
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {unifiedList.length === 0 ? (
              <div className="p-5 text-center text-xs space-y-3" style={{ color: 'var(--theme-text-muted)' }}>
                <p>Nenhuma conversa ainda.</p>
                <p>
                  {friends.length > 0 || selectableLobbyPlayers.length > 0
                    ? 'Clique em "Nova conversa" acima para enviar mensagem.'
                    : 'Adicione um amigo pelo código para conversar por fora a qualquer hora!'}
                </p>
                {onOpenFriends && friends.length === 0 && (
                  <button
                    type="button"
                    onClick={onOpenFriends}
                    className="touch-btn theme-btn-primary inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-bold"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Adicionar amigo
                  </button>
                )}
              </div>
            ) : (
              unifiedList.map((item) => {
                const active =
                  selectedRef?.scope === item.scope && selectedRef?.id === item.id;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setSelectedRef({ scope: item.scope, id: item.id });
                      setConfirmDeleteKey(null);
                      onMarkThreadRead?.(
                        item.scope,
                        item.id,
                        Math.max(Date.now(), item.lastAtMs),
                      );
                    }}
                    className="touch-btn flex w-full items-center gap-2.5 rounded-[var(--theme-radius-sm)] border p-2.5 text-left transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--theme-accent-soft)',
                            borderColor: 'var(--theme-accent)',
                          }
                        : item.unread
                          ? {
                              backgroundColor:
                                'color-mix(in srgb, var(--theme-accent) 10%, var(--theme-surface-inset))',
                              borderColor: 'var(--theme-accent)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              borderColor: 'var(--theme-divider)',
                            }
                    }
                  >
                    <div className="relative shrink-0">
                      <VisualThumbnail
                        visualType={item.visualType}
                        icon={item.icon}
                        photoDataUrl={item.photoUrl}
                        alt={item.title}
                        sizeClass="h-10 w-10"
                      />
                      {item.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-zinc-900 bg-emerald-400" />
                      )}
                      {item.unread && (
                        <span
                          aria-label="Mensagem não lida"
                          className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-zinc-900 bg-red-500"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="text-xs font-bold truncate"
                          style={{ color: 'var(--theme-text)' }}
                        >
                          {item.title}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.unread && (
                            <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                              Nova
                            </span>
                          )}
                          {item.isLocked && (
                            <Lock
                              className="h-3 w-3 shrink-0"
                              style={{ color: 'var(--danger-text)' }}
                              aria-label="Respostas bloqueadas"
                            />
                          )}
                        </div>
                      </div>
                      <p
                        className={`text-[11px] truncate ${item.unread ? 'font-semibold' : ''}`}
                        style={{
                          color: item.unread
                            ? 'var(--theme-text)'
                            : 'var(--theme-text-muted)',
                        }}
                      >
                        {item.lastMessageText || item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Thread Pane */}
        <section
          className={
            compact
              ? `theme-card-inset flex flex-1 min-h-0 flex-col overflow-hidden ${hasSelection ? 'flex' : 'hidden'}`
              : `theme-card md:col-span-8 flex flex-col overflow-hidden ${hasSelection ? 'flex' : 'hidden md:flex'}`
          }
          style={compact ? { minHeight: '320px' } : { minHeight: '420px', maxHeight: '72dvh' }}
        >
          {!activeHeader ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
              <MessageCircle
                className="h-8 w-8 opacity-45"
                style={{ color: 'var(--theme-text-muted)' }}
                aria-hidden="true"
              />
              <p className="text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                Selecione uma conversa
              </p>
              <p className="text-xs max-w-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Suas conversas com amigos e personagens ficam disponíveis mesmo quando o lobby estiver fechado.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-3"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedRef(null)}
                    aria-label="Voltar às conversas"
                    className={`touch-btn theme-btn-ghost flex ${compact ? '' : 'md:hidden'} h-9 w-9 shrink-0 items-center justify-center`}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <VisualThumbnail
                    visualType={activeHeader.visualType}
                    icon={activeHeader.icon}
                    photoDataUrl={activeHeader.photoUrl}
                    alt={activeHeader.title}
                    sizeClass="h-9 w-9"
                  />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                      {activeHeader.title}
                    </h2>
                    <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                      {activeHeader.subtitle}
                      {activeHeader.isLocked ? ' · Bloqueado' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedParty && isOwner && selectedParty.kind === 'npc' && (
                    <button
                      type="button"
                      onClick={() => openEditModal(selectedParty)}
                      title="Editar nome e foto do perfil falso"
                      className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-xs font-semibold"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Perfil</span>
                    </button>
                  )}

                  {selectedParty && isOwner && (
                    <button
                      type="button"
                      onClick={() => void handleToggleLock(selectedParty)}
                      title={
                        selectedParty.isLocked
                          ? 'Liberar jogador para responder'
                          : 'Bloquear respostas do jogador'
                      }
                      className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs font-semibold"
                      style={
                        selectedParty.isLocked
                          ? {
                              backgroundColor: 'var(--danger-bg)',
                              color: 'var(--danger-text)',
                              borderColor: 'var(--danger-border)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              color: 'var(--theme-text-secondary)',
                              borderColor: 'var(--theme-border)',
                            }
                      }
                    >
                      {selectedParty.isLocked ? (
                        <>
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Desbloquear</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Bloquear</span>
                        </>
                      )}
                    </button>
                  )}

                  {activeHeader.canDelete && (
                    confirmDeleteKey === activeHeader.key ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteSelected()}
                        className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] bg-red-600 px-2.5 text-xs font-bold text-white"
                      >
                        Confirmar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(activeHeader.key)}
                        aria-label="Excluir conversa"
                        className="touch-btn theme-btn-ghost flex h-9 w-9 items-center justify-center"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-xs py-8" style={{ color: 'var(--theme-text-muted)' }}>
                    Envie a primeira mensagem nesta conversa.
                  </p>
                ) : (
                  messages.map((msg) => {
                    const mine = msg.senderUid === currentUserId;
                    const senderPhoto = msg.isNpc
                      ? msg.senderPhotoUrl || null
                      : safeProfilePhotoUrl(chatProfiles[msg.senderUid]?.avatarPhotoUrl) ||
                        safeProfilePhotoUrl(msg.senderPhotoUrl) ||
                        null;
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!mine && (
                          <VisualThumbnail
                            visualType={senderPhoto ? 'photo' : 'icon'}
                            icon={(msg.isNpc ? msg.senderIcon || 'ghost' : 'users') as RpgIconId}
                            photoDataUrl={senderPhoto}
                            alt={msg.senderName}
                            sizeClass="h-8 w-8 shrink-0"
                          />
                        )}
                        <div
                          className="max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm backdrop-blur-sm"
                          style={
                            mine
                              ? {
                                  backgroundColor:
                                    'color-mix(in srgb, var(--theme-accent) 82%, transparent)',
                                  color: 'var(--theme-accent-contrast)',
                                }
                              : {
                                  backgroundColor:
                                    'color-mix(in srgb, var(--theme-surface-inset) var(--panel-inset-opacity, 60%), transparent)',
                                  color: 'var(--theme-text)',
                                  border: '1px solid var(--theme-border)',
                                }
                          }
                        >
                          <p className="text-[10px] font-bold mb-0.5 opacity-80">
                            {msg.senderName}
                          </p>
                          <p className="whitespace-pre-wrap break-words leading-snug">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <div
                className="border-t p-3"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                {!activeHeader.canReply ? (
                  <div
                    className="flex items-center justify-center gap-2 rounded-[var(--theme-radius-sm)] border px-3 py-2.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--danger-bg)',
                      borderColor: 'var(--danger-border)',
                      color: 'var(--danger-text)',
                    }}
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>O Mestre bloqueou respostas nesta conversa por enquanto.</span>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={1000}
                      placeholder={
                        selectedParty && isOwner && selectedParty.kind === 'npc'
                          ? `Responder como ${selectedParty.npcName || 'personagem'}...`
                          : 'Escreva sua mensagem...'
                      }
                      className="theme-input h-11 flex-1 px-3.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || sending}
                      aria-label="Enviar mensagem"
                      className="touch-btn theme-btn-primary flex h-11 w-11 shrink-0 items-center justify-center"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Create New Chat / Fake Profile Modal */}
      {newModalOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
          style={{ backgroundColor: 'var(--theme-overlay)' }}
          role="dialog"
          aria-modal="true"
          onClick={() => setNewModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleCreateChat(e)}
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet-up theme-card w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)] space-y-4"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="theme-heading text-lg font-bold">Nova conversa</h2>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                aria-label="Fechar"
                className="touch-btn flex h-9 w-9 items-center justify-center"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className={`grid gap-2 ${partyId ? (isOwner ? 'grid-cols-3' : 'grid-cols-2') : 'grid-cols-1'}`}>
              <button
                type="button"
                onClick={() => handleModeChange('friend')}
                className="touch-btn flex h-11 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-bold"
                style={
                  newMode === 'friend'
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                        borderColor: 'transparent',
                      }
                    : {
                        backgroundColor: 'var(--theme-surface-inset)',
                        color: 'var(--theme-text-secondary)',
                        borderColor: 'var(--theme-border)',
                      }
                }
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Amigo</span>
              </button>

              {partyId && isOwner && (
                <button
                  type="button"
                  onClick={() => handleModeChange('npc')}
                  className="touch-btn flex h-11 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-bold"
                  style={
                    newMode === 'npc'
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          color: 'var(--theme-text-secondary)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  <UserIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Perfil falso</span>
                </button>
              )}

              {partyId && (
                <button
                  type="button"
                  onClick={() => handleModeChange('dm')}
                  className="touch-btn flex h-11 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-bold"
                  style={
                    newMode === 'dm'
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface-inset)',
                          color: 'var(--theme-text-secondary)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Na mesa</span>
                </button>
              )}
            </div>

            {newMode === 'friend' ? (
              <div className="space-y-2">
                <label htmlFor="chat-target-friend" className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                  Conversar com qual amigo?
                </label>
                {friends.length === 0 ? (
                  <div className="theme-card-inset p-4 text-center space-y-2.5">
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      Você ainda não tem amigos adicionados. Use o botão Amigos para adicionar pelo código!
                    </p>
                    {onOpenFriends && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewModalOpen(false);
                          onOpenFriends();
                        }}
                        className="touch-btn theme-btn-primary inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-bold"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Abrir Amigos
                      </button>
                    )}
                  </div>
                ) : (
                  <select
                    id="chat-target-friend"
                    value={targetId || friends[0]?.uid || ''}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="theme-input h-11 w-full px-3 text-sm"
                  >
                    {friends.map((f) => (
                      <option key={f.uid} value={f.uid}>
                        {f.name} {f.online ? '(Online)' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="chat-target-player" className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                  Enviar para qual jogador?
                </label>
                {selectableLobbyPlayers.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--danger-text)' }}>
                    Nenhum jogador conectado ou amigo encontrado ainda.
                  </p>
                ) : (
                  <select
                    id="chat-target-player"
                    value={targetId || selectableLobbyPlayers[0]?.id || ''}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="theme-input h-11 w-full px-3 text-sm"
                  >
                    {selectableLobbyPlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* NPC / Fake Profile Editor */}
            {partyId && isOwner && newMode === 'npc' && (
              <div className="space-y-3 border-t pt-3" style={{ borderColor: 'var(--theme-divider)' }}>
                <div className="space-y-1.5">
                  <label htmlFor="npc-name-input" className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                    Nome do perfil falso / personagem
                  </label>
                  <input
                    id="npc-name-input"
                    type="text"
                    maxLength={60}
                    value={npcName}
                    onChange={(e) => setNpcName(e.target.value)}
                    placeholder="Ex: Voz Misteriosa, Guardião, Desconhecido..."
                    className="theme-input h-11 w-full px-3 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                    Foto do jogo (opcional)
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {GAME_GALLERY.map((asset) => {
                      const active = npcPhotoUrl === asset.url;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => setNpcPhotoUrl(active ? null : asset.url)}
                          className="touch-btn overflow-hidden rounded-[var(--theme-radius-sm)] border p-0.5"
                          style={{
                            borderColor: active ? 'var(--theme-accent)' : 'var(--theme-divider)',
                            boxShadow: active ? '0 0 0 2px var(--theme-accent)' : undefined,
                          }}
                        >
                          <img src={asset.url} alt={asset.label} className="aspect-square w-full object-cover rounded-sm" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!npcPhotoUrl && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                      Ícone do perfil
                    </span>
                    <div className="grid grid-cols-7 gap-1.5">
                      {RPG_ICONS.slice(0, 14).map(({ id, label, Icon }) => {
                        const active = npcIcon === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            title={label}
                            onClick={() => setNpcIcon(id)}
                            className="touch-btn flex h-9 items-center justify-center rounded-[var(--theme-radius-sm)] border"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--theme-accent)',
                                    color: 'var(--theme-accent-contrast)',
                                    borderColor: 'transparent',
                                  }
                                : {
                                    backgroundColor: 'var(--theme-surface-inset)',
                                    color: 'var(--theme-text-secondary)',
                                    borderColor: 'var(--theme-divider)',
                                  }
                            }
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer" style={{ color: 'var(--theme-text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={startLocked}
                    onChange={(e) => setStartLocked(e.target.checked)}
                    className="h-4 w-4 accent-[var(--theme-accent)]"
                  />
                  Começar com respostas do jogador bloqueadas
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={
                newMode === 'friend'
                  ? friends.length === 0
                  : selectableLobbyPlayers.length === 0
              }
              className="touch-btn theme-btn-primary flex h-11 w-full items-center justify-center text-sm font-bold disabled:opacity-45"
            >
              {newMode === 'friend' ? 'Abrir chat' : 'Criar conversa'}
            </button>
          </form>
        </div>
      )}

      {/* Edit Existing Fake Profile Modal */}
      {editingChat && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
          style={{ backgroundColor: 'var(--theme-overlay)' }}
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingChat(null)}
        >
          <form
            onSubmit={(e) => void handleSaveEditNpc(e)}
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet-up theme-card w-full sm:max-w-md p-5 sm:p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)] space-y-4"
            style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="theme-heading text-lg font-bold">Editar perfil falso</h2>
              <button type="button" onClick={() => setEditingChat(null)} className="touch-btn h-9 w-9 flex items-center justify-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              maxLength={60}
              value={editNpcName}
              onChange={(e) => setEditNpcName(e.target.value)}
              className="theme-input h-11 w-full px-3 text-sm"
            />
            <div className="grid grid-cols-5 gap-2">
              {GAME_GALLERY.map((asset) => {
                const active = editNpcPhotoUrl === asset.url;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setEditNpcPhotoUrl(active ? null : asset.url)}
                    className="touch-btn overflow-hidden rounded-[var(--theme-radius-sm)] border p-0.5"
                    style={{
                      borderColor: active ? 'var(--theme-accent)' : 'var(--theme-divider)',
                      boxShadow: active ? '0 0 0 2px var(--theme-accent)' : undefined,
                    }}
                  >
                    <img src={asset.url} alt={asset.label} className="aspect-square w-full object-cover rounded-sm" />
                  </button>
                );
              })}
            </div>
            {!editNpcPhotoUrl && (
              <div className="grid grid-cols-7 gap-1.5">
                {RPG_ICONS.slice(0, 14).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    onClick={() => setEditNpcIcon(id)}
                    className="touch-btn flex h-9 items-center justify-center rounded-[var(--theme-radius-sm)] border"
                    style={
                      editNpcIcon === id
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            color: 'var(--theme-text-secondary)',
                            borderColor: 'var(--theme-divider)',
                          }
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            <button type="submit" className="touch-btn theme-btn-primary h-11 w-full text-sm font-bold">
              Salvar perfil
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
