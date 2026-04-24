import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { THEMES, getTheme, saveThemeLayoutLocal, clearThemeLayoutLocal } from '../data/themes';
import { exportJson, importJson } from '../lib/exportHelpers';

export default function HUDEditor() {
  const navigate = useNavigate();
  const [themeId, setThemeId] = useState(Object.keys(THEMES)[0]);
  const theme = getTheme(themeId);

  // Clone layout so we can edit it without mutating the original reference right away
  const [layout, setLayout] = useState(JSON.parse(JSON.stringify(theme.layout)));
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const isDragging = useRef(false);
  const isResizing = useRef(false);
  const dragStartInfo = useRef({ startX: 0, startY: 0, initBoxX: 0, initBoxY: 0, initBoxW: 0, initBoxH: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Snapshot-based undo: push current layout before any edit.
  const pushHistory = (l: any) => {
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, JSON.parse(JSON.stringify(l))].slice(-40);
    });
    setHistoryIndex(i => Math.min(i + 1, 39));
  };

  const undo = () => {
    if (historyIndex <= 0) return;
    const newIdx = historyIndex - 1;
    setLayout(JSON.parse(JSON.stringify(history[newIdx])));
    setHistoryIndex(newIdx);
  };

  const snap = (v: number) => snapToGrid ? Math.round(v / 10) * 10 : Math.round(v);

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newThemeId = e.target.value;
    setThemeId(newThemeId);
    setSelectedZone(null);
  };

  const getPreviewLabel = (zoneName: string) => {
    if (zoneName.startsWith('action_')) {
      const action = zoneName.replace('action_', '').toUpperCase();
      const icons: Record<string, string> = { ASSAUT: '⚔️', PRODUCTION: '📦', ECHANGE: '🤝', ALLIANCE: '🤝', PAIX: '🕊️', FIN_TOUR: '⏭️' };
      return `${icons[action] || '▶️'} ${action}`;
    }
    if (zoneName.startsWith('faction_')) return `🛡️ Faction ${zoneName.split('_')[1]}`;
    if (zoneName === 'res_or') return '💰 Argent';
    if (zoneName === 'res_soldat') return '⚔️ Soldats';
    if (zoneName === 'res_eau') return '💧 Eau';
    if (zoneName === 'res_nourriture') return '🌾 Nourriture';
    if (zoneName === 'topBar_tour') return '⌛ Tour';
    if (zoneName === 'topBar_faction') return '🛡️ Faction (Joueur)';
    if (zoneName === 'topBar_settings') return '⚙️';
    if (zoneName === 'relation') return '🤝 Relations';
    if (zoneName === 'journal') return '📜 Journal de Guerre';
    if (zoneName === 'map') return '🗺️ Carte du Monde';
    return zoneName;
  };

  React.useEffect(() => {
    const fetchLayout = async () => {
      // 1. localStorage first (works in web and packaged Electron)
      try {
        if (typeof window !== 'undefined') {
          const raw = window.localStorage.getItem(`conquistador_layout_${themeId}`);
          if (raw) {
            const stored = JSON.parse(raw);
            if (stored && stored.zones) {
              setLayout(stored);
              return;
            }
          }
        }
      } catch { /* ignore */ }

      // 2. Packaged Electron : no server → fall back to default layout
      if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
        setLayout(JSON.parse(JSON.stringify(getTheme(themeId).layout)));
        return;
      }

      // 3. Web dev : try server
      try {
        const response = await fetch(`/themes/${themeId}/layout.json`);
        if (response.ok) {
          const customLayout = await response.json();
          setLayout(customLayout);
          return;
        }
      } catch { /* ignore */ }

      setLayout(JSON.parse(JSON.stringify(getTheme(themeId).layout)));
    };
    fetchLayout();
  }, [themeId]);

  const handlePointerDown = (e: React.PointerEvent, zoneName: string, resize: boolean = false) => {
    e.stopPropagation();
    setSelectedZone(zoneName);
    dragStartInfo.current = {
      startX: e.clientX,
      startY: e.clientY,
      initBoxX: layout.zones[zoneName].x,
      initBoxY: layout.zones[zoneName].y,
      initBoxW: layout.zones[zoneName].width,
      initBoxH: layout.zones[zoneName].height,
    };
    if (resize) {
      isResizing.current = true;
    } else {
      isDragging.current = true;
    }
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!selectedZone || !containerRef.current) return;
    if (!isDragging.current && !isResizing.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const scaleX = layout.sourceResolution.width / rect.width;
    const scaleY = layout.sourceResolution.height / rect.height;

    const dx = (e.clientX - dragStartInfo.current.startX) * scaleX;
    const dy = (e.clientY - dragStartInfo.current.startY) * scaleY;

    setLayout((prev: any) => {
      const updated = { ...prev, zones: { ...prev.zones } };
      const zone = { ...updated.zones[selectedZone] };

      if (isDragging.current) {
        zone.x = snap(dragStartInfo.current.initBoxX + dx);
        zone.y = snap(dragStartInfo.current.initBoxY + dy);
      } else if (isResizing.current) {
        zone.width = Math.max(10, snap(dragStartInfo.current.initBoxW + dx));
        zone.height = Math.max(10, snap(dragStartInfo.current.initBoxH + dy));
      }

      updated.zones[selectedZone] = zone;
      return updated;
    });
  };

  // Keyboard nudge for selected zone
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedZone) return;
      const step = e.shiftKey ? 10 : 1;
      let dx = 0, dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); return; }
      else return;
      e.preventDefault();
      setLayout((prev: any) => {
        const updated = { ...prev, zones: { ...prev.zones } };
        const z = { ...updated.zones[selectedZone] };
        z.x += dx;
        z.y += dy;
        updated.zones[selectedZone] = z;
        return updated;
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedZone, historyIndex]);

  const updateZoneField = (field: 'x' | 'y' | 'width' | 'height' | 'zIndex', value: number) => {
    if (!selectedZone) return;
    pushHistory(layout);
    setLayout((prev: any) => {
      const updated = { ...prev, zones: { ...prev.zones } };
      const z = { ...updated.zones[selectedZone] };
      z[field] = value;
      updated.zones[selectedZone] = z;
      return updated;
    });
  };

  const resetZone = () => {
    if (!selectedZone) return;
    pushHistory(layout);
    const defaultLayoutData = getTheme(themeId).layout;
    if (defaultLayoutData.zones[selectedZone]) {
      setLayout((prev: any) => ({
        ...prev,
        zones: { ...prev.zones, [selectedZone]: JSON.parse(JSON.stringify(defaultLayoutData.zones[selectedZone])) }
      }));
    }
  };

  const toggleZoneVisible = (v: boolean) => {
    if (!selectedZone) return;
    pushHistory(layout);
    setLayout((prev: any) => ({
      ...prev,
      zones: { ...prev.zones, [selectedZone]: { ...prev.zones[selectedZone], invisible: v } }
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    isResizing.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const exportLayout = async () => {
    // 1. Always persist to localStorage — works in web AND packaged Electron.
    saveThemeLayoutLocal(themeId, layout);

    // 2. Additionally try the dev-server POST (vite plugin writes the JSON to disk).
    //    Silently ignored under file:// or in the packaged build.
    if (typeof window !== 'undefined' && window.location.protocol !== 'file:') {
      try {
        const response = await fetch('/api/save-layout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ themeId, layout })
        });
        if (response.ok) {
          alert(`Layout sauvegardé (localStorage + public/themes/${themeId}/layout.json).`);
          return;
        }
      } catch {
        // fall through to localStorage-only notice
      }
    }

    alert(`Layout sauvegardé dans le navigateur (localStorage). Le HUD customisé s'appliquera aussitôt, y compris dans le .exe portable.`);
  };

  // Export the current layout as a stand-alone JSON file. Uses the native
  // save dialog under Electron and remembers the chosen folder so the next
  // export defaults to the same location (B7/B15).
  const exportLayoutToFile = async () => {
    const result = await exportJson('hud', `conquistador-hud-${themeId}`, { themeId, layout });
    if (result.ok) {
      alert(result.path ? `Layout exporté vers :\n${result.path}` : 'Layout téléchargé.');
    } else if (result.reason && result.reason !== 'cancelled') {
      alert(`Échec export : ${result.reason}`);
    }
  };

  const importLayoutFromFile = async () => {
    const result = await importJson<{ themeId: string; layout: any }>('hud');
    if (!result.ok) {
      if (result.reason && result.reason !== 'cancelled') {
        alert(`Échec import : ${result.reason}`);
      }
      return;
    }
    if (!result.data || !result.data.layout || !result.data.layout.zones) {
      alert('Fichier importé invalide : aucune zone HUD détectée.');
      return;
    }
    setLayout(JSON.parse(JSON.stringify(result.data.layout)));
    alert(`Layout importé depuis :\n${result.path}`);
  };

  const resetLayoutToDefault = () => {
    if (!confirm('Réinitialiser le layout au défaut pour ce thème ?')) return;
    clearThemeLayoutLocal(themeId);
    const fresh = JSON.parse(JSON.stringify(getTheme(themeId).layout));
    setLayout(fresh);
    setSelectedZone(null);
  };

  // Helper to map pixel layout coordinates to percentages for rendering in the scalable container
  const getZoneStyle = (zoneName: string) => {
    const zone = layout.zones[zoneName];
    return {
      position: 'absolute' as const,
      left: `${(zone.x / layout.sourceResolution.width) * 100}%`,
      top: `${(zone.y / layout.sourceResolution.height) * 100}%`,
      width: `${(zone.width / layout.sourceResolution.width) * 100}%`,
      height: `${(zone.height / layout.sourceResolution.height) * 100}%`,
      zIndex: zone.zIndex || 20,
    };
  };

  return (
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-zinc-900 text-white font-sans">
      {/* Deprecation banner — this stand-alone HUD editor is superseded by the
           unified editor at `/editor`. The legacy route is kept temporarily so
           bookmarks still work, but new development happens in UnifiedEditor. */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-2 bg-amber-900/30 border-b border-amber-500/40 text-amber-200 text-xs">
        <span>
          ⚠ Éditeur HUD <strong>legacy</strong> — remplacé par l'<button
            className="underline font-black hover:text-amber-100"
            onClick={() => navigate('/editor')}
          >Éditeur unifié</button>. Utilisé uniquement pour compatibilité, sera retiré.
        </span>
        <button
          onClick={() => navigate('/editor')}
          className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-black font-black uppercase tracking-widest text-[10px]"
        >
          Aller à /editor
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">

      {/* Sidebar Tools */}
      <div className="w-80 bg-zinc-950 border-r border-zinc-800 p-6 flex flex-col h-full z-50">
        <h1 className="text-xl font-bold mb-6 text-amber-500 uppercase tracking-widest">HUD Editor</h1>
        
        <div className="space-y-4 flex-1 overflow-y-auto pr-2">
          <div>
            <label className="text-xs text-zinc-500 uppercase">Thème Actif</label>
            <select 
              className="w-full mt-1 bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-white focus:outline-none focus:border-amber-500"
              value={themeId}
              onChange={handleThemeChange}
            >
              {Object.keys(THEMES).map(id => (
                <option key={id} value={id}>{THEMES[id].name}</option>
              ))}
            </select>
          </div>

          <div className="my-4 h-px bg-zinc-800" />

          <div>
            <h2 className="text-sm font-bold text-zinc-300 mb-2">Modules</h2>
            <div className="space-y-2">
              {Object.keys(layout.zones).map(zoneName => (
                <div 
                  key={zoneName} 
                  className={`p-2 rounded cursor-pointer border ${selectedZone === zoneName ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'}`}
                  onClick={() => setSelectedZone(zoneName)}
                >
                  <span className="text-sm">{zoneName}</span>
                </div>
              ))}
            </div>
          </div>

          {selectedZone && layout.zones[selectedZone] && (
            <div className="mt-6 p-4 bg-zinc-900 rounded border border-amber-500/30">
              <h3 className="text-xs font-bold text-amber-500 mb-3 uppercase">{selectedZone} Props</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <label className="flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
                  <span>X</span>
                  <input
                    type="number"
                    value={layout.zones[selectedZone].x}
                    onChange={(e) => updateZoneField('x', parseInt(e.target.value) || 0)}
                    className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </label>
                <label className="flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
                  <span>Y</span>
                  <input
                    type="number"
                    value={layout.zones[selectedZone].y}
                    onChange={(e) => updateZoneField('y', parseInt(e.target.value) || 0)}
                    className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </label>
                <label className="flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
                  <span>W</span>
                  <input
                    type="number"
                    min={10}
                    value={layout.zones[selectedZone].width}
                    onChange={(e) => updateZoneField('width', Math.max(10, parseInt(e.target.value) || 10))}
                    className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </label>
                <label className="flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
                  <span>H</span>
                  <input
                    type="number"
                    min={10}
                    value={layout.zones[selectedZone].height}
                    onChange={(e) => updateZoneField('height', Math.max(10, parseInt(e.target.value) || 10))}
                    className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </label>
                <label className="col-span-2 flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
                  <span>z-Index</span>
                  <input
                    type="number"
                    value={layout.zones[selectedZone].zIndex ?? 20}
                    onChange={(e) => updateZoneField('zIndex', parseInt(e.target.value) || 20)}
                    className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </label>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800 space-y-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!layout.zones[selectedZone].invisible}
                    onChange={(e) => toggleZoneVisible(e.target.checked)}
                    className="rounded border-zinc-700 text-amber-500 focus:ring-amber-500 bg-zinc-900"
                  />
                  <span className="text-sm text-zinc-300">Masquer le contenu visuel</span>
                </label>
                <p className="text-[10px] text-zinc-500 leading-tight">Le bouton restera cliquable, idéal si l'image de fond inclut déjà le texte/icône.</p>

                <button
                  onClick={resetZone}
                  className="w-full py-1.5 text-xs font-bold uppercase tracking-widest bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300"
                >
                  Réinitialiser la zone
                </button>

                <p className="text-[10px] text-zinc-500 leading-tight">
                  ↑↓←→ : déplacer (Shift = +10).<br/>
                  Ctrl+Z : annuler.
                </p>
              </div>
            </div>
          )}

          <div className="pt-2 space-y-2">
            <label className="flex items-center space-x-2 cursor-pointer text-xs">
              <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} className="bg-zinc-900 border-zinc-700" />
              <span className="text-zinc-300">Afficher la grille</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer text-xs">
              <input type="checkbox" checked={snapToGrid} onChange={e => setSnapToGrid(e.target.checked)} className="bg-zinc-900 border-zinc-700" />
              <span className="text-zinc-300">Accrochage grille (10 px)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer text-xs">
              <input type="checkbox" checked={previewMode} onChange={e => setPreviewMode(e.target.checked)} className="bg-zinc-900 border-zinc-700" />
              <span className="text-zinc-300">Mode aperçu (pas d'overlays)</span>
            </label>
          </div>
        </div>

        <div className="pt-4 space-y-2 mt-auto">
          <button
            onClick={exportLayout}
            className="w-full py-2 bg-amber-600 hover:bg-amber-500 rounded text-sm font-bold shadow-[0_0_15px_rgba(245,158,11,0.2)]"
          >
            Sauvegarder
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={exportLayoutToFile}
              className="py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-500/60 rounded text-[11px] font-black uppercase tracking-widest text-zinc-300"
              title="Exporter le layout dans un fichier .json"
            >
              Exporter…
            </button>
            <button
              onClick={importLayoutFromFile}
              className="py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-500/60 rounded text-[11px] font-black uppercase tracking-widest text-zinc-300"
              title="Importer un layout .json"
            >
              Importer…
            </button>
          </div>
          <button
            onClick={resetLayoutToDefault}
            className="w-full py-1.5 bg-zinc-900 border border-zinc-700 hover:border-red-500/50 rounded text-[11px] font-black uppercase tracking-widest text-zinc-400 hover:text-red-300"
          >
            Réinitialiser au défaut
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-sm font-bold"
          >
            Retour au Menu
          </button>
          <p className="text-[9px] text-zinc-500 italic text-center leading-tight pt-1">
            La sauvegarde est locale (navigateur / .exe). Elle persiste entre les sessions.
          </p>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative flex items-center justify-center p-8 bg-zinc-900" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #3f3f46 1px, transparent 0)', backgroundSize: '24px 24px' }}>
        
        {/* Editor Container (16:9) */}
        <div 
          ref={containerRef}
          className="relative shadow-2xl bg-black overflow-hidden ring-1 ring-zinc-700"
          style={{ 
            width: 'min(100%, calc(100vh * 1.7777))', 
            aspectRatio: '16/9',
            backgroundImage: theme.assets.hudImage ? `url(${theme.assets.hudImage})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Grid overlay */}
          {showGrid && !previewMode && (
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage:
                  `linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)`,
                backgroundSize: `calc(100% / ${layout.sourceResolution.width / 100}) calc(100% / ${layout.sourceResolution.height / 100})`,
              }}
            />
          )}

          {!previewMode && Object.keys(layout.zones).map(zoneName => {
            const isSelected = selectedZone === zoneName;
            return (
              <div
                key={zoneName}
                style={getZoneStyle(zoneName)}
                className={`group absolute cursor-move flex items-center justify-center border-2 transition-colors
                  ${isSelected ? 'border-amber-500 bg-amber-500/20 z-50 shadow-[0_0_20px_rgba(245,158,11,0.5)]' : 'border-blue-500/50 bg-blue-500/10 hover:border-blue-400 hover:bg-blue-400/20'}`}
                onPointerDown={(e) => { pushHistory(layout); handlePointerDown(e, zoneName, false); }}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
              >
                <div className="flex flex-col items-center pointer-events-none select-none drop-shadow-md text-center">
                  <span className="font-mono text-xs font-bold text-white/50 mb-1">{zoneName}</span>
                  <span className="font-bold text-sm tracking-wider">{getPreviewLabel(zoneName)}</span>
                  {layout.zones[zoneName].invisible && (
                    <span className="text-[10px] font-bold text-red-400 mt-1 uppercase border border-red-400/50 px-1 rounded bg-red-400/10">Contenu Masqué</span>
                  )}
                </div>

                {/* Resize Handle */}
                {isSelected && (
                  <div
                    className="absolute bottom-0 right-0 w-4 h-4 bg-amber-500 cursor-nwse-resize rounded-tl-sm"
                    onPointerDown={(e) => { pushHistory(layout); handlePointerDown(e, zoneName, true); }}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                  />
                )}
              </div>
            );
          })}
        </div>

      </div>
      </div>
    </div>
  );
}
