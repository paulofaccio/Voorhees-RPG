import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Disc,
  Flame,
  Gauge,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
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
const PRESSURE_THRESHOLD_PCT = 60;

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
  const [mashTaps, setMashTaps] = useState(0);
  const [pressureLevel, setPressureLevel] = useState(58);

  const resolvedRef = useRef(false);
  const startTimeRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const progressRef = useRef(0);
  const mashTapsRef = useRef(0);
  const pressureLevelRef = useRef(58);
  const onResolveRef = useRef(onResolve);
  const onCompleteDisplayRef = useRef(onCompleteDisplay);

  const speed: SkillCheckSpeed = activeCheck?.speed ?? 'normal';
  const speedMeta = SKILL_CHECK_SPEED_META[speed];

  const effectiveDurationMs =
    durationMsProp ??
    (activeCheck?.mode === 'mash'
      ? speedMeta.mashDurationMs
      : activeCheck?.mode === 'pressure'
        ? speedMeta.pressureDurationMs
        : speedMeta.durationMs);

  const needleZoneSpan = speedMeta.needleZoneDeg;
  const shrinkTolerance = speedMeta.shrinkTolerance;
  const tapSizePx = speedMeta.tapSizePx;
  const tapCenter = tapSizePx / 2;
  const tapRadius = Math.round(tapSizePx * 0.41);
  const mashTargetTaps = speedMeta.mashTargetTaps;
  const pressureDecayPerSec = speedMeta.pressureDecayPerSec;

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
    mashTapsRef.current = 0;
    pressureLevelRef.current = 58;
    setProgress(0);
    setMashTaps(0);
    setPressureLevel(58);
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

    const nowInit = performance.now();
    startTimeRef.current = nowInit;
    lastFrameTimeRef.current = nowInit;
    let rafId = 0;

    const tick = (now: number) => {
      if (resolvedRef.current) return;
      const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      const elapsed = now - startTimeRef.current;
      const p = Math.min(1, Math.max(0, elapsed / effectiveDurationMs));
      progressRef.current = p;
      setProgress(p);

      if (activeCheck.mode === 'pressure') {
        const nextLevel = Math.max(0, pressureLevelRef.current - pressureDecayPerSec * dtSec);
        pressureLevelRef.current = nextLevel;
        setPressureLevel(nextLevel);
        if (p >= 1) {
          finishAttempt(nextLevel >= PRESSURE_THRESHOLD_PCT, effectiveDurationMs);
          return;
        }
      } else if (p >= 1) {
        finishAttempt(false, effectiveDurationMs);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeCheck?.key, activeCheck?.mode, effectiveDurationMs, pressureDecayPerSec, finishAttempt]);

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
    } else if (activeCheck.mode === 'mash') {
      const nextTaps = mashTapsRef.current + 1;
      mashTapsRef.current = nextTaps;
      setMashTaps(nextTaps);
      if (nextTaps >= mashTargetTaps) {
        finishAttempt(true, elapsed);
      }
    } else if (activeCheck.mode === 'pressure') {
      const nextLevel = Math.min(100, pressureLevelRef.current + 8);
      pressureLevelRef.current = nextLevel;
      setPressureLevel(nextLevel);
    } else {
      // Quick Tap ('tap') — only invoked by direct pointer/touch on the target button
      finishAttempt(p < 1, elapsed);
    }
  }, [
    activeCheck,
    effectiveDurationMs,
    finishAttempt,
    mashTargetTaps,
    needleZoneSpan,
    shrinkTolerance,
    zoneStartDeg,
  ]);

  useEffect(() => {
    if (!activeCheck || outcome !== 'pending') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        // Block keyboard bypass on Alvo Rápido ('tap') and block held-key auto-repeat on all modes
        if (activeCheck.mode === 'tap') return;
        if (e.repeat) return;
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
  const mashPct = Math.min(100, Math.round((mashTaps / Math.max(1, mashTargetTaps)) * 100));
  const pressurePct = Math.min(100, Math.max(0, Math.round(pressureLevel)));
  const pressureAboveLine = pressurePct >= PRESSURE_THRESHOLD_PCT;

  const instructionText =
    activeCheck.mode === 'needle'
      ? 'Toque na tela ou aperte ESPAÇO quando o ponteiro entrar na faixa verde!'
      : activeCheck.mode === 'shrink'
        ? 'Toque ou aperte ESPAÇO quando o círculo alinhar com o anel verde!'
        : activeCheck.mode === 'mash'
          ? 'Pressione rápido várias vezes até encher a barra 100% antes do tempo acabar!'
          : activeCheck.mode === 'pressure'
            ? 'Pressione rápido para manter a barra acima da marca verde até o tempo zerar!'
            : 'Clique ou toque diretamente no círculo alvo na tela! (Teclado desativado)';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center select-none px-4"
      style={{
        backgroundColor:
          outcome === 'passed'
            ? 'rgba(6, 36, 24, 0.58)'
            : outcome === 'failed'
              ? 'rgba(48, 8, 12, 0.62)'
              : 'rgba(5, 7, 12, 0.58)',
        backdropFilter: 'blur(3px)',
      }}
      onClick={() => {
        if (
          outcome === 'pending' &&
          (activeCheck.mode === 'needle' || activeCheck.mode === 'shrink')
        ) {
          handleAction();
        }
      }}
    >
      {/* Top prompt + speed + timer header */}
      <div className="pointer-events-none fixed top-6 inset-x-0 flex flex-col items-center px-4 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-black/80 px-4 py-2 shadow-2xl">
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
          <p className="mt-2 max-w-md text-xs font-medium text-zinc-200 drop-shadow">
            {instructionText}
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

      {/* Mode 3: Quick Tap Target (Pointer/Touch ONLY — Space/Enter disabled) */}
      {activeCheck.mode === 'tap' && outcome === 'pending' && (
        <button
          type="button"
          tabIndex={-1}
          onKeyDown={(e) => {
            e.preventDefault();
          }}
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
              CLICAR!
            </span>
          </span>
        </button>
      )}

      {/* Mode 4: Rapid Mash to Fill 100% */}
      {activeCheck.mode === 'mash' && outcome === 'pending' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-950/92 p-5 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-200">
            <span className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Encher Barra
            </span>
            <span className="font-mono tabular-nums text-amber-300">
              {mashTaps}/{mashTargetTaps} ({mashPct}%)
            </span>
          </div>

          <div className="relative h-7 w-full overflow-hidden rounded-xl border border-white/15 bg-zinc-900">
            <div
              className="h-full origin-left rounded-xl bg-gradient-to-r from-amber-500 to-emerald-400 transition-transform duration-75"
              style={{ transform: `scaleX(${mashPct / 100})` }}
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAction();
            }}
            className="touch-btn flex h-16 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-base font-extrabold uppercase tracking-wider text-zinc-950 shadow-lg active:scale-[0.97] transition-transform cursor-pointer"
          >
            <Zap className="h-5 w-5" aria-hidden="true" />
            PRESSIONAR RÁPIDO!
          </button>

          <p className="text-center text-[11px] text-zinc-400">
            Toque no botão ou aperte ESPAÇO repetidamente (segurar não conta)
          </p>
        </div>
      )}

      {/* Mode 5: Keep Pressure Above the Line Until Timer Ends */}
      {activeCheck.mode === 'pressure' && outcome === 'pending' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-950/92 p-5 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-zinc-200">
              <Gauge
                className={`h-4 w-4 ${pressureAboveLine ? 'text-emerald-400' : 'text-red-400'}`}
                aria-hidden="true"
              />
              {pressureAboveLine ? 'Acima da linha! Segure!' : 'Abaixo da linha! Aperte!'}
            </span>
            <span
              className={`font-mono tabular-nums ${
                pressureAboveLine ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {pressurePct}% · Meta {PRESSURE_THRESHOLD_PCT}%
            </span>
          </div>

          <div className="relative h-8 w-full overflow-hidden rounded-xl border border-white/15 bg-zinc-900">
            {/* Safe green background zone above threshold */}
            <div
              className="absolute inset-y-0 right-0 bg-emerald-500/15"
              style={{ left: `${PRESSURE_THRESHOLD_PCT}%` }}
            />
            {/* Dynamic fill bar */}
            <div
              className={`h-full origin-left transition-transform duration-75 ${
                pressureAboveLine ? 'bg-emerald-500' : 'bg-red-500'
              }`}
              style={{ transform: `scaleX(${pressurePct / 100})` }}
            />
            {/* Threshold line */}
            <div
              className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
              style={{ left: `${PRESSURE_THRESHOLD_PCT}%` }}
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAction();
            }}
            className={`touch-btn flex h-16 w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold uppercase tracking-wider shadow-lg active:scale-[0.97] transition-transform cursor-pointer ${
              pressureAboveLine
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-amber-500 text-zinc-950'
            }`}
          >
            <Zap className="h-5 w-5" aria-hidden="true" />
            MANTER PRESSÃO!
          </button>

          <p className="text-center text-[11px] text-zinc-400">
            Termine acima da marca branca quando o relógio chegar a 0.00s
          </p>
        </div>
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
              ? `Tempo: ${(reactionMs / 1000).toFixed(2)}s`
              : 'Tempo esgotado ou fora da meta!'}
          </p>
        </div>
      )}
    </div>
  );
}
