import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  LogIn,
  MessageCircle,
  Sparkles,
  User as UserIcon,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import {
  FriendRequestDoc,
  UserAchievementDoc,
  UserPresenceProfile,
  getFriendCodeForUid,
  safeHexColorOptional,
  safeProfilePhotoUrl,
  subscribeToFriendProfile,
  subscribeToUserAchievements,
} from '../services/partyService';
import { AchievementsShowcase } from './AchievementsShowcase';

interface PlayerProfileModalProps {
  open: boolean;
  targetUid: string | null;
  fallbackName: string;
  currentUserId: string | null;
  isGlobalAdmin?: boolean;
  friendRequests: FriendRequestDoc[];
  onSendFriendRequestByUid: (targetUid: string, targetName: string) => Promise<void>;
  onAcceptFriendRequest: (req: FriendRequestDoc) => Promise<void>;
  onRemoveFriendRequest: (reqId: string) => Promise<void>;
  onStartChatWithFriend?: (uid: string, name: string) => void;
  onOpenMyProfile?: () => void;
  onSignIn?: () => void;
  onNotify?: (msg: string) => void;
  onClose: () => void;
}

function isProfileRecentlyOnline(profile: UserPresenceProfile | null): boolean {
  if (!profile || !profile.isOnline) return false;
  const ms = profile.lastSeen?.toMillis ? profile.lastSeen.toMillis() : 0;
  if (!ms) return profile.isOnline;
  return Date.now() - ms < 5 * 60 * 1000;
}

