import { ThemeMeta } from '../models/types';

const defaultLayout = {
  sourceResolution: { width: 1920, height: 1080 },
  zones: {
    map: { x: 490, y: 178, width: 931, height: 831, zIndex: 10 },
    
    // Top Bar (can be moved anywhere now)
    topBar_tour: { x: 57, y: 40, width: 200, height: 60, zIndex: 20 },
    topBar_faction: { x: 268, y: 10, width: 345, height: 64, zIndex: 20 },
    topBar_settings: { x: 1840, y: 10, width: 60, height: 64, zIndex: 20 },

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
    action_paix: { x: 1530, y: 660, width: 340, height: 120, zIndex: 20 },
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
}

/**
 * Load theme layouts from two sources (in this order) :
 *   1. localStorage — works in both web and Electron / file:// contexts.
 *   2. fetch('/themes/<id>/layout.json') — only in web (served by Vite).
 * localStorage takes precedence so the HUD Editor's customizations apply
 * immediately inside the packaged .exe, even without a backend server.
 */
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
              THEMES[themeId].layout = stored;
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
        if (customLayout && customLayout.zones) THEMES[themeId].layout = customLayout;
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

export function clearThemeLayoutLocal(themeId: string) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(`${LAYOUT_STORAGE_PREFIX}${themeId}`);
    }
  } catch { /* ignore */ }
}
