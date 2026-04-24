/**
 * Conquistador Electron main process.
 *
 * Responsibilities :
 *  - Load the Vite dev server in development, or the static build in prod.
 *  - Bind the window to the real display work area so the HUD never
 *    overflows the screen (root cause of "resolution dépasse l'écran"
 *    reports on smaller laptops / scaled displays).
 *  - Expose a file-backed config bridge (userData/conquistador/config.json)
 *    so Web and .exe share the same HUD / territory / graphics / audio
 *    settings instead of relying on a localStorage scope that differs
 *    between file:// and http://.
 */

const { app, BrowserWindow, shell, Menu, screen, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !!process.env.VITE_DEV_SERVER_URL;

/** Path to the unified config file. Shared Web ↔ .exe via ConfigBridge. */
function configPath() {
  return path.join(app.getPath('userData'), 'conquistador-config.json');
}

function readConfigFile() {
  try {
    const p = configPath();
    if (!fs.existsSync(p)) return {};
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw) || {};
  } catch (e) {
    console.warn('[electron] readConfig failed', e);
    return {};
  }
}

function writeConfigFile(obj) {
  try {
    const p = configPath();
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('[electron] writeConfig failed', e);
    return false;
  }
}

function registerIpc() {
  ipcMain.handle('conquistador:loadConfig', (_evt, key) => {
    const cfg = readConfigFile();
    return cfg[key] ?? null;
  });
  ipcMain.handle('conquistador:saveConfig', (_evt, { key, value }) => {
    const cfg = readConfigFile();
    cfg[key] = value;
    return writeConfigFile(cfg);
  });
  ipcMain.handle('conquistador:listConfigKeys', () => {
    return Object.keys(readConfigFile());
  });
  // Renderer-triggered quit. Closing all windows triggers `window-all-closed`
  // which calls `app.quit()` on non-darwin platforms; on macOS the app stays
  // alive per platform convention. We also call `app.quit()` directly so the
  // behaviour is consistent across platforms from a user-action perspective.
  ipcMain.handle('conquistador:quitApp', () => {
    try {
      for (const w of BrowserWindow.getAllWindows()) {
        try { w.close(); } catch { /* ignore */ }
      }
      app.quit();
      return true;
    } catch (e) {
      console.error('[electron] quitApp failed', e);
      return false;
    }
  });

  // Native save / open dialogs. The renderer provides only `defaultPath`
  // (folder or full file path), `filters`, and a suggested file name —
  // we never expose `options.properties` so the bridge stays single-file.
  ipcMain.handle('conquistador:showSaveDialog', async (evt, opts) => {
    const win = BrowserWindow.fromWebContents(evt.sender);
    if (!win) return null;
    try {
      const result = await dialog.showSaveDialog(win, {
        defaultPath: opts?.defaultPath || undefined,
        filters: Array.isArray(opts?.filters) ? opts.filters : undefined,
        title: opts?.title || 'Enregistrer',
      });
      if (result.canceled || !result.filePath) return null;
      return result.filePath;
    } catch (e) {
      console.error('[electron] showSaveDialog failed', e);
      return null;
    }
  });
  // Generic JSON file IO — write to / read from an absolute path chosen by
  // the user. Path validation is best-effort: we rely on the OS dialog to
  // produce a sensible path. The renderer must never construct paths from
  // unsafe input.
  ipcMain.handle('conquistador:writeJsonFile', (_evt, payload) => {
    try {
      const target = payload && typeof payload.path === 'string' ? payload.path : null;
      if (!target) return false;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, JSON.stringify(payload.data, null, 2), 'utf8');
      return true;
    } catch (e) {
      console.error('[electron] writeJsonFile failed', e);
      return false;
    }
  });
  ipcMain.handle('conquistador:readJsonFile', (_evt, target) => {
    try {
      if (typeof target !== 'string' || !fs.existsSync(target)) return null;
      const raw = fs.readFileSync(target, 'utf8');
      return JSON.parse(raw);
    } catch (e) {
      console.warn('[electron] readJsonFile failed', e);
      return null;
    }
  });
  ipcMain.handle('conquistador:showOpenDialog', async (evt, opts) => {
    const win = BrowserWindow.fromWebContents(evt.sender);
    if (!win) return null;
    try {
      const result = await dialog.showOpenDialog(win, {
        defaultPath: opts?.defaultPath || undefined,
        filters: Array.isArray(opts?.filters) ? opts.filters : undefined,
        title: opts?.title || 'Ouvrir',
        properties: ['openFile'],
      });
      if (result.canceled || result.filePaths.length === 0) return null;
      return result.filePaths[0];
    } catch (e) {
      console.error('[electron] showOpenDialog failed', e);
      return null;
    }
  });
}

function createWindow() {
  // Bind window size to the actual primary display work area (excludes the
  // taskbar / dock). Prevents the window from being taller or wider than the
  // OS-reported available area, which was the cause of "dépasse l'écran" on
  // scaled laptops and secondary displays.
  const primary = screen.getPrimaryDisplay();
  const work = primary.workAreaSize || { width: 1600, height: 900 };
  const targetW = Math.min(1920, work.width);
  const targetH = Math.min(1080, work.height);

  const win = new BrowserWindow({
    width: targetW,
    height: targetH,
    x: primary.workArea.x + Math.max(0, Math.floor((work.width - targetW) / 2)),
    y: primary.workArea.y + Math.max(0, Math.floor((work.height - targetH) / 2)),
    minWidth: 1024,
    minHeight: 600,
    backgroundColor: '#09090b',
    title: 'Conquistador',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.setMenuBarVisibility(false);
  win.setMenu(null);

  win.once('ready-to-show', () => {
    // Maximize to the work area only — avoids covering the taskbar or
    // spilling onto a secondary monitor.
    win.maximize();
    win.show();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    if (!fs.existsSync(indexPath)) {
      console.error('[electron] dist/index.html not found. Did you run `npm run build`?');
    }
    win.loadFile(indexPath);
  }
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  registerIpc();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
