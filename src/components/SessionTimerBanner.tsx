import { useEffect, useRef, useState } from 'react';
import { AlarmClock, BellRing, Volume2, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface SessionTimerBannerProps {
  timerDurationSec?: number;
  timerEndsAtMs?: number;
  timerRunning?: boolean;
  timerSeq?: number;
  onAudioActivated?: () => void;
}

export function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SessionTimerBanner({
  timerDurationSec = 0,
  timerEndsAtMs = 0,
  timerRunning = false,
  timerSeq = 0,
}: SessionTimerBannerProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [expiredSeq, setExpiredSeq] = useState<number | null>(null);
  const [dismissedSeq, setDismissedSeq] = useState<number>(0);
  const alertedSeqRef = useRef<number>(0);

  useEffect(() => {
    if (!timerRunning || !timerEndsAtMs) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [timerRunning, timerEndsAtMs, timerSeq]);

  const remainingMs = timerRunning && timerEndsAtMs > 0 ? Math.max(0, timerEndsAtMs - nowMs) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const isFinishedNow = timerRunning && timerEndsAtMs > 0 && remainingMs <= 0;

  useEffect(() => {
    if (!isFinishedNow || timerSeq <= 0) return;
    if (alertedSeqRef.current === timerSeq) return;
    alertedSeqRef.current = timerSeq;
    setExpiredSeq(timerSeq);
    soundEngine.unlock();
    soundEngine.playCue('timer_end');
  }, [isFinishedNow, timerSeq]);

  useEffect(() => {
    if (!timerRunning || remainingMs > 0) {
      if (expiredSeq !== null && !isFinishedNow) {
        setExpiredSeq(null);
      }
    }
  }, [timerRunning, remainingMs, expiredSeq, isFinishedNow]);

  const showExpiredAlert =
    (isFinishedNow || expiredSeq === timerSeq) &&
    timerSeq > 0 &&
    dismissedSeq !== timerSeq;

  const showCountdown = timerRunning && remainingMs > 0;

  if (!showCountdown && !showExpiredAlert) return null;

  const totalSec = Math.max(1, timerDurationSec || 10);
  const pct = showCountdown ? Math.min(100, Math.max(0, (remainingMs / (totalSec * 1000)) * 100)) : 0;
  const isUrgent = showCountdown && remainingSec <= 5;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[75] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 pointer-events-auto"
    >
      {showExpiredAlert ? (
        <div
          className="animate-dice-pop flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(127, 29, 29, 0.96)',
            borderColor: 'rgba(248, 113, 113, 0.85)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/30 text-red-100">
              <BellRing className="h-5 w-5 animate-bounce" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold uppercase tracking-wider text-white">
                Tempo esgotado!
              </p>
              <p className="text-xs text-red-100/90">
                O temporizador da mesa chegou a 00:00.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDismissedSeq(timerSeq)}
            aria-label="Fechar alerta de tempo esgotado"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          className="rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: isUrgent ? 'rgba(69, 10, 10, 0.94)' : 'rgba(15, 23, 42, 0.94)',
            borderColor: isUrgent ? 'rgba(248, 113, 113, 0.8)' : 'rgba(251, 191, 36, 0.6)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlarmClock
                className={`h-5 w-5 shrink-0 ${isUrgent ? 'text-red-300 animate-pulse' : 'text-amber-300'}`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Temporizador da Mesa
                </p>
                <p className="text-xs text-zinc-400 tabular-nums">
                  Contagem ao vivo ({timerDurationSec >= 60 ? '1 min' : `${timerDurationSec}s`})
                </p>
              </div>
            </div>
            <span
              className={`font-mono text-2xl font-extrabold tabular-nums ${
                isUrgent ? 'text-red-300' : 'text-amber-200'
              }`}
            >
              {formatTimerClock(remainingSec)}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full transition-[width] duration-200"
              style={{
                width: `${pct}%`,
                backgroundColor: isUrgent ? '#f87171' : '#fbbf24',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

interface AudioUnlockBannerProps {
  visible: boolean;
  isMuted: boolean;
  trackLabel?: string;
  onEnableAudio: () => void;
}

export function AudioUnlockBanner({
  visible,
  isMuted,
  trackLabel,
  onEnableAudio,
}: AudioUnlockBannerProps) {
  if (!visible) return null;

  return (
    <div className="theme-card border-amber-500/40 bg-amber-950/35 px-3.5 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
          <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold text-amber-100">
            {isMuted
              ? 'O áudio da sua ficha está desativado'
              : 'O Mestre está tocando música/ambiente na mesa'}
          </p>
          <p className="text-[11px] text-amber-200/80 truncate">
            {trackLabel
              ? `Em reprodução: ${trackLabel}`
              : 'Toque para liberar o som no seu navegador.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onEnableAudio}
        className="touch-btn min-h-[44px] rounded-xl bg-amber-400 px-3.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-300 shrink-0"
      >
        Ativar som da mesa
      </button>
    </div>
  );
}
