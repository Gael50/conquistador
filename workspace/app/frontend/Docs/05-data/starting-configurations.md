# Conquistador (Beta) — Configurations de demarrage

## 1. Ressources de depart par faction

```typescript
interface StartingResources {
  argent: number;
  eau: number;
  nourriture: number;
  habitants: number;
  soldats: number;
  fermiers: number;
}

const STARTING_RESOURCES: Record&lt;string, StartingResources&gt; = {
  lames_acier: {
    argent: 80,
    eau: 20,
    nourriture: 25,
    habitants: 12,
    soldats: 8,
    fermiers: 2,
  },
  pillards_crepuscule: {
    argent: 100,
    eau: 15,
    nourriture: 20,
    habitants: 10,
    soldats: 6,
    fermiers: 2,
  },
  guilde_doree: {
    argent: 150,
    eau: 20,
    nourriture: 25,
    habitants: 15,
    soldats: 4,
    fermiers: 3,
  },
  cameleons: {
    argent: 100,
    eau: 20,
    nourriture: 25,
    habitants: 12,
    soldats: 5,
    fermiers: 3,
  },
  ordre_silence: {
    argent: 90,
    eau: 20,
    nourriture: 20,
    habitants: 10,
    soldats: 5,
    fermiers: 2,
  },
};
```

## 2. Territoires de depart

Chaque faction commence avec **2 territoires** : 1 capitale + 1 territoire adjacent.

```typescript
interface StartingTerritory {
  capitalId: string;
  secondaryId: string;
  capitalBuildings: string[];
  secondaryBuildings: string[];
}

const STARTING_TERRITORIES: Record&lt;string, StartingTerritory&gt; = {
  lames_acier: {
    capitalId: 't01',
    secondaryId: 't02',
    capitalBuildings: ['camp_militaire'],
    secondaryBuildings: ['ferme'],
  },
  pillards_crepuscule: {
    capitalId: 't05',
    secondaryId: 't06',
    capitalBuildings: ['camp_militaire'],
    secondaryBuildings: [],
  },
  guilde_doree: {
    capitalId: 't09',
    secondaryId: 't10',
    capitalBuildings: ['marche'],
    secondaryBuildings: ['puits'],
  },
  cameleons: {
    capitalId: 't13',
    secondaryId: 't14',
    capitalBuildings: ['tour_guet'],
    secondaryBuildings: ['ferme'],
  },
  ordre_silence: {
    capitalId: 't17',
    secondaryId: 't18',
    capitalBuildings: ['muraille'],
    secondaryBuildings: [],
  },
};
```

## 3. Distribution des territoires sur la carte

### 3.1 Carte standard (20 territoires, 5 factions)

```
Regions :
  Nord (t01-t04)     : Lames d'Acier (2) + 2 neutres
  Ouest (t05-t08)    : Pillards du Crepuscule (2) + 2 neutres
  Centre (t09-t12)   : Guilde Doree (2) + 2 neutres
  Est (t13-t16)      : Cameleons (2) + 2 neutres
  Sud (t17-t20)      : Ordre du Silence (2) + 2 neutres
```

### 3.2 Etat initial des territoires

