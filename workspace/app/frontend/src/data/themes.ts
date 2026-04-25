import { ThemeMeta } from '../models/types';

const defaultLayout = {
  sourceResolution: { width: 1920, height: 1080 },
  zones: {
    map: { x: 490, y: 178, width: 931, height: 831, zIndex: 10 },
    
    // Top Bar (can be moved anywhere now)
    topBar_tour: { x: 57, y: 40, width: 140, height: 50, zIndex: 20 },
    topBar_faction: { x: 268, y: 10, width: 345, height: 64, zIndex: 20 },
    topBar_settings: { x: 1840, y: 10, width: 60, height: 64, zIndex: 20 },
    // Compact phase indicator — was inline-rendered inside topBar_tour, now
    // a standalone module so the player can move/hide it from the editor.
    phase_indicator: { x: 850, y: 8, width: 220, height: 40, zIndex: 22 },

    // Individual Resources
    res_or: { x: 1200, y: 10, width: 150, height: 64, zIndex: 20 },
    res_soldat: { x: 1350, y: 10, width: 150, height: 64, zIndex: 20 },
    res_eau: { x: 1500, y: 10, width: 150, height: 64, zIndex: 20 },
    res_nourriture: { x: 1650, y: 10, width: 150, height: 64, zIndex: 20 },

    // Factions (5 slots to match the 5 factions available)
    faction_1: { x: 30, y: 140, width: 400, height: 86, zIndex: 20 },
    faction_2: { x: 30, y: 230, width: 400, height: 86, zIndex: 20 },
    faction_3: { x: 30, y: 320, width: 400, height: 86, zIndex: 20 },
    faction_4: { x: 30, y: 410, width: 400, height: 86, zIndex: 20 },
    faction_5: { x: 30, y: 500, width: 400, height: 86, zIndex: 20 },

    // Diplomacy Relation Panel
    relation: { x: 30, y: 594, width: 400, height: 68, zIndex: 20 },
    
    // War Journal
    journal: { x: 40, y: 770, width: 420, height: 280, zIndex: 20 },

    // Individual Action Buttons
    action_assaut: { x: 1530, y: 140, width: 340, height: 120, zIndex: 20 },
    action_production: { x: 1530, y: 270, width: 340, height: 120, zIndex: 20 },
    action_echange: { x: 1530, y: 400, width: 340, height: 120, zIndex: 20 },
    action_alliance: { x: 1530, y: 530, width: 340, height: 120, zIndex: 20 },
    // `action_paix` kept as legacy alias ; new code targets `action_renseignement`.
    action_paix: { x: 1530, y: 660, width: 340, height: 120, zIndex: 20 },
    action_renseignement: { x: 1530, y: 660, width: 340, height: 120, zIndex: 20 },
    action_fin_tour: { x: 1530, y: 790, width: 340, height: 120, zIndex: 20 },
  }
};

