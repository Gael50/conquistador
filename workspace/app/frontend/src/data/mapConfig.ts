import type React from 'react';
import { Territory } from '../models/types';
import { TerrainType, StrategicValue } from '../models/enums';

/**
 * Nathan-format map config loader — now theme-scoped.
 *
 * The canonical file name is `territories_config.json` and it lives inside
 * the theme folder : `./themes/<themeId>/territories_config.json`.
 * The `mapImage` field inside the config is resolved relative to the same
 * theme folder, so a moddeur only needs to drop a PNG next to the JSON.
 *
 * Shape :
 *   {
 *     "mapImage":    "Territoire_1.png",
 *     "showLabels":  true,
 *     "settings":    { ... arbitrary settings ... },
 *     "territories": [ { id, name, x, y, terrain, visible, fontSize, path }, ... ]
 *   }
 */

export interface MapConfig {
  mapImage?: string;
  showLabels?: boolean;
  /**
   * Free-form settings bag. Conquistador now persists the canonical map
   * background transform under `settings.background` (see
   * `MapBackgroundTransform`) so the Editor preview and the runtime
   * `GameMap` render the image with the exact same offset / scale.
   */
  settings?: Record<string, any>;
  territories: NathanTerritory[];
}

/**
 * Canonical map-background transform — single source of truth for both
 * the Editor preview and the runtime `GameMap`. Coordinates are stored in
 * the same logical 1920×1080 grid that the rest of the HUD layout uses ;
 * the consumers project them into their own viewport via percentage maths.
 */
export interface MapBackgroundTransform {
  /** Horizontal offset, percentage of the canvas (0 = no offset). */
  offsetXPct: number;
  /** Vertical offset, percentage of the canvas. */
  offsetYPct: number;
  /** Uniform scale multiplier (1 = native). Bounded 0.1..8 by helpers. */
  scale: number;
  /** Rotation in degrees. */
  rotation: number;
  /** Visible flag — `false` hides the background entirely. */
  visible: boolean;
}

export const DEFAULT_MAP_BG_TRANSFORM: MapBackgroundTransform = {
  offsetXPct: 0,
  offsetYPct: 0,
  scale: 1,
  rotation: 0,
  visible: true,
};

/**
 * Repair a possibly partial / corrupt transform into a fully-populated
 * one with bounded values. Always returns a usable object so the Editor
 * and the runtime never crash on missing fields.
 */
