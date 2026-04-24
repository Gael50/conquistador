/**
 * Shared storage bridge — unifies the configuration storage between the web
 * (localStorage under http(s)) and the packaged .exe (localStorage under
 * file://, which lives in a different storage scope). Without this bridge,
 * HUD / graphics / tracker preferences written while using the dev web
 * server are not visible to the Electron packaged build.
 *
 * Strategy :
 *   - Under Electron, mirror every `conquistador_*` localStorage key to a
 *     JSON file in userData via the preload-exposed IPC bridge.
 *   - On boot under Electron, hydrate localStorage from that JSON file.
 *   - Under plain web, behave as a transparent localStorage passthrough.
 *
 * Net effect : the editor's "masqué" zones stay masqués in the .exe, audio
 * prefs survive a rebuild, and the UltraView tracker persists across builds.
 */

const KEY_PREFIX = 'conquistador_';
const BRIDGE_VERSION = 1;

export interface SaveDialogOpts {
  defaultPath?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
  title?: string;
}
export interface OpenDialogOpts extends SaveDialogOpts {}

type IpcBridge = {
  loadConfig: (key: string) => Promise<unknown>;
  saveConfig: (key: string, value: unknown) => Promise<boolean>;
  listConfigKeys?: () => Promise<string[]>;
  quitApp?: () => Promise<boolean>;
  showSaveDialog?: (opts: SaveDialogOpts) => Promise<string | null>;
  showOpenDialog?: (opts: OpenDialogOpts) => Promise<string | null>;
  writeJsonFile?: (path: string, data: unknown) => Promise<boolean>;
  readJsonFile?: (path: string) => Promise<unknown>;
};

/**
 * Ask the Electron main process to quit. Returns true if the call was
 * dispatched, false if there is no bridge (e.g. running under plain web).
 * Callers should fall back to a navigation action on web.
 */
export async function quitApp(): Promise<boolean> {
  const bridge = getBridge();
  if (!bridge || typeof bridge.quitApp !== 'function') return false;
  try { await bridge.quitApp(); return true; }
  catch { return false; }
}

/**
 * Native save dialog wrapper. Returns the selected path or null if the
 * user cancelled or the bridge is unavailable. Web fallbacks should use
 * `URL.createObjectURL` + `<a download>` instead.
 */
export async function showSaveDialog(opts: SaveDialogOpts): Promise<string | null> {
  const bridge = getBridge();
  if (!bridge || typeof bridge.showSaveDialog !== 'function') return null;
  try { return await bridge.showSaveDialog(opts); }
  catch { return null; }
}

/** Native open dialog wrapper. Same null semantics as `showSaveDialog`. */
export async function showOpenDialog(opts: OpenDialogOpts): Promise<string | null> {
  const bridge = getBridge();
  if (!bridge || typeof bridge.showOpenDialog !== 'function') return null;
  try { return await bridge.showOpenDialog(opts); }
  catch { return null; }
}

/** Write JSON to an absolute path via the Electron bridge. False if no bridge. */
export async function writeJsonFile(absPath: string, data: unknown): Promise<boolean> {
  const bridge = getBridge();
  if (!bridge || typeof bridge.writeJsonFile !== 'function') return false;
  try { return await bridge.writeJsonFile(absPath, data); }
  catch { return false; }
}

/** Read JSON from an absolute path via the Electron bridge. Null if no bridge. */
export async function readJsonFile<T = unknown>(absPath: string): Promise<T | null> {
  const bridge = getBridge();
  if (!bridge || typeof bridge.readJsonFile !== 'function') return null;
  try { return (await bridge.readJsonFile(absPath)) as T | null; }
  catch { return null; }
}

/**
 * Browser fallback when the Electron bridge is unavailable. Triggers a
 * download via a Blob URL and a synthetic anchor click. Returns true once
 * the download has been dispatched. Best-effort — never throws.
 */
export function downloadJsonInBrowser(filename: string, data: unknown): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch { return false; }
}

function getBridge(): IpcBridge | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  if (w.conquistador && typeof w.conquistador.loadConfig === 'function') return w.conquistador as IpcBridge;
  return null;
}

/** True if an Electron IPC bridge is available. */
export function hasElectronBridge(): boolean { return !!getBridge(); }

/**
 * Hydrate localStorage from the Electron config file so components that read
 * localStorage synchronously see the same values in web + .exe. Call once at
 * app start (before components mount).
 */
export async function hydrateFromBridge(): Promise<void> {
  const bridge = getBridge();
  if (!bridge || typeof window === 'undefined') return;
  try {
    const keys = bridge.listConfigKeys ? await bridge.listConfigKeys() : [];
    for (const k of keys) {
      if (!k.startsWith(KEY_PREFIX)) continue;
      const value = await bridge.loadConfig(k);
      if (value == null) continue;
      try { window.localStorage.setItem(k, JSON.stringify(value)); }
      catch { /* quota / private mode */ }
    }
  } catch (e) {
    console.warn('[sharedStorage] hydrate failed', e);
  }
}

/** Save a conquistador config key to BOTH localStorage and the Electron file. */
export function saveConquistadorConfig(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  const k = key.startsWith(KEY_PREFIX) ? key : `${KEY_PREFIX}${key}`;
  try { window.localStorage.setItem(k, JSON.stringify(value)); } catch { /* ignore */ }
  const bridge = getBridge();
  if (bridge) {
    bridge.saveConfig(k, value).catch(() => { /* best-effort */ });
  }
}

/** Read a conquistador config key from localStorage (assumes already hydrated). */
export function readConquistadorConfig<T = unknown>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const k = key.startsWith(KEY_PREFIX) ? key : `${KEY_PREFIX}${key}`;
  try {
    const raw = window.localStorage.getItem(k);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch { return fallback; }
}

/**
 * In-flight IPC writes — `installLocalStorageMirror` enqueues each
 * `bridge.saveConfig` call here so callers can `await flushBridgeNow()`
 * to guarantee the on-disk JSON file has caught up before the user
 * relaunches the .exe. Without this, "save HUD" might never land in
 * `userData/conquistador-config.json` if the app is closed too fast.
 */
const pendingBridgeWrites: Set<Promise<unknown>> = new Set();

/**
 * Auto-mirror localStorage writes of `conquistador_*` keys to the bridge by
 * monkey-patching localStorage.setItem. Transparent to calling code, but let
 * existing stores keep their plain localStorage calls.
 */
export function installLocalStorageMirror(): void {
  if (typeof window === 'undefined') return;
  const bridge = getBridge();
  if (!bridge) return;
  const orig = window.localStorage.setItem.bind(window.localStorage);
  const patched: typeof window.localStorage.setItem = (key, value) => {
    orig(key, value);
    if (key.startsWith(KEY_PREFIX)) {
      let parsed: unknown = value;
      try { parsed = JSON.parse(value); } catch { /* stored as raw string */ }
      const p = bridge.saveConfig(key, parsed).catch(() => { /* ignore */ });
      pendingBridgeWrites.add(p);
      // Auto-evict on completion so the set doesn't grow unbounded.
      p.finally(() => { pendingBridgeWrites.delete(p); });
    }
  };
  window.localStorage.setItem = patched;
}

/**
 * Wait until every queued IPC write has resolved. Use before triggering
 * an "exit and relaunch" UX so the user's just-saved HUD survives the
 * round-trip.
 */
export async function flushBridgeNow(): Promise<void> {
  if (pendingBridgeWrites.size === 0) return;
  await Promise.allSettled(Array.from(pendingBridgeWrites));
}

export const SHARED_STORAGE_VERSION = BRIDGE_VERSION;
