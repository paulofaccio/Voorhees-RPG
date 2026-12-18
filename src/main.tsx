import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import {
  AppUpdateBanner,
  OfflineIndicator,
} from './components/PWAInstallButton.tsx';
import { initPWAUpdater } from './hooks/usePWAUpdate.ts';
import './index.css';

initPWAUpdater();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
    <AppUpdateBanner />
    <OfflineIndicator />
  </ErrorBoundary>,
);
