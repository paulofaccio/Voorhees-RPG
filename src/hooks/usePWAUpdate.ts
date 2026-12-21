import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export interface PWAUpdateSnapshot {
  needRefresh: boolean;
  dismissed: boolean;
  checking: boolean;
  updating: boolean;
  statusMessage: string | null;
}

type Listener = () => void;

const listeners = new Set<Listener>();

let state: PWAUpdateSnapshot = {
  needRefresh: false,
  dismissed: false,
  checking: false,
  updating: false,
  statusMessage: null,
};

let initialized = false;
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let lastAutoCheckAt = 0;
let statusTimer: number | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

function setState(patch: Partial<PWAUpdateSnapshot>) {
  state = { ...state, ...patch };
  notify();
}

function setTransientMessage(message: string) {
  if (statusTimer !== null) {
    window.clearTimeout(statusTimer);
  }
  setState({ statusMessage: message });
  statusTimer = window.setTimeout(() => {
    statusTimer = null;
    setState({ statusMessage: null });
  }, 4200);
}

async function runSilentUpdateCheck() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!navigator.onLine) return;
  const now = Date.now();
  if (now - lastAutoCheckAt < 30_000) return;
  lastAutoCheckAt = now;

  try {
    const reg =
      swRegistration ?? (await navigator.serviceWorker.getRegistration());
    if (!reg) return;
    swRegistration = reg;
    if (reg.waiting) {
      setState({ needRefresh: true, dismissed: false, statusMessage: null });
      return;
    }
    await reg.update();
  } catch {
    // Silent background update check failed
  }
}

export function initPWAUpdater() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (import.meta.env.DEV) {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {});
    }
    return;
  }

  window.addEventListener('vite:preloadError', () => {
    try {
      if (window.sessionStorage.getItem('__rpg_preload_reload') !== '1') {
        window.sessionStorage.setItem('__rpg_preload_reload', '1');
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });

  updateSWFn = registerSW({
    immediate: true,
    onNeedRefresh() {
      setState({
        needRefresh: true,
        dismissed: false,
        checking: false,
        statusMessage: null,
      });
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      swRegistration = registration;

      if (registration.waiting) {
        setState({
          needRefresh: true,
          dismissed: false,
          statusMessage: null,
        });
      }

      window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void runSilentUpdateCheck();
        }
      }, 60_000);
    },
    onRegisterError() {
      // Non-fatal if SW cannot register in restricted preview contexts
    },
  });

  const handleResumeCheck = () => {
    if (document.visibilityState === 'visible') {
      void runSilentUpdateCheck();
    }
  };

  window.addEventListener('focus', handleResumeCheck);
  document.addEventListener('visibilitychange', handleResumeCheck);
}

export async function checkForPWAUpdates(): Promise<boolean> {
  if (state.needRefresh) {
    setState({ dismissed: false, statusMessage: null });
    return true;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    setTransientMessage('Sem internet no momento para verificar.');
    return false;
  }

  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    setTransientMessage('Recarregue a página para buscar novidades.');
    return false;
  }

  setState({ checking: true, statusMessage: null });

  try {
    const reg =
      swRegistration ?? (await navigator.serviceWorker.getRegistration());
    if (!reg) {
      setState({ checking: false });
      setTransientMessage('Você já está na versão mais recente.');
      return false;
    }

    swRegistration = reg;
    if (reg.waiting) {
      setState({
        needRefresh: true,
        dismissed: false,
        checking: false,
        statusMessage: null,
      });
      return true;
    }

    await reg.update();

    // Wait briefly if a new worker is currently installing
    const installing = reg.installing;
    if (installing) {
      await new Promise<void>((resolve) => {
        const timeout = window.setTimeout(resolve, 3500);
        const onStateChange = () => {
          if (
            installing.state === 'installed' ||
            installing.state === 'redundant'
          ) {
            window.clearTimeout(timeout);
            installing.removeEventListener('statechange', onStateChange);
            resolve();
          }
        };
        installing.addEventListener('statechange', onStateChange);
      });
    } else {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 350));
    }

    const foundUpdate = Boolean(reg.waiting || state.needRefresh);
    if (foundUpdate) {
      setState({
        needRefresh: true,
        dismissed: false,
        checking: false,
        statusMessage: null,
      });
      return true;
    }

    setState({ checking: false });
    setTransientMessage('Você já está na versão mais recente.');
    return false;
  } catch {
    setState({ checking: false });
    setTransientMessage('Não foi possível verificar agora.');
    return false;
  }
}

export async function applyPWAUpdate(): Promise<void> {
  if (state.updating) return;
  setState({ updating: true, statusMessage: null });

  const fallbackReload = window.setTimeout(() => {
    window.location.reload();
  }, 1800);

  try {
    if (updateSWFn) {
      await updateSWFn(true);
    } else {
      window.location.reload();
    }
  } catch {
    window.clearTimeout(fallbackReload);
    window.location.reload();
  }
}

export function dismissPWAUpdateBanner() {
  setState({ dismissed: true });
}

export function usePWAUpdate() {
  const [snapshot, setSnapshot] = useState<PWAUpdateSnapshot>(() => state);

  useEffect(() => {
    initPWAUpdater();
    setSnapshot(state);
    const onStoreChange = () => setSnapshot(state);
    listeners.add(onStoreChange);
    return () => {
      listeners.delete(onStoreChange);
    };
  }, []);

  return {
    ...snapshot,
    checkForUpdates: checkForPWAUpdates,
    applyUpdate: applyPWAUpdate,
    dismissBanner: dismissPWAUpdateBanner,
  };
}
