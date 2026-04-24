import { DoctrineId } from '../models/types';
import { useGameStore } from '../stores/gameStore';

/**
 * Doctrines — long-term strategic biases chosen once per faction. Effects
 * are intentionally modest (±5–15 %) so they shape playstyle without
 * trivialising any other system.
 *
 * The active doctrine lives on the player as `Player.doctrineId`. Other
 * systems read the multipliers via the typed accessors below — this
 * keeps the lookup centralised and makes balancing a single-file change.
 *
 * Five doctrines :
 *   - economic    : +10 % argent, −5 % combat
 *   - military    : +10 % combat, −5 % argent
 *   - diplomatic  : +1 tour de durée d'alliance/paix, −5 % combat
 *   - scholarly   : +5 % croissance population, +5 % efficacité espionnage
 *   - cultural    : +5 % loyauté max, −5 % vitesse production
 */

export interface DoctrineEffects {
  argentMult: number;
  combatMult: number;
  growthBonus: number;
  loyaltyMaxBonus: number;
  diplomacyDurationBonus: number;
  intelligenceMult: number;
}

const NEUTRAL: DoctrineEffects = {
  argentMult: 1.0,
  combatMult: 1.0,
  growthBonus: 0.0,
  loyaltyMaxBonus: 0,
  diplomacyDurationBonus: 0,
  intelligenceMult: 1.0,
};

const DOCTRINES: Record<DoctrineId, DoctrineEffects & { label: string; description: string; icon: string }> = {
  economic: {
    ...NEUTRAL,
    argentMult: 1.10,
    combatMult: 0.95,
    label: 'Économique',
    description: '+10 % argent · −5 % combat. Vise une victoire par accumulation et endurance.',
    icon: '🏦',
  },
  military: {
    ...NEUTRAL,
    combatMult: 1.10,
    argentMult: 0.95,
    label: 'Militaire',
    description: '+10 % combat · −5 % argent. Surclasse au combat, manque de cash.',
    icon: '⚔️',
  },
  diplomatic: {
    ...NEUTRAL,
    diplomacyDurationBonus: 1,
    combatMult: 0.95,
    label: 'Diplomatique',
    description: '+1 tour sur les alliances et paix · −5 % combat.',
    icon: '🤝',
  },
  scholarly: {
    ...NEUTRAL,
    growthBonus: 0.05,
    intelligenceMult: 1.05,
    label: 'Érudite',
    description: '+5 % croissance · +5 % efficacité espionnage.',
    icon: '📚',
  },
  cultural: {
    ...NEUTRAL,
    loyaltyMaxBonus: 5,
    argentMult: 0.95,
    label: 'Culturelle',
    description: '+5 % loyauté maximale · −5 % production argent.',
    icon: '🎭',
  },
};

/** Public catalogue used by the UI selector. */
export const DOCTRINE_CATALOG = (Object.keys(DOCTRINES) as DoctrineId[]).map((id) => ({
  id,
  label: DOCTRINES[id].label,
  description: DOCTRINES[id].description,
  icon: DOCTRINES[id].icon,
}));

/** Read the effects for a player's current doctrine, or NEUTRAL if none. */
export function getDoctrineEffects(playerId: string): DoctrineEffects {
  const state = useGameStore.getState().gameState;
  if (!state) return { ...NEUTRAL };
  const player = state.players.find((p) => p.id === playerId);
  if (!player || !player.doctrineId) return { ...NEUTRAL };
  return DOCTRINES[player.doctrineId];
}

/** Imperative setter — typically called once at game start. */
export function setPlayerDoctrine(playerId: string, doctrine: DoctrineId | null) {
  useGameStore.getState().updateGameState((state) => {
    state.players = state.players.map((p) =>
      p.id === playerId ? { ...p, doctrineId: doctrine } : p,
    );
    return { ...state };
  });
}
