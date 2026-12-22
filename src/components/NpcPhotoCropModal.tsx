import { PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Crop, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { safeHomeBgImageUrl, safeProfilePhotoUrl } from '../services/partyService';

interface NpcPhotoCropModalProps {
  open: boolean;
  npcName: string;
  title?: string;
  imageDataUrl: string;
  accentColor: string;
  aspectRatio?: number;
  maxBytes?: number;
  saving?: boolean;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => Promise<void> | void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function NpcPhotoCropModal({
  open,
  npcName,
  title,
  imageDataUrl,
  accentColor,
  aspectRatio = 1,
  maxBytes = 215000,
  saving = false,
  onCancel,
  onConfirm,
}: NpcPhotoCropModalProps) {
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [submitting, setSubmitting] = useState(false);

  const safeAspect = Number.isFinite(aspectRatio) && aspectRatio > 0.25 && aspectRatio < 4 ? aspectRatio : 1;
  const stageSize = useMemo(() => {
    const maxW = safeAspect > 1.15 ? 320 : 256;
    const maxH = 260;
    let w = maxW;
    let h = Math.round(w / safeAspect);
    if (h > maxH) {
      h = maxH;
      w = Math.round(h * safeAspect);
    }
    return { w, h };
  }, [safeAspect]);

  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    if (!open || !imageDataUrl) {
      setNaturalSize(null);
      setLoadError(null);
      loadedImgRef.current = null;
      return;
    }

    let cancelled = false;
    setLoadError(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      loadedImgRef.current = img;
      setNaturalSize({
        w: Math.max(1, img.naturalWidth || img.width || 1),
        h: Math.max(1, img.naturalHeight || img.height || 1),
      });
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoadError('Não foi possível carregar essa imagem para recorte.');
    };
    img.src = imageDataUrl;

    return () => {
      cancelled = true;
    };
  }, [open, imageDataUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !submitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, submitting, onCancel]);

  const geometry = useMemo(() => {
    if (!naturalSize) {
      return {
        baseScale: 1,
        displayedW: stageSize.w,
        displayedH: stageSize.h,
        maxOffsetX: 0,
        maxOffsetY: 0,
      };
    }
    const baseScale = Math.max(
      stageSize.w / naturalSize.w,
      stageSize.h / naturalSize.h,
    );
    const displayedW = naturalSize.w * baseScale * zoom;
    const displayedH = naturalSize.h * baseScale * zoom;
    const maxOffsetX = Math.max(0, (displayedW - stageSize.w) / 2);
    const maxOffsetY = Math.max(0, (displayedH - stageSize.h) / 2);
    return {
      baseScale,
      displayedW,
      displayedH,
      maxOffsetX,
      maxOffsetY,
    };
  }, [naturalSize, zoom, stageSize.w, stageSize.h]);

  const clampedOffset = useMemo(
    () => ({
      x: clamp(offset.x, -geometry.maxOffsetX, geometry.maxOffsetX),
      y: clamp(offset.y, -geometry.maxOffsetY, geometry.maxOffsetY),
    }),
    [offset, geometry.maxOffsetX, geometry.maxOffsetY],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!open || !el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.14 : -0.14;
      setZoom((prevZoom) => {
        const nextZoom = clamp(prevZoom + delta, MIN_ZOOM, MAX_ZOOM);
        if (naturalSize) {
          const nextW = naturalSize.w * geometry.baseScale * nextZoom;
          const nextH = naturalSize.h * geometry.baseScale * nextZoom;
          const nextMaxX = Math.max(0, (nextW - stageSize.w) / 2);
          const nextMaxY = Math.max(0, (nextH - stageSize.h) / 2);
          setOffset((prev) => ({
            x: clamp(prev.x, -nextMaxX, nextMaxX),
            y: clamp(prev.y, -nextMaxY, nextMaxY),
          }));
        }
        return nextZoom;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [open, naturalSize, geometry.baseScale, stageSize.w, stageSize.h]);

  if (!open) return null;

  const imgLeft = stageSize.w / 2 + clampedOffset.x - geometry.displayedW / 2;
  const imgTop = stageSize.h / 2 + clampedOffset.y - geometry.displayedH / 2;

  const handleZoomChange = (nextZoomRaw: number) => {
    const nextZoom = clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM);
    setZoom(nextZoom);
    if (naturalSize) {
      const nextW = naturalSize.w * geometry.baseScale * nextZoom;
      const nextH = naturalSize.h * geometry.baseScale * nextZoom;
      const nextMaxX = Math.max(0, (nextW - stageSize.w) / 2);
      const nextMaxY = Math.max(0, (nextH - stageSize.h) / 2);
      setOffset((prev) => ({
        x: clamp(prev.x, -nextMaxX, nextMaxX),
        y: clamp(prev.y, -nextMaxY, nextMaxY),
      }));
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!naturalSize || saving || submitting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: clampedOffset.x,
      originY: clampedOffset.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setOffset({
      x: clamp(drag.originX + dx, -geometry.maxOffsetX, geometry.maxOffsetX),
      y: clamp(drag.originY + dy, -geometry.maxOffsetY, geometry.maxOffsetY),
    });
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleConfirmCrop = async () => {
    const img = loadedImgRef.current;
    if (!img || !naturalSize || saving || submitting) return;
    setSubmitting(true);
    try {
      const effectiveMaxBytes = clamp(Math.round(maxBytes), 80000, 360000);
      const attempts: Array<[number, number]> =
        effectiveMaxBytes > 230000
          ? [
              [960, 0.82],
              [780, 0.76],
              [640, 0.68],
              [480, 0.6],
            ]
          : safeAspect > 1.15
            ? [
                [640, 0.82],
                [512, 0.74],
                [420, 0.66],
                [320, 0.58],
              ]
            : [
                [320, 0.82],
                [256, 0.74],
                [192, 0.65],
                [144, 0.56],
              ];

      let exportedDataUrl = '';
      for (const [outW, quality] of attempts) {
        const outH = Math.max(64, Math.round(outW / safeAspect));
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Não foi possível preparar o recorte da imagem.');
        }
        const ratio = outW / stageSize.w;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(
          img,
          imgLeft * ratio,
          imgTop * ratio,
          geometry.displayedW * ratio,
          geometry.displayedH * ratio,
        );
        const candidate = canvas.toDataURL('image/jpeg', quality);
        const passesValidator =
          effectiveMaxBytes > 215000
            ? Boolean(safeHomeBgImageUrl(candidate))
            : Boolean(safeProfilePhotoUrl(candidate));
        if (candidate.length <= effectiveMaxBytes && passesValidator) {
          exportedDataUrl = candidate;
          break;
        }
      }

      if (!exportedDataUrl) {
        throw new Error('A imagem recortada ficou muito grande. Tente outra foto.');
      }

      await onConfirm(exportedDataUrl);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o recorte da foto.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const busy = saving || submitting;
  const headingText = title || `Recortar foto · ${npcName}`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/85 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={headingText}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border p-4 sm:p-5 space-y-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface-elevated)',
          borderColor: accentColor,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: `${accentColor}22`,
                borderColor: `${accentColor}66`,
                color: accentColor,
              }}
            >
              <Crop className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="theme-heading text-base font-extrabold truncate">
                {headingText}
              </h3>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                Arraste e ajuste o zoom para enquadrar
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Cancelar recorte"
            className="touch-btn theme-btn-ghost flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Crop Stage */}
        <div className="flex flex-col items-center gap-3">
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative overflow-hidden rounded-2xl border-2 bg-zinc-950 touch-none select-none cursor-grab active:cursor-grabbing shadow-inner"
            style={{
              width: stageSize.w,
              height: stageSize.h,
              borderColor: accentColor,
            }}
          >
            {naturalSize ? (
              <img
                src={imageDataUrl}
                alt={`Prévia de recorte de ${npcName}`}
                draggable={false}
                className="pointer-events-none select-none"
                style={{
                  position: 'absolute',
                  left: imgLeft,
                  top: imgTop,
                  width: geometry.displayedW,
                  height: geometry.displayedH,
                  maxWidth: 'none',
                  maxHeight: 'none',
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
                Carregando imagem...
              </div>
            )}

            {/* Rule-of-thirds overlay guides */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-r border-white/15" />
              <div className="border-r border-white/15" />
              <div />
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="flex w-full max-w-[300px] items-center gap-2">
            <button
              type="button"
              disabled={busy || zoom <= MIN_ZOOM}
              onClick={() => handleZoomChange(zoom - 0.2)}
              aria-label="Diminuir zoom"
              className="touch-btn theme-btn-ghost flex h-11 w-11 shrink-0 items-center justify-center border"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>

            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.02}
              value={zoom}
              disabled={busy || !naturalSize}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              aria-label="Ajustar zoom do recorte"
              className="h-2 flex-1 cursor-pointer accent-amber-400"
            />

            <button
              type="button"
              disabled={busy || zoom >= MAX_ZOOM}
              onClick={() => handleZoomChange(zoom + 0.2)}
              aria-label="Aumentar zoom"
              className="touch-btn theme-btn-ghost flex h-11 w-11 shrink-0 items-center justify-center border"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {loadError && (
          <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {loadError}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={busy || !naturalSize}
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="touch-btn theme-btn-ghost flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Centralizar</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="touch-btn theme-btn-ghost min-h-[44px] px-4 text-xs font-bold whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy || !naturalSize}
              onClick={() => void handleConfirmCrop()}
              className="touch-btn flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold whitespace-nowrap transition-opacity disabled:opacity-50"
              style={{
                backgroundColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-contrast)',
              }}
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{busy ? 'Salvando...' : 'Salvar recorte'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
