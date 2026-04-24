# Conquistador (Beta) — Schemas de donnees

## 1. GameState

Le modele central qui contient l'integralite de l'etat d'une partie.

```typescript
interface GameState {
  id: string;                          // Identifiant unique de la partie
  config: GameConfig;                  // Configuration de la partie
  currentTurn: number;                 // Numero du tour actuel
  currentPlayerIndex: number;          // Index du joueur actif
  currentPhase: TurnPhase;             // Phase actuelle du tour
  players: Player[];                   // Liste des joueurs (humains + IA)
  territories: Territory[];            // Etat de tous les territoires
  diplomacy: DiplomaticRelation[];     // Relations diplomatiques
  journal: LogEntry[];                 // Journal de guerre
  actionCardsState: ActionCardState[]; // Etat des cartes d'action du joueur actif
  turnHistory: TurnSummary[];          // Historique des tours
  status: GameStatus;                  // En cours, terminee, pause
  winner: string | null;               // ID du joueur vainqueur
  winCondition: string | null;         // Type de victoire
  createdAt: number;                   // Timestamp de creation
  lastSavedAt: number;                 // Timestamp de derniere sauvegarde
}

type GameStatus = 'setup' | 'playing' | 'paused' | 'finished';

interface GameConfig {
  mode: GameMode;
  difficulty: AIDifficulty;
  themeId: string;
  victory: VictoryConfig;
  maxPlayers: number;
  mapId: string;
}

type GameMode = 'solo' | 'hotseat' | 'hosted' | 'lan' | 'online';
type AIDifficulty = 'easy' | 'normal' | 'aggressive';
```

## 2. Player

```typescript
interface Player {
  id: string;                       // Identifiant unique
  name: string;                     // Nom affiche
  faction: FactionDefinition;       // Faction choisie
  isHuman: boolean;                 // Humain ou IA
  isHost: boolean;                  // Hote de la partie (reseau)
  eliminated: boolean;              // Elimine de la partie
  eliminatedAtTurn: number | null;  // Tour d'elimination
  eliminationReason: string | null; // Raison de l'elimination

  // Ressources globales
  resources: ResourcePool;

  // Etat du pouvoir de faction
  power: FactionPowerState;

  // Compteurs de victoire
  dominationCounter: number;        // Tours consecutifs >= 60%
  collapseCounter: number;          // Tours consecutifs sans soldats

  // Statistiques
  stats: PlayerStatistics;

  // Etat du tour en cours
  turnState: PlayerTurnState;
}

interface ResourcePool {
  argent: number;
  eau: number;
  nourriture: number;
}

interface FactionPowerState {
  isActive: boolean;
  cooldownRemaining: number;
  copiedPowerId: string | null;     // Pour les Cameleons
  sabotageTarget: string | null;    // Pour l'Ordre du Silence
  sabotageRemaining: number;        // Tours restants de sabotage
}

interface PlayerTurnState {
  constructionsUsed: number;
  assaultsUsed: number;
  productionBonusUsed: boolean;
  movedSoldiers: string[];          // IDs des groupes deja deplaces
  cardsPlayed: string[];            // IDs des cartes jouees
}

interface PlayerStatistics {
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
```

## 3. Faction

```typescript
interface FactionDefinition {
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

type FactionStyle = 'offensive' | 'opportunist' | 'economic' | 'adaptive' | 'disruptive';

interface FactionPower {
  id: string;
  name: string;
  type: 'passive' | 'active';
  description: string;
  cooldown: number;
  duration: number;
  effect: PowerEffect;
}

type PowerEffect =
  | { type: 'attack_bonus'; value: number }
  | { type: 'loot_multiplier'; value: number }
  | { type: 'revenue_bonus'; value: number }
  | { type: 'copy_power'; targetFactionId: string }
  | { type: 'sabotage'; reductionPercent: number; durationTurns: number };

interface PopulationPool {
  habitants: number;
  soldats: number;
  fermiers: number;
}
```

## 4. Territory

```typescript
interface Territory {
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

  // Etat dynamique
  ownerId: string | null;
  isCapital: boolean;
  buildings: string[];
  habitants: number;
  soldats: number;
  fermiers: number;

  // Effets temporaires
  sabotaged: boolean;
  sabotageRemaining: number;
  productionBonus: boolean;
}

type TerrainType = 'plaine' | 'montagne' | 'foret' | 'cote' | 'desert' | 'marais';
type StrategicValue = 'faible' | 'moyenne' | 'elevee' | 'tres_elevee';
```

## 5. Building

```typescript
interface BuildingDefinition {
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
```

## 6. ActionCard

