import {
  showSaveDialog,
  showOpenDialog,
  writeJsonFile,
  readJsonFile,
  downloadJsonInBrowser,
  hasElectronBridge,
} from './sharedStorage';
import { useDefaultsStore } from '../stores/defaultsStore';

/**
 * Export-to-file helpers. Every editor that ships a "save to disk" button
 * goes through here so the "remember last folder" behaviour is consistent.
 *
 * The flow under Electron :
 *   1. Suggest `<lastDir>/<filename>` to the OS save dialog.
 *   2. On accept, write the JSON to the chosen absolute path.
 *   3. Persist the chosen folder back into `defaultsStore.paths` so the
 *      next export pre-fills the same dialog.
 *
 * The flow under web :
 *   - Falls back to a Blob download. The browser handles the destination.
 */

export type ExportKind = 'hud' | 'map' | 'territory' | 'save';

const FILE_FILTER = [{ name: 'Conquistador JSON', extensions: ['json'] }];

function dirOf(p: string): string {
  // Cross-platform-ish dirname that survives both `/` and `\` separators
  // without dragging Node's `path` module into the renderer.
  const idx = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return idx >= 0 ? p.slice(0, idx) : p;
}

function lastDirFor(kind: ExportKind): string | null {
  const profile = useDefaultsStore.getState().profile;
  switch (kind) {
    case 'hud':       return profile.paths.lastHudExportDir;
    case 'map':       return profile.paths.lastMapExportDir;
    case 'territory': return profile.paths.lastTerritoryExportDir;
    case 'save':      return profile.paths.lastSaveDir;
  }
}

function suggestPath(kind: ExportKind, filename: string): string | undefined {
  const dir = lastDirFor(kind);
  if (!dir) return filename; // OS picks default folder
  // Use the same separator the dir already carries so the OS dialog
  // accepts the suggestion verbatim.
  const sep = dir.includes('\\') ? '\\' : '/';
  return `${dir}${sep}${filename}`;
}

export interface ExportResult {
  ok: boolean;
  path?: string;
  reason?: string;
}

/**
 * Export `data` as JSON. Wraps the value in `{ version, type, exportedAt, payload }`
 * so future imports can validate origin + shape.
 */
export async function exportJson(
  kind: ExportKind,
  filenameStem: string,
  data: unknown,
): Promise<ExportResult> {
  const filename = `${filenameStem}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const wrapped = { version: 1, type: kind, exportedAt: Date.now(), payload: data };

  if (hasElectronBridge()) {
    const target = await showSaveDialog({
      defaultPath: suggestPath(kind, filename),
      filters: FILE_FILTER,
      title: `Exporter ${kind}`,
    });
    if (!target) return { ok: false, reason: 'cancelled' };
    const wrote = await writeJsonFile(target, wrapped);
    if (!wrote) return { ok: false, reason: 'write_failed', path: target };
    useDefaultsStore.getState().setLastExportDir(kind, dirOf(target));
    return { ok: true, path: target };
  }

  // Web fallback — browser handles destination, no last-dir memory possible.
  const ok = downloadJsonInBrowser(filename, wrapped);
  return { ok, reason: ok ? undefined : 'download_failed' };
}

export interface ImportResult<T = unknown> {
  ok: boolean;
  data?: T;
  path?: string;
  reason?: string;
}

/**
 * Import JSON exported by `exportJson`. Validates the wrapper shape and
 * returns the unwrapped payload. Stores the source folder as the new
 * "last export dir" so a subsequent export defaults to the same location.
 */
export async function importJson<T = unknown>(kind: ExportKind): Promise<ImportResult<T>> {
  if (!hasElectronBridge()) return { ok: false, reason: 'no_bridge' };
  const target = await showOpenDialog({
    defaultPath: lastDirFor(kind) || undefined,
    filters: FILE_FILTER,
    title: `Importer ${kind}`,
  });
  if (!target) return { ok: false, reason: 'cancelled' };
  const raw = await readJsonFile<{ version?: number; type?: string; payload?: unknown }>(target);
  if (!raw || typeof raw !== 'object') return { ok: false, reason: 'parse_failed', path: target };
  if (raw.type !== kind) return { ok: false, reason: 'type_mismatch', path: target };
  useDefaultsStore.getState().setLastExportDir(kind, dirOf(target));
  return { ok: true, data: raw.payload as T, path: target };
}
