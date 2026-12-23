import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  AmbientEffectId,
  AnimationIntensity,
  SceneBackdrop,
} from '../utils/backgrounds';
import { WallpaperSceneArt } from './WallpaperSceneArt';

interface AnimatedBackgroundProps {
  imageUrl: string | null;
  slideshowUrls?: string[];
  slideDurationSec?: number;
  imageFilter?: string;
  sceneBackdrop?: SceneBackdrop | null;
  overlay: number;
  effect: AmbientEffectId;
  bgBlur?: number;
  bgBrightness?: number;
  intensity?: AnimationIntensity;
}

interface SlideSlotState {
  url: string;
  cycleKey: number;
  variant: 0 | 1;
}

function buildShuffledIndices(count: number, excludeIndex?: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i).filter(
    (i) => i !== excludeIndex,
  );
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function seeded(index: number, offset: number): number {
  const x = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const EMBERS = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  left: `${(10 + seeded(i, 1) * 80).toFixed(2)}%`,
  size: `${(2.5 + seeded(i, 2) * 5.5).toFixed(1)}px`,
  dur: `${(3.6 + seeded(i, 3) * 4.8).toFixed(2)}s`,
  delay: `-${(seeded(i, 4) * 9).toFixed(2)}s`,
  driftX: `${((seeded(i, 5) - 0.5) * 110).toFixed(0)}px`,
}));

const SMOKE_WISPS = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  left: `${(28 + seeded(i, 81) * 44).toFixed(1)}%`,
  size: `${(90 + seeded(i, 82) * 120).toFixed(0)}px`,
  dur: `${(7.5 + seeded(i, 83) * 5).toFixed(2)}s`,
  delay: `-${(seeded(i, 84) * 10).toFixed(2)}s`,
  driftX: `${((seeded(i, 85) - 0.5) * 90).toFixed(0)}px`,
}));

const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  left: `${(4 + seeded(i, 11) * 92).toFixed(2)}%`,
  top: `${(10 + seeded(i, 12) * 82).toFixed(2)}%`,
  size: `${(4 + seeded(i, 13) * 5.5).toFixed(1)}px`,
  dur: `${(5.5 + seeded(i, 14) * 5.5).toFixed(2)}s`,
  delay: `-${(seeded(i, 15) * 12).toFixed(2)}s`,
  driftX: `${((seeded(i, 16) - 0.5) * 80).toFixed(0)}px`,
  driftY: `${(-20 - seeded(i, 17) * 50).toFixed(0)}px`,
}));

const RAINDROPS = Array.from({ length: 62 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 21) * 114 - 4).toFixed(2)}%`,
  height: `${(36 + seeded(i, 22) * 66).toFixed(0)}px`,
  dur: `${(0.75 + seeded(i, 23) * 0.7).toFixed(2)}s`,
  delay: `-${(seeded(i, 24) * 2.4).toFixed(2)}s`,
}));

const SNOWFLAKES = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 51) * 104 - 2).toFixed(2)}%`,
  size: `${(2.5 + seeded(i, 52) * 5.5).toFixed(1)}px`,
  dur: `${(6.5 + seeded(i, 53) * 7.5).toFixed(2)}s`,
  delay: `-${(seeded(i, 54) * 12).toFixed(2)}s`,
  driftX: `${((seeded(i, 55) - 0.5) * 90).toFixed(0)}px`,
}));

const MAGIC_MOTES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(5 + seeded(i, 61) * 90).toFixed(2)}%`,
  top: `${(10 + seeded(i, 62) * 82).toFixed(2)}%`,
  size: `${(4 + seeded(i, 63) * 8).toFixed(1)}px`,
  dur: `${(5 + seeded(i, 64) * 5.5).toFixed(2)}s`,
  delay: `-${(seeded(i, 65) * 10).toFixed(2)}s`,
  driftX: `${((seeded(i, 66) - 0.5) * 70).toFixed(0)}px`,
  hue: i % 2 === 0 ? '#a78bfa' : '#38bdf8',
}));

const STARS = Array.from({ length: 46 }, (_, i) => ({
  id: i,
  left: `${(2 + seeded(i, 31) * 96).toFixed(2)}%`,
  top: `${(2 + seeded(i, 32) * 88).toFixed(2)}%`,
  size: `${(2 + seeded(i, 33) * 3.8).toFixed(1)}px`,
  dur: `${(2.4 + seeded(i, 34) * 3.8).toFixed(2)}s`,
  delay: `-${(seeded(i, 35) * 6).toFixed(2)}s`,
}));

const ASH = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(2 + seeded(i, 41) * 96).toFixed(2)}%`,
  size: `${(2.5 + seeded(i, 42) * 4).toFixed(1)}px`,
  dur: `${(7.5 + seeded(i, 43) * 7.5).toFixed(2)}s`,
  delay: `-${(seeded(i, 44) * 14).toFixed(2)}s`,
  driftX: `${((seeded(i, 45) - 0.5) * 120).toFixed(0)}px`,
}));

