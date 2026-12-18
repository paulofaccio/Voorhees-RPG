import { FormEvent, useState } from 'react';
import {
  Bell,
  Image as ImageIcon,
  LogIn,
  MessageCircle,
  Radio,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Type,
  User as UserIcon,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SoundPreferences, soundEngine } from '../utils/soundEngine';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeHubViewProps {
  userDisplayName: string | null;
  userPhotoUrl?: string | null;
  isGlobalAdmin?: boolean;
  hasActiveParty: boolean;
  lobbyOpen?: boolean;
  partyName: string;
  partyCode: string | null;
  chatCount: number;
  unreadNotifications: number;
  onlineFriendsCount: number;
  pendingFriendRequests: number;
  isOwnerOfParty: boolean;
  soundPrefs: SoundPreferences;
  onToggleSound: () => void;
  onChangeVolume: (volume: number) => void;
  onOpenBackground: () => void;
  onOpenEditHomeBackground?: () => void;
  onOpenFonts: () => void;
  onOpenNotifications: () => void;
  onOpenFriends: () => void;
  onEnterLobby: () => void;
  onOpenChats: () => void;
  onOpenSheet: () => void;
  onJoinByCode: (code: string) => void;
  onOpenAccount?: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function HomeHubView({
  userDisplayName,
  userPhotoUrl,
  isGlobalAdmin = false,
  hasActiveParty,
  lobbyOpen = true,
  partyName,
  partyCode,
  chatCount,
  unreadNotifications,
  onlineFriendsCount,
  pendingFriendRequests,
  isOwnerOfParty,
  soundPrefs,
  onToggleSound,
  onChangeVolume,
  onOpenBackground,
  onOpenEditHomeBackground,
  onOpenFonts,
  onOpenNotifications,
  onOpenFriends,
  onEnterLobby,
  onOpenChats,
  onOpenSheet,
  onJoinByCode,
  onOpenAccount,
  onSignIn,
  onSignOut,
}: HomeHubViewProps) {
  const [codeDraft, setCodeDraft] = useState('');

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeDraft.trim();
    if (!cleaned) return;
    const hashIdx = cleaned.indexOf('#party=');
    const extracted =
      hashIdx >= 0 ? decodeURIComponent(cleaned.slice(hashIdx + 7)).trim() : cleaned;
    if (extracted.length >= 4) {
      soundEngine.unlock();
      onJoinByCode(extracted);
      setCodeDraft('');
    }
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-4xl flex-col justify-center px-4 py-8 sm:px-6">
      <div className="space-y-6">
        {/* Title Banner */}
        <header className="theme-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--theme-accent-text)' }}
              >
                Central da Mesa
              </p>
              <span
                className="text-[11px] font-medium opacity-80"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                · Criado por Voorhees_S2
              </span>
            </div>
            <h1 className="theme-heading mt-1.5 text-3xl sm:text-4xl font-bold leading-tight">
              {partyName || 'Ficha de Status RPG'}
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              {hasActiveParty
                ? !lobbyOpen
                  ? 'A sessão do lobby está encerrada (salva para a próxima!). Use os chats, amigos e avisos livremente.'
                  : isOwnerOfParty
                    ? 'Seu lobby está pronto. Entre na mesa, converse no privado ou edite sua ficha.'
                    : 'Você está conectado a uma mesa. Converse por fora, veja amigos online ou entre no lobby.'
                : 'Converse com amigos, veja quem está online ou entre com o código de um lobby.'}
            </p>
          </div>

          <div className="flex flex-wrap shrink-0 items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenFriends();
              }}
              aria-label="Abrir amigos e quem está online"
              className="touch-btn theme-btn-ghost relative flex h-10 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Amigos</span>
              {(onlineFriendsCount > 0 || pendingFriendRequests > 0) && (
                <span
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                  style={{
                    backgroundColor:
                      pendingFriendRequests > 0 ? '#ef4444' : '#10b981',
                  }}
                >
                  {pendingFriendRequests > 0
                    ? pendingFriendRequests
                    : onlineFriendsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenNotifications();
              }}
              aria-label="Abrir notificações e eventos"
              className="touch-btn theme-btn-ghost relative flex h-10 w-10 items-center justify-center"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

            {userDisplayName ? (
              <button
                type="button"
                onClick={onOpenAccount ?? onSignOut}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-2 pl-2 pr-3 text-xs font-semibold whitespace-nowrap"
                title="Abrir meu perfil"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/30">
                  {userPhotoUrl ? (
                    <img
                      src={userPhotoUrl}
                      alt={userDisplayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <span className="max-w-[115px] truncate">{userDisplayName}</span>
                {isGlobalAdmin && (
                  <ShieldCheck
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-label="Admin"
                  />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAccount ?? onSignIn}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-2 px-4 text-xs font-bold whitespace-nowrap"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Entrar / Criar Conta
              </button>
            )}
          </div>
        </header>

        {/* Main Hub Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onEnterLobby();
            }}
            className="touch-btn theme-card group flex flex-col items-start justify-between gap-4 p-5 text-left transition-all hover:border-[var(--theme-accent)] active:scale-[0.98]"
          >
            <span
              className="flex h-11 w-11 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor:
                  hasActiveParty && !lobbyOpen
                    ? 'var(--theme-surface-inset)'
                    : 'var(--theme-accent)',
                color:
                  hasActiveParty && !lobbyOpen
                    ? 'var(--theme-text-muted)'
                    : 'var(--theme-accent-contrast)',
              }}
            >
              {hasActiveParty ? (
                <Radio className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Users className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="theme-heading text-lg font-bold">
                {hasActiveParty
                  ? lobbyOpen
                    ? 'Entrar no Lobby'
                    : isOwnerOfParty
                      ? 'Gerenciar Lobby (Salvo)'
                      : 'Lobby Encerrado'
                  : 'Prévia do Lobby'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                {hasActiveParty
                  ? lobbyOpen && partyCode
                    ? `Sessão aberta · código ${partyCode.slice(0, 6)}...`
                    : 'Salvo para a próxima sessão. Nenhum dado foi apagado.'
                  : 'Veja personagens, efeitos e turnos de dado em tempo real.'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onOpenChats();
            }}
            className="touch-btn theme-card group flex flex-col items-start justify-between gap-4 p-5 text-left transition-all hover:border-[var(--theme-accent)] active:scale-[0.98]"
          >
            <span
              className="flex h-11 w-11 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="theme-heading text-lg font-bold">
                Chats Privados
                {chatCount > 0 && (
                  <span
                    className="ml-2 font-mono text-xs font-bold"
                    style={{ color: 'var(--theme-accent-text)' }}
                  >
                    ({chatCount})
                  </span>
                )}
              </h2>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                Converse por fora com os jogadores ou interprete personagens secretos.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onOpenSheet();
            }}
            className="touch-btn theme-card group flex flex-col items-start justify-between gap-4 p-5 text-left transition-all hover:border-[var(--theme-accent)] active:scale-[0.98]"
          >
            <span
              className="flex h-11 w-11 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-surface-inset)',
                color: 'var(--theme-text)',
              }}
            >
              <ScrollText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="theme-heading text-lg font-bold">Minha Ficha</h2>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                Edite vida, escudo, atributos, inventário, magias e controle da mesa.
              </p>
            </div>
          </button>
        </div>

        {/* Join by Code Bar */}
        <form onSubmit={handleJoinSubmit} className="theme-card flex flex-col sm:flex-row gap-2.5 p-4">
          <input
            type="text"
            value={codeDraft}
            onChange={(e) => setCodeDraft(e.target.value)}
            placeholder="Cole o link ou código do lobby de um amigo..."
            aria-label="Código ou link do lobby"
            className="theme-input h-11 flex-1 px-3.5 text-sm"
          />
          <button
            type="submit"
            disabled={codeDraft.trim().length < 4}
            className="touch-btn theme-btn-primary h-11 px-5 text-sm font-bold whitespace-nowrap disabled:opacity-40"
          >
            Entrar pelo código
          </button>
        </form>

        {/* Basic Player Preferences Bar (Sound, Background, Fonts) */}
        <section
          aria-label="Opções rápidas do jogador"
          className="theme-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onToggleSound();
              }}
              aria-pressed={soundPrefs.enabled}
              className="touch-btn flex h-10 items-center gap-2 rounded-[var(--theme-radius-sm)] border px-3.5 text-xs font-bold whitespace-nowrap"
              style={
                soundPrefs.enabled
                  ? {
                      backgroundColor: 'var(--theme-accent-soft)',
                      color: 'var(--theme-accent-text)',
                      borderColor: 'var(--theme-accent)',
                    }
                  : {
                      backgroundColor: 'var(--danger-bg)',
                      color: 'var(--danger-text)',
                      borderColor: 'var(--danger-border)',
                    }
              }
            >
              {soundPrefs.enabled ? (
                <>
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Som ligado
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                  Som desligado
                </>
              )}
            </button>

            <div className="flex items-center gap-2 min-w-[140px] flex-1 max-w-[210px]">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!soundPrefs.enabled}
                value={soundPrefs.volume}
                onChange={(e) => {
                  soundEngine.unlock();
                  onChangeVolume(Number(e.target.value));
                }}
                aria-label="Volume do som"
                className="w-full cursor-pointer accent-[var(--theme-accent)] disabled:opacity-40"
              />
              <span
                className="w-9 text-right font-mono text-xs tabular-nums"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {soundPrefs.enabled ? `${soundPrefs.volume}%` : 'Mudo'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isGlobalAdmin && onOpenEditHomeBackground && (
              <button
                type="button"
                onClick={onOpenEditHomeBackground}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/40 bg-amber-500/15 px-3.5 text-xs font-bold text-amber-200 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Editar Início
              </button>
            )}
            <button
              type="button"
              onClick={onOpenBackground}
              className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Fundo
            </button>
            <button
              type="button"
              onClick={onOpenFonts}
              className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap"
            >
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              Fontes
            </button>
          </div>
        </section>

        <p
          className="text-center text-xs font-semibold tracking-wide opacity-80"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          Criado por Voorhees_S2
        </p>
      </div>
    </div>
  );
}