export function repairMapBackgroundTransform(raw: unknown): MapBackgroundTransform {
  const base = { ...DEFAULT_MAP_BG_TRANSFORM };
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, any>;
  const num = (v: any, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  return {
    offsetXPct: Math.max(-200, Math.min(200, num(r.offsetXPct, base.offsetXPct))),
    offsetYPct: Math.max(-200, Math.min(200, num(r.offsetYPct, base.offsetYPct))),
    scale: Math.max(0.1, Math.min(8, num(r.scale, base.scale))),
    rotation: num(r.rotation, base.rotation) % 360,
    visible: typeof r.visible === 'boolean' ? r.visible : base.visible,
  };
}

/** Read the transform from a MapConfig, repairing or defaulting as needed. */
export function getMapBackgroundTransform(cfg: MapConfig | null | undefined): MapBackgroundTransform {
  return repairMapBackgroundTransform(cfg?.settings?.background);
}

/**
 * Single rendering helper used by both the Editor preview and the runtime
 * `GameMap`. Returns the inline-style fragments that need to be applied
 * to the `<img>` element :
 *   - `style.left/top/width/height` are anchored to the parent canvas so
 *     percentage offsets translate identically in both contexts.
 *   - `transform` carries scale + rotation, with the same origin (center).
 */
export function getMapBackgroundStyle(t: MapBackgroundTransform): React.CSSProperties {
  return {
    position: 'absolute',
    left: `${t.offsetXPct}%`,
    top: `${t.offsetYPct}%`,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    transform: `scale(${t.scale}) rotate(${t.rotation}deg)`,
    transformOrigin: 'center center',
  };
}

export interface NathanTerritory {
  id: string;
  name: string;
  x: number;
  y: number;
  terrain?: string;
  visible?: boolean;
  fontSize?: number;
  path?: string;
}

const TERRAIN_MAP: Record<string, TerrainType> = {
  chateau: TerrainType.MONTAGNE,
  minier: TerrainType.MONTAGNE,
  portuaire: TerrainType.COTE,
  forgeron: TerrainType.MONTAGNE,
  agricole: TerrainType.PLAINE,
  militaire: TerrainType.PLAINE,
  plaine: TerrainType.PLAINE,
  montagne: TerrainType.MONTAGNE,
  foret: TerrainType.FORET,
  desert: TerrainType.DESERT,
  marais: TerrainType.MARAIS,
  cote: TerrainType.COTE,
};

function mapTerrain(raw: string | undefined): TerrainType {
  if (!raw) return TerrainType.PLAINE;
  const key = raw.toLowerCase();
  return TERRAIN_MAP[key] || TerrainType.PLAINE;
}

function regionFromXY(_x: number, y: number): string {
  if (y < 200) return 'nord';
  if (y < 450) return 'centre';
  return 'sud';
}

/* -------- Path helpers -------- */

/** Folder on disk / in public/ for a given theme. */
export function themeFolder(themeId: string): string {
  return `./themes/${themeId}`;
}

/** Canonical JSON path for a theme's territories config. */
export function themeConfigPath(themeId: string): string {
  return `${themeFolder(themeId)}/territories_config.json`;
}

/** localStorage key for the per-theme user overrides (works under file://). */
export function themeConfigStorageKey(themeId: string): string {
  return `conquistador_map_config_${themeId}`;
}

/**
 * Resolve the effective URL of the map background image described in `cfg`.
 * Accepts either :
 *   - an absolute URL (`http://...`, `./...`, `data:...`) — returned as-is ;
 *   - a bare file name (`Territoire_1.png`) — resolved inside the theme folder.
 * Returns null when no image is declared.
 */
export function resolveMapImageUrl(themeId: string, cfg: MapConfig | null): string | null {
  if (!cfg?.mapImage) return null;
  const v = cfg.mapImage.trim();
  if (!v) return null;
  // Already a URL-ish path → keep
  if (/^(https?:|data:|blob:|\.?\/|\.\.\/)/.test(v)) return v;
  // Bare file name → look in the theme folder
  return `${themeFolder(themeId)}/${v}`;
}

/* -------- Conversions -------- */

export function territoriesFromNathanConfig(cfg: MapConfig): Territory[] {
  return cfg.territories.map((t): Territory => ({
    id: t.id,
    name: t.name,
    region: regionFromXY(t.x, t.y),
    type: mapTerrain(t.terrain),
    waterSources: t.terrain === 'portuaire' ? 3 : t.terrain === 'desert' ? 0 : 1,
    maxHabitants: 30,
    defenseBonus: t.terrain === 'chateau' || t.terrain === 'militaire' ? 0.3
                : t.terrain === 'minier' ? 0.2
                : 0,
    strategicValue: t.terrain === 'portuaire' || t.terrain === 'minier' ? StrategicValue.ELEVEE : StrategicValue.MOYENNE,
    neighbors: [],
    description: `Territoire ${t.name}.`,
    position: { x: t.x, y: t.y },
    svgPath: t.path,
    svgPolygon: undefined,
    fontSize: t.fontSize,
    visible: t.visible !== false,
    terrainTag: t.terrain,
    ownerId: null,
    isCapital: false,
    buildings: [],
    habitants: 10,
    soldats: 5,
    fermiers: 0,
    sabotaged: false,
    sabotageRemaining: 0,
    productionBonus: false,
  }));
}

export function toNathanConfig(territories: Territory[], mapImage?: string, settings?: Record<string, any>): MapConfig {
  return {
    mapImage: mapImage || 'Territoire_1.png',
    showLabels: true,
    settings: settings || {},
    territories: territories.map(t => ({
      id: t.id,
      name: t.name,
      x: t.position.x,
      y: t.position.y,
      terrain: t.terrainTag || t.type,
      visible: t.visible !== false,
      fontSize: t.fontSize ?? 14,
      path: t.svgPath || t.svgPolygon || '',
    })),
  };
}

/* -------- Load / Save (theme-scoped) -------- */

/**
 * Load the theme's map config.
 *   1. localStorage (user overrides) — works in web AND Electron file://.
 *   2. fetch('./themes/<themeId>/territories_config.json') — works in web.
 *   3. Legacy fallback : fetch('./maps/Territoire_1_config.json').
 * Returns null if nothing is available.
 */
export async function loadThemeMapConfig(themeId: string): Promise<MapConfig | null> {
  // 1. localStorage override
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(themeConfigStorageKey(themeId));
      if (raw) {
        const cfg = JSON.parse(raw);
        if (cfg && Array.isArray(cfg.territories)) return cfg as MapConfig;
      }
    }
  } catch { /* ignore */ }

  // 2. canonical per-theme file
  try {
    const res = await fetch(themeConfigPath(themeId));
    if (res.ok) {
      const cfg = await res.json();
      if (cfg && Array.isArray(cfg.territories)) return cfg as MapConfig;
    }
  } catch { /* ignore */ }

  // 3. legacy fallback
  try {
    const res = await fetch('./maps/Territoire_1_config.json');
    if (res.ok) {
      const cfg = await res.json();
      if (cfg && Array.isArray(cfg.territories)) return cfg as MapConfig;
    }
  } catch { /* ignore */ }

  return null;
}

