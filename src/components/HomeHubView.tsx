import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  ImagePlus,
  Leaf,
  ListOrdered,
  LogIn,
  Map as MapIcon,
  MessageCircle,
  PawPrint,
  Pencil,
  Radio,
  ScrollText,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Skull,
  SlidersHorizontal,
  Sparkles,
  StopCircle,
  Store,
  Swords,
  Table2,
  Type,
  User as UserIcon,
  Users,
  Utensils,
  Vault,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  RpgUniverse,
  RpgWorldStateDoc,
  UserPresenceProfile,
  safeHexColorOptional,
  safeProfilePhotoUrl,
} from '../services/partyService';
import { SoundPreferences, soundEngine } from '../utils/soundEngine';
import { PWAInstallButton } from './PWAInstallButton';
import { YjClimateBar, type YellowjacketsTab } from './YellowjacketsCatalog';
import type { YellowjacketsCraftKind } from '../data/yellowjacketsDefaults';

interface HomeHubViewProps {
  userDisplayName: string | null;
  userPhotoUrl?: string | null;
  currentUserId?: string | null;
  userProfile?: UserPresenceProfile | null;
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
  voorheesBio?: string;
  voorheesSocialLabels?: string[];
  onToggleSound: () => void;
  onChangeVolume: (volume: number) => void;
  onOpenEditHomeBackground?: () => void;
  onOpenFonts: () => void;
  onOpenNotifications: () => void;
  onEnterLobby: () => void;
  onOpenChats: () => void;
  onOpenSheet: () => void;
  onJoinByCode: (code: string) => void;
  onInvitePlayers?: () => void;
  onOpenPartyModal?: () => void;
  onCreateQuickParty?: () => void;
  onCloseSession?: () => void;
  onReopenSession?: () => void;
  closingSession?: boolean;
  onOpenAccount?: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenCidadeDorme?: (roomId?: string | null) => void;
  onOpenVoorhees?: () => void;
  onOpenSkillShop?: (initialTab?: 'shop' | 'classes' | 'items' | 'gangs') => void;
  onOpenCharacters?: () => void;
  hasNpcUpdate?: boolean;
  npcUpdateCount?: number;
  worldState?: RpgWorldStateDoc;
  cluesCount?: number;
  mapPinsCount?: number;
  onOpenClues?: () => void;
  onOpenMap?: () => void;
  onOpenTurnOrder?: () => void;
  onOpenRecap?: () => void;
  questsCount?: number;
  timelineCount?: number;
  vaultGoldBalance?: number;
  pendingTradesCount?: number;
  onOpenQuests?: () => void;
  onOpenEventDeck?: () => void;
  onOpenTimeline?: () => void;
  onOpenVaultTrade?: () => void;
  onBackToPreLobby?: () => void;
  universe?: RpgUniverse;
  screamCounts?: {
    skills: number;
    classes: number;
    items: number;
  };
  onOpenYellowjacketsHub?: (initialTab?: YellowjacketsTab) => void;
  onOpenYellowjacketsCraft?: (target?: 'criar' | 'cook' | 'all' | YellowjacketsCraftKind) => void;
  onSaveYjClimate?: (seasonName: string, requiredTemperature: number) => Promise<void>;
  yellowjacketsCounts?: {
    classes: number;
    animals: number;
    materials?: number;
    mechanics: number;
    traumas: number;
    sewing?: number;
    craft: number;
  };
}