export const THEMES: Record<string, ThemeMeta> = {
  medieval: {
    id: 'medieval',
    name: 'Renaissance Royale',
    version: '1.1',
    description: 'Une esthétique ornée de châteaux et de parchemins.',
    author: 'Conquistador Team',
    assets: {
      // HUD shell (transparent cutouts). Kept in /themes/ because that is where
      // the layout.json sidecar lives and the HUDEditor fetches from there.
      hudImage: './themes/medieval/Interface_vierge_medieval.png',
      actionCardsImage: './themes/medieval/Interface_vierge_medieval.png',
      // New map texture (PNG) — preferred over the legacy JPG fallback.
      backgroundTexture: './themes/medieval/Carte_medieval.png',
      mapOverlay: null,
    },
    audio: { ambient: null, click: null, combat: null, victory: null },
    layout: JSON.parse(JSON.stringify(defaultLayout)),
    supports: { customIcons: true, customPanels: true, customTextures: true, customAudio: false }
  },
  futuristic: {
    id: 'futuristic',
    name: 'Néon & Cyber',
    version: '1.1',
    description: 'Interface futuriste aux lumières néon et grilles laser.',
    author: 'Conquistador Team',
    assets: {
      hudImage: './themes/futuristic/interface_vierge_futuriste.png',
      actionCardsImage: './themes/futuristic/interface_vierge_futuriste.png',
      // Use the populated /assets/themes/ path where map textures live.
      backgroundTexture: './assets/themes/futuristic/Cartes_futuriste.jpg',
      mapOverlay: null,
    },
    audio: { ambient: null, click: null, combat: null, victory: null },
    layout: JSON.parse(JSON.stringify(defaultLayout)),
    supports: { customIcons: true, customPanels: true, customTextures: true, customAudio: false }
  },
  apocalyptic: {
    id: 'apocalyptic',
    name: 'Terres Désolées',
    version: '1.1',
    description: 'Style industriel rouillé et moniteurs CRT.',
    author: 'Conquistador Team',
    assets: {
      hudImage: './themes/apocalyptic/Interface_vierge_apocalyptique.png',
      actionCardsImage: './themes/apocalyptic/Interface_vierge_apocalyptique.png',
      backgroundTexture: './assets/themes/apocalyptic/Cartes_apocalyptique.jpg',
      mapOverlay: null,
    },
    audio: { ambient: null, click: null, combat: null, victory: null },
    layout: JSON.parse(JSON.stringify(defaultLayout)),
    supports: { customIcons: true, customPanels: true, customTextures: true, customAudio: false }
  },
  space: {
    id: 'space',
    name: 'Confins de l\'Espace',
    version: '1.1',
    description: 'Interface de commandement stellaire.',
    author: 'Conquistador Team',
    assets: {
      hudImage: './themes/space/Interface_espace.jpg',
      actionCardsImage: './themes/space/Interface_espace.jpg',
      backgroundTexture: './assets/themes/space/Carte_espace.jpg',
      mapOverlay: null,
    },
    audio: { ambient: null, click: null, combat: null, victory: null },
    layout: JSON.parse(JSON.stringify(defaultLayout)),
    supports: { customIcons: true, customPanels: true, customTextures: true, customAudio: false }
  }
};

const LAYOUT_STORAGE_PREFIX = 'conquistador_layout_';

/**
 * Default theme id used as a fallback whenever a persisted or user-supplied
 * theme id does not exist in the `THEMES` registry. Centralising this avoids
 * crashes like `Cannot read properties of undefined (reading 'assets')` that
 * happen when an old build wrote a theme id that has since been removed.
 */
export const DEFAULT_THEME_ID = 'medieval';

/** Narrow a value to a valid theme id at runtime. */
export function isValidThemeId(id: unknown): id is keyof typeof THEMES {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(THEMES, id);
}

/**
 * Safe lookup for a theme by id. Returns the default theme when `id` is
 * missing, stale, or not in the registry. Always returns a fully-populated
 * `ThemeMeta` object so callers can freely read `.assets.*`.
 */
export function getTheme(id: string | null | undefined): ThemeMeta {
  if (isValidThemeId(id)) return THEMES[id];
  if (id && typeof console !== 'undefined') {
    console.warn('[themes] invalid themeId, falling back to default', { id, fallback: DEFAULT_THEME_ID });
  }
  return THEMES[DEFAULT_THEME_ID];
}

/**
 * Scrub any localStorage keys that reference a theme id no longer in the
 * registry. Should be called once at boot before components render so that
 * stale prefs from an older build cannot crash the render tree.
 */
