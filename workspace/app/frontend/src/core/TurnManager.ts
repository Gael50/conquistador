import { useGameStore } from '../stores/gameStore';
import { TurnPhase, GameStatus } from '../models/enums';
import { eventBus } from './EventBus';
import { getRule } from '../stores/rulesStore';

/**
 * Phase-transition timing. ACTION→RESOLUTION→END used to chain synchronously
 * which made 3 `phase_change` events fire in <1 ms — PhaseFlash and journal
 * entries for PRODUCTION / CONSUMPTION were effectively invisible. We now
 * schedule the chained transitions with a configurable delay (default 500 ms,
 * rule `ui.phaseDisplayMs`) so each phase has time to register visually.
 */
let scheduledPhaseTimer: ReturnType<typeof setTimeout> | null = null;

function schedulePhaseAdvance() {
  if (scheduledPhaseTimer !== null) {
    clearTimeout(scheduledPhaseTimer);
  }
  const delay = Math.max(100, Math.min(2000, getRule<number>('ui.phaseDisplayMs', 500)));
  scheduledPhaseTimer = setTimeout(() => {
    scheduledPhaseTimer = null;
    TurnManager.advancePhase();
  }, delay);
}

/** Cancel any queued auto-advance. Used on game teardown / pause. */
export function cancelScheduledPhase(): void {
  if (scheduledPhaseTimer !== null) {
    clearTimeout(scheduledPhaseTimer);
    scheduledPhaseTimer = null;
  }
}

export class TurnManager {
  static advancePhase() {
    const { gameState, setGameState } = useGameStore.getState();
    if (!gameState) return;
    // Safety: once the game has ended, stop advancing phases to avoid
    // phantom turns running under the GameOver modal.
    if (gameState.status !== GameStatus.PLAYING) {
      cancelScheduledPhase();
      return;
    }

    const { currentPhase, currentPlayerIndex, players, currentTurn } = gameState;

    switch (currentPhase) {
      case TurnPhase.START:
        setGameState({ currentPhase: TurnPhase.PRODUCTION });
        eventBus.emit('turn:phase_change', { phase: TurnPhase.PRODUCTION });
        break;

      case TurnPhase.PRODUCTION:
        setGameState({ currentPhase: TurnPhase.CONSUMPTION });
        eventBus.emit('turn:phase_change', { phase: TurnPhase.CONSUMPTION });
        break;

      case TurnPhase.CONSUMPTION:
        setGameState({ currentPhase: TurnPhase.ACTION });
        eventBus.emit('turn:phase_change', { phase: TurnPhase.ACTION });
        break;

      case TurnPhase.ACTION:
        setGameState({ currentPhase: TurnPhase.RESOLUTION });
        eventBus.emit('turn:phase_change', { phase: TurnPhase.RESOLUTION });
        // Chain through RESOLUTION → END → next turn, but leave each phase
        // visible for `ui.phaseDisplayMs` so the HUD feedback is perceptible.
        schedulePhaseAdvance();
        break;

      case TurnPhase.RESOLUTION:
        setGameState({ currentPhase: TurnPhase.END });
        eventBus.emit('turn:phase_change', { phase: TurnPhase.END });
        schedulePhaseAdvance();
        break;

      case TurnPhase.END:
        eventBus.emit('turn:end', { turn: currentTurn, playerIndex: currentPlayerIndex });

        let nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
        let nextTurn = currentTurn;

        if (nextPlayerIndex === 0) {
          nextTurn++;
          eventBus.emit('turn:all_complete', { turn: currentTurn });
        }

        while (players[nextPlayerIndex]?.eliminated) {
          nextPlayerIndex = (nextPlayerIndex + 1) % players.length;
          if (nextPlayerIndex === 0) {
            nextTurn++;
            eventBus.emit('turn:all_complete', { turn: currentTurn });
          }
        }

        useGameStore.getState().updateGameState((state) => {
          // Reset all turn-specific states for all players
          state.players.forEach(p => {
             p.turnState = {
               constructionsUsed: 0,
               assaultsUsed: 0,
               productionBonusUsed: false,
               movedSoldiers: [],
               cardsPlayed: []
             };
          });

          // Advance faction power timers once per full round (when we wrap back to player 0)
          if (nextPlayerIndex === 0) {
            state.players.forEach(p => {
              if (!p.power) return;
              if (p.power.cooldownRemaining > 0) p.power.cooldownRemaining -= 1;
              if (p.power.isActive) {
                // Active effect has a 1-turn window; clear once it expires
                p.power.isActive = false;
                p.power.copiedPowerId = null;
              }
              if (p.power.sabotageRemaining > 0) {
                p.power.sabotageRemaining -= 1;
                if (p.power.sabotageRemaining <= 0) {
                  p.power.sabotageTarget = null;
                }
              }
            });

            // Sabotage territory timers
            state.territories.forEach(t => {
              if (t.sabotaged && t.sabotageRemaining > 0) {
                t.sabotageRemaining -= 1;
                if (t.sabotageRemaining <= 0) {
                  t.sabotaged = false;
                }
              }
              // Reset one-shot production bonus each new round
              t.productionBonus = false;
            });
          }

          state.currentPlayerIndex = nextPlayerIndex;
          state.currentTurn = nextTurn;
          state.currentPhase = TurnPhase.START;
          return { ...state };
        });
        
        eventBus.emit('turn:start', { turn: nextTurn, playerIndex: nextPlayerIndex });
        break;
    }
  }

  static endPlayerActionPhase() {
    const { gameState } = useGameStore.getState();
    if (gameState?.currentPhase === TurnPhase.ACTION) {
      eventBus.emit('action:end_turn', {});
      this.advancePhase();
    }
  }
}
