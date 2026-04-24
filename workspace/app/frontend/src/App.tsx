import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadThemeLayouts, purgeInvalidThemePrefs } from './data/themes';
import { hydrateFromBridge, installLocalStorageMirror } from './lib/sharedStorage';
import AppErrorBoundary from './components/AppErrorBoundary';
import { probeAudioBank } from './systems/AudioSystem';

/**
 * Pick the router based on the runtime context :
 *   - Electron / file:// — HashRouter (BrowserRouter fails on file: protocol).
 *   - Web — BrowserRouter (clean URLs, SEO).
 * The detection uses both the `conquistador` bridge exposed by electron/preload.cjs
 * and a file:// fallback so it also works if preload is unavailable.
 */
const isElectron =
  typeof window !== 'undefined' &&
  (Boolean((window as any).conquistador?.isElectron) || window.location.protocol === 'file:');
const Router = isElectron ? HashRouter : BrowserRouter;

import Home from './pages/Home';
import ModeSelection from './pages/ModeSelection';
import SoloConfig from './pages/SoloConfig';
import GameScreen from './pages/GameScreen';
import Lobby from './pages/Lobby';
import UnifiedEditor from './pages/UnifiedEditor';
import UltrareviewPage from './pages/UltrareviewPage';
import UltraviewTrackerPage from './pages/UltraviewTrackerPage';
import QuickCaptureModal from './components/game/QuickCaptureModal';
import AutoHostPage from './pages/AutoHostPage';

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/mode" element={<ModeSelection />} />
    <Route path="/config/solo" element={<SoloConfig />} />
    <Route path="/lobby" element={<Lobby />} />
    <Route path="/game" element={<GameScreen />} />
    <Route path="/editor" element={<UnifiedEditor />} />
    {/* Legacy editors archived under src/_archive — bookmarks redirect. */}
    <Route path="/editor/hud" element={<Navigate to="/editor" replace />} />
    <Route path="/editor/territories" element={<Navigate to="/editor" replace />} />
    <Route path="/ultrareview" element={<UltrareviewPage />} />
    <Route path="/ultraview" element={<UltraviewTrackerPage />} />
    <Route path="/ultraview/tracker" element={<UltraviewTrackerPage />} />
    <Route path="/autohost" element={<AutoHostPage />} />
  </Routes>
);

const App = () => {
  const [layoutsLoaded, setLayoutsLoaded] = useState(false);

  useEffect(() => {
    // Hydrate localStorage from the Electron config file (if available) so
    // HUD/graphics/tracker prefs saved in the web build apply to the .exe too.
    // Every step is wrapped so any failure still lets the app start rather
    // than freezing on the loading screen (root cause of "écran blanc au
    // relancement").
    let cancelled = false;
    const safetyTimeout = setTimeout(() => {
      if (!cancelled) {
        console.warn('[App] boot safety timeout — forcing layoutsLoaded=true');
        setLayoutsLoaded(true);
      }
    }, 4000);

    (async () => {
      try { await hydrateFromBridge(); } catch (e) { console.warn('[App] hydrateFromBridge failed', e); }
      try { installLocalStorageMirror(); } catch (e) { console.warn('[App] installLocalStorageMirror failed', e); }
      // Scrub any persisted theme id that no longer exists in the registry
      // before components render. Prevents `THEMES[id].assets` crashes when an
      // old build wrote a theme id that was later removed.
      try { purgeInvalidThemePrefs(); } catch (e) { console.warn('[App] purgeInvalidThemePrefs failed', e); }
      try { await loadThemeLayouts(); } catch (e) { console.warn('[App] loadThemeLayouts failed', e); }
      // Probe audio files so missing variants are marked before playback
      // is attempted. Fires in parallel and never blocks the render path.
      void probeAudioBank().catch((e) => console.warn('[App] probeAudioBank failed', e));
      if (!cancelled) {
        clearTimeout(safetyTimeout);
        setLayoutsLoaded(true);
      }
    })();

    return () => { cancelled = true; clearTimeout(safetyTimeout); };
  }, []);

  if (!layoutsLoaded) {
    return <div className="w-screen h-screen flex items-center justify-center bg-zinc-950 text-amber-500 font-bold">Chargement des thèmes...</div>;
  }

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router>
            <AppRoutes />
            {/* QuickCapture is mounted globally so Ctrl+Shift+U works anywhere. */}
            <QuickCaptureModal />
          </Router>
        </TooltipProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
};

export default App;
export { AppRoutes };
