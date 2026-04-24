import { create } from 'zustand';

/**
 * Centralised user defaults — graphics preset reference, HUD profile id,
 * window mode, UI scale, and the last folder used for HUD / map / territory
 * exports. Per-domain stores (`graphicsStore`, `audioStore`, layout caches)
 * remain the source of truth for their own field — `defaultsStore` only
 * tracks cross-cutting preferences and last-used paths so a corruption of
 * one domain blob never bricks the boot.
 *
 * Persistence model :
 *   - localStorage key `conquistador_defaults_v1` is the canonical source.
 *   - Under Electron, `installLocalStorageMirror` (already wired in App.tsx)
 *     mirrors the write to `userData/conquistador-config.json`.
 *   - On boot, `loadDefaults()` parses + validates + repairs ; an irrecoverable
 *     blob falls back to `DEFAULT_PROFILE_V1` and a console warn is emitted.
 */

const STORAGE_KEY = 'conquistador_defaults_v1';

export type GraphicsPresetId = 'eco' | 'low' | 'medium' | 'high' | 'performance' | 'custom';
export type FullscreenMode = 'windowed' | 'borderless' | 'exclusive';

export interface DefaultsPaths {
  lastHudExportDir: string | null;
  lastMapExportDir: string | null;
  lastTerritoryExportDir: string | null;
  lastSaveDir: string | null;
}

export interface DefaultProfile {
  version: 1;
  graphics: {
    preset: GraphicsPresetId;
    resolution: { w: number; h: number } | 'auto';
    fullscreen: FullscreenMode;
    vsync: boolean;
    uiScale: number; // 0.5 .. 2
  };
  hud: {
    activeProfileId: string;
    lockPositions: boolean;
    /** Forced to `true` in production — kept here so the field is explicit. */
    clampToViewport: true;
  };
  audio: { muted: boolean; volume: number };
  paths: DefaultsPaths;
}

export const DEFAULT_PROFILE_V1: DefaultProfile = {
  version: 1,
  graphics: {
    preset: 'medium',
    resolution: 'auto',
    fullscreen: 'borderless',
    vsync: true,
    uiScale: 1,
  },
  hud: {
    activeProfileId: 'default',
    lockPositions: false,
    clampToViewport: true,
  },
  audio: { muted: false, volume: 0.4 },
  paths: {
    lastHudExportDir: null,
    lastMapExportDir: null,
    lastTerritoryExportDir: null,
    lastSaveDir: null,
  },
};

const VALID_PRESETS: GraphicsPresetId[] = ['eco', 'low', 'medium', 'high', 'performance', 'custom'];
const VALID_FULLSCREEN: FullscreenMode[] = ['windowed', 'borderless', 'exclusive'];

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Best-effort repair of a partially-corrupt profile. Unknown fields are
 * silently dropped. Out-of-range fields snap to safe values. Returns a
 * new fully-populated `DefaultProfile` ready to use.
 */
export function repairProfile(raw: unknown): DefaultProfile {
  const base = JSON.parse(JSON.stringify(DEFAULT_PROFILE_V1)) as DefaultProfile;
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, any>;

  // Graphics
  if (r.graphics && typeof r.graphics === 'object') {
    const g = r.graphics as Record<string, any>;
    base.graphics.preset = VALID_PRESETS.includes(g.preset) ? g.preset : base.graphics.preset;
    if (g.resolution === 'auto') {
      base.graphics.resolution = 'auto';
    } else if (g.resolution && typeof g.resolution === 'object'
      && Number.isFinite(g.resolution.w) && Number.isFinite(g.resolution.h)) {
      const w = clamp(g.resolution.w, 800, 7680);
      const h = clamp(g.resolution.h, 600, 4320);
      base.graphics.resolution = { w, h };
    }
    base.graphics.fullscreen = VALID_FULLSCREEN.includes(g.fullscreen) ? g.fullscreen : base.graphics.fullscreen;
    base.graphics.vsync = typeof g.vsync === 'boolean' ? g.vsync : base.graphics.vsync;
    base.graphics.uiScale = typeof g.uiScale === 'number' ? clamp(g.uiScale, 0.5, 2) : base.graphics.uiScale;
  }

  // HUD
  if (r.hud && typeof r.hud === 'object') {
    const h = r.hud as Record<string, any>;
    base.hud.activeProfileId = typeof h.activeProfileId === 'string' && h.activeProfileId.length > 0
      ? h.activeProfileId
      : base.hud.activeProfileId;
    base.hud.lockPositions = typeof h.lockPositions === 'boolean' ? h.lockPositions : base.hud.lockPositions;
    // clampToViewport is always true — never trust an incoming `false`.
  }

  // Audio
  if (r.audio && typeof r.audio === 'object') {
    const a = r.audio as Record<string, any>;
    base.audio.muted = typeof a.muted === 'boolean' ? a.muted : base.audio.muted;
    base.audio.volume = typeof a.volume === 'number' ? clamp(a.volume, 0, 1) : base.audio.volume;
  }

  // Paths
  if (r.paths && typeof r.paths === 'object') {
    const p = r.paths as Record<string, any>;
    base.paths.lastHudExportDir = typeof p.lastHudExportDir === 'string' ? p.lastHudExportDir : null;
    base.paths.lastMapExportDir = typeof p.lastMapExportDir === 'string' ? p.lastMapExportDir : null;
    base.paths.lastTerritoryExportDir = typeof p.lastTerritoryExportDir === 'string' ? p.lastTerritoryExportDir : null;
    base.paths.lastSaveDir = typeof p.lastSaveDir === 'string' ? p.lastSaveDir : null;
  }

  return base;
}

