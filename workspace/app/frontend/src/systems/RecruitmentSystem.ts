import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';

class RecruitmentSystem {
  constructor() {
    eventBus.on('action:recruit', (payload: { territoryId: string; count: number }) => {
      this.handleRecruitment(payload.territoryId, payload.count);
    });

    eventBus.on('action:assign_farmers', (payload: { territoryId: string; count: number }) => {
      this.handleFarmers(payload.territoryId, payload.count);
    });
  }

  private handleRecruitment(territoryId: string, count: number) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    let success = false;

    updateGameState(state => {
      const territory = state.territories.find(t => t.id === territoryId);
      if (!territory || !territory.ownerId) return state;

      const player = state.players.find(p => p.id === territory.ownerId);
      if (!player) return state;

      if (!territory.buildings.includes('camp')) {
        state.journal.push(this.createLog(state, `Impossible de recruter sans camp militaire sur ${territory.name}.`, LogSeverity.WARNING));
        return state;
      }

      if (territory.habitants < count) {
        state.journal.push(this.createLog(state, `Pas assez d'habitants pour recruter sur ${territory.name}.`, LogSeverity.WARNING));
        return state;
      }

      const cost = count * 10;
      if (player.resources.argent < cost) {
        state.journal.push(this.createLog(state, `Fonds insuffisants pour recruter ${count} soldats.`, LogSeverity.WARNING));
        return state;
      }

      const capacity = 15;
      if (territory.soldats + count > capacity) {
        state.journal.push(this.createLog(state, `Capacité du camp militaire atteinte sur ${territory.name}.`, LogSeverity.WARNING));
        return state;
      }

      // Appliquer
      player.resources.argent -= cost;
      territory.habitants -= count;
      territory.soldats += count;
      player.stats.totalSoldiersRecruited += count;
      success = true;

      state.journal.push(this.createLog(state, `⚔️ ${count} soldats recrutés sur ${territory.name}.`, LogSeverity.INFO));

      return { ...state };
    });

    if (success) {
      eventBus.emit('result:recruit_complete', { territory: territoryId, count });
    }
  }

  private handleFarmers(territoryId: string, count: number) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    updateGameState(state => {
      const territory = state.territories.find(t => t.id === territoryId);
      if (!territory) return state;

      // Note: count peut être négatif pour désassigner
      if (count > 0) {
        if (!territory.buildings.includes('ferme')) return state;
        if (territory.habitants < count) return state;
        if (territory.fermiers + count > 10) return state; // Capacité ferme

        territory.habitants -= count;
        territory.fermiers += count;
      } else {
        const toRemove = Math.abs(count);
        if (territory.fermiers < toRemove) return state;
        
        territory.fermiers -= toRemove;
        territory.habitants += toRemove;
      }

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

export const recruitmentSystem = new RecruitmentSystem();
