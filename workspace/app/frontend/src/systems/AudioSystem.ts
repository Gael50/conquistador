import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { useAudioStore } from '../stores/audioStore';
import { THEMES } from '../data/themes';

/**
 * Minimal audio cue system. Honors the per-session mute/volume preferences
 * stored in `audioStore`. Plays short theme-provided clips on selected
 * gameplay events. Every call is best-effort: missing files, autoplay
 * restrictions, or errors are swallowed silently so gameplay stays smooth.
 *
 * Non-spammy : identical cues fired within `THROTTLE_MS` of each other are
 * collapsed into a single playback.
 */

type AudioCue = 'click' | 'combat' | 'victory' | 'ambient';

const THROTTLE_MS = 120;
const cache = new Map<string, HTMLAudioElement>();
const lastPlayed = new Map<AudioCue, number>();
let unlocked = false;

function unlockOnce() {
  if (unlocked) return;
  unlocked = true;
}

function resolveCueUrl(cue: AudioCue): string | null {
  try {
    const gs = useGameStore.getState().gameState;
    if (!gs) return null;
    const theme = THEMES[gs.config.themeId];
    if (!theme) return null;
    const url = theme.audio?.[cue];
    return url || null;
  } catch {
    return null;
  }
}

function play(cue: AudioCue, volumeMult = 1) {
  const prefs = useAudioStore.getState();
  if (prefs.muted) return;

  const now = Date.now();
  const last = lastPlayed.get(cue) ?? 0;
  if (now - last < THROTTLE_MS) return;
  lastPlayed.set(cue, now);

  const url = resolveCueUrl(cue);
  if (!url) return;

  try {
    let el = cache.get(url);
    if (!el) {
      el = new Audio(url);
      el.preload = 'auto';
      cache.set(url, el);
    }
    try { el.currentTime = 0; } catch { /* some browsers throw on reset before metadata */ }
    el.volume = Math.max(0, Math.min(1, prefs.volume * volumeMult));
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(() => { /* autoplay blocked */ });
  } catch {
    /* silent fallback */
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('click', unlockOnce, { once: true });
  window.addEventListener('keydown', unlockOnce, { once: true });
}

// Game events → audio cues
eventBus.on('result:combat', () => play('combat', 1.0));
eventBus.on('state:game_over', () => play('victory', 1.1));
eventBus.on('result:build_complete', () => play('click', 0.7));
eventBus.on('result:recruit_complete', () => play('click', 0.7));
eventBus.on('result:sabotage', () => play('click', 0.9));
eventBus.on('result:power_copy', () => play('click', 0.9));
eventBus.on('result:diplomacy', () => play('click', 0.8));
eventBus.on('result:exchange', () => play('click', 0.8));

export const audioSystem = { play };
