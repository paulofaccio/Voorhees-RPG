import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RefreshCw,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { usePWAUpdate } from '../hooks/usePWAUpdate';

export function PWAInstallButton() {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isInIframe,
    shareUrl,
    install,
  } = usePWAInstall();
  const {
    needRefresh,
    checking,
    updating,
    statusMessage,
    checkForUpdates,
    applyUpdate,
  } = usePWAUpdate();
  const [modalOpen, setModalOpen] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>(() =>
    isIOS ? 'ios' : 'android',
  );
  const [copied, setCopied] = useState(false);

  const handleOpen = async () => {
    setPlatformTab(isIOS ? 'ios' : 'android');
    if (isInstallable && !isInstalled) {
      const accepted = await install();
      if (accepted) return;
    }
    setModalOpen(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: 'Ficha de Status RPG',
        text: 'Abra este link no navegador do celular e toque em Instalar:',
        url: shareUrl,
      });
    } catch {
      // User cancelled native share sheet
    }
  };

  const canShareNatively =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleOpen()}
        aria-label={
          isInstalled
            ? 'Enviar link do app para amigos'
            : 'Instalar aplicativo no celular'
        }
        className={`touch-btn flex min-h-[44px] items-center gap-1.5 px-3.5 text-xs font-bold whitespace-nowrap shrink-0 ${
          isInstalled ? 'theme-btn-ghost' : 'theme-btn-primary'
        }`}
      >
        {isInstalled ? (
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isInstalled ? 'Enviar App' : 'Instalar App'}</span>
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Instalar aplicativo no celular"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="theme-card pb-safe w-full max-w-md rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with app icon */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/icon.svg"
                  alt="Ícone Ficha de Status RPG"
                  className="h-12 w-12 shrink-0 rounded-xl border border-white/15 bg-black/40"
                />
                <div className="min-w-0">
                  <h2 className="theme-heading text-base font-bold truncate">
                    {isInstalled
                      ? 'Enviar App para Amigos'
                      : 'Como Instalar no Celular'}
                  </h2>
                  <p
                    className="text-xs leading-snug"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Cria o ícone na tela e abre em tela cheia sem Play Store.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
                className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* 1-tap update ready inside modal */}
            {needRefresh && (
              <button
                type="button"
                disabled={updating}
                onClick={() => void applyUpdate()}
                className="touch-btn theme-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-4 w-4 shrink-0 ${updating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {updating
                    ? 'Atualizando...'
                    : 'Nova Versão — Atualizar em 1 Toque'}
                </span>
              </button>
            )}

            {/* 1-tap direct install when ready */}
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={async () => {
                  const accepted = await install();
                  if (accepted) setModalOpen(false);
                }}
                className="touch-btn theme-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Instalar Agora em 1 Toque</span>
              </button>
            )}

            {/* Platform install steps FIRST */}
            {!isInstalled && (
              <div className="space-y-3">
                <div
                  className="grid grid-cols-2 gap-1 rounded-xl p-1"
                  style={{ backgroundColor: 'var(--theme-surface-inset)' }}
                  role="tablist"
                  aria-label="Instruções por celular"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={platformTab === 'android'}
                    onClick={() => setPlatformTab('android')}
                    className="touch-btn flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors"
                    style={
                      platformTab === 'android'
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                          }
                        : { color: 'var(--theme-text-muted)' }
                    }
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Android (Chrome)</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={platformTab === 'ios'}
                    onClick={() => setPlatformTab('ios')}
                    className="touch-btn flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap transition-colors"
                    style={
                      platformTab === 'ios'
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                          }
                        : { color: 'var(--theme-text-muted)' }
                    }
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>iPhone (Safari)</span>
                  </button>
                </div>

                {platformTab === 'android' ? (
                  <div className="theme-card-inset p-3.5 space-y-2">
                    <ol
                      className="space-y-1.5 text-xs leading-relaxed"
                      style={{ color: 'var(--theme-text-secondary)' }}
                    >
                      <li>
                        1. Toque nos <strong style={{ color: 'var(--theme-text)' }}>3 pontinhos (⋮)</strong> no canto superior direito do Chrome.
                      </li>
                      <li>
                        2. Toque em <strong style={{ color: 'var(--theme-text)' }}>Adicionar à tela inicial</strong> ou <strong style={{ color: 'var(--theme-text)' }}>Instalar aplicativo</strong>.
                      </li>
                      <li>
                        3. Se aparecer duas opções, escolha <strong style={{ color: 'var(--theme-text)' }}>Instalar</strong> (e não &quot;Criar atalho&quot;).
                      </li>
                    </ol>
                    {!isInstallable && !isInIframe && (
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="touch-btn theme-btn-primary mt-1 flex min-h-[40px] w-full items-center justify-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                      >
                        <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Recarregar para liberar 1-toque</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="theme-card-inset p-3.5">
                    <ol
                      className="space-y-1.5 text-xs leading-relaxed"
                      style={{ color: 'var(--theme-text-secondary)' }}
                    >
                      <li>
                        1. Abra este link no navegador <strong style={{ color: 'var(--theme-text)' }}>Safari</strong>.
                      </li>
                      <li>
                        2. Toque em <strong style={{ color: 'var(--theme-text)' }}>Compartilhar</strong> na barra inferior do Safari.
                      </li>
                      <li>
                        3. Role e toque em <strong style={{ color: 'var(--theme-text)' }}>Adicionar à Tela de Início</strong> e confirme.
                      </li>
                    </ol>
                  </div>
                )}

                {isInIframe && (
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Você está na prévia do editor. Copie o link abaixo e abra no Chrome ou Safari para instalar no celular.
                  </p>
                )}
              </div>
            )}

            {/* Secondary friend-share / copy link section */}
            <div
              className="border-t pt-3.5 space-y-2"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <label
                htmlFor="pwa-share-url"
                className="block text-xs font-semibold"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Enviar link do app para os amigos
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id="pwa-share-url"
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="theme-input h-10 flex-1 min-w-[160px] px-3 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="touch-btn theme-btn-ghost flex min-h-[40px] items-center justify-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
                {canShareNatively && (
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="touch-btn theme-btn-ghost flex min-h-[40px] items-center justify-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Enviar</span>
                  </button>
                )}
              </div>
            </div>
            {/* Check for new app version */}
            {!needRefresh && (
              <div
                className="border-t pt-3 flex flex-wrap items-center justify-between gap-2"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                <span
                  className="text-xs leading-snug"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {statusMessage ?? 'Atualizações do site'}
                </span>
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => void checkForUpdates()}
                  className="touch-btn theme-btn-ghost flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 shrink-0 ${checking ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {checking ? 'Verificando...' : 'Verificar atualização'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function AppUpdateBanner() {
  const { needRefresh, dismissed, updating, applyUpdate, dismissBanner } =
    usePWAUpdate();

  if (!needRefresh || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[92] mx-auto max-w-md animate-sheet-up"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="theme-card flex items-center justify-between gap-3 px-3.5 py-2.5 shadow-xl">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold leading-tight truncate">
            Nova versão disponível
          </p>
          <p
            className="text-[11px] leading-tight truncate"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            Atualize em 1 toque sem perder sua ficha.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={updating}
            onClick={() => void applyUpdate()}
            className="touch-btn theme-btn-primary flex min-h-[44px] items-center justify-center gap-1.5 px-3.5 text-xs font-bold whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 shrink-0 ${updating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{updating ? 'Atualizando...' : 'Atualizar agora'}</span>
          </button>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Fechar aviso de atualização"
            className="touch-btn theme-btn-ghost flex min-h-[44px] min-w-[44px] items-center justify-center shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[85] flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-950/90 px-3 py-2 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
      <span>Modo offline — dados locais ativos</span>
    </div>
  );
}
