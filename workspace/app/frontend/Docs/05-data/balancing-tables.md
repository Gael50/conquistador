# Conquistador (Beta) — Tables d'equilibrage

## 1. Equilibrage des ressources

### 1.1 Production de base par territoire

| Source | Argent | Eau | Nourriture | Condition |
|--------|--------|-----|------------|-----------|
| Territoire (base) | 15 | 0 | 0 | Toujours |
| Source d'eau naturelle | 0 | 5 | 0 | Par waterSource du territoire |
| Fermier (avec ferme) | 0 | 0 | 3 | Par fermier assigne |
| Fermier (sans ferme) | 0 | 0 | 1 | Par fermier assigne |

### 1.2 Bonus de batiments

| Batiment | Bonus argent | Bonus eau | Bonus nourriture | Autre |
|----------|-------------|-----------|-----------------|-------|
| Ferme | 0 | 0 | x3 par fermier | Capacite: 5 fermiers |
| Puits | 0 | +5 | 0 | Independant du terrain |
| Marche | +10 | 0 | 0 | +1 argent par habitant |
| Camp militaire | 0 | 0 | 0 | Permet le recrutement |
| Muraille | 0 | 0 | 0 | +3 defense |
| Tour de guet | 0 | 0 | 0 | Vision etendue |

### 1.3 Consommation par tour

| Ressource | Taux | Base |
|-----------|------|------|
| Nourriture | 1 par habitant | Habitants + soldats + fermiers |
| Eau | 0.5 par habitant | Habitants + soldats + fermiers |

### 1.4 Penuries

| Type | Seuil | Effet immediat | Effet prolonge |
|------|-------|----------------|----------------|
| Nourriture | 0 | -10% habitants | -10% par tour tant que 0 |
| Eau | 0 | -50% production nourriture | Cumul avec penurie nourriture |
| Argent | 0 | Pas de construction/recrutement | Pas d'effet supplementaire |

### 1.5 Croissance de population

| Condition | Taux | Plafond |
|-----------|------|---------|
| Nourriture excedentaire | +1 habitant / 10 nourriture excedentaire | maxHabitants du territoire |
| Nourriture juste | 0 | - |
| Penurie | -10% habitants | Minimum 1 |

## 2. Equilibrage des batiments

### 2.1 Couts et limites

| Batiment | Cout (argent) | Limite/territoire | Constructible | Prerequis |
|----------|--------------|-------------------|---------------|-----------|
| Ferme | 50 | 1 | Oui | Aucun |
| Puits | 40 | 1 | Oui | Aucun |
| Marche | 80 | 1 | Oui | Aucun |
| Camp militaire | 60 | 1 | Oui | Aucun |
| Muraille | 100 | 1 | Oui | Aucun |
| Tour de guet | 30 | 1 | Oui | Aucun |

### 2.2 Retour sur investissement (ROI)

| Batiment | Gain/tour | Tours pour ROI | Commentaire |
|----------|-----------|----------------|-------------|
| Ferme (3 fermiers) | 9 nourriture | ~6 tours | Essentiel pour la survie |
| Puits | 5 eau | ~8 tours | Important en zone seche |
| Marche (10 hab.) | 20 argent | ~4 tours | Tres rentable |
| Camp militaire | N/A | N/A | Valeur strategique |
| Muraille | N/A | N/A | Valeur defensive |
| Tour de guet | N/A | N/A | Valeur informationnelle |

### 2.3 Priorite de construction recommandee

| Tour | Priorite 1 | Priorite 2 | Priorite 3 |
|------|-----------|-----------|-----------|
| 1-3 | Ferme | Camp militaire | Puits |
| 4-6 | Marche | Ferme (2e territoire) | Camp militaire (2e) |
| 7-10 | Muraille (frontiere) | Marche (2e) | Tour de guet |
| 10+ | Selon situation | Selon situation | Selon situation |

## 3. Equilibrage du combat

### 3.1 Table de resolution

| Ratio (Att/Def) | Issue | Pertes attaquant | Pertes defenseur | Conquete |
|-----------------|-------|-----------------|-----------------|----------|
| 3.0 et plus | Victoire ecrasante | 10% | 80% | Oui |
| 2.0 - 2.99 | Victoire decisive | 20% | 60% | Oui |
| 1.0 - 1.99 | Victoire couteuse | 40% | 40% | Oui |
| 0.5 - 0.99 | Defaite partielle | 40% | 20% | Non |
| Moins de 0.5 | Defaite totale | 60% | 10% | Non |

### 3.2 Bonus de terrain (defense)

| Terrain | Bonus defense | Justification |
|---------|--------------|---------------|
| Plaine | +0 | Terrain ouvert, pas d'avantage |
| Montagne | +2 | Hauteur, positions defensives |
| Foret | +1 | Couverture naturelle |
| Cote | +1 | Acces limite |
| Desert | -1 | Terrain expose, chaleur |
| Marais | +1 | Terrain difficile pour l'attaquant |