/** Validate without mutating — returns true only if every field looks sane. */
export function validateProfile(raw: unknown): raw is DefaultProfile {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, any>;
  if (r.version !== 1) return false;
  if (!r.graphics || !r.hud || !r.audio || !r.paths) return false;
  if (!VALID_PRESETS.includes(r.graphics.preset)) return false;
  if (!VALID_FULLSCREEN.includes(r.graphics.fullscreen)) return false;
  if (typeof r.audio.volume !== 'number') return false;
  return true;
}

function loadFromStorage(): DefaultProfile {
  if (typeof window === 'undefined') return JSON.parse(JSON.stringify(DEFAULT_PROFILE_V1));
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_PROFILE_V1));
    const parsed = JSON.parse(raw);
    if (validateProfile(parsed)) return parsed;
    // Partially valid — repair instead of nuking.
    const repaired = repairProfile(parsed);
    console.warn('[defaultsStore] profile partially invalid, repaired');
    return repaired;
  } catch (e) {
    console.warn('[defaultsStore] profile JSON corrupted, falling back to DEFAULT_PROFILE_V1', e);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    return JSON.parse(JSON.stringify(DEFAULT_PROFILE_V1));
  }
}

function persist(profile: DefaultProfile) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); }
  catch { /* quota / private mode */ }
}

interface DefaultsStore {
  profile: DefaultProfile;
  setGraphicsPreset: (p: GraphicsPresetId) => void;
  setResolution: (r: { w: number; h: number } | 'auto') => void;
  setFullscreen: (m: FullscreenMode) => void;
  setUiScale: (s: number) => void;
  setActiveHudProfile: (id: string) => void;
  setHudLock: (locked: boolean) => void;
  setLastExportDir: (kind: 'hud' | 'map' | 'territory' | 'save', dir: string | null) => void;
  resetToDefault: () => void;
  /** Re-load from localStorage. Useful after IPC hydrate. */
  reload: () => void;
}

export const useDefaultsStore = create<DefaultsStore>((set, get) => ({
  profile: loadFromStorage(),

  setGraphicsPreset: (p) => {
    const next = { ...get().profile, graphics: { ...get().profile.graphics, preset: p } };
    set({ profile: next });
    persist(next);
  },
  setResolution: (r) => {
    const next = { ...get().profile, graphics: { ...get().profile.graphics, resolution: r } };
    set({ profile: next });
    persist(next);
  },
  setFullscreen: (m) => {
    const next = { ...get().profile, graphics: { ...get().profile.graphics, fullscreen: m } };
    set({ profile: next });
    persist(next);
  },
  setUiScale: (s) => {
    const clamped = clamp(s, 0.5, 2);
    const next = { ...get().profile, graphics: { ...get().profile.graphics, uiScale: clamped } };
    set({ profile: next });
    persist(next);
  },
  setActiveHudProfile: (id) => {
    const next = { ...get().profile, hud: { ...get().profile.hud, activeProfileId: id } };
    set({ profile: next });
    persist(next);
  },
  setHudLock: (locked) => {
    const next = { ...get().profile, hud: { ...get().profile.hud, lockPositions: locked } };
    set({ profile: next });
    persist(next);
  },
  setLastExportDir: (kind, dir) => {
    const key =
      kind === 'hud' ? 'lastHudExportDir' :
      kind === 'map' ? 'lastMapExportDir' :
      kind === 'territory' ? 'lastTerritoryExportDir' :
      'lastSaveDir';
    const next = {
      ...get().profile,
      paths: { ...get().profile.paths, [key]: dir },
    };
    set({ profile: next });
    persist(next);
  },
  resetToDefault: () => {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_PROFILE_V1)) as DefaultProfile;
    set({ profile: fresh });
    persist(fresh);
  },
  reload: () => {
    set({ profile: loadFromStorage() });
  },
}));

/** Convenience accessor for non-React modules (systems, helpers). */
export function getDefaults(): DefaultProfile {
  return useDefaultsStore.getState().profile;
}
