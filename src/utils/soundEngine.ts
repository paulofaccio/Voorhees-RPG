export type AmbientLoopId =
  | 'rain'
  | 'wind'
  | 'fire'
  | 'ocean'
  | 'crickets'
  | 'cave'
  | 'storm'
  | 'dark_drone';

export type MusicTrackId =
  | 'tavern'
  | 'lofi_night'
  | 'gothic_organ'
  | 'mystery'
  | 'epic_battle'
  | 'horror_ambience'
  | 'elven_forest'
  | 'school_day';

export type SfxCategory =
  | 'combat'
  | 'magic'
  | 'horror'
  | 'animals'
  | 'jumpscare'
  | 'places';

export type SoundEffectId =
  // Horror, Suspense & Environment (18)
  | 'thunder'
  | 'wind_gust'
  | 'door_knock'
  | 'creak'
  | 'footsteps'
  | 'heavy_step'
  | 'laugh'
  | 'whisper'
  | 'bell'
  | 'heartbeat'
  | 'glass'
  | 'scream'
  | 'chains'
  | 'clock_tick'
  | 'crow'
  | 'wolf_howl'
  | 'siren'
  | 'monster_roar'
  // Gunfire & Combat (8)
  | 'gunshot'
  | 'shotgun'
  | 'machinegun'
  | 'reload'
  | 'sword_slash'
  | 'arrow'
  | 'explosion'
  | 'punch_impact'
  // Magic & Powers (8)
  | 'fireball'
  | 'lightning_spell'
  | 'arcane_cast'
  | 'heal_chime'
  | 'shield_power'
  | 'teleport'
  | 'dark_void'
  | 'ice_shatter'
  // Animals: Domestic & Wild (12)
  | 'dog_bark'
  | 'cat_meow'
  | 'horse_neigh'
  | 'rooster'
  | 'cow_moo'
  | 'sheep_bleat'
  | 'owl_hoot'
  | 'bear_growl'
  | 'snake_hiss'
  | 'birds_chirp'
  | 'frog_croak'
  | 'wild_roar'
  // Jumpscare (9)
  | 'jump_stinger'
  | 'jump_slam'
  | 'jump_shriek'
  | 'jump_violin'
  | 'jump_door_bang'
  | 'jump_cackle'
  | 'jump_static'
  | 'jump_horn'
  | 'jump_whisper'
  // Urban, Forest & School (12)
  | 'school_bell'
  | 'school_hallway'
  | 'chalk_board'
  | 'city_traffic'
  | 'police_siren'
  | 'train_horn'
  | 'phone_ring'
  | 'forest_leaves'
  | 'river_splash'
  | 'tree_fall'
  | 'wood_chop'
  | 'radio_tuning';

export type CueSoundId =
  | 'damage'
  | 'heal'
  | 'shield'
  | 'levelup'
  | 'dice'
  | 'notification'
  | 'effect_embers'
  | 'effect_fireflies'
  | 'effect_fog'
  | 'effect_rain'
  | 'effect_stars'
  | 'effect_ash'
  | 'skill_alert'
  | 'skill_pass'
  | 'skill_fail'
  | 'timer_end';

export interface AmbientLoopMeta {
  id: AmbientLoopId;
  fieldKey:
    | 'ambientRain'
    | 'ambientWind'
    | 'ambientFire'
    | 'ambientOcean'
    | 'ambientCrickets'
    | 'ambientCave'
    | 'ambientStorm'
    | 'ambientDrone';
  label: string;
  subtitle: string;
}

export const AMBIENT_LOOPS: AmbientLoopMeta[] = [
  { id: 'rain', fieldKey: 'ambientRain', label: 'Chuva contínua', subtitle: 'Chuva suave + efeito visual de gotas na tela.' },
  { id: 'storm', fieldKey: 'ambientStorm', label: 'Tempestade', subtitle: 'Chuva forte com vento e clima pesado.' },
  { id: 'fire', fieldKey: 'ambientFire', label: 'Fogueira crepitando', subtitle: 'Estalos quentes e aconchegantes de lenha.' },
  { id: 'wind', fieldKey: 'ambientWind', label: 'Vento suave', subtitle: 'Brisa longa de mata e corredores.' },
  { id: 'ocean', fieldKey: 'ambientOcean', label: 'Ondas do mar', subtitle: 'Maré calma quebrando na costa.' },
  { id: 'crickets', fieldKey: 'ambientCrickets', label: 'Noite / Grilos', subtitle: 'Acampamento tranquilo sob as estrelas.' },
  { id: 'cave', fieldKey: 'ambientCave', label: 'Caverna / Eco', subtitle: 'Subterrâneo úmido com gotas distantes.' },
  { id: 'dark_drone', fieldKey: 'ambientDrone', label: 'Tensão sombria', subtitle: 'Grave contínuo de suspense e mistério.' },
];

export interface MusicTrackMeta {
  id: MusicTrackId;
  label: string;
  subtitle: string;
}

export const AMBIENT_MUSIC_TRACKS: MusicTrackMeta[] = [
  { id: 'tavern', label: 'Taverna Cozy', subtitle: 'Alaúde medieval calmo e acolhedor.' },
  { id: 'lofi_night', label: 'Piano da Noite', subtitle: 'Acordes suaves para descanso e conversa.' },
  { id: 'gothic_organ', label: 'Catedral Gótica', subtitle: 'Órgão sombrio e solene de castelo.' },
  { id: 'mystery', label: 'Mistério & Pistas', subtitle: 'Clima tenso de investigação e segredos.' },
  { id: 'epic_battle', label: 'Combate Épico', subtitle: 'Tambores e graves para lutas intensas.' },
  { id: 'horror_ambience', label: 'Terror Psicológico', subtitle: 'Dissonâncias lentas e geladas.' },
  { id: 'elven_forest', label: 'Floresta Élfica', subtitle: 'Harpa etérea mágica e serena.' },
  { id: 'school_day', label: 'Tarde na Escola', subtitle: 'Melodia leve e nostálgica de cotidiano.' },
];

export interface SoundboardSfxMeta {
  id: SoundEffectId;
  label: string;
  durationLabel: string;
  category: SfxCategory;
  flash?: 'lightning' | 'warm' | 'jumpscare' | 'shake';
}

export const SFX_CATEGORIES: { id: SfxCategory; label: string }[] = [
  { id: 'combat', label: 'Combate' },
  { id: 'magic', label: 'Magia' },
  { id: 'horror', label: 'Terror' },
  { id: 'animals', label: 'Animais' },
  { id: 'jumpscare', label: 'Jumpscare' },
  { id: 'places', label: 'Urbano & Escola' },
];

