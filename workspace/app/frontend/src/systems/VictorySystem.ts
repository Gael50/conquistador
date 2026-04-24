import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { GameStatus, GameMode, LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';
import { saveManager } from '../core/SaveManager';
import { getRule } from '../stores/rulesStore';

class VictorySystem {
  constructor() {
    // Territorial elimination runs on combat only (does NOT tick domination/collapse counters)
    eventBus.on('result:combat', () => {
      this.checkTerritorialElimination();
    });

    // Full round boundary : tick counters + check majority/collapse + autosave
    eventBus.on('turn:all_complete', () => {
      this.tickRoundCounters();
      this.checkConditions();
      this.autosave();
    });

    eventBus.on('action:surrender', (payload: { playerId: string }) => {
      this.handleSurrender(payload.playerId);
    });
  }

  private checkTerritorialElimination() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    let anyEliminated = false;

    updateGameState(state => {
      for (const player of state.players) {
        if (!player.eliminated) {
          const owned = state.territories.filter(t => t.ownerId === player.id).length;
          if (owned === 0) {
            player.eliminated = true;
            player.eliminatedAtTurn = state.currentTurn;
            player.eliminationReason = 'territorial_elimination';
            state.journal.push(this.createLog(state, `💀 ${player.faction.name} a perdu tous ses territoires et est éliminé !`, LogSeverity.CRITICAL));
            anyEliminated = true;
            eventBus.emit('state:player_eliminated', { playerId: player.id, reason: 'territorial_elimination' });
          }
        }
      }
      return anyEliminated ? { ...state } : state;
    });

    // After elimination, re-check ONLY the "last player standing" win condition without ticking counters
    if (anyEliminated) {
      setTimeout(() => this.checkLastStanding(), 100);
    }
  }

  private tickRoundCounters() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState || gameState.status !== GameStatus.PLAYING) return;

    updateGameState(state => {
      const totalTerritories = state.territories.length;
      const activePlayers = state.players.filter(p => !p.eliminated);

      const ratioThreshold = getRule('victory.majorityRatio', 0.6);
      for (const player of activePlayers) {
        const owned = state.territories.filter(t => t.ownerId === player.id);
        const ratio = owned.length / totalTerritories;

        if (ratio >= ratioThreshold) {
          player.dominationCounter += 1;
        } else {
          player.dominationCounter = 0;
        }

        const totalSoldats = owned.reduce((sum, t) => sum + t.soldats, 0);
        const canRecruit = owned.some(t =>
          t.buildings.includes('camp') &&
          t.habitants > 0 &&
          player.resources.argent >= 10
        );
        if (totalSoldats === 0 && !canRecruit) {
          player.collapseCounter += 1;
        } else {
          player.collapseCounter = 0;
        }
      }
      return { ...state };
    });
  }

  private handleSurrender(playerId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    updateGameState(state => {
      const player = state.players.find(p => p.id === playerId);
      if (player && !player.eliminated) {
        player.eliminated = true;
        player.eliminatedAtTurn = state.currentTurn;
        player.eliminationReason = 'surrender';
        for (const t of state.territories) {
          if (t.ownerId === player.id) {
            t.ownerId = null;
            t.soldats = 2;
          }
        }
        state.journal.push(this.createLog(state, `🏳️ ${player.faction.name} capitule et se retire de la partie.`, LogSeverity.WARNING));
        eventBus.emit('state:player_eliminated', { playerId: player.id, reason: 'surrender' });
      }
      return { ...state };
    });
    this.checkConditions();
  }

  private checkLastStanding() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState || gameState.status !== GameStatus.PLAYING) return;

    const activePlayers = gameState.players.filter(p => !p.eliminated);
    if (activePlayers.length !== 1) return;

    const winner = activePlayers[0];
    updateGameState(state => {
      state.status = GameStatus.FINISHED;
      state.winner = winner.id;
      state.winCondition = 'elimination';
      state.journal.push(this.createLog(state, `🏆 VICTOIRE PAR ÉLIMINATION ! ${winner.faction.name} est la dernière faction debout !`, LogSeverity.SUCCESS));
      return { ...state };
    });
    eventBus.emit('state:game_over', { winner: winner.id, condition: 'elimination' });
  }

  private checkConditions() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState || gameState.status !== GameStatus.PLAYING) return;

    let winnerId: string | null = null;
    let winCondition: string | null = null;

    updateGameState(state => {
      const activePlayers = state.players.filter(p => !p.eliminated);
      const totalTerritories = state.territories.length;

      // 1. Elimination — last one standing
      if (activePlayers.length === 1) {
        winnerId = activePlayers[0].id;
        winCondition = 'elimination';
        state.journal.push(this.createLog(state, `🏆 VICTOIRE PAR ÉLIMINATION ! ${activePlayers[0].faction.name} est la dernière faction debout !`, LogSeverity.SUCCESS));
      } else {
        for (const player of activePlayers) {
          const owned = state.territories.filter(t => t.ownerId === player.id);

          // 2. Total domination (full map)
          if (owned.length === totalTerritories) {
            winnerId = player.id;
            winCondition = 'total_domination';
            state.journal.push(this.createLog(state, `🏆 VICTOIRE PAR DOMINATION TOTALE ! ${player.faction.name} contrôle l'intégralité du monde !`, LogSeverity.SUCCESS));
            break;
          }

          // 3. Majority domination (counter already ticked in tickRoundCounters)
          const majorityTurns = getRule('victory.majorityTurnsRequired', 3);
          if (player.dominationCounter >= majorityTurns) {
            const ratio = owned.length / totalTerritories;
            winnerId = player.id;
            winCondition = 'majority_domination';
            state.journal.push(this.createLog(state, `🏆 VICTOIRE PAR DOMINATION MAJORITAIRE ! ${player.faction.name} maintient le contrôle de ${Math.round(ratio * 100)}% du monde depuis 3 tours !`, LogSeverity.SUCCESS));
            break;
          }

          // 4. Collapse
          const collapseTurns = getRule('victory.collapseTurnsRequired', 5);
          if (player.collapseCounter >= collapseTurns) {
            player.eliminated = true;
            player.eliminatedAtTurn = state.currentTurn;
            player.eliminationReason = 'collapse';
            state.journal.push(this.createLog(state, `💀 ${player.faction.name} s'effondre après 5 tours sans capacité militaire !`, LogSeverity.CRITICAL));
            eventBus.emit('state:player_eliminated', { playerId: player.id, reason: 'collapse' });
          }
        }
      }

      if (winnerId) {
        state.status = GameStatus.FINISHED;
        state.winner = winnerId;
        state.winCondition = winCondition;
      }
      return { ...state };
    });

    if (winnerId) {
      eventBus.emit('state:game_over', { winner: winnerId, condition: winCondition });
    }
  }

  private autosave() {
    // Autosave fires on every full round boundary. It is best-effort and must
    // never throw; any error is logged and swallowed so the turn loop stays
    // unaffected.
    try {
      const { gameState } = useGameStore.getState();
      if (!gameState) return;
      if (gameState.status !== GameStatus.PLAYING) return;
      if (!getRule('misc.autosaveEnabled', true)) return;
      if (gameState.config.mode !== GameMode.SOLO && gameState.config.mode !== GameMode.HOTSEAT) return;
      saveManager.save(gameState);
    } catch (e) {
      // Autosave must not block the game loop
      console.warn('[VictorySystem] autosave failed', e);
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

export const victorySystem = new VictorySystem();
