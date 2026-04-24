import {
  GameMode, AIDifficulty, TurnPhase, GameStatus,
  ResourceType, TerrainType, StrategicValue,
  ActionCardType, LogCategory, LogSeverity,
  CombatOutcome, DiplomaticState, FactionStyle
} from './enums';

export interface GameState {
  id: string;
  config: GameConfig;
  currentTurn: number;
  currentPlayerIndex: number;
  currentPhase: TurnPhase;
  players: Player[];
  territories: Territory[];
  diplomacy: DiplomaticRelation[];
  journal: LogEntry[];
  actionCardsState: ActionCardState[];
  turnHistory: TurnSummary[];
  status: GameStatus;
  winner: string | null;
  winCondition: string | null;
  createdAt: number;
  lastSavedAt: number;
}

export interface GameConfig {
  mode: GameMode;
  difficulty: AIDifficulty;
  themeId: string;
  victory: VictoryConfig;
  maxPlayers: number;
  mapId: string;
  playerFactionId: string;
  /** Optional per-faction slot configuration. If absent, players are
   *  generated with the legacy behaviour: slot 0 = human, others = AI. */
  slots?: FactionSlot[];
}

export type SlotKind = 'human' | 'ai' | 'empty';

export interface FactionSlot {
  factionId: string;
  kind: SlotKind;
  /** Display name for the slot (optional, used for hotseat labels). */
  name?: string;
}

export interface VictoryConfig {
  type: string;
  value?: number;
}

export type TaxLevel = 'low' | 'normal' | 'high';

/**
 * Strategic doctrines — chosen once per faction, provides a passive bias
 * for the rest of the match. The actual numbers are owned by
 * `DoctrineSystem`. Optional in the type so existing saves still load.
 */
export type DoctrineId = 'economic' | 'military' | 'diplomatic' | 'scholarly' | 'cultural';

export interface Player {
  id: string;
  name: string;
  faction: FactionDefinition;
  isHuman: boolean;
  isHost: boolean;
  eliminated: boolean;
  eliminatedAtTurn: number | null;
  eliminationReason: string | null;
  resources: ResourcePool;
  power: FactionPowerState;
  dominationCounter: number;
  collapseCounter: number;
  stats: PlayerStatistics;
  turnState: PlayerTurnState;
  /** Current tax policy. Affects argent yield and population growth rate. */
  taxLevel: TaxLevel;
  /** Selected long-term strategic doctrine. Null = unspecialised. */
  doctrineId?: DoctrineId | null;
}

export interface ResourcePool {
  argent: number;
  eau: number;
  nourriture: number;
}

export interface FactionPowerState {
  isActive: boolean;
  cooldownRemaining: number;
  copiedPowerId: string | null;
  sabotageTarget: string | null;
  sabotageRemaining: number;
}

export interface PlayerTurnState {
  constructionsUsed: number;
  assaultsUsed: number;
  productionBonusUsed: boolean;
  movedSoldiers: string[];
  cardsPlayed: string[];
}

export interface PlayerStatistics {
  turnsPlayed: number;
  maxTerritoriesControlled: number;
  totalSoldiersRecruited: number;
  battlesWon: number;
  battlesLost: number;
  totalGoldProduced: number;
  totalFoodProduced: number;
  totalWaterProduced: number;
  alliancesFormed: number;
  betrayalsCommitted: number;
  territoriesConquered: number;
  territoriesLost: number;
}

export interface FactionDefinition {
  id: string;
  name: string;
  shortName: string;
  colorPrimary: string;
  colorSecondary: string;
  symbol: string;
  motto: string;
  style: FactionStyle;
  power: FactionPower;
  startingResources: ResourcePool & PopulationPool;
  startingTerritoryRegion: string;
  description: string;
}

export interface FactionPower {
  id: string;
  name: string;
  type: 'passive' | 'active';
  description: string;
  cooldown: number;
  duration: number;
  effect: PowerEffect;
}

export type PowerEffect =
  | { type: 'attack_bonus'; value: number }
  | { type: 'loot_multiplier'; value: number }
  | { type: 'revenue_bonus'; value: number }
  | { type: 'copy_power'; targetFactionId?: string }
  | { type: 'sabotage'; reductionPercent: number; durationTurns: number };

export interface PopulationPool {
  habitants: number;
  soldats: number;
  fermiers: number;
}

