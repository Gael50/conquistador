import { create } from 'zustand';

const STORAGE_KEY = 'conquistador_audio_prefs';

interface AudioPrefs {
  muted: boolean;
  volume: number; // 0..1
}

interface AudioStore extends AudioPrefs {
  setMuted: (v: boolean) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
}

function loadPrefs(): AudioPrefs {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return { muted: false, volume: 0.4 };
    const parsed = JSON.parse(raw);
    return {
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.4,
    };
  } catch {
    return { muted: false, volume: 0.4 };
  }
}

function persist(prefs: AudioPrefs) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    }
  } catch { /* ignore */ }
}

export const useAudioStore = create<AudioStore>((set, get) => ({
  ...loadPrefs(),
  setMuted: (v) => {
    set({ muted: v });
    persist({ muted: v, volume: get().volume });
  },
  setVolume: (v) => {
    const clamped = Math.max(0, Math.min(1, v));
    set({ volume: clamped });
    persist({ muted: get().muted, volume: clamped });
  },
  toggleMute: () => {
    const next = !get().muted;
    set({ muted: next });
    persist({ muted: next, volume: get().volume });
  },
}));
