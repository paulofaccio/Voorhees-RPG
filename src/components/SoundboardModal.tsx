import { useEffect, useState } from 'react';
import {
  Bell,
  Bird,
  Bug,
  Car,
  Cat,
  CloudFog,
  CloudLightning,
  CloudRain,
  Crosshair,
  Dog,
  DoorOpen,
  Droplets,
  EyeOff,
  Flame,
  Footprints,
  Ghost,
  GraduationCap,
  HeartPulse,
  Moon,
  Mountain,
  Music,
  Phone,
  Radio,
  Shield,
  Siren,
  Skull,
  Snowflake,
  Sparkles,
  Square,
  Sun,
  Sword,
  Train,
  Trees,
  Tv,
  Volume2,
  Wand2,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  AMBIENT_LOOPS,
  AMBIENT_MUSIC_TRACKS,
  AmbientLoopMeta,
  MusicTrackId,
  SFX_CATEGORIES,
  SOUNDBOARD_SFX,
  SfxCategory,
  SoundEffectId,
  soundEngine,
} from '../utils/soundEngine';
import {
  SCREEN_EFFECT_OPTIONS,
  ScreenVisualEffectId,
} from './AmbientRainOverlay';

export type AmbientFieldKey = AmbientLoopMeta['fieldKey'];
type BoardSection = 'sfx' | 'ambient' | 'music' | 'visual';

interface SoundboardModalProps {
  open: boolean;
  isLive: boolean;
  ambientState: Record<AmbientFieldKey, boolean>;
  activeMusic: MusicTrackId | '';
  activeScreenEffect: ScreenVisualEffectId;
  onToggleAmbient: (key: AmbientFieldKey) => void;
  onStopAllAmbient: () => void;
  onSelectMusic: (track: MusicTrackId | '') => void;
  onSelectScreenEffect: (effect: ScreenVisualEffectId) => void;
  onTriggerSfx: (id: SoundEffectId) => void;
  onClose: () => void;
}

const LOOP_ICONS: Record<AmbientFieldKey, typeof CloudRain> = {
  ambientRain: CloudRain,
  ambientStorm: CloudLightning,
  ambientFire: Flame,
  ambientWind: Wind,
  ambientOcean: Waves,
  ambientCrickets: Moon,
  ambientCave: Mountain,
  ambientDrone: Ghost,
};

const SCREEN_FX_ICONS: Record<Exclude<ScreenVisualEffectId, ''>, typeof CloudFog> = {
  fog: CloudFog,
  snow: Snowflake,
  embers: Flame,
  blood: Droplets,
  heartbeat: HeartPulse,
  darkness: EyeOff,
  glitch: Tv,
  golden: Sun,
};

const SFX_ICONS: Record<SoundEffectId, typeof CloudLightning> = {
  // Combat
  gunshot: Crosshair,
  shotgun: Crosshair,
  machinegun: Crosshair,
  reload: Crosshair,
  sword_slash: Sword,
  arrow: Sword,
  explosion: Flame,
  punch_impact: Zap,
  // Magic
  fireball: Flame,
  lightning_spell: Zap,
  arcane_cast: Wand2,
  heal_chime: Sparkles,
  shield_power: Shield,
  teleport: Sparkles,
  dark_void: Ghost,
  ice_shatter: Snowflake,
  // Horror
  thunder: CloudLightning,
  wind_gust: Wind,
  door_knock: DoorOpen,
  creak: DoorOpen,
  footsteps: Footprints,
  heavy_step: Footprints,
  laugh: Ghost,
  whisper: Sparkles,
  bell: Bell,
  heartbeat: HeartPulse,
  glass: Sparkles,
  scream: Skull,
  chains: Shield,
  clock_tick: Bell,
  crow: Bird,
  wolf_howl: Moon,
  siren: Siren,
  monster_roar: Skull,
  // Animals
  dog_bark: Dog,
  cat_meow: Cat,
  horse_neigh: Sparkles,
  rooster: Bird,
  cow_moo: Sparkles,
  sheep_bleat: Sparkles,
  owl_hoot: Moon,
  bear_growl: Skull,
  snake_hiss: Bug,
  birds_chirp: Bird,
  frog_croak: Bug,
  wild_roar: Skull,
  // Jumpscare
  jump_stinger: Zap,
  jump_slam: Skull,
  jump_shriek: Skull,
  jump_violin: Music,
  jump_door_bang: DoorOpen,
  jump_cackle: Ghost,
  jump_static: Tv,
  jump_horn: Siren,
  jump_whisper: Ghost,
  // Urban, Forest & School
  school_bell: GraduationCap,
  school_hallway: GraduationCap,
  chalk_board: GraduationCap,
  city_traffic: Car,
  police_siren: Siren,
  train_horn: Train,
  phone_ring: Phone,
  forest_leaves: Trees,
  river_splash: Waves,
  tree_fall: Trees,
  wood_chop: Trees,
  radio_tuning: Radio,
};

