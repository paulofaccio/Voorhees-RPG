import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import {
  AppUpdateBanner,
  OfflineIndicator,
} from './components/PWAInstallButton.tsx';
import { initPWAUpdater } from './hooks/usePWAUpdate.ts';
import './index.css';

declare global {
  interface Window {
    __appMounted?: boolean;
  }
}

initPWAUpdater();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
    <AppUpdateBanner />
    <OfflineIndicator />
  </ErrorBoundary>,
);

window.__appMounted = true;
window.setTimeout(() => {
  try {
    window.sessionStorage.removeItem('__rpg_boot_recover');
    window.sessionStorage.removeItem('__rpg_preload_reload');
  } catch {
    // ignore storage restrictions
  }
}, 2000);
