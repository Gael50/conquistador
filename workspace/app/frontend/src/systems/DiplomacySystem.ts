import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { DiplomaticState, LogCategory, LogSeverity } from '../models/enums';
import { CombatResult, DiplomaticRelation, LogEntry } from '../models/types';
import { getRule } from '../stores/rulesStore';

class DiplomacySystem {
  constructor() {
    eventBus.on('action:alliance', (payload: { sourceId: string; targetId: string }) => {
      if (!getRule('diplomacy.alliancesEnabled', true)) return;
      this.handleProposal(payload.sourceId, payload.targetId, DiplomaticState.ALLIANCE, getRule('diplomacy.allianceDuration', 5));
    });

    eventBus.on('action:peace', (payload: { sourceId: string; targetId: string }) => {
      if (!getRule('diplomacy.peaceEnabled', true)) return;
      this.handleProposal(payload.sourceId, payload.targetId, DiplomaticState.PEACE, getRule('diplomacy.peaceDuration', 3));
    });
    
    eventBus.on('action:exchange', (payload: { sourceId: string; targetId: string; offer: any; demand: any }) => {
      this.handleExchange(payload.sourceId, payload.targetId, payload.offer, payload.demand);
    });

    eventBus.on('turn:start', (payload: { turn: number }) => {
      this.handleTreatyExpirations();
    });

    eventBus.on('result:combat', (payload: CombatResult) => {
      if (payload.defenderId) {
        this.handlePotentialBetrayal(payload.attackerId, payload.defenderId);
      }
    });

    // Self-initiated rupture : source breaks its own treaty with target.
    eventBus.on('action:break_treaty', (payload: { sourceId: string; targetId: string }) => {
      this.breakTreaty(payload.sourceId, payload.targetId);
    });

    // Third-party destabilisation : a faction pays influence to weaken
    // a peace/alliance between two OTHER factions.
    eventBus.on('action:disrupt_treaty', (payload: { sourceId: string; factionA: string; factionB: string }) => {
      this.disruptTreaty(payload.sourceId, payload.factionA, payload.factionB);
    });
  }

  private getRelation(factionA: string, factionB: string): DiplomaticRelation {
    const { gameState } = useGameStore.getState();
    if (!gameState) return { factionA, factionB, state: DiplomaticState.NEUTRAL, remainingTurns: -1, betrayalMalus: 0, establishedAtTurn: 0 };
    
    const rel = gameState.diplomacy.find(r => 
      (r.factionA === factionA && r.factionB === factionB) || 
      (r.factionA === factionB && r.factionB === factionA)
    );

    if (rel) return rel;

    // Si n'existe pas, on crée une relation neutre
    const newRel: DiplomaticRelation = {
      factionA,
      factionB,
      state: DiplomaticState.NEUTRAL,
      remainingTurns: -1,
      betrayalMalus: 0,
      establishedAtTurn: 0
    };
    useGameStore.getState().updateGameState(state => {
      state.diplomacy.push(newRel);
      return { ...state };
    });
    return newRel;
  }

  private handleProposal(sourceId: string, targetId: string, newState: DiplomaticState, duration: number) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const source = gameState.players.find(p => p.id === sourceId);
    const target = gameState.players.find(p => p.id === targetId);

    if (!source || !target) return;

    // Logique basique IA : accepte 50% du temps, sauf si en guerre (25%)
    const rel = this.getRelation(sourceId, targetId);
    const baseChance = rel.state === DiplomaticState.WAR ? 0.25 : 0.50;
    const accepted = target.isHuman ? true : Math.random() < baseChance; // Auto-accepte si humain pour simplifier la démo, IA aléatoire

