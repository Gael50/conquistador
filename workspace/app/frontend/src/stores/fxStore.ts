import { create } from 'zustand';
import { eventBus } from '../core/EventBus';
import { CombatResult } from '../models/types';
import { TurnPhase } from '../models/enums';
import { getRule } from './rulesStore';

/**
 * Read the current FX duration multiplier from `rulesStore`. Cheap : the
 * rule lookup is a Map read. Used to scale every TTL so the player can
 * make every visual feedback longer (or shorter) without code changes.
 */
const fxMult = (): number => {
  const v = getRule<number>('ui.fxDurationMult', 1.0);
  return Number.isFinite(v) && v > 0 ? v : 1.0;
};

/**
 * Ephemeral UI effects store — holds short-lived visual cues triggered by
 * gameplay events so the player can instantly see what just happened without
 * reading the journal. Entries auto-expire and must never block the turn loop.
 */

export type FxKind =
  | 'combat'
  | 'production'
  | 'recruit'
  | 'build'
  | 'sabotage'
  | 'diplomacy'
  | 'exchange'
  | 'phase'
  | 'conquest';

export interface TerritoryFx {
  id: string;
  territoryId: string;
  kind: FxKind;
  createdAt: number;
  label?: string;
}

export interface Toast {
  id: string;
  message: string;
  kind: FxKind;
  createdAt: number;
}

export interface PhaseFlash {
  id: string;
  phase: TurnPhase;
  createdAt: number;
}

interface FxStore {
  territoryFx: TerritoryFx[];
  toasts: Toast[];
  phaseFlash: PhaseFlash | null;
  addTerritoryFx: (t: Omit<TerritoryFx, 'id' | 'createdAt'>) => void;
  addToast: (kind: FxKind, message: string) => void;
  triggerPhaseFlash: (phase: TurnPhase) => void;
  clearExpired: () => void;
}

// Base TTLs ; runtime durations are scaled by `ui.fxDurationMult`.
const TERRITORY_FX_TTL_BASE = 1500;
const TOAST_TTL_BASE = 2200;
const PHASE_FLASH_TTL_BASE = 600;

export const useFxStore = create<FxStore>((set, get) => ({
  territoryFx: [],
  toasts: [],
  phaseFlash: null,
  triggerPhaseFlash: (phase) => {
    const id = `phase_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set({ phaseFlash: { id, phase, createdAt: Date.now() } });
    setTimeout(() => {
      set((s) => (s.phaseFlash?.id === id ? { phaseFlash: null } : s));
    }, PHASE_FLASH_TTL_BASE * fxMult());
  },
  addTerritoryFx: (fx) => {
    const id = `fx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const entry: TerritoryFx = { ...fx, id, createdAt: Date.now() };
    set(s => ({ territoryFx: [...s.territoryFx, entry] }));
    setTimeout(() => {
      set(s => ({ territoryFx: s.territoryFx.filter(f => f.id !== id) }));
    }, TERRITORY_FX_TTL_BASE * fxMult());
  },
  addToast: (kind, message) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const entry: Toast = { id, message, kind, createdAt: Date.now() };
    set(s => ({ toasts: [...s.toasts.slice(-3), entry] }));
    setTimeout(() => {
      set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
    }, TOAST_TTL_BASE * fxMult());
  },
  clearExpired: () => {
    const now = Date.now();
    const m = fxMult();
    set(s => ({
      territoryFx: s.territoryFx.filter(f => now - f.createdAt < TERRITORY_FX_TTL_BASE * m),
      toasts: s.toasts.filter(t => now - t.createdAt < TOAST_TTL_BASE * m),
    }));
  },
}));

// --- Wire EventBus → FX store ---
// These listeners must be idempotent and side-effect free so they can be
// initialized exactly once when the module is imported.

