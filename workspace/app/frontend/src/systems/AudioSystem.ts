import { eventBus } from '../core/EventBus';
import { useAudioStore } from '../stores/audioStore';
import { assetUrl } from '../lib/assetUrl';

/**
 * AudioSystem — plays intro/theme music + SFX on gameplay events.
 *
 * Asset layout (served from /public/audio so Vite ships them) :
 *   /audio/intro/intro.mp3               — menu intro
 *   /audio/themes/<themeId>/ambient.mp3  — per-theme ambient (optional)
 *   /audio/sfx/<name>.mp3                — SFX library (explosion, coin, …)
 *
 * All playback is best-effort : missing files, autoplay restrictions, or
 * runtime errors are swallowed silently. Files that 404 are remembered so
 * subsequent calls short-circuit instead of retrying the network.
 */

type AudioCueName =
  | 'intro'
  | 'theme:medieval' | 'theme:futuristic' | 'theme:apocalyptic' | 'theme:space'
  | 'sfx:explosion' | 'sfx:click' | 'sfx:victory' | 'sfx:diplomacy' | 'sfx:espionage';

const THROTTLE_MS = 150;
/**
 * LRU cache for HTMLAudioElement — long-running matches could otherwise
 * keep growing the cache as new SFX variants appeared. Cap to 16 entries
 * and evict the oldest on overflow.
 */
const ELEMENT_CACHE_MAX = 16;
const elementCache = new Map<string, HTMLAudioElement>();
const missingUrls = new Set<string>();
const lastPlayed = new Map<AudioCueName, number>();
let currentMusic: HTMLAudioElement | null = null;
let currentMusicCue: AudioCueName | null = null;
let currentMusicOpts: { loop: boolean; volumeMult: number } = { loop: true, volumeMult: 1 };
let unlocked = false;
/**
 * When a `theme:*` cue cannot be played (all variants missing), fall back
 * to the intro music so the player still gets an ambient track instead of
 * silence. Map is consulted only at playback time.
 */
const FALLBACK_CUES: Partial<Record<AudioCueName, AudioCueName>> = {
  'theme:medieval': 'intro',
  'theme:futuristic': 'intro',
  'theme:apocalyptic': 'intro',
  'theme:space': 'intro',
};

/**
 * Audio bank — built at import time from `src/music/**` via Vite's glob
 * import. Vite emits hashed asset URLs that work in both the web build
 * (served from `/assets/`) and the packaged Electron build (resolved
 * relative to `index.html` because `vite.config` uses `base: './'` for
 * Electron). No more `/audio/themes/...` placeholders that 404.
 *
 * Mapping rules :
 *   - any file under `/intro/`        → cue `intro`
 *   - any file under `/<themeId>/`    → cue `theme:<themeId>` (4 thèmes)
 *   - any file under `/Bruitages/`    → SFX cues, matched by filename
 *
 * If the project later adds new files in those folders the bank picks
 * them up automatically — no code change needed.
 */
const musicModules = import.meta.glob('../music/**/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function buildAudioBank(): Record<AudioCueName, string[]> {
  const bank: Record<AudioCueName, string[]> = {
    intro: [],
    'theme:medieval': [],
    'theme:futuristic': [],
    'theme:apocalyptic': [],
    'theme:space': [],
    'sfx:explosion': [],
    'sfx:click': [],
    'sfx:victory': [],
    'sfx:diplomacy': [],
    'sfx:espionage': [],
  };
  for (const [path, url] of Object.entries(musicModules)) {
    const lowerPath = path.toLowerCase();
    if (lowerPath.includes('/intro/')) {
      bank.intro.push(url);
    } else if (lowerPath.includes('/medieval/')) {
      bank['theme:medieval'].push(url);
    } else if (lowerPath.includes('/futuristic/')) {
      bank['theme:futuristic'].push(url);
    } else if (lowerPath.includes('/apocalyptic/')) {
      bank['theme:apocalyptic'].push(url);
    } else if (lowerPath.includes('/space/')) {
      bank['theme:space'].push(url);
    } else if (lowerPath.includes('/bruitages/')) {
      // Match by filename keyword so naming stays human-readable.
      if (lowerPath.includes('explosion')) bank['sfx:explosion'].push(url);
      else if (lowerPath.includes('click') || lowerPath.includes('clic')) bank['sfx:click'].push(url);
      else if (lowerPath.includes('victory') || lowerPath.includes('victoire')) bank['sfx:victory'].push(url);
      else if (lowerPath.includes('diplomacy') || lowerPath.includes('diplomatie')) bank['sfx:diplomacy'].push(url);
      else if (lowerPath.includes('espionage') || lowerPath.includes('espionnage')) bank['sfx:espionage'].push(url);
      else bank['sfx:explosion'].push(url); // generic SFX fallback
    }
  }
  return bank;
}