```typescript
interface ActionCard {
  id: string;
  name: string;
  nameShort: string;
  type: ActionCardType;
  icon: string;
  description: string;
  maxUsesPerTurn: number;
}

type ActionCardType = 'offensive' | 'economic' | 'diplomatic' | 'system';

interface ActionCardState {
  cardId: string;
  usesThisTurn: number;
  isAvailable: boolean;
  unavailableReason?: string;
}
```

## 7. TurnPhase

```typescript
enum TurnPhase {
  START = 'start',
  PRODUCTION = 'production',
  CONSUMPTION = 'consumption',
  ACTION = 'action',
  RESOLUTION = 'resolution',
  END = 'end',
}
```

## 8. LogEntry

```typescript
interface LogEntry {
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

type LogCategory = 'military' | 'economic' | 'diplomatic' | 'system' | 'faction';
type LogSeverity = 'info' | 'warning' | 'critical' | 'success';
```

## 9. CombatResult

```typescript
interface CombatResult {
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

type CombatOutcome =
  | 'victoire_ecrasante'
  | 'victoire_decisive'
  | 'victoire_couteuse'
  | 'defaite_partielle'
  | 'defaite_totale';
```

## 10. DiplomaticRelation

```typescript
interface DiplomaticRelation {
  factionA: string;
  factionB: string;
  state: DiplomaticState;
  remainingTurns: number;
  betrayalMalus: number;
  establishedAtTurn: number;
}

type DiplomaticState = 'neutral' | 'war' | 'peace' | 'alliance';
```

## 11. NetworkMessage

```typescript
interface NetworkMessage {
  type: NetworkMessageType;
  senderId: string;
  timestamp: number;
  payload: unknown;
}

type NetworkMessageType =
  | 'lobby:create'
  | 'lobby:join'
  | 'lobby:leave'
  | 'lobby:start'
  | 'lobby:update'
  | 'game:action'
  | 'game:sync'
  | 'game:chat'
  | 'game:disconnect'
  | 'game:reconnect';

interface LobbyCreatePayload {
  hostName: string;
  factionId: string;
  themeId: string;
  maxPlayers: number;
  difficulty: AIDifficulty;
}

interface LobbyJoinPayload {
  code: string;
  playerName: string;
  factionId: string;
}

interface GameActionPayload {
  actionType: string;
  data: Record<string, unknown>;
  turnNumber: number;
  playerIndex: number;
}

interface GameSyncPayload {
  gameState: GameState;
  checksum: string;
}
```

## 12. LobbyState

```typescript
interface LobbyState {
  code: string;
  hostId: string;
  players: LobbyPlayer[];
  maxPlayers: number;
  themeId: string;
  difficulty: AIDifficulty;
  status: LobbyStatus;
  createdAt: number;
}

interface LobbyPlayer {
  id: string;
  name: string;
  factionId: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
}

type LobbyStatus = 'waiting' | 'starting' | 'in_game';
```

## 13. ThemeMeta et ThemeTokens

```typescript
interface ThemeMeta {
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
  supports: {
    customIcons: boolean;
    customPanels: boolean;
    customTextures: boolean;
    customAudio: boolean;
  };
}

interface ThemeTokens {
  colors: Record<string, string>;
  fonts: Record<string, string>;
  effects: Record<string, string | number | boolean | null>;
  map: Record<string, string | number>;
}
```

## 14. TurnSummary

```typescript
interface TurnSummary {
  turnNumber: number;
  playerActions: PlayerActionSummary[];
  combatResults: CombatResult[];
  diplomaticChanges: DiplomaticChange[];
  resourceChanges: ResourceChangeSummary[];
}

interface PlayerActionSummary {
  playerId: string;
  actions: string[];
  buildingsConstructed: string[];
  troopsRecruited: number;
  troopsMoved: { from: string; to: string; count: number }[];
}

interface DiplomaticChange {
  factionA: string;
  factionB: string;
  oldState: DiplomaticState;
  newState: DiplomaticState;
}

interface ResourceChangeSummary {
  playerId: string;
  produced: Partial<ResourcePool>;
  consumed: Partial<ResourcePool>;
  net: Partial<ResourcePool>;
}
```

## 15. Enumerations completes

```typescript
enum ResourceType {
  ARGENT = 'argent',
  EAU = 'eau',
  NOURRITURE = 'nourriture',
  HABITANTS = 'habitants',
  SOLDATS = 'soldats',
  FERMIERS = 'fermiers',
}

enum MapMode {
  NORMAL = 'normal',
  ATTACK_SELECT_SOURCE = 'attack_select_source',
  ATTACK_SELECT_TARGET = 'attack_select_target',
  PRODUCTION_SELECT = 'production_select',
  MOVE_SELECT_SOURCE = 'move_select_source',
  MOVE_SELECT_TARGET = 'move_select_target',
}

enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  CRITICAL = 'critical',
  PRODUCTION = 'production',
  LOSS = 'loss',
}
```