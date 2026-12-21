import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro inesperado na aplicação:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-dvh items-center justify-center p-6"
          style={{
            backgroundColor: 'var(--theme-bg, #0b0d11)',
            color: 'var(--theme-text, #f1f5f9)',
          }}
        >
          <div className="theme-card max-w-md w-full p-6 text-center">
            <h1 className="theme-heading text-xl font-bold">
              Algo deu errado
            </h1>
            <p
              className="mt-2 text-sm"
              style={{ color: 'var(--theme-text-muted, #94a3b8)' }}
            >
              Recarregue a página para continuar usando sua ficha de RPG.
            </p>
            <button
              type="button"
              onClick={() => {
                const tasks: Promise<unknown>[] = [];
                try {
                  if ('serviceWorker' in navigator) {
                    tasks.push(
                      navigator.serviceWorker
                        .getRegistrations()
                        .then((regs) => Promise.all(regs.map((r) => r.unregister()))),
                    );
                  }
                  if ('caches' in window) {
                    tasks.push(
                      caches
                        .keys()
                        .then((keys) => Promise.all(keys.map((k) => caches.delete(k)))),
                    );
                  }
                } catch {
                  // ignore
                }
                Promise.all(tasks).finally(() => window.location.reload());
              }}
              className="touch-btn theme-btn-primary mt-5 h-11 px-5 text-sm font-semibold"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