const AUDIO_BANK: Record<AudioCueName, string[]> = buildAudioBank();

const lastPicked = new Map<AudioCueName, string>();

function pickVariant(cue: AudioCueName): string | null {
  const pool = AUDIO_BANK[cue];
  if (!pool || pool.length === 0) return null;
  // Vite-emitted URLs already include the correct `./` prefix under file://
  // for the packaged Electron build (`base: './'` in vite.config). The
  // legacy `assetUrl()` rewrite is a no-op now ; keep the call for safety
  // in case static placeholders ever creep back into AUDIO_BANK.
  const resolved = pool.map(assetUrl);
  const candidates = resolved.filter(u => !missingUrls.has(u));
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  const last = lastPicked.get(cue);
  let pick = candidates[Math.floor(Math.random() * candidates.length)];
  if (pick === last && candidates.length > 1) {
    const others = candidates.filter(u => u !== last);
    pick = others[Math.floor(Math.random() * others.length)];
  }
  lastPicked.set(cue, pick);
  return pick;
}

function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  // Try to kickstart any pending music that failed autoplay earlier.
  if (currentMusic && currentMusic.paused) {
    currentMusic.play().catch(() => { /* still blocked */ });
    return;
  }
  // Music was requested but cleared (e.g. Home unmounted before first click).
  // Replay the last cue so the menu still gets its soundtrack after the first
  // user interaction. Fixes intermittent intro music on relaunch.
  if (!currentMusic && currentMusicCue) {
    playMusic(currentMusicCue, currentMusicOpts);
  }
}

function getOrLoad(url: string): HTMLAudioElement | null {
  if (missingUrls.has(url)) return null;
  let el = elementCache.get(url);
  if (el) {
    // Refresh LRU ordering by re-inserting at the tail.
    elementCache.delete(url);
    elementCache.set(url, el);
    return el;
  }
  el = new Audio(url);
  el.preload = 'auto';
  el.onerror = () => {
    missingUrls.add(url);
    elementCache.delete(url);
    // If this was the currently-playing music, transparently retry with a
    // different variant from the same cue. This fixes the "music plays
    // sometimes" bug: when the first random pick is a missing file the
    // browser fires `error` silently, and we now recover automatically.
    if (currentMusic === el && currentMusicCue) {
      const cue = currentMusicCue;
      const opts = currentMusicOpts;
      currentMusic = null;
      // Defer to next tick so the error handler finishes before replay.
      setTimeout(() => playMusic(cue, opts), 0);
    }
  };
  elementCache.set(url, el);
  // Evict the oldest entry when the cache grows past the cap.
  if (elementCache.size > ELEMENT_CACHE_MAX) {
    const oldestKey = elementCache.keys().next().value as string | undefined;
    if (oldestKey !== undefined) {
      const oldest = elementCache.get(oldestKey);
      try { oldest?.pause(); } catch { /* ignore */ }
      elementCache.delete(oldestKey);
    }
  }
  return el;
}

/**
 * Probe every URL in AUDIO_BANK with a HEAD request so missing files are
 * recorded before the first cue is requested. Runs asynchronously at boot
 * and never blocks the loading screen — cues simply cannot play missing
 * files anyway, so marking them upfront just avoids the silent-failure
 * window where the player hears nothing until the first `error` event.
 */
export async function probeAudioBank(): Promise<void> {
  if (typeof fetch !== 'function') return;
  const seen = new Set<string>();
  const probes: Promise<void>[] = [];
  for (const pool of Object.values(AUDIO_BANK)) {
    for (const raw of pool) {
      const url = assetUrl(raw);
      if (seen.has(url)) continue;
      seen.add(url);
      probes.push(
        fetch(url, { method: 'HEAD' })
          .then(res => { if (!res.ok) missingUrls.add(url); })
          .catch(() => { missingUrls.add(url); }),
      );
    }
  }
  await Promise.allSettled(probes);
}