export function SoundboardModal({
  open,
  isLive,
  ambientState,
  activeMusic,
  activeScreenEffect,
  onToggleAmbient,
  onStopAllAmbient,
  onSelectMusic,
  onSelectScreenEffect,
  onTriggerSfx,
  onClose,
}: SoundboardModalProps) {
  const [section, setSection] = useState<BoardSection>('sfx');
  const [sfxTab, setSfxTab] = useState<SfxCategory>('combat');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeLoopCount = AMBIENT_LOOPS.filter((l) => Boolean(ambientState[l.fieldKey])).length;
  const visibleSfx = SOUNDBOARD_SFX.filter((s) => s.category === sfxTab);

  const sectionTabs: { id: BoardSection; label: string }[] = [
    { id: 'sfx', label: `Efeitos (${SOUNDBOARD_SFX.length})` },
    { id: 'ambient', label: `Ambiente${activeLoopCount > 0 ? ` · ${activeLoopCount}` : ''}` },
    { id: 'music', label: `Músicas${activeMusic ? ' · ON' : ''}` },
    { id: 'visual', label: `Tela${activeScreenEffect ? ' · ON' : ''}` },
  ];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="soundboard-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="animate-sheet-up relative w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-[var(--theme-radius)] sm:rounded-[var(--theme-radius)] border p-5 sm:p-6"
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
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="soundboard-title" className="theme-heading text-lg font-bold">
                Painel do Mestre (Som & Tela)
              </h2>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isLive
                  ? 'Exclusivo seu: tudo toca e aparece ao vivo para todos no lobby.'
                  : 'Modo local: teste sons, músicas e efeitos de tela (conecte o lobby para transmitir).'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de sons"
            className="touch-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main 4 sections */}
        <div
          role="tablist"
          aria-label="Seções do painel do Mestre"
          className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
          }}
        >
          {sectionTabs.map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(tab.id)}
                className="touch-btn h-9 rounded-[calc(var(--theme-radius-sm)-2px)] px-2 text-xs font-bold transition-colors whitespace-nowrap"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : { color: 'var(--theme-text-secondary)' }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* SECTION: SFX */}
        {section === 'sfx' && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {SFX_CATEGORIES.map((cat) => {
                const active = sfxTab === cat.id;
                const count = SOUNDBOARD_SFX.filter((s) => s.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSfxTab(cat.id)}
                    className="touch-btn flex h-9 items-center justify-center gap-1 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-semibold transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--theme-accent-soft)',
                            color: 'var(--theme-accent-text)',
                            borderColor: 'var(--theme-accent)',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            color: 'var(--theme-text-secondary)',
                            borderColor: 'var(--theme-border)',
                          }
                    }
                  >
                    <span className="truncate">{cat.label}</span>
                    <span className="font-mono text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {visibleSfx.map((sfx) => {
                const Icon = SFX_ICONS[sfx.id];
                const isJump = sfx.category === 'jumpscare';
                return (
                  <button
                    key={sfx.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onTriggerSfx(sfx.id);
                    }}
                    className="touch-btn theme-card-inset flex flex-col items-start gap-1 p-3 text-left transition-transform active:scale-95 hover:border-[var(--theme-accent)]"
                    style={
                      isJump
                        ? { borderColor: 'rgba(239, 68, 68, 0.4)' }
                        : undefined
                    }
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <Icon
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: isJump ? '#f87171' : 'var(--theme-accent-text)',
                        }}
                        aria-hidden="true"
                      />
                      <span
                        className="font-mono text-[10px]"
                        style={{ color: 'var(--theme-text-subtle)' }}
                      >
                        {sfx.durationLabel}
                      </span>
                    </div>
                    <span
                      className="text-xs font-bold leading-snug"
                      style={{ color: 'var(--theme-text)' }}
                    >
                      {sfx.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION: AMBIENT LOOPS */}
        {section === 'ambient' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Misture vários sons contínuos ao mesmo tempo.
              </p>
              {activeLoopCount > 0 && (
                <button
                  type="button"
                  onClick={onStopAllAmbient}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-1.5 px-2.5 text-[11px] font-bold"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Parar todos
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AMBIENT_LOOPS.map(({ fieldKey, label, subtitle }) => {
                const active = Boolean(ambientState[fieldKey]);
                const Icon = LOOP_ICONS[fieldKey];
                return (
                  <button
                    key={fieldKey}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onToggleAmbient(fieldKey);
                    }}
                    aria-pressed={active}
                    className="touch-btn theme-card-inset flex items-center justify-between gap-2.5 p-3 text-left transition-colors"
                    style={
                      active
                        ? {
                            borderColor: 'var(--theme-accent)',
                            backgroundColor: 'var(--theme-accent-soft)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                        style={{
                          backgroundColor: active
                            ? 'var(--theme-accent)'
                            : 'var(--theme-surface)',
                          color: active
                            ? 'var(--theme-accent-contrast)'
                            : 'var(--theme-text-muted)',
                        }}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                          {label}
                        </p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {subtitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      {active ? 'ON' : 'OFF'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION: AMBIENT MUSIC */}
        {section === 'music' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Trilhas musicais suaves em loop (toca uma por vez).
              </p>
              {activeMusic && (
                <button
                  type="button"
                  onClick={() => onSelectMusic('')}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-1.5 px-2.5 text-[11px] font-bold"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Parar música
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AMBIENT_MUSIC_TRACKS.map((track) => {
                const active = activeMusic === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onSelectMusic(active ? '' : track.id);
                    }}
                    aria-pressed={active}
                    className="touch-btn theme-card-inset flex items-center justify-between gap-2.5 p-3 text-left transition-colors"
                    style={
                      active
                        ? {
                            borderColor: 'var(--theme-accent)',
                            backgroundColor: 'var(--theme-accent-soft)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                        style={{
                          backgroundColor: active
                            ? 'var(--theme-accent)'
                            : 'var(--theme-surface)',
                          color: active
                            ? 'var(--theme-accent-contrast)'
                            : 'var(--theme-text-muted)',
                        }}
                      >
                        <Music className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                          {track.label}
                        </p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {track.subtitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      {active ? 'ON' : 'OFF'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION: LIVE SCREEN VISUAL EFFECTS */}
        {section === 'visual' && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--theme-text-muted)' }}>
                Aplica um efeito visual ao vivo na tela de todos no lobby.
              </p>
              {activeScreenEffect && (
                <button
                  type="button"
                  onClick={() => onSelectScreenEffect('')}
                  className="touch-btn theme-btn-ghost flex h-8 items-center gap-1.5 px-2.5 text-[11px] font-bold"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  Limpar tela
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SCREEN_EFFECT_OPTIONS.map((opt) => {
                const active = activeScreenEffect === opt.id;
                const Icon = SCREEN_FX_ICONS[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectScreenEffect(active ? '' : opt.id)}
                    aria-pressed={active}
                    className="touch-btn theme-card-inset flex items-center justify-between gap-2.5 p-3 text-left transition-colors"
                    style={
                      active
                        ? {
                            borderColor: 'var(--theme-accent)',
                            backgroundColor: 'var(--theme-accent-soft)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                        style={{
                          backgroundColor: active
                            ? 'var(--theme-accent)'
                            : 'var(--theme-surface)',
                          color: active
                            ? 'var(--theme-accent-contrast)'
                            : 'var(--theme-text-muted)',
                        }}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate" style={{ color: 'var(--theme-text)' }}>
                          {opt.label}
                        </p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                          {opt.subtitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      {active ? 'ON' : 'OFF'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="border-t pt-3 space-y-2"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Flashes rápidos (com som)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onTriggerSfx('thunder');
                  }}
                  className="touch-btn theme-btn-ghost h-10 text-xs font-semibold"
                >
                  ⚡ Raio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onTriggerSfx('explosion');
                  }}
                  className="touch-btn theme-btn-ghost h-10 text-xs font-semibold"
                >
                  🔥 Flash fogo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onTriggerSfx('jump_stinger');
                  }}
                  className="touch-btn theme-btn-ghost h-10 text-xs font-semibold"
                  style={{ color: '#f87171' }}
                >
                  😱 Jumpscare
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="touch-btn theme-btn-primary mt-5 flex h-11 w-full items-center justify-center px-4 text-sm font-semibold"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
