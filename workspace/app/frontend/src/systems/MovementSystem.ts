import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';

class MovementSystem {
  constructor() {
    eventBus.on('action:move', (payload: { from: string; to: string; count: number }) => {
      this.handleMovement(payload.from, payload.to, payload.count);
    });
  }

  private handleMovement(fromId: string, toId: string, count: number) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    updateGameState(state => {
      const fromTerritory = state.territories.find(t => t.id === fromId);
      const toTerritory = state.territories.find(t => t.id === toId);

      if (!fromTerritory || !toTerritory) return state;

      const player = state.players.find(p => p.id === fromTerritory.ownerId);
      if (!player || player.id !== toTerritory.ownerId) {
        state.journal.push(this.createLog(state, `Mouvement impossible : vous ne contrôlez pas ces territoires.`, LogSeverity.WARNING));
        return state;
      }

      if (!fromTerritory.neighbors?.includes(toId)) {
        state.journal.push(this.createLog(state, `Mouvement impossible : les territoires ne sont pas adjacents.`, LogSeverity.WARNING));
        return state;
      }

      if (fromTerritory.soldats < count) {
        state.journal.push(this.createLog(state, `Pas assez de soldats pour ce mouvement.`, LogSeverity.WARNING));
        return state;
      }

      // Appliquer
      fromTerritory.soldats -= count;
      toTerritory.soldats += count;
      player.turnState.movedSoldiers.push(fromId); // Marquer comme déplacé

      state.journal.push(this.createLog(state, `🥾 Mouvement de ${count} soldats de ${fromTerritory.name} vers ${toTerritory.name}.`, LogSeverity.INFO));

      return { ...state };
    });
  }

  // tslint:disable-next-line:no-any
  private createLog(state: any, message: string, severity: LogSeverity): LogEntry {
    return {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.SYSTEM,
      severity,
      message,
      timestamp: Date.now()
    };
  }
}

export const movementSystem = new MovementSystem();