export function purgeInvalidThemePrefs(): void {
  if (typeof window === 'undefined') return;
  const keys = ['conquistador_theme_pref'];
  for (const key of keys) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw && !isValidThemeId(raw)) {
        console.warn('[themes] purging invalid themeId from localStorage', { key, value: raw });
        window.localStorage.setItem(key, DEFAULT_THEME_ID);
      }
    } catch { /* ignore */ }
  }
  // Also migrate any persisted game state that references a stale theme id.
  try {
    const raw = window.localStorage.getItem('conquistador-game');
    if (!raw) return;
    const blob = JSON.parse(raw);
    const storedId = blob?.state?.themeId;
    if (storedId && !isValidThemeId(storedId)) {
      console.warn('[themes] resetting stale themeId inside gameStore blob', { storedId });
      blob.state.themeId = DEFAULT_THEME_ID;
      window.localStorage.setItem('conquistador-game', JSON.stringify(blob));
    }
  } catch { /* ignore corrupted blob; gameStore has its own recovery path */ }

  // Repair every persisted HUD layout : drop coordinates that fell outside
  // the 1920×1080 source grid. Without this, a layout exported from an
  // earlier build with a wider canvas can leave modules permanently off
  // screen on a smaller monitor — the user has no UI affordance to bring
  // them back.
  try {
    repairAllStoredLayouts();
  } catch (e) {
    console.warn('[themes] layout repair pass failed', e);
  }
}

/**
 * Bounds for HUD layout coordinates. Matches `defaultLayout.sourceResolution`.
 * Anything outside is remapped towards the central safe area.
 */
const LAYOUT_BOUNDS = { w: 1920, h: 1080 };
const LAYOUT_SAFE_INSET = 8;

function clampLayoutZone(zone: any): { changed: boolean; zone: any } {
  if (!zone || typeof zone !== 'object') return { changed: false, zone };
  let changed = false;
  const out: any = { ...zone };
  const w = Math.max(20, Math.min(LAYOUT_BOUNDS.w - LAYOUT_SAFE_INSET * 2, Number.isFinite(zone.width) ? zone.width : 100));
  const h = Math.max(20, Math.min(LAYOUT_BOUNDS.h - LAYOUT_SAFE_INSET * 2, Number.isFinite(zone.height) ? zone.height : 60));
  if (w !== zone.width) { out.width = w; changed = true; }
  if (h !== zone.height) { out.height = h; changed = true; }
  const maxX = LAYOUT_BOUNDS.w - w - LAYOUT_SAFE_INSET;
  const maxY = LAYOUT_BOUNDS.h - h - LAYOUT_SAFE_INSET;
  const x = Math.max(LAYOUT_SAFE_INSET, Math.min(maxX, Number.isFinite(zone.x) ? zone.x : LAYOUT_SAFE_INSET));
  const y = Math.max(LAYOUT_SAFE_INSET, Math.min(maxY, Number.isFinite(zone.y) ? zone.y : LAYOUT_SAFE_INSET));
  if (x !== zone.x) { out.x = x; changed = true; }
  if (y !== zone.y) { out.y = y; changed = true; }
  return { changed, zone: out };
}

/**
 * Walk every `conquistador_layout_*` key in localStorage and rewrite zones
 * whose coordinates fall outside the source grid. Logs a warning per key
 * that needed repair so out-of-bound configs are visible during dev.
 */
function repairAllStoredLayouts(): void {
  if (typeof window === 'undefined') return;
  const toRewrite: Array<{ key: string; data: any }> = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (!key || !key.startsWith(LAYOUT_STORAGE_PREFIX)) continue;
    const raw = window.localStorage.getItem(key);
    if (!raw) continue;
    let data: any;
    try { data = JSON.parse(raw); } catch { continue; }
    if (!data || !data.zones || typeof data.zones !== 'object') continue;
    let anyChanged = false;
    const repairedZones: Record<string, any> = {};
    for (const [zoneName, zone] of Object.entries<any>(data.zones)) {
      const { changed, zone: clamped } = clampLayoutZone(zone);
      if (changed) anyChanged = true;
      repairedZones[zoneName] = clamped;
    }
    if (anyChanged) {
      toRewrite.push({ key, data: { ...data, zones: repairedZones } });
    }
  }
  for (const { key, data } of toRewrite) {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
      console.warn('[themes] repaired out-of-bounds zones in layout', { key });
    } catch { /* quota / private mode */ }
  }
}

