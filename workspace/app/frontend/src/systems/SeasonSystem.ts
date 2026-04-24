import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity } from '../models/enums';

/**
 * Seasons cycle every 4 rounds : Spring → Summer → Autumn → Winter.
 * Each season applies global multipliers that other systems can read via
 * `getSeasonModifiers()`. Minimal footprint : stored in a dedicated store,
 * not in GameState, so existing save-games still load.
 */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonModifiers {
  /** Additive bonus to per-territory food production, percent (-0.3 .. +0.3). */
  foodBonus: number;
  /** Additive bonus to per-territory water production, percent. */
  waterBonus: number;
  /** Additive bonus/malus to combat force ratio, percent. */
  combatModifier: number;
  /** Additive bonus to natural population growth, percent. */
  growthBonus: number;
  /** Probability multiplier on random events. */
  eventMultiplier: number;
  /** Human label (FR). */
  label: string;
  /** Single-glyph icon for HUD badges. */
  icon: string;
}

const TABLE: Record<Season, SeasonModifiers> = {
  spring: { foodBonus:  0.10, waterBonus:  0.15, combatModifier:  0.00, growthBonus:  0.03, eventMultiplier: 1.0, label: 'Printemps', icon: '🌱' },
  summer: { foodBonus:  0.20, waterBonus: -0.15, combatModifier:  0.05, growthBonus:  0.01, eventMultiplier: 1.2, label: 'Été',       icon: '☀️' },
  autumn: { foodBonus:  0.15, waterBonus:  0.05, combatModifier:  0.00, growthBonus:  0.00, eventMultiplier: 1.0, label: 'Automne',   icon: '🍂' },
  winter: { foodBonus: -0.15, waterBonus: -0.10, combatModifier: -0.10, growthBonus: -0.03, eventMultiplier: 1.4, label: 'Hiver',     icon: '❄️' },
};

const ORDER: Season[] = ['spring', 'summer', 'autumn', 'winter'];

let currentSeason: Season = 'spring';
let turnsInSeason = 0;
const ROUNDS_PER_SEASON = 3;

export function getCurrentSeason(): Season {
  return currentSeason;
}

export function getSeasonModifiers(season?: Season): SeasonModifiers {
  return TABLE[season || currentSeason];
}

export function getSeasonProgress(): { current: Season; next: Season; turnsLeft: number } {
  const currentIdx = ORDER.indexOf(currentSeason);
  const nextSeason = ORDER[(currentIdx + 1) % ORDER.length];
  return { current: currentSeason, next: nextSeason, turnsLeft: ROUNDS_PER_SEASON - turnsInSeason };
}

function advanceSeason() {
  turnsInSeason += 1;
  if (turnsInSeason >= ROUNDS_PER_SEASON) {
    turnsInSeason = 0;
    const idx = ORDER.indexOf(currentSeason);
    currentSeason = ORDER[(idx + 1) % ORDER.length];

    // Journal notice on season change
    try {
      const { updateGameState } = useGameStore.getState();
      const mods = TABLE[currentSeason];
      updateGameState(state => {
        state.journal.push({
          id: `log_season_${Date.now()}`,
          turn: state.currentTurn,
          phase: state.currentPhase,
          category: LogCategory.SYSTEM,
          severity: LogSeverity.INFO,
          message: `${mods.icon} Nouvelle saison : ${mods.label}`,
          details: `Nourriture ${mods.foodBonus >= 0 ? '+' : ''}${Math.round(mods.foodBonus * 100)}% · Eau ${mods.waterBonus >= 0 ? '+' : ''}${Math.round(mods.waterBonus * 100)}% · Combat ${mods.combatModifier >= 0 ? '+' : ''}${Math.round(mods.combatModifier * 100)}%`,
          timestamp: Date.now(),
        });
        return { ...state };
      });
      eventBus.emit('season:change', { season: currentSeason, modifiers: mods });
    } catch { /* guard against early init */ }
  }
}

eventBus.on('turn:all_complete', () => advanceSeason());

export const seasonSystem = { getCurrentSeason, getSeasonModifiers, getSeasonProgress };
