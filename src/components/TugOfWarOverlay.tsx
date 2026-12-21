import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Flame,
  Shield,
  Sparkles,
  Star,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  DUEL_KIND_LABELS,
  DuelKind,
  SKILL_CHECK_SPEED_META,
  SkillCheckSpeed,
  TUG_PREP_COUNTDOWN_MS,
  TugDuelDoc,
} from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

export interface ActiveTugDuelInstance extends TugDuelDoc {
  isLocalTest?: boolean;
}

interface TugOfWarOverlayProps {
  duel: ActiveTugDuelInstance | null;
  currentUserId: string | null;
  onSendTaps: (side: 'A' | 'B', delta: number) => Promise<void>;
  onResolveDuelParticipant?: (res: {
    seq: number;
    duelKind: DuelKind;
    speed: SkillCheckSpeed;
    passed: boolean;
    isTie?: boolean;
    reactionMs: number;
    isLocalTest?: boolean;
  }) => void;
  onCompleteDisplay: () => void;
}

type TugPhase = 'countdown' | 'playing' | 'settling' | 'finished';

interface RainTarget {
  id: number;
  x: number;
  y: number;
  kind: 'normal' | 'bonus' | 'trap';
  expiresAt: number;
}

type SequenceSymbolId = 'bolt' | 'shield' | 'flame' | 'star';