/**
 * Load theme layouts from two sources (in this order) :
 *   1. localStorage — works in both web and Electron / file:// contexts.
 *   2. fetch('/themes/<id>/layout.json') — only in web (served by Vite).
 * localStorage takes precedence so the HUD Editor's customizations apply
 * immediately inside the packaged .exe, even without a backend server.
 */
/**
 * Merge a stored layout with the default layout, ensuring every zone
 * defined in code (e.g. `action_renseignement`, `phase_indicator`) is
 * available even when the persisted blob predates the addition. Stored
 * zones win when both are present, so the user's customisations are
 * preserved ; new zones added in later releases are seeded with their
 * default coordinates so the corresponding HUD module remains visible.
 */
function mergeLayoutWithDefault(stored: any, themeId: string): any {
  const defaults = THEMES[themeId]?.layout;
  if (!defaults) return stored;
  if (!stored || !stored.zones) return defaults;
  const mergedZones: Record<string, any> = { ...defaults.zones };
  // Stored entries override defaults — but we never let the merge drop
  // a default zone, since that's how `action_renseignement` was getting
  // lost on legacy layouts.
  for (const [name, zone] of Object.entries<any>(stored.zones)) {
    mergedZones[name] = zone;
  }
  return {
    ...defaults,
    ...stored,
    zones: mergedZones,
    sourceResolution: stored.sourceResolution || defaults.sourceResolution,
  };
}

export const loadThemeLayouts = async () => {
  for (const themeId of Object.keys(THEMES)) {
    // 1. Try localStorage first (works everywhere)
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(`${LAYOUT_STORAGE_PREFIX}${themeId}`);
        if (raw) {
          try {
            const stored = JSON.parse(raw);
            if (stored && stored.zones) {
              THEMES[themeId].layout = mergeLayoutWithDefault(stored, themeId);
              continue;
            }
          } catch (e) {
            // Corrupted JSON — remove the bad key so it does not block future
            // boots. This was a source of "white screen on relaunch" reports.
            console.warn('[themes] corrupted layout JSON, resetting', themeId, e);
            try { window.localStorage.removeItem(`${LAYOUT_STORAGE_PREFIX}${themeId}`); } catch { /* ignore */ }
          }
        }
      }
    } catch { /* ignore */ }

    // 2. Fallback : fetch from /themes/<id>/layout.json when served over http(s)
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      continue;
    }
    // Wrap the fetch in a 2 s timeout so a missing dev server does not hang
    // the whole app startup and cause a blank screen on relaunch.
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const response = await fetch(`/themes/${themeId}/layout.json`, { signal: controller.signal });
      clearTimeout(timeout);
      if (response.ok) {
        const customLayout = await response.json();
        if (customLayout && customLayout.zones) {
          THEMES[themeId].layout = mergeLayoutWithDefault(customLayout, themeId);
        }
      }
    } catch { /* ignore missing file / timeout / abort */ }
  }
};

export function saveThemeLayoutLocal(themeId: string, layout: any) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`${LAYOUT_STORAGE_PREFIX}${themeId}`, JSON.stringify(layout));
      // Apply immediately to live THEMES registry so any remount uses new layout.
      if (THEMES[themeId]) THEMES[themeId].layout = layout;
    }
  } catch { /* ignore quota / private mode */ }
}

/**
 * Apply a layout in-memory + notify subscribers without touching storage.
 * Used after a save-as-active flow has already persisted, so the running
 * GameScreen can pick up the new HUD without a full reload.
 */
export function applyLayoutLive(themeId: string, layout: any): void {
  if (THEMES[themeId]) THEMES[themeId].layout = layout;
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('layout:active_changed', { detail: { themeId } })); } catch { /* ignore */ }
  }
}

export function clearThemeLayoutLocal(themeId: string) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(`${LAYOUT_STORAGE_PREFIX}${themeId}`);
    }
  } catch { /* ignore */ }
}