export const SOUNDBOARD_SFX: SoundboardSfxMeta[] = [
  // Combat & Gunfire (8)
  { id: 'gunshot', label: 'Tiro de pistola', durationLabel: '0.8s', category: 'combat', flash: 'warm' },
  { id: 'shotgun', label: 'Tiro de espingarda', durationLabel: '1.2s', category: 'combat', flash: 'warm' },
  { id: 'machinegun', label: 'Rajada de rifle', durationLabel: '1.4s', category: 'combat', flash: 'warm' },
  { id: 'reload', label: 'Recarregar arma', durationLabel: '0.9s', category: 'combat' },
  { id: 'sword_slash', label: 'Corte de espada', durationLabel: '0.7s', category: 'combat' },
  { id: 'arrow', label: 'Flecha / arco', durationLabel: '0.8s', category: 'combat' },
  { id: 'explosion', label: 'Explosão', durationLabel: '2.6s', category: 'combat', flash: 'warm' },
  { id: 'punch_impact', label: 'Impacto / soco', durationLabel: '0.5s', category: 'combat' },

  // Magic & Powers (8)
  { id: 'fireball', label: 'Bola de fogo', durationLabel: '1.8s', category: 'magic', flash: 'warm' },
  { id: 'lightning_spell', label: 'Raio mágico', durationLabel: '1.6s', category: 'magic', flash: 'lightning' },
  { id: 'arcane_cast', label: 'Conjuração arcana', durationLabel: '2.0s', category: 'magic' },
  { id: 'heal_chime', label: 'Cura celestial', durationLabel: '2.2s', category: 'magic' },
  { id: 'shield_power', label: 'Barreira / escudo', durationLabel: '1.4s', category: 'magic' },
  { id: 'teleport', label: 'Teleporte', durationLabel: '1.1s', category: 'magic' },
  { id: 'dark_void', label: 'Vórtice sombrio', durationLabel: '2.8s', category: 'magic' },
  { id: 'ice_shatter', label: 'Estilhaço de gelo', durationLabel: '1.2s', category: 'magic' },

  // Horror, Suspense & Environment (18)
  { id: 'thunder', label: 'Trovão', durationLabel: '4.0s', category: 'horror', flash: 'lightning' },
  { id: 'wind_gust', label: 'Rajada de vento', durationLabel: '3.0s', category: 'horror' },
  { id: 'door_knock', label: 'Batida na porta', durationLabel: '2.0s', category: 'horror' },
  { id: 'creak', label: 'Porta rangendo', durationLabel: '3.0s', category: 'horror' },
  { id: 'footsteps', label: 'Passos lentos', durationLabel: '3.5s', category: 'horror' },
  { id: 'heavy_step', label: 'Passada pesada', durationLabel: '2.8s', category: 'horror' },
  { id: 'laugh', label: 'Risadas', durationLabel: '2.5s', category: 'horror' },
  { id: 'whisper', label: 'Sussurro', durationLabel: '2.5s', category: 'horror' },
  { id: 'bell', label: 'Sino sombrio', durationLabel: '4.0s', category: 'horror' },
  { id: 'heartbeat', label: 'Batimento cardíaco', durationLabel: '3.0s', category: 'horror' },
  { id: 'glass', label: 'Taça / vidro', durationLabel: '1.5s', category: 'horror' },
  { id: 'scream', label: 'Grito distante', durationLabel: '2.4s', category: 'horror' },
  { id: 'chains', label: 'Correntes', durationLabel: '2.5s', category: 'horror' },
  { id: 'clock_tick', label: 'Relógio tic-tac', durationLabel: '3.2s', category: 'horror' },
  { id: 'crow', label: 'Corvo grasnando', durationLabel: '1.6s', category: 'horror' },
  { id: 'wolf_howl', label: 'Uivo de lobo', durationLabel: '3.2s', category: 'horror' },
  { id: 'siren', label: 'Sirene / alarme', durationLabel: '3.0s', category: 'horror' },
  { id: 'monster_roar', label: 'Rugido monstruoso', durationLabel: '2.6s', category: 'horror', flash: 'shake' },

  // Animals: Domestic & Wild (12)
  { id: 'dog_bark', label: 'Cachorro latindo', durationLabel: '1.1s', category: 'animals' },
  { id: 'cat_meow', label: 'Gato miando', durationLabel: '1.2s', category: 'animals' },
  { id: 'horse_neigh', label: 'Cavalo relinchando', durationLabel: '1.8s', category: 'animals' },
  { id: 'rooster', label: 'Galo cantando', durationLabel: '1.9s', category: 'animals' },
  { id: 'cow_moo', label: 'Vaca mugindo', durationLabel: '2.0s', category: 'animals' },
  { id: 'sheep_bleat', label: 'Ovelha / cabra', durationLabel: '1.4s', category: 'animals' },
  { id: 'owl_hoot', label: 'Coruja na noite', durationLabel: '1.7s', category: 'animals' },
  { id: 'bear_growl', label: 'Urso rosnando', durationLabel: '2.2s', category: 'animals', flash: 'shake' },
  { id: 'snake_hiss', label: 'Cobra sibilando', durationLabel: '1.6s', category: 'animals' },
  { id: 'birds_chirp', label: 'Pássaros na mata', durationLabel: '2.0s', category: 'animals' },
  { id: 'frog_croak', label: 'Sapo coaxando', durationLabel: '1.2s', category: 'animals' },
  { id: 'wild_roar', label: 'Rugido de fera', durationLabel: '2.3s', category: 'animals', flash: 'shake' },

  // Jumpscare (9)
  { id: 'jump_stinger', label: 'Stinger agudo', durationLabel: '1.4s', category: 'jumpscare', flash: 'jumpscare' },
  { id: 'jump_slam', label: 'Pancada súbita', durationLabel: '1.1s', category: 'jumpscare', flash: 'shake' },
  { id: 'jump_shriek', label: 'Grito de pânico', durationLabel: '1.6s', category: 'jumpscare', flash: 'jumpscare' },
  { id: 'jump_violin', label: 'Violino terror', durationLabel: '1.8s', category: 'jumpscare', flash: 'jumpscare' },
  { id: 'jump_door_bang', label: 'Batida violenta', durationLabel: '1.2s', category: 'jumpscare', flash: 'shake' },
  { id: 'jump_cackle', label: 'Risada macabra', durationLabel: '1.7s', category: 'jumpscare', flash: 'jumpscare' },
  { id: 'jump_static', label: 'Estática TV / VHS', durationLabel: '1.5s', category: 'jumpscare', flash: 'jumpscare' },
  { id: 'jump_horn', label: 'Buzina / subgrave', durationLabel: '2.0s', category: 'jumpscare', flash: 'shake' },
  { id: 'jump_whisper', label: 'Sussurro súbito', durationLabel: '1.3s', category: 'jumpscare' },

  // Urban, Forest & School (12)
  { id: 'school_bell', label: 'Sino da escola', durationLabel: '2.6s', category: 'places' },
  { id: 'school_hallway', label: 'Corredor escolar', durationLabel: '2.4s', category: 'places' },
  { id: 'chalk_board', label: 'Giz no quadro', durationLabel: '1.4s', category: 'places' },
  { id: 'city_traffic', label: 'Trânsito / buzina', durationLabel: '2.1s', category: 'places' },
  { id: 'police_siren', label: 'Sirene policial', durationLabel: '2.8s', category: 'places' },
  { id: 'train_horn', label: 'Trem / metrô', durationLabel: '2.6s', category: 'places' },
  { id: 'phone_ring', label: 'Telefone tocando', durationLabel: '2.2s', category: 'places' },
  { id: 'forest_leaves', label: 'Folhas secas', durationLabel: '1.8s', category: 'places' },
  { id: 'river_splash', label: 'Água / rio', durationLabel: '1.9s', category: 'places' },
  { id: 'tree_fall', label: 'Árvore caindo', durationLabel: '2.6s', category: 'places', flash: 'shake' },
  { id: 'wood_chop', label: 'Machado / lenha', durationLabel: '1.1s', category: 'places' },
  { id: 'radio_tuning', label: 'Rádio sintonizando', durationLabel: '2.0s', category: 'places' },
];

export interface SoundPreferences {
  enabled: boolean;
  volume: number; // 0..100, default subtle 35
}

const SOUND_PREFS_KEY = 'rpg_sound_prefs_v1';

export const DEFAULT_SOUND_PREFS: SoundPreferences = {
  enabled: true,
  volume: 35,
};

