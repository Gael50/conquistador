import { create } from 'zustand';
import { useDefaultsStore } from './defaultsStore';

/**
 * HUD profiles — named bundles of per-module settings (visibility, position,
 * size, anchoring, opacity, lock, contextual visibility). The store is
 * additive : it does NOT replace the legacy `conquistador_layout_*` blobs
 * driven by the editors. It sits on top of them and lets the player flip
 * between curated presets without rewriting their custom layout.
 *
 * Persistence : a single `conquistador_hud_profiles_v1` localStorage blob
 * holds every user-defined profile. Built-in profiles live in code so they
 * survive a wipe and can never be deleted (only duplicated, then edited).
 *
 * Source-grid coordinate system is the same `1920×1080` reference used by
 * `defaultLayout.sourceResolution` in `data/themes.ts`. All `clampPosition`
 * / `clampSize` calls happen against that grid before persist, so a
 * malformed import can never push a module off-screen.
 */

const STORAGE_KEY = 'conquistador_hud_profiles_v1';

export type AnchorId =
  | 'tl' | 'tc' | 'tr'
  | 'ml' | 'mc' | 'mr'
  | 'bl' | 'bc' | 'br';

export type ModuleDisplay = 'compact' | 'detailed' | 'auto';

export type ContextualVisibility =
  | 'always'
  | 'phase-action'
  | 'phase-production'
  | 'combat-only'
  | 'selected-territory'
  | 'never';

export interface HudModuleConfig {
  id: string;
  visible: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  opacity: number;
  anchor: AnchorId;
  locked: boolean;
  display: ModuleDisplay;
  contextualVisibility: ContextualVisibility;
  custom: Record<string, unknown>;
}

export interface HudProfile {
  id: string;
  name: string;
  builtIn: boolean;
  createdAt: number;
  modules: Record<string, HudModuleConfig>;
}

const SOURCE_W = 1920;
const SOURCE_H = 1080;
const SAFE_INSET = 8;

/** Clamp a position so the module never escapes the safe viewport area. */
export function clampPosition(
  pos: { x: number; y: number },
  size: { width: number; height: number },
): { x: number; y: number } {
  const maxX = Math.max(SAFE_INSET, SOURCE_W - size.width - SAFE_INSET);
  const maxY = Math.max(SAFE_INSET, SOURCE_H - size.height - SAFE_INSET);
  return {
    x: Math.max(SAFE_INSET, Math.min(maxX, Number.isFinite(pos.x) ? pos.x : SAFE_INSET)),
    y: Math.max(SAFE_INSET, Math.min(maxY, Number.isFinite(pos.y) ? pos.y : SAFE_INSET)),
  };
}

/** Clamp a size to a sensible range so the module stays usable. */
export function clampSize(size: { width: number; height: number }): { width: number; height: number } {
  const w = Math.max(20, Math.min(SOURCE_W - SAFE_INSET * 2, Number.isFinite(size.width) ? size.width : 100));
  const h = Math.max(20, Math.min(SOURCE_H - SAFE_INSET * 2, Number.isFinite(size.height) ? size.height : 60));
  return { width: w, height: h };
}

/** Default empty module — only the id is required, everything else has a fallback. */
function defaultModule(id: string, overrides?: Partial<HudModuleConfig>): HudModuleConfig {
  const size = clampSize({ width: 200, height: 60, ...(overrides?.size as any) });
  const position = clampPosition({ x: 30, y: 30, ...(overrides?.position as any) }, size);
  return {
    id,
    visible: true,
    position,
    size,
    zIndex: 20,
    opacity: 1,
    anchor: 'tl',
    locked: false,
    display: 'auto',
    contextualVisibility: 'always',
    custom: {},
    ...(overrides ? { ...overrides, position, size } : {}),
  };
}

