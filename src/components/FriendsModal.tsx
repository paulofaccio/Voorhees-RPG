import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  LogIn,
  MessageCircle,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  FriendRequestDoc,
  UserPresenceProfile,
  safeProfilePhotoUrl,
} from '../services/partyService';

interface FriendsModalProps {
  open: boolean;
  currentUserId: string | null;
  myFriendCode: string;
  requests: FriendRequestDoc[];
  friendProfiles: Record<string, UserPresenceProfile>;
  onSignIn: () => void;
  onAddByCode: (code: string) => Promise<void>;
  onAcceptRequest: (req: FriendRequestDoc) => Promise<void>;
  onRemoveRequest: (reqId: string) => Promise<void>;
  onCopyCode: () => void;
  onStartChatWithFriend?: (friendUid: string, friendName: string) => void;
  onClose: () => void;
}

type FriendsTab = 'online' | 'all' | 'requests';

function isRecentlyOnline(profile?: UserPresenceProfile): boolean {
  if (!profile || !profile.isOnline) return false;
  const ms = profile.lastSeen?.toMillis ? profile.lastSeen.toMillis() : 0;
  if (!ms) return profile.isOnline;
  return Date.now() - ms < 5 * 60 * 1000;
}

export function FriendsModal({
  open,
  currentUserId,
  myFriendCode,
  requests,
  friendProfiles,
  onSignIn,
  onAddByCode,
  onAcceptRequest,
  onRemoveRequest,
  onCopyCode,
  onStartChatWithFriend,
  onClose,
}: FriendsModalProps) {
  const [tab, setTab] = useState<FriendsTab>('online');
  const [codeDraft, setCodeDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const accepted = requests.filter((r) => r.status === 'accepted');
  const incomingPending = requests.filter(
    (r) => r.status === 'pending' && r.toUid === currentUserId,
  );
  const outgoingPending = requests.filter(
    (r) => r.status === 'pending' && r.fromUid === currentUserId,
  );

  const friendsList = accepted.map((req) => {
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeDraft.trim().toUpperCase();
    if (cleaned.length < 4) return;
    setSubmitting(true);
    try {
      await onAddByCode(cleaned);
      setCodeDraft('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="friends-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="animate-sheet-up relative w-full sm:max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-[var(--theme-radius)] sm:rounded-[var(--theme-radius)] border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: 'var(--theme-border-strong)',
          boxShadow: 'var(--theme-shadow-elevated)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="friends-title" className="theme-heading text-lg font-bold">
                Amigos & Online
              </h2>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Adicione amigos pelo código e veja quem está online agora.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar amigos"
            className="touch-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!currentUserId ? (
          <div className="mt-5 theme-card-inset p-6 text-center space-y-3">
            <p className="text-sm font-semibold">Entre na sua conta para adicionar amigos</p>
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Cada jogador ganha um código único para se conectar com amigos e ver quem está online.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="touch-btn theme-btn-primary inline-flex h-10 items-center gap-2 px-5 text-xs font-bold"
            >
              <LogIn className="h-4 w-4" />
              Entrar / Criar Conta
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* My friend code card */}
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
                onClick={onCopyCode}
                disabled={!myFriendCode}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold shrink-0 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar
              </button>
            </div>

            {/* Add by code form */}
            <form onSubmit={(e) => void handleSubmit(e)} className="flex gap-2">
              <input
                type="text"
                maxLength={12}
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                placeholder="Digite o código do amigo..."
                className="theme-input h-10 flex-1 px-3 font-mono text-xs uppercase tracking-wider"
              />
              <button
                type="submit"
                disabled={submitting || codeDraft.trim().length < 4}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-4 text-xs font-bold whitespace-nowrap disabled:opacity-40"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {submitting ? '...' : 'Adicionar'}
              </button>
            </form>

            {/* Tabs: Online | Todos | Pedidos */}
            <div
              role="tablist"
              aria-label="Abas de amigos"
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
                ] as { id: FriendsTab; label: string }[]
              ).map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className="touch-btn h-9 rounded-[calc(var(--theme-radius-sm)-2px)] px-2 text-xs font-semibold transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                          }
                        : { color: 'var(--theme-text-secondary)' }
                    }
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Online tab */}
            {tab === 'online' && (
              <div className="space-y-2">
                {onlineFriends.length === 0 ? (
                  <div className="theme-card-inset p-5 text-center space-y-1">
                    <p className="text-sm font-semibold">Nenhum amigo online agora</p>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      Quando seus amigos abrirem o app, eles aparecerão aqui com status verde.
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
                            className="h-8 w-8 shrink-0 rounded-full object-cover border border-emerald-400/60"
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
                      {onStartChatWithFriend && (
                        <button
                          type="button"
                          onClick={() => onStartChatWithFriend(f.uid, f.name)}
                          className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Chat
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* All friends tab */}
            {tab === 'all' && (
              <div className="space-y-2">
                {friendsList.length === 0 ? (
                  <div className="theme-card-inset p-5 text-center space-y-1">
                    <p className="text-sm font-semibold">Sua lista de amigos está vazia</p>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                      Compartilhe seu código acima ou digite o código de alguém para adicionar.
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
                            className={`h-8 w-8 shrink-0 rounded-full object-cover border ${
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
                            {f.online ? (f.bio ? `${f.statusText} · ${f.bio}` : f.statusText) : (f.bio || 'Offline')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {onStartChatWithFriend && (
                          <button
                            type="button"
                            onClick={() => onStartChatWithFriend(f.uid, f.name)}
                            className="touch-btn flex h-8 w-8 items-center justify-center rounded-[var(--theme-radius-sm)] theme-btn-ghost"
                            title="Abrir chats"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onRemoveRequest(f.reqId)}
                          aria-label={`Remover amigo ${f.name}`}
                          className="touch-btn flex h-8 w-8 items-center justify-center rounded-[var(--theme-radius-sm)] hover:bg-red-500/15"
                          style={{ color: 'var(--theme-text-subtle)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Requests tab */}
            {tab === 'requests' && (
              <div className="space-y-3">
                {incomingPending.length === 0 && outgoingPending.length === 0 ? (
                  <div className="theme-card-inset p-5 text-center space-y-1">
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
                            onClick={() => void onAcceptRequest(req)}
                            className="touch-btn theme-btn-primary flex h-8 items-center gap-1 px-2.5 text-xs font-bold"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Aceitar
                          </button>
                          <button
                            type="button"
                            onClick={() => void onRemoveRequest(req.id)}
                            aria-label="Recusar pedido"
                            className="touch-btn flex h-8 w-8 items-center justify-center rounded-[var(--theme-radius-sm)] theme-btn-ghost"
                          >
                            <X className="h-3.5 w-3.5" />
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
                          onClick={() => void onRemoveRequest(req.id)}
                          className="touch-btn theme-btn-ghost h-8 px-2.5 text-[11px] font-semibold"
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
        )}

        <button
          type="button"
          onClick={onClose}
          className="touch-btn theme-btn-ghost mt-5 flex h-10 w-full items-center justify-center text-xs font-semibold"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