### 3.3 Bonus de batiments (defense)

| Batiment | Bonus defense |
|----------|--------------|
| Muraille | +3 |
| Camp militaire | +1 |
| Tour de guet | +0 (information seulement) |
| Autres | +0 |

### 3.4 Bonus de faction (attaque)

| Faction | Bonus attaque | Condition |
|---------|--------------|-----------|
| Lames d'Acier | +20% | Permanent |
| Pillards du Crepuscule | +0% | Normal (bonus pillage a la place) |
| Guilde Doree | +0% | Normal |
| Cameleons | +0% | Normal (copie possible) |
| Ordre du Silence | +0% | Normal |

### 3.5 Pillage

| Condition | Taux de pillage | Bonus |
|-----------|----------------|-------|
| Victoire standard | 50% argent du territoire | - |
| Pillards du Crepuscule | 75% argent | Bonus faction passif |
| Pouvoir Pillage Majeur actif | 100% argent | Pouvoir actif |

### 3.6 Exemples de combats

| Scenario | Att. | Def. | Bonus def. | Ratio | Issue | Pertes att. | Pertes def. |
|----------|------|------|-----------|-------|-------|------------|------------|
| 10 vs 5 plaine | 10 | 5 | 0 | 2.0 | Victoire decisive | 2 | 3 |
| 10 vs 5 montagne | 10 | 7 | +2 | 1.43 | Victoire couteuse | 4 | 3 |
| 10 vs 5 montagne+muraille | 10 | 10 | +2+3 | 1.0 | Victoire couteuse | 4 | 4 |
| 5 vs 10 plaine | 5 | 10 | 0 | 0.5 | Defaite partielle | 2 | 2 |
| 3 vs 10 plaine | 3 | 10 | 0 | 0.3 | Defaite totale | 2 | 1 |
| 15 vs 5 plaine | 15 | 5 | 0 | 3.0 | Victoire ecrasante | 2 | 4 |
| Lames 10 vs 5 plaine | 12 | 5 | 0 | 2.4 | Victoire decisive | 2 | 3 |

## 4. Equilibrage des cartes d'action

### 4.1 Limites par tour

| Carte | Utilisations max/tour | Cooldown | Condition |
|-------|----------------------|----------|-----------|
| Assaut | 2 | 0 | Avoir des soldats |
| Production | 1 | 0 | Avoir un territoire |
| Echange | 1 | 0 | Avoir des ressources |
| Alliance | 1 | 0 | Pas deja allie avec la cible |
| Paix | 1 | 0 | Etre en guerre avec la cible |
| Fin de tour | 1 | 0 | Toujours disponible |

### 4.2 Effets detailles

| Carte | Effet principal | Effet secondaire |
|-------|----------------|-----------------|
| Assaut | Attaque un territoire adjacent | Pillage si victoire |
| Production | +50% production sur 1 territoire ce tour | Aucun |
| Echange | Proposer un echange de ressources | Negociation libre |
| Alliance | Proposer une alliance (5 tours) | Pas d'attaque mutuelle |
| Paix | Proposer la paix (3 tours) | Pas d'attaque mutuelle |
| Fin de tour | Termine le tour du joueur | Declenche phase resolution |

### 4.3 Valeur strategique estimee

| Carte | Valeur offensive | Valeur defensive | Valeur economique |
|-------|-----------------|------------------|-------------------|
| Assaut | Tres haute | Basse | Moyenne (pillage) |
| Production | Basse | Basse | Tres haute |
| Echange | Basse | Basse | Haute |
| Alliance | Basse | Haute | Moyenne |
| Paix | Basse | Haute | Basse |
| Fin de tour | N/A | N/A | N/A |

## 5. Equilibrage de la difficulte IA

### 5.1 Parametres par difficulte

| Parametre | Facile | Normal | Agressif |
|-----------|--------|--------|----------|
| Agressivite | 0.2 | 0.5 | 0.8 |
| Expansionnisme | 0.3 | 0.5 | 0.8 |
| Focus economique | 0.5 | 0.5 | 0.3 |
| Ouverture diplomatique | 0.8 | 0.5 | 0.2 |
| Tolerance au risque | 0.2 | 0.5 | 0.8 |
| Priorite construction | 0.6 | 0.5 | 0.3 |
| Seuil recrutement (soldats/terr.) | 1.0 | 1.5 | 2.0 |
| Ratio min pour attaque | 2.0 | 1.5 | 1.2 |
| Chance de trahison/tour | 2% | 8% | 15% |
| Temps de reaction (tours) | 3 | 2 | 1 |
| Guerres simultanees max | 1 | 2 | 3 |
| Reserve d'or cible | 30 | 50 | 20 |
| Taux d'erreur | 30% | 10% | 0% |

