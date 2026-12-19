import { useCallback, useEffect, useRef, useState } from 'react';
import { Swords, Timer, Trophy, Zap } from 'lucide-react';
import {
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
    speed: SkillCheckSpeed;
    passed: boolean;
    isTie?: boolean;
    reactionMs: number;
    isLocalTest?: boolean;
  }) => void;
  onCompleteDisplay: () => void;
}

type TugPhase = 'countdown' | 'playing' | 'settling' | 'finished';

const SYNC_SETTLE_MS = 700;
const RESULT_BANNER_MS = 2500;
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

  const duelRef = useRef(duel);
  const mySideRef = useRef<'A' | 'B' | null>(null);
  const pendingTapsRef = useRef(0);
  const optimisticTapsRef = useRef(0);
  const tapsARef = useRef(0);
  const tapsBRef = useRef(0);
  const botTapsRef = useRef(0);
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

  const isLocalTest = Boolean(duel?.isLocalTest);
  const isPlayerA = Boolean(
    duel && (isLocalTest || (currentUserId && currentUserId === duel.playerAUid)),
  );
  const isPlayerB = Boolean(
    duel && !isLocalTest && currentUserId && currentUserId === duel.playerBUid,
  );
  const mySide: 'A' | 'B' | null = isPlayerA ? 'A' : isPlayerB ? 'B' : null;
  mySideRef.current = mySide;
  const canPull = mySide !== null;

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

  useEffect(() => {
    const activeDuel = duelRef.current;
    if (!activeDuel) return;
    pendingTapsRef.current = 0;
    optimisticTapsRef.current = 0;
    botTapsRef.current = 0;
    finalizedSeqRef.current = null;
    setOptimisticLocalTaps(0);
    setBotTaps(0);
    setPhase('countdown');
    setPrepRemainingMs(TUG_PREP_COUNTDOWN_MS);

    // Always use monotonic local durationMs after the 3s prep so clock differences
    // between mobile/desktop devices never shorten a player's duel time.
    const duelDuration = Math.max(2500, activeDuel.durationMs);
    setRemainingMs(duelDuration);

    soundEngine.unlock();
    soundEngine.playCue('skill_alert');

    const countdownStartPerf = performance.now();
    let playStartPerf: number | null = null;
    let rafId = 0;
    let flushTimer: number | null = null;
    let botTimer: number | null = null;
    let settleTimer: number | null = null;
    let closeTimer: number | null = null;
    let settled = false;

    const startPlayingLoop = (now: number) => {
      playStartPerf = now;
      setPhase('playing');
      setPrepRemainingMs(0);
      soundEngine.playCue('dice');

      flushTimer = window.setInterval(() => {
        void flushPendingTaps();
      }, FLUSH_INTERVAL_MS);

      if (activeDuel.isLocalTest) {
        const botIntervalMs =
          activeDuel.speed === 'extreme' ? 145 : activeDuel.speed === 'fast' ? 175 : 210;
        botTimer = window.setInterval(() => {
          botTapsRef.current += 1;
          setBotTaps(botTapsRef.current);
        }, botIntervalMs);
      }
    };

    const tick = (now: number) => {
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

      const elapsed = now - playStartPerf;
      const left = Math.max(0, duelDuration - elapsed);
      setRemainingMs(left);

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
          if (finalizedSeqRef.current === latestDuel.seq) return;
          finalizedSeqRef.current = latestDuel.seq;
          setPhase('finished');

          const activeSide = mySideRef.current;
          const finalA = latestDuel.isLocalTest
            ? optimisticTapsRef.current
            : Math.max(tapsARef.current, activeSide === 'A' ? optimisticTapsRef.current : 0);
          const finalB = latestDuel.isLocalTest
            ? botTapsRef.current
            : Math.max(tapsBRef.current, activeSide === 'B' ? optimisticTapsRef.current : 0);
          const isTie = finalA === finalB;

          if (activeSide) {
            const didWin =
              !isTie && (activeSide === 'A' ? finalA > finalB : finalB > finalA);
            soundEngine.playCue(isTie ? 'dice' : didWin ? 'skill_pass' : 'skill_fail');
            onResolveRef.current?.({
              seq: latestDuel.seq,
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
  }, [duel?.seq, duel?.partyId, duel?.isLocalTest, flushPendingTaps]);

  const handlePull = useCallback(() => {
    if (!duel || !canPull || phase !== 'playing') return;
    pendingTapsRef.current += 1;
    optimisticTapsRef.current += 1;
    setOptimisticLocalTaps(optimisticTapsRef.current);
  }, [duel, canPull, phase]);

  useEffect(() => {
    if (!duel || !canPull || phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (e.repeat) return;
        handlePull();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [duel, canPull, phase, handlePull]);

  if (!duel) return null;

  const displayTapsA = isLocalTest
    ? optimisticLocalTaps
    : Math.max(duel.tapsA, mySide === 'A' ? optimisticLocalTaps : 0);
  const displayTapsB = isLocalTest
    ? botTaps
    : Math.max(duel.tapsB, mySide === 'B' ? optimisticLocalTaps : 0);

  const diff = displayTapsB - displayTapsA;
  // Positive diff pulls marker right (Player B), negative pulls left (Player A)
  const markerPct = Math.max(4, Math.min(96, 50 + diff * 3.2));
  const speedMeta = SKILL_CHECK_SPEED_META[duel.speed];
  const remainingSec = (remainingMs / 1000).toFixed(2);
  const countdownStep = Math.max(1, Math.ceil(prepRemainingMs / 1000));

  const winnerSide: 'A' | 'B' | 'tie' =
    displayTapsA > displayTapsB ? 'A' : displayTapsB > displayTapsA ? 'B' : 'tie';
  const winnerName =
    winnerSide === 'A'
      ? duel.playerAName
      : winnerSide === 'B'
        ? duel.playerBName
        : 'Empate!';

  return (
    <div
      className="fixed inset-0 z-[92] flex items-center justify-center px-4 select-none"
      style={{
        backgroundColor: 'rgba(5, 7, 12, 0.72)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-950/95 p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                {duel.prompt || 'Cabo de Guerra!'}
              </h2>
              <p className="text-[11px] text-zinc-400">
                Cabo de Guerra · {speedMeta.label}
                {isLocalTest ? ' · Teste Local' : ' · Ao vivo para toda a mesa'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-amber-200">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            {phase === 'countdown' ? `Largada ${countdownStep}s` : `${remainingSec}s`}
          </span>
        </div>

        {/* Player Names & Pull Counts */}
        <div className="flex items-center justify-between gap-3 text-xs font-bold">
          <div className="min-w-0 text-left">
            <p className="truncate text-amber-300">
              {duel.playerAName}
              {mySide === 'A' ? ' (Você)' : ''}
            </p>
            <p className="font-mono text-sm tabular-nums text-zinc-100">
              {displayTapsA} puxadas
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
              {displayTapsB} puxadas
            </p>
          </div>
        </div>

        {/* Tug Bar with Center Divider Line ("risco no meio") */}
        <div className="space-y-1.5">
          <div className="relative h-12 w-full rounded-xl border border-white/15 bg-zinc-900 overflow-hidden">
            {/* Left half tint */}
            <div
              className="absolute inset-y-0 left-0 bg-amber-500/30 transition-all duration-100"
              style={{ width: `${markerPct}%` }}
            />
            {/* Right half tint */}
            <div
              className="absolute inset-y-0 right-0 bg-emerald-500/30 transition-all duration-100"
              style={{ left: `${markerPct}%` }}
            />
            {/* Fixed center divider line ("risco no meio") */}
            <div
              className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/85"
              aria-hidden="true"
            />
            {/* Moving rope knot / position marker */}
            <div
              className="absolute top-1.5 bottom-1.5 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-zinc-950 shadow-lg transition-all duration-100"
              style={{ left: `${markerPct}%` }}
              aria-hidden="true"
            />
          </div>

          <p className="text-center text-[11px] font-semibold text-zinc-300 tabular-nums">
            {phase === 'countdown'
              ? `Prepare-se! As puxadas liberam em ${countdownStep}...`
              : phase === 'finished'
                ? winnerSide === 'tie'
                  ? 'Empate exato no meio da corda!'
                  : `Vencedor: ${winnerName} (${Math.max(displayTapsA, displayTapsB)} × ${Math.min(displayTapsA, displayTapsB)})`
                : winnerSide === 'tie'
                  ? 'Empatados exatamente no risco do meio!'
                  : `Puxando para ${winnerSide === 'A' ? duel.playerAName : duel.playerBName} (+${Math.abs(diff)})`}
          </p>
        </div>

        {/* Action or Spectator Area */}
        {phase === 'countdown' ? (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-4 text-center space-y-1.5">
            <p className="font-mono text-3xl font-black tabular-nums text-amber-300">
              {countdownStep}
            </p>
            <p className="text-xs font-semibold text-amber-100">
              {canPull
                ? 'Prepare os dedos! Aguarde a contagem zerar para puxar.'
                : 'Largada sincronizada — o duelo já vai começar!'}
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
                Placar final: {duel.playerAName} {displayTapsA} × {displayTapsB} {duel.playerBName}
              </p>
            </div>
          </div>
        ) : canPull ? (
          <div className="space-y-2">
            <button
              type="button"
              disabled={phase !== 'playing'}
              onClick={(e) => {
                e.stopPropagation();
                handlePull();
              }}
              className={`touch-btn flex h-16 w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold uppercase tracking-wider shadow-lg active:scale-[0.97] transition-transform cursor-pointer disabled:opacity-60 ${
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
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-xs text-zinc-300">
            {phase === 'settling'
              ? 'Sincronizando puxadas finais...'
              : 'Duelo ao vivo — acompanhe a barra até o cronômetro zerar!'}
          </div>
        )}
      </div>
    </div>
  );
}
