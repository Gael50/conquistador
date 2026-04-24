# Conquistador (Beta) — Conditions de victoire et de défaite

## 1. Conditions de victoire

### 1.1 Domination totale

| Propriété | Valeur |
|-----------|--------|
| **Code** | `total_domination` |
| **Condition** | Contrôler 100% des territoires de la carte |
| **Vérification** | À chaque fin de tour |
| **Difficulté** | Très élevée |
| **Message** | "🏆 VICTOIRE PAR DOMINATION TOTALE ! [Faction] contrôle l'intégralité du monde !" |

### 1.2 Domination majoritaire

| Propriété | Valeur |
|-----------|--------|
| **Code** | `majority_domination` |
| **Condition** | Contrôler ≥ 60% des territoires pendant 3 tours consécutifs |
| **Vérification** | À chaque fin de tour |
| **Compteur** | Incrémenté si ≥ 60%, remis à 0 si < 60% |
| **Difficulté** | Élevée |
| **Message** | "🏆 VICTOIRE PAR DOMINATION MAJORITAIRE ! [Faction] maintient le contrôle de [X]% du monde depuis 3 tours !" |

**Calcul :**
```typescript
const pourcentageControle = (territoiresJoueur.length / totalTerritoires) * 100;
if (pourcentageControle >= 60) {
  player.dominationCounter++;
  if (player.dominationCounter >= 3) {
    declareVictory(player, 'majority_domination');
  }
} else {
  player.dominationCounter = 0;
}
```

### 1.3 Élimination

| Propriété | Valeur |
|-----------|--------|
| **Code** | `elimination` |
| **Condition** | Être la dernière faction en jeu (toutes les autres éliminées) |
| **Vérification** | Après chaque élimination |
| **Difficulté** | Variable |
| **Message** | "🏆 VICTOIRE PAR ÉLIMINATION ! [Faction] est la dernière faction debout !" |

### 1.4 Configuration par partie

Au lancement de la partie, les conditions de victoire actives sont configurables :

```typescript
interface VictoryConfig {
  totalDomination: boolean;      // Défaut : true
  majorityDomination: boolean;   // Défaut : true
  majorityThreshold: number;     // Défaut : 0.60 (60%)
  majorityTurnsRequired: number; // Défaut : 3
  elimination: boolean;          // Défaut : true
}
```

## 2. Conditions de défaite

### 2.1 Élimination territoriale

| Propriété | Valeur |
|-----------|--------|
| **Code** | `territorial_elimination` |
| **Condition** | Perte de tous les territoires |
| **Déclencheur** | Après une conquête qui retire le dernier territoire |
| **Effet** | Le joueur est éliminé de la partie |
| **Message** | "💀 [Faction] a perdu tous ses territoires et est éliminé !" |

### 2.2 Capitulation

| Propriété | Valeur |
|-----------|--------|
| **Code** | `surrender` |
| **Condition** | Le joueur choisit de se rendre |
| **Déclencheur** | Bouton "Capituler" dans le menu options |
| **Effet** | Confirmation requise, puis élimination |
| **Message** | "🏳️ [Faction] capitule et se retire de la partie." |

**Processus :**
1. Le joueur clique sur "Capituler" dans le menu
2. Modale de confirmation : "Êtes-vous sûr de vouloir capituler ? Cette action est irréversible."
3. Si confirmé : tous les territoires deviennent neutres, le joueur est éliminé
4. Si annulé : retour au jeu

### 2.3 Effondrement

| Propriété | Valeur |
|-----------|--------|
| **Code** | `collapse` |
| **Condition** | 5 tours consécutifs sans aucun soldat ET sans possibilité d'en recruter |
| **Vérification** | À chaque fin de tour |
| **Effet** | Élimination automatique |
| **Message** | "💀 [Faction] s'effondre après 5 tours sans capacité militaire !" |

**Calcul :**
```typescript
const totalSoldats = territories
  .filter(t => t.ownerId === player.id)
  .reduce((sum, t) => sum + t.soldats, 0);

const peutRecruter = territories.some(t =>
  t.ownerId === player.id &&
  t.buildings.includes('camp_militaire') &&
  t.habitants > 0 &&
  player.argent >= COUT_RECRUTEMENT
);

if (totalSoldats === 0 && !peutRecruter) {
  player.collapseCounter++;
  if (player.collapseCounter >= 5) {
    eliminatePlayer(player, 'collapse');
  }
} else {
  player.collapseCounter = 0;
}
```

## 3. Écran de fin de partie

### 3.1 Victoire

L'écran de victoire affiche :
- Nom de la faction victorieuse avec animation
- Type de victoire
- Statistiques de la partie :
  - Nombre de tours
  - Territoires contrôlés (max atteint)
  - Soldats recrutés (total)
  - Batailles gagnées / perdues
  - Ressources produites (total)
  - Alliances formées
  - Trahisons commises
- Boutons : "Nouvelle partie", "Retour au menu"

### 3.2 Défaite

L'écran de défaite affiche :
- Message de défaite selon le type
- Statistiques du joueur éliminé
- Option de continuer à observer (spectateur) ou quitter
- Boutons : "Observer", "Nouvelle partie", "Retour au menu"

## 4. Vérification des conditions — Pseudo-code

```typescript
function checkEndConditions(gameState: GameState): EndCondition | null {
  const activePlayers = gameState.players.filter(p => !p.eliminated);

  // 1. Élimination — un seul joueur restant
  if (activePlayers.length === 1) {
    return {
      type: 'elimination',
      winner: activePlayers[0],
      message: `🏆 ${activePlayers[0].faction.name} est la dernière faction debout !`
    };
  }

  // 2. Domination totale
  for (const player of activePlayers) {
    const playerTerritories = gameState.territories.filter(t => t.ownerId === player.id);
    if (playerTerritories.length === gameState.territories.length) {
      return {
        type: 'total_domination',
        winner: player,
        message: `🏆 ${player.faction.name} contrôle l'intégralité du monde !`
      };
    }
  }

  // 3. Domination majoritaire
  if (gameState.config.victory.majorityDomination) {
    for (const player of activePlayers) {
      const ratio = gameState.territories.filter(t => t.ownerId === player.id).length
        / gameState.territories.length;
      if (ratio >= gameState.config.victory.majorityThreshold) {
        player.dominationCounter++;
        if (player.dominationCounter >= gameState.config.victory.majorityTurnsRequired) {
          return {
            type: 'majority_domination',
            winner: player,
            message: `🏆 ${player.faction.name} maintient ${Math.round(ratio * 100)}% du monde !`
          };
        }
      } else {
        player.dominationCounter = 0;
      }
    }
  }

  // 4. Vérifier les effondrements
  for (const player of activePlayers) {
    // ... (voir section 2.3)
  }

  return null; // Pas de condition remplie
}
```

## 5. Statistiques de partie

```typescript
interface GameStatistics {
  playerId: string;
  factionId: string;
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