interface SequenceSymbolMeta {
  id: SequenceSymbolId;
  label: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

const SEQUENCE_SYMBOLS: SequenceSymbolMeta[] = [
  {
    id: 'bolt',
    label: 'Raio',
    bgClass: 'bg-amber-500/20 hover:bg-amber-500/30',
    borderClass: 'border-amber-400/75',
    textClass: 'text-amber-300',
  },
  {
    id: 'shield',
    label: 'Escudo',
    bgClass: 'bg-sky-500/20 hover:bg-sky-500/30',
    borderClass: 'border-sky-400/75',
    textClass: 'text-sky-300',
  },
  {
    id: 'flame',
    label: 'Chama',
    bgClass: 'bg-rose-500/20 hover:bg-rose-500/30',
    borderClass: 'border-rose-400/75',
    textClass: 'text-rose-300',
  },
  {
    id: 'star',
    label: 'Estrela',
    bgClass: 'bg-emerald-500/20 hover:bg-emerald-500/30',
    borderClass: 'border-emerald-400/75',
    textClass: 'text-emerald-300',
  },
];

function renderSequenceIcon(id: SequenceSymbolId, className = 'h-6 w-6') {
  switch (id) {
    case 'bolt':
      return <Zap className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
  }
}

function shuffledSymbols(list: SequenceSymbolMeta[]): SequenceSymbolMeta[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createRainTargets(
  existing: RainTarget[],
  nextIdRef: { current: number },
  now: number,
  speed: SkillCheckSpeed,
): RainTarget[] {
  const kept = existing.filter((t) => t.expiresAt > now);
  const lifeMs = speed === 'extreme' ? 900 : speed === 'fast' ? 1150 : 1450;
  const targetCount = 4;
  const out = [...kept];

  let attempts = 0;
  while (out.length < targetCount && attempts < 24) {
    attempts += 1;
    const x = 14 + Math.random() * 72;
    const y = 20 + Math.random() * 62;
    const tooClose = out.some(
      (other) => Math.hypot(other.x - x, other.y - y) < 22,
    );
    if (tooClose) continue;

    const hasTrap = out.some((t) => t.kind === 'trap');
    const validCount = out.filter((t) => t.kind !== 'trap').length;
    const roll = Math.random();
    const kind: RainTarget['kind'] =
      !hasTrap && validCount >= 2 && roll < 0.24
        ? 'trap'
        : roll > 0.78
          ? 'bonus'
          : 'normal';

    nextIdRef.current += 1;
    out.push({
      id: nextIdRef.current,
      x,
      y,
      kind,
      expiresAt: now + lifeMs + Math.random() * 260,
    });
  }
  return out;
}

const SYNC_SETTLE_MS = 700;
const RESULT_BANNER_MS = 2600;
const FLUSH_INTERVAL_MS = 150;

export function TugOfWarOverlay({
  duel,
  currentUserId,
  onSendTaps,
  onResolveDuelParticipant,
  onCompleteDisplay,
}: TugOfWarOverlayProps) {
  const [phase, setPhase] = useState<TugPhase>('countdown');
  const [prepRemainingMs, setPrepRemainingMs] = useState(TUG_PREP_COUNTDOWN_MS);
  const [remainingMs, setRemainingMs] = useState(0);
  const [optimisticLocalTaps, setOptimisticLocalTaps] = useState(0);
  const [botTaps, setBotTaps] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isStunned, setIsStunned] = useState(false);

  // Targets state
  const [rainTargets, setRainTargets] = useState<RainTarget[]>([]);
  const nextTargetIdRef = useRef(1);

  // Precision state
  const [needlePos, setNeedlePos] = useState(50);
  const [precisionZoneCenter, setPrecisionZoneCenter] = useState(50);
  const needlePosRef = useRef(50);
  const needleDirRef = useRef<1 | -1>(1);
  const precisionZoneRef = useRef(50);

  // Sequence state
  const [requestedSymbol, setRequestedSymbol] = useState<SequenceSymbolId>('bolt');
  const [symbolOrder, setSymbolOrder] = useState<SequenceSymbolMeta[]>(SEQUENCE_SYMBOLS);

  const duelRef = useRef(duel);
  const mySideRef = useRef<'A' | 'B' | null>(null);
  const pendingTapsRef = useRef(0);
  const optimisticTapsRef = useRef(0);
  const tapsARef = useRef(0);
  const tapsBRef = useRef(0);
  const botTapsRef = useRef(0);
  const stunUntilRef = useRef(0);
  const finalizedSeqRef = useRef<number | null>(null);
  const onSendTapsRef = useRef(onSendTaps);
  const onResolveRef = useRef(onResolveDuelParticipant);
  const onCompleteDisplayRef = useRef(onCompleteDisplay);

  useEffect(() => {
    duelRef.current = duel;
  }, [duel]);

  useEffect(() => {
    onSendTapsRef.current = onSendTaps;
    onResolveRef.current = onResolveDuelParticipant;
    onCompleteDisplayRef.current = onCompleteDisplay;
  }, [onSendTaps, onResolveDuelParticipant, onCompleteDisplay]);

  const duelKind: DuelKind = duel?.duelKind ?? 'tug';
  const isLocalTest = Boolean(duel?.isLocalTest);
  const isPlayerA = Boolean(
    duel && (isLocalTest || (currentUserId && currentUserId === duel.playerAUid)),
  );
  const isPlayerB = Boolean(
    duel && !isLocalTest && currentUserId && currentUserId === duel.playerBUid,
  );
  const mySide: 'A' | 'B' | null = isPlayerA ? 'A' : isPlayerB ? 'B' : null;
  mySideRef.current = mySide;
  const canPlay = mySide !== null;

  useEffect(() => {
    if (!duel) return;
    tapsARef.current = duel.tapsA;
    tapsBRef.current = duel.tapsB;
  }, [duel?.tapsA, duel?.tapsB, duel]);

  const flushPendingTaps = useCallback(async () => {
    const activeDuel = duelRef.current;
    const activeSide = mySideRef.current;
    if (!activeDuel || activeDuel.isLocalTest || !activeSide) return;
    const batch = Math.min(30, pendingTapsRef.current);
    if (batch <= 0) return;
    pendingTapsRef.current -= batch;
    try {
      await onSendTapsRef.current(activeSide, batch);
    } catch {
      // Drop silently if duel already finished or rate-limited
    }
  }, []);

  const scorePoints = useCallback((points: number) => {
    if (points <= 0) return;
    const safePts = Math.min(5, Math.round(points));
    pendingTapsRef.current += safePts;
    optimisticTapsRef.current += safePts;
    setOptimisticLocalTaps(optimisticTapsRef.current);
  }, []);

  const triggerStun = useCallback((durationMs: number, message: string) => {
    const until = performance.now() + durationMs;
    stunUntilRef.current = until;
    setIsStunned(true);
    setFeedbackMsg(message);
    soundEngine.playCue('skill_fail');
  }, []);

  useEffect(() => {
    const activeDuel = duelRef.current;
    if (!activeDuel) return;
    const activeKind: DuelKind = activeDuel.duelKind ?? 'tug';

    pendingTapsRef.current = 0;
    optimisticTapsRef.current = 0;
    botTapsRef.current = 0;
    stunUntilRef.current = 0;
    finalizedSeqRef.current = null;
    needlePosRef.current = 20;
    needleDirRef.current = 1;
    const initZone = 30 + Math.random() * 40;
    precisionZoneRef.current = initZone;

    setOptimisticLocalTaps(0);
    setBotTaps(0);
    setFeedbackMsg(null);
    setIsStunned(false);
    setNeedlePos(20);
    setPrecisionZoneCenter(initZone);
    setRainTargets([]);
    setSymbolOrder(shuffledSymbols(SEQUENCE_SYMBOLS));
    setRequestedSymbol(
      SEQUENCE_SYMBOLS[Math.floor(Math.random() * SEQUENCE_SYMBOLS.length)].id,
    );
    setPhase('countdown');
    setPrepRemainingMs(TUG_PREP_COUNTDOWN_MS);

    const duelDuration = Math.max(2500, activeDuel.durationMs);
    setRemainingMs(duelDuration);

    soundEngine.unlock();
    soundEngine.playCue('skill_alert');

    const countdownStartPerf = performance.now();
    let playStartPerf: number | null = null;
    let lastFramePerf = countdownStartPerf;
    let lastTargetRefreshPerf = 0;
    let rafId = 0;
    let flushTimer: number | null = null;
    let botTimer: number | null = null;
    let settleTimer: number | null = null;
    let closeTimer: number | null = null;
    let settled = false;

    const startPlayingLoop = (now: number) => {
      playStartPerf = now;
      lastFramePerf = now;
      lastTargetRefreshPerf = now;
      setPhase('playing');
      setPrepRemainingMs(0);
      soundEngine.playCue('dice');

      if (activeKind === 'targets') {
        setRainTargets(
          createRainTargets([], nextTargetIdRef, now, activeDuel.speed),
        );
      }

      flushTimer = window.setInterval(() => {
        void flushPendingTaps();
      }, FLUSH_INTERVAL_MS);

      if (activeDuel.isLocalTest) {
        const botIntervalMs =
          activeKind === 'tug'
            ? activeDuel.speed === 'extreme'
              ? 145
              : activeDuel.speed === 'fast'
                ? 175
                : 210
            : activeKind === 'targets'
              ? activeDuel.speed === 'extreme'
                ? 440
                : activeDuel.speed === 'fast'
                  ? 560
                  : 700
              : activeKind === 'precision'
                ? activeDuel.speed === 'extreme'
                  ? 580
                  : activeDuel.speed === 'fast'
                    ? 720
                    : 880
                : activeDuel.speed === 'extreme'
                  ? 520
                  : activeDuel.speed === 'fast'
                    ? 660
                    : 820;

        botTimer = window.setInterval(() => {
          botTapsRef.current += 1;
          setBotTaps(botTapsRef.current);
        }, botIntervalMs);
      }
    };

    const tick = (now: number) => {
      const dtSec = Math.min(0.08, Math.max(0, (now - lastFramePerf) / 1000));
      lastFramePerf = now;

      if (playStartPerf === null) {
        const prepElapsed = now - countdownStartPerf;
        const prepLeft = Math.max(0, TUG_PREP_COUNTDOWN_MS - prepElapsed);
        setPrepRemainingMs(prepLeft);
        if (prepLeft <= 0) {
          startPlayingLoop(now);
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (stunUntilRef.current > 0 && now >= stunUntilRef.current) {
        stunUntilRef.current = 0;
        setIsStunned(false);
      }

      const elapsed = now - playStartPerf;
      const left = Math.max(0, duelDuration - elapsed);
      setRemainingMs(left);

      if (activeKind === 'precision' && left > 0) {
        const pctPerSec =
          activeDuel.speed === 'extreme'
            ? 185
            : activeDuel.speed === 'fast'
              ? 142
              : 105;
        let nextPos = needlePosRef.current + needleDirRef.current * pctPerSec * dtSec;
        if (nextPos >= 98) {
          nextPos = 98;
          needleDirRef.current = -1;
        } else if (nextPos <= 2) {
          nextPos = 2;
          needleDirRef.current = 1;
        }
        needlePosRef.current = nextPos;
        setNeedlePos(nextPos);
      }

      if (
        activeKind === 'targets' &&
        left > 0 &&
        now - lastTargetRefreshPerf >= 240
      ) {
        lastTargetRefreshPerf = now;
        setRainTargets((prev) =>
          createRainTargets(prev, nextTargetIdRef, now, activeDuel.speed),
        );
      }

      if (left <= 0 && !settled) {
        settled = true;
        if (botTimer !== null) {
          window.clearInterval(botTimer);
          botTimer = null;
        }
        if (flushTimer !== null) {
          window.clearInterval(flushTimer);
          flushTimer = null;
        }
        void flushPendingTaps();
        setPhase('settling');

        settleTimer = window.setTimeout(() => {
          const latestDuel = duelRef.current ?? activeDuel;
          const resolvedKind: DuelKind = latestDuel.duelKind ?? 'tug';
          if (finalizedSeqRef.current === latestDuel.seq) return;
          finalizedSeqRef.current = latestDuel.seq;
          setPhase('finished');

          const activeSide = mySideRef.current;
          const finalA = latestDuel.isLocalTest
            ? optimisticTapsRef.current
            : Math.max(
                tapsARef.current,
                activeSide === 'A' ? optimisticTapsRef.current : 0,
              );
          const finalB = latestDuel.isLocalTest
            ? botTapsRef.current
            : Math.max(
                tapsBRef.current,
                activeSide === 'B' ? optimisticTapsRef.current : 0,
              );
          const isTie = finalA === finalB;

          if (activeSide) {
            const didWin =
              !isTie && (activeSide === 'A' ? finalA > finalB : finalB > finalA);
            soundEngine.playCue(isTie ? 'dice' : didWin ? 'skill_pass' : 'skill_fail');
            onResolveRef.current?.({
              seq: latestDuel.seq,
              duelKind: resolvedKind,
              speed: latestDuel.speed,
              passed: didWin,
              isTie,
              reactionMs: duelDuration,
              isLocalTest: latestDuel.isLocalTest,
            });
          } else {
            soundEngine.playCue(isTie ? 'dice' : 'skill_pass');
          }

          closeTimer = window.setTimeout(() => {
            onCompleteDisplayRef.current();
          }, RESULT_BANNER_MS);
        }, activeDuel.isLocalTest ? 140 : SYNC_SETTLE_MS);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (flushTimer !== null) window.clearInterval(flushTimer);
      if (botTimer !== null) window.clearInterval(botTimer);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
    };
  }, [duel?.seq, duel?.partyId, duel?.duelKind, duel?.isLocalTest, flushPendingTaps]);

  const handlePull = useCallback(() => {
    if (!duel || !canPlay || phase !== 'playing') return;
    scorePoints(1);
  }, [duel, canPlay, phase, scorePoints]);

  const precisionZoneWidth =
    duel?.speed === 'extreme' ? 14 : duel?.speed === 'fast' ? 18 : 24;
  const precisionBullseyeWidth =
    duel?.speed === 'extreme' ? 4.5 : duel?.speed === 'fast' ? 5.5 : 7;

  const handlePrecisionLock = useCallback(() => {
    if (!duel || !canPlay || phase !== 'playing') return;
    const now = performance.now();
    if (stunUntilRef.current > now) return;

    const dist = Math.abs(needlePosRef.current - precisionZoneRef.current);
    if (dist <= precisionBullseyeWidth / 2) {
      scorePoints(2);
      setFeedbackMsg('CRÍTICO! +2 pts');
      soundEngine.playCue('skill_pass');
    } else if (dist <= precisionZoneWidth / 2) {
      scorePoints(1);
      setFeedbackMsg('Na zona verde! +1 pt');
      soundEngine.playCue('dice');
    } else {
      triggerStun(380, 'Fora da zona!');
      return;
    }

    let nextCenter = 18 + Math.random() * 64;
    if (Math.abs(nextCenter - precisionZoneRef.current) < 16) {
      nextCenter = nextCenter < 50 ? nextCenter + 22 : nextCenter - 22;
    }
    precisionZoneRef.current = nextCenter;
    setPrecisionZoneCenter(nextCenter);
  }, [
    duel,
    canPlay,
    phase,
    precisionBullseyeWidth,
    precisionZoneWidth,
    scorePoints,
    triggerStun,
  ]);

  const handleHitRainTarget = (target: RainTarget) => {
    if (!duel || !canPlay || phase !== 'playing') return;
    const now = performance.now();
    if (stunUntilRef.current > now) return;

    if (target.kind === 'trap') {
      setRainTargets((prev) =>
        createRainTargets(
          prev.filter((t) => t.id !== target.id),
          nextTargetIdRef,
          now,
          duel.speed,
        ),
      );
      triggerStun(500, 'Armadilha! -0,5s');
      return;
    }

    const pts = target.kind === 'bonus' ? 2 : 1;
    scorePoints(pts);
    setFeedbackMsg(pts === 2 ? 'Alvo dourado! +2 pts' : 'Acertou! +1 pt');
    soundEngine.playCue(pts === 2 ? 'skill_pass' : 'dice');
    setRainTargets((prev) =>
      createRainTargets(
        prev.filter((t) => t.id !== target.id),
        nextTargetIdRef,
        now,
        duel.speed,
      ),
    );
  };

  const handlePickSequenceSymbol = (picked: SequenceSymbolId) => {
    if (!duel || !canPlay || phase !== 'playing') return;
    const now = performance.now();
    if (stunUntilRef.current > now) return;

    if (picked === requestedSymbol) {
      scorePoints(1);
      setFeedbackMsg('Sequência certa! +1 pt');
      soundEngine.playCue('dice');
      const candidates = SEQUENCE_SYMBOLS.filter((s) => s.id !== picked);
      const nextSym =
        candidates[Math.floor(Math.random() * candidates.length)] ?? SEQUENCE_SYMBOLS[0];
      setRequestedSymbol(nextSym.id);
      setSymbolOrder(shuffledSymbols(SEQUENCE_SYMBOLS));
    } else {
      triggerStun(420, 'Símbolo errado!');
    }
  };

  useEffect(() => {
    if (!duel || !canPlay || phase !== 'playing') return;
    if (duelKind !== 'tug' && duelKind !== 'precision') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (e.repeat) return;
        if (duelKind === 'tug') handlePull();
        else handlePrecisionLock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [duel, canPlay, phase, duelKind, handlePull, handlePrecisionLock]);

  if (!duel) return null;

  const displayScoreA = isLocalTest
    ? optimisticLocalTaps
    : Math.max(duel.tapsA, mySide === 'A' ? optimisticLocalTaps : 0);
  const displayScoreB = isLocalTest
    ? botTaps
    : Math.max(duel.tapsB, mySide === 'B' ? optimisticLocalTaps : 0);

  const diff = displayScoreB - displayScoreA;
  const markerPct = Math.max(4, Math.min(96, 50 + diff * (duelKind === 'tug' ? 3.2 : 4.5)));
  const speedMeta = SKILL_CHECK_SPEED_META[duel.speed];
  const remainingSec = (remainingMs / 1000).toFixed(2);
  const countdownStep = Math.max(1, Math.ceil(prepRemainingMs / 1000));
  const unitLabel = duelKind === 'tug' ? 'puxadas' : 'pts';
  const modeTitle = DUEL_KIND_LABELS[duelKind];

  const winnerSide: 'A' | 'B' | 'tie' =
    displayScoreA > displayScoreB ? 'A' : displayScoreB > displayScoreA ? 'B' : 'tie';
  const winnerName =
    winnerSide === 'A'
      ? duel.playerAName
      : winnerSide === 'B'
        ? duel.playerBName
        : 'Empate!';

  const requestedMeta =
    SEQUENCE_SYMBOLS.find((s) => s.id === requestedSymbol) ?? SEQUENCE_SYMBOLS[0];

  return (
    <div
      className="fixed inset-0 z-[92] flex items-center justify-center px-3 sm:px-4 select-none"
      style={{
        backgroundColor: 'rgba(5, 7, 12, 0.78)',
        backdropFilter: 'blur(5px)',
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-950/95 p-4 sm:p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {duelKind === 'targets' ? (
              <Crosshair className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            ) : duelKind === 'precision' ? (
              <Sparkles className="h-5 w-5 text-emerald-300 shrink-0" aria-hidden="true" />
            ) : duelKind === 'sequence' ? (
              <Zap className="h-5 w-5 text-sky-300 shrink-0" aria-hidden="true" />
            ) : (
              <Swords className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white truncate">
                {duel.prompt || modeTitle}
              </h2>
              <p className="text-[11px] text-zinc-400 truncate">
                {modeTitle} · {speedMeta.label}
                {isLocalTest ? ' · Teste Local' : ' · Ao vivo para toda a mesa'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-amber-200 shrink-0">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            {phase === 'countdown' ? `Largada ${countdownStep}s` : `${remainingSec}s`}
          </span>
        </div>

        {/* Player Names & Live Scores */}
        <div className="flex items-center justify-between gap-3 text-xs font-bold">
          <div className="min-w-0 text-left">
            <p className="truncate text-amber-300">
              {duel.playerAName}
              {mySide === 'A' ? ' (Você)' : ''}
            </p>
            <p className="font-mono text-sm tabular-nums text-zinc-100">
              {displayScoreA} {unitLabel}
            </p>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            VS
          </span>
          <div className="min-w-0 text-right">
            <p className="truncate text-emerald-300">
              {duel.playerBName}
              {mySide === 'B' ? ' (Você)' : ''}
            </p>
            <p className="font-mono text-sm tabular-nums text-zinc-100">
              {displayScoreB} {unitLabel}
            </p>
          </div>
        </div>

        {/* Live Advantage Bar (shown across all 4 duel modes) */}
        <div className="space-y-1">
          <div
            className={`relative w-full rounded-xl border border-white/15 bg-zinc-900 overflow-hidden ${
              duelKind === 'tug' ? 'h-12' : 'h-4'
            }`}
          >
            <div
              className="absolute inset-y-0 left-0 bg-amber-500/35 transition-all duration-100"
              style={{ width: `${markerPct}%` }}
            />
            <div
              className="absolute inset-y-0 right-0 bg-emerald-500/35 transition-all duration-100"
              style={{ left: `${markerPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/85"
              aria-hidden="true"
            />
            {duelKind === 'tug' && (
              <div
                className="absolute top-1.5 bottom-1.5 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-zinc-950 shadow-lg transition-all duration-100"
                style={{ left: `${markerPct}%` }}
                aria-hidden="true"
              />
            )}
          </div>

          <p className="text-center text-[11px] font-semibold text-zinc-300 tabular-nums">
            {phase === 'countdown'
              ? `Prepare-se! Começa em ${countdownStep}...`
              : phase === 'finished'
                ? winnerSide === 'tie'
                  ? 'Empate exato no placar!'
                  : `Vencedor: ${winnerName} (${Math.max(displayScoreA, displayScoreB)} × ${Math.min(displayScoreA, displayScoreB)})`
                : winnerSide === 'tie'
                  ? 'Disputa empatada!'
                  : `${winnerSide === 'A' ? duel.playerAName : duel.playerBName} na frente (+${Math.abs(diff)})`}
          </p>
        </div>

        {/* Interactive Arena */}
        {phase === 'countdown' ? (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-5 text-center space-y-1.5">
            <p className="font-mono text-4xl font-black tabular-nums text-amber-300">
              {countdownStep}
            </p>
            <p className="text-xs font-semibold text-amber-100">
              {canPlay
                ? duelKind === 'targets'
                  ? 'Acerte os alvos luminosos e desvie das armadilhas vermelhas!'
                  : duelKind === 'precision'
                    ? 'Pare a agulha dentro da zona verde (dourado vale +2)!'
                    : duelKind === 'sequence'
                      ? 'Toque no símbolo pedido o mais rápido possível!'
                      : 'Prepare os dedos! Aguarde a contagem zerar para puxar.'
                : 'Largada sincronizada — acompanhe ao vivo!'}
            </p>
          </div>
        ) : phase === 'finished' ? (
          <div
            className={`flex items-center justify-center gap-3 rounded-xl border px-4 py-4 text-center ${
              winnerSide === 'tie'
                ? 'border-amber-400/45 bg-amber-500/15 text-amber-100'
                : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
            }`}
          >
            <Trophy className="h-6 w-6 text-amber-300 shrink-0" aria-hidden="true" />
            <div className="text-left">
              <p className="text-base font-extrabold">
                {winnerSide === 'tie' ? 'Empate!' : `${winnerName} venceu!`}
              </p>
              <p className="text-xs opacity-85 tabular-nums">
                Placar final: {duel.playerAName} {displayScoreA} × {displayScoreB} {duel.playerBName}
              </p>
            </div>
          </div>
        ) : !canPlay ? (
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-center text-xs text-zinc-300">
            {phase === 'settling'
              ? 'Sincronizando pontuações finais...'
              : `${modeTitle} ao vivo — acompanhe o placar até o cronômetro zerar!`}
          </div>
        ) : duelKind === 'tug' ? (
          <div className="space-y-2">
            <button
              type="button"
              disabled={phase !== 'playing'}
              onClick={(e) => {
                e.stopPropagation();
                handlePull();
              }}
              className={`touch-btn flex min-h-[64px] w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold uppercase tracking-wider shadow-lg active:scale-[0.97] transition-transform cursor-pointer disabled:opacity-60 ${
                mySide === 'A'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-emerald-500 text-zinc-950'
              }`}
            >
              <Zap className="h-5 w-5" aria-hidden="true" />
              {phase === 'settling' ? 'Calculando resultado...' : 'PUXAR AGORA!'}
            </button>
            <p className="text-center text-[11px] text-zinc-400">
              Clique rápido ou aperte ESPAÇO repetidamente para puxar para o seu lado
            </p>
          </div>
        ) : duelKind === 'targets' ? (
          <div className="space-y-2">
            <div
              className={`relative h-60 w-full overflow-hidden rounded-2xl border transition-colors ${
                isStunned
                  ? 'border-red-400/75 bg-red-950/35'
                  : 'border-white/15 bg-zinc-900/90'
              }`}
            >
              {rainTargets.map((target) => {
                const isTrap = target.kind === 'trap';
                const isBonus = target.kind === 'bonus';
                return (
                  <button
                    key={target.id}
                    type="button"
                    disabled={phase !== 'playing' || isStunned}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleHitRainTarget(target);
                    }}
                    aria-label={
                      isTrap
                        ? 'Armadilha — não clique'
                        : isBonus
                          ? 'Alvo dourado +2 pontos'
                          : 'Alvo +1 ponto'
                    }
                    className={`absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-lg transition-transform active:scale-90 cursor-pointer disabled:opacity-45 ${
                      isTrap
                        ? 'border-red-300 bg-red-600/90 text-white'
                        : isBonus
                          ? 'border-amber-200 bg-amber-400 text-zinc-950'
                          : 'border-emerald-200 bg-emerald-500 text-zinc-950'
                    }`}
                    style={{ left: `${target.x}%`, top: `${target.y}%` }}
                  >
                    {isTrap ? (
                      <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                    ) : isBonus ? (
                      <span className="font-mono text-sm font-black tabular-nums">+2</span>
                    ) : (
                      <Crosshair className="h-6 w-6" aria-hidden="true" />
                    )}
                  </button>
                );
              })}

              {phase === 'settling' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-bold text-white">
                  Sincronizando placar final...
                </div>
              )}
            </div>
            <p className="text-center text-[11px] font-semibold text-zinc-300 min-h-[16px]">
              {feedbackMsg ?? 'Toque nos alvos verdes (+1) e dourados (+2). Evite os vermelhos!'}
            </p>
          </div>
        ) : duelKind === 'precision' ? (
          <div className="space-y-3">
            <div
              className={`relative h-14 w-full overflow-hidden rounded-xl border ${
                isStunned
                  ? 'border-red-400/75 bg-red-950/35'
                  : 'border-white/20 bg-zinc-900'
              }`}
            >
              {/* Green critical zone */}
              <div
                className="absolute inset-y-0 bg-emerald-500/45 border-x border-emerald-300/70"
                style={{
                  left: `${Math.max(0, precisionZoneCenter - precisionZoneWidth / 2)}%`,
                  width: `${precisionZoneWidth}%`,
                }}
              />
              {/* Gold bullseye center */}
              <div
                className="absolute inset-y-0 bg-amber-400/75"
                style={{
                  left: `${Math.max(0, precisionZoneCenter - precisionBullseyeWidth / 2)}%`,
                  width: `${precisionBullseyeWidth}%`,
                }}
              />
              {/* Moving Needle */}
              <div
                className="absolute inset-y-1 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
                style={{ left: `${needlePos}%` }}
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              disabled={phase !== 'playing' || isStunned}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePrecisionLock();
              }}
              className="touch-btn flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-zinc-950 text-base font-extrabold uppercase tracking-wider shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              <Crosshair className="h-5 w-5" aria-hidden="true" />
              {phase === 'settling'
                ? 'Calculando resultado...'
                : isStunned
                  ? 'Aguarde...'
                  : 'TRAVAR AGORA!'}
            </button>
            <p className="text-center text-[11px] font-semibold text-zinc-300 min-h-[16px]">
              {feedbackMsg ?? 'Pare na zona verde (+1) ou no centro dourado (+2). Tecla ESPAÇO também funciona.'}
            </p>
          </div>
        ) : (
          /* sequence: Sequência Relâmpago */
          <div className="space-y-3">
            <div
              className={`flex items-center justify-center gap-3 rounded-2xl border px-4 py-3 ${
                isStunned
                  ? 'border-red-400/75 bg-red-950/35'
                  : `${requestedMeta.borderClass} ${requestedMeta.bgClass}`
              }`}
            >
              <span className={requestedMeta.textClass}>
                {renderSequenceIcon(requestedMeta.id, 'h-8 w-8')}
              </span>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                  Toque neste símbolo
                </p>
                <p className={`text-lg font-black uppercase tracking-wide ${requestedMeta.textClass}`}>
                  {requestedMeta.label}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {symbolOrder.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  disabled={phase !== 'playing' || isStunned}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePickSequenceSymbol(sym.id);
                  }}
                  className={`touch-btn flex min-h-[68px] items-center justify-center gap-2.5 rounded-xl border-2 px-3 text-sm font-extrabold uppercase tracking-wide transition-transform active:scale-95 cursor-pointer disabled:opacity-45 ${sym.bgClass} ${sym.borderClass} ${sym.textClass}`}
                >
                  {renderSequenceIcon(sym.id, 'h-6 w-6')}
                  <span>{sym.label}</span>
                </button>
              ))}
            </div>

            <p className="text-center text-[11px] font-semibold text-zinc-300 min-h-[16px]">
              {feedbackMsg ?? 'Clique rápido no símbolo pedido acima para marcar +1 ponto!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
