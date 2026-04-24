import { GameState, GameConfig, Player, LogEntry, ActionCardState } from '../models/types';
import { GameStatus, TurnPhase, LogCategory, LogSeverity } from '../models/enums';
import { generateTerritories } from '../data/territories';
import { FACTIONS } from '../data/factions';
import { ACTION_CARDS } from '../data/actionCards';

export function createInitialGameState(config: GameConfig): GameState {
  // Générer les territoires en fonction de la configuration
  const territories = generateTerritories(config.mapId as 'SMALL' | 'MEDIUM' | 'LARGE');

  // Players : honor explicit slots if provided, otherwise fall back to
  // legacy behaviour (slot 0 = selected human, rest = AI cycling factions).
  const players: Player[] = [];
  const factionKeys = Object.keys(FACTIONS);

  type SlotResolved = { factionId: string; isHuman: boolean; isEmpty: boolean; name?: string };
  let slots: SlotResolved[] = [];

  if (config.slots && config.slots.length > 0) {
    slots = config.slots
      .filter(s => s.kind !== 'empty')
      .map(s => ({ factionId: s.factionId, isHuman: s.kind === 'human', isEmpty: false, name: s.name }));
  } else {
    for (let i = 0; i < config.maxPlayers; i++) {
      let factionId: string;
      if (i === 0) {
        factionId = config.playerFactionId;
      } else {
        const remaining = factionKeys.filter(k => k !== config.playerFactionId);
        factionId = remaining[(i - 1) % remaining.length];
      }
      slots.push({ factionId, isHuman: i === 0, isEmpty: false });
    }
  }

  // SAFETY : if user muted too many slots, fall back to at least 2 active players
  // (one human + one AI) so the game doesn't silently degrade to a 1-faction state
  // that looks like "only 2 factions are playing" bugs reported in the field.
  if (slots.length < 2) {
    const missing = factionKeys.filter(k => !slots.some(s => s.factionId === k));
    while (slots.length < Math.max(2, Math.min(5, config.maxPlayers || 5)) && missing.length > 0) {
      const fid = missing.shift()!;
      slots.push({ factionId: fid, isHuman: slots.length === 0, isEmpty: false });
    }
  }

  slots.forEach((slot, i) => {
    const factionDef = FACTIONS[slot.factionId];
    if (!factionDef) return;
    const baseName = slot.name || (slot.isHuman ? `Joueur ${i + 1}` : `IA ${i + 1}`);
    players.push({
      id: `player_${i}`,
      name: `${baseName} (${factionDef.shortName})`,
      faction: factionDef,
      isHuman: slot.isHuman,
      isHost: i === 0,
      eliminated: false,
      eliminatedAtTurn: null,
      eliminationReason: null,
      resources: {
        argent: factionDef.startingResources.argent,
        eau: factionDef.startingResources.eau,
        nourriture: factionDef.startingResources.nourriture,
      },
      power: {
        isActive: false,
        cooldownRemaining: 0,
        copiedPowerId: null,
        sabotageTarget: null,
        sabotageRemaining: 0,
      },
      dominationCounter: 0,
      collapseCounter: 0,
      stats: {
        turnsPlayed: 0,
        maxTerritoriesControlled: 0,
        totalSoldiersRecruited: 0,
        battlesWon: 0,
        battlesLost: 0,
        totalGoldProduced: 0,
        totalFoodProduced: 0,
        totalWaterProduced: 0,
        alliancesFormed: 0,
        betrayalsCommitted: 0,
        territoriesConquered: 0,
        territoriesLost: 0,
      },
      turnState: {
        constructionsUsed: 0,
        assaultsUsed: 0,
        productionBonusUsed: false,
        movedSoldiers: [],
        cardsPlayed: [],
      },
      taxLevel: 'normal',
    });
  });

  // Assigner les territoires de départ : capitale + camp + ferme pour permettre une progression dès le tour 1
  players.forEach((p, idx) => {
    if (territories[idx]) {
      territories[idx].ownerId = p.id;
      territories[idx].isCapital = true;
      territories[idx].habitants = p.faction.startingResources.habitants;
      territories[idx].soldats = p.faction.startingResources.soldats;
      territories[idx].fermiers = p.faction.startingResources.fermiers;
      if (!territories[idx].buildings.includes('capitale')) territories[idx].buildings.push('capitale');
      if (!territories[idx].buildings.includes('camp')) territories[idx].buildings.push('camp');
      if (!territories[idx].buildings.includes('ferme')) territories[idx].buildings.push('ferme');
    }
  });

  // Initialiser les cartes d'action pour le premier tour
  const actionCardsState: ActionCardState[] = Object.keys(ACTION_CARDS).map(id => ({
    cardId: id,
    usesThisTurn: 0,
    isAvailable: true,
  }));

  const initialLog: LogEntry = {
    id: `log_${Date.now()}`,
    turn: 1,
    phase: TurnPhase.START,
    category: LogCategory.SYSTEM,
    severity: LogSeverity.INFO,
    message: 'Début de la partie',
    timestamp: Date.now(),
  };

  return {
    id: `game_${Date.now()}`,
    config,
    currentTurn: 1,
    currentPlayerIndex: 0,
    currentPhase: TurnPhase.START,
    players,
    territories,
    diplomacy: [],
    journal: [initialLog],
    actionCardsState,
    turnHistory: [],
    status: GameStatus.PLAYING,
    winner: null,
    winCondition: null,
    createdAt: Date.now(),
    lastSavedAt: Date.now(),
  };
}