### 5.2 Taux de victoire cible

| Difficulte | Taux de victoire IA (vs joueur moyen) | Duree moyenne |
|------------|---------------------------------------|---------------|
| Facile | 20-30% | 30-40 tours |
| Normal | 40-50% | 25-35 tours |
| Agressif | 55-65% | 20-30 tours |

### 5.3 Bonus/malus caches (aucun)

L'IA ne recoit **aucun bonus** de ressources ou de combat. La difficulte est entierement basee sur la qualite des decisions. C'est un choix de design pour garantir l'equite.

## 6. Equilibrage des factions

### 6.1 Forces et faiblesses

| Faction | Force principale | Faiblesse principale | Style optimal |
|---------|-----------------|---------------------|---------------|
| Lames d'Acier | Combat (+20% attaque) | Economie faible | Rush militaire |
| Pillards Crep. | Pillage (+50%) | Faible population | Raids rapides |
| Guilde Doree | Economie (+argent) | Armee faible au depart | Boom economique |
| Cameleons | Flexibilite (copie) | Pas de force propre | Adaptation |
| Ordre Silence | Perturbation (sabotage) | Faible en direct | Guerre indirecte |

### 6.2 Courbes de puissance

```
Puissance
  ^
  |         Lames d'Acier
  |        /
  |       / _____ Guilde Doree
  |      / /
  |     / /  ___ Cameleons
  |    / / /
  |   / / / ___ Pillards
  |  / / / /
  | / / / / ___ Ordre Silence
  |/ / / / /
  +--+--+--+--+--+--+--+--+--+--> Tours
  1  5  10 15 20 25 30 35 40 45
```

- **Lames d'Acier** : Forte au debut, stagne si pas d'expansion rapide
- **Guilde Doree** : Faible au debut, tres forte apres le tour 15
- **Pillards** : Moyenne constante, pics lors des pillages
- **Cameleons** : Variable, depend du pouvoir copie
- **Ordre Silence** : Moyenne, efficace pour freiner le leader

### 6.3 Matchups (avantage en 1v1)

| Attaquant \ Defenseur | Lames | Pillards | Guilde | Cameleons | Ordre |
|----------------------|-------|----------|--------|-----------|-------|
| **Lames d'Acier** | - | 55% | 60% | 50% | 55% |
| **Pillards Crep.** | 45% | - | 55% | 50% | 50% |
| **Guilde Doree** | 40% | 45% | - | 45% | 50% |
| **Cameleons** | 50% | 50% | 55% | - | 50% |
| **Ordre Silence** | 45% | 50% | 50% | 50% | - |

## 7. Equilibrage des territoires

### 7.1 Valeur par type de terrain

| Terrain | Valeur economique | Valeur militaire | Valeur globale |
|---------|------------------|-----------------|----------------|
| Plaine | Haute (agriculture) | Basse (pas de defense) | Moyenne |
| Montagne | Basse | Tres haute (+2 defense) | Haute |
| Foret | Moyenne | Moyenne (+1 defense) | Moyenne |
| Cote | Haute (commerce) | Moyenne (+1 defense) | Haute |
| Desert | Basse | Basse (-1 defense) | Basse |
| Marais | Basse | Moyenne (+1 defense) | Basse |

### 7.2 Distribution des types sur la carte

| Type | Nombre | Pourcentage | Justification |
|------|--------|-------------|---------------|
| Plaine | 6 | 30% | Terrain le plus commun |
| Montagne | 3 | 15% | Points strategiques |
| Foret | 4 | 20% | Couverture naturelle |
| Cote | 3 | 15% | Commerce et acces eau |
| Desert | 2 | 10% | Zones difficiles |
| Marais | 2 | 10% | Zones difficiles |

### 7.3 Sources d'eau par type

| Terrain | Sources d'eau | Eau produite/tour |
|---------|--------------|-------------------|
| Plaine | 1 | 5 |
| Montagne | 1-2 | 5-10 |
| Foret | 1 | 5 |
| Cote | 2 | 10 |
| Desert | 0 | 0 |
| Marais | 2 | 10 |

## 8. Equilibrage de la diplomatie

### 8.1 Durees des traites

| Type | Duree | Renouvellement |
|------|-------|---------------|
| Alliance | 5 tours | Proposition a l'expiration |
| Paix | 3 tours | Proposition a l'expiration |
| Guerre | Indefini | Jusqu'a paix ou elimination |
| Neutre | Indefini | Etat par defaut |

### 8.2 Malus de trahison

| Action | Malus | Duree | Effet |
|--------|-------|-------|-------|
| Rompre une alliance | -20 | Permanent | Autres factions moins enclines a accepter |
| Rompre une paix | -10 | Permanent | Moins severe que trahir une alliance |
| Attaquer pendant alliance | -20 + combat | Permanent | Cumul trahison + guerre |

