import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { BUILDINGS } from '../data/buildings';
import { LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';

class BuildingSystem {
  constructor() {
    eventBus.on('action:build', (payload: { buildingId: string; territoryId: string }) => {
      this.handleBuild(payload.buildingId, payload.territoryId);
    });
  }

  private handleBuild(buildingId: string, territoryId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const buildingDef = BUILDINGS[buildingId];
    if (!buildingDef || !buildingDef.constructible) return;

    let success = false;

    updateGameState((state) => {
      const territory = state.territories.find(t => t.id === territoryId);
      if (!territory || !territory.ownerId) return state;

      const player = state.players.find(p => p.id === territory.ownerId);
      if (!player) return state;

      // Validation
      if (player.resources.argent < buildingDef.cost) {
        state.journal.push(this.createLog(state, `Fonds insuffisants pour construire ${buildingDef.name}.`, LogSeverity.WARNING));
        return state;
      }

      if (territory.buildings.includes(buildingId)) {
        state.journal.push(this.createLog(state, `${buildingDef.name} existe déjà sur ce territoire.`, LogSeverity.WARNING));
        return state;
      }

      // Application
      player.resources.argent -= buildingDef.cost;
      territory.buildings.push(buildingId);
      player.turnState.constructionsUsed++;
      success = true;

      state.journal.push(this.createLog(state, `🔨 ${player.faction.name} a construit ${buildingDef.name} sur ${territory.name}.`, LogSeverity.INFO));
      
      return { ...state };
    });

    if (success) {
      eventBus.emit('result:build_complete', { building: buildingId, territory: territoryId });
    }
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

export const buildingSystem = new BuildingSystem();
