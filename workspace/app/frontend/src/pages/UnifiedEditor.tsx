import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Home, Image as ImageIcon, Layout, Map as MapIcon, Save, RotateCcw,
  Eye, EyeOff, Grid, Undo2, Plus, Trash2,
} from 'lucide-react';
import { THEMES, getTheme, saveThemeLayoutLocal, clearThemeLayoutLocal, applyLayoutLive } from '../data/themes';
import { exportJson, importJson } from '../lib/exportHelpers';
import { flushBridgeNow } from '../lib/sharedStorage';
import { generateTerritories } from '../data/territories';
import {
  loadThemeMapConfig, resolveMapImageUrl, territoriesFromNathanConfig, saveThemeMapConfigLocal, saveThemeMapConfigPersistent, toNathanConfig,
  getMapBackgroundTransform, repairMapBackgroundTransform, DEFAULT_MAP_BG_TRANSFORM,
  getMapBackgroundStyle,
} from '../data/mapConfig';
import { Territory } from '../models/types';
import { TerrainType, StrategicValue } from '../models/enums';

/**
 * Unified Editor v2 — single 16:9 canvas aligned with GameScreen, so
 * placement in the editor = placement at runtime. One preview, three
 * toolsets (HUD zones / Territories / Map background).
 *
 * Source grid : 1920 × 1080 (same as theme.layout.sourceResolution).
 */

export type Tab = 'hud' | 'territories' | 'map';

const SOURCE_W = 1920;
const SOURCE_H = 1080;
const MAP_VIEW_W = 900; // territory SVG view
const MAP_VIEW_H = 700;

const MAP_XFORM_KEY = (themeId: string) => `conquistador_map_xform_${themeId}`;
const MAP_OVERRIDE_KEY = (themeId: string) => `conquistador_map_override_${themeId}`;
const BG_REMOVAL_KEY = (themeId: string) => `conquistador_map_bgremoval_${themeId}`;

type MapXform = {
  offsetXPct: number;   // 0..100
  offsetYPct: number;   // 0..100
  scale: number;        // 0.1..3
  rotation: number;     // deg
  visible: boolean;
  bgRemoval: 'none' | 'white' | 'black' | 'threshold';
  threshold: number;    // 0..1 for threshold mode
};

const defaultXform: MapXform = {
  offsetXPct: 0, offsetYPct: 0, scale: 1, rotation: 0, visible: true,
  bgRemoval: 'none', threshold: 0.5,
};