let wired = false;
export function wireFxListeners() {
  if (wired) return;
  wired = true;

  eventBus.on('result:combat', (payload: CombatResult) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: payload.targetTerritoryId, kind: 'combat', label: payload.conquete ? 'Conquête' : 'Assaut' });
    fx.addTerritoryFx({ territoryId: payload.sourceTerritoryId, kind: 'combat' });
    fx.addToast('combat', payload.conquete
      ? `⚔️ Conquête réussie (+${payload.pillage} or)`
      : `⚔️ Assaut repoussé (-${payload.pertesAttaquant})`);
    // Conquest-specific overlay : a longer-lived flash on the conquered
    // territory so the change of ownership is unmistakable. Layered on top
    // of the regular combat fx so the assault feedback still fires too.
    if (payload.conquete) {
      fx.addTerritoryFx({ territoryId: payload.targetTerritoryId, kind: 'conquest', label: '★ Conquis' });
    }
  });

  eventBus.on('result:build_complete', (p: { building: string; territory: string }) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: p.territory, kind: 'build', label: 'Construit' });
    fx.addToast('build', `🔨 Construction terminée`);
  });

  eventBus.on('result:recruit_complete', (p: { territory: string; count: number }) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: p.territory, kind: 'recruit', label: `+${p.count}` });
    fx.addToast('recruit', `⚔️ +${p.count} soldat${p.count > 1 ? 's' : ''}`);
  });

  eventBus.on('result:production', () => {
    useFxStore.getState().addToast('production', '📦 Production encaissée');
  });

  eventBus.on('result:consumption', () => {
    // Silent — consumption rarely needs a toast; journal covers crises.
  });

  eventBus.on('result:sabotage', (p: { targetTerritoryId: string }) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: p.targetTerritoryId, kind: 'sabotage', label: 'Sabotage' });
    fx.addToast('sabotage', '🕯️ Sabotage activé');
  });

  eventBus.on('result:power_copy', () => {
    useFxStore.getState().addToast('sabotage', '🦎 Mimétisme activé');
  });

  eventBus.on('result:diplomacy', (p: { accepted: boolean; kind: string }) => {
    useFxStore.getState().addToast('diplomacy',
      p.accepted ? `🤝 ${p.kind === 'alliance' ? 'Alliance scellée' : 'Paix signée'}` : '❌ Proposition refusée');
  });

  eventBus.on('result:exchange', (p: { accepted: boolean }) => {
    useFxStore.getState().addToast('exchange', p.accepted ? '💱 Échange conclu' : '❌ Échange refusé');
  });

  // Phase change cue (subtle) : only on phase_change into ACTION or a new round
  eventBus.on('turn:start', (p: { turn: number; playerIndex: number }) => {
    useFxStore.getState().addToast('phase', `▶ Tour ${p.turn} • Joueur ${p.playerIndex + 1}`);
  });

  // Fullscreen phase flash — one brief coloured pulse on every phase
  // transition so the player always notices when the turn advances. The
  // overlay component listens to `phaseFlash` and renders a timed fade.
  eventBus.on('turn:phase_change', (p: { phase: TurnPhase }) => {
    useFxStore.getState().triggerPhaseFlash(p.phase);
  });

  // Intelligence actions — rich visual feedback so the player always sees the result
  eventBus.on('result:intel:espionage', (p: { blocked?: boolean }) => {
    const fx = useFxStore.getState();
    fx.addToast('sabotage', p.blocked ? '🛡️ Espionnage bloqué' : '🕵️ Espionnage réussi — voir journal');
  });
  eventBus.on('result:intel:recon', (p: { targetTerritoryId: string }) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: p.targetTerritoryId, kind: 'sabotage', label: 'Recon' });
    fx.addToast('sabotage', '🔭 Reconnaissance effectuée');
  });
  eventBus.on('result:intel:sabotage', (p: { targetTerritoryId: string }) => {
    const fx = useFxStore.getState();
    fx.addTerritoryFx({ territoryId: p.targetTerritoryId, kind: 'sabotage', label: 'Sabotage' });
    fx.addToast('sabotage', '🕯️ Sabotage activé (-30% · 2t)');
  });
  eventBus.on('result:intel:counter', () => {
    useFxStore.getState().addToast('diplomacy', '🛡️ Contre-espionnage activé (2t)');
  });
  eventBus.on('result:intel:infiltration', (p: { success: boolean }) => {
    useFxStore.getState().addToast('sabotage',
      p.success ? '🫥 Infiltration réussie — traité fragilisé' : '🫥 Infiltration échouée');
  });
}
