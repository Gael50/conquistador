/**
 * Conquistador preload. Intentionally minimal : expose a small, safe API to
 * the renderer via contextBridge. No Node primitives leak through.
 */
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('conquistador', {
  isElectron: true,
  version: process.versions.electron,
  platform: process.platform,
});
