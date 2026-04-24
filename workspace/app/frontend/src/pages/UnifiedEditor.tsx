import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Home, Image as ImageIcon, Layout, Map as MapIcon, Save, RotateCcw,
  Eye, EyeOff, Grid, Undo2, Plus, Trash2,
} from 'lucide-react';
import { THEMES, saveThemeLayoutLocal, clearThemeLayoutLocal } from '../data/themes';
import { generateTerritories } from '../data/territories';
import {
  loadThemeMapConfig, resolveMapImageUrl, territoriesFromNathanConfig, saveThemeMapConfigLocal, toNathanConfig,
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

type Tab = 'hud' | 'territories' | 'map';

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
  const [layout, setLayout] = useState<any>(() => JSON.parse(JSON.stringify(THEMES[themeId].layout)));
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
    setLayout(JSON.parse(JSON.stringify(THEMES[themeId].layout)));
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
      const url = (stored || resolveMapImageUrl(themeId, cfg) || THEMES[themeId].assets.backgroundTexture || null);
      setMapUrl(url);
      if (cfg && Array.isArray(cfg.territories) && cfg.territories.length > 0) {
        setTerritories(territoriesFromNathanConfig(cfg));
      } else {
        setTerritories(generateTerritories('SMALL'));
      }
    })();
    try {
      const raw = localStorage.getItem(MAP_XFORM_KEY(themeId));
      setXform(raw ? { ...defaultXform, ...JSON.parse(raw) } : { ...defaultXform });
    } catch { setXform({ ...defaultXform }); }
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

  const saveLayout = () => {
    saveThemeLayoutLocal(themeId, layout);
    alert('Layout HUD sauvegardé (localStorage).');
  };
  const resetLayout = () => {
    if (!confirm('Réinitialiser le layout HUD pour ce thème ?')) return;
    clearThemeLayoutLocal(themeId);
    setLayout(JSON.parse(JSON.stringify(THEMES[themeId].layout)));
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
      setMapUrl(resolveMapImageUrl(themeId, cfg) || THEMES[themeId].assets.backgroundTexture || null);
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
  const toggleTerritoryVisible = (id: string) => {
    setTerritories(prev => prev.map(t => t.id === id ? { ...t, visible: t.visible === false ? true : false } : t));
  };
  const patchTerritory = (id: string, patch: Partial<Territory>) => {
    setTerritories(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  };
  const saveTerritories = () => {
    const themeMapImage = THEMES[themeId].assets.backgroundTexture || undefined;
    const cfg = toNathanConfig(territories, themeMapImage, { source: 'UnifiedEditor' });
    saveThemeMapConfigLocal(themeId, cfg);
    alert('Territoires sauvegardés (localStorage).');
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
              backgroundImage: showHudImage && THEMES[themeId].assets.hudImage
                ? `url(${THEMES[themeId].assets.hudImage})`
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

            {/* MAP BACKGROUND (between HUD image and zones) */}
            {xform.visible && mapUrl && (
              <img
                src={mapUrl}
                alt="Carte"
                className="absolute select-none pointer-events-none"
                style={{
                  left: `${xform.offsetXPct}%`,
                  top: `${xform.offsetYPct}%`,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: `scale(${xform.scale}) rotate(${xform.rotation}deg)`,
                  transformOrigin: 'center center',
                  filter: mapFilterCss,
                  mixBlendMode: xform.bgRemoval === 'threshold' ? 'screen' : 'normal',
                  zIndex: 5,
                }}
              />
            )}

            {/* TERRITORY SVG LAYER */}
            {showTerritories && (
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
                preserveAspectRatio="xMidYMid meet"
                style={{ zIndex: 8, pointerEvents: tab === 'territories' ? 'auto' : 'none' }}
              >
                {territories.map(t => {
                  if (t.visible === false) return null;
                  if (!t.svgPolygon && !t.svgPath) return null;
                  const isSel = selectedTerritoryId === t.id;
                  const color = isSel ? '#d4af37' : 'rgba(255,255,255,0.5)';
                  const common = {
                    fill: isSel ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.08)',
                    stroke: color,
                    strokeWidth: isSel ? 3 : 1.5,
                    className: tab === 'territories' ? 'cursor-pointer' : '',
                    onClick: () => tab === 'territories' && setSelectedTerritoryId(t.id),
                  };
                  return (
                    <g key={t.id}>
                      {t.svgPath
                        ? <path d={t.svgPath} {...common} />
                        : <polygon points={t.svgPolygon} {...common} />}
                      <text
                        x={t.position.x}
                        y={t.position.y}
                        textAnchor="middle"
                        fill="white"
                        fontSize={12}
                        fontWeight={800}
                        style={{ pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}
                      >
                        {t.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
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
function HudPanel({ layout, setLayout, selectedZone, setSelectedZone, saveLayout, resetLayout, undo, pushHist }: any) {
  const updateField = (field: string, value: number | boolean) => {
    if (!selectedZone) return;
    pushHist(layout);
    setLayout((prev: any) => {
      const out = { ...prev, zones: { ...prev.zones } };
      out.zones[selectedZone] = { ...out.zones[selectedZone], [field]: value };
      return out;
    });
  };
  const zone = selectedZone ? layout.zones[selectedZone] : null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-2">
        <ToolBtn icon={<Save className="w-3.5 h-3.5" />} label="Sauver" onClick={saveLayout} />
        <ToolBtn icon={<RotateCcw className="w-3.5 h-3.5" />} label="Reset" onClick={resetLayout} />
        <ToolBtn icon={<Undo2 className="w-3.5 h-3.5" />} label="Undo" onClick={undo} />
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Zones</div>
        <div className="grid grid-cols-2 gap-1">
          {Object.keys(layout.zones).map((n: string) => (
            <button
              key={n}
              onClick={() => setSelectedZone(n)}
              className={`text-left px-2 py-1 rounded text-[11px] font-bold border truncate
                ${selectedZone === n ? 'bg-amber-500/20 border-amber-500 text-amber-100' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'}`}
            >
              {n}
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
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input type="checkbox" checked={!!zone.invisible} onChange={(e) => updateField('invisible', e.target.checked)} />
              Zone masquée
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================ TERRITORIES PANEL ================ */
function TerritoriesPanel({ territories, selectedId, setSelectedId, add, remove, toggleVisible, patch, save }: any) {
  const selected = territories.find((t: Territory) => t.id === selectedId);
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-zinc-800 flex flex-wrap gap-2">
        <ToolBtn icon={<Plus className="w-3.5 h-3.5" />} label="Ajouter" onClick={add} />
        <ToolBtn icon={<Save className="w-3.5 h-3.5" />} label="Sauver" onClick={save} />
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
function MapPanel({ xform, setXform, mapUrl, customOverride, onUpload, clearOverride }: {
  xform: MapXform;
  setXform: React.Dispatch<React.SetStateAction<MapXform>>;
  mapUrl: string | null;
  customOverride: string | null;
  onUpload: (f: File) => void;
  clearOverride: () => void;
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

        <div className="pt-2 border-t border-zinc-800">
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