export function playMusic(cue: AudioCueName, { loop = true, volumeMult = 1 }: { loop?: boolean; volumeMult?: number } = {}) {
  const prefs = useAudioStore.getState();
  // Remember what the caller wanted even if we cannot start right now, so
  // that `unlockAudio()` (fired on first user interaction) can retry with
  // the last requested cue instead of silently doing nothing.
  currentMusicCue = cue;
  currentMusicOpts = { loop, volumeMult };
  if (prefs.muted) return;
  let url = pickVariant(cue);
  // No playable variant — try a fallback cue (e.g. theme:* → intro) so the
  // player still gets some music instead of silence.
  if (!url) {
    const fallback = FALLBACK_CUES[cue];
    if (fallback && fallback !== cue) {
      url = pickVariant(fallback);
    }
  }
  if (!url) return;
  if (currentMusic) {
    try { currentMusic.pause(); currentMusic.currentTime = 0; } catch { /* ignore */ }
  }
  const el = getOrLoad(url);
  if (!el) return;

  // Multi-variant rotation : if the caller asked for `loop=true` but the
  // cue has several variants (e.g. theme:medieval has two tracks), we
  // disable the native loop and chain `onended` to `playMusic(cue)` so
  // `pickVariant` selects a *different* track each time. The lastPicked
  // guard ensures track A → track B → track A, never A → A → A.
  // Single-variant cues (intro on its own) keep native loop intact.
  const poolSize = (AUDIO_BANK[cue]?.length || 0);
  const shouldRotate = poolSize > 1;
  el.loop = loop && !shouldRotate;
  el.volume = Math.max(0, Math.min(1, prefs.volume * volumeMult));
  if (shouldRotate) {
    el.onended = () => {
      // Re-trigger the same cue with the same options ; pickVariant will
      // pick the other track because `lastPicked` was just updated.
      playMusic(cue, { loop, volumeMult });
    };
  } else if (!loop) {
    el.onended = null;
  }
  currentMusic = el;
  el.play().catch(() => { /* autoplay blocked; will retry on first interaction */ });
}

export function stopMusic() {
  if (!currentMusic) return;
  try { currentMusic.pause(); currentMusic.currentTime = 0; } catch { /* ignore */ }
  currentMusic = null;
  // Intentional: keep `currentMusicCue` set so a subsequent unlock can
  // resume the last-requested cue. It is overwritten by the next playMusic().
}

export function playSfx(cue: AudioCueName, volumeMult = 1) {
  const prefs = useAudioStore.getState();
  if (prefs.muted) return;
  const nowMs = Date.now();
  const last = lastPlayed.get(cue) ?? 0;
  if (nowMs - last < THROTTLE_MS) return;
  lastPlayed.set(cue, nowMs);
  const url = pickVariant(cue);
  if (!url) return;
  const el = getOrLoad(url);
  if (!el) return;
  try {
    // Clone for overlapping SFX playback
    const clone = el.cloneNode(true) as HTMLAudioElement;
    clone.volume = Math.max(0, Math.min(1, prefs.volume * volumeMult));
    clone.play().catch(() => { /* ignore */ });
  } catch { /* silent */ }
}

export function applyVolume() {
  const prefs = useAudioStore.getState();
  if (currentMusic) currentMusic.volume = Math.max(0, Math.min(1, prefs.volume));
}

// Initial wire-up
if (typeof window !== 'undefined') {
  const unlockHandler = () => { unlockAudio(); };
  window.addEventListener('click', unlockHandler);
  window.addEventListener('keydown', unlockHandler);

  // React to audio store changes
  useAudioStore.subscribe((state, prev) => {
    if (state.muted !== prev.muted && currentMusic) {
      if (state.muted) { try { currentMusic.pause(); } catch { /* ignore */ } }
      else { currentMusic.play().catch(() => { /* ignore */ }); }
    }
    if (state.volume !== prev.volume && currentMusic) {
      currentMusic.volume = Math.max(0, Math.min(1, state.volume));
    }
  });
}

// Game events → SFX cues
eventBus.on('result:combat', (p: any) => {
  playSfx('sfx:explosion', p?.conquete ? 1.1 : 0.9);
});
eventBus.on('state:game_over', () => playSfx('sfx:victory', 1.0));
eventBus.on('result:build_complete', () => playSfx('sfx:click', 0.7));
eventBus.on('result:recruit_complete', () => playSfx('sfx:click', 0.7));
eventBus.on('result:sabotage', () => playSfx('sfx:explosion', 0.8));
eventBus.on('result:intel:sabotage', () => playSfx('sfx:explosion', 0.8));
eventBus.on('result:intel:espionage', () => playSfx('sfx:espionage', 0.8));
eventBus.on('result:intel:infiltration', () => playSfx('sfx:espionage', 0.8));
eventBus.on('result:diplomacy', () => playSfx('sfx:diplomacy', 0.7));
eventBus.on('result:exchange', () => playSfx('sfx:diplomacy', 0.7));

export const audioSystem = { playMusic, stopMusic, playSfx, applyVolume };
