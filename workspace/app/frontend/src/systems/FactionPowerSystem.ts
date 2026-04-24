import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';

class FactionPowerSystem {
  constructor() {
    eventBus.on('action:activate_power', (payload: { playerId: string; targetFactionId?: string; targetTerritoryId?: string }) => {
      this.activate(payload);
    });
  }

  private activate(payload: { playerId: string; targetFactionId?: string; targetTerritoryId?: string }) {
    const { updateGameState } = useGameStore.getState();

    updateGameState(state => {
      const player = state.players.find(p => p.id === payload.playerId);
      if (!player) return state;

      const power = player.faction.power;
      if (power.type !== 'active') {
        state.journal.push(this.createLog(state, `${player.faction.name} ne peut activer un pouvoir passif.`, LogSeverity.WARNING));
        return state;
      }
      if (player.power.cooldownRemaining > 0) {
        state.journal.push(this.createLog(state, `${player.faction.name} : pouvoir encore en rechargement (${player.power.cooldownRemaining} tour(s)).`, LogSeverity.WARNING));
        return state;
      }

      // Cameleons : copy_power
      if (power.effect.type === 'copy_power') {
        if (!payload.targetFactionId) {
          state.journal.push(this.createLog(state, `Caméléons : cible manquante pour Mimétisme.`, LogSeverity.WARNING));
          return state;
        }
        const target = state.players.find(p => p.faction.id === payload.targetFactionId);
        if (!target) {
          state.journal.push(this.createLog(state, `Caméléons : faction cible introuvable.`, LogSeverity.WARNING));
          return state;
        }
        player.power.isActive = true;
        player.power.copiedPowerId = target.faction.id;
        player.power.cooldownRemaining = power.cooldown;
        state.journal.push(this.createLog(state, `🦎 Mimétisme : ${player.faction.name} copie le pouvoir de ${target.faction.name} pour ce tour.`, LogSeverity.SUCCESS));
        eventBus.emit('result:power_copy', { playerId: player.id, targetFactionId: target.faction.id });
      }

      // Ordre du Silence : sabotage
      else if (power.effect.type === 'sabotage') {
        if (!payload.targetTerritoryId) {
          state.journal.push(this.createLog(state, `Ordre du Silence : cible manquante pour Sabotage.`, LogSeverity.WARNING));
          return state;
        }
        const territory = state.territories.find(t => t.id === payload.targetTerritoryId);
        if (!territory) return state;
        if (territory.ownerId === player.id) {
          state.journal.push(this.createLog(state, `Vous ne pouvez saboter l'un de vos propres territoires.`, LogSeverity.WARNING));
          return state;
        }

        territory.sabotaged = true;
        territory.sabotageRemaining = power.effect.durationTurns;
        player.power.isActive = true;
        player.power.sabotageTarget = territory.id;
        player.power.sabotageRemaining = power.effect.durationTurns;
        player.power.cooldownRemaining = power.cooldown;

        state.journal.push(this.createLog(state, `🕯️ ${player.faction.name} sabote ${territory.name} (-${Math.round(power.effect.reductionPercent * 100)}% production, ${power.effect.durationTurns} tours).`, LogSeverity.CRITICAL));

        eventBus.emit('result:sabotage', { targetTerritoryId: territory.id, playerId: player.id });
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
      category: LogCategory.FACTION,
      severity,
      message,
      timestamp: Date.now()
    };
  }
}

export const factionPowerSystem = new FactionPowerSystem();
