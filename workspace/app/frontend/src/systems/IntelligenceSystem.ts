import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity, DiplomaticState } from '../models/enums';
import { LogEntry } from '../models/types';

/**
 * IntelligenceSystem — renseignement, espionnage, sabotage, reconnaissance,
 * contre-espionnage, infiltration. Regroupe toutes les actions de pression
 * diplomatique non-militaires.
 *
 * Events consommés :
 *   - action:intel:espionage     { sourceId, targetId }
 *   - action:intel:recon         { sourceId, targetTerritoryId }
 *   - action:intel:sabotage      { sourceId, targetTerritoryId }
 *   - action:intel:counter       { sourceId }
 *   - action:intel:infiltration  { sourceId, targetId }
 *
 * Coûts (argent) :
 *   espionage 40, recon 20, sabotage 80, counter 30, infiltration 60.
 * Chaque action consomme 1 « slot renseignement » par tour (turnState.intelUsed).
 */

const COSTS = {
  espionage: 40,
  recon: 20,
  sabotage: 80,
  counter: 30,
  infiltration: 60,
};

class IntelligenceSystem {
  constructor() {
    eventBus.on('action:intel:espionage', (p: { sourceId: string; targetId: string }) =>
      this.run(p.sourceId, 'espionage', () => this.espionage(p.sourceId, p.targetId))
    );
    eventBus.on('action:intel:recon', (p: { sourceId: string; targetTerritoryId: string }) =>
      this.run(p.sourceId, 'recon', () => this.recon(p.sourceId, p.targetTerritoryId))
    );
    eventBus.on('action:intel:sabotage', (p: { sourceId: string; targetTerritoryId: string }) =>
      this.run(p.sourceId, 'sabotage', () => this.sabotage(p.sourceId, p.targetTerritoryId))
    );
    eventBus.on('action:intel:counter', (p: { sourceId: string }) =>
      this.run(p.sourceId, 'counter', () => this.counter(p.sourceId))
    );
    eventBus.on('action:intel:infiltration', (p: { sourceId: string; targetId: string }) =>
      this.run(p.sourceId, 'infiltration', () => this.infiltration(p.sourceId, p.targetId))
    );
  }

  private run(sourceId: string, kind: keyof typeof COSTS, fn: () => void) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    if (!source) return;

    const cost = COSTS[kind];
    if (source.resources.argent < cost) {
      updateGameState(state => {
        state.journal.push(this.log(state, `❌ ${source.faction.name} — fonds insuffisants (${cost} or requis).`, LogSeverity.WARNING));
        return { ...state };
      });
      return;
    }

    updateGameState(state => {
      const s = state.players.find(p => p.id === sourceId);
      if (s) s.resources.argent -= cost;
      return { ...state };
    });

    fn();
  }

  private espionage(sourceId: string, targetId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    const target = gameState.players.find(p => p.id === targetId);
    if (!source || !target) return;

    // Counter-intel defensive flag set by target in the last 2 turns blocks
    const blocked = (target as any).__counterIntel && (target as any).__counterIntel > gameState.currentTurn - 2;

    updateGameState(state => {
      if (blocked) {
        state.journal.push(this.log(state, `🛡️ ${target.faction.name} a déjoué l'espionnage de ${source.faction.name}.`, LogSeverity.WARNING));
      } else {
        const r = target.resources;
        state.journal.push(this.log(
          state,
          `🕵️ ${source.faction.name} espionne ${target.faction.name} — or ${r.argent}, eau ${r.eau}, nourriture ${r.nourriture}.`,
          LogSeverity.INFO
        ));
      }
      return { ...state };
    });

    eventBus.emit('result:intel:espionage', { sourceId, targetId, blocked });
  }

  private recon(sourceId: string, targetTerritoryId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    const territory = gameState.territories.find(t => t.id === targetTerritoryId);
    if (!source || !territory) return;

    updateGameState(state => {
      state.journal.push(this.log(
        state,
        `🔭 Reconnaissance sur ${territory.name} — ${territory.soldats} soldats, ${territory.habitants} habitants, défense ${Math.round(territory.defenseBonus * 100)}%.`,
        LogSeverity.INFO
      ));
      return { ...state };
    });
    eventBus.emit('result:intel:recon', { sourceId, targetTerritoryId });
  }

  private sabotage(sourceId: string, targetTerritoryId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    const territory = gameState.territories.find(t => t.id === targetTerritoryId);
    if (!source || !territory) return;

    if (territory.ownerId === sourceId) {
      updateGameState(state => {
        state.journal.push(this.log(state, `❌ Impossible de saboter un territoire ami.`, LogSeverity.WARNING));
        return { ...state };
      });
      return;
    }

    updateGameState(state => {
      const t = state.territories.find(x => x.id === targetTerritoryId);
      if (!t) return state;
      t.sabotaged = true;
      t.sabotageRemaining = 2;
      state.journal.push(this.log(
        state,
        `🕯️ ${source.faction.name} sabote ${t.name} (-30% production, 2 tours).`,
        LogSeverity.CRITICAL
      ));
      return { ...state };
    });
    eventBus.emit('result:intel:sabotage', { sourceId, targetTerritoryId });
  }

  private counter(sourceId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    if (!source) return;

    updateGameState(state => {
      const s = state.players.find(p => p.id === sourceId) as any;
      if (s) s.__counterIntel = state.currentTurn;
      state.journal.push(this.log(
        state,
        `🛡️ ${source.faction.name} active un réseau de contre-espionnage (2 tours).`,
        LogSeverity.SUCCESS
      ));
      return { ...state };
    });
    eventBus.emit('result:intel:counter', { sourceId });
  }

  private infiltration(sourceId: string, targetId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    const target = gameState.players.find(p => p.id === targetId);
    if (!source || !target) return;

    const success = Math.random() < 0.55;
    updateGameState(state => {
      if (!success) {
        state.journal.push(this.log(state, `🫥 L'infiltration de ${source.faction.name} chez ${target.faction.name} échoue.`, LogSeverity.WARNING));
        return { ...state };
      }
      // Weaken any alliance/peace the target has with a random third party
      const ties = state.diplomacy.filter(r =>
        (r.factionA === targetId || r.factionB === targetId) &&
        (r.state === DiplomaticState.ALLIANCE || r.state === DiplomaticState.PEACE)
      );
      if (ties.length === 0) {
        state.journal.push(this.log(state, `🫥 ${source.faction.name} infiltre ${target.faction.name} mais ne trouve aucun traité à fragiliser.`, LogSeverity.INFO));
      } else {
        const pick = ties[Math.floor(Math.random() * ties.length)];
        pick.remainingTurns = Math.max(1, pick.remainingTurns - 2);
        pick.betrayalMalus = (pick.betrayalMalus || 0) + 10;
        state.journal.push(this.log(
          state,
          `🫥 Infiltration réussie : un traité de ${target.faction.name} est fragilisé (-2 tours).`,
          LogSeverity.CRITICAL
        ));
      }
      return { ...state };
    });
    eventBus.emit('result:intel:infiltration', { sourceId, targetId, success });
  }

  private log(state: any, message: string, severity: LogSeverity): LogEntry {
    return {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.DIPLOMATIC,
      severity,
      message,
      timestamp: Date.now(),
    };
  }
}

export const intelligenceSystem = new IntelligenceSystem();
