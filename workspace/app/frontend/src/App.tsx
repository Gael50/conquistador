import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, HashRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { loadThemeLayouts } from './data/themes';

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
import HUDEditor from './pages/HUDEditor';
import TerritoryEditor from './pages/TerritoryEditor';
import UnifiedEditor from './pages/UnifiedEditor';

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/mode" element={<ModeSelection />} />
    <Route path="/config/solo" element={<SoloConfig />} />
    <Route path="/lobby" element={<Lobby />} />
    <Route path="/game" element={<GameScreen />} />
    <Route path="/editor" element={<UnifiedEditor />} />
    <Route path="/editor/hud" element={<HUDEditor />} />
    <Route path="/editor/territories" element={<TerritoryEditor />} />
  </Routes>
);

const App = () => {
  const [layoutsLoaded, setLayoutsLoaded] = useState(false);

  useEffect(() => {
    loadThemeLayouts().then(() => setLayoutsLoaded(true));
  }, []);

  if (!layoutsLoaded) {
    return <div className="w-screen h-screen flex items-center justify-center bg-zinc-950 text-amber-500 font-bold">Chargement des thèmes...</div>;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router>
          <AppRoutes />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
export { AppRoutes };