/** Persist the config to localStorage (per-theme). Works everywhere. */
export function saveThemeMapConfigLocal(themeId: string, cfg: MapConfig) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(themeConfigStorageKey(themeId), JSON.stringify(cfg));
    }
  } catch { /* ignore */ }
}

/**
 * In-memory cache of the latest persisted config per theme. Lets the live
 * map renderer swap to the new shape without going back through fetch :
 * `loadThemeMapConfig` reads localStorage first anyway, so this is only
 * a perf shortcut for components that listen to `mapconfig:active_changed`.
 */
const liveMapConfigs: Record<string, MapConfig> = {};

/** Read the in-memory copy of an active config, or null if none. */
export function getActiveMapConfig(themeId: string): MapConfig | null {
  return liveMapConfigs[themeId] || null;
}

/**
 * Apply a map config in-memory + dispatch a custom event so subscribers
 * (typically GameMap) can swap geometry without a full reload. Pure
 * runtime side-effect — does NOT touch storage on its own.
 */
export function applyMapConfigLive(themeId: string, cfg: MapConfig): void {
  liveMapConfigs[themeId] = cfg;
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('mapconfig:active_changed', { detail: { themeId } }));
    } catch { /* ignore */ }
  }
}

/**
 * Persist the territory config as the active default for the given theme.
 *
 *   1. Writes to localStorage (the source of truth read at boot, both
 *      under `file://` and `http(s)://`).
 *   2. The `installLocalStorageMirror` patch in `lib/sharedStorage.ts`
 *      auto-mirrors every `conquistador_*` key to the Electron config
 *      file via IPC. We then `flushBridgeNow()` to GUARANTEE the IPC
 *      write has reached `userData/conquistador-config.json` before the
 *      caller (typically the editor's "Sauvegarder" button) returns.
 *   3. Patches `liveMapConfigs` and dispatches `mapconfig:active_changed`
 *      so the running game picks up the new geometry on the next render.
 *
 * After the next `.exe` launch, `loadThemeMapConfig` reads the same
 * localStorage entry that was hydrated from the Electron config file —
 * the modified shape becomes the persistent default.
 */
export async function saveThemeMapConfigPersistent(themeId: string, cfg: MapConfig): Promise<void> {
  // 1. local source of truth
  saveThemeMapConfigLocal(themeId, cfg);

  // 2. flush the Electron IPC mirror if available
  try {
    const mod = await import('../lib/sharedStorage');
    if (typeof mod.flushBridgeNow === 'function') {
      await mod.flushBridgeNow();
    }
  } catch { /* renderer-only contexts ignore */ }

  // 3. live update + notify subscribers
  applyMapConfigLive(themeId, cfg);
}

export function clearThemeMapConfigLocal(themeId: string) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(themeConfigStorageKey(themeId));
    }
  } catch { /* ignore */ }
}

/* -------- Legacy API (kept for transition) -------- */

/** @deprecated Use `loadThemeMapConfig(themeId)`. */
export async function loadNathanMapConfig(url = './maps/Territoire_1_config.json'): Promise<MapConfig | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const cfg = await res.json();
    if (!cfg || !Array.isArray(cfg.territories)) return null;
    return cfg as MapConfig;
  } catch {
    return null;
  }
}