/** Curated built-ins. Keep small (5) so the picker stays scannable. */
const BUILT_IN_PROFILES: HudProfile[] = [
  {
    id: 'default',
    name: 'Défaut',
    builtIn: true,
    createdAt: 0,
    modules: {
      res_or:        defaultModule('res_or',        { position: { x: 1200, y: 10 }, size: { width: 150, height: 64 } }),
      res_soldat:    defaultModule('res_soldat',    { position: { x: 1350, y: 10 }, size: { width: 150, height: 64 } }),
      res_eau:       defaultModule('res_eau',       { position: { x: 1500, y: 10 }, size: { width: 150, height: 64 } }),
      res_nourriture:defaultModule('res_nourriture',{ position: { x: 1650, y: 10 }, size: { width: 150, height: 64 } }),
      faction_1:     defaultModule('faction_1',     { position: { x: 30, y: 140 }, size: { width: 400, height: 86 } }),
      journal:       defaultModule('journal',       { position: { x: 40, y: 770 }, size: { width: 420, height: 280 } }),
    },
  },
  {
    id: 'compact',
    name: 'Compact 1366×768',
    builtIn: true,
    createdAt: 0,
    modules: {
      res_or:        defaultModule('res_or',        { position: { x: 1100, y: 8 },  size: { width: 110, height: 48 } }),
      res_soldat:    defaultModule('res_soldat',    { position: { x: 1220, y: 8 },  size: { width: 110, height: 48 } }),
      res_eau:       defaultModule('res_eau',       { position: { x: 1340, y: 8 },  size: { width: 110, height: 48 } }),
      res_nourriture:defaultModule('res_nourriture',{ position: { x: 1460, y: 8 },  size: { width: 110, height: 48 } }),
      faction_1:     defaultModule('faction_1',     { position: { x: 16, y: 110 }, size: { width: 320, height: 70 } }),
      journal:       defaultModule('journal',       { position: { x: 16, y: 700 }, size: { width: 320, height: 200 }, display: 'compact' }),
    },
  },
  {
    id: 'large_tv',
    name: 'Large TV 4K',
    builtIn: true,
    createdAt: 0,
    modules: {
      res_or:        defaultModule('res_or',        { position: { x: 1380, y: 12 }, size: { width: 200, height: 80 } }),
      res_soldat:    defaultModule('res_soldat',    { position: { x: 1590, y: 12 }, size: { width: 200, height: 80 } }),
      res_eau:       defaultModule('res_eau',       { position: { x: 12, y: 12 },   size: { width: 200, height: 80 } }),
      res_nourriture:defaultModule('res_nourriture',{ position: { x: 222, y: 12 },  size: { width: 200, height: 80 } }),
      faction_1:     defaultModule('faction_1',     { position: { x: 20, y: 160 }, size: { width: 460, height: 100 } }),
      journal:       defaultModule('journal',       { position: { x: 20, y: 760 }, size: { width: 520, height: 300 }, display: 'detailed' }),
    },
  },
  {
    id: 'pro_minimal',
    name: 'Pro minimaliste',
    builtIn: true,
    createdAt: 0,
    modules: {
      res_or:        defaultModule('res_or',        { position: { x: 1260, y: 8 }, size: { width: 130, height: 50 } }),
      res_soldat:    defaultModule('res_soldat',    { position: { x: 1400, y: 8 }, size: { width: 130, height: 50 } }),
      res_eau:       defaultModule('res_eau',       { position: { x: 1540, y: 8 }, size: { width: 130, height: 50 } }),
      res_nourriture:defaultModule('res_nourriture',{ position: { x: 1680, y: 8 }, size: { width: 130, height: 50 } }),
      faction_1:     defaultModule('faction_1',     { position: { x: 12, y: 150 }, size: { width: 280, height: 70 }, contextualVisibility: 'always' }),
      journal:       defaultModule('journal',       { position: { x: 12, y: 760 }, size: { width: 280, height: 200 }, contextualVisibility: 'phase-action', display: 'compact' }),
    },
  },
  {
    id: 'streamer',
    name: 'Streamer (overlay)',
    builtIn: true,
    createdAt: 0,
    modules: {
      // Reserve top-right for webcam — push resources to top-left.
      res_or:        defaultModule('res_or',        { position: { x: 12, y: 12 },   size: { width: 150, height: 60 } }),
      res_soldat:    defaultModule('res_soldat',    { position: { x: 170, y: 12 }, size: { width: 150, height: 60 } }),
      res_eau:       defaultModule('res_eau',       { position: { x: 330, y: 12 }, size: { width: 150, height: 60 } }),
      res_nourriture:defaultModule('res_nourriture',{ position: { x: 490, y: 12 }, size: { width: 150, height: 60 } }),
      faction_1:     defaultModule('faction_1',     { position: { x: 12, y: 200 }, size: { width: 400, height: 90 } }),
      journal:       defaultModule('journal',       { position: { x: 12, y: 700 }, size: { width: 600, height: 320 }, display: 'detailed' }),
    },
  },
];

interface PersistedBlob {
  version: 1;
  userProfiles: HudProfile[];
}

function loadUserProfiles(): HudProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PersistedBlob;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.userProfiles)) return [];
    return parsed.userProfiles
      .filter((p) => p && typeof p.id === 'string' && p.id !== '' && !p.builtIn)
      .map((p) => repairUserProfile(p));
  } catch (e) {
    console.warn('[hudProfileStore] failed to load user profiles, ignoring blob', e);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    return [];
  }
}

function persist(userProfiles: HudProfile[]) {
  if (typeof window === 'undefined') return;
  try {
    const blob: PersistedBlob = { version: 1, userProfiles: userProfiles.filter((p) => !p.builtIn) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(blob));
  } catch { /* quota / private mode */ }
}

/** Repair every module of a user profile so corrupted coords cannot crash the HUD. */
function repairUserProfile(p: HudProfile): HudProfile {
  const repairedModules: Record<string, HudModuleConfig> = {};
  for (const [id, m] of Object.entries(p.modules || {})) {
    const size = clampSize(m?.size || { width: 100, height: 60 });
    const position = clampPosition(m?.position || { x: 0, y: 0 }, size);
    repairedModules[id] = {
      id,
      visible: typeof m?.visible === 'boolean' ? m.visible : true,
      position,
      size,
      zIndex: Number.isFinite(m?.zIndex) ? m.zIndex : 20,
      opacity: typeof m?.opacity === 'number' ? Math.max(0, Math.min(1, m.opacity)) : 1,
      anchor: m?.anchor || 'tl',
      locked: !!m?.locked,
      display: m?.display || 'auto',
      contextualVisibility: m?.contextualVisibility || 'always',
      custom: (m?.custom && typeof m.custom === 'object') ? m.custom : {},
    };
  }
  return {
    id: p.id,
    name: typeof p.name === 'string' && p.name.length > 0 ? p.name : p.id,
    builtIn: false,
    createdAt: Number.isFinite(p.createdAt) ? p.createdAt : Date.now(),
    modules: repairedModules,
  };
}