export interface Territory {
  id: string;
  name: string;
  region: string;
  type: TerrainType;
  waterSources: number;
  maxHabitants: number;
  defenseBonus: number;
  strategicValue: StrategicValue;
  neighbors: string[];
  description: string;
  position: { x: number; y: number };
  /** Legacy raw polygon "x1,y1 x2,y2 ..." used by the current SVG renderer. */
  svgPolygon?: string;
  /** Full SVG path (e.g. "M327,100 L588,103 ... Z") — preferred when present. */
  svgPath?: string;
  /** Label font size (px) when the editor has customised it. */
  fontSize?: number;
  /** If false, the territory is hidden from the runtime but kept in the config. */
  visible?: boolean;
  /** Free-form terrain tag coming from the legacy Nathan config
   *  (chateau / minier / portuaire / forgeron / agricole / militaire / ...). */
  terrainTag?: string;

  ownerId: string | null;
  isCapital: boolean;
  buildings: string[];
  habitants: number;
  soldats: number;
  fermiers: number;

  sabotaged: boolean;
  sabotageRemaining: number;
  productionBonus: boolean;

  /**
   * Loyalty 0..100. New territories start at 70. Drops with high taxation
   * and supply cuts ; recovers slowly under low/normal tax. Below
   * `LOYALTY_REBELLION_THRESHOLD` (25) the territory triggers a rebellion.
   * Optional in the type so old persisted blobs do not need migration —
   * the LoyaltySystem normalises any missing value to 70 on first read.
   */
  loyalty?: number;
}

export interface BuildingDefinition {
  id: string;
  name: string;
  icon: string;
  cost: number;
  constructible: boolean;
  effect: string;
  capacity?: number;
  capacityType?: 'fermiers' | 'soldats' | 'habitants';
  defenseBonus?: number;
  revenueBonus?: number;
  waterBonus?: number;
  limitPerTerritory: number;
}

export interface ActionCard {
  id: string;
  name: string;
  nameShort: string;
  type: ActionCardType;
  icon: string;
  description: string;
  maxUsesPerTurn: number;
}

export interface ActionCardState {
  cardId: string;
  usesThisTurn: number;
  isAvailable: boolean;
  unavailableReason?: string;
}

export interface LogEntry {
  id: string;
  turn: number;
  phase: TurnPhase;
  category: LogCategory;
  severity: LogSeverity;
  message: string;
  details?: string;
  involvedPlayers?: string[];
  involvedTerritories?: string[];
  timestamp: number;
}

export interface CombatResult {
  attackerId: string;
  defenderId: string | null;
  sourceTerritoryId: string;
  targetTerritoryId: string;
  forceAttaque: number;
  forceDefense: number;
  ratio: number;
  ratioFinal: number;
  issue: CombatOutcome;
  pertesAttaquant: number;
  pertesDefenseur: number;
  soldatsAttaquantRestants: number;
  soldatsDefenseurRestants: number;
  conquete: boolean;
  pillage: number;
}

export interface DiplomaticRelation {
  factionA: string;
  factionB: string;
  state: DiplomaticState;
  remainingTurns: number;
  betrayalMalus: number;
  establishedAtTurn: number;
}

export interface TurnSummary {
  turnNumber: number;
  playerActions: PlayerActionSummary[];
  combatResults: CombatResult[];
  diplomaticChanges: DiplomaticChange[];
  resourceChanges: ResourceChangeSummary[];
}

export interface PlayerActionSummary {
  playerId: string;
  actions: string[];
  buildingsConstructed: string[];
  troopsRecruited: number;
  troopsMoved: { from: string; to: string; count: number }[];
}

export interface DiplomaticChange {
  factionA: string;
  factionB: string;
  oldState: DiplomaticState;
  newState: DiplomaticState;
}

export interface ResourceChangeSummary {
  playerId: string;
  produced: Partial<ResourcePool>;
  consumed: Partial<ResourcePool>;
  net: Partial<ResourcePool>;
}

export interface ThemeMeta {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  assets: {
    hudImage: string;
    actionCardsImage: string;
    backgroundTexture: string | null;
    mapOverlay: string | null;
  };
  audio: {
    ambient: string | null;
    click: string | null;
    combat: string | null;
    victory: string | null;
  };
  layout: {
    sourceResolution: { width: number; height: number };
    zones: Record<string, { x: number; y: number; width: number; height: number; zIndex?: number; invisible?: boolean }>;
  };
  supports: {
    customIcons: boolean;
    customPanels: boolean;
    customTextures: boolean;
    customAudio: boolean;
  };
}

export interface ThemeTokens {
  colors: Record<string, string>;
  fonts: Record<string, string>;
  effects: Record<string, string | number | boolean | null>;
  map: Record<string, string | number>;
}
