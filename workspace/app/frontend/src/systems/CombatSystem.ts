import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { CombatOutcome, LogCategory, LogSeverity } from '../models/enums';
import { CombatResult, LogEntry } from '../models/types';
import { getRule } from '../stores/rulesStore';
import { getSeasonModifiers } from './SeasonSystem';

class CombatSystem {
  constructor() {
    eventBus.on('action:assault', (payload: { source: string; target: string }) => {
      this.handleCombat(payload.source, payload.target);
    });
  }

  private handleCombat(sourceId: string, targetId: string) {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    let combatResult: CombatResult | null = null;
    let logMessage = '';

    updateGameState((state) => {
      const sourceTerritory = state.territories.find(t => t.id === sourceId);
      const targetTerritory = state.territories.find(t => t.id === targetId);

      if (!sourceTerritory || !targetTerritory || !sourceTerritory.ownerId) {
        return state;
      }

      const attacker = state.players.find(p => p.id === sourceTerritory.ownerId);
      const defender = targetTerritory.ownerId ? state.players.find(p => p.id === targetTerritory.ownerId) : null;

      if (!attacker) return state;

      // ENFORCE COMBAT LIMIT (configurable via rules, default : 1 per turn).
      const maxAssaults = getRule('combat.maxAssaultsPerTurn', 1);
      if (attacker.turnState.assaultsUsed >= maxAssaults) {
        return state;
      }
      
      attacker.turnState.assaultsUsed += 1;

      // 1. Calculer les forces
      const attackBase = sourceTerritory.soldats * 1.0;
      let attackModifier = 0;
      const activeFactionIds = [attacker.faction.id];
      if (attacker.power.copiedPowerId) activeFactionIds.push(attacker.power.copiedPowerId);
      if (activeFactionIds.includes('lames_acier')) attackModifier += 0.25;
      const forceAttaque = attackBase * (1 + attackModifier);

      let defenseBase = targetTerritory.soldats * 1.0;
      // Les territoires neutres ont une garnison de base
      if (!defender && defenseBase === 0) {
        defenseBase = state.config.difficulty === 'easy' ? 2 : state.config.difficulty === 'normal' ? 4 : 6;
      }

      let defenseModifier = targetTerritory.defenseBonus;
      if (targetTerritory.buildings.includes('fortification')) defenseModifier += 0.20;
      if (targetTerritory.buildings.includes('capitale')) defenseModifier += 0.10;
      const forceDefense = defenseBase * (1 + defenseModifier);

      // 2. Calculer le ratio avec aléa (amplitude configurable) + saison
      const ratio = forceDefense > 0 ? forceAttaque / forceDefense : 999;
      const amp = getRule('combat.randomnessAmplitude', 0.15);
      const alea = (Math.random() * (amp * 2)) - amp;
      const seasonMod = getSeasonModifiers().combatModifier;
      const ratioFinal = Math.max(0, ratio + alea + seasonMod);

      // 3. Déterminer l'issue
      let issue: CombatOutcome;
      let pertesAttaquantPct: number;
      let pertesDefenseurPct: number;

      if (ratioFinal >= 2.0) {
        issue = CombatOutcome.VICTOIRE_ECRASANTE;
        pertesAttaquantPct = 0.10;
        pertesDefenseurPct = 0.80;
      } else if (ratioFinal >= 1.5) {
        issue = CombatOutcome.VICTOIRE_DECISIVE;
        pertesAttaquantPct = 0.20;
        pertesDefenseurPct = 0.70;
      } else if (ratioFinal >= 1.0) {
        issue = CombatOutcome.VICTOIRE_COUTEUSE;
        pertesAttaquantPct = 0.40;
        pertesDefenseurPct = 0.60;
      } else if (ratioFinal >= 0.7) {
        issue = CombatOutcome.DEFAITE_PARTIELLE;
        pertesAttaquantPct = 0.50;
        pertesDefenseurPct = 0.30;
      } else {
        issue = CombatOutcome.DEFAITE_TOTALE;
        pertesAttaquantPct = 0.60;
        pertesDefenseurPct = 0.15;
      }

      // 4. Calculer les pertes
      const pertesAttaquant = Math.max(1, Math.ceil(sourceTerritory.soldats * pertesAttaquantPct));
      const pertesDefenseur = Math.max(1, Math.ceil(defenseBase * pertesDefenseurPct));

      const soldatsAttaquantRestants = Math.max(0, sourceTerritory.soldats - pertesAttaquant);
      const soldatsDefenseurRestants = Math.max(0, defenseBase - pertesDefenseur);

      sourceTerritory.soldats = soldatsAttaquantRestants;
      if (defender || targetTerritory.ownerId) {
        targetTerritory.soldats = soldatsDefenseurRestants;
      }

      // 5. Déterminer la conquête
      const conquete = (issue === CombatOutcome.VICTOIRE_ECRASANTE || issue === CombatOutcome.VICTOIRE_DECISIVE || issue === CombatOutcome.VICTOIRE_COUTEUSE) && soldatsDefenseurRestants <= 0;

      // 6. Calculer le pillage
      let pillage = 0;
      if (conquete) {
        pillage = Math.floor(targetTerritory.habitants * 2.0);
        if (activeFactionIds.includes('pillards_crepuscule')) pillage *= 2;
        attacker.resources.argent += pillage;

        // Mise à jour du territoire
        if (defender) {
          defender.stats.territoriesLost++;
        }
        targetTerritory.ownerId = attacker.id;
        targetTerritory.soldats = soldatsAttaquantRestants;
        // Rule-driven : move all soldiers vs keep garrison behind
        if (getRule('combat.conquestMovesAllSoldiers', true)) {
          sourceTerritory.soldats = 0;
        }
        
        // Libérer les fermiers
        targetTerritory.habitants += targetTerritory.fermiers;
        targetTerritory.fermiers = 0;

        attacker.stats.territoriesConquered++;
      }

      combatResult = {
        attackerId: attacker.id,
        defenderId: defender ? defender.id : null,
        sourceTerritoryId: sourceId,
        targetTerritoryId: targetId,
        forceAttaque,
        forceDefense,
        ratio,
        ratioFinal,
        issue,
        pertesAttaquant,
        pertesDefenseur,
        soldatsAttaquantRestants,
        soldatsDefenseurRestants,
        conquete,
        pillage
      };

      // Stats
      if (conquete) {
        attacker.stats.battlesWon++;
        if (defender) defender.stats.battlesLost++;
        logMessage = `⚔️ ${attacker.faction.name} remporte la victoire à ${targetTerritory.name} ! -${pertesAttaquant}/-${pertesDefenseur}. Territoire conquis !`;
      } else {
        attacker.stats.battlesLost++;
        if (defender) defender.stats.battlesWon++;
        logMessage = `⚔️ L'assaut de ${attacker.faction.name} sur ${targetTerritory.name} a échoué. -${pertesAttaquant}/-${pertesDefenseur}.`;
      }

      // Ajout au journal
      const logEntry: LogEntry = {
        id: `log_${Date.now()}_${Math.random()}`,
        turn: state.currentTurn,
        phase: state.currentPhase,
        category: LogCategory.MILITARY,
        severity: conquete ? LogSeverity.SUCCESS : LogSeverity.WARNING,
        message: logMessage,
        timestamp: Date.now()
      };
      state.journal.push(logEntry);

      return { ...state };
    });

    if (combatResult) {
      eventBus.emit('result:combat', combatResult);
    }
  }
}

export const combatSystem = new CombatSystem();
