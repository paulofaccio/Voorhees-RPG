import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  ImagePlus,
  KeyRound,
  LogIn,
  LogOut,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import {
  formatAuthErrorMessage,
  signInWithGoogle,
  signInWithNickname,
  signOutUser,
  signUpWithNickname,
  updateAuthDisplayName,
} from '../firebase';
import {
  UserAchievementDoc,
  UserPresenceProfile,
  getFriendCodeForUid,
  safeHexColorOptional,
  safeProfilePhotoUrl,
  subscribeToUserAchievements,
  upsertMyPresence,
} from '../services/partyService';
import { GAME_GALLERY, compressImageFile } from './IconLibrary';
import { AchievementsShowcase } from './AchievementsShowcase';

interface AccountProfileModalProps {
  open: boolean;
  user: User | null;
  isGlobalAdmin: boolean;
  userProfile: UserPresenceProfile | null;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type AuthTab = 'login' | 'signup';

const ACCENT_SWATCHES = [
  { hex: '#f59e0b', label: 'Âmbar' },
  { hex: '#10b981', label: 'Esmeralda' },
  { hex: '#ef4444', label: 'Carmesim' },
  { hex: '#3b82f6', label: 'Safira' },
  { hex: '#8b5cf6', label: 'Arcano' },
  { hex: '#ec4899', label: 'Rubi' },
  { hex: '#06b6d4', label: 'Ciano' },
];

const BANNER_SWATCHES = [
  { hex: '#1f2937', label: 'Ardósia' },
  { hex: '#312e81', label: 'Noite Arcana' },
  { hex: '#4c1d95', label: 'Místico' },
  { hex: '#7f1d1d', label: 'Sangue' },
  { hex: '#064e3b', label: 'Floresta' },
  { hex: '#78350f', label: 'Forja' },
];

const CLASS_SUGGESTIONS = [
  'Guerreiro',
  'Mago',
  'Ladino',
  'Clérigo',
  'Arqueiro',
  'Bardo',
  'Paladino',
  'Feiticeiro',
];

async function compressProfileAvatar(file: File): Promise<string> {
  const attempts: Array<[number, number]> = [
    [320, 0.78],
    [256, 0.7],
    [192, 0.62],
    [144, 0.55],
  ];
  for (const [dim, quality] of attempts) {
    const dataUrl = await compressImageFile(file, dim, quality);
    if (dataUrl.length <= 215000) {
      return dataUrl;
    }
  }
  throw new Error('A foto ficou muito grande. Tente outra imagem menor.');
}

async function compressProfileBanner(file: File): Promise<string> {
  const attempts: Array<[number, number]> = [
    [640, 0.72],
    [520, 0.64],
    [400, 0.56],
    [320, 0.5],
  ];
  for (const [dim, quality] of attempts) {
    const dataUrl = await compressImageFile(file, dim, quality);
    if (dataUrl.length <= 215000) {
      return dataUrl;
    }
  }
  throw new Error('A imagem de capa ficou muito grande. Tente outra menor.');
}

export function AccountProfileModal({
  open,
  user,
  isGlobalAdmin,
  userProfile,
  onClose,
  onNotify,
}: AccountProfileModalProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [signupPhoto, setSignupPhoto] = useState('');

  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editClass, setEditClass] = useState('');
  const [editAccentColor, setEditAccentColor] = useState('#f59e0b');
  const [editBannerColor, setEditBannerColor] = useState('#1f2937');
  const [editBannerImage, setEditBannerImage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [achievements, setAchievements] = useState<UserAchievementDoc[]>([]);

  useEffect(() => {
    if (!open || !user) {
      setAchievements([]);
      return;
    }
    return subscribeToUserAchievements(user.uid, true, setAchievements);
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    if (user) {
      setEditName(
        (userProfile?.displayName || user.displayName || 'Jogador').slice(0, 60),
      );
      setEditBio((userProfile?.bio || '').slice(0, 160));
      setEditPhoto(safeProfilePhotoUrl(userProfile?.avatarPhotoUrl));
      const existingStatus = (userProfile?.statusText || '').trim();
      setEditStatus(
        existingStatus && existingStatus !== 'Offline'
          ? existingStatus.slice(0, 80)
          : 'Online',
      );
      setEditTitle((userProfile?.profileTitle || '').slice(0, 40));
      setEditClass((userProfile?.characterClass || '').slice(0, 32));
      setEditAccentColor(safeHexColorOptional(userProfile?.accentColor) || '#f59e0b');
      setEditBannerColor(safeHexColorOptional(userProfile?.bannerColor) || '#1f2937');
      setEditBannerImage(safeProfilePhotoUrl(userProfile?.bannerImage));
    }
  }, [open, user, userProfile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const friendCode = user
    ? userProfile?.friendCode || getFriendCodeForUid(user.uid)
    : '';

  const handlePhotoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'signup' | 'profile' | 'banner',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const compressed =
        target === 'banner'
          ? await compressProfileBanner(file)
          : await compressProfileAvatar(file);
      if (target === 'signup') {
        setSignupPhoto(compressed);
      } else if (target === 'banner') {
        setEditBannerImage(compressed);
      } else {
        setEditPhoto(compressed);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar a imagem.',
      );
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      if (authTab === 'signup') {
        const cred = await signUpWithNickname(nickname, password);
        const cleanName = (
          cred.user.displayName ||
          nickname.trim() ||
          'Jogador'
        ).slice(0, 60);
        await upsertMyPresence(cleanName, true, 'Online', {
          avatarPhotoUrl: safeProfilePhotoUrl(signupPhoto),
          bio: '',
        });
        setPassword('');
        onNotify?.('Conta criada e perfil salvo!');
        onClose();
      } else {
        const cred = await signInWithNickname(nickname, password);
        const cleanName = (
          cred.user.displayName ||
          nickname.trim() ||
          'Jogador'
        ).slice(0, 60);
        await upsertMyPresence(cleanName, true, 'Online');
        setPassword('');
        onNotify?.(`Bem-vindo de volta, ${cleanName}!`);
        onClose();
      }
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithGoogle();
      const name = (cred.user.displayName || 'Jogador').slice(0, 60);
      await upsertMyPresence(name, true, 'Online');
      onNotify?.(`Conectado como ${name}!`);
      onClose();
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanName = editName.trim().slice(0, 60);
    if (cleanName.length < 2) {
      setError('O nome do perfil precisa ter pelo menos 2 caracteres.');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      await updateAuthDisplayName(cleanName);
      const cleanStatus = editStatus.trim().slice(0, 80) || 'Online';
      await upsertMyPresence(cleanName, true, cleanStatus, {
        avatarPhotoUrl: safeProfilePhotoUrl(editPhoto),
        bio: editBio.trim().slice(0, 160),
        statusText: cleanStatus,
        accentColor: safeHexColorOptional(editAccentColor),
        bannerColor: safeHexColorOptional(editBannerColor),
        bannerImage: safeProfilePhotoUrl(editBannerImage),
        profileTitle: editTitle.trim().slice(0, 40),
        characterClass: editClass.trim().slice(0, 32),
      });
      setSuccessMsg('Perfil personalizado salvo!');
      onNotify?.('Perfil salvo com sucesso!');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível salvar o perfil.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setError(null);
    try {
      await signOutUser();
      onNotify?.('Você saiu da conta.');
      onClose();
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyCode = async () => {
    if (!friendCode) return;
    try {
      await navigator.clipboard.writeText(friendCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const previewAccent = safeHexColorOptional(editAccentColor) || '#f59e0b';
  const previewBannerBg = safeHexColorOptional(editBannerColor) || '#1f2937';

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.68)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-profile-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {user ? <UserIcon className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
            </span>
            <div>
              <h2 id="account-profile-title" className="text-base font-bold leading-tight">
                {user ? 'Meu Perfil' : 'Conta e Perfil'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {user
                  ? 'Personalize capa, cor de destaque, título, classe, status e foto.'
                  : 'Entre com apelido e senha ou use sua conta Google.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
            }}
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {!user ? (
            <>
              <div
                className="grid grid-cols-2 gap-1.5 rounded-2xl p-1 border"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setError(null);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer"
                  style={
                    authTab === 'login'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setError(null);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer"
                  style={
                    authTab === 'signup'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Criar Conta
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {authTab === 'signup' && (
                  <div
                    className="rounded-2xl border p-3 space-y-2.5"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-14 w-14 rounded-2xl border overflow-hidden flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        {signupPhoto ? (
                          <img
                            src={signupPhoto}
                            alt="Foto de perfil"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserIcon
                            className="h-6 w-6"
                            style={{ color: 'var(--text-secondary)' }}
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <p className="text-xs font-semibold">Foto de perfil (opcional)</p>
                        <div className="flex flex-wrap gap-1.5">
                          <label
                            className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              borderColor: 'var(--border-color)',
                            }}
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            Escolher foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => void handlePhotoUpload(e, 'signup')}
                              disabled={busy}
                            />
                          </label>
                          {signupPhoto && (
                            <button
                              type="button"
                              onClick={() => setSignupPhoto('')}
                              className="inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] cursor-pointer"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                borderColor: 'var(--border-color)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                              Remover
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {GAME_GALLERY.slice(0, 6).map((asset) => {
                        const selected = signupPhoto === asset.url;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => setSignupPhoto(asset.url)}
                            className="h-10 w-10 rounded-xl overflow-hidden border shrink-0 transition-transform cursor-pointer"
                            style={{
                              borderColor: selected
                                ? 'var(--accent)'
                                : 'var(--border-color)',
                              boxShadow: selected ? '0 0 0 2px var(--accent-soft)' : undefined,
                            }}
                            title={asset.label}
                          >
                            <img
                              src={asset.url}
                              alt={asset.label}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold">Apelido</label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    maxLength={60}
                    required
                    placeholder="Ex: Kael, Luna, MestrePaulo"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold">
                    <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--text-secondary)' }} />
                    Senha (mínimo 6 caracteres)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    placeholder="••••••"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  {busy
                    ? 'Aguarde...'
                    : authTab === 'signup'
                      ? 'Criar Conta e Entrar'
                      : 'Entrar com Apelido'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t" style={{ borderColor: 'var(--border-color)' }} />
                <span
                  className="px-3 text-[11px] uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  ou
                </span>
                <div className="flex-1 border-t" style={{ borderColor: 'var(--border-color)' }} />
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                <LogIn className="h-4 w-4" />
                Continuar com Google
              </button>
            </>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Live Profile Card Preview */}
              <div
                className="overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: previewAccent,
                }}
              >
                <div
                  className="relative h-24 w-full overflow-hidden"
                  style={{
                    backgroundColor: previewBannerBg,
                    backgroundImage: editBannerImage
                      ? undefined
                      : `linear-gradient(135deg, ${previewBannerBg}, ${previewAccent}55)`,
                  }}
                >
                  {editBannerImage && (
                    <img
                      src={editBannerImage}
                      alt="Capa do perfil"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                </div>

                <div className="relative px-3.5 pb-3.5 pt-2">
                  <div className="flex items-end gap-3 -mt-9">
                    <div
                      className="h-16 w-16 rounded-2xl border-2 overflow-hidden flex items-center justify-center shrink-0 shadow-lg"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: previewAccent,
                      }}
                    >
                      {editPhoto ? (
                        <img
                          src={editPhoto}
                          alt={editName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserIcon
                          className="h-7 w-7"
                          style={{ color: 'var(--text-secondary)' }}
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pt-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold truncate text-white">
                          {editName || 'Jogador'}
                        </span>
                        {isGlobalAdmin && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            <ShieldCheck className="h-3 w-3" />
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] truncate font-medium" style={{ color: previewAccent }}>
                        {[editTitle.trim(), editClass.trim()].filter(Boolean).join(' · ') || 'Aventureiro'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-zinc-300">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 mr-1.5 align-middle" />
                      {editStatus.trim() || 'Online'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                        Código: <strong className="text-zinc-200">{friendCode}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode()}
                        className="inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        {copiedCode ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedCode ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cover Banner Customization */}
              <div className="space-y-2 rounded-2xl border p-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    <Sparkles className="h-3.5 w-3.5" style={{ color: previewAccent }} />
                    Capa do Perfil
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Enviar capa
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handlePhotoUpload(e, 'banner')}
                        disabled={busy}
                      />
                    </label>
                    {editBannerImage && (
                      <button
                        type="button"
                        onClick={() => setEditBannerImage('')}
                        className="inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-secondary)',
                        }}
                        title="Remover imagem de capa"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {GAME_GALLERY.slice(0, 6).map((asset) => {
                    const selected = editBannerImage === asset.url;
                    return (
                      <button
                        key={`banner-${asset.id}`}
                        type="button"
                        onClick={() => setEditBannerImage(asset.url)}
                        className="h-9 w-14 rounded-lg overflow-hidden border shrink-0 transition-transform cursor-pointer"
                        style={{
                          borderColor: selected ? previewAccent : 'var(--border-color)',
                          boxShadow: selected ? `0 0 0 2px ${previewAccent}55` : undefined,
                        }}
                        title={`Capa: ${asset.label}`}
                      >
                        <img
                          src={asset.url}
                          alt={asset.label}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Cor base da capa:
                  </span>
                  {BANNER_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => {
                        setEditBannerColor(s.hex);
                        setEditBannerImage('');
                      }}
                      className="h-6 w-6 rounded-full border cursor-pointer"
                      style={{
                        backgroundColor: s.hex,
                        borderColor:
                          editBannerColor === s.hex && !editBannerImage
                            ? '#ffffff'
                            : 'rgba(255,255,255,0.2)',
                      }}
                      title={s.label}
                    />
                  ))}
                  <input
                    type="color"
                    value={previewBannerBg}
                    onChange={(e) => {
                      setEditBannerColor(e.target.value);
                      setEditBannerImage('');
                    }}
                    aria-label="Cor personalizada da capa"
                    className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </div>
              </div>

              {/* Accent Color Picker */}
              <div className="space-y-2 rounded-2xl border p-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    <Palette className="h-3.5 w-3.5" style={{ color: previewAccent }} />
                    Cor de destaque
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {previewAccent.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => setEditAccentColor(s.hex)}
                      className="h-7 w-7 rounded-full border-2 transition-transform cursor-pointer"
                      style={{
                        backgroundColor: s.hex,
                        borderColor: previewAccent.toLowerCase() === s.hex ? '#ffffff' : 'transparent',
                        transform: previewAccent.toLowerCase() === s.hex ? 'scale(1.1)' : undefined,
                      }}
                      title={s.label}
                    />
                  ))}
                  <input
                    type="color"
                    value={previewAccent}
                    onChange={(e) => setEditAccentColor(e.target.value)}
                    aria-label="Escolher cor de destaque personalizada"
                    className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </div>
              </div>

              {/* Avatar Photo */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Foto de perfil</span>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Enviar do aparelho
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handlePhotoUpload(e, 'profile')}
                        disabled={busy}
                      />
                    </label>
                    {editPhoto && (
                      <button
                        type="button"
                        onClick={() => setEditPhoto('')}
                        className="inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {GAME_GALLERY.slice(0, 6).map((asset) => {
                    const selected = editPhoto === asset.url;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => setEditPhoto(asset.url)}
                        className="h-10 w-10 rounded-xl overflow-hidden border shrink-0 transition-transform cursor-pointer"
                        style={{
                          borderColor: selected ? previewAccent : 'var(--border-color)',
                          boxShadow: selected ? `0 0 0 2px ${previewAccent}55` : undefined,
                        }}
                        title={asset.label}
                      >
                        <img
                          src={asset.url}
                          alt={asset.label}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nickname & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold">Apelido visível</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={60}
                    required
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold">Título</label>
                    <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                      {editTitle.length}/40
                    </span>
                  </div>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={40}
                    placeholder="Ex: Guardião Arcano"
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Class */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Classe</label>
                  <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {editClass.length}/32
                  </span>
                </div>
                <input
                  type="text"
                  value={editClass}
                  onChange={(e) => setEditClass(e.target.value)}
                  maxLength={32}
                  placeholder="Ex: Mago, Guerreiro, Ladino..."
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {CLASS_SUGGESTIONS.map((cls) => {
                    const selected = editClass.trim().toLowerCase() === cls.toLowerCase();
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setEditClass(cls)}
                        className="rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer"
                        style={
                          selected
                            ? {
                                backgroundColor: `${previewAccent}33`,
                                borderColor: previewAccent,
                                color: '#ffffff',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-color)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status Phrase */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Frase de status</label>
                  <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {editStatus.length}/80
                  </span>
                </div>
                <input
                  type="text"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  maxLength={80}
                  placeholder="Ex: Pronto para a próxima missão!"
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Bio / Descrição curta</label>
                  <span
                    className="text-[11px] tabular-nums"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {editBio.length}/160
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  maxLength={160}
                  placeholder="Ex: Guerreiro focado em proteção e roleplay..."
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none resize-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {user && (
                <AchievementsShowcase
                  targetUid={user.uid}
                  achievements={achievements}
                  isGlobalAdmin={isGlobalAdmin}
                  onNotify={onNotify}
                />
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold text-red-300 border-red-500/30 bg-red-500/10 cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  <Save className="h-4 w-4" />
                  {busy ? 'Salvando...' : 'Salvar Perfil'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