interface HudProfileStore {
  builtIn: HudProfile[];
  user: HudProfile[];
  /** Convenience selector — returns the active profile, falling back to default. */
  getActive: () => HudProfile;
  setActive: (id: string) => void;
  duplicate: (sourceId: string, newName: string) => string;
  rename: (id: string, name: string) => void;
  delete: (id: string) => void;
  patchModule: (profileId: string, moduleId: string, patch: Partial<HudModuleConfig>) => void;
  resetUserProfile: (profileId: string) => void;
  exportProfile: (id: string) => HudProfile | null;
  importProfile: (raw: unknown) => string | null;
}

export const useHudProfileStore = create<HudProfileStore>((set, get) => ({
  builtIn: BUILT_IN_PROFILES,
  user: loadUserProfiles(),

  getActive: () => {
    const activeId = useDefaultsStore.getState().profile.hud.activeProfileId;
    const all = [...get().builtIn, ...get().user];
    return all.find((p) => p.id === activeId) || get().builtIn[0];
  },

  setActive: (id) => {
    const exists = [...get().builtIn, ...get().user].some((p) => p.id === id);
    if (!exists) return;
    useDefaultsStore.getState().setActiveHudProfile(id);
  },

  duplicate: (sourceId, newName) => {
    const all = [...get().builtIn, ...get().user];
    const source = all.find((p) => p.id === sourceId);
    if (!source) return '';
    const id = `user_${Date.now().toString(36)}`;
    const copy: HudProfile = {
      id,
      name: newName || `${source.name} (copie)`,
      builtIn: false,
      createdAt: Date.now(),
      modules: JSON.parse(JSON.stringify(source.modules)),
    };
    const nextUser = [...get().user, copy];
    set({ user: nextUser });
    persist(nextUser);
    return id;
  },

  rename: (id, name) => {
    const nextUser = get().user.map((p) => p.id === id ? { ...p, name } : p);
    set({ user: nextUser });
    persist(nextUser);
  },

  delete: (id) => {
    // Built-ins are protected — silently no-op.
    if (get().builtIn.some((p) => p.id === id)) return;
    const nextUser = get().user.filter((p) => p.id !== id);
    set({ user: nextUser });
    persist(nextUser);
    // If the deleted profile was active, snap back to default.
    if (useDefaultsStore.getState().profile.hud.activeProfileId === id) {
      useDefaultsStore.getState().setActiveHudProfile('default');
    }
  },

  patchModule: (profileId, moduleId, patch) => {
    // Built-in profiles are immutable — refuse to mutate to keep them
    // available as a sane fallback.
    if (get().builtIn.some((p) => p.id === profileId)) {
      console.warn('[hudProfileStore] refusing to patch built-in profile', profileId);
      return;
    }
    const nextUser = get().user.map((p) => {
      if (p.id !== profileId) return p;
      const existing = p.modules[moduleId] || defaultModule(moduleId);
      const merged: HudModuleConfig = { ...existing, ...patch };
      // Always clamp position+size before persist so a sloppy caller cannot
      // push the module off screen.
      merged.size = clampSize(merged.size);
      merged.position = clampPosition(merged.position, merged.size);
      return { ...p, modules: { ...p.modules, [moduleId]: merged } };
    });
    set({ user: nextUser });
    persist(nextUser);
  },

  resetUserProfile: (profileId) => {
    if (get().builtIn.some((p) => p.id === profileId)) return;
    const nextUser = get().user.map((p) => p.id === profileId
      ? { ...p, modules: JSON.parse(JSON.stringify(get().builtIn[0].modules)) }
      : p);
    set({ user: nextUser });
    persist(nextUser);
  },

  exportProfile: (id) => {
    return [...get().builtIn, ...get().user].find((p) => p.id === id) || null;
  },

  importProfile: (raw) => {
    if (!raw || typeof raw !== 'object') return null;
    const candidate = raw as Partial<HudProfile>;
    if (!candidate.modules || typeof candidate.modules !== 'object') return null;
    const id = `user_${Date.now().toString(36)}`;
    const profile: HudProfile = repairUserProfile({
      id,
      name: candidate.name || 'Profil importé',
      builtIn: false,
      createdAt: Date.now(),
      modules: candidate.modules as Record<string, HudModuleConfig>,
    });
    const nextUser = [...get().user, profile];
    set({ user: nextUser });
    persist(nextUser);
    return id;
  },
}));

/** Convenience accessor for non-React modules. */
export function getActiveHudProfile(): HudProfile {
  return useHudProfileStore.getState().getActive();
}
