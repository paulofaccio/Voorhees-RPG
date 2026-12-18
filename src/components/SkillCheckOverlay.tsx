import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Crosshair, Disc, Timer, XCircle, Zap } from 'lucide-react';
import {
  SKILL_CHECK_SPEED_META,
  SkillCheckFormat,
  SkillCheckSpeed,
} from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

export interface ActiveSkillCheckInstance {
  key: number;
  seq: number;
  mode: SkillCheckFormat;
  speed?: SkillCheckSpeed;
  prompt: string;
  isLocalTest?: boolean;
}

export interface SkillCheckResolution {
  seq: number;
  mode: SkillCheckFormat;
  speed?: SkillCheckSpeed;
  passed: boolean;
  reactionMs: number;
  isLocalTest?: boolean;
}

interface SkillCheckOverlayProps {
  activeCheck: ActiveSkillCheckInstance | null;
  durationMs?: number;
  onResolve: (result: SkillCheckResolution) => void;
  onCompleteDisplay: () => void;
}

const RESULT_DISPLAY_MS = 1300;
const SHRINK_TARGET_RADIUS = 44;

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const startRad = ((startAngleDeg - 90) * Math.PI) / 180;
  const endRad = ((endAngleDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArcFlag = endAngleDeg - startAngleDeg <= 180 ? '0' : '1';
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
}

export function SkillCheckOverlay({
  activeCheck,
  durationMs: durationMsProp,
  onResolve,
  onCompleteDisplay,
}: SkillCheckOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [outcome, setOutcome] = useState<'pending' | 'passed' | 'failed'>('pending');
  const [reactionMs, setReactionMs] = useState(0);
  const [zoneStartDeg, setZoneStartDeg] = useState(195);
  const [tapPos, setTapPos] = useState({ x: 50, y: 50 });

  const resolvedRef = useRef(false);
  const startTimeRef = useRef(0);
  const progressRef = useRef(0);
  const onResolveRef = useRef(onResolve);
  const onCompleteDisplayRef = useRef(onCompleteDisplay);

  const speed: SkillCheckSpeed = activeCheck?.speed ?? 'normal';
  const speedMeta = SKILL_CHECK_SPEED_META[speed];
  const effectiveDurationMs = durationMsProp ?? speedMeta.durationMs;
  const needleZoneSpan = speedMeta.needleZoneDeg;
  const shrinkTolerance = speedMeta.shrinkTolerance;
  const tapSizePx = speedMeta.tapSizePx;
  const tapCenter = tapSizePx / 2;
  const tapRadius = Math.round(tapSizePx * 0.41);

  useEffect(() => {
    onResolveRef.current = onResolve;
    onCompleteDisplayRef.current = onCompleteDisplay;
  }, [onResolve, onCompleteDisplay]);

  const finishAttempt = useCallback(
    (passed: boolean, elapsedMs: number) => {
      if (!activeCheck || resolvedRef.current) return;
      resolvedRef.current = true;
      const clampedMs = Math.max(0, Math.min(effectiveDurationMs, Math.round(elapsedMs)));
      setReactionMs(clampedMs);
      setOutcome(passed ? 'passed' : 'failed');
      soundEngine.unlock();
      soundEngine.playCue(passed ? 'skill_pass' : 'skill_fail');
      onResolveRef.current({
        seq: activeCheck.seq,
        mode: activeCheck.mode,
        speed: activeCheck.speed ?? 'normal',
        passed,
        reactionMs: clampedMs,
        isLocalTest: activeCheck.isLocalTest,
      });
    },
    [activeCheck, effectiveDurationMs],
  );

  useEffect(() => {
    if (!activeCheck) return;
    resolvedRef.current = false;
    progressRef.current = 0;
    setProgress(0);
    setOutcome('pending');
    setReactionMs(0);

    // Give human reaction window (~40%..77% into sweep) even on Extrema (0.8s)
    setZoneStartDeg(145 + Math.floor(Math.random() * 135));
    setTapPos({
      x: 24 + Math.floor(Math.random() * 52),
      y: 32 + Math.floor(Math.random() * 38),
    });

    soundEngine.unlock();
    soundEngine.playCue('skill_alert');

    startTimeRef.current = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (resolvedRef.current) return;
      const elapsed = now - startTimeRef.current;
      const p = Math.min(1, Math.max(0, elapsed / effectiveDurationMs));
      progressRef.current = p;
      setProgress(p);
      if (p >= 1) {
        finishAttempt(false, effectiveDurationMs);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeCheck?.key, effectiveDurationMs, finishAttempt]);

  useEffect(() => {
    if (!activeCheck || outcome === 'pending') return;
    const timer = window.setTimeout(() => {
      onCompleteDisplayRef.current();
    }, RESULT_DISPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [activeCheck, outcome]);

  const handleAction = useCallback(() => {
    if (!activeCheck || resolvedRef.current) return;
    const now = performance.now();
    const elapsed = now - startTimeRef.current;
    const p = Math.min(1, Math.max(0, elapsed / effectiveDurationMs));

    if (activeCheck.mode === 'needle') {
      const deg = p * 360;
      const passed = deg >= zoneStartDeg && deg <= zoneStartDeg + needleZoneSpan;
      finishAttempt(passed, elapsed);
    } else if (activeCheck.mode === 'shrink') {
      const radius = 104 - p * 84;
      const passed =
        radius >= SHRINK_TARGET_RADIUS - shrinkTolerance &&
        radius <= SHRINK_TARGET_RADIUS + shrinkTolerance;
      finishAttempt(passed, elapsed);
    } else {
      finishAttempt(p < 1, elapsed);
    }
  }, [
    activeCheck,
    effectiveDurationMs,
    finishAttempt,
    needleZoneSpan,
    shrinkTolerance,
    zoneStartDeg,
  ]);

  useEffect(() => {
    if (!activeCheck || outcome !== 'pending') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCheck, outcome, handleAction]);

  if (!activeCheck) return null;

  const remainingSec = Math.max(0, ((1 - progress) * effectiveDurationMs) / 1000).toFixed(2);
  const needleDeg = progress * 360;
  const shrinkRadius = 104 - progress * 84;
  const shrinkInZone =
    shrinkRadius >= SHRINK_TARGET_RADIUS - shrinkTolerance &&
    shrinkRadius <= SHRINK_TARGET_RADIUS + shrinkTolerance;
  const needleInZone =
    needleDeg >= zoneStartDeg && needleDeg <= zoneStartDeg + needleZoneSpan;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center select-none"
      style={{
        backgroundColor:
          outcome === 'passed'
            ? 'rgba(6, 36, 24, 0.58)'
            : outcome === 'failed'
              ? 'rgba(48, 8, 12, 0.62)'
              : 'rgba(5, 7, 12, 0.56)',
        backdropFilter: 'blur(3px)',
      }}
      onClick={() => {
        if (activeCheck.mode !== 'tap' && outcome === 'pending') {
          handleAction();
        }
      }}
    >
      {/* Top prompt + speed + timer header */}
      <div className="pointer-events-none fixed top-6 inset-x-0 flex flex-col items-center px-4 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/75 px-4 py-2 shadow-2xl">
          <Zap className="h-4 w-4 text-amber-300" />
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-100">
            {activeCheck.prompt || 'Teste de Reflexo!'}
          </span>
          <span className="text-[11px] font-bold text-amber-300/90 tabular-nums">
            {speedMeta.label}
          </span>
          {outcome === 'pending' && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2 py-0.5 text-xs font-mono tabular-nums text-amber-200">
              <Timer className="h-3 w-3" />
              {remainingSec}s
            </span>
          )}
        </div>
        {outcome === 'pending' && (
          <p className="mt-2 text-xs font-medium text-zinc-200 drop-shadow">
            {activeCheck.mode === 'needle'
              ? 'Toque na tela ou aperte ESPAÇO quando o ponteiro entrar na faixa verde!'
              : activeCheck.mode === 'shrink'
                ? 'Toque ou aperte ESPAÇO quando o círculo alinhar com o anel verde!'
                : 'Toque no círculo alvo antes que o tempo acabe!'}
          </p>
        )}
      </div>

      {/* Mode 1: Needle Ring */}
      {activeCheck.mode === 'needle' && outcome === 'pending' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleAction();
          }}
          className="relative flex items-center justify-center rounded-full focus:outline-none cursor-pointer"
          aria-label="Acertar Skill Check do ponteiro"
        >
          <svg width="248" height="248" viewBox="0 0 248 248" className="drop-shadow-2xl">
            <circle
              cx="124"
              cy="124"
              r="96"
              fill="rgba(12, 14, 20, 0.88)"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="16"
            />
            <path
              d={describeArc(124, 124, 96, zoneStartDeg, zoneStartDeg + needleZoneSpan)}
              fill="none"
              stroke={needleInZone ? '#34d399' : '#10b981'}
              strokeWidth="18"
              strokeLinecap="round"
            />
            <g transform={`rotate(${needleDeg} 124 124)`}>
              <line
                x1="124"
                y1="124"
                x2="124"
                y2="20"
                stroke="#f8fafc"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="124" cy="24" r="6" fill="#fbbf24" />
            </g>
            <circle cx="124" cy="124" r="14" fill="#18181b" stroke="#fbbf24" strokeWidth="3" />
          </svg>
          <span className="pointer-events-none absolute bottom-12 text-[11px] font-bold uppercase tracking-widest text-zinc-300">
            ESPAÇO / TOQUE
          </span>
        </button>
      )}

      {/* Mode 2: Shrinking Circle */}
      {activeCheck.mode === 'shrink' && outcome === 'pending' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleAction();
          }}
          className="relative flex items-center justify-center rounded-full focus:outline-none cursor-pointer"
          aria-label="Acertar Skill Check de círculo encolhendo"
        >
          <svg width="248" height="248" viewBox="0 0 248 248" className="drop-shadow-2xl">
            <circle cx="124" cy="124" r="108" fill="rgba(12, 14, 20, 0.84)" />
            {/* Target tolerance ring */}
            <circle
              cx="124"
              cy="124"
              r={SHRINK_TARGET_RADIUS}
              fill="none"
              stroke={shrinkInZone ? '#34d399' : 'rgba(16, 185, 129, 0.65)'}
              strokeWidth={shrinkTolerance * 2}
              strokeOpacity={shrinkInZone ? 0.45 : 0.24}
            />
            <circle
              cx="124"
              cy="124"
              r={SHRINK_TARGET_RADIUS}
              fill="none"
              stroke="#34d399"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            {/* Shrinking outer circle */}
            <circle
              cx="124"
              cy="124"
              r={Math.max(12, shrinkRadius)}
              fill="none"
              stroke={shrinkInZone ? '#fde047' : '#f8fafc'}
              strokeWidth="4.5"
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Disc
              className="h-6 w-6"
              style={{ color: shrinkInZone ? '#34d399' : '#e4e4e7' }}
            />
          </div>
        </button>
      )}

      {/* Mode 3: Quick Tap Target */}
      {activeCheck.mode === 'tap' && outcome === 'pending' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleAction();
          }}
          style={{
            left: `${tapPos.x}%`,
            top: `${tapPos.y}%`,
            width: tapSizePx,
            height: tapSizePx,
            transform: 'translate(-50%, -50%)',
          }}
          className="fixed flex items-center justify-center rounded-full focus:outline-none cursor-pointer transition-transform active:scale-95"
          aria-label="Tocar alvo rápido de Skill Check"
        >
          <svg
            width={tapSizePx}
            height={tapSizePx}
            viewBox={`0 0 ${tapSizePx} ${tapSizePx}`}
            className="drop-shadow-2xl"
          >
            <circle
              cx={tapCenter}
              cy={tapCenter}
              r={tapRadius}
              fill="rgba(16, 185, 129, 0.22)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={speed === 'extreme' ? 6 : 8}
            />
            <circle
              cx={tapCenter}
              cy={tapCenter}
              r={tapRadius}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={speed === 'extreme' ? 6 : 8}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * tapRadius}
              strokeDashoffset={2 * Math.PI * tapRadius * progress}
              transform={`rotate(-90 ${tapCenter} ${tapCenter})`}
            />
          </svg>
          <span className="pointer-events-none absolute flex flex-col items-center gap-0.5 text-white">
            <Crosshair
              className={
                speed === 'extreme'
                  ? 'h-5 w-5 text-amber-300'
                  : speed === 'fast'
                    ? 'h-6 w-6 text-amber-300'
                    : 'h-7 w-7 text-amber-300'
              }
            />
            <span
              className={
                speed === 'extreme'
                  ? 'text-[9px] font-extrabold uppercase tracking-wider'
                  : 'text-[11px] font-extrabold uppercase tracking-wider'
              }
            >
              TOCAR!
            </span>
          </span>
        </button>
      )}

      {/* Result Banner ("Passou!" / "Falhou!") */}
      {outcome !== 'pending' && (
        <div
          className={`animate-fade-in flex flex-col items-center gap-2 rounded-3xl border px-8 py-6 text-center shadow-2xl ${
            outcome === 'passed'
              ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-100'
              : 'border-red-400/50 bg-red-950/90 text-red-100'
          }`}
        >
          {outcome === 'passed' ? (
            <CheckCircle2 className="h-14 w-14 text-emerald-400" />
          ) : (
            <XCircle className="h-14 w-14 text-red-400" />
          )}
          <h3 className="text-3xl font-black tracking-tight">
            {outcome === 'passed' ? 'Passou!' : 'Falhou!'}
          </h3>
          <p className="text-xs font-mono tabular-nums opacity-90">
            {outcome === 'passed'
              ? `Tempo de reação: ${(reactionMs / 1000).toFixed(2)}s`
              : 'Tempo esgotado ou fora da faixa!'}
          </p>
        </div>
      )}
    </div>
  );
}
