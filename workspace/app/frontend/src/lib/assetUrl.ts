/**
 * Asset URL resolver — rewrites absolute `/foo/bar` paths to `./foo/bar` when
 * the app runs under `file://` (Electron packaged build). Root-relative URLs
 * do not resolve under `file://`, which was the cause of missing audio /
 * images in the `.exe` even though the files were correctly bundled.
 *
 * Use this helper for every runtime string URL pointing at public assets :
 *   const url = assetUrl('/audio/intro/intro.mp3');
 */
export function assetUrl(pathFromPublic: string): string {
  if (typeof window === 'undefined') return pathFromPublic;
  if (!pathFromPublic) return pathFromPublic;
  // Idempotent : already-relative or absolute (incl. blob:/data:/file:/http)
  // URLs are returned as-is. This prevents the rewrite from producing
  // `././assets/...` when the source URL was already `./assets/...` (which
  // happens after Vite emits hashed glob URLs with `base: './'` for
  // Electron builds).
  if (
    pathFromPublic.startsWith('./') ||
    pathFromPublic.startsWith('../') ||
    /^(?:[a-z]+:)/i.test(pathFromPublic)
  ) {
    return pathFromPublic;
  }
  try {
    if (window.location.protocol === 'file:') {
      // Strip leading slash; keep a dot-prefixed relative path so it resolves
      // from the document location under file://.
      return pathFromPublic.startsWith('/') ? `.${pathFromPublic}` : `./${pathFromPublic}`;
    }
  } catch { /* ignore */ }
  return pathFromPublic;
}

/** True when the app is running inside Electron (packaged or dev wrapper). */
export function isElectron(): boolean {
  try {
    return typeof window !== 'undefined' &&
      (!!(window as any).conquistador?.isElectron || window.location.protocol === 'file:');
  } catch { return false; }
}
