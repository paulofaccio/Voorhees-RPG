import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  ImagePlus,
  KeyRound,
  LogIn,
  LogOut,
  Save,
  ShieldCheck,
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
  UserPresenceProfile,
  getFriendCodeForUid,
  safeProfilePhotoUrl,
  upsertMyPresence,
} from '../services/partyService';
import { GAME_GALLERY, compressImageFile } from './IconLibrary';

interface AccountProfileModalProps {
  open: boolean;
  user: User | null;
  isGlobalAdmin: boolean;
  userProfile: UserPresenceProfile | null;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type AuthTab = 'login' | 'signup';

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
  const [copiedCode, setCopiedCode] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
    target: 'signup' | 'profile',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const compressed = await compressProfileAvatar(file);
      if (target === 'signup') {
        setSignupPhoto(compressed);
      } else {
        setEditPhoto(compressed);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar a foto.',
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
      await upsertMyPresence(cleanName, true, 'Online', {
        avatarPhotoUrl: safeProfilePhotoUrl(editPhoto),
        bio: editBio.trim().slice(0, 160),
      });
      setSuccessMsg('Perfil atualizado!');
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
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl"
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
                  ? 'Personalize seu nome, foto e bio na mesa.'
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
              <div
                className="rounded-2xl border p-3.5 flex items-center gap-3.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <div
                  className="h-16 w-16 rounded-2xl border overflow-hidden flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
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

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold truncate">{editName || 'Jogador'}</span>
                    {isGlobalAdmin && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                        <ShieldCheck className="h-3 w-3" />
                        Admin
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[11px] font-mono"
                      style={{ color: 'var(--text-secondary)' }}
                    >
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
                          borderColor: selected ? 'var(--accent)' : 'var(--border-color)',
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

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">Apelido visível</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={60}
                  required
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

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