export function AnimatedBackground({
  imageUrl,
  slideshowUrls,
  slideDurationSec = 15,
  imageFilter,
  sceneBackdrop,
  overlay,
  effect,
  bgBlur = 0,
  bgBrightness = 100,
  intensity = 'vivid',
}: AnimatedBackgroundProps) {
  const cleanSlides = useMemo(() => {
    if (!slideshowUrls || slideshowUrls.length === 0) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of slideshowUrls) {
      if (typeof raw === 'string' && raw.length > 0 && !seen.has(raw)) {
        seen.add(raw);
        out.push(raw);
        if (out.length >= 10) break;
      }
    }
    return out;
  }, [slideshowUrls]);

  const isSlideshowActive = cleanSlides.length > 0;
  const clampedDurationSec = Math.max(5, Math.min(60, Math.round(slideDurationSec || 15)));

  const [slots, setSlots] = useState<[SlideSlotState | null, SlideSlotState | null]>(() =>
    cleanSlides.length > 0
      ? [{ url: cleanSlides[0], cycleKey: 1, variant: 0 }, null]
      : [null, null],
  );
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const activeSlotRef = useRef<0 | 1>(0);
  const cycleCounterRef = useRef(1);
  const currentIdxRef = useRef(0);
  const queueRef = useRef<number[]>([]);
  const prevSingleImageRef = useRef<string | null>(imageUrl);

  activeSlotRef.current = activeSlot;

  useEffect(() => {
    if (cleanSlides.length === 0) {
      prevSingleImageRef.current = imageUrl;
      return;
    }

    const activeUrl = slots[activeSlotRef.current]?.url ?? '';
    const existingIdx = activeUrl ? cleanSlides.indexOf(activeUrl) : -1;
    if (existingIdx !== -1) {
      currentIdxRef.current = existingIdx;
      queueRef.current = buildShuffledIndices(cleanSlides.length, existingIdx);
      const nextIdx = queueRef.current[0];
      if (nextIdx !== undefined && cleanSlides[nextIdx]) {
        const preload = new window.Image();
        preload.src = cleanSlides[nextIdx];
      }
      return;
    }

    const handoffIdx = prevSingleImageRef.current
      ? cleanSlides.indexOf(prevSingleImageRef.current)
      : -1;
    const startIdx =
      handoffIdx !== -1
        ? handoffIdx
        : Math.floor(Math.random() * cleanSlides.length);

    currentIdxRef.current = startIdx;
    queueRef.current = buildShuffledIndices(cleanSlides.length, startIdx);
    const nextIdx = queueRef.current[0];
    if (nextIdx !== undefined && cleanSlides[nextIdx]) {
      const preload = new window.Image();
      preload.src = cleanSlides[nextIdx];
    }

    cycleCounterRef.current += 1;
    const nextKey = cycleCounterRef.current;
    const nextSlot: 0 | 1 = activeSlotRef.current === 0 ? 1 : 0;
    const nextVariant: 0 | 1 = nextKey % 2 === 0 ? 0 : 1;
    setActiveSlot(nextSlot);
    setSlots((prev) => {
      const updated: [SlideSlotState | null, SlideSlotState | null] = [...prev];
      updated[nextSlot] = {
        url: cleanSlides[startIdx],
        cycleKey: nextKey,
        variant: nextVariant,
      };
      return updated;
    });
  }, [cleanSlides]);

  useEffect(() => {
    if (cleanSlides.length === 0) {
      prevSingleImageRef.current = imageUrl;
    }
  }, [cleanSlides.length, imageUrl]);

  useEffect(() => {
    if (cleanSlides.length <= 1) return;

    const timerId = window.setInterval(() => {
      if (queueRef.current.length === 0) {
        queueRef.current = buildShuffledIndices(
          cleanSlides.length,
          currentIdxRef.current,
        );
      }
      const nextIdx = queueRef.current.shift() ?? 0;
      currentIdxRef.current = nextIdx;

      if (queueRef.current.length === 0) {
        queueRef.current = buildShuffledIndices(cleanSlides.length, nextIdx);
      }
      const upcomingIdx = queueRef.current[0];
      if (upcomingIdx !== undefined && cleanSlides[upcomingIdx]) {
        const preload = new window.Image();
        preload.src = cleanSlides[upcomingIdx];
      }

      cycleCounterRef.current += 1;
      const nextKey = cycleCounterRef.current;
      const nextSlot: 0 | 1 = activeSlotRef.current === 0 ? 1 : 0;
      const nextVariant: 0 | 1 = nextKey % 2 === 0 ? 0 : 1;
      setActiveSlot(nextSlot);
      setSlots((prev) => {
        const updated: [SlideSlotState | null, SlideSlotState | null] = [...prev];
        updated[nextSlot] = {
          url: cleanSlides[nextIdx],
          cycleKey: nextKey,
          variant: nextVariant,
        };
        return updated;
      });
    }, clampedDurationSec * 1000);

    return () => window.clearInterval(timerId);
  }, [cleanSlides, clampedDurationSec]);

  const hasVisualBg = Boolean(isSlideshowActive || imageUrl || sceneBackdrop);
  if (!hasVisualBg && effect === 'none') {
    return null;
  }

  const clampedOpacity = Math.min(0.88, Math.max(0.1, overlay / 100));
  const hasMotion = effect !== 'none';
  const fxOpacity = intensity === 'soft' ? 0.55 : intensity === 'normal' ? 0.8 : 1;

  const filterParts = [
    `blur(${Math.max(0, bgBlur)}px)`,
    `brightness(${Math.max(55, bgBrightness)}%)`,
    imageFilter,
  ].filter(Boolean);

  const imgStyle: CSSProperties = {
    filter: filterParts.join(' '),
    transform: bgBlur > 0 ? 'scale(1.06)' : undefined,
  };

  const slideLayerStyle: CSSProperties = {
    filter: filterParts.join(' '),
    transform: bgBlur > 0 ? 'scale(1.06)' : undefined,
  };

  const zoomDurCss = {
    '--slide-zoom-dur': `${clampedDurationSec + 2}s`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0c12]"
    >
      {isSlideshowActive ? (
        <div
          className="absolute inset-0 transition-[filter] duration-200"
          style={slideLayerStyle}
        >
          {slots.map((slot, slotIdx) => {
            if (!slot) return null;
            const isActive = slotIdx === activeSlot;
            const kenBurnsClass =
              slot.variant === 0 ? 'bg-ken-burns-a' : 'bg-ken-burns-b';
            return (
              <img
                key={`${slotIdx}-${slot.cycleKey}`}
                src={slot.url}
                alt=""
                referrerPolicy="no-referrer"
                style={{
                  ...zoomDurCss,
                  zIndex: isActive ? 2 : 1,
                }}
                className={`absolute inset-0 h-full w-full object-cover object-center ${
                  cleanSlides.length > 1 ? kenBurnsClass : 'animate-bg-breathe'
                }`}
              />
            );
          })}
        </div>
      ) : imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          style={imgStyle}
          className={`h-full w-full object-cover object-center transition-[filter] duration-200 ${
            hasMotion ? 'animate-bg-breathe' : ''
          }`}
        />
      ) : sceneBackdrop ? (
        <WallpaperSceneArt
          backdrop={sceneBackdrop}
          style={imgStyle}
          className={`transition-[filter] duration-200 ${
            hasMotion ? 'animate-bg-breathe' : ''
          }`}
        />
      ) : null}

      {/* Subtle readability scrim (keeps wallpaper clearly visible behind glass UI) */}
      {hasVisualBg && (
        <div
          className="absolute inset-0 z-[3] transition-opacity duration-200"
          style={{
            backgroundColor: 'var(--theme-bg)',
            opacity: clampedOpacity,
          }}
        />
      )}

      {/* Living GIF-like Ambient Animation Layers */}
      <div className="absolute inset-0 z-[4] overflow-hidden" style={{ opacity: fxOpacity }}>
        {effect === 'embers' && (
          <>
            {/* Pulsing warm hearth glow */}
            <div className="bg-firelight-glow absolute inset-0" />

            {/* Living campfire dancing flames along bottom center */}
            <div className="pointer-events-none absolute inset-x-0 bottom-[-26px] flex items-end justify-center gap-0 opacity-90">
              <span className="bg-flame-tongue bg-flame-a h-40 w-24 sm:h-52 sm:w-32 -mr-6" />
              <span className="bg-flame-tongue bg-flame-b h-52 w-28 sm:h-64 sm:w-40" />
              <span className="bg-flame-tongue bg-flame-c h-44 w-24 sm:h-56 sm:w-32 -ml-6" />
              <span className="bg-flame-core absolute bottom-0 h-28 w-44 sm:h-36 sm:w-64" />
            </div>

            {/* Soft rising smoke wisps */}
            {SMOKE_WISPS.map((s) => (
              <span
                key={`smoke-${s.id}`}
                className="bg-smoke-wisp"
                style={
                  {
                    left: s.left,
                    width: s.size,
                    height: s.size,
                    '--dur': s.dur,
                    '--delay': s.delay,
                    '--drift-x': s.driftX,
                  } as CSSProperties
                }
              />
            ))}

            {/* Rising glowing ember sparks */}
            {EMBERS.map((p) => (
              <span
                key={p.id}
                className="bg-ember"
                style={
                  {
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.driftX,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'fireflies' && (
          <>
            <div className="bg-moon-mist absolute inset-0" />
            {FIREFLIES.map((p) => (
              <span
                key={p.id}
                className="bg-firefly"
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.driftX,
                    '--drift-y': p.driftY,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'fog' && (
          <>
            <div className="bg-fog-layer-a absolute -inset-x-[15%] inset-y-0" />
            <div className="bg-fog-layer-b absolute -inset-x-[15%] inset-y-0" />
          </>
        )}

        {(effect === 'rain' || effect === 'storm') && (
          <>
            {effect === 'storm' && (
              <div className="bg-storm-flash absolute inset-0" />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  effect === 'storm'
                    ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.28), rgba(56, 189, 248, 0.08))'
                    : 'linear-gradient(180deg, rgba(15, 23, 42, 0.14), rgba(56, 189, 248, 0.05))',
              }}
            />
            {RAINDROPS.slice(0, effect === 'storm' ? 62 : 46).map((p) => (
              <span
                key={p.id}
                className="bg-raindrop"
                style={
                  {
                    left: p.left,
                    height: p.height,
                    '--dur': p.dur,
                    '--delay': p.delay,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'snow' && (
          <>
            {SNOWFLAKES.map((p) => (
              <span
                key={p.id}
                className="bg-snowflake"
                style={
                  {
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.driftX,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'magic' && (
          <>
            <div className="bg-aurora-magic absolute inset-0" />
            {MAGIC_MOTES.map((p) => (
              <span
                key={p.id}
                className="bg-magic-mote"
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    background: `radial-gradient(circle, #ffffff 0%, ${p.hue} 55%, transparent 100%)`,
                    boxShadow: `0 0 14px ${p.hue}`,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.driftX,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'stars' && (
          <>
            <span className="bg-shooting-star" />
            {STARS.map((p) => (
              <span
                key={p.id}
                className="bg-star"
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    '--dur': p.dur,
                    '--delay': p.delay,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}

        {effect === 'ash' && (
          <>
            <div className="bg-fog-layer-a absolute -inset-x-[15%] inset-y-0 opacity-60" />
            {ASH.map((p) => (
              <span
                key={p.id}
                className="bg-ash"
                style={
                  {
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    '--dur': p.dur,
                    '--delay': p.delay,
                    '--drift-x': p.driftX,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
