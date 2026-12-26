import { ChangeEvent, FormEvent, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Camera,
  ChevronRight,
  Compass,
  Flame,
  ImagePlus,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Skull,
  Trash2,
  Unlock,
  User as UserIcon,
  UserPlus,
  Wand2,
} from 'lucide-react';
import {
  formatAuthErrorMessage,
  signInWithGoogle,
  signInWithNickname,
  signUpWithNickname,
} from '../firebase';
import {
  HomeConfigDoc,
  UserPresenceProfile,
  safeProfilePhotoUrl,
  upsertMyPresence,
} from '../services/partyService';
import { NpcPhotoCropModal } from './NpcPhotoCropModal';
import { soundEngine } from '../utils/soundEngine';

export type WorldCoverField =
  | 'worldEscolaCoverImage'
  | 'worldScreamCoverImage'
  | 'worldWitchCoverImage'
  | 'worldCidadeCoverImage'
  | 'worldYellowjacketsCoverImage';

interface PreLobbyViewProps {
  user: User | null;
  authReady: boolean;
  userDisplayName: string | null;
  userPhotoUrl: string | null;
  userProfile: UserPresenceProfile | null;
  isGlobalAdmin: boolean;
  homeConfig?: HomeConfigDoc;
  activeCidadeRoomId?: string;
  activeCidadeOpen?: boolean;
  onEnterWorld: () => void;
  onEnterScream: () => void;
  onEnterYellowjackets?: () => void;
  onToggleYellowjacketsLock?: () => Promise<void>;
  onOpenCidadeDorme?: (roomId?: string | null) => void;
  onUpdateWorldCover?: (field: WorldCoverField, coverDataUrl: string) => Promise<void>;
  onOpenAccount: () => void;
  onSignOut: () => void;
  onEditPreLobbyBg?: () => void;
  onNotify?: (msg: string) => void;
}

type AuthTab = 'login' | 'signup';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Formato de imagem inválido.'));
      }
    };
    reader.readAsDataURL(file);
  });
}

