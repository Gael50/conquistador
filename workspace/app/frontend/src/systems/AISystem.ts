import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase, LogCategory, LogSeverity, AIDifficulty, GameStatus } from '../models/enums';
import { TurnManager } from '../core/TurnManager';
import { getRule } from '../stores/rulesStore';

class AISystem {
  constructor() {
    eventBus.on('turn:phase_change', (payload: { phase: TurnPhase }) => {
      if (payload.phase === TurnPhase.ACTION) {
        this.handleActionPhase();
      }
    });

    // Auto-advance non-interactive phases
    eventBus.on('turn:phase_change', (payload: { phase: TurnPhase }) => {
      if (payload.phase === TurnPhase.START ||
          payload.phase === TurnPhase.PRODUCTION ||
          payload.phase === TurnPhase.CONSUMPTION) {
        setTimeout(() => {
          TurnManager.advancePhase();
        }, 1000);
      }
    });

    // Handle game start (bootstrap from initial state if GameScreen effect hasn't fired)
    eventBus.on('turn:start', () => {
      const { gameState } = useGameStore.getState();
      if (gameState && gameState.currentPhase === TurnPhase.START) {
        setTimeout(() => {
          TurnManager.advancePhase();
        }, 500);
      }
    });
  }

  private async handleActionPhase() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    if (gameState.status !== GameStatus.PLAYING) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.isHuman) return;

    // Log "reflecting"
    updateGameState(state => {
      state.journal.push({
        id: `log_${Date.now()}_start_ai`,
        turn: state.currentTurn,
        phase: state.currentPhase,
        category: LogCategory.SYSTEM,
        severity: LogSeverity.INFO,
        message: `🤖 L'IA ${currentPlayer.faction.name} réfléchit...`,
        timestamp: Date.now()
      });
      return { ...state };
    });

    await new Promise(resolve => setTimeout(resolve, 1500));

    const difficulty = gameState.config.difficulty;

    await this.executeAILogic(currentPlayer.id, difficulty);

    // End of AI turn
    TurnManager.endPlayerActionPhase();
  }

  private async executeAILogic(playerId: string, difficulty: AIDifficulty) {
    const { gameState } = useGameStore.getState();
    if (!gameState) return;

    const myTerritories = gameState.territories.filter(t => t.ownerId === playerId);
    if (myTerritories.length === 0) return;

    const player = gameState.players.find(p => p.id === playerId);
    if (!player) return;

    // 0. Active faction power (Caméléons / Ordre du Silence)
    await this.tryActivateFactionPower(playerId, difficulty);

    // 1. Recruit soldiers where a camp exists
    let argentDispo = player.resources.argent;
    for (const t of myTerritories) {
      if (t.buildings.includes('camp') && t.habitants > 0 && argentDispo >= 10 && t.soldats < 15) {
        eventBus.emit('action:recruit', { territoryId: t.id, count: 1 });
        argentDispo -= 10;
        await new Promise(resolve => setTimeout(resolve, 400));
      }
    }

    // 2. Build a farm if short on food and wealthy
    if (argentDispo >= 50 && player.resources.nourriture < 20) {
      const eligibleForFarm = myTerritories.find(t => !t.buildings.includes('ferme'));
      if (eligibleForFarm) {
        eventBus.emit('action:build', { buildingId: 'ferme', territoryId: eligibleForFarm.id });
        argentDispo -= 50;
        await new Promise(resolve => setTimeout(resolve, 400));
      }
    }

    // 3. Assault (non-easy difficulties)
    if (difficulty !== AIDifficulty.EASY) {
      for (const source of myTerritories) {
        if (source.soldats > 3) {
          const validTargets = gameState.territories.filter(t =>
            source.neighbors?.includes(t.id) && t.ownerId !== playerId
          );

          if (validTargets.length > 0) {
            const target = validTargets.sort((a, b) => a.soldats - b.soldats)[0];
            const aggressive = difficulty === AIDifficulty.AGGRESSIVE || difficulty === AIDifficulty.NIGHTMARE;
            const forceRatio = aggressive ? 1.2 : 1.5;
            if (source.soldats >= target.soldats * forceRatio || difficulty === AIDifficulty.NIGHTMARE) {
              eventBus.emit('action:assault', { source: source.id, target: target.id });
              await new Promise(resolve => setTimeout(resolve, 1200));
              break; // 1 max assault per turn
            }
          }
        }
      }
    }
  }

  // --- Active faction power (Cameleons / Ordre du Silence) ---
  private async tryActivateFactionPower(playerId: string, difficulty: AIDifficulty) {
    if (!getRule('ai.activePowersEnabled', true)) return;
    if (difficulty === AIDifficulty.EASY) return;

    const { gameState } = useGameStore.getState();
    if (!gameState) return;

    const player = gameState.players.find(p => p.id === playerId);
    if (!player) return;

    const power = player.faction.power;
    if (power.type !== 'active') return;
    if (player.power.cooldownRemaining > 0) return;

    // Activation probability scales with difficulty
    const chance = difficulty === AIDifficulty.NIGHTMARE ? 0.9 :
                   difficulty === AIDifficulty.AGGRESSIVE ? 0.65 : 0.4;
    if (Math.random() > chance) return;

    if (power.effect.type === 'copy_power') {
      // Pick the most threatening opponent : highest territory count + soldiers
      const rivals = gameState.players.filter(p => p.id !== playerId && !p.eliminated);
      if (rivals.length === 0) return;
      const scored = rivals.map(r => {
        const territories = gameState.territories.filter(t => t.ownerId === r.id);
        const power = territories.length * 10 + territories.reduce((s, t) => s + t.soldats, 0);
        return { rival: r, power };
      }).sort((a, b) => b.power - a.power);

      const target = scored[0].rival;
      eventBus.emit('action:activate_power', { playerId, targetFactionId: target.faction.id });
      await new Promise(resolve => setTimeout(resolve, 350));
    } else if (power.effect.type === 'sabotage') {
      // Pick the leader's most productive territory (most habitants + has ferme)
      const rivals = gameState.players.filter(p => p.id !== playerId && !p.eliminated);
      if (rivals.length === 0) return;
      const leaderScore = (r: any) => {
        const ts = gameState.territories.filter(t => t.ownerId === r.id);
        return ts.length * 10 + ts.reduce((s, t) => s + t.habitants + t.soldats, 0);
      };
      const leader = rivals.slice().sort((a, b) => leaderScore(b) - leaderScore(a))[0];
      const leaderTerritories = gameState.territories.filter(t =>
        t.ownerId === leader.id && !t.sabotaged
      );
      if (leaderTerritories.length === 0) return;
      const target = leaderTerritories.sort((a, b) => {
        const aScore = a.habitants + (a.buildings.includes('ferme') ? 15 : 0) + (a.buildings.includes('marche') ? 10 : 0);
        const bScore = b.habitants + (b.buildings.includes('ferme') ? 15 : 0) + (b.buildings.includes('marche') ? 10 : 0);
        return bScore - aScore;
      })[0];
      eventBus.emit('action:activate_power', { playerId, targetTerritoryId: target.id });
      await new Promise(resolve => setTimeout(resolve, 350));
    }
  }
}

export const aiSystem = new AISystem();