export function HomeHubView({
  userDisplayName,
  userPhotoUrl,
  userProfile = null,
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
  voorheesBio = '',
  voorheesSocialLabels = [],
  onToggleSound,
  onChangeVolume,
  onOpenEditHomeBackground,
  onOpenFonts,
  onOpenNotifications,
  onEnterLobby,
  onOpenChats,
  onOpenSheet,
  onJoinByCode,
  onInvitePlayers,
  onOpenPartyModal,
  onCreateQuickParty,
  onCloseSession,
  onReopenSession,
  closingSession = false,
  onOpenAccount,
  onSignIn,
  onSignOut,
  onOpenCidadeDorme,
  onOpenVoorhees,
  onOpenSkillShop,
  onOpenCharacters,
  hasNpcUpdate = false,
  npcUpdateCount = 0,
  worldState,
  cluesCount = 0,
  mapPinsCount = 0,
  onOpenClues,
  onOpenMap,
  onOpenTurnOrder,
  onOpenRecap,
  questsCount = 0,
  timelineCount = 0,
  vaultGoldBalance = 0,
  pendingTradesCount = 0,
  onOpenQuests,
  onOpenEventDeck,
  onOpenTimeline,
  onOpenVaultTrade,
  onBackToPreLobby,
  universe = 'escola',
  screamCounts,
  onOpenYellowjacketsHub,
  onOpenYellowjacketsCraft,
  onSaveYjClimate,
  yellowjacketsCounts,
}: HomeHubViewProps) {
  const isScream = universe === 'scream';
  const isYellowjackets = universe === 'yellowjackets';
  const [codeDraft, setCodeDraft] = useState('');
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const personalizeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!personalizeOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (personalizeRef.current && !personalizeRef.current.contains(e.target as Node)) {
        setPersonalizeOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPersonalizeOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [personalizeOpen]);

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeDraft.trim();
    if (!cleaned) return;
    const cidadeIdx = cleaned.indexOf('#cidade=');
    if (cidadeIdx >= 0 && onOpenCidadeDorme) {
      const extractedCidade = decodeURIComponent(cleaned.slice(cidadeIdx + 8)).trim();
      if (extractedCidade.length >= 4) {
        soundEngine.unlock();
        onOpenCidadeDorme(extractedCidade);
        setCodeDraft('');
        return;
      }
    }
    const hashIdx = cleaned.indexOf('#party=');
    const extracted =
      hashIdx >= 0 ? decodeURIComponent(cleaned.slice(hashIdx + 7)).trim() : cleaned;
    if (extracted.length >= 4) {
      soundEngine.unlock();
      onJoinByCode(extracted);
      setCodeDraft('');
    }
  };

  const myAccent = safeHexColorOptional(userProfile?.accentColor) || 'var(--theme-accent)';
  const myBannerColor = safeHexColorOptional(userProfile?.bannerColor);
  const myBannerImage = safeProfilePhotoUrl(userProfile?.bannerImage);
  const myTitle = (userProfile?.profileTitle || '').trim();
  const myClass = (userProfile?.characterClass || '').trim();
  const myStatus = (userProfile?.statusText || '').trim();
  const chatsBadgeCount = chatCount;

  return (
    <div className="relative z-10 min-h-dvh w-full flex flex-col">
      {/* Fixed/Sticky Top Bar */}
      <nav
        aria-label="Barra superior da Central"
        className="sticky top-0 z-30 w-full border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--theme-surface) 78%, transparent)',
          borderColor: 'var(--theme-divider)',
        }}
      >
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          {/* Left: Back to Pré-Início + Admin-only Global Background Gallery Button */}
          <div className="flex items-center gap-2 min-w-0">
            {onBackToPreLobby && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onBackToPreLobby();
                }}
                aria-label="Voltar para o Pré-Início"
                className="touch-btn theme-btn-ghost flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs font-semibold whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Pré-Início</span>
              </button>
            )}
            {isGlobalAdmin && onOpenEditHomeBackground ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onOpenEditHomeBackground();
                }}
                aria-label="Trocar fundo global da tela inicial pela galeria"
                className="touch-btn flex min-h-[44px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/15 px-3 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Fundo Global</span>
                <span className="sm:hidden">Fundo</span>
              </button>
            ) : (
              <span
                className="hidden sm:inline-block text-xs font-semibold tracking-wide truncate"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {isYellowjackets
                  ? 'RPG YELLOWJACKETS'
                  : isScream
                    ? 'RPG DE SCREAM'
                    : 'ESCOLA BÍBLICA DE FÉRIAS'}
              </span>
            )}
          </div>

          {/* Right: Fixed Bell (Notifications), Chats Drawer Button, and Personalize Square */}
          <div className="flex items-center gap-2 shrink-0" ref={personalizeRef}>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                setPersonalizeOpen(false);
                onOpenNotifications();
              }}
              aria-label="Abrir notificações e eventos"
              className="touch-btn theme-btn-ghost relative flex min-h-[44px] min-w-[44px] items-center justify-center px-2.5"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold tabular-nums text-white shadow">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                setPersonalizeOpen(false);
                onOpenChats();
              }}
              aria-label="Abrir aba lateral de chats e amigos"
              className="touch-btn theme-btn-ghost relative flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Chats</span>
              {chatsBadgeCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold tabular-nums text-white shadow">
                  {chatsBadgeCount > 9 ? '9+' : chatsBadgeCount}
                </span>
              )}
              {chatsBadgeCount === 0 && pendingFriendRequests > 0 && (
                <span
                  title="Pedidos de amizade pendentes"
                  className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-400"
                />
              )}
            </button>

            {/* Square "Personalize" button in top-right corner */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  setPersonalizeOpen((prev) => !prev);
                }}
                aria-expanded={personalizeOpen}
                aria-label="Abrir opções de personalizar som e fontes"
                className="touch-btn flex min-h-[44px] flex-col items-center justify-center rounded-[var(--theme-radius-sm)] border px-2.5 py-1 text-[10px] font-bold tracking-tight transition-colors"
                style={
                  personalizeOpen
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        borderColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : {
                        backgroundColor: 'var(--theme-surface-inset)',
                        borderColor: 'var(--theme-border)',
                        color: 'var(--theme-text)',
                      }
                }
              >
                <SlidersHorizontal className="h-3.5 w-3.5 mb-0.5" aria-hidden="true" />
                <span>Personalize</span>
              </button>

              {personalizeOpen && (
                <div
                  role="dialog"
                  aria-label="Personalize som e fontes"
                  className="animate-fade-in absolute right-0 top-[calc(100%+8px)] z-50 w-72 rounded-[var(--theme-radius)] border p-4 space-y-3.5 shadow-2xl"
                  style={{
                    backgroundColor: 'var(--theme-surface-elevated)',
                    borderColor: 'var(--theme-border-strong)',
                    boxShadow: 'var(--theme-shadow-elevated)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                      Personalize
                    </span>
                    <button
                      type="button"
                      onClick={() => setPersonalizeOpen(false)}
                      aria-label="Fechar personalize"
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Sound Toggle & Slider */}
                  <div className="theme-card-inset p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          onToggleSound();
                        }}
                        aria-pressed={soundPrefs.enabled}
                        className="touch-btn flex h-9 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs font-bold"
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
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Som ligado
                          </>
                        ) : (
                          <>
                            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            Som desligado
                          </>
                        )}
                      </button>
                      <span
                        className="font-mono text-xs font-semibold tabular-nums"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {soundPrefs.enabled ? `${soundPrefs.volume}%` : 'Mudo'}
                      </span>
                    </div>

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
                  </div>

                  {/* Personal Fonts Only (Global background managed exclusively by GM) */}
                  <button
                    type="button"
                    onClick={() => {
                      setPersonalizeOpen(false);
                      onOpenFonts();
                    }}
                    className="touch-btn theme-btn-ghost flex h-11 w-full items-center justify-center gap-2 px-3 text-xs font-semibold"
                  >
                    <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Fontes e tamanho
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Floating "Personagens" Bubble (Top-Right inside Escola Bíblica Home) */}
      {!isScream && !isYellowjackets && onOpenCharacters && (
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            onOpenCharacters();
          }}
          aria-label="Abrir lista de personagens e relacionamentos"
          className="touch-btn fixed right-3 top-[72px] sm:right-6 z-20 flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/60 px-4 text-xs font-extrabold uppercase tracking-wider text-amber-100 shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98]"
          style={{
            background:
              'linear-gradient(135deg, rgba(245, 158, 11, 0.34) 0%, rgba(18, 22, 32, 0.92) 70%)',
          }}
        >
          <Users className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span>Personagens</span>
          {hasNpcUpdate && (
            <span
              className="relative flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-black tabular-nums text-white shadow"
              title="Atualização recente de relacionamento"
            >
              {npcUpdateCount > 1 ? npcUpdateCount : '•'}
            </span>
          )}
        </button>
      )}

      {/* Floating Top-Right Dock (Yellowjackets: Criar -> Cozinhar -> Mochila -> Mecânicas) */}
      {isYellowjackets && (onOpenYellowjacketsCraft || onOpenYellowjacketsHub) && (
        <aside
          aria-label="Atalhos de criação e mochila de Yellowjackets"
          className="fixed right-2.5 top-[68px] sm:right-5 z-20 flex flex-col items-end gap-1.5"
        >
          {onOpenYellowjacketsCraft && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenYellowjacketsCraft('criar');
              }}
              aria-label="Abrir Criar (Costurar, Itens, Armas e Construções)"
              className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/75 px-3.5 text-xs font-extrabold tracking-wide text-amber-100 shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
              style={{
                background:
                  'linear-gradient(135deg, rgba(245, 158, 11, 0.42) 0%, rgba(18, 22, 32, 0.94) 75%)',
              }}
            >
              <span aria-hidden="true" className="text-sm leading-none">🛠️</span>
              <span>Criar</span>
            </button>
          )}

          {onOpenYellowjacketsCraft && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenYellowjacketsCraft('cook');
              }}
              aria-label="Abrir Cozinhar"
              className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/50 bg-zinc-950/90 px-3.5 text-xs font-bold text-amber-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
            >
              <Utensils className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>Cozinhar</span>
            </button>
          )}

          {onOpenYellowjacketsHub && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenYellowjacketsHub('backpack');
              }}
              aria-label="Abrir Mochila e Vestuário"
              className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/45 bg-zinc-950/90 px-3.5 text-xs font-bold text-amber-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
            >
              <Backpack className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>Mochila</span>
            </button>
          )}

          {onOpenYellowjacketsHub && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenYellowjacketsHub('mechanic');
              }}
              aria-label="Abrir Mecânicas de Yellowjackets"
              className="touch-btn flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-zinc-950/90 px-3.5 text-xs font-bold text-zinc-100 shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300 active:scale-[0.98] whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>Mecânicas</span>
            </button>
          )}
        </aside>
      )}

      {/* Main Content Stack */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <div className="space-y-5">
          {/* Hero Title */}
          <header
            className={
              isYellowjackets
                ? 'pt-[196px] sm:pt-4 sm:pr-32 md:pr-36 lg:pr-0 pb-1 text-center space-y-1'
                : !isScream && !isYellowjackets && onOpenCharacters
                  ? 'pt-12 sm:pt-4 pb-1 text-center space-y-1'
                  : 'pt-2 pb-1 text-center space-y-1'
            }
          >
            {isYellowjackets ? (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
                <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Sobrevivência na Floresta · Yellowjackets
              </div>
            ) : isScream ? (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-red-400">
                <Skull className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Universo Slasher · Woodsboro
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Universo Escolar · Campanha Principal
              </div>
            )}
            <h1 className="theme-heading text-3xl sm:text-5xl font-extrabold tracking-wide leading-none">
              {isYellowjackets
                ? 'RPG YELLOWJACKETS'
                : isScream
                  ? 'RPG DE SCREAM'
                  : 'RPG - ESCOLA BÍBLICA DE FÉRIAS'}
            </h1>
            <p
              className="text-xs sm:text-sm font-medium tracking-wider"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {isYellowjackets || isScream ? 'Mesa separada · por Voorhees_S2' : 'por Voorhees_S2'}
            </p>
          </header>

          {/* 1. Editar Perfil */}
          <section
            aria-label="Editar Perfil"
            className="theme-card relative overflow-hidden p-4 sm:p-5"
            style={
              userDisplayName && safeHexColorOptional(userProfile?.accentColor)
                ? { borderColor: myAccent }
                : undefined
            }
          >
            {myBannerImage ? (
              <>
                <img
                  src={myBannerImage}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/55" />
              </>
            ) : myBannerColor ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  background: `linear-gradient(135deg, ${myBannerColor}, transparent 75%)`,
                }}
              />
            ) : null}

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 shadow-md"
                  style={{
                    borderColor: myAccent,
                    backgroundColor: 'var(--theme-surface-inset)',
                  }}
                >
                  {userPhotoUrl ? (
                    <img
                      src={userPhotoUrl}
                      alt={userDisplayName || 'Perfil'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-6 w-6" style={{ color: 'var(--theme-text-muted)' }} />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold truncate">
                      {userDisplayName || 'Visitante'}
                    </h2>
                    {isGlobalAdmin && (
                      <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" aria-label="Mestre" />
                    )}
                    {(myTitle || myClass) && (
                      <span className="text-xs font-semibold truncate" style={{ color: myAccent }}>
                        · {[myTitle, myClass].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {userDisplayName
                      ? myStatus && myStatus !== 'Offline'
                        ? myStatus
                        : 'Personalize foto, capa, cor de destaque, título e classe.'
                      : 'Entre ou crie sua conta para editar seu perfil e adicionar amigos.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  if (userDisplayName) {
                    (onOpenAccount ?? onSignOut)();
                  } else {
                    (onOpenAccount ?? onSignIn)();
                  }
                }}
                className="touch-btn theme-btn-primary flex min-h-[44px] shrink-0 items-center justify-center gap-2 px-5 text-xs sm:text-sm font-bold whitespace-nowrap"
                style={
                  userDisplayName && safeHexColorOptional(userProfile?.accentColor)
                    ? { backgroundColor: myAccent, color: '#09090b' }
                    : undefined
                }
              >
                {userDisplayName ? (
                  <>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Editar Perfil
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Entrar / Criar Perfil
                  </>
                )}
              </button>
            </div>
          </section>

          {/* 2. Sessão de RPG (Lobby) + Minha Ficha & Entrar por código nearby */}
          <section
            aria-label="Sessão de RPG"
            className="theme-card p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="theme-heading text-xl sm:text-2xl font-bold">
                    {isYellowjackets
                      ? 'Sessão de Yellowjackets'
                      : isScream
                        ? 'Sessão de Scream'
                        : 'Sessão de RPG'}
                  </h2>
                  <span
                    className="text-xs font-semibold"
                    style={{
                      color:
                        hasActiveParty && lobbyOpen
                          ? 'var(--positive-text)'
                          : 'var(--theme-text-muted)',
                    }}
                  >
                    ·{' '}
                    {hasActiveParty
                      ? lobbyOpen
                        ? `${partyName || 'Mesa ao Vivo'}${partyCode ? ` · Código ${partyCode}` : ''}`
                        : `${partyName || 'Mesa'} · Sessão encerrada`
                      : isGlobalAdmin
                        ? 'Mesa ainda não publicada ao vivo'
                        : 'Aguardando o Mestre abrir a mesa'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                  {hasActiveParty
                    ? lobbyOpen
                      ? isOwnerOfParty
                        ? 'A mesa está aberta. Entre no lobby para acompanhar a partida ou edite sua ficha.'
                        : 'A mesa do Mestre está aberta. Entre no lobby ou cole um código abaixo.'
                      : 'Sessão encerrada e salva para a próxima rodada. Nenhum dado foi apagado.'
                    : isGlobalAdmin
                      ? 'Abra a mesa ao vivo para os jogadores entrarem, acesse o lobby ou edite sua ficha.'
                      : 'Assim que o Mestre abrir a mesa, toque em Entrar no Lobby ou use um código.'}
                </p>
              </div>
            </div>

            {/* Primary Lobby CTA + Minha Ficha right beside it */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onEnterLobby();
                }}
                className="touch-btn theme-btn-primary flex min-h-[48px] flex-1 items-center justify-center gap-2.5 px-5 text-sm font-bold"
              >
                {hasActiveParty ? (
                  <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {hasActiveParty
                    ? lobbyOpen
                      ? 'Entrar no Lobby'
                      : isOwnerOfParty
                        ? 'Gerenciar Lobby (Salvo)'
                        : 'Mesa Encerrada'
                    : isGlobalAdmin
                      ? 'Entrar no Lobby'
                      : 'Aguardando Mesa'}
                </span>
              </button>

              {isGlobalAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onOpenSheet();
                  }}
                  className="touch-btn theme-btn-ghost flex min-h-[48px] sm:min-w-[170px] items-center justify-center gap-2 px-5 text-sm font-bold"
                >
                  <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Minha Ficha
                </button>
              )}
            </div>

            {/* Join by Code directly near Entrar no Lobby */}
            <form onSubmit={handleJoinSubmit} className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                placeholder="Cole o link ou código de outro lobby..."
                aria-label="Código ou link do lobby"
                className="theme-input min-h-[44px] flex-1 px-3.5 text-sm"
              />
              <button
                type="submit"
                disabled={codeDraft.trim().length < 4}
                className="touch-btn theme-btn-ghost min-h-[44px] px-4 text-xs sm:text-sm font-bold whitespace-nowrap disabled:opacity-40"
              >
                Entrar pelo código
              </button>
            </form>

            {/* GM Table Live Management Controls */}
            {isGlobalAdmin && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Controles do Mestre
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {onInvitePlayers && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onInvitePlayers();
                      }}
                      className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {hasActiveParty ? 'Convidar Jogadores' : 'Abrir Mesa e Convidar'}
                    </button>
                  )}

                  {!hasActiveParty && onCreateQuickParty && !onInvitePlayers && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onCreateQuickParty();
                      }}
                      className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      Abrir Mesa ao Vivo
                    </button>
                  )}

                  {onOpenPartyModal && (
                    <button
                      type="button"
                      onClick={onOpenPartyModal}
                      className="touch-btn theme-btn-ghost flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
                    >
                      <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                      Grupo
                    </button>
                  )}

                  {hasActiveParty && lobbyOpen && onCloseSession && (
                    <button
                      type="button"
                      disabled={closingSession}
                      onClick={onCloseSession}
                      className="touch-btn flex min-h-[40px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--danger-bg)',
                        color: 'var(--danger-text)',
                        borderColor: 'var(--danger-border)',
                      }}
                    >
                      <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {closingSession ? 'Encerrando...' : 'Encerrar Sessão'}
                    </button>
                  )}

                  {hasActiveParty && !lobbyOpen && onReopenSession && (
                    <button
                      type="button"
                      onClick={onReopenSession}
                      className="touch-btn theme-btn-primary flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      Reabrir Sessão
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Centered Yellowjackets Horizontal Navigation Bar below Session */}
          {isYellowjackets && onOpenYellowjacketsHub && (
            <nav
              aria-label="Guias centrais de Yellowjackets"
              className="flex flex-wrap items-center justify-center gap-2 py-0.5"
            >
              {[
                {
                  id: 'mechanic' as YellowjacketsTab,
                  label: `Mecânicas (${yellowjacketsCounts?.mechanics ?? 0})`,
                  icon: BookOpen,
                },
                {
                  id: 'animal' as YellowjacketsTab,
                  label: `Animais (${yellowjacketsCounts?.animals ?? 0})`,
                  icon: PawPrint,
                },
                {
                  id: 'material' as YellowjacketsTab,
                  label: `Materiais (${yellowjacketsCounts?.materials ?? 0})`,
                  icon: Leaf,
                },
                {
                  id: 'trauma' as YellowjacketsTab,
                  label: `Traumas (${yellowjacketsCounts?.traumas ?? 0})`,
                  icon: AlertTriangle,
                },
              ].map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenYellowjacketsHub(btn.id);
                    }}
                    className="touch-btn theme-btn-ghost inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-xs sm:text-sm font-bold whitespace-nowrap"
                  >
                    <Icon className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* 2.2 No Episódio Anterior (Recap) */}
          {onOpenRecap && (
            isGlobalAdmin ||
            Boolean(worldState?.recapTitle?.trim() || worldState?.recapText?.trim())
          ) && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenRecap();
              }}
              className="touch-btn theme-card group w-full flex items-start justify-between gap-4 p-4 sm:p-5 text-left transition-all hover:border-[var(--theme-accent)] active:scale-[0.99]"
              style={
                isScream
                  ? { borderColor: 'rgba(220, 38, 38, 0.38)' }
                  : undefined
              }
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border ${
                    isScream
                      ? 'border-red-500/45 bg-red-600/20 text-red-300'
                      : 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                  }`}
                >
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-widest ${
                        isScream ? 'text-red-300' : 'text-amber-300'
                      }`}
                    >
                      No Episódio Anterior
                      {worldState?.recapEpisode?.trim() ? ` · ${worldState.recapEpisode.trim()}` : ''}
                    </span>
                  </div>
                  <h2 className="theme-heading text-base sm:text-lg font-bold truncate">
                    {worldState?.recapTitle?.trim() ||
                      (isGlobalAdmin
                        ? 'Escrever resumo da sessão anterior'
                        : 'Resumo da campanha')}
                  </h2>
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--theme-text-muted)' }}>
                    {worldState?.recapText?.trim() ||
                      'Adicione o resumo dos acontecimentos da última sessão para todos relembrarem antes de jogar.'}
                  </p>
                </div>
              </div>
              <span
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs font-bold self-center"
                style={{
                  backgroundColor: 'var(--theme-surface-inset)',
                  borderColor: 'var(--theme-border)',
                  color: 'var(--theme-text)',
                }}
              >
                <span>{isGlobalAdmin && !worldState?.recapText?.trim() ? 'Editar' : 'Ler'}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          )}

          {/* 2.3 Ferramentas da Campanha (Mural de Pistas, Mapa, Ordem de Turnos, Missões, Cartas, Linha do Tempo, Baú) */}
          {(onOpenClues || onOpenMap || onOpenTurnOrder || onOpenQuests || onOpenEventDeck || onOpenTimeline || onOpenVaultTrade) && (
            <section
              aria-label="Ferramentas da Campanha"
              className="theme-card p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="theme-heading text-base sm:text-lg font-extrabold tracking-wide">
                    Ferramentas da Campanha
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    {worldState && worldState.turnEntries.length > 0
                      ? `Rodada ${worldState.turnRound} · Turno atual: ${
                          worldState.turnEntries[
                            Math.min(worldState.turnActiveIndex, worldState.turnEntries.length - 1)
                          ]?.name ?? '—'
                        }`
                      : 'Pistas, mapa, missões, cartas ao vivo, linha do tempo e economia do grupo.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {onOpenClues && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenClues();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Search className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Mural de Pistas</span>
                    </span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                      {cluesCount}
                    </span>
                  </button>
                )}

                {onOpenMap && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenMap();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <MapIcon className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Mapa Interativo</span>
                    </span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                      {mapPinsCount}
                    </span>
                  </button>
                )}

                {onOpenTurnOrder && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenTurnOrder();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <ListOrdered className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Ordem de Turnos</span>
                    </span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                      {worldState?.turnEntries?.length ?? 0}
                    </span>
                  </button>
                )}

                {onOpenQuests && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenQuests();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Compass className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Missões</span>
                    </span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                      {questsCount}
                    </span>
                  </button>
                )}

                {onOpenEventDeck && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenEventDeck();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Sparkles className="h-4 w-4 text-purple-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Cartas de Evento</span>
                    </span>
                  </button>
                )}

                {onOpenTimeline && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenTimeline();
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Clock className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Linha do Tempo</span>
                    </span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                      {timelineCount}
                    </span>
                  </button>
                )}

                {onOpenVaultTrade && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenVaultTrade();
                    }}
                    className="touch-btn theme-btn-ghost sm:col-span-3 flex min-h-[48px] items-center justify-between gap-2 px-3.5 text-xs sm:text-sm font-bold"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Vault className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">Baú do Grupo & Trocas Diretas</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      {pendingTradesCount > 0 && (
                        <span className="rounded-md bg-emerald-500 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-black tabular-nums">
                          {pendingTradesCount} nova{pendingTradesCount === 1 ? '' : 's'}
                        </span>
                      )}
                      <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-amber-200 tabular-nums">
                        $ {vaultGoldBalance}
                      </span>
                    </span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* 2.4 Yellowjackets Classes & Atributos (Preserved in place with Climate) */}
          {isYellowjackets && onOpenYellowjacketsHub && (
            <section
              aria-label="Classes e Atributos de Yellowjackets"
              className="theme-card p-5 space-y-3.5"
              style={{ borderColor: 'rgba(245, 158, 11, 0.45)' }}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-amber-400/45 bg-amber-500/20 text-amber-300">
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="theme-heading text-base sm:text-lg font-extrabold tracking-wide leading-snug">
                    YELLOWJACKETS — CLASSES &amp; ATRIBUTOS
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                    {isGlobalAdmin
                      ? 'Gerencie classes da Colmeia, atributos, perícias base e clima atual dos sobreviventes.'
                      : 'Consulte classes, habilidades da Colmeia, atributos e perícias da campanha.'}
                  </p>
                </div>
              </div>

              <YjClimateBar
                seasonName={worldState?.seasonName || 'Outono'}
                requiredTemperature={worldState?.requiredTemperature ?? 20}
                isGlobalAdmin={isGlobalAdmin}
                onSaveClimate={onSaveYjClimate}
                compact
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onOpenYellowjacketsHub('class');
                  }}
                  className="touch-btn theme-btn-primary flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs font-bold whitespace-nowrap"
                >
                  <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Classes &amp; Colmeia ({yellowjacketsCounts?.classes ?? 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onOpenYellowjacketsHub('attributes');
                  }}
                  className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs font-bold whitespace-nowrap"
                >
                  <Table2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Atributos &amp; Perícias</span>
                </button>
              </div>
            </section>
          )}

          {/* 2.5 Universe Catalog & Shop */}
          {!isYellowjackets && onOpenSkillShop && (
            <section
              aria-label={
                isScream
                  ? 'RPG DE SCREAM - CATÁLOGO & LOJA'
                  : 'ESCOLA BÍBLICA DE FÉRIAS RPG - LOJA DE HABILIDADES'
              }
              className="theme-card p-5 space-y-3.5"
              style={
                isScream
                  ? { borderColor: 'rgba(220, 38, 38, 0.45)' }
                  : undefined
              }
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border ${
                    isScream
                      ? 'border-red-500/45 bg-red-600/20 text-red-300'
                      : 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {isScream ? (
                    <Skull className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Store className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="theme-heading text-base sm:text-lg font-extrabold tracking-wide leading-snug">
                    {isScream
                      ? 'RPG DE SCREAM - CATÁLOGO & LOJA'
                      : 'ESCOLA BÍBLICA DE FÉRIAS RPG - LOJA DE HABILIDADES'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                    {isScream
                      ? isGlobalAdmin
                        ? 'Adicione e gerencie habilidades, classes e itens com foto para o universo Scream (sem gangues). As compras são feitas no lobby aberto.'
                        : 'Consulte as habilidades, classes e itens visuais cadastrados pelo Mestre para o universo Scream. As compras são feitas no lobby aberto.'
                      : 'Consulte todas as 48 habilidades da loja ($ e ★), as 5 classes jogáveis, as 8 gangues e a lista completa de itens antes ou durante a sessão. As compras são feitas no lobby aberto.'}
                  </p>
                </div>
              </div>

              {isScream ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('shop');
                    }}
                    className="touch-btn theme-btn-primary flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Habilidades ({screamCounts?.skills ?? 0})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('classes');
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Classes ({screamCounts?.classes ?? 0})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('items');
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Itens ({screamCounts?.items ?? 0})
                    </span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('shop');
                    }}
                    className="touch-btn theme-btn-primary flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Habilidades (48)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('classes');
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Classes (5)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('items');
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Itens (7)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onOpenSkillShop('gangs');
                    }}
                    className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-0 items-center justify-center gap-2 px-3 text-xs sm:text-sm font-bold"
                  >
                    <Swords className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Gangues (8)</span>
                  </button>
                </div>
              )}
            </section>
          )}

          {/* 3. Text Divider: Sobre o criador */}
          <div className="flex items-center gap-3 py-1" role="separator" aria-label="Sobre o criador">
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--theme-divider)' }} />
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Sobre o criador
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--theme-divider)' }} />
          </div>

          {/* 4. Conheça Voorhees */}
          {onOpenVoorhees && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenVoorhees();
              }}
              className="touch-btn theme-card group w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left transition-all hover:border-[var(--theme-accent)] active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border"
                  style={{
                    backgroundColor: 'var(--theme-accent-soft)',
                    borderColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-text)',
                  }}
                >
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="theme-heading text-base sm:text-lg font-bold">
                      Conheça Voorhees
                    </h2>
                    {isGlobalAdmin && (
                      <span className="text-[11px] font-semibold text-amber-300">
                        · Editável
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {voorheesSocialLabels.length > 0
                      ? voorheesSocialLabels.join(' · ')
                      : voorheesBio.trim()
                        ? voorheesBio.trim()
                        : isGlobalAdmin
                          ? 'Clique para adicionar sua biografia e redes sociais.'
                          : 'Veja a biografia e as redes sociais oficiais do criador.'}
                  </p>
                </div>
              </div>

              <span
                className="inline-flex h-10 shrink-0 items-center gap-1 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold"
                style={{
                  backgroundColor: 'var(--theme-surface-inset)',
                  borderColor: 'var(--theme-border)',
                  color: 'var(--theme-text)',
                }}
              >
                <span>Abrir</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          )}

          {/* Bottom Utility: Install / Share App */}
          <div className="pt-1 flex justify-center">
            <PWAInstallButton />
          </div>
        </div>
      </main>
    </div>
  );
}