export function loadSoundPreferences(): SoundPreferences {
  try {
    const raw = window.localStorage.getItem(SOUND_PREFS_KEY);
    if (!raw) return DEFAULT_SOUND_PREFS;
    const parsed = JSON.parse(raw) as Partial<SoundPreferences>;
    return {
      enabled: parsed.enabled !== false,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.min(100, Math.max(0, Math.round(parsed.volume)))
          : 35,
    };
  } catch {
    return DEFAULT_SOUND_PREFS;
  }
}

export function saveSoundPreferences(prefs: SoundPreferences): void {
  try {
    window.localStorage.setItem(SOUND_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

// ============================================================================
// Procedural Web Audio API Engine (8 ambient loops + 34 SFX + 11 cues)
// ============================================================================

interface ActiveLoop {
  stop: () => void;
}

const ALL_LOOPS: AmbientLoopId[] = [
  'rain',
  'wind',
  'fire',
  'ocean',
  'crickets',
  'cave',
  'storm',
  'dark_drone',
];

class RpgSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private volume = 0.35;
  private loops: Partial<Record<AmbientLoopId, ActiveLoop>> = {};
  private desiredMusic: MusicTrackId | '' = '';
  private activeMusic: ActiveLoop | null = null;
  private activeMusicId: MusicTrackId | '' = '';
  private autoUnlockBound = false;
  private statusListeners = new Set<() => void>();
  private desiredLoops: Record<AmbientLoopId, boolean> = {
    rain: false,
    wind: false,
    fire: false,
    ocean: false,
    crickets: false,
    cave: false,
    storm: false,
    dark_drone: false,
  };

  private notifyStatus() {
    this.statusListeners.forEach((cb) => {
      try {
        cb();
      } catch {
        // ignore listener errors
      }
    });
  }

  public initAutoUnlock() {
    if (typeof window === 'undefined' || this.autoUnlockBound) return;
    this.autoUnlockBound = true;
    const handleGesture = () => {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            this.reconcileLoops();
            this.notifyStatus();
          })
          .catch(() => {});
      } else {
        this.reconcileLoops();
        this.notifyStatus();
      }
    };
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
    window.addEventListener('click', handleGesture, { capture: true, passive: true });
  }

  public subscribeAudioStatus(listener: () => void): () => void {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public hasDesiredAudio(): boolean {
    return Boolean(this.desiredMusic) || ALL_LOOPS.some((id) => this.desiredLoops[id]);
  }

  public isAudioBlocked(): boolean {
    if (!this.hasDesiredAudio()) return false;
    if (!this.enabled || this.volume <= 0) return true;
    if (!this.ctx) return true;
    return this.ctx.state !== 'running';
  }

  public isMutedOrDisabled(): boolean {
    return !this.enabled || this.volume <= 0;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume * 0.72 : 0;
      this.masterGain.connect(this.ctx.destination);
      this.ctx.addEventListener('statechange', () => {
        if (this.ctx?.state === 'running') {
          this.reconcileLoops();
        }
        this.notifyStatus();
      });
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx
        .resume()
        .then(() => {
          this.reconcileLoops();
          this.notifyStatus();
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.4));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public unlock() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          this.reconcileLoops();
          this.notifyStatus();
        })
        .catch(() => {});
    } else {
      this.reconcileLoops();
      this.notifyStatus();
    }
  }

  public forceEnableAndUnlock() {
    this.enabled = true;
    if (this.volume <= 0) this.volume = 0.45;
    saveSoundPreferences({
      enabled: true,
      volume: Math.round(this.volume * 100),
    });
    const ctx = this.ensureContext();
    if (this.masterGain && ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.72, ctx.currentTime, 0.06);
    }
    if (ctx && ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          this.reconcileLoops();
          this.notifyStatus();
        })
        .catch(() => {});
    } else {
      this.reconcileLoops();
      this.notifyStatus();
    }
  }

  public setPreferences(prefs: SoundPreferences) {
    this.enabled = prefs.enabled;
    this.volume = Math.min(1, Math.max(0, prefs.volume / 100));
    if (this.masterGain && this.ctx) {
      const target = this.enabled ? this.volume * 0.72 : 0;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    this.reconcileLoops();
    this.notifyStatus();
  }

  public syncAmbientLoops(next: Partial<Record<AmbientLoopId, boolean>>) {
    ALL_LOOPS.forEach((id) => {
      if (typeof next[id] === 'boolean') this.desiredLoops[id] = Boolean(next[id]);
    });
    this.reconcileLoops();
    this.notifyStatus();
  }

  public syncMusicTrack(track: MusicTrackId | '' | undefined) {
    this.desiredMusic = track || '';
    this.reconcileLoops();
    this.notifyStatus();
  }

  private reconcileLoops() {
    ALL_LOOPS.forEach((id) => {
      const shouldPlay = this.enabled && this.volume > 0 && this.desiredLoops[id];
      const active = this.loops[id];
      if (shouldPlay && !active) {
        const started = this.startLoop(id);
        if (started) this.loops[id] = started;
      } else if (!shouldPlay && active) {
        active.stop();
        delete this.loops[id];
      }
    });

    const wantedMusic =
      this.enabled && this.volume > 0 ? this.desiredMusic : '';
    if (wantedMusic !== this.activeMusicId || (wantedMusic && !this.activeMusic)) {
      if (this.activeMusic) {
        this.activeMusic.stop();
        this.activeMusic = null;
      }
      if (wantedMusic) {
        const started = this.startMusicLoop(wantedMusic);
        this.activeMusic = started;
        this.activeMusicId = started ? wantedMusic : '';
      } else {
        this.activeMusicId = '';
      }
    }
  }

  private startLoop(id: AmbientLoopId): ActiveLoop | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;

    const now = ctx.currentTime;
    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.0001, now);
    outGain.connect(this.masterGain);

    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const cleanups: (() => void)[] = [];
    let startNoise = true;
    let stopped = false;

    const runWhenRunning = (fn: () => void) => {
      if (stopped) return;
      if (ctx.state === 'running') {
        fn();
      } else {
        void ctx
          .resume()
          .then(() => {
            if (!stopped && ctx.state === 'running') fn();
          })
          .catch(() => {});
      }
    };

    if (id === 'rain') {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 620;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(outGain);
      outGain.gain.setTargetAtTime(0.36, now, 0.35);
      const triggerDrop = () => {
        if (stopped || !this.ctx || this.ctx.state !== 'running') return;
        const t = this.ctx.currentTime;
        const drop = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        drop.type = 'sine';
        drop.frequency.setValueAtTime(900 + Math.random() * 1100, t);
        drop.frequency.exponentialRampToValueAtTime(420, t + 0.045);
        dg.gain.setValueAtTime(0.032, t);
        dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        drop.connect(dg);
        dg.connect(outGain);
        drop.start(t);
        drop.stop(t + 0.06);
      };
      runWhenRunning(triggerDrop);
      const timer = window.setInterval(triggerDrop, 260);
      cleanups.push(() => window.clearInterval(timer));
    } else if (id === 'storm') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 720;
      bp.Q.value = 0.65;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.16;
      lfoGain.gain.value = 380;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start(now);
      src.connect(bp);
      bp.connect(outGain);
      outGain.gain.setTargetAtTime(0.42, now, 0.35);
      cleanups.push(() => {
        try {
          lfo.stop();
        } catch {}
      });
    } else if (id === 'wind') {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 380;
      bp.Q.value = 2.6;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start(now);
      src.connect(bp);
      bp.connect(outGain);
      outGain.gain.setTargetAtTime(0.36, now, 0.4);
      cleanups.push(() => {
        try {
          lfo.stop();
        } catch {}
      });
    } else if (id === 'fire') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 560;
      src.connect(lp);
      lp.connect(outGain);
      outGain.gain.setTargetAtTime(0.3, now, 0.35);
      const triggerCrackle = (force = false) => {
        if (stopped || !this.ctx || this.ctx.state !== 'running') return;
        if (!force && Math.random() > 0.72) return;
        const t = this.ctx.currentTime;
        const pop = this.ctx.createBufferSource();
        pop.buffer = this.getNoiseBuffer(this.ctx);
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 2100;
        bp.Q.value = 1.8;
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.11 + Math.random() * 0.1, t);
        pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.035 + Math.random() * 0.03);
        pop.connect(bp);
        bp.connect(pg);
        pg.connect(outGain);
        pop.start(t, Math.random() * 1.5, 0.08);
      };
      runWhenRunning(() => triggerCrackle(true));
      const timer = window.setInterval(() => triggerCrackle(false), 210);
      cleanups.push(() => window.clearInterval(timer));
    } else if (id === 'ocean') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 300;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start(now);
      src.connect(lp);
      lp.connect(outGain);
      outGain.gain.setTargetAtTime(0.38, now, 0.45);
      cleanups.push(() => {
        try {
          lfo.stop();
        } catch {}
      });
    } else if (id === 'crickets') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 360;
      const bedGain = ctx.createGain();
      bedGain.gain.setValueAtTime(0.18, now);
      src.connect(lp);
      lp.connect(bedGain);
      bedGain.connect(outGain);
      outGain.gain.setTargetAtTime(0.32, now, 0.35);
      const triggerChirp = () => {
        if (stopped || !this.ctx || this.ctx.state !== 'running') return;
        const t = this.ctx.currentTime;
        [0, 0.07, 0.14].forEach((off) => {
          const osc = this.ctx!.createOscillator();
          const g = this.ctx!.createGain();
          osc.type = 'sine';
          osc.frequency.value = 3850 + (Math.random() * 200 - 100);
          g.gain.setValueAtTime(0.001, t + off);
          g.gain.linearRampToValueAtTime(0.095, t + off + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.06);
          osc.connect(g);
          g.connect(outGain);
          osc.start(t + off);
          osc.stop(t + off + 0.065);
        });
      };
      runWhenRunning(triggerChirp);
      const timer = window.setInterval(triggerChirp, 900);
      cleanups.push(() => window.clearInterval(timer));
    } else if (id === 'cave') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 250;
      src.connect(lp);
      lp.connect(outGain);
      outGain.gain.setTargetAtTime(0.36, now, 0.45);
      const triggerDrip = (force = false) => {
        if (stopped || !this.ctx || this.ctx.state !== 'running') return;
        if (!force && Math.random() > 0.65) return;
        const t = this.ctx.currentTime;
        const drip = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        drip.type = 'sine';
        drip.frequency.setValueAtTime(760 + Math.random() * 340, t);
        drip.frequency.exponentialRampToValueAtTime(1180, t + 0.09);
        dg.gain.setValueAtTime(0.001, t);
        dg.gain.linearRampToValueAtTime(0.09, t + 0.01);
        dg.gain.exponentialRampToValueAtTime(0.0005, t + 0.28);
        drip.connect(dg);
        dg.connect(outGain);
        drip.start(t);
        drip.stop(t + 0.3);
      };
      runWhenRunning(() => triggerDrip(true));
      const timer = window.setInterval(() => triggerDrip(false), 1350);
      cleanups.push(() => window.clearInterval(timer));
    } else if (id === 'dark_drone') {
      startNoise = false;
      outGain.gain.setTargetAtTime(0.28, now, 0.5);
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      o1.frequency.value = 65.41;
      o2.frequency.value = 98.0;
      lp.type = 'lowpass';
      lp.frequency.value = 190;
      o1.connect(lp);
      o2.connect(lp);
      lp.connect(outGain);
      o1.start(now);
      o2.start(now);
      cleanups.push(() => {
        try {
          o1.stop();
          o2.stop();
        } catch {}
      });
    }

    if (startNoise) src.start(now);

    return {
      stop: () => {
        stopped = true;
        cleanups.forEach((fn) => fn());
        if (this.ctx) {
          const t = this.ctx.currentTime;
          outGain.gain.setTargetAtTime(0.0001, t, 0.2);
          window.setTimeout(() => {
            if (startNoise) {
              try {
                src.stop();
              } catch {}
            }
            try {
              outGain.disconnect();
            } catch {}
          }, 550);
        }
      },
    };
  }

  private startMusicLoop(track: MusicTrackId): ActiveLoop | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    const now = ctx.currentTime;
    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.setTargetAtTime(0.62, now, 0.24);
    outGain.connect(this.masterGain);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value =
      track === 'gothic_organ'
        ? 1650
        : track === 'horror_ambience'
          ? 1350
          : track === 'epic_battle'
            ? 2100
            : 2900;
    lp.connect(outGain);

    const patterns: Record<
      MusicTrackId,
      {
        stepMs: number;
        padFreq: number;
        padType: OscillatorType;
        padPeak: number;
        notes: number[][];
        type: OscillatorType;
        dur: number;
        peak: number;
      }
    > = {
      tavern: {
        stepMs: 620,
        padFreq: 146.83,
        padType: 'triangle',
        padPeak: 0.06,
        notes: [[293.66], [369.99], [440], [369.99], [329.63], [392], [440, 293.66], [329.63]],
        type: 'triangle',
        dur: 0.95,
        peak: 0.22,
      },
      lofi_night: {
        stepMs: 1350,
        padFreq: 130.81,
        padType: 'sine',
        padPeak: 0.075,
        notes: [
          [261.63, 329.63, 392, 493.88],
          [220, 261.63, 329.63, 392],
          [174.61, 220, 261.63, 329.63],
          [196, 246.94, 293.66, 392],
        ],
        type: 'sine',
        dur: 2.1,
        peak: 0.14,
      },
      gothic_organ: {
        stepMs: 1750,
        padFreq: 110,
        padType: 'sawtooth',
        padPeak: 0.032,
        notes: [
          [110, 164.81, 220, 261.63],
          [103.83, 155.56, 207.65, 246.94],
          [110, 164.81, 220, 329.63],
          [98, 146.83, 196, 246.94],
        ],
        type: 'sawtooth',
        dur: 2.4,
        peak: 0.085,
      },
      mystery: {
        stepMs: 900,
        padFreq: 110,
        padType: 'sine',
        padPeak: 0.06,
        notes: [[220], [261.63], [311.13], [246.94], [220, 110], [293.66], [261.63], [196]],
        type: 'sine',
        dur: 1.35,
        peak: 0.18,
      },
      epic_battle: {
        stepMs: 420,
        padFreq: 110,
        padType: 'sawtooth',
        padPeak: 0.04,
        notes: [[110, 220], [110], [130.81], [110, 164.81], [98, 196], [98], [146.83], [130.81]],
        type: 'sawtooth',
        dur: 0.42,
        peak: 0.16,
      },
      horror_ambience: {
        stepMs: 2050,
        padFreq: 87.31,
        padType: 'triangle',
        padPeak: 0.065,
        notes: [[110, 116.54], [92.5, 130.81], [103.83, 110], [87.31, 123.47]],
        type: 'triangle',
        dur: 2.8,
        peak: 0.12,
      },
      elven_forest: {
        stepMs: 780,
        padFreq: 196,
        padType: 'sine',
        padPeak: 0.055,
        notes: [[392], [493.88], [587.33], [739.99], [659.25], [493.88], [587.33], [392]],
        type: 'sine',
        dur: 1.6,
        peak: 0.17,
      },
      school_day: {
        stepMs: 680,
        padFreq: 130.81,
        padType: 'sine',
        padPeak: 0.055,
        notes: [[392, 261.63], [440], [493.88], [523.25], [440, 220], [392], [329.63], [349.23]],
        type: 'triangle',
        dur: 0.9,
        peak: 0.19,
      },
    };

    const p = patterns[track];

    // Gentle continuous ambient pad layer so music always flows seamlessly between notes
    const padOsc = ctx.createOscillator();
    const padGain = ctx.createGain();
    padOsc.type = p.padType;
    padOsc.frequency.setValueAtTime(p.padFreq, now);
    padGain.gain.setValueAtTime(p.padPeak * 1.45, now);
    padOsc.connect(padGain);
    padGain.connect(lp);
    padOsc.start(now);

    const playNote = (
      freq: number,
      duration: number,
      type: OscillatorType,
      peak: number,
      delay = 0,
    ) => {
      if (!this.ctx) return;
      if (this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(peak * 1.28, t + Math.min(0.16, duration * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0005, t + duration);
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
      osc.stop(t + duration + 0.06);
    };

    let step = 0;
    let stopped = false;
    let playedInitialStep = false;
    const playStep = () => {
      if (stopped || !this.ctx || this.ctx.state !== 'running') return;
      playedInitialStep = true;
      const chord = p.notes[step % p.notes.length];
      chord.forEach((f, idx) => {
        playNote(f, p.dur, p.type, p.peak, idx * 0.03);
      });
      if (track === 'epic_battle' && step % 2 === 0) {
        this.playNoiseBurst(this.ctx, outGain, this.ctx.currentTime, 0.16, 'lowpass', 180, 55, 0.34, 1);
      }
      step += 1;
    };

    const onContextStateChange = () => {
      if (!stopped && !playedInitialStep && ctx.state === 'running') {
        playStep();
      }
    };
    ctx.addEventListener('statechange', onContextStateChange);

    if (ctx.state === 'running') {
      playStep();
    } else {
      void ctx.resume().then(() => {
        if (!stopped && !playedInitialStep && ctx.state === 'running') playStep();
      }).catch(() => {});
    }
    const timer = window.setInterval(playStep, p.stepMs);

    return {
      stop: () => {
        stopped = true;
        window.clearInterval(timer);
        ctx.removeEventListener('statechange', onContextStateChange);
        if (this.ctx) {
          const t = this.ctx.currentTime;
          outGain.gain.setTargetAtTime(0.0001, t, 0.25);
          window.setTimeout(() => {
            try { padOsc.stop(); } catch {}
            try { padGain.disconnect(); lp.disconnect(); outGain.disconnect(); } catch {}
          }, 600);
        }
      },
    };
  }

  public stopAllLoops() {
    ALL_LOOPS.forEach((id) => {
      if (this.loops[id]) {
        this.loops[id]?.stop();
        delete this.loops[id];
      }
    });
    if (this.activeMusic) {
      this.activeMusic.stop();
      this.activeMusic = null;
      this.activeMusicId = '';
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    out: AudioNode,
    startTime: number,
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    gainPeak: number,
    Q = 1,
  ) {
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.Q.value = Q;
    f.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      f.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.03, duration * 0.15));
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    noise.connect(f);
    f.connect(g);
    g.connect(out);
    noise.start(startTime, Math.random() * 0.8, duration + 0.05);
  }

  public playSfx(id: SoundEffectId) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const out = this.masterGain;

    switch (id) {
      // === COMBAT & GUNFIRE ===
      case 'gunshot': {
        this.playNoiseBurst(ctx, out, now, 0.32, 'bandpass', 1800, 260, 0.9, 0.9);
        const punch = ctx.createOscillator();
        const pg = ctx.createGain();
        punch.type = 'triangle';
        punch.frequency.setValueAtTime(190, now);
        punch.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        pg.gain.setValueAtTime(0.75, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        punch.connect(pg);
        pg.connect(out);
        punch.start(now);
        punch.stop(now + 0.2);
        this.playNoiseBurst(ctx, out, now + 0.06, 0.65, 'lowpass', 720, 140, 0.26);
        break;
      }
      case 'shotgun': {
        this.playNoiseBurst(ctx, out, now, 0.55, 'lowpass', 2800, 160, 1.0);
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(28, now + 0.26);
        sg.gain.setValueAtTime(0.85, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        sub.connect(sg);
        sg.connect(out);
        sub.start(now);
        sub.stop(now + 0.32);
        this.playNoiseBurst(ctx, out, now + 0.12, 0.95, 'lowpass', 580, 120, 0.35);
        break;
      }
      case 'machinegun': {
        for (let i = 0; i < 6; i++) {
          const t = now + i * 0.11;
          this.playNoiseBurst(ctx, out, t, 0.1, 'bandpass', 1650 + i * 40, 320, 0.72, 1.1);
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(160, t);
          osc.frequency.exponentialRampToValueAtTime(48, t + 0.06);
          g.gain.setValueAtTime(0.5, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.08);
        }
        break;
      }
      case 'reload': {
        [0, 0.22, 0.52].forEach((off, idx) => {
          this.playNoiseBurst(
            ctx,
            out,
            now + off,
            idx === 2 ? 0.12 : 0.08,
            'bandpass',
            idx === 1 ? 1400 : 2400,
            idx === 1 ? 800 : 1200,
            0.42,
            3.5,
          );
        });
        break;
      }
      case 'sword_slash': {
        this.playNoiseBurst(ctx, out, now, 0.22, 'bandpass', 3600, 620, 0.55, 1.8);
        const ring = ctx.createOscillator();
        const rg = ctx.createGain();
        ring.type = 'sine';
        ring.frequency.setValueAtTime(2200, now + 0.03);
        ring.frequency.exponentialRampToValueAtTime(980, now + 0.45);
        rg.gain.setValueAtTime(0.001, now + 0.03);
        rg.gain.linearRampToValueAtTime(0.18, now + 0.05);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        ring.connect(rg);
        rg.connect(out);
        ring.start(now + 0.03);
        ring.stop(now + 0.55);
        break;
      }
      case 'arrow': {
        this.playNoiseBurst(ctx, out, now, 0.24, 'bandpass', 1100, 2900, 0.4, 3);
        const thud = ctx.createOscillator();
        const tg = ctx.createGain();
        thud.type = 'triangle';
        thud.frequency.setValueAtTime(140, now + 0.22);
        thud.frequency.exponentialRampToValueAtTime(52, now + 0.34);
        tg.gain.setValueAtTime(0.45, now + 0.22);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        thud.connect(tg);
        tg.connect(out);
        thud.start(now + 0.22);
        thud.stop(now + 0.38);
        break;
      }
      case 'explosion': {
        this.playNoiseBurst(ctx, out, now, 2.3, 'lowpass', 1600, 65, 1.0);
        const boom = ctx.createOscillator();
        const bg = ctx.createGain();
        boom.type = 'sine';
        boom.frequency.setValueAtTime(110, now);
        boom.frequency.exponentialRampToValueAtTime(22, now + 1.1);
        bg.gain.setValueAtTime(0.95, now);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        boom.connect(bg);
        bg.connect(out);
        boom.start(now);
        boom.stop(now + 1.3);
        break;
      }
      case 'punch_impact': {
        this.playNoiseBurst(ctx, out, now, 0.14, 'lowpass', 900, 180, 0.72);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(160, now);
        o.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        g.gain.setValueAtTime(0.75, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        o.connect(g);
        g.connect(out);
        o.start(now);
        o.stop(now + 0.2);
        break;
      }

      // === MAGIC & POWERS ===
      case 'fireball': {
        this.playNoiseBurst(ctx, out, now, 1.65, 'bandpass', 280, 1400, 0.72, 1.4);
        this.playNoiseBurst(ctx, out, now + 0.25, 1.35, 'lowpass', 1200, 110, 0.65);
        break;
      }
      case 'lightning_spell': {
        this.playNoiseBurst(ctx, out, now, 0.16, 'highpass', 1800, 4200, 0.85);
        const zap = ctx.createOscillator();
        const zg = ctx.createGain();
        zap.type = 'sawtooth';
        zap.frequency.setValueAtTime(1600, now);
        zap.frequency.exponentialRampToValueAtTime(90, now + 0.42);
        zg.gain.setValueAtTime(0.32, now);
        zg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        zap.connect(zg);
        zg.connect(out);
        zap.start(now);
        zap.stop(now + 0.5);
        this.playNoiseBurst(ctx, out, now + 0.1, 1.3, 'lowpass', 620, 90, 0.55);
        break;
      }
      case 'arcane_cast': {
        [330, 495, 660, 990].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq * 0.85, now + i * 0.08);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 1.4);
          g.gain.setValueAtTime(0.001, now + i * 0.08);
          g.gain.linearRampToValueAtTime(0.14, now + i * 0.08 + 0.18);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
          osc.connect(g);
          g.connect(out);
          osc.start(now + i * 0.08);
          osc.stop(now + 1.9);
        });
        break;
      }
      case 'heal_chime': {
        [523, 659, 784, 1046, 1318].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.001, now + i * 0.09);
          g.gain.linearRampToValueAtTime(0.15, now + i * 0.09 + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.09 + 1.4);
          osc.connect(g);
          g.connect(out);
          osc.start(now + i * 0.09);
          osc.stop(now + i * 0.09 + 1.5);
        });
        break;
      }
      case 'shield_power': {
        [240, 480, 720].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq * 0.8, now);
          osc.frequency.exponentialRampToValueAtTime(freq, now + 0.25);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.18 / (i + 1), now + 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
          osc.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 1.25);
        });
        break;
      }
      case 'teleport': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(2200, now + 0.45);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.9);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.28, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.0);
        this.playNoiseBurst(ctx, out, now, 0.75, 'bandpass', 600, 3200, 0.24, 3);
        break;
      }
      case 'dark_void': {
        [55, 73.4, 110].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = i === 0 ? 'sawtooth' : 'sine';
          o.frequency.setValueAtTime(f * 1.3, now);
          o.frequency.exponentialRampToValueAtTime(f * 0.55, now + 2.5);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 340;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.22 / (i + 1), now + 0.35);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
          o.connect(lp);
          lp.connect(g);
          g.connect(out);
          o.start(now);
          o.stop(now + 2.7);
        });
        break;
      }
      case 'ice_shatter': {
        this.playNoiseBurst(ctx, out, now, 0.32, 'highpass', 3200, 6000, 0.48);
        [2400, 3100, 3850, 4600].forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + i * 0.03);
          g.gain.setValueAtTime(0.14, now + i * 0.03);
          g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.03 + 0.65);
          o.connect(g);
          g.connect(out);
          o.start(now + i * 0.03);
          o.stop(now + i * 0.03 + 0.7);
        });
        break;
      }

      // === HORROR, SUSPENSE & ENVIRONMENT ===
      case 'thunder':
        this.playNoiseBurst(ctx, out, now, 3.8, 'lowpass', 520, 88, 0.78);
        break;
      case 'wind_gust':
        this.playNoiseBurst(ctx, out, now, 1.4, 'bandpass', 220, 700, 0.45, 3.5);
        this.playNoiseBurst(ctx, out, now + 0.9, 2.0, 'bandpass', 680, 180, 0.34, 3.5);
        break;
      case 'door_knock':
        [0, 0.34, 0.7].forEach((offset) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(155, now + offset);
          osc.frequency.exponentialRampToValueAtTime(62, now + offset + 0.09);
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.linearRampToValueAtTime(0.62, now + offset + 0.008);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
          osc.connect(g);
          g.connect(out);
          osc.start(now + offset);
          osc.stop(now + offset + 0.16);
        });
        break;
      case 'creak': {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.8);
        osc.frequency.linearRampToValueAtTime(260, now + 1.7);
        osc.frequency.linearRampToValueAtTime(120, now + 2.6);
        filter.type = 'bandpass';
        filter.frequency.value = 540;
        filter.Q.value = 7;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.2);
        g.gain.setValueAtTime(0.14, now + 1.6);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
        osc.connect(filter);
        filter.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.8);
        break;
      }
      case 'footsteps':
        [0, 0.62, 1.24, 1.86, 2.48].forEach((offset, idx) => {
          this.playNoiseBurst(
            ctx,
            out,
            now + offset,
            0.18,
            'lowpass',
            380,
            240,
            0.22 + (idx === 2 ? 0.22 : idx === 1 || idx === 3 ? 0.12 : 0),
          );
        });
        break;
      case 'heavy_step':
        [0, 0.72, 1.44, 2.16].forEach((offset) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(92, now + offset);
          o.frequency.exponentialRampToValueAtTime(28, now + offset + 0.28);
          g.gain.setValueAtTime(0.75, now + offset);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.34);
          o.connect(g);
          g.connect(out);
          o.start(now + offset);
          o.stop(now + offset + 0.36);
        });
        break;
      case 'laugh':
        [0, 0.28, 0.56, 0.88, 1.24].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          const baseFreq = 260 - idx * 14;
          osc.frequency.setValueAtTime(baseFreq, now + offset);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + offset + 0.2);
          bp.type = 'bandpass';
          bp.frequency.value = 720 - idx * 35;
          bp.Q.value = 4.2;
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.linearRampToValueAtTime(0.24, now + offset + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.23);
          osc.connect(bp);
          bp.connect(g);
          g.connect(out);
          osc.start(now + offset);
          osc.stop(now + offset + 0.25);
        });
        break;
      case 'whisper':
        this.playNoiseBurst(ctx, out, now, 2.3, 'bandpass', 1400, 2400, 0.24, 6);
        break;
      case 'bell':
        [196, 392, 588, 784].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.28 / (i + 1), now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0005, now + 3.8 / (i * 0.4 + 1));
          osc.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 4.0);
        });
        break;
      case 'heartbeat':
        [0, 0.24, 0.95, 1.19, 1.9, 2.14].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const isFirst = idx % 2 === 0;
          osc.frequency.setValueAtTime(isFirst ? 72 : 58, now + offset);
          osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.16);
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.linearRampToValueAtTime(isFirst ? 0.5 : 0.32, now + offset + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);
          osc.connect(g);
          g.connect(out);
          osc.start(now + offset);
          osc.stop(now + offset + 0.22);
        });
        break;
      case 'glass':
        [1680, 2520, 3140].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.16 / (i + 1), now);
          g.gain.exponentialRampToValueAtTime(0.0005, now + 1.1 / (i + 1));
          osc.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 1.3);
        });
        break;
      case 'scream': {
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.35);
        osc.frequency.exponentialRampToValueAtTime(640, now + 2.0);
        bp.type = 'bandpass';
        bp.frequency.value = 1350;
        bp.Q.value = 2.8;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.22);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        osc.connect(bp);
        bp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.3);
        break;
      }
      case 'chains':
        [0, 0.36, 0.72, 1.05, 1.48, 1.82].forEach((off) => {
          this.playNoiseBurst(ctx, out, now + off, 0.22, 'bandpass', 3600 + Math.random() * 1400, 1800, 0.32, 6);
        });
        break;
      case 'clock_tick':
        [0, 0.55, 1.1, 1.65, 2.2, 2.75].forEach((off, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.value = idx % 2 === 0 ? 1120 : 880;
          g.gain.setValueAtTime(0.14, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.035);
          osc.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.04);
        });
        break;
      case 'crow':
        [0, 0.58].forEach((off) => {
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(590, now + off);
          osc.frequency.exponentialRampToValueAtTime(340, now + off + 0.42);
          bp.type = 'bandpass';
          bp.frequency.value = 1100;
          bp.Q.value = 3.2;
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.24, now + off + 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.44);
          osc.connect(bp);
          bp.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.48);
        });
        break;
      case 'wolf_howl': {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(495, now + 0.7);
        osc.frequency.setValueAtTime(470, now + 1.8);
        osc.frequency.exponentialRampToValueAtTime(280, now + 3.0);
        lp.type = 'lowpass';
        lp.frequency.value = 880;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.55);
        g.gain.setValueAtTime(0.18, now + 2.0);
        g.gain.exponentialRampToValueAtTime(0.001, now + 3.15);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 3.2);
        break;
      }
      case 'siren': {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(860, now + 0.75);
        osc.frequency.linearRampToValueAtTime(440, now + 1.5);
        osc.frequency.linearRampToValueAtTime(860, now + 2.25);
        osc.frequency.linearRampToValueAtTime(440, now + 2.9);
        lp.type = 'lowpass';
        lp.frequency.value = 1200;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16, now + 0.15);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.95);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 3.0);
        break;
      }
      case 'monster_roar': {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 2.2);
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.36, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.35);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.45);
        this.playNoiseBurst(ctx, out, now, 2.1, 'bandpass', 540, 160, 0.45, 2.2);
        break;
      }

      // === ANIMALS (Domestic & Wild) ===
      case 'dog_bark': {
        [0, 0.34].forEach((off) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(340, now + off);
          osc.frequency.exponentialRampToValueAtTime(140, now + off + 0.16);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.24, now + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.19);
          osc.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.21);
          this.playNoiseBurst(ctx, out, now + off, 0.16, 'bandpass', 920, 420, 0.28, 1.8);
        });
        break;
      }
      case 'cat_meow': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.linearRampToValueAtTime(860, now + 0.26);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.95);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.2, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.1);
        break;
      }
      case 'horse_neigh': {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.exponentialRampToValueAtTime(460, now + 1.4);
        lfo.frequency.value = 18;
        lfoG.gain.value = 65;
        lfo.connect(lfoG);
        lfoG.connect(osc.frequency);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1200;
        bp.Q.value = 2.4;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.26, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.connect(bp);
        bp.connect(g);
        g.connect(out);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 1.55);
        lfo.stop(now + 1.55);
        break;
      }
      case 'rooster': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.linearRampToValueAtTime(980, now + 0.18);
        osc.frequency.linearRampToValueAtTime(840, now + 0.35);
        osc.frequency.linearRampToValueAtTime(1180, now + 0.72);
        osc.frequency.exponentialRampToValueAtTime(720, now + 1.55);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1400;
        bp.Q.value = 2.6;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
        osc.connect(bp);
        bp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.7);
        break;
      }
      case 'cow_moo': {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(132, now);
        osc.frequency.linearRampToValueAtTime(148, now + 0.5);
        osc.frequency.exponentialRampToValueAtTime(102, now + 1.75);
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.26, now + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.9);
        break;
      }
      case 'sheep_bleat': {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.linearRampToValueAtTime(290, now + 1.1);
        lfo.frequency.value = 24;
        lfoG.gain.value = 28;
        lfo.connect(lfoG);
        lfoG.connect(osc.frequency);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 1.25);
        lfo.stop(now + 1.25);
        break;
      }
      case 'owl_hoot': {
        [0, 0.52].forEach((off, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(idx === 0 ? 440 : 392, now + off);
          osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 392 : 340, now + off + 0.4);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.24, now + off + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.45);
          osc.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.48);
        });
        break;
      }
      case 'bear_growl':
      case 'wild_roar': {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(id === 'bear_growl' ? 98 : 145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 1.9);
        lp.type = 'lowpass';
        lp.frequency.value = id === 'bear_growl' ? 320 : 540;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.36, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        osc.connect(lp);
        lp.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.1);
        this.playNoiseBurst(ctx, out, now, 1.8, 'bandpass', 420, 120, 0.38, 1.8);
        break;
      }
      case 'snake_hiss': {
        this.playNoiseBurst(ctx, out, now, 1.4, 'highpass', 3600, 5200, 0.34, 2.2);
        break;
      }
      case 'birds_chirp': {
        [0, 0.28, 0.62, 0.96, 1.35].forEach((off, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const base = 1800 + (i % 3) * 420;
          osc.frequency.setValueAtTime(base, now + off);
          osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + off + 0.08);
          osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + off + 0.15);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.11, now + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.17);
          osc.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.19);
        });
        break;
      }
      case 'frog_croak': {
        [0, 0.45].forEach((off) => {
          const osc = ctx.createOscillator();
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(145, now + off);
          lfo.frequency.value = 32;
          lfoG.gain.value = 28;
          lfo.connect(lfoG);
          lfoG.connect(osc.frequency);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 480;
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.18, now + off + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
          osc.connect(lp);
          lp.connect(g);
          g.connect(out);
          osc.start(now + off);
          lfo.start(now + off);
          osc.stop(now + off + 0.3);
          lfo.stop(now + off + 0.3);
        });
        break;
      }

      // === JUMPSCARE ===
      case 'jump_stinger': {
        [932, 987, 1396, 1864].forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now);
          osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 1.15);
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
          osc.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 1.25);
        });
        this.playNoiseBurst(ctx, out, now, 0.45, 'highpass', 1800, 3200, 0.35, 1.2);
        break;
      }
      case 'jump_slam':
      case 'jump_door_bang': {
        this.playNoiseBurst(ctx, out, now, 0.28, 'lowpass', 900, 120, 0.72, 1);
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(32, now + 0.55);
        g.gain.setValueAtTime(0.65, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        sub.connect(g);
        g.connect(out);
        sub.start(now);
        sub.stop(now + 0.7);
        break;
      }
      case 'jump_shriek': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.linearRampToValueAtTime(1640, now + 0.22);
        osc.frequency.exponentialRampToValueAtTime(620, now + 1.35);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.5);
        this.playNoiseBurst(ctx, out, now, 0.9, 'bandpass', 2400, 1200, 0.42, 2.2);
        break;
      }
      case 'jump_violin': {
        [1318, 1396].forEach((f) => {
          const osc = ctx.createOscillator();
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now);
          lfo.frequency.value = 14;
          lfoG.gain.value = 34;
          lfo.connect(lfoG);
          lfoG.connect(osc.frequency);
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 900;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.19, now + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
          osc.connect(hp);
          hp.connect(g);
          g.connect(out);
          osc.start(now);
          lfo.start(now);
          osc.stop(now + 1.65);
          lfo.stop(now + 1.65);
        });
        break;
      }
      case 'jump_cackle': {
        [0, 0.16, 0.34, 0.56, 0.82].forEach((off, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(620 - i * 48, now + off);
          osc.frequency.exponentialRampToValueAtTime(240, now + off + 0.14);
          g.gain.setValueAtTime(0.28, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.16);
          osc.connect(g);
          g.connect(out);
          osc.start(now + off);
          osc.stop(now + off + 0.18);
        });
        break;
      }
      case 'jump_static': {
        this.playNoiseBurst(ctx, out, now, 1.35, 'bandpass', 2800, 1900, 0.5, 0.8);
        break;
      }
      case 'jump_horn': {
        [55, 58.27, 110].forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 460;
          g.gain.setValueAtTime(0.22, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
          osc.connect(lp);
          lp.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 1.9);
        });
        break;
      }
      case 'jump_whisper': {
        this.playNoiseBurst(ctx, out, now, 1.1, 'bandpass', 1800, 900, 0.42, 3.6);
        break;
      }

      // === URBAN, FOREST & SCHOOL ===
      case 'school_bell': {
        for (let i = 0; i < 16; i += 1) {
          const t = now + i * 0.13;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(i % 2 === 0 ? 1560 : 1480, t);
          g.gain.setValueAtTime(0.11, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.13);
        }
        break;
      }
      case 'school_hallway': {
        this.playNoiseBurst(ctx, out, now, 2.2, 'bandpass', 720, 980, 0.28, 1.1);
        [0, 0.5, 1.1].forEach((off) => {
          this.playNoiseBurst(ctx, out, now + off, 0.35, 'bandpass', 1100, 620, 0.2, 2.2);
        });
        break;
      }
      case 'chalk_board': {
        this.playNoiseBurst(ctx, out, now, 1.25, 'highpass', 3400, 2600, 0.22, 4.2);
        break;
      }
      case 'city_traffic': {
        this.playNoiseBurst(ctx, out, now, 1.9, 'lowpass', 320, 580, 0.28, 1.2);
        [330, 415].forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = f;
          g.gain.setValueAtTime(0.001, now + 0.45);
          g.gain.linearRampToValueAtTime(0.1, now + 0.5);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
          osc.connect(g);
          g.connect(out);
          osc.start(now + 0.45);
          osc.stop(now + 1.1);
        });
        break;
      }
      case 'police_siren': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.linearRampToValueAtTime(1180, now + 0.7);
        osc.frequency.linearRampToValueAtTime(660, now + 1.4);
        osc.frequency.linearRampToValueAtTime(1180, now + 2.1);
        osc.frequency.linearRampToValueAtTime(660, now + 2.65);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.2, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.75);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 2.8);
        break;
      }
      case 'train_horn': {
        [185, 233, 277].forEach((f) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = f;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 680;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.13, now + 0.18);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
          osc.connect(lp);
          lp.connect(g);
          g.connect(out);
          osc.start(now);
          osc.stop(now + 2.45);
        });
        break;
      }
      case 'phone_ring': {
        [0, 0.9].forEach((off) => {
          [440, 480].forEach((f) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = f;
            g.gain.setValueAtTime(0.14, now + off);
            g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.65);
            osc.connect(g);
            g.connect(out);
            osc.start(now + off);
            osc.stop(now + off + 0.68);
          });
        });
        break;
      }
      case 'forest_leaves': {
        [0, 0.42, 0.88, 1.3].forEach((off) => {
          this.playNoiseBurst(ctx, out, now + off, 0.24, 'bandpass', 2200, 1200, 0.24, 1.4);
        });
        break;
      }
      case 'river_splash': {
        this.playNoiseBurst(ctx, out, now, 1.7, 'bandpass', 950, 480, 0.34, 1.1);
        break;
      }
      case 'tree_fall': {
        this.playNoiseBurst(ctx, out, now, 1.0, 'bandpass', 520, 260, 0.32, 3.0);
        this.playNoiseBurst(ctx, out, now + 0.95, 0.7, 'lowpass', 360, 75, 0.68, 1.0);
        break;
      }
      case 'wood_chop': {
        this.playNoiseBurst(ctx, out, now, 0.14, 'bandpass', 620, 240, 0.52, 1.8);
        this.playNoiseBurst(ctx, out, now + 0.45, 0.14, 'bandpass', 580, 220, 0.48, 1.8);
        break;
      }
      case 'radio_tuning': {
        this.playNoiseBurst(ctx, out, now, 1.8, 'bandpass', 1800, 900, 0.26, 2.2);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1600, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.9);
        osc.frequency.linearRampToValueAtTime(1240, now + 1.6);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 1.75);
        break;
      }
    }
  }

  public playCue(id: CueSoundId) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const out = this.masterGain;

    if (id === 'damage') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (id === 'heal') {
      [392, 523, 659].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.16, now + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.45);
      });
    } else if (id === 'shield') {
      [660, 990].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.16 / (i + 1), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.38);
      });
    } else if (id === 'levelup') {
      [392, 494, 587, 784].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.07);
        g.gain.linearRampToValueAtTime(0.18, now + i * 0.07 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.55);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.6);
      });
    } else if (id === 'dice') {
      [0, 0.06, 0.13, 0.21].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320 + i * 45 + Math.random() * 80, now + offset);
        osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.045);
        g.gain.setValueAtTime(0.16, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.055);
        osc.connect(g);
        g.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.06);
      });
    } else if (id === 'notification') {
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.085);
        g.gain.linearRampToValueAtTime(0.14, now + i * 0.085 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.52);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.085);
        osc.stop(now + i * 0.085 + 0.55);
      });
    } else if (id === 'effect_embers') {
      this.playNoiseBurst(ctx, out, now, 0.14, 'bandpass', 1900, 1400, 0.18, 2);
    } else if (id === 'effect_fireflies') {
      [784, 1046].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.09);
        g.gain.linearRampToValueAtTime(0.09, now + i * 0.09 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.5);
      });
    } else if (id === 'effect_fog') {
      this.playNoiseBurst(ctx, out, now, 1.1, 'bandpass', 240, 520, 0.16, 3.5);
    } else if (id === 'effect_rain') {
      const drop = ctx.createOscillator();
      const g = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(1240, now);
      drop.frequency.exponentialRampToValueAtTime(520, now + 0.11);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      drop.connect(g);
      g.connect(out);
      drop.start(now);
      drop.stop(now + 0.15);
    } else if (id === 'effect_stars') {
      [1175, 1568, 1760].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.07);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.07 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.42);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.45);
      });
    } else if (id === 'effect_ash') {
      this.playNoiseBurst(ctx, out, now, 0.55, 'bandpass', 600, 380, 0.12, 2);
    } else if (id === 'skill_alert') {
      [740, 1108.73].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(0.001, now + i * 0.055);
        g.gain.linearRampToValueAtTime(0.2, now + i * 0.055 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.24);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.26);
      });
    } else if (id === 'skill_pass') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.001, now + i * 0.05);
        g.gain.linearRampToValueAtTime(0.2, now + i * 0.05 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.42);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.46);
      });
    } else if (id === 'skill_fail') {
      [185, 138.59].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + i * 0.09 + 0.16);
        g.gain.setValueAtTime(0.18, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.2);
        osc.connect(g);
        g.connect(out);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.22);
      });
    } else if (id === 'timer_end') {
      [0, 0.22, 0.44].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 2 ? 1174.66 : 880, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.34, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + (idx === 2 ? 0.55 : 0.18));
        osc.connect(g);
        g.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + (idx === 2 ? 0.6 : 0.2));
      });
    }
  }
}

export const soundEngine = new RpgSoundEngine();
