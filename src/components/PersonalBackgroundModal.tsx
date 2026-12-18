import { ChangeEvent, useEffect, useState } from 'react';
import {
  Check,
  CloudFog,
  CloudLightning,
  CloudRain,
  Flame,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Stars,
  Trash2,
  Type,
  Volume2,
  VolumeX,
  Wand2,
  Wind,
  X,
} from 'lucide-react';
import {
  AMBIENT_EFFECTS,
  AmbientEffectId,
  AnimationIntensity,
  BACKGROUND_CATEGORIES,
  BackgroundCategory,
  BackgroundPreset,
  FONT_SCALE_OPTIONS,
  GAME_BACKGROUNDS,
  PERSONAL_ACCENT_SWATCHES,
  PersonalBackgroundSettings,
} from '../utils/backgrounds';
import { FONT_PRESETS, PersonalFontId } from '../utils/fonts';
import { CueSoundId, SoundPreferences, soundEngine } from '../utils/soundEngine';
import { compressImageFile } from './IconLibrary';
import { WallpaperSceneArt } from './WallpaperSceneArt';

type PersonalTab = 'bg' | 'style' | 'font' | 'sound';

interface PersonalBackgroundModalProps {
  open: boolean;
  initialTab?: PersonalTab;
  settings: PersonalBackgroundSettings;
  fontId: PersonalFontId;
  soundPrefs: SoundPreferences;
  hasTableBackground: boolean;
  isLobbyContext?: boolean;
  onChange: (next: PersonalBackgroundSettings) => void;
  onChangeFont: (fontId: PersonalFontId) => void;
  onChangeSound: (prefs: SoundPreferences) => void;
  onClose: () => void;
}

const EFFECT_ICONS: Record<AmbientEffectId, typeof Flame> = {
  none: Layers,
  embers: Flame,
  rain: CloudRain,
  storm: CloudLightning,
  snow: Snowflake,
  fireflies: Sparkles,
  fog: CloudFog,
  magic: Wand2,
  stars: Stars,
  ash: Wind,
};

function getEffectLabel(id: AmbientEffectId): string {
  return AMBIENT_EFFECTS.find((e) => e.id === id)?.label ?? 'Parado';
}

function playEffectPreview(id: AmbientEffectId) {
  const map: Partial<Record<AmbientEffectId, CueSoundId>> = {
    embers: 'effect_embers',
    fireflies: 'effect_fireflies',
    fog: 'effect_fog',
    rain: 'effect_rain',
    storm: 'effect_rain',
    snow: 'effect_ash',
    magic: 'effect_stars',
    stars: 'effect_stars',
    ash: 'effect_ash',
  };
  const cue = map[id];
  if (cue) soundEngine.playCue(cue);
}