export default function UnifiedEditor() {
  const navigate = useNavigate();
  const [themeId, setThemeId] = useState<string>(() => {
    try { return localStorage.getItem('conquistador_theme_pref') || Object.keys(THEMES)[0]; } catch { return Object.keys(THEMES)[0]; }
  });
  const [tab, setTab] = useState<Tab>('hud');
  const [showHudImage, setShowHudImage] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showTerritories, setShowTerritories] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // --- HUD Layout state ---
  const [layout, setLayout] = useState<any>(() => JSON.parse(JSON.stringify(getTheme(themeId).layout)));
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const isDragging = useRef(false);
  const isResizing = useRef(false);
  const dragInfo = useRef({ startX: 0, startY: 0, initX: 0, initY: 0, initW: 0, initH: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // --- Territory state ---
  const [territories, setTerritories] = useState<Territory[]>(() => generateTerritories('SMALL'));
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string | null>(null);

  // --- Map image + transforms ---
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const [customOverride, setCustomOverride] = useState<string | null>(() => {
    try { return localStorage.getItem(MAP_OVERRIDE_KEY(themeId)); } catch { return null; }
  });
  const [xform, setXform] = useState<MapXform>(() => {
    try {
      const raw = localStorage.getItem(MAP_XFORM_KEY(themeId));
      if (raw) return { ...defaultXform, ...JSON.parse(raw) };
    } catch { /* ignore */ }
    return { ...defaultXform };
  });

  useEffect(() => {
    try { localStorage.setItem(MAP_XFORM_KEY(themeId), JSON.stringify(xform)); } catch { /* ignore */ }
  }, [xform, themeId]);

  // Reload layout + territories + map on theme change
  useEffect(() => {
    setLayout(JSON.parse(JSON.stringify(getTheme(themeId).layout)));
    try {
      const storedLayout = localStorage.getItem(`conquistador_layout_${themeId}`);
      if (storedLayout) {
        const parsed = JSON.parse(storedLayout);
        if (parsed?.zones) setLayout(parsed);
      }
    } catch { /* ignore */ }

    const stored = (() => { try { return localStorage.getItem(MAP_OVERRIDE_KEY(themeId)); } catch { return null; } })();
    setCustomOverride(stored);

    let cancelled = false;
    (async () => {
      const cfg = await loadThemeMapConfig(themeId);
      if (cancelled) return;
      const url = (stored || resolveMapImageUrl(themeId, cfg) || getTheme(themeId).assets.backgroundTexture || null);
      setMapUrl(url);
      if (cfg && Array.isArray(cfg.territories) && cfg.territories.length > 0) {
        setTerritories(territoriesFromNathanConfig(cfg));
      } else {
        setTerritories(generateTerritories('SMALL'));
      }
      // Background transform : prefer the value persisted in the map
      // config (single source of truth shared with the runtime), fall
      // back to the legacy localStorage key for layouts that predate
      // this consolidation.
      const persistedBg = cfg?.settings?.background;
      if (persistedBg) {
        const repaired = repairMapBackgroundTransform(persistedBg);
        // Existing xform widens MapXform with bgRemoval/threshold so we
        // merge instead of replacing, keeping editor-only fields intact.
        setXform(prev => ({ ...prev, ...repaired }));
        return;
      }
      try {
        const raw = localStorage.getItem(MAP_XFORM_KEY(themeId));
        if (raw) {
          setXform(prev => ({ ...prev, ...JSON.parse(raw) }));
          return;
        }
      } catch { /* ignore */ }
      setXform(prev => ({ ...prev, ...DEFAULT_MAP_BG_TRANSFORM }));
    })();
    return () => { cancelled = true; };
  }, [themeId]);

  // --- HUD editing helpers ---
  const pushHist = (l: any) => {
    setHistory(prev => {
      const trimmed = prev.slice(0, histIdx + 1);
      return [...trimmed, JSON.parse(JSON.stringify(l))].slice(-40);
    });
    setHistIdx(i => Math.min(i + 1, 39));
  };
  const undo = () => {
    if (histIdx <= 0) return;
    const i = histIdx - 1;
    setLayout(JSON.parse(JSON.stringify(history[i])));
    setHistIdx(i);
  };

  const zoneToStyle = (zone: any): React.CSSProperties => ({
    position: 'absolute',
    left: `${(zone.x / SOURCE_W) * 100}%`,
    top: `${(zone.y / SOURCE_H) * 100}%`,
    width: `${(zone.width / SOURCE_W) * 100}%`,
    height: `${(zone.height / SOURCE_H) * 100}%`,
    zIndex: zone.zIndex || 20,
  });

  const onZonePointerDown = (e: React.PointerEvent, name: string, resize = false) => {
    if (tab !== 'hud') return;
    e.stopPropagation();
    setSelectedZone(name);
    const z = layout.zones[name];
    dragInfo.current = { startX: e.clientX, startY: e.clientY, initX: z.x, initY: z.y, initW: z.width, initH: z.height };
    if (resize) isResizing.current = true; else isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onCanvasPointerMove = (e: React.PointerEvent) => {
    if (tab !== 'hud' || !selectedZone || !canvasRef.current) return;
    if (!isDragging.current && !isResizing.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = SOURCE_W / rect.width;
    const sy = SOURCE_H / rect.height;
    const dx = (e.clientX - dragInfo.current.startX) * sx;
    const dy = (e.clientY - dragInfo.current.startY) * sy;
    setLayout((prev: any) => {
      const out = { ...prev, zones: { ...prev.zones } };
      const z = { ...out.zones[selectedZone] };
      if (isDragging.current) {
        z.x = Math.round(dragInfo.current.initX + dx);
        z.y = Math.round(dragInfo.current.initY + dy);
      } else {
        z.width = Math.max(10, Math.round(dragInfo.current.initW + dx));
        z.height = Math.max(10, Math.round(dragInfo.current.initH + dy));
      }
      out.zones[selectedZone] = z;
      return out;
    });
  };
  const onCanvasPointerUp = (e: React.PointerEvent) => {
    if (isDragging.current || isResizing.current) pushHist(layout);
    isDragging.current = false;
    isResizing.current = false;
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* ignore */ }
  };

  /**
   * "Définir comme HUD actif" — persists the current layout to localStorage,
   * mirrors it to userData via the Electron IPC bridge, AWAITS the IPC
   * round-trip, then patches the live `THEMES[themeId].layout` so the
   * running game (and the next .exe launch) both consume the new HUD.
   * This replaces the previous "Sauvegarder" which only wrote localStorage
   * and could be lost if the .exe was closed before the IPC write flushed.
   */
  const saveLayout = async () => {
    saveThemeLayoutLocal(themeId, layout);
    try { await flushBridgeNow(); } catch { /* best effort */ }
    applyLayoutLive(themeId, layout);
    alert(`HUD "${getTheme(themeId).name}" défini comme configuration active. Il sera rechargé au prochain lancement du .exe.`);
  };

  // Disk export of the current HUD layout. Reuses the central export helper
  // so the OS dialog defaults to the last-used folder (B7/B15).
  const exportLayoutToFile = async () => {
    const result = await exportJson('hud', `conquistador-hud-${themeId}`, { themeId, layout });
    if (result.ok) {
      alert(result.path ? `Layout HUD exporté vers :\n${result.path}` : 'Layout téléchargé.');
    } else if (result.reason && result.reason !== 'cancelled') {
      alert(`Échec export HUD : ${result.reason}`);
    }
  };
  const importLayoutFromFile = async () => {
    const result = await importJson<{ themeId: string; layout: any }>('hud');
    if (!result.ok) {
      if (result.reason && result.reason !== 'cancelled') alert(`Échec import HUD : ${result.reason}`);
      return;
    }
    if (!result.data?.layout?.zones) {
      alert('Fichier importé invalide : aucune zone HUD détectée.');
      return;
    }
    setLayout(JSON.parse(JSON.stringify(result.data.layout)));
    alert(`Layout HUD importé depuis :\n${result.path}`);
  };
  const resetLayout = () => {
    if (!confirm('Réinitialiser le layout HUD pour ce thème ?')) return;
    clearThemeLayoutLocal(themeId);
    setLayout(JSON.parse(JSON.stringify(getTheme(themeId).layout)));
  };

  // --- Map upload + controls ---
  const onMapUpload = (file: File) => {
    const r = new FileReader();
    r.onload = () => {
      const data = String(r.result);
      try { localStorage.setItem(MAP_OVERRIDE_KEY(themeId), data); } catch { /* ignore quota */ }
      setCustomOverride(data);
      setMapUrl(data);
    };
    r.readAsDataURL(file);
  };
  const clearMapOverride = () => {
    try { localStorage.removeItem(MAP_OVERRIDE_KEY(themeId)); } catch { /* ignore */ }
    setCustomOverride(null);
    (async () => {
      const cfg = await loadThemeMapConfig(themeId);
      setMapUrl(resolveMapImageUrl(themeId, cfg) || getTheme(themeId).assets.backgroundTexture || null);
    })();
  };

  // --- Territory editing ---
  const addTerritory = () => {
    const nums = territories.map(t => parseInt(t.id.replace(/^t/, ''), 10)).filter(n => !isNaN(n));
    const next = nums.length ? Math.max(...nums) + 1 : 1;
    const id = `t${String(next).padStart(2, '0')}`;
    setTerritories(prev => [...prev, {
      id, name: `Nouveau ${id}`, region: 'centre', type: TerrainType.PLAINE,
      waterSources: 1, maxHabitants: 30, defenseBonus: 0, strategicValue: StrategicValue.MOYENNE,
      neighbors: [], description: '', position: { x: 450, y: 350 },
      svgPolygon: '430,330 470,330 470,370 430,370',
      ownerId: null, isCapital: false, buildings: [], habitants: 10, soldats: 5, fermiers: 0,
      sabotaged: false, sabotageRemaining: 0, productionBonus: false,
    }]);
  };
  const deleteTerritory = (id: string) => {
    setTerritories(prev => prev.filter(t => t.id !== id));
    if (selectedTerritoryId === id) setSelectedTerritoryId(null);
  };
  // Duplicate the current selection. Polygon and position are offset by
  // (+24, +24) so the copy doesn't sit exactly on top of the source. The
  // new id is auto-generated from the highest existing `tNN` index.
  const duplicateTerritory = (id: string) => {
    const src = territories.find(t => t.id === id);
    if (!src) return;
    const nums = territories.map(t => parseInt(t.id.replace(/^t/, ''), 10)).filter(n => !isNaN(n));
    const nextNum = nums.length ? Math.max(...nums) + 1 : 1;
    const newId = `t${String(nextNum).padStart(2, '0')}`;
    const offsetPolygon = (poly?: string) => {
      if (!poly) return poly;
      return poly.trim().split(/\s+/).map(pair => {
        const [x, y] = pair.split(',').map(Number);
        return `${(x || 0) + 24},${(y || 0) + 24}`;
      }).join(' ');
    };
    const copy = {
      ...src,
      id: newId,
      name: `${src.name} (copie)`,
      isCapital: false,
      ownerId: null,
      habitants: 10,
      soldats: 0,
      fermiers: 0,
      position: { x: src.position.x + 24, y: src.position.y + 24 },
      svgPolygon: offsetPolygon(src.svgPolygon),
      svgPath: undefined, // path duplication non triviale ; on retombe sur polygone
      neighbors: [],      // les voisins doivent être re-déclarés manuellement
    };
    setTerritories(prev => [...prev, copy]);
    setSelectedTerritoryId(newId);
  };
  const toggleTerritoryVisible = (id: string) => {
    setTerritories(prev => prev.map(t => t.id === id ? { ...t, visible: t.visible === false ? true : false } : t));
  };
  const patchTerritory = (id: string, patch: Partial<Territory>) => {
    setTerritories(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  };
  const saveTerritories = async () => {
    const themeMapImage = getTheme(themeId).assets.backgroundTexture || undefined;
    // Embed the current background transform (offset, scale, rotation,
    // visibility) inside the config so the runtime GameMap can render
    // the image with the exact same parameters as the editor preview.
    const settings = {
      source: 'UnifiedEditor',
      background: repairMapBackgroundTransform({
        offsetXPct: xform.offsetXPct,
        offsetYPct: xform.offsetYPct,
        scale: xform.scale,
        rotation: xform.rotation,
        visible: xform.visible,
      }),
    };
    const cfg = toNathanConfig(territories, themeMapImage, settings);
    try {
      // Persist as the active default : writes localStorage, flushes the
      // Electron IPC mirror, patches the in-memory live config, and
      // dispatches `mapconfig:active_changed` so the map re-renders.
      await saveThemeMapConfigPersistent(themeId, cfg);
      alert(`Territoires + fond de carte sauvegardés et définis comme configuration active du thème "${getTheme(themeId).name}". Position, zoom et image seront rechargés au prochain lancement du .exe.`);
    } catch (e) {
      console.warn('[UnifiedEditor] saveThemeMapConfigPersistent failed, falling back to localStorage-only', e);
      saveThemeMapConfigLocal(themeId, cfg);
      alert('Territoires sauvegardés (localStorage uniquement, mirror Electron indisponible).');
    }
  };

  /**
   * Persist ONLY the background transform (image source, offset, scale,
   * rotation, visibility) as the active map config, without forcing the
   * user to also save unrelated territory edits. Loads any existing cfg
   * first so persisted territory shapes / settings are preserved ; only
   * the `settings.background` block is rewritten with the current xform.
   * Falls back to building a minimal cfg from the in-memory territories
   * if no persisted cfg exists yet (fresh theme).
   */
  const saveBackgroundActive = async () => {
    const themeMapImage = customOverride || getTheme(themeId).assets.backgroundTexture || undefined;
    let existingCfg = null as Awaited<ReturnType<typeof loadThemeMapConfig>>;
    try { existingCfg = await loadThemeMapConfig(themeId); } catch { existingCfg = null; }
    const cfg = existingCfg
      ? {
          ...existingCfg,
          mapImage: existingCfg.mapImage || themeMapImage,
          settings: {
            ...(existingCfg.settings || {}),
            source: 'UnifiedEditor:bgOnly',
            background: repairMapBackgroundTransform({
              offsetXPct: xform.offsetXPct,
              offsetYPct: xform.offsetYPct,
              scale: xform.scale,
              rotation: xform.rotation,
              visible: xform.visible,
            }),
          },
        }
      : toNathanConfig(territories, themeMapImage, {
          source: 'UnifiedEditor:bgOnly',
          background: repairMapBackgroundTransform({
            offsetXPct: xform.offsetXPct,
            offsetYPct: xform.offsetYPct,
            scale: xform.scale,
            rotation: xform.rotation,
            visible: xform.visible,
          }),
        });
    try {
      await saveThemeMapConfigPersistent(themeId, cfg);
      alert(`Fond de carte (image, zoom ${xform.scale.toFixed(2)}×, offset ${xform.offsetXPct.toFixed(0)}/${xform.offsetYPct.toFixed(0)}%) défini comme configuration active du thème "${getTheme(themeId).name}". Rechargé au prochain lancement.`);
    } catch (e) {
      console.warn('[UnifiedEditor] saveBackgroundActive failed', e);
      saveThemeMapConfigLocal(themeId, cfg as any);
      alert('Fond sauvegardé (localStorage uniquement, mirror Electron indisponible).');
    }
  };

  const exportTerritoriesToFile = async () => {
    const themeMapImage = getTheme(themeId).assets.backgroundTexture || undefined;
    const cfg = toNathanConfig(territories, themeMapImage, { source: 'UnifiedEditor' });
    const result = await exportJson('territory', `conquistador-territories-${themeId}`, { themeId, cfg });
    if (result.ok) {
      alert(result.path ? `Territoires exportés vers :\n${result.path}` : 'Territoires téléchargés.');
    } else if (result.reason && result.reason !== 'cancelled') {
      alert(`Échec export territoires : ${result.reason}`);
    }
  };
  const importTerritoriesFromFile = async () => {
    const result = await importJson<{ themeId: string; cfg: any }>('territory');
    if (!result.ok) {
      if (result.reason && result.reason !== 'cancelled') alert(`Échec import territoires : ${result.reason}`);
      return;
    }
    const cfg = result.data?.cfg;
    if (!cfg || !Array.isArray(cfg.territories)) {
      alert('Fichier importé invalide : aucune liste de territoires détectée.');
      return;
    }
    setTerritories(territoriesFromNathanConfig(cfg));
    alert(`Territoires importés depuis :\n${result.path}`);
  };

  // SVG filter for bg removal (CSS filters won't do chroma-key; use svg filter)
  const filterId = `bg-removal-${themeId}`;
  const mapFilterCss = xform.bgRemoval === 'none' ? undefined : `url(#${filterId})`;

  return (
    <div className="w-screen h-screen overflow-hidden bg-zinc-950 text-white flex flex-col font-sans">
      {/* TOP BAR */}
      <header className="shrink-0 flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className="flex items-center gap-1 text-zinc-400 hover:text-white text-xs font-bold">
            <ChevronLeft className="w-4 h-4" /> Accueil
          </button>
          <span className="text-zinc-700">•</span>
          <h1 className="text-base font-black tracking-widest uppercase text-amber-300">Éditeur unifié</h1>
        </div>

        <div className="flex items-center gap-1 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800">
          <TabBtn active={tab === 'hud'} onClick={() => setTab('hud')} icon={<Layout className="w-4 h-4" />} label="HUD" />
          <TabBtn active={tab === 'territories'} onClick={() => setTab('territories')} icon={<MapIcon className="w-4 h-4" />} label="Territoires" />
          <TabBtn active={tab === 'map'} onClick={() => setTab('map')} icon={<ImageIcon className="w-4 h-4" />} label="Carte" />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={themeId}
            onChange={(e) => { setThemeId(e.target.value); localStorage.setItem('conquistador_theme_pref', e.target.value); }}
            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs"
          >
            {Object.keys(THEMES).map(k => <option key={k} value={k}>{THEMES[k].name}</option>)}
          </select>
          <button onClick={() => setShowHudImage(v => !v)} title="Fond HUD" className={`p-1.5 rounded ${showHudImage ? 'bg-amber-600/30 text-amber-200' : 'bg-zinc-800 text-zinc-400'}`}><ImageIcon className="w-4 h-4" /></button>
          <button onClick={() => setShowZones(v => !v)} title="Zones HUD" className={`p-1.5 rounded ${showZones ? 'bg-amber-600/30 text-amber-200' : 'bg-zinc-800 text-zinc-400'}`}><Layout className="w-4 h-4" /></button>
          <button onClick={() => setShowTerritories(v => !v)} title="Territoires" className={`p-1.5 rounded ${showTerritories ? 'bg-amber-600/30 text-amber-200' : 'bg-zinc-800 text-zinc-400'}`}><MapIcon className="w-4 h-4" /></button>
          <button onClick={() => setShowGrid(v => !v)} title="Grille" className={`p-1.5 rounded ${showGrid ? 'bg-amber-600/30 text-amber-200' : 'bg-zinc-800 text-zinc-400'}`}><Grid className="w-4 h-4" /></button>
          <button onClick={() => navigate('/')} title="Accueil" className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"><Home className="w-4 h-4" /></button>
        </div>
      </header>

      {/* BODY : sidebar + canvas */}
      <div className="flex-1 flex overflow-hidden">
        {/* SIDEBAR */}
        <aside className="w-80 shrink-0 bg-zinc-950 border-r border-zinc-800 flex flex-col overflow-hidden">
          {tab === 'hud' && (
            <HudPanel
              layout={layout}
              setLayout={setLayout}
              selectedZone={selectedZone}
              setSelectedZone={setSelectedZone}
              saveLayout={saveLayout}
              resetLayout={resetLayout}
              undo={undo}
              pushHist={pushHist}
              exportToFile={exportLayoutToFile}
              importFromFile={importLayoutFromFile}
            />
          )}
          {tab === 'territories' && (
            <TerritoriesPanel
              territories={territories}
              selectedId={selectedTerritoryId}
              setSelectedId={setSelectedTerritoryId}
              add={addTerritory}
              remove={deleteTerritory}
              toggleVisible={toggleTerritoryVisible}
              patch={patchTerritory}
              save={saveTerritories}
              exportToFile={exportTerritoriesToFile}
              importFromFile={importTerritoriesFromFile}
              duplicate={duplicateTerritory}
            />
          )}
          {tab === 'map' && (
            <MapPanel
              xform={xform}
              setXform={setXform}
              mapUrl={mapUrl}
              customOverride={customOverride}
              onUpload={onMapUpload}
              clearOverride={clearMapOverride}
              saveBackground={saveBackgroundActive}
            />
          )}
        </aside>

        {/* CANVAS — same 16:9 grid as game */}
        <div className="flex-1 flex items-center justify-center p-4 overflow-hidden bg-[#0a0a0a]">
          <div
            ref={canvasRef}
            onPointerMove={onCanvasPointerMove}
            onPointerUp={onCanvasPointerUp}
            className="relative shadow-[0_0_40px_rgba(0,0,0,1)] overflow-hidden ring-1 ring-zinc-700"
            style={{
              width: 'min(100%, calc(100vh * 1.7777 - 8rem))',
              aspectRatio: '16/9',
              background: '#000',
              backgroundImage: showHudImage && getTheme(themeId).assets.hudImage
                ? `url(${getTheme(themeId).assets.hudImage})`
                : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* SVG FILTERS */}
            <svg width="0" height="0" style={{ position: 'absolute' }}>
              <defs>
                {/* Drop pixels whiter than threshold */}
                <filter id={filterId}>
                  {xform.bgRemoval === 'white' && (
                    <>
                      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 -1 -1 0 1" result="mask" />
                      <feComposite in="SourceGraphic" in2="mask" operator="in" />
                    </>
                  )}
                  {xform.bgRemoval === 'black' && (
                    <>
                      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 1 1 0 0" result="mask" />
                      <feComposite in="SourceGraphic" in2="mask" operator="in" />
                    </>
                  )}
                  {xform.bgRemoval === 'threshold' && (
                    <feComponentTransfer>
                      <feFuncA type="discrete" tableValues={`0 ${xform.threshold < 0.5 ? 0 : 1} 1`} />
                    </feComponentTransfer>
                  )}
                </filter>
              </defs>
            </svg>

            {/* MAP BACKGROUND (between HUD image and zones) — uses the
                 shared `getMapBackgroundStyle` helper so the editor
                 preview and the runtime `GameMap` produce byte-identical
                 transforms for the same persisted config. */}
            {xform.visible && mapUrl && (
              <img
                src={mapUrl}
                alt="Carte"
                className="select-none pointer-events-none"
                style={{
                  ...getMapBackgroundStyle({
                    offsetXPct: xform.offsetXPct,
                    offsetYPct: xform.offsetYPct,
                    scale: xform.scale,
                    rotation: xform.rotation,
                    visible: xform.visible,
                  }),
                  filter: mapFilterCss,
                  mixBlendMode: xform.bgRemoval === 'threshold' ? 'screen' : 'normal',
                  zIndex: 5,
                }}
              />
            )}

            {/* TERRITORY SVG LAYER + polygon editor when on territories tab */}
            {showTerritories && (
              <TerritorySvgLayer
                territories={territories}
                setTerritories={setTerritories}
                selectedId={selectedTerritoryId}
                setSelectedId={setSelectedTerritoryId}
                tab={tab}
              />
            )}

            {/* HUD ZONES OVERLAY */}
            {showZones && Object.keys(layout.zones).map(name => {
              const z = layout.zones[name];
              const isSel = selectedZone === name;
              return (
                <div
                  key={name}
                  style={zoneToStyle(z)}
                  onPointerDown={(e) => onZonePointerDown(e, name, false)}
                  className={`border-2 rounded-sm transition-colors
                    ${isSel ? 'border-amber-400 bg-amber-500/15' : 'border-blue-400/50 bg-blue-500/5 hover:border-blue-400 hover:bg-blue-500/10'}
                    ${z.invisible ? 'opacity-40 border-dashed' : ''}`}
                  title={name}
                >
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/80 px-1 py-0.5 bg-black/50 truncate">
                    {name}{z.invisible ? ' (masqué)' : ''}
                  </div>
                  {isSel && (
                    <div
                      onPointerDown={(e) => onZonePointerDown(e, name, true)}
                      className="absolute right-0 bottom-0 w-3 h-3 bg-amber-400 cursor-nwse-resize border border-black"
                    />
                  )}
                </div>
              );
            })}

            {/* GRID */}
            {showGrid && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 30 }}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <line key={`v${i}`} x1={`${(i + 1) * 10}%`} y1="0" x2={`${(i + 1) * 10}%`} y2="100%" stroke="rgba(255,255,255,0.06)" />
                ))}
                {Array.from({ length: 10 }).map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={`${(i + 1) * 10}%`} x2="100%" y2={`${(i + 1) * 10}%`} stroke="rgba(255,255,255,0.06)" />
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-widest transition
        ${active ? 'bg-amber-600 text-black shadow' : 'text-zinc-400 hover:text-white'}`}
    >
      {icon}{label}
    </button>
  );
}

/* ===================== HUD PANEL ===================== */
function HudPanel({ layout, setLayout, selectedZone, setSelectedZone, saveLayout, resetLayout, undo, pushHist, exportToFile, importFromFile }: any) {
  const updateField = (field: string, value: number | boolean | string) => {
    if (!selectedZone) return;
    pushHist(layout);
    setLayout((prev: any) => {
      const out = { ...prev, zones: { ...prev.zones } };
      out.zones[selectedZone] = { ...out.zones[selectedZone], [field]: value };
      return out;
    });
  };
  const zone = selectedZone ? layout.zones[selectedZone] : null;

  const duplicateZone = () => {
    if (!selectedZone) return;
    const base = layout.zones[selectedZone];
    const newName = `${selectedZone}_copy${Date.now() % 1000}`;
    pushHist(layout);
    setLayout((prev: any) => ({ ...prev, zones: { ...prev.zones, [newName]: { ...base, x: (base.x + 20), y: (base.y + 20) } } }));
    setSelectedZone(newName);
  };
  const deleteZone = () => {
    if (!selectedZone) return;
    if (!confirm(`Supprimer la zone "${selectedZone}" ?`)) return;
    pushHist(layout);
    setLayout((prev: any) => {
      const out = { ...prev, zones: { ...prev.zones } };
      delete out.zones[selectedZone];
      return out;
    });
    setSelectedZone(null);
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `layout_${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const importJson = (file: File) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result));
        if (parsed?.zones) {
          pushHist(layout);
          setLayout(parsed);
          alert('Layout importé.');
        } else alert('Fichier JSON invalide.');
      } catch (e) { alert(`Erreur d'import : ${e}`); }
    };
    r.readAsText(file);
  };
  const savePreset = () => {
    const name = prompt('Nom du preset ?', `preset_${Date.now() % 10000}`);
    if (!name) return;
    try {
      const map = JSON.parse(localStorage.getItem('conquistador_layout_presets') || '{}');
      map[name] = layout;
      localStorage.setItem('conquistador_layout_presets', JSON.stringify(map));
      alert(`Preset « ${name} » sauvegardé.`);
    } catch { /* ignore */ }
  };
  const loadPreset = () => {
    try {
      const map = JSON.parse(localStorage.getItem('conquistador_layout_presets') || '{}');
      const names = Object.keys(map);
      if (!names.length) { alert('Aucun preset sauvegardé.'); return; }
      const pick = prompt(`Charger un preset :\n${names.join('\n')}\n\nEntrer un nom :`, names[0]);
      if (!pick || !map[pick]) return;
      pushHist(layout);
      setLayout(map[pick]);
      alert(`Preset « ${pick} » chargé.`);
    } catch { /* ignore */ }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-1.5">
        <ToolBtn icon={<Save className="w-3.5 h-3.5" />} label="Définir comme HUD actif" onClick={saveLayout} />
        <ToolBtn icon={<RotateCcw className="w-3.5 h-3.5" />} label="Reset" onClick={resetLayout} />
        <ToolBtn icon={<Undo2 className="w-3.5 h-3.5" />} label="Undo" onClick={undo} />
        <ToolBtn icon={<Plus className="w-3.5 h-3.5" />} label="Dupliquer" onClick={duplicateZone} />
        <ToolBtn icon={<Trash2 className="w-3.5 h-3.5" />} label="Supprimer" onClick={deleteZone} />
      </div>
      <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-1.5">
        <ToolBtn label="Export JSON" icon={<Save className="w-3.5 h-3.5" />} onClick={exportJson} />
        <label className="flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-bold text-zinc-200 cursor-pointer">
          Import JSON
          <input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); }} />
        </label>
        <ToolBtn label="Preset +" icon={<Save className="w-3.5 h-3.5" />} onClick={savePreset} />
        <ToolBtn label="Charger preset" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={loadPreset} />
      </div>
      {(exportToFile || importFromFile) && (
        <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-1.5">
          {exportToFile && (
            <ToolBtn label="Exporter fichier…" icon={<Save className="w-3.5 h-3.5" />} onClick={exportToFile} />
          )}
          {importFromFile && (
            <ToolBtn label="Importer fichier…" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={importFromFile} />
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Zones ({Object.keys(layout.zones).length})</div>
        <div className="grid grid-cols-2 gap-1">
          {Object.keys(layout.zones).map((n: string) => (
            <button
              key={n}
              onClick={() => setSelectedZone(n)}
              className={`text-left px-2 py-1 rounded text-[11px] font-bold border truncate
                ${selectedZone === n ? 'bg-amber-500/20 border-amber-500 text-amber-100' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'}`}
            >
              {n}{layout.zones[n].invisible ? ' · 👁️‍🗨️' : ''}
            </button>
          ))}
        </div>
        {zone && (
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">{selectedZone}</div>
            <div className="grid grid-cols-2 gap-2">
              <NumInput label="X" value={zone.x} onChange={(v) => updateField('x', v)} />
              <NumInput label="Y" value={zone.y} onChange={(v) => updateField('y', v)} />
              <NumInput label="Largeur" value={zone.width} onChange={(v) => updateField('width', v)} min={10} />
              <NumInput label="Hauteur" value={zone.height} onChange={(v) => updateField('height', v)} min={10} />
              <NumInput label="zIndex" value={zone.zIndex || 20} onChange={(v) => updateField('zIndex', v)} />
              <NumInput label="Opacité ×100" value={Math.round((zone.opacity ?? 1) * 100)} min={0} onChange={(v) => updateField('opacity', Math.max(0, Math.min(1, v / 100)))} />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={!!zone.invisible} onChange={(e) => updateField('invisible', e.target.checked)} />
              Zone masquée (reste réservée, sans rendu)
            </label>
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={!!zone.locked} onChange={(e) => updateField('locked', e.target.checked)} />
              Verrouillée (non déplaçable)
            </label>
            <label className="block text-xs text-zinc-400">
              Libellé personnalisé
              <input
                type="text"
                value={zone.label || ''}
                onChange={(e) => updateField('label', e.target.value)}
                className="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm"
                placeholder="Laisser vide pour la valeur par défaut"
              />
            </label>
            <label className="block text-xs text-zinc-400">
              Classe CSS additionnelle
              <input
                type="text"
                value={zone.customClass || ''}
                onChange={(e) => updateField('customClass', e.target.value)}
                className="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm font-mono"
                placeholder="ex: font-black text-amber-300"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================ TERRITORY SVG LAYER (interactive) ================ */
function TerritorySvgLayer({ territories, setTerritories, selectedId, setSelectedId, tab }: {
  territories: Territory[];
  setTerritories: React.Dispatch<React.SetStateAction<Territory[]>>;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  tab: Tab;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragState = useRef<
    | { kind: 'body'; id: string; start: { x: number; y: number }; origPoly?: string; origPos: { x: number; y: number }; origPath?: string }
    | { kind: 'vertex'; id: string; pointIndex: number; origPoly: string }
    | null
  >(null);

  const clientToSvg = (cx: number, cy: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((cx - rect.left) / rect.width) * MAP_VIEW_W,
      y: ((cy - rect.top) / rect.height) * MAP_VIEW_H,
    };
  };

  const parsePoints = (s: string): Array<{ x: number; y: number }> => {
    if (!s) return [];
    return s.trim().split(/\s+/).map(pair => {
      const [x, y] = pair.split(',').map(Number);
      return { x: x || 0, y: y || 0 };
    });
  };
  const pointsToString = (pts: Array<{ x: number; y: number }>) =>
    pts.map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ');

  /**
   * Re-emit a polygon as an SVG `path` string. Used to keep `svgPath` in
   * sync with `svgPolygon` after every vertex mutation, so the runtime
   * map renderer (which prefers `svgPath`) draws the new shape — without
   * this, fill and stroke remained anchored to the obsolete path.
   */
  const polygonToPath = (pts: Array<{ x: number; y: number }>): string => {
    if (!pts.length) return '';
    const head = `M${Math.round(pts[0].x)},${Math.round(pts[0].y)}`;
    const rest = pts.slice(1)
      .map(p => `L${Math.round(p.x)},${Math.round(p.y)}`)
      .join(' ');
    return rest ? `${head} ${rest} Z` : `${head} Z`;
  };

  /**
   * Extract vertex points from an SVG path string. Tolerates `M`/`L`
   * commands (absolute and relative), comma or whitespace separators,
   * and ignores curves / arc commands (which would not be editable as
   * polygon vertices anyway). The lossy conversion is good enough to
   * give the player editable handles ; the original `svgPath` keeps the
   * curves until the user explicitly converts.
   */
  const parsePathToPoints = (d: string): Array<{ x: number; y: number }> => {
    if (!d) return [];
    const pts: Array<{ x: number; y: number }> = [];
    const re = /[MLml]\s*(-?[\d.]+)[,\s]+(-?[\d.]+)/g;
    let m: RegExpExecArray | null;
    let cursorX = 0;
    let cursorY = 0;
    while ((m = re.exec(d)) !== null) {
      const isRel = /[ml]/.test(d[m.index]);
      const x = parseFloat(m[1]);
      const y = parseFloat(m[2]);
      cursorX = isRel ? cursorX + x : x;
      cursorY = isRel ? cursorY + y : y;
      pts.push({ x: cursorX, y: cursorY });
    }
    return pts;
  };

  /**
   * On selection, derive `svgPolygon` from `svgPath` if the territory
   * was authored as a path (Nathan config). Without this, the vertex
   * handles never appear because the editor only renders handles when
   * `svgPolygon` is truthy. The path remains untouched so map rendering
   * stays identical ; only the editable mirror is created.
   */
  useEffect(() => {
    if (!selectedId) return;
    const t = territories.find(x => x.id === selectedId);
    if (!t || t.svgPolygon || !t.svgPath) return;
    const pts = parsePathToPoints(t.svgPath);
    if (pts.length < 3) return;
    setTerritories(prev => prev.map(x =>
      x.id === t.id ? { ...x, svgPolygon: pointsToString(pts) } : x,
    ));
  }, [selectedId]);

  const onBodyDown = (e: React.PointerEvent, t: Territory) => {
    if (tab !== 'territories') return;
    e.stopPropagation();
    setSelectedId(t.id);
    const svg = svgRef.current;
    (e.target as SVGElement).setPointerCapture(e.pointerId);
    const start = clientToSvg(e.clientX, e.clientY);
    dragState.current = { kind: 'body', id: t.id, start, origPoly: t.svgPolygon, origPos: t.position, origPath: t.svgPath };
  };

  const onVertexDown = (e: React.PointerEvent, t: Territory, pointIndex: number) => {
    if (tab !== 'territories') return;
    // Use the polygon if present, otherwise derive from path on the fly so
    // a freshly-clicked path-only territory still allows vertex drag.
    const poly = t.svgPolygon || pointsToString(parsePathToPoints(t.svgPath || ''));
    if (!poly) return;
    e.stopPropagation();
    (e.target as SVGElement).setPointerCapture(e.pointerId);
    dragState.current = { kind: 'vertex', id: t.id, pointIndex, origPoly: poly };
  };

  const onMove = (e: React.PointerEvent) => {
    if (!dragState.current) return;
    const cur = clientToSvg(e.clientX, e.clientY);

    if (dragState.current.kind === 'body') {
      const { id, start, origPoly, origPos, origPath } = dragState.current;
      const dx = cur.x - start.x;
      const dy = cur.y - start.y;
      setTerritories(prev => prev.map(t => {
        if (t.id !== id) return t;
        // Both polygon AND path translate together so the runtime renderer
        // (which prefers svgPath) follows the move. Without re-emitting
        // the path, the map kept the fill/stroke at the old position.
        const sourcePoly = origPoly || (origPath ? pointsToString(parsePathToPoints(origPath)) : undefined);
        let polygon = t.svgPolygon;
        let path = origPath;
        if (sourcePoly) {
          const pts = parsePoints(sourcePoly).map(p => ({ x: p.x + dx, y: p.y + dy }));
          polygon = pointsToString(pts);
          path = polygonToPath(pts);
        }
        return {
          ...t,
          svgPolygon: polygon,
          svgPath: path,
          position: { x: origPos.x + dx, y: origPos.y + dy },
        };
      }));
    } else if (dragState.current.kind === 'vertex') {
      const { id, pointIndex, origPoly } = dragState.current;
      // Hold Shift while dragging to snap the vertex onto a 15° angle ray
      // anchored at the previous vertex. Falls back to free placement when
      // the shift key is released. Hold Alt+Shift for a finer 5° grid.
      const snapDegrees = e.shiftKey ? (e.altKey ? 5 : 15) : 0;
      setTerritories(prev => prev.map(t => {
        if (t.id !== id) return t;
        const pts = parsePoints(origPoly);
        if (!pts[pointIndex]) return t;
        let nextPoint = { x: cur.x, y: cur.y };
        if (snapDegrees > 0) {
          const anchor = pts[(pointIndex - 1 + pts.length) % pts.length];
          const dx = nextPoint.x - anchor.x;
          const dy = nextPoint.y - anchor.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001) {
            const rawAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            const snappedAngle = Math.round(rawAngle / snapDegrees) * snapDegrees;
            const rad = (snappedAngle * Math.PI) / 180;
            nextPoint = {
              x: anchor.x + Math.cos(rad) * dist,
              y: anchor.y + Math.sin(rad) * dist,
            };
          }
        }
        pts[pointIndex] = nextPoint;
        return {
          ...t,
          svgPolygon: pointsToString(pts),
          svgPath: polygonToPath(pts),
        };
      }));
    }
  };

  const onUp = (e: React.PointerEvent) => {
    try { (e.target as SVGElement).releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    dragState.current = null;
  };

  const addPointOnSegment = (t: Territory, segIndex: number) => {
    if (!t.svgPolygon) return;
    const pts = parsePoints(t.svgPolygon);
    const a = pts[segIndex];
    const b = pts[(segIndex + 1) % pts.length];
    if (!a || !b) return;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    pts.splice(segIndex + 1, 0, mid);
    setTerritories(prev => prev.map(tt => tt.id === t.id
      ? { ...tt, svgPolygon: pointsToString(pts), svgPath: polygonToPath(pts) }
      : tt));
  };

  const removePoint = (t: Territory, pointIndex: number) => {
    if (!t.svgPolygon) return;
    const pts = parsePoints(t.svgPolygon);
    if (pts.length <= 3) return; // keep at least a triangle
    pts.splice(pointIndex, 1);
    setTerritories(prev => prev.map(tt => tt.id === t.id
      ? { ...tt, svgPolygon: pointsToString(pts), svgPath: polygonToPath(pts) }
      : tt));
  };

  const selected = territories.find(t => t.id === selectedId);

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full"
      viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
      onPointerMove={onMove}
      onPointerUp={onUp}
      style={{ zIndex: 8, pointerEvents: tab === 'territories' ? 'auto' : 'none' }}
    >
      {territories.map(t => {
        if (t.visible === false) return null;
        if (!t.svgPolygon && !t.svgPath) return null;
        const isSel = selectedId === t.id;
        const color = isSel ? '#d4af37' : 'rgba(255,255,255,0.5)';
        const fill = isSel ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.08)';
        return (
          <g key={t.id}>
            {t.svgPath
              ? <path d={t.svgPath} fill={fill} stroke={color} strokeWidth={isSel ? 3 : 1.5} onPointerDown={(e) => onBodyDown(e, t)} className="cursor-move" />
              : <polygon points={t.svgPolygon} fill={fill} stroke={color} strokeWidth={isSel ? 3 : 1.5} onPointerDown={(e) => onBodyDown(e, t)} className="cursor-move" />}
            <text x={t.position.x} y={t.position.y} textAnchor="middle" fill="white" fontSize={12} fontWeight={800} style={{ pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}>{t.name}</text>
          </g>
        );
      })}

      {/* Vertex handles + segment midpoint "add point" for selected territory.
           Renders if either svgPolygon OR svgPath is present — when only
           svgPath exists, the useEffect above derives a polygon mirror on
           selection so the handles show up unconditionally. */}
      {selected && (selected.svgPolygon || selected.svgPath) && (() => {
        const pts = parsePoints(selected.svgPolygon || '')
          .concat((selected.svgPolygon ? [] : parsePathToPoints(selected.svgPath || '')) as Array<{ x: number; y: number }>);
        if (pts.length < 3) return null;
        return (
          <g>
            {/* Mid segment add-point buttons */}
            {pts.map((p, i) => {
              const next = pts[(i + 1) % pts.length];
              const mx = (p.x + next.x) / 2;
              const my = (p.y + next.y) / 2;
              return (
                <circle
                  key={`mid-${selected.id}-${i}`}
                  cx={mx} cy={my} r={6}
                  fill="rgba(16,185,129,0.95)" stroke="#000" strokeWidth={1.5}
                  vectorEffect="non-scaling-stroke"
                  className="cursor-copy"
                  onDoubleClick={() => addPointOnSegment(selected, i)}
                >
                  <title>Double-clic : ajouter un point</title>
                </circle>
              );
            })}
            {/* Vertex handles — sized for high-DPI / scaled displays */}
            {pts.map((p, i) => (
              <g key={`vx-${selected.id}-${i}`} className="vertex-handle-group">
                {/* Soft halo so the handle is visible even on bright background */}
                <circle
                  cx={p.x} cy={p.y} r={14}
                  fill="rgba(245,158,11,0.25)"
                  stroke="rgba(245,158,11,0.65)"
                  strokeWidth={1.5}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                  className="vertex-handle-halo"
                />
                <rect
                  x={p.x - 8} y={p.y - 8} width={16} height={16}
                  fill="#fbbf24" stroke="#000" strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  className="cursor-grab vertex-handle-rect"
                  onPointerDown={(e) => onVertexDown(e, selected, i)}
                  onContextMenu={(e) => { e.preventDefault(); removePoint(selected, i); }}
                >
                  <title>Glisser pour déplacer · Clic droit pour supprimer</title>
                </rect>
              </g>
            ))}
          </g>
        );
      })()}
    </svg>
  );
}

/* ================ TERRITORIES PANEL ================ */
function TerritoriesPanel({ territories, selectedId, setSelectedId, add, remove, toggleVisible, patch, save, exportToFile, importFromFile, duplicate }: any) {
  const selected = territories.find((t: Territory) => t.id === selectedId);
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-2">
        <ToolBtn icon={<Plus className="w-3.5 h-3.5" />} label="Ajouter" onClick={add} />
        {duplicate && (
          <ToolBtn
            icon={<Plus className="w-3.5 h-3.5" />}
            label="Dupliquer"
            onClick={() => selectedId && duplicate(selectedId)}
          />
        )}
        <ToolBtn icon={<Save className="w-3.5 h-3.5" />} label="Sauver" onClick={save} />
        {exportToFile && <ToolBtn icon={<Save className="w-3.5 h-3.5" />} label="Exporter…" onClick={exportToFile} />}
        {importFromFile && <ToolBtn icon={<RotateCcw className="w-3.5 h-3.5" />} label="Importer…" onClick={importFromFile} />}
      </div>
      {/* Hint visible — exposes the vertex-edit feature so the player knows
           the polygon shape can actually be remodelled (B9). Wording matches
           the real handlers wired in TerritorySvgLayer. */}
      <div className="px-3 py-2 text-[10px] leading-snug text-amber-200/90 border-b border-zinc-800 bg-amber-500/10">
        <div className="font-black uppercase tracking-widest text-amber-300 mb-1">Remodeler la forme</div>
        <ul className="space-y-0.5 text-zinc-300">
          <li>⬤ <span className="text-amber-200">Drag</span> d'une poignée jaune pour <strong>bouger un sommet</strong></li>
          <li>⬤ <span className="text-emerald-300">Double-clic</span> sur un point vert pour <strong>ajouter un sommet</strong></li>
          <li>⬤ <span className="text-red-300">Clic droit</span> sur une poignée jaune pour <strong>retirer un sommet</strong></li>
          <li>⬤ <span className="text-cyan-200">Shift</span> pendant le drag = snap 15° · <span className="text-cyan-200">Alt+Shift</span> = snap 5°</li>
        </ul>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {territories.map((t: Territory) => (
          <div key={t.id} className={`flex items-center gap-2 p-2 rounded border ${selectedId === t.id ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'}`}>
            <button onClick={() => setSelectedId(t.id)} className="flex-1 text-left text-xs font-bold truncate">{t.name}</button>
            <button title={t.visible === false ? 'Afficher' : 'Masquer'} onClick={() => toggleVisible(t.id)} className="p-1 text-zinc-400 hover:text-white">
              {t.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button title="Supprimer" onClick={() => remove(t.id)} className="p-1 text-red-400 hover:text-red-300">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {selected && (
          <div className="pt-3 border-t border-zinc-800 space-y-2">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">{selected.id}</div>
            <label className="text-xs text-zinc-400">Nom
              <input value={selected.name} onChange={(e) => patch(selected.id, { name: e.target.value })} className="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <NumInput label="Pos X" value={selected.position.x} onChange={(v) => patch(selected.id, { position: { ...selected.position, x: v } })} />
              <NumInput label="Pos Y" value={selected.position.y} onChange={(v) => patch(selected.id, { position: { ...selected.position, y: v } })} />
              <NumInput label="Habitants max" value={selected.maxHabitants} onChange={(v) => patch(selected.id, { maxHabitants: v })} />
              <NumInput label="Sources eau" value={selected.waterSources} onChange={(v) => patch(selected.id, { waterSources: v })} />
            </div>
            <label className="text-xs text-zinc-400">Polygone SVG (points x,y séparés par espaces)
              <textarea
                value={selected.svgPolygon || ''}
                onChange={(e) => patch(selected.id, { svgPolygon: e.target.value, svgPath: undefined })}
                rows={3}
                className="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-[11px] font-mono"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== MAP PANEL ==================== */
function MapPanel({ xform, setXform, mapUrl, customOverride, onUpload, clearOverride, saveBackground }: {
  xform: MapXform;
  setXform: React.Dispatch<React.SetStateAction<MapXform>>;
  mapUrl: string | null;
  customOverride: string | null;
  onUpload: (f: File) => void;
  clearOverride: () => void;
  saveBackground?: () => Promise<void> | void;
}) {
  const set = <K extends keyof MapXform>(k: K, v: MapXform[K]) => setXform((x: MapXform) => ({ ...x, [k]: v }));
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-zinc-800 space-y-2">
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Image de fond</div>
        <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); }} className="text-xs" />
        {customOverride && (
          <button onClick={clearOverride} className="text-xs text-red-400 hover:text-red-300 underline">Retirer la surcharge</button>
        )}
        {mapUrl && (
          <div className="text-[10px] text-zinc-500 truncate" title={mapUrl}>Source : {mapUrl.startsWith('data:') ? 'fichier local' : mapUrl}</div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input type="checkbox" checked={xform.visible} onChange={(e) => set('visible', e.target.checked)} />
          Afficher l'image
        </label>

        <Slider label={`Décalage X : ${xform.offsetXPct.toFixed(1)}%`} min={-50} max={50} step={0.5} value={xform.offsetXPct} onChange={(v) => set('offsetXPct', v)} />
        <Slider label={`Décalage Y : ${xform.offsetYPct.toFixed(1)}%`} min={-50} max={50} step={0.5} value={xform.offsetYPct} onChange={(v) => set('offsetYPct', v)} />
        <Slider label={`Zoom : ${xform.scale.toFixed(2)}×`} min={0.2} max={3} step={0.05} value={xform.scale} onChange={(v) => set('scale', v)} />
        <Slider label={`Rotation : ${xform.rotation}°`} min={-180} max={180} step={1} value={xform.rotation} onChange={(v) => set('rotation', Math.round(v))} />

        <div className="pt-2 border-t border-zinc-800 space-y-2">
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Suppression du fond</div>
          <div className="grid grid-cols-2 gap-1">
            {(['none', 'white', 'black', 'threshold'] as const).map(k => (
              <button
                key={k}
                onClick={() => set('bgRemoval', k)}
                className={`text-xs px-2 py-1 rounded border capitalize ${xform.bgRemoval === k ? 'bg-amber-500/20 border-amber-500 text-amber-200' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'}`}
              >
                {k === 'none' ? 'Aucun' : k === 'white' ? 'Blanc' : k === 'black' ? 'Noir' : 'Seuil'}
              </button>
            ))}
          </div>
          {xform.bgRemoval === 'threshold' && (
            <Slider label={`Seuil : ${xform.threshold.toFixed(2)}`} min={0} max={1} step={0.05} value={xform.threshold} onChange={(v) => set('threshold', v)} />
          )}
          <p className="text-[10px] text-zinc-500 italic">Mode simple : supprime les pixels à dominante blanche/noire via filtre SVG. Pour une suppression complexe, utiliser un outil externe avant import.</p>
        </div>

        <div className="pt-2 border-t border-zinc-800 space-y-2">
          {saveBackground && (
            <button
              onClick={() => { void saveBackground(); }}
              className="w-full text-xs font-black uppercase tracking-widest px-3 py-2 rounded bg-amber-600 hover:bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.25)]"
              title="Sauve l'image, le zoom et la position dans la configuration active du thème"
            >
              💾 Définir fond comme défaut
            </button>
          )}
          <button onClick={() => setXform({ ...{
            offsetXPct: 0, offsetYPct: 0, scale: 1, rotation: 0, visible: true, bgRemoval: 'none', threshold: 0.5,
          } })} className="w-full text-xs px-3 py-2 rounded bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300">
            Réinitialiser la carte
          </button>
        </div>
      </div>
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-xs text-zinc-300">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="w-full mt-1 accent-amber-500" />
    </label>
  );
}

function NumInput({ label, value, onChange, min }: { label: string; value: number; onChange: (v: number) => void; min?: number }) {
  return (
    <label className="flex flex-col text-[10px] uppercase tracking-widest text-zinc-500">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="mt-1 w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
      />
    </label>
  );
}

function ToolBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-bold text-zinc-200">
      {icon}{label}
    </button>
  );
}