```typescript
const INITIAL_TERRITORY_STATE = {
  // === NORD (Lames d'Acier) ===
  t01: { ownerId: 'lames_acier', isCapital: true, habitants: 8, soldats: 5, fermiers: 1, buildings: ['camp_militaire'] },
  t02: { ownerId: 'lames_acier', isCapital: false, habitants: 4, soldats: 3, fermiers: 1, buildings: ['ferme'] },
  t03: { ownerId: null, isCapital: false, habitants: 3, soldats: 0, fermiers: 0, buildings: [] },
  t04: { ownerId: null, isCapital: false, habitants: 2, soldats: 0, fermiers: 0, buildings: [] },

  // === OUEST (Pillards du Crepuscule) ===
  t05: { ownerId: 'pillards_crepuscule', isCapital: true, habitants: 6, soldats: 4, fermiers: 1, buildings: ['camp_militaire'] },
  t06: { ownerId: 'pillards_crepuscule', isCapital: false, habitants: 4, soldats: 2, fermiers: 1, buildings: [] },
  t07: { ownerId: null, isCapital: false, habitants: 2, soldats: 0, fermiers: 0, buildings: [] },
  t08: { ownerId: null, isCapital: false, habitants: 3, soldats: 0, fermiers: 0, buildings: [] },

  // === CENTRE (Guilde Doree) ===
  t09: { ownerId: 'guilde_doree', isCapital: true, habitants: 10, soldats: 2, fermiers: 2, buildings: ['marche'] },
  t10: { ownerId: 'guilde_doree', isCapital: false, habitants: 5, soldats: 2, fermiers: 1, buildings: ['puits'] },
  t11: { ownerId: null, isCapital: false, habitants: 4, soldats: 0, fermiers: 0, buildings: [] },
  t12: { ownerId: null, isCapital: false, habitants: 3, soldats: 0, fermiers: 0, buildings: [] },

  // === EST (Cameleons) ===
  t13: { ownerId: 'cameleons', isCapital: true, habitants: 7, soldats: 3, fermiers: 2, buildings: ['tour_guet'] },
  t14: { ownerId: 'cameleons', isCapital: false, habitants: 5, soldats: 2, fermiers: 1, buildings: ['ferme'] },
  t15: { ownerId: null, isCapital: false, habitants: 3, soldats: 0, fermiers: 0, buildings: [] },
  t16: { ownerId: null, isCapital: false, habitants: 2, soldats: 0, fermiers: 0, buildings: [] },

  // === SUD (Ordre du Silence) ===
  t17: { ownerId: 'ordre_silence', isCapital: true, habitants: 6, soldats: 3, fermiers: 1, buildings: ['muraille'] },
  t18: { ownerId: 'ordre_silence', isCapital: false, habitants: 4, soldats: 2, fermiers: 1, buildings: [] },
  t19: { ownerId: null, isCapital: false, habitants: 3, soldats: 0, fermiers: 0, buildings: [] },
  t20: { ownerId: null, isCapital: false, habitants: 2, soldats: 0, fermiers: 0, buildings: [] },
};
```

## 4. Parametres initiaux de partie

### 4.1 Configuration par defaut

```typescript
const DEFAULT_GAME_CONFIG = {
  mode: 'solo' as GameMode,
  difficulty: 'normal' as AIDifficulty,
  themeId: 'medieval',
  maxPlayers: 5,
  mapId: 'standard_20',
  victory: {
    dominationPercent: 0.6,
    dominationTurns: 3,
    collapseNoSoldiersTurns: 3,
    collapseNoTerritoryInstant: true,
  },
};
```

### 4.2 Etat initial du GameState

```typescript
function createInitialGameState(config: GameConfig, players: PlayerSetup[]): GameState {
  return {
    id: generateUUID(),
    config,
    currentTurn: 1,
    currentPlayerIndex: 0,
    currentPhase: TurnPhase.START,
    players: players.map((setup, index) => createPlayer(setup, index)),
    territories: createTerritories(players),
    diplomacy: createInitialDiplomacy(players),
    journal: [{
      id: generateUUID(),
      turn: 0,
      phase: TurnPhase.START,
      category: 'system',
      severity: 'info',
      message: 'La partie commence !',
      timestamp: Date.now(),
    }],
    actionCardsState: createInitialActionCards(),
    turnHistory: [],
    status: 'playing',
    winner: null,
    winCondition: null,
    createdAt: Date.now(),
    lastSavedAt: Date.now(),
  };
}
```

### 4.3 Relations diplomatiques initiales

Toutes les factions commencent en etat **neutre** les unes envers les autres.

```typescript
function createInitialDiplomacy(players: PlayerSetup[]): DiplomaticRelation[] {
  const relations: DiplomaticRelation[] = [];
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      relations.push({
        factionA: players[i].factionId,
        factionB: players[j].factionId,
        state: 'neutral',
        remainingTurns: 0,
        betrayalMalus: 0,
        establishedAtTurn: 0,
      });
    }
  }
  return relations;
}
```

### 4.4 Cartes d'action initiales

Toutes les cartes commencent disponibles avec 0 utilisation.