export function PersonalBackgroundModal({
  open,
  initialTab = 'bg',
  settings,
  fontId,
  soundPrefs,
  hasTableBackground,
  isLobbyContext = false,
  onChange,
  onChangeFont,
  onChangeSound,
  onClose,
}: PersonalBackgroundModalProps) {
  const [tab, setTab] = useState<PersonalTab>(initialTab);
  const [category, setCategory] = useState<BackgroundCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = GAME_BACKGROUNDS.filter((bg) => {
    if (category !== 'all' && bg.category !== category) return false;
    if (!normalizedQuery) return true;
    return (
      bg.title.toLowerCase().includes(normalizedQuery) ||
      bg.subtitle.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleSelectPreset = (preset: BackgroundPreset) => {
    setUploadError(null);
    onChange({
      ...settings,
      mode: 'preset',
      presetId: preset.id,
      overlay: preset.defaultOverlay,
      effect: preset.defaultEffect,
    });
    soundEngine.unlock();
    playEffectPreview(preset.defaultEffect);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const compressed = await compressImageFile(file, 1280, 0.78);
      onChange({
        ...settings,
        mode: 'upload',
        customImageUrl: compressed,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Erro ao carregar sua foto.',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.42)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="personal-bg-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              {tab === 'font' ? (
                <Type className="h-5 w-5" />
              ) : tab === 'style' ? (
                <SlidersHorizontal className="h-5 w-5" />
              ) : tab === 'sound' ? (
                soundPrefs.enabled ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )
              ) : (
                <ImageIcon className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 id="personal-bg-title" className="theme-heading text-lg font-bold">
                {isLobbyContext ? 'Visual e Som (Só você)' : 'Personalizar (Só você)'}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Fica salvo apenas para você — nunca altera a tela de outros jogadores.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar personalização"
            className="touch-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Section Tabs */}
        <div
          role="tablist"
          aria-label="Seções de personalização pessoal"
          className="mt-4 grid grid-cols-4 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
          }}
        >
          {(
            [
              { id: 'bg', label: 'Fundos', Icon: ImageIcon },
              { id: 'style', label: 'Estilo', Icon: SlidersHorizontal },
              { id: 'font', label: 'Fontes', Icon: Type },
              { id: 'sound', label: 'Som', Icon: soundPrefs.enabled ? Volume2 : VolumeX },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className="touch-btn flex h-9 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-2px)] text-xs font-semibold transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : { color: 'var(--theme-text-secondary)' }
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: WALLPAPERS & ANIMATIONS */}
        {tab === 'bg' && (
          <>
            <div className="mt-4 flex flex-col gap-2.5">
              <div
                role="tablist"
                aria-label="Filtrar estilos de fundo"
                className="flex flex-wrap gap-1.5"
              >
                {BACKGROUND_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  const count =
                    cat.id === 'all'
                      ? GAME_BACKGROUNDS.length
                      : GAME_BACKGROUNDS.filter((bg) => bg.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(cat.id)}
                      className="touch-btn h-8 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold transition-colors whitespace-nowrap"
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
                              borderColor: 'var(--theme-border)',
                            }
                      }
                    >
                      {cat.label} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: 'var(--theme-text-muted)' }}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por clima, café, chuva, motel, farol..."
                  className="theme-input h-9 w-full pl-8 pr-3 text-xs"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div
                className="mt-3.5 rounded-[var(--theme-radius-sm)] border p-6 text-center text-xs"
                style={{
                  borderColor: 'var(--theme-border)',
                  backgroundColor: 'var(--theme-surface-inset)',
                  color: 'var(--theme-text-muted)',
                }}
              >
                Nenhum papel de parede encontrado para "{searchQuery}".
              </div>
            ) : (
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filtered.map((preset) => {
                  const isSelected =
                    settings.mode === 'preset' && settings.presetId === preset.id;
                  const EffectIcon = EFFECT_ICONS[preset.defaultEffect];

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      aria-pressed={isSelected}
                      className="touch-btn group relative overflow-hidden rounded-[var(--theme-radius-sm)] border text-left transition-transform active:scale-[0.98]"
                      style={{
                        borderColor: isSelected
                          ? 'var(--theme-accent)'
                          : 'var(--theme-border)',
                        boxShadow: isSelected
                          ? '0 0 0 2px var(--theme-accent)'
                          : undefined,
                      }}
                    >
                      <div className="relative aspect-video w-full overflow-hidden">
                        {preset.imageUrl ? (
                          <img
                            src={preset.imageUrl}
                            alt={preset.title}
                            referrerPolicy="no-referrer"
                            style={
                              preset.imageFilter
                                ? { filter: preset.imageFilter }
                                : undefined
                            }
                            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : preset.sceneBackdrop ? (
                          <WallpaperSceneArt
                            backdrop={preset.sceneBackdrop}
                            className="transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : null}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                        />

                        {isSelected && (
                          <span
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full shadow-md"
                            style={{
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }}
                          >
                            <Check className="h-4 w-4" strokeWidth={2.5} />
                          </span>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="theme-heading text-sm font-bold text-white leading-tight truncate">
                              {preset.title}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
                              <EffectIcon className="h-3 w-3" aria-hidden="true" />
                              {getEffectLabel(preset.defaultEffect)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-white/75 line-clamp-1">
                            {preset.subtitle}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className="mt-4 border-t pt-4"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <h3
                className="text-xs font-bold uppercase tracking-wider mb-2.5"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Animação viva no fundo
              </h3>
              <div className="grid grid-cols-5 gap-1.5">
                {AMBIENT_EFFECTS.map((eff) => {
                  const active = settings.effect === eff.id;
                  const Icon = EFFECT_ICONS[eff.id];
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => {
                        onChange({ ...settings, effect: eff.id });
                        soundEngine.unlock();
                        playEffectPreview(eff.id);
                      }}
                      aria-pressed={active}
                      className="touch-btn flex h-12 flex-col items-center justify-center gap-0.5 rounded-[var(--theme-radius-sm)] border px-1 text-[10px] font-semibold transition-colors"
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
                              borderColor: 'var(--theme-border)',
                            }
                      }
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="leading-none truncate max-w-full">{eff.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    mode: 'table',
                  })
                }
                aria-pressed={settings.mode === 'table'}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap"
                style={
                  settings.mode === 'table'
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
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {hasTableBackground ? 'Fundo da mesa' : 'Padrão'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    mode: 'none',
                    effect: 'none',
                  })
                }
                aria-pressed={settings.mode === 'none'}
                className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap"
                style={
                  settings.mode === 'none'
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
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Sem fundo
              </button>

              <label
                className="touch-btn ml-auto flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap"
                style={
                  settings.mode === 'upload'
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
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? 'Carregando...' : 'Minha foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUpload(e)}
                  className="sr-only"
                />
              </label>
            </div>

            {uploadError && (
              <p role="alert" className="mt-2 text-xs font-medium" style={{ color: 'var(--danger-text)' }}>
                {uploadError}
              </p>
            )}
          </>
        )}

        {/* TAB 2: TRANSPARENCY, BLUR, BRIGHTNESS, INTENSITY, ACCENT */}
        {tab === 'style' && (
          <div className="mt-4 space-y-4">
            <div className="theme-card-inset p-4 space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="panel-opacity" className="font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                    Transparência dos painéis e mensagens
                  </label>
                  <span className="font-mono font-bold tabular-nums">{settings.panelOpacity}%</span>
                </div>
                <input
                  id="panel-opacity"
                  type="range"
                  min={22}
                  max={100}
                  step={2}
                  value={settings.panelOpacity}
                  onChange={(e) => onChange({ ...settings, panelOpacity: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--theme-accent)]"
                />
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  Valores menores deixam o papel de parede animado bem visível atrás das mensagens.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label htmlFor="bg-overlay-slider" className="font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                    Escurecimento sobre o papel de parede
                  </label>
                  <span className="font-mono font-bold tabular-nums">{settings.overlay}%</span>
                </div>
                <input
                  id="bg-overlay-slider"
                  type="range"
                  min={10}
                  max={88}
                  step={2}
                  value={settings.overlay}
                  onChange={(e) => onChange({ ...settings, overlay: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--theme-accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="bg-blur-slider" className="font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                      Desfoque do fundo
                    </label>
                    <span className="font-mono font-bold tabular-nums">{settings.bgBlur}px</span>
                  </div>
                  <input
                    id="bg-blur-slider"
                    type="range"
                    min={0}
                    max={16}
                    step={1}
                    value={settings.bgBlur}
                    onChange={(e) => onChange({ ...settings, bgBlur: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[var(--theme-accent)]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="bg-bright-slider" className="font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                      Brilho do fundo
                    </label>
                    <span className="font-mono font-bold tabular-nums">{settings.bgBrightness}%</span>
                  </div>
                  <input
                    id="bg-bright-slider"
                    type="range"
                    min={55}
                    max={130}
                    step={5}
                    value={settings.bgBrightness}
                    onChange={(e) => onChange({ ...settings, bgBrightness: Number(e.target.value) })}
                    className="w-full cursor-pointer accent-[var(--theme-accent)]"
                  />
                </div>
              </div>
            </div>

            {/* Animation Intensity */}
            <div className="theme-card-inset p-4 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Intensidade da animação
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'soft', label: 'Suave' },
                    { id: 'normal', label: 'Normal' },
                    { id: 'vivid', label: 'Viva' },
                  ] as { id: AnimationIntensity; label: string }[]
                ).map((opt) => {
                  const active = settings.animationIntensity === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...settings, animationIntensity: opt.id })}
                      aria-pressed={active}
                      className="touch-btn h-10 rounded-[var(--theme-radius-sm)] border text-xs font-bold"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                              borderColor: 'transparent',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-secondary)',
                              borderColor: 'var(--theme-border)',
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Accent Color */}
            <div className="theme-card-inset p-4 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Cor de destaque pessoal (só você)
              </span>
              <div className="flex flex-wrap gap-2">
                {PERSONAL_ACCENT_SWATCHES.map((sw) => {
                  const active = settings.personalAccent === sw.hex;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => onChange({ ...settings, personalAccent: sw.hex })}
                      aria-pressed={active}
                      className="touch-btn flex h-9 items-center gap-2 rounded-[var(--theme-radius-sm)] border px-2.5 text-xs font-semibold"
                      style={{
                        borderColor: active ? 'var(--theme-text)' : 'var(--theme-border)',
                        backgroundColor: active ? 'var(--theme-accent-soft)' : 'var(--theme-surface)',
                      }}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: sw.hex ?? 'var(--theme-text-subtle)' }}
                        aria-hidden="true"
                      />
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PERSONAL FONTS & SIZE */}
        {tab === 'font' && (
          <div className="mt-4 space-y-4">
            <div className="theme-card-inset p-3.5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Tamanho das letras
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {FONT_SCALE_OPTIONS.map((sc) => {
                  const active = settings.fontScale === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onChange({ ...settings, fontScale: sc.id })}
                      aria-pressed={active}
                      className="touch-btn h-9 rounded-[var(--theme-radius-sm)] border text-xs font-semibold"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                              borderColor: 'transparent',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-secondary)',
                              borderColor: 'var(--theme-border)',
                            }
                      }
                    >
                      {sc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FONT_PRESETS.map((preset) => {
                const isSelected = fontId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChangeFont(preset.id)}
                    aria-pressed={isSelected}
                    className="touch-btn theme-card-inset flex flex-col items-start gap-1.5 p-4 text-left transition-all active:scale-[0.98]"
                    style={
                      isSelected
                        ? {
                            borderColor: 'var(--theme-accent)',
                            boxShadow: '0 0 0 2px var(--theme-accent)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: 'var(--theme-accent-text)' }}
                      >
                        {preset.label}
                      </span>
                      {isSelected && (
                        <Check
                          className="h-4 w-4 shrink-0"
                          style={{ color: 'var(--theme-accent-text)' }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p
                      className="text-xl font-bold leading-snug"
                      style={{
                        fontFamily: preset.displayStack ?? undefined,
                        color: 'var(--theme-text)',
                      }}
                    >
                      {preset.sampleTitle}
                    </p>
                    <p
                      className="text-xs leading-relaxed"
                      style={{
                        fontFamily: preset.bodyStack ?? undefined,
                        color: 'var(--theme-text-muted)',
                      }}
                    >
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: PERSONAL SOUND PREFERENCES (LOCAL ONLY) */}
        {tab === 'sound' && (
          <div className="mt-4 space-y-4">
            <div className="theme-card-inset flex items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--theme-text)' }}>
                  Seu áudio pessoal
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  Apenas o Mestre pode ativar os sons do lobby para todos. Aqui você só liga/desliga no seu aparelho.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = { ...soundPrefs, enabled: !soundPrefs.enabled };
                  onChangeSound(next);
                  if (next.enabled) {
                    soundEngine.unlock();
                    soundEngine.playCue('heal');
                  }
                }}
                aria-pressed={soundPrefs.enabled}
                className="touch-btn flex h-10 shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] px-3.5 text-xs font-bold transition-colors"
                style={
                  soundPrefs.enabled
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : {
                        backgroundColor: 'var(--danger-bg)',
                        color: 'var(--danger-text)',
                        border: '1px solid var(--danger-border)',
                      }
                }
              >
                {soundPrefs.enabled ? (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    Ligado
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    Desligado
                  </>
                )}
              </button>
            </div>

            <div className="theme-card-inset p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="personal-sound-volume"
                  className="font-semibold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  Volume pessoal (mantido suave)
                </label>
                <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--theme-text)' }}>
                  {soundPrefs.enabled ? `${soundPrefs.volume}%` : 'Mudo'}
                </span>
              </div>
              <input
                id="personal-sound-volume"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!soundPrefs.enabled}
                value={soundPrefs.volume}
                onChange={(e) => {
                  const next = { ...soundPrefs, volume: Number(e.target.value) };
                  onChangeSound(next);
                  soundEngine.unlock();
                }}
                className="w-full cursor-pointer accent-[var(--theme-accent)] disabled:opacity-40"
              />
              <button
                type="button"
                disabled={!soundPrefs.enabled}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playCue('dice');
                }}
                className="touch-btn theme-btn-ghost h-9 px-3 text-xs font-semibold disabled:opacity-40"
              >
                Testar som local (dado)
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="touch-btn theme-btn-primary mt-5 flex h-11 w-full items-center justify-center px-4 text-sm font-semibold"
        >
          Concluir
        </button>
      </div>
    </div>
  );
}
