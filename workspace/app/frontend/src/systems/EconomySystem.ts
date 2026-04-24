import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase, LogCategory, LogSeverity } from '../models/enums';
import { LogEntry, Player, Territory } from '../models/types';
import { getSeasonModifiers } from './SeasonSystem';
import { computeSuppliedTerritories } from './SupplySystem';
import { getRule } from '../stores/rulesStore';
import { getWeatherModifiersFor } from './WeatherSystem';
import { getDoctrineEffects } from './DoctrineSystem';

/**
 * Taxation multipliers applied at production time. Low tax sacrifices gold
 * for a small population-growth bonus (happier population), high tax boosts
 * gold but slows growth. Normal is the baseline (no effect).
 */
const TAX_ARGENT_MULT: Record<'low' | 'normal' | 'high', number> = {
  low: 0.70,
  normal: 1.00,
  high: 1.30,
};
const TAX_GROWTH_BONUS: Record<'low' | 'normal' | 'high', number> = {
  low: 0.02,
  normal: 0.00,
  high: -0.03,
};

class EconomySystem {
  constructor() {
    eventBus.on('turn:phase_change', (payload: { phase: TurnPhase }) => {
      if (payload.phase === TurnPhase.PRODUCTION) {
        this.calculateProduction();
      } else if (payload.phase === TurnPhase.CONSUMPTION) {
        this.calculateConsumption();
      }
    });
  }

  private calculateProduction() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const season = getSeasonModifiers();

    const supplyEnabled = getRule<boolean>('economy.supplyLinesEnabled', true);
    const supplyMalus = getRule<number>('economy.supplyMalusRatio', 0.5);

    updateGameState((state) => {
      for (const player of state.players) {
        if (player.eliminated) continue;

        let argentTotal = 0;
        let nourritureTotal = 0;
        let eauTotal = 0;
        let croissanceTotal = 0;
        let cutOffCount = 0;

        const playerTerritories = state.territories.filter(t => t.ownerId === player.id);
        const suppliedIds = supplyEnabled
          ? computeSuppliedTerritories(state.territories, player.id)
          : null;

        const activeFactionIds = [player.faction.id];
        if (player.power.copiedPowerId) activeFactionIds.push(player.power.copiedPowerId);

        const taxLevel = player.taxLevel ?? 'normal';
        const taxArgentMult = TAX_ARGENT_MULT[taxLevel];
        const doctrine = getDoctrineEffects(player.id);

        for (const t of playerTerritories) {
          const cutOff = suppliedIds ? !suppliedIds.has(t.id) : false;
          const supplyFactor = cutOff ? Math.max(0, 1 - supplyMalus) : 1;
          if (cutOff) cutOffCount += 1;

          // Argent — tax policy scales gold output on top of building/faction bonuses,
          // doctrine adds an additional bias (economic +10 %, military −5 %, etc.)
          let argentBase = t.habitants * 1;
          let argentMultiplier = 1;
          if (t.buildings.includes('marche')) argentMultiplier += 0.25;
          if (activeFactionIds.includes('guilde_doree')) argentMultiplier += 0.50;
          argentTotal += Math.floor(argentBase * argentMultiplier * taxArgentMult * supplyFactor * doctrine.argentMult);

          // Regional weather overlay — only applies to the territory whose
          // region matches the active weather event ; defaults to 1/1 for
          // every other territory (and when weather is disabled).
          const weather = getWeatherModifiersFor(t.region);

          // Nourriture (saison : ±foodBonus)
          if (t.buildings.includes('ferme') && t.fermiers > 0) {
            let nourritureBase = t.fermiers * 2;
            let nourritureMultiplier = 1 + season.foodBonus;
            if (t.productionBonus) nourritureMultiplier += 0.50;
            if (t.sabotaged) nourritureMultiplier -= 0.30;
            nourritureTotal += Math.max(0, Math.floor(nourritureBase * nourritureMultiplier * supplyFactor * weather.foodMult));
          }

          // Eau (saison : ±waterBonus)
          let eauBase = t.waterSources * 3;
          let eauBonus = t.buildings.includes('puits') ? 3 : 0;
          eauTotal += Math.max(0, Math.floor((eauBase + eauBonus) * (1 + season.waterBonus) * supplyFactor * weather.waterMult));
        }

        if (cutOffCount > 0) {
          state.journal.push(this.createLog(
            state,
            `⛓️ Ravitaillement coupé — ${player.faction.name} : ${cutOffCount} territoire(s) isolé(s), production réduite de ${Math.round(supplyMalus * 100)}%.`,
            LogSeverity.WARNING,
          ));
        }

        // Ajout aux ressources globales
        player.resources.argent += argentTotal;
        player.resources.nourriture += nourritureTotal;
        player.resources.eau += eauTotal;

        // Stats
        player.stats.totalGoldProduced += argentTotal;
        player.stats.totalFoodProduced += nourritureTotal;
        player.stats.totalWaterProduced += eauTotal;

        // Croissance naturelle (affectée par saison : ±growthBonus, taxation : ±taxGrowthBonus,
        // doctrine : +growthBonus pour la doctrine érudite)
        if (player.resources.nourriture > 0 && player.resources.eau > 0) {
          const totalHabitants = playerTerritories.reduce((sum, t) => sum + t.habitants, 0);
          const growthRate = Math.max(0, 0.05 + season.growthBonus + TAX_GROWTH_BONUS[taxLevel] + doctrine.growthBonus);
          croissanceTotal = Math.floor(totalHabitants * growthRate);
          
          // Répartition simple (ajouter un habitant par territoire jusqu'à épuisement, dans la limite max)
          let remainingCroissance = croissanceTotal;
          while (remainingCroissance > 0) {
            let added = false;
            for (const t of playerTerritories) {
              if (remainingCroissance <= 0) break;
              const maxHab = t.maxHabitants + (t.buildings.includes('capitale') ? 2 : 0);
              if (t.habitants < maxHab) {
                t.habitants += 1;
                remainingCroissance -= 1;
                added = true;
              }
            }
            if (!added) break; // Tous les territoires sont pleins
          }
        }
      }

      return { ...state };
    });

