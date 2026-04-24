import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase, LogCategory, LogSeverity } from '../models/enums';
import { LogEntry, Territory } from '../models/types';
import { computeSuppliedTerritories } from './SupplySystem';
import { getRule } from '../stores/rulesStore';

/**
 * Loyalty + rebellion. A territory's loyalty drifts each end-of-round based
 * on three signals :
 *   - taxation policy (low boosts loyalty, high erodes it)
 *   - supply-line status (cut-off territories bleed loyalty)
 *   - capital proximity (capitals never rebel)
 *
 * Below `LOYALTY_REBELLION_THRESHOLD` the territory revolts : a fraction
 * of the population deserts and a `result:rebellion` event is emitted so
 * the FX/audio layers can react.
 *
 * Hooks the loop on `turn:phase_change → END` (one tick per player turn)
 * so loyalty evolves at the same cadence as resource consumption.
 */

export const LOYALTY_DEFAULT = 70;
export const LOYALTY_MIN = 0;
export const LOYALTY_MAX = 100;
export const LOYALTY_REBELLION_THRESHOLD = 25;

const TAX_DELTA: Record<'low' | 'normal' | 'high', number> = {
  low:    +3,
  normal:  0,
  high:   -5,
};
const SUPPLY_CUT_DELTA = -8;
const CAPITAL_BONUS = +1; // Capital recovers slightly faster

class LoyaltySystem {
  constructor() {
    eventBus.on('turn:phase_change', (payload: { phase: TurnPhase }) => {
      if (payload.phase === TurnPhase.END) {
        this.tick();
      }
    });
  }

  /** Read loyalty defaulting to LOYALTY_DEFAULT for missing values. */
  static getLoyalty(t: Territory): number {
    return typeof t.loyalty === 'number' ? t.loyalty : LOYALTY_DEFAULT;
  }

  private tick() {
    if (!getRule<boolean>('loyalty.enabled', true)) return;
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.eliminated) return;

    const supplied = getRule<boolean>('economy.supplyLinesEnabled', true)
      ? computeSuppliedTerritories(gameState.territories, currentPlayer.id)
      : null;

    const playerTax = (currentPlayer.taxLevel ?? 'normal') as 'low' | 'normal' | 'high';
    const taxDelta = TAX_DELTA[playerTax];

    updateGameState((state) => {
      const rebellions: Array<{ territoryId: string; lostHab: number; lostSold: number }> = [];

      for (const t of state.territories) {
        if (t.ownerId !== currentPlayer.id) continue;

        let next = LoyaltySystem.getLoyalty(t) + taxDelta;
        if (supplied && !supplied.has(t.id)) next += SUPPLY_CUT_DELTA;
        if (t.isCapital) next += CAPITAL_BONUS;
        next = Math.max(LOYALTY_MIN, Math.min(LOYALTY_MAX, next));
        t.loyalty = next;

        // Rebellion : flush 20% of habitants, 25% of soldiers ; capitals
        // never revolt (last bastion). Loyalty rebounds to threshold +10
        // after the rebellion so it is not stuck in a perpetual loop.
        if (!t.isCapital && next < LOYALTY_REBELLION_THRESHOLD) {
          const lostHab = Math.floor(t.habitants * 0.20);
          const lostSold = Math.floor(t.soldats * 0.25);
          if (lostHab > 0 || lostSold > 0) {
            t.habitants = Math.max(0, t.habitants - lostHab);
            t.soldats = Math.max(0, t.soldats - lostSold);
            t.loyalty = LOYALTY_REBELLION_THRESHOLD + 10;
            rebellions.push({ territoryId: t.id, lostHab, lostSold });
          }
        }
      }

      if (rebellions.length > 0) {
        for (const reb of rebellions) {
          const t = state.territories.find(x => x.id === reb.territoryId);
          state.journal.push(this.createLog(
            state,
            `🚨 RÉBELLION — ${currentPlayer.faction.name} perd ${reb.lostHab} habitants et ${reb.lostSold} soldats à ${t?.name || reb.territoryId}.`,
            LogSeverity.CRITICAL,
          ));
        }
        // Fire one aggregate event ; FX layers can subscribe to the array.
        eventBus.emit('result:rebellion', {
          playerId: currentPlayer.id,
          rebellions,
        });
      }
      return { ...state };
    });
  }

  private createLog(state: any, message: string, severity: LogSeverity): LogEntry {
    return {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.ECONOMIC,
      severity,
      message,
      timestamp: Date.now(),
    };
  }
}

export const loyaltySystem = new LoyaltySystem();
