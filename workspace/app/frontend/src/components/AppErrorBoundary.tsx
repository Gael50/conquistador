import { Component, ErrorInfo, ReactNode } from 'react';

/**
 * Root-level error boundary. Catches uncaught render errors so a broken
 * subtree does not leave the Electron window showing a completely blank
 * screen on relaunch. The boundary offers a manual recovery path (clear
 * potentially corrupted localStorage and reload) and logs the crash to
 * the console.
 */

interface Props { children: ReactNode; }
interface State { error: Error | null; stack?: string | null; }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null, stack: null };

  static getDerivedStateFromError(error: Error): State {
    return { error, stack: error.stack || null };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[AppErrorBoundary]', error, info.componentStack);
  }

  clearLocalConfigAndReload = () => {
    try {
      const keys = Object.keys(window.localStorage);
      for (const k of keys) {
        // Match both `conquistador_*` (our own prefs) and `conquistador-*`
        // (zustand persist blobs) so a stale themeId inside gameStore is
        // purged too. Without this, "reset" left the broken value behind.
        if (k.startsWith('conquistador_') || k.startsWith('conquistador-')) {
          try { window.localStorage.removeItem(k); } catch { /* ignore */ }
        }
      }
    } catch { /* ignore */ }
    try { window.location.reload(); } catch { /* ignore */ }
  };

  reload = () => {
    try { window.location.reload(); } catch { /* ignore */ }
  };

  render() {
    if (this.state.error) {
      return (
        <div className="w-screen h-screen flex items-center justify-center bg-zinc-950 text-white p-6">
          <div className="max-w-xl w-full bg-zinc-900/80 border border-red-500/40 rounded-2xl shadow-2xl p-6 space-y-4">
            <h1 className="text-2xl font-black uppercase tracking-widest text-red-400">Erreur critique</h1>
            <p className="text-sm text-zinc-300">
              Une erreur a empêché le démarrage de l'interface. L'application n'affichera pas d'écran blanc —
              utilisez les boutons ci-dessous pour récupérer.
            </p>
            <pre className="text-[11px] bg-zinc-950 border border-zinc-800 rounded p-2 overflow-auto max-h-60 text-zinc-400 whitespace-pre-wrap">
{String(this.state.error?.message || this.state.error)}
{this.state.stack ? '\n\n' + this.state.stack : ''}
            </pre>
            <div className="flex gap-2">
              <button
                onClick={this.reload}
                className="flex-1 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-sm font-bold uppercase tracking-widest"
              >
                Recharger
              </button>
              <button
                onClick={this.clearLocalConfigAndReload}
                className="flex-1 py-2 rounded bg-red-600 hover:bg-red-500 text-white text-sm font-black uppercase tracking-widest"
              >
                Réinitialiser la config locale
              </button>
            </div>
            <p className="text-[11px] italic text-zinc-500">
              « Réinitialiser » efface les préférences HUD / graphismes / tracker locales mais pas les parties
              sauvegardées sur disque.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default AppErrorBoundary;
