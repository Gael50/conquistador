import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Trash2, Copy, Save, Download, Upload, Eye, EyeOff, Grid, Crosshair, MapPin, FileText, Lock, Unlock, Pencil, Move } from 'lucide-react';
import { generateTerritories } from '../data/territories';
import { THEMES, getTheme } from '../data/themes';
import { Territory } from '../models/types';
import { TerrainType, StrategicValue } from '../models/enums';
import {
  loadThemeMapConfig,
  saveThemeMapConfigLocal,
  clearThemeMapConfigLocal,
  territoriesFromNathanConfig,
  toNathanConfig,
  resolveMapImageUrl,
  themeConfigPath,
  MapConfig,
} from '../data/mapConfig';

const STORAGE_KEY = 'conquistador_territory_editor_v1';

type EditorTerritory = Territory & { hidden?: boolean };

const TERRAIN_OPTIONS: TerrainType[] = Object.values(TerrainType);
const STRATEGIC_OPTIONS: StrategicValue[] = Object.values(StrategicValue);

function loadInitial(): EditorTerritory[] {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch { /* ignore */ }
  return generateTerritories('SMALL');
}

export default function TerritoryEditor() {
  const navigate = useNavigate();
  const [territories, setTerritories] = useState<EditorTerritory[]>(loadInitial);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState(Object.keys(THEMES)[0]);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [mapImageUrl, setMapImageUrl] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Editing modes :
  //   'view'  : read-only (clicks highlight, no edits)
  //   'edit'  : standard edition (drag nodes, edit fields)
  //   'lock'  : nothing can be modified, UI acts as a safe preview
  const [editMode, setEditMode] = useState<'view' | 'edit' | 'lock'>('edit');
  // Scale adaptation :
  //   'auto'   : canvas auto-fits the theme / map ratio (default 900x700)
  //   'manual' : user tunes the image offset/scale with sliders
  const [scaleMode, setScaleMode] = useState<'auto' | 'manual'>('auto');
  const [manualScale, setManualScale] = useState(1);
  const [manualOffsetX, setManualOffsetX] = useState(0);
  const [manualOffsetY, setManualOffsetY] = useState(0);
  const [history, setHistory] = useState<EditorTerritory[][]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const theme = getTheme(themeId);
  const selected = territories.find(t => t.id === selectedId) || null;
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(territories));
      }
    } catch { /* ignore */ }
  }, [territories]);

  // Load the theme's canonical config when the theme changes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cfg = await loadThemeMapConfig(themeId);
      if (cancelled || !cfg) return;
      const imported = territoriesFromNathanConfig(cfg) as EditorTerritory[];
      setTerritories(imported);
      pushHistory(imported);
      const url = resolveMapImageUrl(themeId, cfg);
      if (url) setMapImageUrl(url);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeId]);

  const pushHistory = (next: EditorTerritory[]) => {
    const trimmed = history.slice(0, historyIdx + 1);
    const newHistory = [...trimmed, JSON.parse(JSON.stringify(next))].slice(-40);
    setHistory(newHistory);
    setHistoryIdx(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIdx <= 0) return;
    const idx = historyIdx - 1;
    setTerritories(JSON.parse(JSON.stringify(history[idx])));
    setHistoryIdx(idx);
  };

  const readOnly = editMode !== 'edit';

  const updateSelected = (patch: Partial<EditorTerritory>) => {
    if (!selected || readOnly) return;
    setTerritories(prev => {
      const next = prev.map(t => t.id === selected.id ? { ...t, ...patch } : t);
      pushHistory(next);
      return next;
    });
  };

  const nextId = () => {
    const nums = territories
      .map(t => parseInt(t.id.replace(/^t/, ''), 10))
      .filter(n => !Number.isNaN(n));
    const max = nums.length ? Math.max(...nums) : 0;
    return `t${String(max + 1).padStart(2, '0')}`;
  };

  const addTerritory = () => {
    const id = nextId();
    const t: EditorTerritory = {
      id,
      name: `Nouveau ${id}`,
      region: 'centre',
      type: TerrainType.PLAINE,
      waterSources: 1,
      maxHabitants: 30,
      defenseBonus: 0,
      strategicValue: StrategicValue.MOYENNE,
      neighbors: [],
      description: `Territoire ${id}`,
      position: { x: 450, y: 350 },
      svgPolygon: '430,330 470,330 470,370 430,370',
      ownerId: null,
      isCapital: false,
      buildings: [],
      habitants: 10,
      soldats: 5,
      fermiers: 0,
      sabotaged: false,
      sabotageRemaining: 0,
      productionBonus: false,
      hidden: false,
    };
    const next = [...territories, t];
    setTerritories(next);
    pushHistory(next);
    setSelectedId(id);
  };

  const duplicateSelected = () => {
    if (!selected) return;
    const id = nextId();
    const clone: EditorTerritory = JSON.parse(JSON.stringify(selected));
    clone.id = id;
    clone.name = `${selected.name} (copie)`;
    clone.position = { x: selected.position.x + 40, y: selected.position.y + 40 };
    const next = [...territories, clone];
    setTerritories(next);
    pushHistory(next);
    setSelectedId(id);
  };

  const deleteSelected = () => {
    if (!selected) return;
    if (!confirm(`Supprimer ${selected.name} ?`)) return;
    setTerritories(prev => {
      const next = prev
        .filter(t => t.id !== selected.id)
        .map(t => ({ ...t, neighbors: t.neighbors.filter(n => n !== selected.id) }));
      pushHistory(next);
      return next;
    });
    setSelectedId(null);
  };

  const toggleNeighbor = (otherId: string) => {
    if (!selected) return;
    const has = selected.neighbors.includes(otherId);
    setTerritories(prev => {
      const next = prev.map(t => {
        if (t.id === selected.id) {
          return { ...t, neighbors: has ? t.neighbors.filter(n => n !== otherId) : [...t.neighbors, otherId] };
        }
        if (t.id === otherId) {
          return { ...t, neighbors: has ? t.neighbors.filter(n => n !== selected.id) : [...t.neighbors, selected.id] };
        }
        return t;
      });
      pushHistory(next);
      return next;
    });
  };

  const onSvgPointerDown = (id: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setSelectedId(id);
    if (readOnly) return;
    setDraggingId(id);
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onSvgPointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !svgRef.current || readOnly) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 900);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 700);
    setTerritories(prev => prev.map(t => t.id === draggingId ? { ...t, position: { x, y } } : t));
  };
  const onSvgPointerUp = () => {
    if (draggingId) {
      pushHistory(territories);
      setDraggingId(null);
    }
  };

  const exportJson = () => {
    const mapImageName = mapImageUrl ? mapImageUrl.split('/').pop() : undefined;
    const nathan = toNathanConfig(territories, mapImageName);

    // 1. Persist to localStorage under the current theme (runtime will pick it up).
    saveThemeMapConfigLocal(themeId, nathan);

    // 2. Offer a download so the user can commit the file to disk.
    const data = JSON.stringify(nathan, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'territories_config.json';
    a.click();
    URL.revokeObjectURL(url);

    alert(
      `Configuration sauvegardée pour le thème "${themeId}".\n\n` +
      `• localStorage : appliqué immédiatement au runtime (Web + .exe).\n` +
      `• Fichier téléchargé : à placer dans ${themeConfigPath(themeId)} ` +
      `pour qu'il soit embarqué au prochain build.`
    );
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        // Accept either raw Territory[] or { mapImage, showLabels, territories } Nathan shape
        if (Array.isArray(parsed)) {
          setTerritories(parsed);
          pushHistory(parsed);
        } else if (parsed && Array.isArray(parsed.territories)) {
          const imported = territoriesFromNathanConfig(parsed) as EditorTerritory[];
          setTerritories(imported);
          pushHistory(imported);
          if (parsed.mapImage) setMapImageUrl(`./maps/${parsed.mapImage}`);
        } else {
          alert('Format JSON inconnu. Attendu : tableau Territory[] ou { mapImage, territories: [...] }.');
        }
      } catch {
        alert('Fichier JSON invalide');
      }
    };
    reader.readAsText(file);
  };

  const reloadThemeMap = async () => {
    const cfg = await loadThemeMapConfig(themeId);
    if (!cfg) {
      alert(`Aucune configuration trouvée pour le thème "${themeId}". Attendu : ${themeConfigPath(themeId)}`);
      return;
    }
    const imported = territoriesFromNathanConfig(cfg) as EditorTerritory[];
    setTerritories(imported);
    pushHistory(imported);
    const url = resolveMapImageUrl(themeId, cfg);
    if (url) setMapImageUrl(url);
  };

  const clearThemeOverride = () => {
    if (!confirm(`Supprimer les modifications locales de la carte pour "${themeId}" ?`)) return;
    clearThemeMapConfigLocal(themeId);
    reloadThemeMap();
  };

  const resetToDefault = () => {
    if (!confirm('Réinitialiser à la carte par défaut ?')) return;
    const next = generateTerritories('SMALL');
    setTerritories(next);
    pushHistory(next);
    setSelectedId(null);
  };

  const visibleTerritories = useMemo(
    () => territories.filter(t => !t.hidden),
    [territories]
  );

  return (
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-zinc-950 text-white font-sans">
      {/* Deprecation banner — superseded by `/editor` (UnifiedEditor). Kept
           accessible to avoid breaking bookmarks ; will be removed once the
           team has migrated. */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-2 bg-amber-900/30 border-b border-amber-500/40 text-amber-200 text-xs">
        <span>
          ⚠ Éditeur de territoires <strong>legacy</strong> — remplacé par l'<button
            className="underline font-black hover:text-amber-100"
            onClick={() => navigate('/editor')}
          >Éditeur unifié</button> (onglet Territoires). Cette page sera retirée.
        </span>
        <button
          onClick={() => navigate('/editor')}
          className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-black font-black uppercase tracking-widest text-[10px]"
        >
          Aller à /editor
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-96 flex flex-col border-r border-zinc-800 bg-zinc-950 shrink-0">
        <header className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center space-x-2 text-zinc-400 hover:text-white">
            <ChevronLeft className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-widest">Retour</span>
          </button>
          <span className="text-xs font-black uppercase tracking-widest text-amber-400">Éditeur Territoire</span>
        </header>

        <div className="p-3 border-b border-zinc-800 space-y-2">
          <select
            value={themeId}
            onChange={e => setThemeId(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-sm"
          >
            {Object.keys(THEMES).map(id => <option key={id} value={id}>{THEMES[id].name}</option>)}
          </select>

          <div className="grid grid-cols-3 gap-1">
            <ToolBtn active={showGrid} onClick={() => setShowGrid(!showGrid)} icon={<Grid className="w-3 h-3" />} label="Grille" />
            <ToolBtn active={showLabels} onClick={() => setShowLabels(!showLabels)} icon={<Crosshair className="w-3 h-3" />} label="Labels" />
            <ToolBtn active={showMap} onClick={() => setShowMap(!showMap)} icon={showMap ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />} label="Fond" />
          </div>

          {/* Edit mode tri-state */}
          <div className="border border-zinc-800 rounded-md p-1">
            <div className="text-[8px] font-black uppercase tracking-widest text-zinc-500 px-1 mb-1">Mode d'édition</div>
            <div className="grid grid-cols-3 gap-1">
              <ToolBtn active={editMode === 'view'} onClick={() => setEditMode('view')} icon={<Eye className="w-3 h-3" />} label="Consult." />
              <ToolBtn active={editMode === 'edit'} onClick={() => setEditMode('edit')} icon={<Pencil className="w-3 h-3" />} label="Édition" />
              <ToolBtn active={editMode === 'lock'} onClick={() => setEditMode('lock')} icon={<Lock className="w-3 h-3" />} label="Verrou" />
            </div>
          </div>

          {/* Scale adaptation */}
          <div className="border border-zinc-800 rounded-md p-1">
            <div className="text-[8px] font-black uppercase tracking-widest text-zinc-500 px-1 mb-1">Adaptation carte</div>
            <div className="grid grid-cols-2 gap-1">
              <ToolBtn active={scaleMode === 'auto'} onClick={() => setScaleMode('auto')} icon={<Move className="w-3 h-3" />} label="Auto" />
              <ToolBtn active={scaleMode === 'manual'} onClick={() => setScaleMode('manual')} icon={<Unlock className="w-3 h-3" />} label="Manuel" />
            </div>
            {scaleMode === 'manual' && (
              <div className="mt-2 space-y-1 px-1">
                <label className="flex items-center space-x-2 text-[9px] uppercase tracking-widest text-zinc-400">
                  <span className="w-10">Zoom</span>
                  <input type="range" min={0.3} max={2} step={0.05} value={manualScale} onChange={e => setManualScale(parseFloat(e.target.value))} className="flex-1" />
                  <span className="w-8 text-right">{manualScale.toFixed(2)}</span>
                </label>
                <label className="flex items-center space-x-2 text-[9px] uppercase tracking-widest text-zinc-400">
                  <span className="w-10">X</span>
                  <input type="range" min={-300} max={300} step={5} value={manualOffsetX} onChange={e => setManualOffsetX(parseInt(e.target.value))} className="flex-1" />
                  <span className="w-8 text-right">{manualOffsetX}</span>
                </label>
                <label className="flex items-center space-x-2 text-[9px] uppercase tracking-widest text-zinc-400">
                  <span className="w-10">Y</span>
                  <input type="range" min={-300} max={300} step={5} value={manualOffsetY} onChange={e => setManualOffsetY(parseInt(e.target.value))} className="flex-1" />
                  <span className="w-8 text-right">{manualOffsetY}</span>
                </label>
                <button
                  onClick={() => { setManualScale(1); setManualOffsetX(0); setManualOffsetY(0); }}
                  className="w-full py-1 text-[9px] font-black uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded text-zinc-400 hover:border-zinc-500"
                >
                  Recentrer
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1">
            <ToolBtn onClick={addTerritory} icon={<Plus className="w-3 h-3" />} label="Ajouter" />
            <ToolBtn onClick={duplicateSelected} icon={<Copy className="w-3 h-3" />} label="Dupliquer" disabled={!selected} />
            <ToolBtn onClick={deleteSelected} icon={<Trash2 className="w-3 h-3" />} label="Suppr." disabled={!selected} />
            <ToolBtn onClick={undo} icon={<MapPin className="w-3 h-3" />} label="Annuler" disabled={historyIdx <= 0} />
          </div>

          <div className="grid grid-cols-3 gap-1">
            <ToolBtn onClick={exportJson} icon={<Download className="w-3 h-3" />} label="Export" />
            <label className="flex flex-col items-center justify-center py-1 rounded bg-zinc-900 border border-zinc-700 hover:border-zinc-500 cursor-pointer">
              <Upload className="w-3 h-3" />
              <span className="text-[8px] font-black uppercase tracking-widest mt-0.5">Import</span>
              <input type="file" accept="application/json" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) importJson(f); }} />
            </label>
            <ToolBtn onClick={resetToDefault} icon={<Save className="w-3 h-3" />} label="Défaut" />
          </div>

          <div className="grid grid-cols-2 gap-1">
            <ToolBtn onClick={reloadThemeMap} icon={<FileText className="w-3 h-3" />} label="Recharger thème" />
            <ToolBtn onClick={clearThemeOverride} icon={<Trash2 className="w-3 h-3" />} label="Effacer overrides" />
          </div>
          <p className="text-[8px] text-zinc-500 italic leading-tight px-1">
            Config chargée depuis <code className="text-amber-400">{themeConfigPath(themeId).replace('./', '')}</code> ou vos overrides locaux.
          </p>
        </div>

        {/* Territory list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
          <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-1">Territoires ({territories.length})</div>
          {territories.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded border transition-colors text-left
                ${selectedId === t.id ? 'bg-amber-500/15 border-amber-500/50' : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-600'}`}
            >
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{t.name}</div>
                <div className="text-[8px] font-black uppercase tracking-widest text-zinc-500">{t.type} · {t.id}</div>
              </div>
              {t.hidden && <EyeOff className="w-3 h-3 text-zinc-600" />}
              {t.isCapital && <span className="text-[8px] text-amber-400">★</span>}
            </button>
          ))}
        </div>

        {/* Selected panel */}
        {selected && (
          <div className="border-t border-amber-500/30 bg-amber-950/10 p-3 space-y-2 max-h-[45vh] overflow-y-auto custom-scrollbar">
            <div className="text-[9px] font-black uppercase tracking-widest text-amber-400">Édition · {selected.id}</div>

            <Field label="Nom">
              <input value={selected.name} onChange={e => updateSelected({ name: e.target.value })} className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm" />
            </Field>

            <Field label="Type">
              <select value={selected.type} onChange={e => updateSelected({ type: e.target.value as TerrainType })} className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm">
                {TERRAIN_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            <Field label="Région">
              <input value={selected.region} onChange={e => updateSelected({ region: e.target.value })} className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm" />
            </Field>

            <Field label="Valeur stratégique">
              <select value={selected.strategicValue} onChange={e => updateSelected({ strategicValue: e.target.value as StrategicValue })} className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm">
                {STRATEGIC_OPTIONS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <NumField label="X" value={selected.position.x} onChange={v => updateSelected({ position: { ...selected.position, x: v } })} />
              <NumField label="Y" value={selected.position.y} onChange={v => updateSelected({ position: { ...selected.position, y: v } })} />
              <NumField label="Défense %" value={Math.round(selected.defenseBonus * 100)} onChange={v => updateSelected({ defenseBonus: v / 100 })} />
              <NumField label="Eau sources" value={selected.waterSources} onChange={v => updateSelected({ waterSources: v })} />
              <NumField label="Max habitants" value={selected.maxHabitants} onChange={v => updateSelected({ maxHabitants: v })} />
              <NumField label="Habitants" value={selected.habitants} onChange={v => updateSelected({ habitants: v })} />
              <NumField label="Soldats" value={selected.soldats} onChange={v => updateSelected({ soldats: v })} />
              <NumField label="Fermiers" value={selected.fermiers} onChange={v => updateSelected({ fermiers: v })} />
            </div>

            <Field label="Polygone (pts)">
              <textarea
                value={selected.svgPolygon || ''}
                onChange={e => updateSelected({ svgPolygon: e.target.value })}
                rows={2}
                className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-[10px] font-mono"
                placeholder="x1,y1 x2,y2 x3,y3..."
              />
            </Field>

            <Field label="SVG path (d)">
              <textarea
                value={selected.svgPath || ''}
                onChange={e => updateSelected({ svgPath: e.target.value })}
                rows={2}
                className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-[10px] font-mono"
                placeholder="M x,y L x,y ... Z"
              />
            </Field>

            <Field label="Terrain tag">
              <input
                value={selected.terrainTag || ''}
                onChange={e => updateSelected({ terrainTag: e.target.value })}
                placeholder="chateau / minier / agricole..."
                className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm"
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <NumField label="Font size" value={selected.fontSize ?? 14} onChange={v => updateSelected({ fontSize: v })} />
            </div>

            <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
              <label className="flex items-center space-x-2 text-xs cursor-pointer">
                <input type="checkbox" checked={selected.isCapital} onChange={e => updateSelected({ isCapital: e.target.checked })} />
                <span>Capitale</span>
              </label>
              <label className="flex items-center space-x-2 text-xs cursor-pointer">
                <input type="checkbox" checked={!!selected.hidden} onChange={e => updateSelected({ hidden: e.target.checked })} />
                <span>Masqué (éditeur)</span>
              </label>
              <label className="flex items-center space-x-2 text-xs cursor-pointer" title="Si décoché, le territoire reste dans la config mais n'apparaît pas en jeu.">
                <input type="checkbox" checked={selected.visible !== false} onChange={e => updateSelected({ visible: e.target.checked })} />
                <span>Visible en jeu</span>
              </label>
            </div>

            {/* Neighbors */}
            <div className="pt-2 border-t border-amber-500/20">
              <div className="text-[9px] font-black uppercase tracking-widest text-amber-400 mb-1">Voisins ({selected.neighbors.length})</div>
              <div className="grid grid-cols-3 gap-1 max-h-28 overflow-y-auto">
                {territories.filter(t => t.id !== selected.id).map(t => {
                  const active = selected.neighbors.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => toggleNeighbor(t.id)}
                      className={`text-[9px] font-black uppercase tracking-widest px-1 py-0.5 rounded border
                        ${active ? 'bg-amber-500/20 border-amber-500 text-amber-200' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                    >
                      {t.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main canvas */}
      <main className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        <div
          className={`relative shadow-2xl ring-1 overflow-hidden ${editMode === 'lock' ? 'ring-red-500/50' : editMode === 'view' ? 'ring-blue-500/40' : 'ring-zinc-700'}`}
          style={{
            width: 'min(100%, calc(100vh * 1.285))', // 900x700 aspect
            aspectRatio: '900/700',
            backgroundColor: '#18181b',
          }}
        >
          {/* Map background with auto/manual scale adaptation */}
          {showMap && (() => {
            const src = mapImageUrl || theme?.assets.backgroundTexture;
            if (!src) return null;
            const style: React.CSSProperties = scaleMode === 'auto'
              ? {
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${src})`,
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }
              : {
                  position: 'absolute',
                  left: `${50 + manualOffsetX / 9}%`,
                  top: `${50 + manualOffsetY / 7}%`,
                  width: `${100 * manualScale}%`,
                  height: `${100 * manualScale}%`,
                  transform: 'translate(-50%, -50%)',
                  backgroundImage: `url(${src})`,
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                };
            return <div style={style} />;
          })()}

          {/* Mode status banner */}
          <div className={`absolute top-2 left-2 z-30 px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest shadow-lg
            ${editMode === 'lock' ? 'bg-red-950/80 border border-red-500/50 text-red-200' :
              editMode === 'view' ? 'bg-blue-950/80 border border-blue-500/50 text-blue-200' :
              'bg-amber-950/80 border border-amber-500/50 text-amber-200'}`}>
            {editMode === 'lock' ? '🔒 Verrouillé' : editMode === 'view' ? '👁 Consultation' : '✎ Édition'}
            <span className="ml-2 text-zinc-500">· {scaleMode === 'auto' ? 'Auto' : 'Manuel'}</span>
          </div>
          {showGrid && (
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage:
                  `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                backgroundSize: '10% 10%',
              }}
            />
          )}

          <svg
            ref={svgRef}
            viewBox="0 0 900 700"
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 w-full h-full"
            onPointerMove={onSvgPointerMove}
            onPointerUp={onSvgPointerUp}
          >
            {visibleTerritories.map(t => {
              const isSel = t.id === selectedId;
              const fillColor = isSel ? 'rgba(245,158,11,0.35)' : (t.visible === false ? 'rgba(100,100,100,0.12)' : 'rgba(255,255,255,0.08)');
              const strokeColor = isSel ? '#d4af37' : (t.visible === false ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.4)');
              const strokeW = isSel ? 3 : 1.5;
              const onShapeClick = () => setSelectedId(t.id);
              return (
                <g key={t.id}>
                  {t.svgPath ? (
                    <path
                      d={t.svgPath}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      onClick={onShapeClick}
                      className="cursor-pointer"
                    />
                  ) : t.svgPolygon && (
                    <polygon
                      points={t.svgPolygon}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      onClick={onShapeClick}
                      className="cursor-pointer"
                    />
                  )}
                  {/* Neighbor lines */}
                  {isSel && t.neighbors.map(nid => {
                    const n = territories.find(x => x.id === nid);
                    if (!n) return null;
                    return (
                      <line
                        key={nid}
                        x1={t.position.x} y1={t.position.y}
                        x2={n.position.x} y2={n.position.y}
                        stroke="rgba(212,175,55,0.6)"
                        strokeWidth={1.5}
                        strokeDasharray="4,3"
                      />
                    );
                  })}
                  {/* Node */}
                  <circle
                    cx={t.position.x}
                    cy={t.position.y}
                    r={isSel ? 9 : 6}
                    fill={isSel ? '#f59e0b' : 'rgba(255,255,255,0.7)'}
                    stroke="#000"
                    strokeWidth={1}
                    className="cursor-move"
                    onPointerDown={(e) => onSvgPointerDown(t.id, e)}
                  />
                  {showLabels && (
                    <text
                      x={t.position.x}
                      y={t.position.y - 12}
                      textAnchor="middle"
                      fontSize={t.fontSize ?? 11}
                      fill={isSel ? '#fde68a' : 'white'}
                      fontWeight="900"
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.9)', paintOrder: 'stroke', stroke: 'black', strokeWidth: 2 }}
                      pointerEvents="none"
                    >
                      {t.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </main>
      </div>
    </div>
  );
}

function ToolBtn({ icon, label, onClick, active, disabled }: { icon: any; label: string; onClick?: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center justify-center py-1 rounded border transition-colors
        ${active ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500'}
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      {icon}
      <span className="text-[8px] font-black uppercase tracking-widest mt-0.5">{label}</span>
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center space-x-2">
      <span className="w-24 shrink-0 text-[9px] font-black uppercase tracking-widest text-zinc-500">{label}</span>
      {children}
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col text-[9px] font-black uppercase tracking-widest text-zinc-500">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        onChange={e => {
          const v = parseFloat(e.target.value);
          if (!Number.isNaN(v)) onChange(v);
        }}
        className="mt-0.5 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-500"
      />
    </label>
  );
}
