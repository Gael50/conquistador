export enum ResourceType {
  ARGENT = 'argent',
  EAU = 'eau',
  NOURRITURE = 'nourriture',
  HABITANTS = 'habitants',
  SOLDATS = 'soldats',
  FERMIERS = 'fermiers',
}

export enum MapMode {
  NORMAL = 'normal',
  ATTACK_SELECT_SOURCE = 'attack_select_source',
  ATTACK_SELECT_TARGET = 'attack_select_target',
  PRODUCTION_SELECT = 'production_select',
  MOVE_SELECT_SOURCE = 'move_select_source',
  MOVE_SELECT_TARGET = 'move_select_target',
}

export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  CRITICAL = 'critical',
  PRODUCTION = 'production',
  LOSS = 'loss',
}

export enum TurnPhase {
  START = 'start',
  PRODUCTION = 'production',
  CONSUMPTION = 'consumption',
  ACTION = 'action',
  RESOLUTION = 'resolution',
  END = 'end',
}

export enum DiplomaticState {
  NEUTRAL = 'neutral',
  WAR = 'war',
  PEACE = 'peace',
  ALLIANCE = 'alliance',
}

export enum TerrainType {
  PLAINE = 'plaine',
  MONTAGNE = 'montagne',
  FORET = 'foret',
  COTE = 'cote',
  DESERT = 'desert',
  MARAIS = 'marais',
}

export enum AIDifficulty {
  EASY = 'easy',
  NORMAL = 'normal',
  AGGRESSIVE = 'aggressive',
  NIGHTMARE = 'nightmare',
}

export enum ActionCardType {
  OFFENSIVE = 'offensive',
  ECONOMIC = 'economic',
  DIPLOMATIC = 'diplomatic',
  SYSTEM = 'system',
}

export enum GameMode {
  SOLO = 'solo',
  HOTSEAT = 'hotseat',
  HOSTED = 'hosted',
  LAN = 'lan',
  ONLINE = 'online',
}

export enum GameStatus {
  SETUP = 'setup',
  PLAYING = 'playing',
  PAUSED = 'paused',
  FINISHED = 'finished',
}

export enum CombatOutcome {
  VICTOIRE_ECRASANTE = 'victoire_ecrasante',
  VICTOIRE_DECISIVE = 'victoire_decisive',
  VICTOIRE_COUTEUSE = 'victoire_couteuse',
  DEFAITE_PARTIELLE = 'defaite_partielle',
  DEFAITE_TOTALE = 'defaite_totale',
}

export enum FactionStyle {
  OFFENSIVE = 'offensive',
  OPPORTUNIST = 'opportunist',
  ECONOMIC = 'economic',
  ADAPTIVE = 'adaptive',
  DISRUPTIVE = 'disruptive',
}

export enum StrategicValue {
  FAIBLE = 'faible',
  MOYENNE = 'moyenne',
  ELEVEE = 'elevee',
  TRES_ELEVEE = 'tres_elevee',
}

export enum LogCategory {
  MILITARY = 'military',
  ECONOMIC = 'economic',
  DIPLOMATIC = 'diplomatic',
  SYSTEM = 'system',
  FACTION = 'faction',
}

export enum LogSeverity {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical',
  SUCCESS = 'success',
}
