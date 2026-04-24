/**
 * Conquistador preload. Exposes a small, safe IPC bridge so the renderer
 * can persist user configuration (HUD layout, territory edits, graphics
 * prefs, audio prefs) to the OS userData directory — which is shared across
 * web dev and packaged .exe runs via the same JSON format.
 *
 * Keep the surface minimal : no Node primitives leak into the renderer.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('conquistador', {
  isElectron: true,
  version: process.versions.electron,
  platform: process.platform,

  /** Load a config key. Returns parsed JSON or null if missing. */
  loadConfig: async (key) => {
    try { return await ipcRenderer.invoke('conquistador:loadConfig', key); }
    catch { return null; }
  },
  /** Save a config key. Value is JSON-stringified server-side. */
  saveConfig: async (key, value) => {
    try { return await ipcRenderer.invoke('conquistador:saveConfig', { key, value }); }
    catch { return false; }
  },
  /** List known config keys. */
  listConfigKeys: async () => {
    try { return await ipcRenderer.invoke('conquistador:listConfigKeys'); }
    catch { return []; }
  },

  /**
   * Quit the Electron application. Returns true on success, false on any
   * error. The renderer must not assume the call resolves — once quit is
   * accepted, the process is torn down.
   */
  quitApp: async () => {
    try { await ipcRenderer.invoke('conquistador:quitApp'); return true; }
    catch { return false; }
  },

  /**
   * Native save dialog. Returns the selected absolute path or null if the
   * user cancelled. `defaultPath` should be a full file path (folder + name)
   * — pass `null` to let the OS choose. `filters` follows Electron's
   * standard `{ name, extensions }` shape.
   */
  showSaveDialog: async (opts) => {
    try { return await ipcRenderer.invoke('conquistador:showSaveDialog', opts || {}); }
    catch { return null; }
  },

  /**
   * Native open dialog. Returns the selected absolute path or null if the
   * user cancelled. Multi-select is intentionally disabled at the bridge
   * level — every export/import flow in Conquistador works on a single
   * file at a time.
   */
  showOpenDialog: async (opts) => {
    try { return await ipcRenderer.invoke('conquistador:showOpenDialog', opts || {}); }
    catch { return null; }
  },

  /**
   * Write a JSON-serialisable value to an absolute path. Returns true on
   * success, false otherwise. The renderer is responsible for choosing the
   * path (typically via `showSaveDialog`).
   */
  writeJsonFile: async (absPath, data) => {
    try { return await ipcRenderer.invoke('conquistador:writeJsonFile', { path: absPath, data }); }
    catch { return false; }
  },

  /**
   * Read a JSON file at an absolute path. Returns the parsed value or null
   * on missing file / parse error / read error.
   */
  readJsonFile: async (absPath) => {
    try { return await ipcRenderer.invoke('conquistador:readJsonFile', absPath); }
    catch { return null; }
  },
});
