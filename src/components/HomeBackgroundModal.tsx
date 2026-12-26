import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudRain,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Images,
  Link2,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  HomeBgMode,
  HomeConfigDoc,
  PreLobbyBgMode,
  PreLobbySlideDoc,
  publishPreLobbySlideshow,
  resetHomeConfig,
  resetPreLobbyConfig,
  resetScreamHomeConfig,
  resetYellowjacketsHomeConfig,
  safeHomeBgImageUrl,
  toReadableServiceError,
  updateHomeConfig,
} from '../services/partyService';
import {
  AMBIENT_EFFECTS,
  AmbientEffectId,
  BACKGROUND_CATEGORIES,
  BackgroundCategory,
  BackgroundPreset,
  GAME_BACKGROUNDS,
} from '../utils/backgrounds';
import { compressImageFile } from './IconLibrary';
import { WallpaperSceneArt } from './WallpaperSceneArt';

export type HomeBgTarget = 'home' | 'prelobby' | 'scream' | 'yellowjackets';

interface HomeBackgroundModalProps {
  open: boolean;
  config: HomeConfigDoc;
  preLobbySlides?: PreLobbySlideDoc[];
  adminDisplayName: string;
  initialTab?: HomeBgTab;
  initialTarget?: HomeBgTarget;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type HomeBgTab = 'preset' | 'upload' | 'url' | 'slideshow';

async function compressHomeWallpaper(file: File): Promise<string> {
  const attempts: Array<[number, number]> = [
    [1280, 0.78],
    [1024, 0.72],
    [900, 0.65],
    [760, 0.58],
    [640, 0.52],
    [520, 0.45],
    [420, 0.4],
    [340, 0.36],
  ];
  for (const [dim, quality] of attempts) {
    const dataUrl = await compressImageFile(file, dim, quality);
    if (dataUrl.length <= 370000) {
      return dataUrl;
    }
  }
  throw new Error('A imagem ficou muito pesada. Escolha uma foto menor.');
}

export function HomeBackgroundModal({
  open,
  config,
  preLobbySlides = [],
  adminDisplayName,
  initialTab,
  initialTarget = 'home',
  onClose,
  onNotify,
}: HomeBackgroundModalProps) {
  const [target, setTarget] = useState<HomeBgTarget>(initialTarget);
  const [tab, setTab] = useState<HomeBgTab>('upload');
  const [category, setCategory] = useState<BackgroundCategory>('all');
  const [search, setSearch] = useState('');

  const [bgMode, setBgMode] = useState<PreLobbyBgMode>(config.bgMode);
  const [presetId, setPresetId] = useState(config.presetId);
  const [bgImage, setBgImage] = useState(config.bgImage);
  const [urlDraft, setUrlDraft] = useState('');
  const [bgOverlay, setBgOverlay] = useState(config.bgOverlay);
  const [preLobbyEffect, setPreLobbyEffect] = useState<AmbientEffectId>(
    config.preLobbyEffect ?? 'none',
  );
  const [slideImages, setSlideImages] = useState<string[]>([]);
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const [uploadProgressLabel, setUploadProgressLabel] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const syncFormForTarget = (nextTarget: HomeBgTarget) => {
    const mode: PreLobbyBgMode =
      nextTarget === 'prelobby'
        ? (config.preLobbyBgMode ?? 'default')
        : nextTarget === 'scream'
          ? (config.screamBgMode ?? 'default')
          : nextTarget === 'yellowjackets'
            ? (config.yellowjacketsBgMode ?? 'default')
            : config.bgMode;
    const preset =
      nextTarget === 'prelobby'
        ? (config.preLobbyPresetId ?? '')
        : nextTarget === 'scream'
          ? (config.screamPresetId ?? '')
          : nextTarget === 'yellowjackets'
            ? (config.yellowjacketsPresetId ?? '')
            : config.presetId;
    const image =
      nextTarget === 'prelobby'
        ? (config.preLobbyBgImage ?? '')
        : nextTarget === 'scream'
          ? (config.screamBgImage ?? '')
          : nextTarget === 'yellowjackets'
            ? (config.yellowjacketsBgImage ?? '')
            : config.bgImage;
    const overlay =
      nextTarget === 'prelobby'
        ? (config.preLobbyBgOverlay ?? 48)
        : nextTarget === 'scream'
          ? (config.screamBgOverlay ?? 50)
          : nextTarget === 'yellowjackets'
            ? (config.yellowjacketsBgOverlay ?? 50)
            : config.bgOverlay;
    setError(null);
    setUploadProgressLabel(null);
    setBgMode(mode);
    setPresetId(preset);
    setBgImage(image);
    setBgOverlay(overlay);
    setPreLobbyEffect(config.preLobbyEffect ?? 'none');
    setSlideImages(preLobbySlides.map((s) => s.imageUrl).filter(Boolean).slice(0, 10));
    setPreviewSlideIdx(0);
    setUrlDraft(mode === 'url' && image.startsWith('https://') ? image : '');
    if (nextTarget === 'prelobby' && mode === 'slideshow') {
      setTab('slideshow');
    } else {
      const requestedTab = initialTab && (nextTarget === 'prelobby' || initialTab !== 'slideshow')
        ? initialTab
        : undefined;
      setTab(
        requestedTab ??
          (mode === 'upload'
            ? 'upload'
            : mode === 'url'
              ? 'url'
              : mode === 'preset'
                ? 'preset'
                : 'upload'),
      );
    }
  };

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setTarget(initialTarget);
      syncFormForTarget(initialTarget);
    }
  }, [open, initialTarget]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const queryText = search.trim().toLowerCase();
  const filteredPresets = GAME_BACKGROUNDS.filter((preset) => {
    if (category !== 'all' && preset.category !== category) return false;
    if (!queryText) return true;
    return (
      preset.title.toLowerCase().includes(queryText) ||
      preset.subtitle.toLowerCase().includes(queryText)
    );
  });

  const activePreset =
    bgMode === 'preset' && presetId
      ? GAME_BACKGROUNDS.find((p) => p.id === presetId) ?? null
      : null;

  const handleSelectPreset = (preset: BackgroundPreset) => {
    setError(null);
    setBgMode('preset');
    setPresetId(preset.id);
    setBgImage(preset.imageUrl ?? '');
    setBgOverlay(Math.max(20, Math.min(90, preset.defaultOverlay)));
  };

  const handleUploadFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const compressed = await compressHomeWallpaper(file);
      setBgMode('upload');
      setPresetId('');
      setBgImage(compressed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar a foto.',
      );
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleUploadSlideshowFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (fileList.length === 0) return;
    const remainingSlots = Math.max(0, 10 - slideImages.length);
    if (remainingSlots === 0) {
      setError('O limite máximo de 10 fotos já foi atingido. Remova alguma foto antes de adicionar outras.');
      return;
    }

    const toProcess = fileList.slice(0, remainingSlots);
    const skippedCount = Math.max(0, fileList.length - toProcess.length);
    setError(null);
    setBusy(true);

    const added: string[] = [];
    let failedCount = 0;

    try {
      for (let i = 0; i < toProcess.length; i += 1) {
        setUploadProgressLabel(`Otimizando foto ${i + 1} de ${toProcess.length}...`);
        try {
          const compressed = await compressHomeWallpaper(toProcess[i]);
          added.push(compressed);
        } catch {
          failedCount += 1;
        }
      }

      if (added.length > 0) {
        setBgMode('slideshow');
        setPresetId('');
        setSlideImages((prev) => {
          const merged = [...prev, ...added].slice(0, 10);
          return merged;
        });
      }

      if (failedCount > 0 || skippedCount > 0) {
        const parts: string[] = [];
        if (skippedCount > 0) {
          parts.push(`${skippedCount} foto(s) ignorada(s) pelo limite de 10 imagens`);
        }
        if (failedCount > 0) {
          parts.push(`${failedCount} arquivo(s) muito pesado(s) ou inválido(s)`);
        }
        setError(parts.join(' · '));
      }
    } finally {
      setUploadProgressLabel(null);
      setBusy(false);
    }
  };

  const handleRemoveSlide = (index: number) => {
    setSlideImages((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      if (previewSlideIdx >= next.length) {
        setPreviewSlideIdx(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const handleApplyUrl = () => {
    setError(null);
    const trimmed = urlDraft.trim();
    if (!trimmed.startsWith('https://') || trimmed.length > 1000) {
      setError('Cole um link válido começando com https:// (até 1000 caracteres).');
      return;
    }
    const safe = safeHomeBgImageUrl(trimmed);
    if (!safe) {
      setError('Link inválido. Remova espaços do endereço da imagem.');
      return;
    }
    setBgMode('url');
    setPresetId('');
    setBgImage(safe);
  };

  const handlePublish = async () => {
    setError(null);
    if (target === 'prelobby' && bgMode === 'slideshow') {
      if (slideImages.length === 0) {
        setError('Selecione pelo menos 1 foto do aparelho antes de publicar o slideshow.');
        return;
      }
      setBusy(true);
      try {
        await publishPreLobbySlideshow({
          images: slideImages,
          effect: preLobbyEffect,
          overlay: bgOverlay,
          durationSec: 15,
          updatedByName: adminDisplayName,
        });
        onNotify?.('Slideshow do Pré-Início publicado para todos!');
        onClose();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível publicar o slideshow do Pré-Início.',
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    const singleMode: HomeBgMode =
      bgMode === 'slideshow' ? 'default' : bgMode;

    if (singleMode === 'preset' && !presetId) {
      setError('Escolha um tema da galeria antes de publicar.');
      return;
    }
    if (singleMode === 'url' && !safeHomeBgImageUrl(bgImage)) {
      setError('Aplique um link https:// válido antes de publicar.');
      return;
    }
    if (singleMode === 'upload' && !bgImage.startsWith('data:image/')) {
      setError('Selecione uma foto do aparelho antes de publicar.');
      return;
    }
    if (singleMode === 'default') {
      setError('Escolha uma foto, um tema da galeria ou um link antes de publicar (ou clique em Restaurar padrão).');
      return;
    }
    setBusy(true);
    try {
      if (target === 'prelobby') {
        await updateHomeConfig({
          preLobbyBgMode: singleMode,
          preLobbyPresetId: presetId,
          preLobbyBgImage: bgImage,
          preLobbyBgOverlay: bgOverlay,
          preLobbyEffect,
          updatedByName: adminDisplayName,
        });
        onNotify?.('Fundo do Pré-Início atualizado para todos!');
      } else if (target === 'scream') {
        await updateHomeConfig({
          screamBgMode: singleMode,
          screamPresetId: presetId,
          screamBgImage: bgImage,
          screamBgOverlay: bgOverlay,
          updatedByName: adminDisplayName,
        });
        onNotify?.('Fundo do RPG de Scream atualizado para todos!');
      } else if (target === 'yellowjackets') {
        await updateHomeConfig({
          yellowjacketsBgMode: singleMode,
          yellowjacketsPresetId: presetId,
          yellowjacketsBgImage: bgImage,
          yellowjacketsBgOverlay: bgOverlay,
          updatedByName: adminDisplayName,
        });
        onNotify?.('Fundo do RPG Yellowjackets atualizado para todos!');
      } else {
        await updateHomeConfig({
          bgMode: singleMode,
          presetId,
          bgImage,
          bgOverlay,
          updatedByName: adminDisplayName,
        });
        onNotify?.('Fundo da tela inicial atualizado para todos os jogadores!');
      }
      onClose();
    } catch (err) {
      setError(
        toReadableServiceError(err, 'Não foi possível publicar o fundo selecionado.').message,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setBusy(true);
    try {
      if (target === 'prelobby') {
        await resetPreLobbyConfig(adminDisplayName);
        onNotify?.('Fundo padrão do Pré-Início restaurado para todos!');
      } else if (target === 'scream') {
        await resetScreamHomeConfig(adminDisplayName);
        onNotify?.('Fundo padrão do RPG de Scream restaurado para todos!');
      } else if (target === 'yellowjackets') {
        await resetYellowjacketsHomeConfig(adminDisplayName);
        onNotify?.('Fundo padrão de Yellowjackets restaurado para todos!');
      } else {
        await resetHomeConfig(adminDisplayName);
        onNotify?.('Fundo padrão restaurado para todos!');
      }
      onClose();
    } catch (err) {
      setError(toReadableServiceError(err, 'Erro ao restaurar padrão.').message);
    } finally {
      setBusy(false);
    }
  };

  const activePreLobbyEffectLabel =
    AMBIENT_EFFECTS.find((ef) => ef.id === preLobbyEffect)?.label ?? 'Parado';
  const activeSlidePreviewUrl =
    bgMode === 'slideshow' && slideImages.length > 0
      ? slideImages[Math.min(previewSlideIdx, slideImages.length - 1)]
      : null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.68)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="home-bg-modal-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl"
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
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/30">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 id="home-bg-modal-title" className="text-base font-bold leading-tight">
                {target === 'prelobby'
                  ? 'Editar Pré-Início — Atualização Global'
                  : target === 'scream'
                    ? 'Editar RPG de Scream — Atualização Global'
                    : target === 'yellowjackets'
                      ? 'Editar Yellowjackets — Atualização Global'
                      : 'Editar Início — Atualização Global'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {target === 'prelobby'
                  ? 'Todos verão este fundo ao abrir o app no Pré-Início.'
                  : target === 'scream'
                    ? 'Todos verão este fundo ao entrar no universo de Scream.'
                    : target === 'yellowjackets'
                      ? 'Todos verão este fundo ao entrar no universo Yellowjackets.'
                      : 'Todos os jogadores verão este fundo ao vivo na tela inicial.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer"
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
          {/* Target screen selector */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl p-1 border"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-color)',
            }}
          >
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setTarget('prelobby');
                syncFormForTarget('prelobby');
              }}
              className="flex min-h-[40px] items-center justify-center rounded-xl px-2 text-xs font-bold cursor-pointer"
              style={
                target === 'prelobby'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Pré-Início
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setTarget('home');
                syncFormForTarget('home');
              }}
              className="flex min-h-[40px] items-center justify-center rounded-xl px-2 text-xs font-bold cursor-pointer"
              style={
                target === 'home'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Escola Bíblica
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setTarget('scream');
                syncFormForTarget('scream');
              }}
              className="flex min-h-[40px] items-center justify-center rounded-xl px-2 text-xs font-bold cursor-pointer"
              style={
                target === 'scream'
                  ? { backgroundColor: '#dc2626', color: '#ffffff' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Scream
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setTarget('yellowjackets');
                syncFormForTarget('yellowjackets');
              }}
              className="flex min-h-[40px] items-center justify-center rounded-xl px-2 text-xs font-bold cursor-pointer"
              style={
                target === 'yellowjackets'
                  ? { backgroundColor: '#d97706', color: '#ffffff' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              Yellowjackets
            </button>
          </div>

          {/* Live Preview */}
          <div
            className="relative h-36 rounded-2xl overflow-hidden border"
            style={{ borderColor: 'var(--border-color)' }}
          >
            {bgMode === 'slideshow' && activeSlidePreviewUrl ? (
              <img
                src={activeSlidePreviewUrl}
                alt="Prévia do slideshow"
                className="h-full w-full object-cover"
              />
            ) : bgMode === 'preset' && activePreset ? (
              activePreset.imageUrl ? (
                <img
                  src={activePreset.imageUrl}
                  alt={activePreset.title}
                  className="h-full w-full object-cover"
                  style={
                    activePreset.imageFilter
                      ? { filter: activePreset.imageFilter }
                      : undefined
                  }
                />
              ) : activePreset.sceneBackdrop ? (
                <WallpaperSceneArt
                  backdrop={activePreset.sceneBackdrop}
                  className="h-full w-full"
                />
              ) : null
            ) : bgImage ? (
              <img
                src={bgImage}
                alt="Prévia do fundo inicial"
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="h-full w-full flex items-center justify-center text-xs"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, rgba(245,158,11,0.25), rgba(17,19,26,0.96) 72%)',
                  color: 'var(--text-secondary)',
                }}
              >
                {bgMode === 'slideshow'
                  ? 'Adicione até 10 fotos para o slideshow'
                  : 'Fundo padrão do app'}
              </div>
            )}
            <div
              className="absolute inset-0 flex items-end justify-between p-3.5"
              style={{
                backgroundColor: `rgba(8, 10, 14, ${bgOverlay / 100})`,
              }}
            >
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-amber-300 flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Prévia Global
                  {target === 'prelobby' && preLobbyEffect !== 'none'
                    ? ` · ${activePreLobbyEffectLabel}`
                    : ''}
                </p>
                <p className="text-sm font-bold text-white">
                  {bgMode === 'slideshow'
                    ? `Slideshow (${slideImages.length}/10 fotos · 15s aleatório)`
                    : activePreset
                      ? activePreset.title
                      : bgMode === 'upload'
                        ? 'Foto enviada do aparelho'
                        : bgMode === 'url'
                          ? 'Imagem por link da web'
                          : 'Padrão do sistema'}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-zinc-200 bg-black/50 rounded-lg px-2 py-1">
                Escuro: {bgOverlay}%
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Source tabs */}
          <div
            className={`grid ${
              target === 'prelobby' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
            } gap-1.5 rounded-2xl p-1 border`}
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-color)',
            }}
          >
            {target === 'prelobby' && (
              <button
                type="button"
                onClick={() => {
                  setTab('slideshow');
                  setBgMode('slideshow');
                  setPresetId('');
                }}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl py-2 px-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                style={
                  tab === 'slideshow'
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <Images className="h-3.5 w-3.5 shrink-0" />
                Slideshow (10)
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('preset')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl py-2 px-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={
                tab === 'preset'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              Galeria do App
            </button>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl py-2 px-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={
                tab === 'upload'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <ImagePlus className="h-3.5 w-3.5 shrink-0" />
              Foto Única
            </button>
            <button
              type="button"
              onClick={() => setTab('url')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl py-2 px-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={
                tab === 'url'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              Link da Web
            </button>
          </div>

          {tab === 'slideshow' && target === 'prelobby' && (
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold">
                    Fotos do Slideshow ({slideImages.length}/10)
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Alternam a cada 15 segundos em ordem aleatória com zoom lento suave.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {slideImages.length > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setSlideImages([]);
                        setPreviewSlideIdx(0);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Limpar
                    </button>
                  )}
                  <label
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                      slideImages.length >= 10 ? 'opacity-50 pointer-events-none' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    <ImagePlus className="h-4 w-4 shrink-0" />
                    {uploadProgressLabel ?? 'Selecionar fotos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => void handleUploadSlideshowFiles(e)}
                      disabled={busy || slideImages.length >= 10}
                    />
                  </label>
                </div>
              </div>

              {slideImages.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed py-6 px-4 text-center text-xs"
                  style={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Selecione até 10 fotos do seu aparelho de uma vez para criar o slideshow animado.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 max-h-56 overflow-y-auto pr-0.5">
                  {slideImages.map((src, idx) => {
                    const isPreview = idx === previewSlideIdx;
                    return (
                      <div
                        key={`${idx}-${src.slice(0, 32)}`}
                        className="group relative h-24 rounded-xl overflow-hidden border"
                        style={{
                          borderColor: isPreview ? 'var(--accent)' : 'var(--border-color)',
                          boxShadow: isPreview ? '0 0 0 2px var(--accent-soft)' : undefined,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewSlideIdx(idx)}
                          className="h-full w-full block cursor-pointer"
                          aria-label={`Visualizar foto ${idx + 1}`}
                        >
                          <img
                            src={src}
                            alt={`Slide ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-mono tabular-nums font-bold text-white">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRemoveSlide(idx)}
                          aria-label={`Remover foto ${idx + 1}`}
                          className="absolute top-1 right-1 flex h-8 w-8 items-center justify-center rounded-lg bg-black/75 text-red-200 border border-red-400/40 cursor-pointer hover:bg-red-900/80"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'preset' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="flex items-center gap-2 rounded-xl border px-3 py-1.5 flex-1 min-w-[160px]"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <Search
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar cenário..."
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {BACKGROUND_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className="rounded-xl border px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      style={
                        category === cat.id
                          ? {
                              backgroundColor: 'var(--accent)',
                              borderColor: 'var(--accent)',
                              color: 'var(--accent-fg)',
                            }
                          : {
                              backgroundColor: 'var(--bg-elevated)',
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {filteredPresets.map((preset) => {
                  const selected = bgMode === 'preset' && presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="group relative h-24 rounded-2xl overflow-hidden border text-left cursor-pointer transition-transform active:scale-[0.98]"
                      style={{
                        borderColor: selected
                          ? 'var(--accent)'
                          : 'var(--border-color)',
                        boxShadow: selected ? '0 0 0 2px var(--accent-soft)' : undefined,
                      }}
                    >
                      {preset.imageUrl ? (
                        <img
                          src={preset.imageUrl}
                          alt={preset.title}
                          className="h-full w-full object-cover"
                          style={
                            preset.imageFilter ? { filter: preset.imageFilter } : undefined
                          }
                        />
                      ) : preset.sceneBackdrop ? (
                        <WallpaperSceneArt
                          backdrop={preset.sceneBackdrop}
                          className="h-full w-full"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-2 flex flex-col justify-end">
                        <p className="text-[11px] font-bold text-white leading-tight truncate">
                          {preset.title}
                        </p>
                      </div>
                      {selected && (
                        <span
                          className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-fg)',
                          }}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'upload' && (
            <div
              className="rounded-2xl border p-4 text-center space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-color)',
              }}
            >
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Escolha uma imagem da galeria do seu celular ou PC. Ela será otimizada automaticamente para que todos vejam na tela inicial.
              </p>
              <label
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                <ImagePlus className="h-4 w-4" />
                {busy ? 'Otimizando foto...' : 'Escolher da Galeria'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUploadFile(e)}
                  disabled={busy}
                />
              </label>
            </div>
          )}

          {tab === 'url' && (
            <div
              className="rounded-2xl border p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-color)',
              }}
            >
              <label className="block text-xs font-semibold">
                Endereço HTTPS da imagem
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="https://exemplo.com/imagem.jpg"
                  className="flex-1 rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  Aplicar
                </button>
              </div>
            </div>
          )}

          {/* Global ambient weather/particle effect (Pre-Lobby only) */}
          {target === 'prelobby' && (
            <div
              className="rounded-2xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <CloudRain className="h-3.5 w-3.5 text-amber-300" />
                  <span>Efeito atmosférico global (para todos no Pré-Início)</span>
                </div>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {activePreLobbyEffectLabel}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {AMBIENT_EFFECTS.map((ef) => {
                  const selected = preLobbyEffect === ef.id;
                  return (
                    <button
                      key={ef.id}
                      type="button"
                      disabled={busy}
                      onClick={() => setPreLobbyEffect(ef.id)}
                      className="min-h-[40px] rounded-xl border px-2 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--accent)',
                              borderColor: 'var(--accent)',
                              color: 'var(--accent-fg)',
                            }
                          : {
                              backgroundColor: 'var(--bg-card)',
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {ef.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Overlay opacity */}
          <div
            className="rounded-2xl border p-3.5 space-y-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Escurecimento de contraste do texto</span>
              <span className="font-mono tabular-nums">{bgOverlay}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={90}
              value={bgOverlay}
              onChange={(e) => setBgOverlay(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar padrão
            </button>

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Save className="h-4 w-4" />
              {busy ? 'Publicando...' : 'Publicar para todos'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
