import { create } from 'zustand';

/**
 * Centralized, toggleable game rules. Each rule has a stable id, a human label,
 * a default value, and is read by the relevant system at runtime. Rules never
 * break a running game : if an in-flight feature depends on a rule, the rule's
 * default stays backward compatible.
 *
 * Systems must always consume rules via `useRulesStore.getState().rules[id]`
 * (never memoized refs) so toggles apply immediately to the next tick.
 */

const STORAGE_KEY = 'conquistador_rules_v1';

export type RuleKind = 'bool' | 'number';

export interface RuleDef {
  id: string;
  label: string;
  description: string;
  kind: RuleKind;
  defaultValue: boolean | number;
  min?: number;
  max?: number;
  step?: number;
  category: 'victory' | 'combat' | 'economy' | 'diplomacy' | 'ai' | 'misc';
}

export const RULES_CATALOG: RuleDef[] = [
  // Victory
  {
    id: 'victory.majorityTurnsRequired',
    label: 'Tours requis pour victoire majoritaire',
    description: 'Nombre de tours consécutifs à ≥60% de territoires pour gagner par domination.',
    kind: 'number', defaultValue: 3, min: 1, max: 10, step: 1, category: 'victory',
  },
  {
    id: 'victory.majorityRatio',
    label: 'Seuil % domination majoritaire',
    description: 'Pourcentage de territoires requis pour incrémenter le compteur (défaut : 60%).',
    kind: 'number', defaultValue: 0.6, min: 0.4, max: 0.95, step: 0.05, category: 'victory',
  },
  {
    id: 'victory.collapseTurnsRequired',
    label: 'Tours avant effondrement',
    description: 'Tours consécutifs sans capacité militaire avant élimination automatique.',
    kind: 'number', defaultValue: 5, min: 2, max: 10, step: 1, category: 'victory',
  },

  // Combat
  {
    id: 'combat.maxAssaultsPerTurn',
    label: 'Assauts max par tour (par joueur)',
    description: 'Limite d\'attaques par tour. Spec officielle : 1.',
    kind: 'number', defaultValue: 1, min: 1, max: 3, step: 1, category: 'combat',
  },
  {
    id: 'combat.conquestMovesAllSoldiers',
    label: 'Conquête déplace toute l\'armée',
    description: 'Si activé, tous les soldats survivants suivent vers le territoire conquis.',
    kind: 'bool', defaultValue: true, category: 'combat',
  },
  {
    id: 'combat.randomnessAmplitude',
    label: 'Aléa combat (±)',
    description: 'Amplitude du facteur aléatoire sur le ratio de force.',
    kind: 'number', defaultValue: 0.15, min: 0, max: 0.4, step: 0.01, category: 'combat',
  },

  // Economy
  {
    id: 'economy.naturalGrowthRate',
    label: 'Croissance naturelle (%/tour)',
    description: 'Fraction de la population totale ajoutée à chaque tour si nourriture et eau suffisantes.',
    kind: 'number', defaultValue: 0.05, min: 0, max: 0.2, step: 0.01, category: 'economy',
  },
  {
    id: 'economy.randomEventsEnabled',
    label: 'Événements aléatoires',
    description: 'Activer les événements de tour (sécheresse, épidémie, récolte, filon d\'or).',
    kind: 'bool', defaultValue: true, category: 'economy',
  },
  {
    id: 'economy.randomEventChance',
    label: 'Chance événement / tour',
    description: 'Probabilité par tour qu\'un événement aléatoire se déclenche.',
    kind: 'number', defaultValue: 0.2, min: 0, max: 1, step: 0.05, category: 'economy',
  },
  {
    id: 'economy.supplyLinesEnabled',
    label: 'Lignes de ravitaillement',
    description: 'Territoires coupés de la capitale subissent un malus de production et de défense.',
    kind: 'bool', defaultValue: true, category: 'economy',
  },
  {
    id: 'economy.supplyMalusRatio',
    label: 'Malus de ravitaillement (%)',
    description: 'Fraction de production retirée aux territoires coupés de la capitale.',
    kind: 'number', defaultValue: 0.5, min: 0.1, max: 0.9, step: 0.05, category: 'economy',
  },

  // Diplomacy
  {
    id: 'diplomacy.alliancesEnabled',
    label: 'Alliances activées',
    description: 'Permet la conclusion d\'alliances entre factions.',
    kind: 'bool', defaultValue: true, category: 'diplomacy',
  },
  {
    id: 'diplomacy.peaceEnabled',
    label: 'Cessez-le-feu activés',
    description: 'Permet les traités de paix temporaires.',
    kind: 'bool', defaultValue: true, category: 'diplomacy',
  },
  {
    id: 'diplomacy.allianceDuration',
    label: 'Durée alliance (tours)',
    description: 'Nombre de tours avant expiration automatique.',
    kind: 'number', defaultValue: 5, min: 1, max: 20, step: 1, category: 'diplomacy',
  },
  {
    id: 'diplomacy.peaceDuration',
    label: 'Durée paix (tours)',
    description: 'Nombre de tours avant expiration automatique.',
    kind: 'number', defaultValue: 3, min: 1, max: 20, step: 1, category: 'diplomacy',
  },

  // AI
  {
    id: 'ai.activePowersEnabled',
    label: 'L\'IA utilise les pouvoirs actifs',
    description: 'Si désactivé, Cameleons/Ordre du Silence IA ne déclenchent pas leur pouvoir.',
    kind: 'bool', defaultValue: true, category: 'ai',
  },

  // Misc
  {
    id: 'misc.autosaveEnabled',
    label: 'Autosave (fin de round)',
    description: 'Sauvegarde automatique en fin de tour complet (solo/hotseat).',
    kind: 'bool', defaultValue: true, category: 'misc',
  },
];

interface RulesStore {
  rules: Record<string, boolean | number>;
  set: (id: string, value: boolean | number) => void;
  reset: () => void;
  get: <T extends boolean | number>(id: string, fallback?: T) => T;
}

function loadRules(): Record<string, boolean | number> {
  const defaults = Object.fromEntries(RULES_CATALOG.map(r => [r.id, r.defaultValue])) as Record<string, boolean | number>;
  try {
    if (typeof window === 'undefined') return defaults;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const stored = JSON.parse(raw);
    return { ...defaults, ...stored };
  } catch {
    return defaults;
  }
}

function persist(rules: Record<string, boolean | number>) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
    }
  } catch { /* ignore */ }
}

export const useRulesStore = create<RulesStore>((set, get) => ({
  rules: loadRules(),
  set: (id, value) => {
    const next = { ...get().rules, [id]: value };
    set({ rules: next });
    persist(next);
  },
  reset: () => {
    const defaults = Object.fromEntries(RULES_CATALOG.map(r => [r.id, r.defaultValue])) as Record<string, boolean | number>;
    set({ rules: defaults });
    persist(defaults);
  },
  get: <T extends boolean | number>(id: string, fallback?: T): T => {
    const v = get().rules[id];
    if (v === undefined) {
      const def = RULES_CATALOG.find(r => r.id === id);
      return (def?.defaultValue ?? fallback) as T;
    }
    return v as T;
  },
}));

// Convenience accessor for systems (works outside React)
export function getRule<T extends boolean | number>(id: string, fallback?: T): T {
  return useRulesStore.getState().get<T>(id, fallback);
}