### 8.3 Acceptation des propositions (IA)

| Proposition | Facile | Normal | Agressif |
|-------------|--------|--------|----------|
| Alliance (neutre) | 80% | 50% | 20% |
| Alliance (apres trahison) | 30% | 10% | 5% |
| Paix (en guerre) | 70% | 40% | 20% |
| Echange equitable | 90% | 70% | 50% |
| Echange defavorable | 40% | 20% | 5% |

## 9. Constantes de jeu (pret a coder)

```typescript
export const GAME_CONSTANTS = {
  // Carte
  TOTAL_TERRITORIES: 20,
  STARTING_TERRITORIES_PER_FACTION: 2,
  
  // Ressources
  BASE_GOLD_PER_TERRITORY: 15,
  WATER_PER_SOURCE: 5,
  FOOD_PER_FARMER_WITH_FARM: 3,
  FOOD_PER_FARMER_WITHOUT_FARM: 1,
  FOOD_CONSUMPTION_PER_PERSON: 1,
  WATER_CONSUMPTION_PER_PERSON: 0.5,
  SHORTAGE_DEATH_RATE: 0.1,
  WATER_SHORTAGE_FOOD_PENALTY: 0.5,
  POPULATION_GROWTH_THRESHOLD: 10,
  
  // Combat
  COMBAT_RATIO_CRUSHING: 3.0,
  COMBAT_RATIO_DECISIVE: 2.0,
  COMBAT_RATIO_COSTLY: 1.0,
  COMBAT_RATIO_PARTIAL_DEFEAT: 0.5,
  LOOT_RATE_BASE: 0.5,
  LOOT_RATE_PILLARDS: 0.75,
  LOOT_RATE_POWER: 1.0,
  
  // Pertes par issue
  LOSSES: {
    victoire_ecrasante: { attacker: 0.1, defender: 0.8 },
    victoire_decisive: { attacker: 0.2, defender: 0.6 },
    victoire_couteuse: { attacker: 0.4, defender: 0.4 },
    defaite_partielle: { attacker: 0.4, defender: 0.2 },
    defaite_totale: { attacker: 0.6, defender: 0.1 },
  },
  
  // Terrain defense bonus
  TERRAIN_DEFENSE: {
    plaine: 0,
    montagne: 2,
    foret: 1,
    cote: 1,
    desert: -1,
    marais: 1,
  },
  
  // Batiments
  BUILDING_COSTS: {
    ferme: 50,
    puits: 40,
    marche: 80,
    camp_militaire: 60,
    muraille: 100,
    tour_guet: 30,
  },
  MURAILLE_DEFENSE_BONUS: 3,
  CAMP_DEFENSE_BONUS: 1,
  MARKET_BONUS_PER_HABITANT: 1,
  MARKET_BASE_BONUS: 10,
  FARM_CAPACITY: 5,
  
  // Recrutement
  RECRUIT_COST_PER_SOLDIER: 10,
  MIN_HABITANTS_AFTER_RECRUIT: 2,
  
  // Diplomatie
  ALLIANCE_DURATION: 5,
  PEACE_DURATION: 3,
  BETRAYAL_MALUS_ALLIANCE: -20,
  BETRAYAL_MALUS_PEACE: -10,
  
  // Victoire
  DOMINATION_PERCENT: 0.6,
  DOMINATION_TURNS: 3,
  COLLAPSE_NO_SOLDIERS_TURNS: 3,
  COLLAPSE_NO_TERRITORY_INSTANT: true,
  
  // Faction bonus
  LAMES_ATTACK_BONUS: 0.2,
  GUILDE_GOLD_POWER_BONUS: 20,
  SILENCE_SABOTAGE_REDUCTION: 0.3,
  SILENCE_SABOTAGE_DURATION: 2,
  CAMELEON_COPY_DURATION: 2,
  
  // Cooldowns
  POWER_COOLDOWN: {
    lames_acier: 4,
    pillards_crepuscule: 3,
    guilde_doree: 3,
    cameleons: 5,
    ordre_silence: 4,
  },
  
  // Cartes d'action
  ASSAULT_MAX_PER_TURN: 2,
  PRODUCTION_BONUS_MULTIPLIER: 1.5,
  
  // Tutoriel
  TUTORIAL_TERRITORIES: 5,
  TUTORIAL_STEPS: 14,
  
  // Reseau
  LOBBY_CODE_LENGTH: 6,
  MAX_PLAYERS: 5,
  RECONNECT_TIMEOUT_MS: 60000,
  LOBBY_TIMEOUT_MS: 1800000,
  GAME_TIMEOUT_MS: 7200000,
} as const;
```