function CoverEditorControls({
  label,
  hasCover,
  busy,
  onSelectFile,
  onClearCover,
}: {
  label: string;
  hasCover: boolean;
  busy: boolean;
  onSelectFile: (e: ChangeEvent<HTMLInputElement>) => void;
  onClearCover: () => void;
}) {
  return (
    <div className="relative z-20 flex items-center gap-1.5">
      <label
        className="touch-btn flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-black/70 px-2.5 text-[11px] font-bold text-white backdrop-blur-md transition-colors hover:border-amber-300/70 hover:bg-black/85"
        title={`Editar foto de capa: ${label}`}
      >
        <Camera className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
        <span>{busy ? '...' : hasCover ? 'Trocar capa' : 'Capa'}</span>
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={onSelectFile}
          className="sr-only"
        />
      </label>
      {hasCover && (
        <button
          type="button"
          disabled={busy}
          onClick={onClearCover}
          aria-label={`Remover capa de ${label}`}
          className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-red-400/40 bg-black/75 text-red-200 backdrop-blur-md transition-colors hover:bg-red-900/75"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function PreLobbyView({
  user,
  authReady,
  userDisplayName,
  userPhotoUrl,
  userProfile,
  isGlobalAdmin,
  homeConfig,
  activeCidadeRoomId = '',
  activeCidadeOpen = false,
  onEnterWorld,
  onEnterScream,
  onEnterYellowjackets,
  onToggleYellowjacketsLock,
  onOpenCidadeDorme,
  onUpdateWorldCover,
  onOpenAccount,
  onSignOut,
  onEditPreLobbyBg,
  onNotify,
}: PreLobbyViewProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState(false);
  const [screamLockedNotice, setScreamLockedNotice] = useState(false);
  const [yjLockedNotice, setYjLockedNotice] = useState(false);
  const [togglingYjLock, setTogglingYjLock] = useState(false);

  const [savingCoverField, setSavingCoverField] = useState<WorldCoverField | null>(null);
  const [cropPending, setCropPending] = useState<{
    field: WorldCoverField;
    label: string;
    accentColor: string;
    imageDataUrl: string;
  } | null>(null);

  const safePhoto = safeProfilePhotoUrl(userPhotoUrl ?? userProfile?.avatarPhotoUrl);
  const displayName = userDisplayName || user?.displayName || 'Jogador';

  const escolaCover = safeProfilePhotoUrl(homeConfig?.worldEscolaCoverImage);
  const screamCover = safeProfilePhotoUrl(homeConfig?.worldScreamCoverImage);
  const witchCover = safeProfilePhotoUrl(homeConfig?.worldWitchCoverImage);
  const cidadeCover = safeProfilePhotoUrl(homeConfig?.worldCidadeCoverImage);
  const yellowjacketsCover = safeProfilePhotoUrl(homeConfig?.worldYellowjacketsCoverImage);
  const yellowjacketsUnlocked = Boolean(homeConfig?.yellowjacketsUnlocked);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      soundEngine.unlock();
      if (authTab === 'signup') {
        const cred = await signUpWithNickname(nickname, password);
        const cleanName = (
          cred.user.displayName ||
          nickname.trim() ||
          'Jogador'
        ).slice(0, 60);
        await upsertMyPresence(cleanName, true, 'Online');
        setPassword('');
        onNotify?.(`Conta criada! Bem-vindo, ${cleanName}.`);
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
      }
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      soundEngine.unlock();
      const cred = await signInWithGoogle();
      const name = (cred.user.displayName || 'Jogador').slice(0, 60);
      await upsertMyPresence(name, true, 'Online');
      onNotify?.(`Conectado como ${name}!`);
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLockedClick = () => {
    setLockedNotice(true);
    onNotify?.('Este RPG ainda está trancado. Aguarde o lançamento!');
  };

  const handleScreamLockedClick = () => {
    setScreamLockedNotice(true);
    onNotify?.('O RPG de Scream está temporariamente trancado pelo Mestre.');
  };

  const handleYjLockedClick = () => {
    setYjLockedNotice(true);
    onNotify?.('O RPG Yellowjackets está trancado pelo Mestre. Aguarde ele liberar!');
  };

  const handleSelectCoverFile = async (
    field: WorldCoverField,
    label: string,
    accentColor: string,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isGlobalAdmin || !onUpdateWorldCover) return;
    try {
      const imageDataUrl = await readFileAsDataUrl(file);
      setCropPending({ field, label, accentColor, imageDataUrl });
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Não foi possível abrir a capa para recorte.',
      );
    }
  };

  const handleConfirmCoverCrop = async (croppedDataUrl: string) => {
    if (!cropPending || !onUpdateWorldCover) return;
    setSavingCoverField(cropPending.field);
    try {
      await onUpdateWorldCover(cropPending.field, croppedDataUrl);
      onNotify?.(`Capa de ${cropPending.label} atualizada!`);
      setCropPending(null);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Não foi possível salvar a capa.',
      );
    } finally {
      setSavingCoverField(null);
    }
  };

  const handleClearCover = async (field: WorldCoverField, label: string) => {
    if (!onUpdateWorldCover) return;
    setSavingCoverField(field);
    try {
      await onUpdateWorldCover(field, '');
      onNotify?.(`Capa de ${label} removida.`);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Não foi possível remover a capa.',
      );
    } finally {
      setSavingCoverField(null);
    }
  };

  return (
    <div className="relative z-10 min-h-dvh w-full flex flex-col">
      {/* Top Bar */}
      <header
        className="w-full border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--theme-surface) 72%, transparent)',
          borderColor: 'var(--theme-divider)',
        }}
      >
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider truncate" style={{ color: 'var(--theme-text)' }}>
                Portal RPG
              </p>
              <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Pré-Início
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGlobalAdmin && onEditPreLobbyBg && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onEditPreLobbyBg();
                }}
                aria-label="Editar fundo do Pré-Início para todos"
                className="touch-btn flex min-h-[44px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/15 px-3 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Fundo do Pré-Início</span>
                <span className="sm:hidden">Fundo</span>
              </button>
            )}

            {user && (
              <>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="touch-btn theme-btn-ghost flex min-h-[44px] items-center gap-2 px-3 text-xs font-semibold whitespace-nowrap"
                >
                  {safePhoto ? (
                    <img
                      src={safePhoto}
                      alt={displayName}
                      className="h-6 w-6 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="max-w-[110px] truncate">{displayName}</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="Sair da conta"
                  className="touch-btn theme-btn-ghost flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`mx-auto flex w-full ${user ? 'max-w-5xl' : 'max-w-4xl'} flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6`}>
        {!authReady ? (
          <div className="theme-card w-full max-w-md p-6 text-center space-y-2">
            <p className="theme-heading text-base font-bold">Preparando portal...</p>
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Verificando sua conta.
            </p>
          </div>
        ) : !user ? (
          /* Signed-out Gate: ONLY Login / Sign Up */
          <section
            aria-label="Login do Pré-Início"
            className="theme-card w-full max-w-md p-5 sm:p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: 'color-mix(in srgb, var(--theme-surface-elevated) 92%, transparent)' }}
          >
            <div className="text-center space-y-1.5">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: 'var(--theme-accent-soft)',
                  borderColor: 'var(--theme-accent)',
                  color: 'var(--theme-accent-text)',
                }}
              >
                <KeyRound className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="theme-heading text-xl font-extrabold tracking-tight">
                Entrar no Portal RPG
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                Faça login para liberar o acesso ao mundo RPG.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-100"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleGoogleLogin()}
              disabled={busy}
              className="touch-btn theme-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 px-4 text-sm font-bold whitespace-nowrap"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              {busy ? 'Conectando...' : 'Entrar com Google'}
            </button>

            <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--theme-text-subtle)' }}>
              <span className="h-px flex-1" style={{ backgroundColor: 'var(--theme-divider)' }} />
              <span>ou com apelido e senha</span>
              <span className="h-px flex-1" style={{ backgroundColor: 'var(--theme-divider)' }} />
            </div>

            <div
              className="grid grid-cols-2 gap-1.5 rounded-xl border p-1"
              style={{
                backgroundColor: 'var(--theme-surface-inset)',
                borderColor: 'var(--theme-border)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setError(null);
                }}
                className="touch-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors"
                style={
                  authTab === 'login'
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setError(null);
                }}
                className="touch-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors"
                style={
                  authTab === 'signup'
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Criar conta
              </button>
            </div>

            <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="prelobby-nickname"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Apelido
                </label>
                <input
                  id="prelobby-nickname"
                  type="text"
                  required
                  minLength={2}
                  maxLength={32}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Seu apelido na mesa"
                  className="theme-input h-11 w-full px-3.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="prelobby-password"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Senha
                </label>
                <input
                  id="prelobby-password"
                  type="password"
                  required
                  minLength={6}
                  maxLength={64}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="theme-input h-11 w-full px-3.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="touch-btn theme-btn-ghost flex min-h-[48px] w-full items-center justify-center gap-2 border px-4 text-sm font-bold whitespace-nowrap"
              >
                {authTab === 'signup' ? (
                  <>
                    <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {busy ? 'Criando...' : 'Criar conta e entrar'}
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {busy ? 'Entrando...' : 'Entrar com apelido'}
                  </>
                )}
              </button>
            </form>
          </section>
        ) : (
          /* Signed-in Gateway: World Selection */
          <section aria-label="Escolha o Mundo RPG" className="w-full space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                {isGlobalAdmin ? (
                  <>
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Mestre conectado
                  </>
                ) : (
                  <>Sessão liberada</>
                )}
              </div>
              <h1 className="theme-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
                Olá, {displayName}
              </h1>
              <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Selecione o universo abaixo para começar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {/* Unlocked World 1: RPG - Escola Bíblica de Férias */}
              <div
                className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-amber-400/55 p-6 text-left shadow-2xl transition-all hover:border-amber-300 hover:-translate-y-0.5"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(245, 158, 11, 0.22) 0%, rgba(18, 22, 32, 0.92) 60%)',
                }}
              >
                {escolaCover && (
                  <>
                    <img
                      src={escolaCover}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/35"
                    />
                  </>
                )}

                <button
                  type="button"
                  aria-label="Entrar em RPG - Escola Bíblica de Férias"
                  onClick={() => {
                    soundEngine.unlock();
                    onEnterWorld();
                  }}
                  className="absolute inset-0 z-10 cursor-pointer"
                />

                <div className="relative z-10 pointer-events-none flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-zinc-950 shadow-lg">
                    <Compass className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 drop-shadow">
                      Disponível agora
                    </span>
                    {isGlobalAdmin && onUpdateWorldCover && (
                      <div className="pointer-events-auto">
                        <CoverEditorControls
                          label="Escola Bíblica"
                          hasCover={Boolean(escolaCover)}
                          busy={savingCoverField === 'worldEscolaCoverImage'}
                          onSelectFile={(e) =>
                            void handleSelectCoverFile(
                              'worldEscolaCoverImage',
                              'Escola Bíblica',
                              '#f59e0b',
                              e,
                            )
                          }
                          onClearCover={() =>
                            void handleClearCover('worldEscolaCoverImage', 'Escola Bíblica')
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative z-10 pointer-events-none space-y-1.5">
                  <h2 className="theme-heading text-xl font-extrabold uppercase tracking-wide text-white drop-shadow">
                    RPG - ESCOLA BÍBLICA DE FÉRIAS
                  </h2>
                  <p className="text-xs leading-relaxed text-zinc-200 drop-shadow">
                    Entre no universo principal da Escola, acesse sua ficha, o lobby da mesa ao vivo, personagens e bate-papos.
                  </p>
                </div>

                <div className="relative z-10 pointer-events-none flex min-h-[48px] w-full items-center justify-between rounded-xl bg-amber-400 px-4 text-sm font-extrabold uppercase tracking-wider text-zinc-950 shadow-md transition-colors group-hover:bg-amber-300 whitespace-nowrap">
                  <span>Entrar na Escola</span>
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </div>
              </div>

              {/* World 2: RPG DE SCREAM (Locked for players; Master-only access) */}
              {isGlobalAdmin ? (
                <div
                  className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-red-500/55 p-6 text-left shadow-2xl transition-all hover:border-red-400 hover:-translate-y-0.5"
                  style={{
                    background:
                      'linear-gradient(155deg, rgba(220, 38, 38, 0.24) 0%, rgba(12, 10, 14, 0.94) 65%)',
                  }}
                >
                  {screamCover && (
                    <>
                      <img
                        src={screamCover}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/35"
                      />
                    </>
                  )}

                  <button
                    type="button"
                    aria-label="Entrar em RPG de Scream como Mestre"
                    onClick={() => {
                      soundEngine.unlock();
                      onEnterScream();
                    }}
                    className="absolute inset-0 z-10 cursor-pointer"
                  />

                  <div className="relative z-10 pointer-events-none flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-950/60">
                      <Skull className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300 text-right drop-shadow">
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Trancado · Só Mestre</span>
                      </span>
                      {onUpdateWorldCover && (
                        <div className="pointer-events-auto">
                          <CoverEditorControls
                            label="RPG de Scream"
                            hasCover={Boolean(screamCover)}
                            busy={savingCoverField === 'worldScreamCoverImage'}
                            onSelectFile={(e) =>
                              void handleSelectCoverFile(
                                'worldScreamCoverImage',
                                'RPG de Scream',
                                '#ef4444',
                                e,
                              )
                            }
                            onClearCover={() =>
                              void handleClearCover('worldScreamCoverImage', 'RPG de Scream')
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 pointer-events-none space-y-1.5">
                    <h2 className="theme-heading text-xl font-extrabold uppercase tracking-wide text-white drop-shadow">
                      RPG DE SCREAM
                    </h2>
                    <p className="text-xs leading-relaxed text-zinc-200 drop-shadow">
                      Trancado para todos os jogadores enquanto você prepara o PDF, classes, itens e habilidades no privado.
                    </p>
                  </div>

                  <div className="relative z-10 pointer-events-none flex min-h-[48px] w-full items-center justify-between rounded-xl bg-red-600 px-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition-colors group-hover:bg-red-500 whitespace-nowrap">
                    <span>Entrar (Mestre)</span>
                    <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              ) : (
                <div
                  className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-red-500/20 p-6 text-left opacity-85 transition-colors hover:border-red-500/35"
                  style={{
                    background:
                      'linear-gradient(155deg, rgba(127, 29, 29, 0.34) 0%, rgba(12, 10, 14, 0.94) 65%)',
                  }}
                >
                  {screamCover && (
                    <>
                      <img
                        src={screamCover}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/75 to-black/45"
                      />
                    </>
                  )}
                  <button
                    type="button"
                    aria-disabled="true"
                    aria-label="RPG de Scream trancado"
                    onClick={handleScreamLockedClick}
                    className="absolute inset-0 z-10 cursor-not-allowed"
                  />
                  <div className="relative z-10 pointer-events-none flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-400/25 bg-red-950/60 text-red-300/70">
                      <Skull className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Trancado
                    </span>
                  </div>

                  <div className="relative z-10 pointer-events-none space-y-1.5">
                    <h2 className="theme-heading text-xl font-extrabold uppercase tracking-wide text-zinc-100">
                      RPG DE SCREAM
                    </h2>
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {screamLockedNotice
                        ? 'O RPG de Scream está temporariamente trancado pelo Mestre. Aguarde a liberação!'
                        : 'Campanha em preparo pelo Mestre. Esta opção permanecerá bloqueada até o lançamento.'}
                    </p>
                  </div>

                  <div className="relative z-10 pointer-events-none flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/15 bg-black/50 px-4 text-sm font-bold uppercase tracking-wider text-zinc-300 whitespace-nowrap">
                    <span>Opção Bloqueada</span>
                    <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              )}

              {/* Locked World 3: RPG - CONGREGAÇÃO DAS BRUXAS */}
              <div
                className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-purple-400/25 p-6 text-left opacity-90 transition-colors hover:border-purple-400/45"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(109, 40, 217, 0.34) 0%, rgba(15, 10, 24, 0.94) 65%)',
                }}
              >
                {witchCover && (
                  <>
                    <img
                      src={witchCover}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-black/40"
                    />
                  </>
                )}

                <button
                  type="button"
                  aria-disabled="true"
                  aria-label="RPG - Congregação das Bruxas trancado"
                  onClick={handleLockedClick}
                  className="absolute inset-0 z-10 cursor-not-allowed"
                />

                <div className="relative z-10 pointer-events-none flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-950/75 text-purple-300/85">
                    <Wand2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200/85">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Trancado
                    </span>
                    {isGlobalAdmin && onUpdateWorldCover && (
                      <div className="pointer-events-auto">
                        <CoverEditorControls
                          label="Congregação das Bruxas"
                          hasCover={Boolean(witchCover)}
                          busy={savingCoverField === 'worldWitchCoverImage'}
                          onSelectFile={(e) =>
                            void handleSelectCoverFile(
                              'worldWitchCoverImage',
                              'Congregação das Bruxas',
                              '#a855f7',
                              e,
                            )
                          }
                          onClearCover={() =>
                            void handleClearCover(
                              'worldWitchCoverImage',
                              'Congregação das Bruxas',
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative z-10 pointer-events-none space-y-1.5">
                  <h2 className="theme-heading text-xl font-extrabold uppercase tracking-wide text-zinc-100 drop-shadow">
                    RPG - CONGREGAÇÃO DAS BRUXAS
                  </h2>
                  <p className="text-xs leading-relaxed text-zinc-200/90 drop-shadow">
                    {lockedNotice
                      ? 'Esta campanha ainda está bloqueada. Aguarde a abertura oficial pelo Mestre!'
                      : 'Nova campanha em preparo. Esta opção permanecerá bloqueada até o lançamento.'}
                  </p>
                </div>

                <div className="relative z-10 pointer-events-none flex min-h-[48px] w-full items-center justify-between rounded-xl border border-purple-300/20 bg-black/50 px-4 text-sm font-bold uppercase tracking-wider text-purple-100/80 whitespace-nowrap">
                  <span>Opção Bloqueada</span>
                  <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                </div>
              </div>

              {/* World 4: RPG - YELLOWJACKETS (Starts locked, GM has direct Open/Lock button) */}
              {(() => {
                const canEnterYj = isGlobalAdmin || yellowjacketsUnlocked;
                return (
                  <div
                    className={`group relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border p-6 text-left shadow-2xl transition-all ${
                      canEnterYj
                        ? 'border-amber-400/55 hover:border-amber-300 hover:-translate-y-0.5'
                        : 'border-amber-500/20 opacity-90 hover:border-amber-400/40'
                    }`}
                    style={{
                      background:
                        'linear-gradient(155deg, rgba(180, 83, 9, 0.30) 0%, rgba(16, 22, 16, 0.94) 65%)',
                    }}
                  >
                    {yellowjacketsCover && (
                      <>
                        <img
                          src={yellowjacketsCover}
                          alt=""
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                            canEnterYj ? 'opacity-55 group-hover:scale-105' : 'opacity-40'
                          }`}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-black/35"
                        />
                      </>
                    )}

                    <button
                      type="button"
                      aria-disabled={!canEnterYj}
                      aria-label={
                        canEnterYj
                          ? 'Entrar em RPG - Yellowjackets'
                          : 'RPG - Yellowjackets trancado'
                      }
                      onClick={() => {
                        if (canEnterYj && onEnterYellowjackets) {
                          soundEngine.unlock();
                          onEnterYellowjackets();
                        } else {
                          handleYjLockedClick();
                        }
                      }}
                      className={`absolute inset-0 z-10 ${canEnterYj ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                    />

                    <div className="relative z-10 pointer-events-none flex items-start justify-between gap-3">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg ${
                          yellowjacketsUnlocked
                            ? 'bg-amber-400 text-zinc-950'
                            : 'border border-amber-400/35 bg-amber-950/75 text-amber-300'
                        }`}
                      >
                        <Flame className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-right drop-shadow ${
                            yellowjacketsUnlocked ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {yellowjacketsUnlocked ? (
                            <>
                              <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Aberto aos jogadores</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{isGlobalAdmin ? 'Trancado · Só Mestre' : 'Trancado'}</span>
                            </>
                          )}
                        </span>

                        {isGlobalAdmin && (
                          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
                            {onToggleYellowjacketsLock && (
                              <button
                                type="button"
                                disabled={togglingYjLock}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  setTogglingYjLock(true);
                                  try {
                                    await onToggleYellowjacketsLock();
                                  } finally {
                                    setTogglingYjLock(false);
                                  }
                                }}
                                className={`touch-btn relative z-20 flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-extrabold backdrop-blur-md transition-colors whitespace-nowrap ${
                                  yellowjacketsUnlocked
                                    ? 'border-rose-400/50 bg-black/75 text-rose-200 hover:bg-rose-950/80'
                                    : 'border-emerald-400/60 bg-emerald-600/80 text-white hover:bg-emerald-500'
                                }`}
                              >
                                {yellowjacketsUnlocked ? (
                                  <>
                                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span>{togglingYjLock ? '...' : 'Trancar'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span>{togglingYjLock ? '...' : 'Abrir para jogadores'}</span>
                                  </>
                                )}
                              </button>
                            )}
                            {onUpdateWorldCover && (
                              <CoverEditorControls
                                label="Yellowjackets"
                                hasCover={Boolean(yellowjacketsCover)}
                                busy={savingCoverField === 'worldYellowjacketsCoverImage'}
                                onSelectFile={(e) =>
                                  void handleSelectCoverFile(
                                    'worldYellowjacketsCoverImage',
                                    'RPG Yellowjackets',
                                    '#f59e0b',
                                    e,
                                  )
                                }
                                onClearCover={() =>
                                  void handleClearCover(
                                    'worldYellowjacketsCoverImage',
                                    'RPG Yellowjackets',
                                  )
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 pointer-events-none space-y-1.5">
                      <h2 className="theme-heading text-xl font-extrabold uppercase tracking-wide text-white drop-shadow">
                        RPG - YELLOWJACKETS
                      </h2>
                      <p className="text-xs leading-relaxed text-zinc-200 drop-shadow">
                        {!canEnterYj && yjLockedNotice
                          ? 'O Mestre ainda está preparando a floresta de Yellowjackets. Aguarde ele abrir!'
                          : 'Sobrevivência na floresta: classes editáveis, mochila, cozinhar, construções, animais, armas, mecânicas e traumas.'}
                      </p>
                    </div>

                    <div
                      className={`relative z-10 pointer-events-none flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 text-sm font-extrabold uppercase tracking-wider shadow-md whitespace-nowrap ${
                        canEnterYj
                          ? 'bg-amber-400 text-zinc-950 transition-colors group-hover:bg-amber-300'
                          : 'border border-white/15 bg-black/50 text-zinc-300'
                      }`}
                    >
                      <span>
                        {yellowjacketsUnlocked
                          ? 'Entrar em Yellowjackets'
                          : isGlobalAdmin
                            ? 'Entrar (Mestre)'
                            : 'Opção Bloqueada'}
                      </span>
                      {canEnterYj ? (
                        <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Dedicated Cidade Dorme Card right below the RPG worlds */}
            {onOpenCidadeDorme && (
              <div
                className="group relative w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden rounded-2xl border p-5 text-left shadow-xl transition-all hover:border-indigo-400/70 hover:-translate-y-0.5"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(67, 56, 202, 0.22) 0%, rgba(15, 18, 28, 0.92) 65%)',
                  borderColor:
                    activeCidadeRoomId && activeCidadeOpen
                      ? 'rgba(129, 140, 248, 0.65)'
                      : 'rgba(129, 140, 248, 0.35)',
                }}
              >
                {cidadeCover && (
                  <>
                    <img
                      src={cidadeCover}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/50"
                    />
                  </>
                )}

                <button
                  type="button"
                  aria-label="Abrir Cidade Dorme"
                  onClick={() => {
                    soundEngine.unlock();
                    onOpenCidadeDorme();
                  }}
                  className="absolute inset-0 z-10 cursor-pointer"
                />

                <div className="relative z-10 pointer-events-none flex items-start sm:items-center gap-4 min-w-0">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/40"
                    style={{
                      backgroundColor: 'rgba(79, 70, 229, 0.34)',
                      color: '#c7d2fe',
                    }}
                  >
                    <Moon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="theme-heading text-lg font-extrabold uppercase tracking-wide text-white drop-shadow">
                        Cidade Dorme
                      </h2>
                      <span
                        className="text-xs font-semibold drop-shadow"
                        style={{
                          color:
                            activeCidadeRoomId && activeCidadeOpen
                              ? '#6ee7b7'
                              : '#c7d2fe',
                        }}
                      >
                        ·{' '}
                        {activeCidadeRoomId && activeCidadeOpen
                          ? `Sala Aberta · ${activeCidadeRoomId}`
                          : 'Edição Guerra Civil'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-200 drop-shadow">
                      {activeCidadeRoomId && activeCidadeOpen
                        ? 'A partida está aberta pelo Mestre! Entre para receber seu papel secreto, enfrentar climas e votar.'
                        : isGlobalAdmin
                          ? 'Crie uma sala de Cidade Dorme, edite papéis personalizados, escolha climas e controle as fases.'
                          : 'Modo social Máfia vs Civis vs Bobo com 14 papéis, climas animados e chat secreto.'}
                    </p>
                  </div>
                </div>

                <div className="relative z-20 flex flex-wrap sm:flex-nowrap items-center justify-end gap-2 shrink-0">
                  {isGlobalAdmin && onUpdateWorldCover && (
                    <CoverEditorControls
                      label="Cidade Dorme"
                      hasCover={Boolean(cidadeCover)}
                      busy={savingCoverField === 'worldCidadeCoverImage'}
                      onSelectFile={(e) =>
                        void handleSelectCoverFile(
                          'worldCidadeCoverImage',
                          'Cidade Dorme',
                          '#818cf8',
                          e,
                        )
                      }
                      onClearCover={() =>
                        void handleClearCover('worldCidadeCoverImage', 'Cidade Dorme')
                      }
                    />
                  )}
                  <div className="pointer-events-none flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-colors group-hover:bg-indigo-400 whitespace-nowrap">
                    <span>
                      {activeCidadeRoomId && activeCidadeOpen
                        ? 'Entrar na Partida'
                        : isGlobalAdmin
                          ? 'Abrir Cidade Dorme'
                          : 'Acessar Sala'}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {cropPending && (
        <NpcPhotoCropModal
          open={Boolean(cropPending)}
          npcName={cropPending.label}
          title={`Recortar capa · ${cropPending.label}`}
          imageDataUrl={cropPending.imageDataUrl}
          accentColor={cropPending.accentColor}
          aspectRatio={16 / 10}
          maxBytes={185000}
          saving={savingCoverField === cropPending.field}
          onCancel={() => {
            if (!savingCoverField) {
              setCropPending(null);
            }
          }}
          onConfirm={handleConfirmCoverCrop}
        />
      )}
    </div>
  );
}