export function PlayerProfileModal({
  open,
  targetUid,
  fallbackName,
  currentUserId,
  isGlobalAdmin = false,
  friendRequests,
  onSendFriendRequestByUid,
  onAcceptFriendRequest,
  onRemoveFriendRequest,
  onStartChatWithFriend,
  onOpenMyProfile,
  onSignIn,
  onNotify,
  onClose,
}: PlayerProfileModalProps) {
  const [profile, setProfile] = useState<UserPresenceProfile | null>(null);
  const [achievements, setAchievements] = useState<UserAchievementDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !targetUid || !currentUserId) {
      setProfile(null);
      setAchievements([]);
      setLoading(false);
      return;
    }
    setError(null);
    setLoading(true);
    const unsubProfile = subscribeToFriendProfile(targetUid, (next) => {
      setProfile(next);
      setLoading(false);
    });
    const unsubAchievements = subscribeToUserAchievements(targetUid, true, setAchievements);
    return () => {
      unsubProfile();
      unsubAchievements();
    };
  }, [open, targetUid, currentUserId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open || !targetUid) return null;

  const isSelf = Boolean(currentUserId && currentUserId === targetUid);
  const existingReq = currentUserId
    ? friendRequests.find(
        (r) =>
          (r.fromUid === currentUserId && r.toUid === targetUid) ||
          (r.toUid === currentUserId && r.fromUid === targetUid),
      ) ?? null
    : null;

  const displayName = profile?.displayName || fallbackName || 'Jogador';
  const photoUrl = safeProfilePhotoUrl(profile?.avatarPhotoUrl);
  const bannerImage = safeProfilePhotoUrl(profile?.bannerImage);
  const accentColor = safeHexColorOptional(profile?.accentColor) || '#f59e0b';
  const bannerColor = safeHexColorOptional(profile?.bannerColor) || '#1f2937';
  const title = (profile?.profileTitle || '').trim();
  const characterClass = (profile?.characterClass || '').trim();
  const bio = (profile?.bio || '').trim();
  const statusText = (profile?.statusText || '').trim();
  const online = isProfileRecentlyOnline(profile);
  const friendCode = profile?.friendCode || getFriendCodeForUid(targetUid);

  const handleAddFriend = async () => {
    setError(null);
    setBusy(true);
    try {
      await onSendFriendRequestByUid(targetUid, displayName);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível enviar o pedido de amizade.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAccept = async () => {
    if (!existingReq) return;
    setError(null);
    setBusy(true);
    try {
      await onAcceptFriendRequest(existingReq);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível aceitar o pedido.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!existingReq) return;
    setError(null);
    setBusy(true);
    try {
      await onRemoveFriendRequest(existingReq.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível atualizar amizade.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.68)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-profile-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: accentColor,
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Banner */}
        <div
          className="relative h-28 w-full overflow-hidden"
          style={{
            backgroundColor: bannerColor,
            backgroundImage: bannerImage
              ? undefined
              : `linear-gradient(135deg, ${bannerColor}, ${accentColor}55)`,
          }}
        >
          {bannerImage && (
            <img
              src={bannerImage}
              alt={`Capa de ${displayName}`}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Fechar perfil"
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-white backdrop-blur-xs cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pb-5">
          {/* Avatar + Identity */}
          <div className="relative flex items-end gap-3.5 -mt-10">
            <div
              className="h-20 w-20 rounded-2xl border-2 overflow-hidden flex items-center justify-center shrink-0 shadow-xl"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: accentColor,
              }}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserIcon className="h-8 w-8" style={{ color: 'var(--text-secondary)' }} />
              )}
            </div>

            <div className="flex-1 min-w-0 pt-3">
              <div className="flex items-center gap-2">
                <h2 id="player-profile-title" className="text-lg font-bold truncate">
                  {displayName}
                </h2>
              </div>
              {(title || characterClass) && (
                <p className="text-xs font-semibold truncate" style={{ color: accentColor }}>
                  {[title, characterClass].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Online & Status Phrase */}
          <div
            className="mt-4 rounded-2xl border p-3.5 space-y-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-color)',
            }}
          >
            {loading && !profile ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Carregando perfil do jogador...
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 min-w-0 font-medium">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        online
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                          : 'bg-zinc-500'
                      }`}
                    />
                    <span className="truncate">
                      {online ? statusText || 'Online' : statusText && statusText !== 'Online' ? `Offline · ${statusText}` : 'Offline'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    #{friendCode}
                  </span>
                </div>

                {bio ? (
                  <p className="text-xs leading-relaxed pt-1 border-t" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                    {bio}
                  </p>
                ) : (
                  <p className="text-xs italic pt-1 border-t" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                    Este jogador ainda não escreveu uma bio.
                  </p>
                )}
              </>
            )}
          </div>

          {currentUserId && (
            <div className="mt-3">
              <AchievementsShowcase
                targetUid={targetUid}
                achievements={achievements}
                isGlobalAdmin={isGlobalAdmin}
                onNotify={onNotify}
              />
            </div>
          )}

          {error && (
            <div className="mt-3 rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Relationship Actions */}
          <div className="mt-4 space-y-2">
            {!currentUserId ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignIn?.();
                }}
                className="touch-btn w-full flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: accentColor,
                  color: '#09090b',
                }}
              >
                <LogIn className="h-4 w-4" />
                Entrar para pedir amizade
              </button>
            ) : isSelf ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMyProfile?.();
                }}
                className="touch-btn w-full flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: accentColor,
                  color: '#09090b',
                }}
              >
                <Sparkles className="h-4 w-4" />
                Personalizar Meu Perfil
              </button>
            ) : existingReq?.status === 'accepted' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <UserCheck className="h-4 w-4" />
                  Vocês já são amigos
                </div>
                <div className="flex gap-2">
                  {onStartChatWithFriend && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartChatWithFriend(targetUid, displayName);
                      }}
                      className="touch-btn flex-1 flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: accentColor,
                        color: '#09090b',
                      }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Abrir Chat Privado
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRemove()}
                    className="touch-btn flex h-11 items-center justify-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 text-xs font-semibold text-red-200 cursor-pointer disabled:opacity-50"
                    title="Desfazer amizade"
                  >
                    <UserMinus className="h-4 w-4" />
                    Remover
                  </button>
                </div>
              </div>
            ) : existingReq?.status === 'pending' && existingReq.toUid === currentUserId ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAccept()}
                  className="touch-btn flex-1 flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: '#10b981',
                    color: '#052e16',
                  }}
                >
                  <Check className="h-4 w-4" />
                  Aceitar Amizade
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleRemove()}
                  className="touch-btn flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  Recusar
                </button>
              </div>
            ) : existingReq?.status === 'pending' && existingReq.fromUid === currentUserId ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRemove()}
                className="touch-btn w-full flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-semibold cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Clock className="h-4 w-4" />
                Pedido de amizade enviado · Cancelar
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleAddFriend()}
                className="touch-btn w-full flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: accentColor,
                  color: '#09090b',
                }}
              >
                <UserPlus className="h-4 w-4" />
                {busy ? 'Enviando pedido...' : 'Pedir Amizade'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
