/**
 * Conquistador Electron main process.
 *
 * Loads the Vite dev server in development (VITE_DEV_SERVER_URL) or the
 * production build from ../dist in packaged mode. Kept minimal : no custom
 * IPC, no node integration in the renderer, no remote module. The web app
 * runs exactly the same way it does in a browser.
 */

const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !!process.env.VITE_DEV_SERVER_URL;

function createWindow() {
  const win = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1280,
    minHeight: 720,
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

  // Strip the native menu entirely to match the web version exactly.
  win.setMenuBarVisibility(false);
  win.setMenu(null);

  // Start maximized so the 16:9 layout matches a typical browser fullscreen.
  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });

  // Force external links to open in the user's default browser.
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
  // No application menu : the web HUD is the single source of truth.
  // Shortcuts (reload, devtools, fullscreen, zoom) remain available via keys
  // registered by the default accelerators.
  Menu.setApplicationMenu(null);

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