    if (accepted) {
      updateGameState(state => {
        const relation = state.diplomacy.find(r => 
          (r.factionA === sourceId && r.factionB === targetId) || 
          (r.factionA === targetId && r.factionB === sourceId)
        );

        if (relation) {
          relation.state = newState;
          relation.remainingTurns = duration;
          relation.establishedAtTurn = state.currentTurn;
        } else {
          state.diplomacy.push({
            factionA: sourceId,
            factionB: targetId,
            state: newState,
            remainingTurns: duration,
            betrayalMalus: 0,
            establishedAtTurn: state.currentTurn
          });
        }

        const typeStr = newState === DiplomaticState.ALLIANCE ? 'une alliance' : 'un traité de paix';
        state.journal.push(this.createLog(state, `✅ ${target.faction.name} accepte ${typeStr} avec ${source.faction.name}.`, LogSeverity.SUCCESS));

        return { ...state };
      });
      eventBus.emit('result:diplomacy', { kind: newState, accepted: true, sourceId, targetId });
    } else {
      updateGameState(state => {
        state.journal.push(this.createLog(state, `❌ ${target.faction.name} refuse la proposition de ${source.faction.name}.`, LogSeverity.INFO));
        return { ...state };
      });
      eventBus.emit('result:diplomacy', { kind: newState, accepted: false, sourceId, targetId });
    }
  }

  private handleExchange(sourceId: string, targetId: string, offer: any, demand: any) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const source = gameState.players.find(p => p.id === sourceId);
    const target = gameState.players.find(p => p.id === targetId);

    if (!source || !target) return;

    if (source.resources.argent < offer.argent || source.resources.eau < offer.eau || source.resources.nourriture < offer.nourriture) {
      updateGameState(state => {
        state.journal.push(this.createLog(state, `❌ ${source.faction.name} n'a pas les ressources proposées en stock.`, LogSeverity.WARNING));
        return { ...state };
      });
      return;
    }

    if (target.resources.argent < demand.argent || target.resources.eau < demand.eau || target.resources.nourriture < demand.nourriture) {
      updateGameState(state => {
        state.journal.push(this.createLog(state, `❌ L'échange échoue, ${target.faction.name} n'a pas les ressources demandées en stock.`, LogSeverity.WARNING));
        return { ...state };
      });
      return;
    }

    const offerValue = offer.argent * 2 + offer.eau + offer.nourriture;
    const demandValue = demand.argent * 2 + demand.eau + demand.nourriture;

    const rel = this.getRelation(sourceId, targetId);
    let acceptanceThreshold = 0.8; // default accepts if offer is 80% value of demand
    if (rel.state === DiplomaticState.WAR) acceptanceThreshold = 1.5; // requires generous offer if at war
    if (rel.state === DiplomaticState.ALLIANCE) acceptanceThreshold = 0.5; // generous to allies

    const accepted = target.isHuman ? true : (offerValue >= demandValue * acceptanceThreshold);

    if (accepted) {
      updateGameState(state => {
        const s = state.players.find(p => p.id === sourceId)!;
        const t = state.players.find(p => p.id === targetId)!;

        s.resources.argent = s.resources.argent - offer.argent + demand.argent;
        s.resources.eau = s.resources.eau - offer.eau + demand.eau;
        s.resources.nourriture = s.resources.nourriture - offer.nourriture + demand.nourriture;

        t.resources.argent = t.resources.argent - demand.argent + offer.argent;
        t.resources.eau = t.resources.eau - demand.eau + offer.eau;
        t.resources.nourriture = t.resources.nourriture - demand.nourriture + offer.nourriture;

        state.journal.push(this.createLog(state, `✅ Échange fructueux entre ${s.faction.name} et ${t.faction.name}.`, LogSeverity.SUCCESS));
        return { ...state };
      });
      eventBus.emit('result:exchange', { sourceId, targetId, accepted: true });
    } else {
      updateGameState(state => {
        state.journal.push(this.createLog(state, `❌ ${target.faction.name} juge l'offre inéquitable et refuse l'échange.`, LogSeverity.INFO));
        return { ...state };
      });
      eventBus.emit('result:exchange', { sourceId, targetId, accepted: false });
    }
  }

  private handlePotentialBetrayal(attackerId: string, defenderId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const relation = this.getRelation(attackerId, defenderId);
    
    if (relation.state === DiplomaticState.ALLIANCE || relation.state === DiplomaticState.PEACE) {
      updateGameState(state => {
        const relToUpdate = state.diplomacy.find(r => 
          (r.factionA === attackerId && r.factionB === defenderId) || 
          (r.factionA === defenderId && r.factionB === attackerId)
        );

        if (relToUpdate) {
          const wasAlliance = relToUpdate.state === DiplomaticState.ALLIANCE;
          relToUpdate.state = DiplomaticState.WAR;
          relToUpdate.remainingTurns = -1;
          relToUpdate.betrayalMalus += wasAlliance ? 40 : 20;

          const attacker = state.players.find(p => p.id === attackerId);
          const defender = state.players.find(p => p.id === defenderId);

          if (attacker && defender) {
            attacker.stats.betrayalsCommitted++;
            const msg = wasAlliance 
              ? `🔥 TRAHISON ! ${attacker.faction.name} attaque son allié ${defender.faction.name} !`
              : `⚠️ ${attacker.faction.name} rompt le cessez-le-feu avec ${defender.faction.name} !`;
            
            state.journal.push(this.createLog(state, msg, LogSeverity.CRITICAL));
          }
        }
        return { ...state };
      });
    } else if (relation.state === DiplomaticState.NEUTRAL) {
      // Devient la guerre automatiquement
      updateGameState(state => {
        const relToUpdate = state.diplomacy.find(r => 
          (r.factionA === attackerId && r.factionB === defenderId) || 
          (r.factionA === defenderId && r.factionB === attackerId)
        );
        if (relToUpdate) {
          relToUpdate.state = DiplomaticState.WAR;
        }
        return { ...state };
      });
    }
  }

  private handleTreatyExpirations() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    updateGameState(state => {
      for (const rel of state.diplomacy) {
        if (rel.state === DiplomaticState.PEACE || rel.state === DiplomaticState.ALLIANCE) {
          rel.remainingTurns--;
          if (rel.remainingTurns <= 0) {
            const oldState = rel.state;
            rel.state = DiplomaticState.NEUTRAL;
            rel.remainingTurns = -1;
            
            const factionA = state.players.find(p => p.id === rel.factionA)?.faction.name;
            const factionB = state.players.find(p => p.id === rel.factionB)?.faction.name;

            state.journal.push(this.createLog(state, `🤝 Le traité de ${oldState === DiplomaticState.PEACE ? 'paix' : 'alliance'} entre ${factionA} et ${factionB} a expiré.`, LogSeverity.INFO));
          }
        }
      }
      return { ...state };
    });
  }

  private breakTreaty(sourceId: string, targetId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    const target = gameState.players.find(p => p.id === targetId);
    if (!source || !target) return;

    updateGameState(state => {
      const rel = state.diplomacy.find(r =>
        (r.factionA === sourceId && r.factionB === targetId) ||
        (r.factionA === targetId && r.factionB === sourceId));
      if (!rel || (rel.state !== DiplomaticState.PEACE && rel.state !== DiplomaticState.ALLIANCE)) {
        state.journal.push(this.createLog(state, `❌ Aucun traité actif à rompre avec ${target.faction.name}.`, LogSeverity.WARNING));
        return { ...state };
      }
      const wasAlliance = rel.state === DiplomaticState.ALLIANCE;
      rel.state = DiplomaticState.NEUTRAL;
      rel.remainingTurns = -1;
      rel.betrayalMalus = (rel.betrayalMalus || 0) + (wasAlliance ? 35 : 15);
      state.journal.push(this.createLog(
        state,
        `⚠️ ${source.faction.name} rompt ${wasAlliance ? 'son alliance' : 'le traité de paix'} avec ${target.faction.name}.`,
        LogSeverity.CRITICAL
      ));
      return { ...state };
    });
    eventBus.emit('result:diplomacy', { kind: 'break', sourceId, targetId });
  }

  private disruptTreaty(sourceId: string, factionA: string, factionB: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;
    const source = gameState.players.find(p => p.id === sourceId);
    if (!source) return;

    const COST = 60;
    if (source.resources.argent < COST) {
      updateGameState(state => {
        state.journal.push(this.createLog(state, `❌ ${source.faction.name} — fonds insuffisants pour fragiliser un traité (${COST} or).`, LogSeverity.WARNING));
        return { ...state };
      });
      return;
    }

    updateGameState(state => {
      const s = state.players.find(p => p.id === sourceId)!;
      s.resources.argent -= COST;
      const rel = state.diplomacy.find(r =>
        (r.factionA === factionA && r.factionB === factionB) ||
        (r.factionA === factionB && r.factionB === factionA));
      const a = state.players.find(p => p.id === factionA)?.faction.name;
      const b = state.players.find(p => p.id === factionB)?.faction.name;
      if (!rel || (rel.state !== DiplomaticState.PEACE && rel.state !== DiplomaticState.ALLIANCE)) {
        state.journal.push(this.createLog(state, `❌ Aucun traité actif entre ${a} et ${b} à fragiliser.`, LogSeverity.WARNING));
        return { ...state };
      }
      const roll = Math.random();
      if (roll < 0.6) {
        rel.remainingTurns = Math.max(1, rel.remainingTurns - 2);
        rel.betrayalMalus = (rel.betrayalMalus || 0) + 15;
        state.journal.push(this.createLog(
          state,
          `🩸 ${s.faction.name} fragilise le traité entre ${a} et ${b} (-2 tours).`,
          LogSeverity.SUCCESS
        ));
      } else {
        state.journal.push(this.createLog(
          state,
          `🕊️ La tentative de ${s.faction.name} pour fragiliser ${a}↔${b} échoue.`,
          LogSeverity.INFO
        ));
      }
      return { ...state };
    });
    eventBus.emit('result:diplomacy', { kind: 'disrupt', sourceId, factionA, factionB });
  }

  // tslint:disable-next-line:no-any
  private createLog(state: any, message: string, severity: LogSeverity): LogEntry {
    return {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.DIPLOMATIC,
      severity,
      message,
      timestamp: Date.now()
    };
  }
}

export const diplomacySystem = new DiplomacySystem();