    eventBus.emit('result:production', { changes: [] });
    // Note: phase advancement is orchestrated centrally by AISystem's auto-advance handler.
  }

  private calculateConsumption() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    updateGameState((state) => {
      for (const player of state.players) {
        if (player.eliminated) continue;

        const playerTerritories = state.territories.filter(t => t.ownerId === player.id);

        let eauNecessaire = 0;
        let nourritureNecessaire = 0;
        let totalHabitants = 0;
        let totalSoldats = 0;

        for (const t of playerTerritories) {
          eauNecessaire += t.habitants * 0.5;
          eauNecessaire += t.soldats * 1.0;
          eauNecessaire += t.fermiers * 0.5;

          nourritureNecessaire += t.habitants * 0.5;
          nourritureNecessaire += t.soldats * 1.5;

          totalHabitants += t.habitants;
          totalSoldats += t.soldats;
        }

        // Arrondir pour éviter les décimales complexes
        eauNecessaire = Math.ceil(eauNecessaire);
        nourritureNecessaire = Math.ceil(nourritureNecessaire);

        player.resources.eau -= eauNecessaire;
        player.resources.nourriture -= nourritureNecessaire;

        // Gestion des pénuries
        if (player.resources.eau < 0) {
          const pertesHabitants = Math.ceil(totalHabitants * 0.10);
          this.applyPopulationLoss(playerTerritories, pertesHabitants, 'habitants');
          player.resources.eau = 0;

          state.journal.push(this.createLog(state, `⚠️ PÉNURIE D'EAU — ${player.faction.name} perd ${pertesHabitants} habitants`, LogSeverity.CRITICAL));
        } else if (player.resources.eau < eauNecessaire) {
          state.journal.push(this.createLog(state, `Réserves d'eau critiques pour ${player.faction.name}`, LogSeverity.WARNING));
        }

        if (player.resources.nourriture < 0) {
          const pertesHabitants = Math.ceil(totalHabitants * 0.05);
          const pertesSoldats = Math.ceil(totalSoldats * 0.05);
          
          this.applyPopulationLoss(playerTerritories, pertesHabitants, 'habitants');
          this.applyPopulationLoss(playerTerritories, pertesSoldats, 'soldats');
          player.resources.nourriture = 0;

          state.journal.push(this.createLog(state, `⚠️ FAMINE — ${player.faction.name} perd ${pertesSoldats} soldats et ${pertesHabitants} habitants`, LogSeverity.CRITICAL));
        } else if (player.resources.nourriture < nourritureNecessaire) {
          state.journal.push(this.createLog(state, `Stocks de nourriture bas pour ${player.faction.name}`, LogSeverity.WARNING));
        }
      }

      return { ...state };
    });

    eventBus.emit('result:consumption', { changes: [] });
    // Note: phase advancement is orchestrated centrally by AISystem's auto-advance handler.
  }

  private applyPopulationLoss(territories: Territory[], count: number, type: 'habitants' | 'soldats') {
    let remaining = count;
    while (remaining > 0) {
      let removed = false;
      for (const t of territories) {
        if (remaining <= 0) break;
        if (t[type] > 0) {
          t[type] -= 1;
          remaining -= 1;
          removed = true;
        }
      }
      if (!removed) break; // Plus personne à tuer
    }
  }

  public getForecast(playerId: string, state: any) {
    const player = state.players.find((p: any) => p.id === playerId);
    if (!player) return { argent: 0, nourriture: 0, eau: 0 };
    
    const playerTerritories = state.territories.filter((t: any) => t.ownerId === player.id);
    
    let argentTotal = 0;
    let nourritureTotal = 0;
    let eauTotal = 0;
    
    const activeFactionIds = [player.faction.id];
    if (player.power?.copiedPowerId) activeFactionIds.push(player.power.copiedPowerId);

    const taxArgentMult = TAX_ARGENT_MULT[(player.taxLevel ?? 'normal') as 'low' | 'normal' | 'high'];

    for (const t of playerTerritories) {
      let argentBase = t.habitants * 1;
      let argentMultiplier = 1;
      if (t.buildings.includes('marche')) argentMultiplier += 0.25;
      if (activeFactionIds.includes('guilde_doree')) argentMultiplier += 0.50;
      argentTotal += Math.floor(argentBase * argentMultiplier * taxArgentMult);

      if (t.buildings.includes('ferme') && t.fermiers > 0) {
        let nourritureBase = t.fermiers * 2;
        let nourritureMultiplier = 1;
        if (t.productionBonus) nourritureMultiplier += 0.50;
        if (t.sabotaged) nourritureMultiplier -= 0.30;
        nourritureTotal += Math.floor(nourritureBase * nourritureMultiplier);
      }

      let eauBase = t.waterSources * 3;
      let eauBonus = t.buildings.includes('puits') ? 3 : 0;
      eauTotal += eauBase + eauBonus;
    }

    let eauNecessaire = 0;
    let nourritureNecessaire = 0;

    for (const t of playerTerritories) {
      eauNecessaire += t.habitants * 0.5 + t.soldats * 1.0 + t.fermiers * 0.5;
      nourritureNecessaire += t.habitants * 0.5 + t.soldats * 1.5;
    }

    eauNecessaire = Math.ceil(eauNecessaire);
    nourritureNecessaire = Math.ceil(nourritureNecessaire);

    return {
      argent: argentTotal, 
      nourriture: nourritureTotal - nourritureNecessaire,
      eau: eauTotal - eauNecessaire
    };
  }

  // tslint:disable-next-line:no-any
  private createLog(state: any, message: string, severity: LogSeverity): LogEntry {
    return {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.ECONOMIC,
      severity,
      message,
      timestamp: Date.now()
    };
  }
}

export const economySystem = new EconomySystem();
