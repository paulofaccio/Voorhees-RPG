import { ChangeEvent, useEffect, useState } from 'react';
import { Check, ImagePlus, Palette, RotateCcw, Trash2, X } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CharacterAvatar,
  THEME_PRESETS,
  ThemeId,
  ThemeSettings,
} from '../types/character';
import {
  GAME_GALLERY,
  RPG_ICONS,
  VisualThumbnail,
  compressImageFile,
} from './IconLibrary';
import { GAME_BACKGROUNDS } from '../utils/backgrounds';

interface ThemeModalProps {
  open: boolean;
  theme: ThemeSettings;
  avatar: CharacterAvatar;
  onSelectTheme: (id: ThemeId) => void;
  onChangeAccent: (hex: string | null) => void;
  onChangeBackground: (url: string | null) => void;
  onChangeBackgroundOverlay: (opacity: number) => void;
  onChangeAvatar: (avatar: CharacterAvatar) => void;
  onClose: () => void;
}

export function ThemeModal({
  open,
  theme,
  avatar,
  onSelectTheme,
  onChangeAccent,
  onChangeBackground,
  onChangeBackgroundOverlay,
  onChangeAvatar,
  onClose,
}: ThemeModalProps) {
  const [bgLoading, setBgLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [showAvatarGallery, setShowAvatarGallery] = useState(false);

  const handleUploadBackground = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgLoading(true);
    setMediaError(null);
    try {
      const compressed = await compressImageFile(file, 1280, 0.78);
      onChangeBackground(compressed);
    } catch (err) {
      setMediaError(
        err instanceof Error ? err.message : 'Erro ao carregar o papel de fundo.',
      );
    } finally {
      setBgLoading(false);
      e.target.value = '';
    }
  };

  const handleUploadAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarLoading(true);
    setMediaError(null);
    try {
      const compressed = await compressImageFile(file, 256, 0.78);
      onChangeAvatar({
        ...avatar,
        visualType: 'photo',
        photoDataUrl: compressed,
      });
      setShowAvatarGallery(false);
    } catch (err) {
      setMediaError(
        err instanceof Error ? err.message : 'Erro ao carregar a foto.',
      );
    } finally {
      setAvatarLoading(false);
      e.target.value = '';
    }
  };
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activePreset =
    THEME_PRESETS.find((preset) => preset.id === theme.id) ?? THEME_PRESETS[0];
  const currentAccent = theme.customAccent ?? activePreset.previewAccent;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--theme-overlay)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)]"
        style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              <Palette className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="theme-modal-title"
                className="theme-heading text-lg font-bold"
              >
                Aparência e Temas
              </h2>
              <p className="mt-0.5 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Escolha o estilo da ficha e ajuste a cor de destaque.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seletor de temas"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 5 Theme presets */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_PRESETS.map((preset) => {
            const isSelected = theme.id === preset.id;
            const isBannerCard = Boolean(preset.previewImage);

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectTheme(preset.id)}
                aria-pressed={isSelected}
                className={`touch-btn group relative flex flex-col gap-3 overflow-hidden rounded-[var(--theme-radius-sm)] border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98] ${
                  isBannerCard ? 'sm:col-span-2' : ''
                }`}
                style={{
                  backgroundColor: preset.previewBg,
                  borderColor: isSelected ? preset.previewAccent : preset.previewBorder,
                  boxShadow: isSelected
                    ? `0 0 0 2px ${preset.previewAccent}`
                    : undefined,
                }}
              >
                {preset.previewImage ? (
                  <div className="relative h-20 w-full overflow-hidden rounded border" style={{ borderColor: preset.previewBorder }}>
                    <img
                      src={preset.previewImage}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                    />
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-8 rounded-sm"
                          style={{ backgroundColor: preset.previewAccent }}
                        />
                        <span className="h-2.5 w-5 rounded-sm bg-white/40" />
                      </div>
                      {isSelected && (
                        <Check
                          className="h-4 w-4 shrink-0 text-white"
                        />
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className="flex items-center justify-between rounded px-2.5 py-2 border"
                    style={{
                      backgroundColor: preset.previewSurface,
                      borderColor: preset.previewBorder,
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-8 rounded-sm"
                        style={{ backgroundColor: preset.previewAccent }}
                      />
                      <span
                        className="h-2.5 w-5 rounded-sm opacity-45"
                        style={{ backgroundColor: preset.previewText }}
                      />
                    </div>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0"
                        style={{ color: preset.previewText }}
                      />
                    )}
                  </div>
                )}

                <div>
                  <p
                    className="text-sm font-bold leading-snug"
                    style={{ color: preset.previewText }}
                  >
                    {preset.name}
                  </p>
                  <p
                    className="mt-0.5 text-xs leading-snug opacity-75"
                    style={{ color: preset.previewText }}
                  >
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editable Accent Color */}
        <div
          className="mt-6 border-t pt-5"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                Cor de destaque
              </h3>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Personalize botões principais e destaques do tema atual.
              </p>
            </div>

            {theme.customAccent && (
              <button
                type="button"
                onClick={() => onChangeAccent(null)}
                className="touch-btn flex min-h-[36px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap transition-colors"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Padrão
              </button>
            )}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            {ACCENT_SWATCHES.map((swatch) => {
              const isActive =
                currentAccent.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onChangeAccent(swatch.hex)}
                  title={swatch.label}
                  aria-label={`Cor de destaque: ${swatch.label}`}
                  aria-pressed={isActive}
                  className="touch-btn flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    backgroundColor: swatch.hex,
                    borderColor: isActive
                      ? 'var(--theme-text)'
                      : 'rgba(128,128,128,0.35)',
                    boxShadow: isActive ? '0 0 0 2px var(--theme-surface-elevated), 0 0 0 4px var(--theme-text)' : undefined,
                  }}
                >
                  {isActive && (
                    <Check
                      className="h-4 w-4"
                      style={{
                        color:
                          swatch.hex === '#e2e8f0' ? '#0f172a' : '#f8fafc',
                      }}
                    />
                  )}
                </button>
              );
            })}

            <label
              className="touch-btn flex h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium cursor-pointer"
              style={{
                borderColor: 'var(--theme-border)',
                backgroundColor: 'var(--theme-surface-inset)',
                color: 'var(--theme-text-secondary)',
              }}
            >
              <input
                type="color"
                value={currentAccent}
                onChange={(e) => onChangeAccent(e.target.value)}
                aria-label="Escolher cor personalizada"
                className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span>Outra cor</span>
            </label>
          </div>
        </div>

        {/* Character Avatar (Photo or Icon) */}
        <div
          className="mt-6 border-t pt-5"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                Foto ou ícone do personagem
              </h3>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Somente você pode alterar a imagem exibida na ficha.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <VisualThumbnail
              visualType={avatar.visualType}
              icon={avatar.icon}
              photoDataUrl={avatar.photoDataUrl}
              alt="Avatar do personagem"
              sizeClass="h-14 w-14"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onChangeAvatar({ ...avatar, visualType: 'icon' });
                  setShowAvatarGallery(false);
                }}
                className="touch-btn h-10 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                style={
                  avatar.visualType === 'icon' && !showAvatarGallery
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
                Usar ícone
              </button>

              <button
                type="button"
                onClick={() => setShowAvatarGallery((prev) => !prev)}
                className="touch-btn h-10 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                style={
                  showAvatarGallery ||
                  (avatar.visualType === 'photo' &&
                    !!avatar.photoDataUrl?.startsWith('/src/assets/images/'))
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
                Fotos do jogo
              </button>

              <label
                className="touch-btn flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                style={
                  avatar.visualType === 'photo' &&
                  !!avatar.photoDataUrl?.startsWith('data:image/')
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
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{avatarLoading ? 'Carregando...' : 'Enviar foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUploadAvatar(e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {showAvatarGallery && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {GAME_GALLERY.map((asset) => {
                const selected =
                  avatar.visualType === 'photo' &&
                  avatar.photoDataUrl === asset.url;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() =>
                      onChangeAvatar({
                        ...avatar,
                        visualType: 'photo',
                        photoDataUrl: asset.url,
                        icon: asset.defaultIcon,
                      })
                    }
                    className="touch-btn flex flex-col items-center gap-1 rounded-[var(--theme-radius-sm)] border p-1 transition-all active:scale-95"
                    style={{
                      backgroundColor: 'var(--theme-surface)',
                      borderColor: selected
                        ? 'var(--theme-accent)'
                        : 'var(--theme-divider)',
                      boxShadow: selected
                        ? '0 0 0 2px var(--theme-accent)'
                        : undefined,
                    }}
                  >
                    <div className="aspect-square w-full overflow-hidden rounded-[calc(var(--theme-radius-sm)-2px)]">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {avatar.visualType === 'icon' && !showAvatarGallery && (
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {RPG_ICONS.map(({ id, label, Icon }) => {
                const selected = avatar.icon === id;
                return (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    aria-label={`Ícone do personagem: ${label}`}
                    aria-pressed={selected}
                    onClick={() =>
                      onChangeAvatar({ ...avatar, visualType: 'icon', icon: id })
                    }
                    className="touch-btn flex h-10 items-center justify-center rounded-[var(--theme-radius-sm)] border transition-all active:scale-95"
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface)',
                            color: 'var(--theme-text-secondary)',
                            borderColor: 'var(--theme-divider)',
                          }
                    }
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Editable Wallpaper / Background Image */}
        <div
          className="mt-6 border-t pt-5"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                Papel de fundo
              </h3>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Escolha uma imagem do jogo ou envie sua própria foto.
              </p>
            </div>

            {theme.backgroundImage && (
              <button
                type="button"
                onClick={() => onChangeBackground(null)}
                className="touch-btn flex min-h-[36px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ color: 'var(--danger-text)' }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remover
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label
              className="touch-btn flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: 'var(--theme-surface)',
                color: 'var(--theme-text-secondary)',
                borderColor: 'var(--theme-border)',
              }}
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{bgLoading ? 'Carregando...' : 'Enviar foto de fundo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleUploadBackground(e)}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
            {GAME_BACKGROUNDS.filter(
              (bg): bg is typeof bg & { imageUrl: string } => Boolean(bg.imageUrl),
            ).map((bg) => {
              const selected = theme.backgroundImage === bg.imageUrl;
              return (
                <button
                  key={bg.id}
                  type="button"
                  title={bg.title}
                  aria-label={`Fundo: ${bg.title}`}
                  aria-pressed={selected}
                  onClick={() => onChangeBackground(bg.imageUrl)}
                  className="touch-btn relative overflow-hidden rounded-[var(--theme-radius-sm)] border p-0.5 text-left transition-all active:scale-95"
                  style={{
                    borderColor: selected
                      ? 'var(--theme-accent)'
                      : 'var(--theme-divider)',
                    boxShadow: selected
                      ? '0 0 0 2px var(--theme-accent)'
                      : undefined,
                  }}
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-[calc(var(--theme-radius-sm)-2px)]">
                    <img
                      src={bg.imageUrl}
                      alt={bg.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                    />
                    <span className="absolute inset-x-1 bottom-0.5 truncate text-[10px] font-semibold text-white">
                      {bg.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {theme.backgroundImage && (
            <div className="mt-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="bg-overlay-slider"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Escurecimento do fundo (leitura)
                </label>
                <span
                  className="font-mono tabular-nums font-semibold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  {theme.backgroundOverlay ?? 72}%
                </span>
              </div>
              <input
                id="bg-overlay-slider"
                type="range"
                min={30}
                max={95}
                step={1}
                value={theme.backgroundOverlay ?? 72}
                onChange={(e) =>
                  onChangeBackgroundOverlay(Number(e.target.value))
                }
                className="w-full accent-[var(--theme-accent)] cursor-pointer"
              />
            </div>
          )}

          {mediaError && (
            <p
              className="mt-2.5 text-xs font-medium"
              style={{ color: 'var(--danger-text)' }}
              role="alert"
            >
              {mediaError}
            </p>
          )}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className="touch-btn theme-btn-primary flex h-12 w-full items-center justify-center px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
