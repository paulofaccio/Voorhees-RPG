import type { CSSProperties } from 'react';

export type ScreenVisualEffectId =
  | ''
  | 'fog'
  | 'snow'
  | 'embers'
  | 'blood'
  | 'heartbeat'
  | 'darkness'
  | 'glitch'
  | 'golden';

export const SCREEN_EFFECT_OPTIONS: {
  id: Exclude<ScreenVisualEffectId, ''>;
  label: string;
  subtitle: string;
}[] = [
  { id: 'fog', label: 'Neblina densa', subtitle: 'Névoa espessa cobrindo a tela.' },
  { id: 'snow', label: 'Nevasca', subtitle: 'Flocos de neve caindo sobre tudo.' },
  { id: 'embers', label: 'Brasas / Fogo', subtitle: 'Faíscas quentes subindo na tela.' },
  { id: 'blood', label: 'Alerta de sangue', subtitle: 'Bordas vermelhas pulsantes.' },
  { id: 'heartbeat', label: 'Coração batendo', subtitle: 'Pulso de tensão e medo.' },
  { id: 'darkness', label: 'Apagão / Breu', subtitle: 'Vinheta escura de suspense.' },
  { id: 'glitch', label: 'Glitch / VHS', subtitle: 'Interferência analógica de terror.' },
  { id: 'golden', label: 'Aura dourada', subtitle: 'Brilho celestial ou milagre.' },
];

interface AmbientRainOverlayProps {
  rainActive: boolean;
  lightningFlashKey: number;
  warmFlashKey?: number;
  jumpscareFlashKey?: number;
  screenEffect?: ScreenVisualEffectId;
}

function seeded(index: number, offset: number): number {
  const x = Math.sin(index * 17.31 + offset * 63.77) * 43758.5453;
  return x - Math.floor(x);
}

const SYNC_DROPS = Array.from({ length: 58 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 1) * 112 - 6).toFixed(2)}%`,
  height: `${(42 + seeded(i, 2) * 60).toFixed(0)}px`,
  dur: `${(0.75 + seeded(i, 3) * 0.55).toFixed(2)}s`,
  delay: `-${(seeded(i, 4) * 2.1).toFixed(2)}s`,
}));

const OVERLAY_SNOW = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 11) * 100).toFixed(2)}%`,
  size: `${(3 + seeded(i, 12) * 5).toFixed(1)}px`,
  dur: `${(5.5 + seeded(i, 13) * 5.5).toFixed(2)}s`,
  delay: `-${(seeded(i, 14) * 7).toFixed(2)}s`,
  drift: `${(seeded(i, 15) * 44 - 22).toFixed(0)}px`,
}));

const OVERLAY_EMBERS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 21) * 100).toFixed(2)}%`,
  size: `${(3 + seeded(i, 22) * 4.5).toFixed(1)}px`,
  dur: `${(3.6 + seeded(i, 23) * 3.8).toFixed(2)}s`,
  delay: `-${(seeded(i, 24) * 6).toFixed(2)}s`,
  drift: `${(seeded(i, 25) * 50 - 25).toFixed(0)}px`,
}));

export function AmbientRainOverlay({
  rainActive,
  lightningFlashKey,
  warmFlashKey = 0,
  jumpscareFlashKey = 0,
  screenEffect = '',
}: AmbientRainOverlayProps) {
  if (
    !rainActive &&
    !screenEffect &&
    lightningFlashKey === 0 &&
    warmFlashKey === 0 &&
    jumpscareFlashKey === 0
  ) {
    return null;
  }

  return (
    <>
      {rainActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(14, 23, 42, 0.14) 0%, rgba(14, 23, 42, 0.04) 55%, rgba(56, 189, 248, 0.08) 100%)',
            }}
          />
          {SYNC_DROPS.map((d) => (
            <span
              key={d.id}
              className="bg-raindrop"
              style={
                {
                  left: d.left,
                  height: d.height,
                  '--dur': d.dur,
                  '--delay': d.delay,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {screenEffect === 'fog' && (
        <div
          aria-hidden="true"
          className="screen-fx-fog pointer-events-none fixed inset-0 z-20 overflow-hidden"
        >
          <div className="bg-fog-layer-a" />
          <div className="bg-fog-layer-b" />
        </div>
      )}

      {screenEffect === 'snow' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
        >
          {OVERLAY_SNOW.map((s) => (
            <span
              key={s.id}
              className="bg-snowflake"
              style={
                {
                  left: s.left,
                  width: s.size,
                  height: s.size,
                  '--dur': s.dur,
                  '--delay': s.delay,
                  '--drift': s.drift,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {screenEffect === 'embers' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
        >
          {OVERLAY_EMBERS.map((e) => (
            <span
              key={e.id}
              className="bg-ember"
              style={
                {
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  '--dur': e.dur,
                  '--delay': e.delay,
                  '--drift': e.drift,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {screenEffect === 'blood' && (
        <div
          aria-hidden="true"
          className="screen-fx-blood pointer-events-none fixed inset-0 z-20"
        />
      )}

      {screenEffect === 'heartbeat' && (
        <div
          aria-hidden="true"
          className="screen-fx-heartbeat pointer-events-none fixed inset-0 z-20"
        />
      )}

      {screenEffect === 'darkness' && (
        <div
          aria-hidden="true"
          className="screen-fx-darkness pointer-events-none fixed inset-0 z-20"
        />
      )}

      {screenEffect === 'glitch' && (
        <div
          aria-hidden="true"
          className="screen-fx-glitch pointer-events-none fixed inset-0 z-20"
        />
      )}

      {screenEffect === 'golden' && (
        <div
          aria-hidden="true"
          className="screen-fx-golden pointer-events-none fixed inset-0 z-20"
        />
      )}

      {lightningFlashKey > 0 && (
        <div
          key={`flash-${lightningFlashKey}`}
          aria-hidden="true"
          className="animate-lightning-flash pointer-events-none fixed inset-0 z-40"
        />
      )}

      {warmFlashKey > 0 && (
        <div
          key={`warm-${warmFlashKey}`}
          aria-hidden="true"
          className="animate-warm-flash pointer-events-none fixed inset-0 z-40"
        />
      )}

      {jumpscareFlashKey > 0 && (
        <div
          key={`jump-${jumpscareFlashKey}`}
          aria-hidden="true"
          className="animate-jumpscare-flash pointer-events-none fixed inset-0 z-50"
        />
      )}
    </>
  );
}