```typescript
function createInitialActionCards(): ActionCardState[] {
  return [
    { cardId: 'assault', usesThisTurn: 0, isAvailable: true },
    { cardId: 'production', usesThisTurn: 0, isAvailable: true },
    { cardId: 'exchange', usesThisTurn: 0, isAvailable: true },
    { cardId: 'alliance', usesThisTurn: 0, isAvailable: true },
    { cardId: 'peace', usesThisTurn: 0, isAvailable: true },
    { cardId: 'end_turn', usesThisTurn: 0, isAvailable: true },
  ];
}
```

## 5. Configurations par nombre de joueurs

### 5.1 Avec 2 joueurs (1 humain + 1 IA ou 2 humains)

- 2 factions selectionnees
- 10 territoires actifs (5 par region, 2 regions)
- Les 10 autres territoires sont retires de la carte
- Victoire domination : 60% = 6 territoires pendant 3 tours

### 5.2 Avec 3 joueurs

- 3 factions selectionnees
- 15 territoires actifs (3 regions)
- 5 territoires retires
- Victoire domination : 60% = 9 territoires pendant 3 tours

### 5.3 Avec 4 joueurs

- 4 factions selectionnees
- 16 territoires actifs (4 regions)
- 4 territoires retires
- Victoire domination : 60% = 10 territoires pendant 3 tours

### 5.4 Avec 5 joueurs (maximum)

- 5 factions
- 20 territoires actifs (toute la carte)
- Victoire domination : 60% = 12 territoires pendant 3 tours

## 6. Configuration du tutoriel

```typescript
const TUTORIAL_STARTING_STATE = {
  players: [
    {
      name: 'Vous',
      factionId: 'lames_acier',
      isHuman: true,
      resources: { argent: 100, eau: 30, nourriture: 30 },
    },
    {
      name: 'Ennemi',
      factionId: 'pillards_crepuscule',
      isHuman: false,
      resources: { argent: 60, eau: 15, nourriture: 15 },
    },
  ],
  territories: {
    tuto_01: { ownerId: 'player', habitants: 10, soldats: 5, fermiers: 2, buildings: [] },
    tuto_02: { ownerId: 'player', habitants: 5, soldats: 3, fermiers: 0, buildings: [] },
    tuto_03: { ownerId: null, habitants: 2, soldats: 0, fermiers: 0, buildings: [] },
    tuto_04: { ownerId: 'ai', habitants: 4, soldats: 3, fermiers: 1, buildings: [] },
    tuto_05: { ownerId: 'ai', habitants: 6, soldats: 4, fermiers: 1, buildings: ['camp_militaire'] },
  },
};
```

## 7. Tableau recapitulatif des departs

| Faction | Argent | Eau | Nourr. | Hab. | Sold. | Ferm. | Batiment cap. | Batiment sec. | Style |
|---------|--------|-----|--------|------|-------|-------|---------------|---------------|-------|
| Lames d'Acier | 80 | 20 | 25 | 12 | 8 | 2 | Camp militaire | Ferme | Offensif |
| Pillards Crep. | 100 | 15 | 20 | 10 | 6 | 2 | Camp militaire | (rien) | Opportuniste |
| Guilde Doree | 150 | 20 | 25 | 15 | 4 | 3 | Marche | Puits | Economique |
| Cameleons | 100 | 20 | 25 | 12 | 5 | 3 | Tour de guet | Ferme | Adaptatif |
| Ordre Silence | 90 | 20 | 20 | 10 | 5 | 2 | Muraille | (rien) | Perturbateur |

### Points d'equilibre

| Metrique | Min | Max | Ecart | Commentaire |
|----------|-----|-----|-------|-------------|
| Argent | 80 | 150 | 70 | Guilde Doree compense ses faibles soldats |
| Soldats | 4 | 8 | 4 | Lames d'Acier compense son faible argent |
| Habitants | 10 | 15 | 5 | Guilde Doree a plus de potentiel economique |
| Fermiers | 2 | 3 | 1 | Ecart faible, equilibre |
| Total pop. | 18 | 22 | 4 | Relativement equilibre |
| Valeur totale estimee | ~250 | ~280 | ~30 | Equilibre global |