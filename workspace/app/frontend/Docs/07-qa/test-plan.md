# Conquistador (Beta) — Plan de tests

## 1. Strategie de test

### 1.1 Pyramide de tests

```
          ┌─────────┐
          │  E2E    │  5-10 scenarios
          │ (Manuel)│
         ┌┴─────────┴┐
         │ Integration│  20-30 tests
         │  (Vitest)  │
        ┌┴────────────┴┐
        │   Unitaires   │  100+ tests
        │   (Vitest)    │
        └───────────────┘
```

### 1.2 Outils

| Outil | Usage |
|-------|-------|
| Vitest | Tests unitaires et d'integration |
| Testing Library | Tests de composants React |
| Playwright (futur) | Tests E2E automatises |
| Manuel | Tests de gameplay et d'equilibrage |

## 2. Tests unitaires

### 2.1 Core

| Module | Tests | Description |
|--------|-------|-------------|
| EventBus | 8 | on, off, emit, once, clear, multiple listeners, error handling |
| GameState | 6 | Creation, mise a jour immutable, validation, serialisation |
| TurnManager | 10 | Phases, transitions, ordre joueurs, skip elimines |
| SaveManager | 6 | Save, load, checksum, version, corruption |

### 2.2 Systems

| Module | Tests | Description |
|--------|-------|-------------|
| EconomySystem | 15 | Production par type de terrain, bonus batiments, fermiers, consommation eau/nourriture, penuries (3 types), alertes |
| CombatSystem | 20 | Calcul force attaque/defense, bonus terrain (6 types), ratio, table de resolution (5 issues), pertes, conquete, pillage, territoire neutre |
| DiplomacySystem | 12 | 4 etats, transitions valides/invalides, durees, trahison, malus, expiration |
| BuildingSystem | 10 | Construction valide, cout insuffisant, limite par territoire, prerequis, effet applique |
| RecruitmentSystem | 8 | Habitants vers soldats, habitants vers fermiers, limites, cout, camp militaire requis |
| ActionCardSystem | 12 | 6 cartes jouables, limites par tour, conditions, reset en fin de tour |
| FactionPowerSystem | 10 | 5 pouvoirs, cooldown, duree, effet, conditions |
| VictorySystem | 8 | Domination (seuil, duree), elimination (soldats, territoires), capitulation |
| AISystem | 15 | Evaluation situation, choix strategie, attaque, construction, diplomatie, 3 profils |

### 2.3 Exemples de tests unitaires

```typescript
// tests/systems/CombatSystem.test.ts

describe('CombatSystem', () => {
  describe('calculateForceAttaque', () => {
    it('should calculate base attack force from soldiers', () => {
      const territory = createTerritory({ soldats: 10 });
      expect(calculateForceAttaque(territory)).toBe(10);
    });

    it('should apply faction bonus for Lames d Acier', () => {
      const territory = createTerritory({ soldats: 10 });
      const player = createPlayer({ factionId: 'lames_acier' });
      expect(calculateForceAttaque(territory, player)).toBe(12); // +20%
    });
  });

  describe('calculateForceDefense', () => {
    it('should include terrain defense bonus', () => {
      const territory = createTerritory({ soldats: 5, type: 'montagne' });
      expect(calculateForceDefense(territory)).toBe(7); // 5 + 2 (montagne)
    });

    it('should include muraille bonus', () => {
      const territory = createTerritory({ soldats: 5, buildings: ['muraille'] });
      expect(calculateForceDefense(territory)).toBe(8); // 5 + 3 (muraille)
    });
  });

  describe('resolveCombat', () => {
    it('should return victoire_ecrasante for ratio >= 3', () => {
      const result = resolveCombat(
        createTerritory({ soldats: 15 }),
        createTerritory({ soldats: 5 }),
      );
      expect(result.issue).toBe('victoire_ecrasante');
      expect(result.conquete).toBe(true);
    });

    it('should return defaite_totale for ratio < 0.5', () => {
      const result = resolveCombat(
        createTerritory({ soldats: 3 }),
        createTerritory({ soldats: 10 }),
      );
      expect(result.issue).toBe('defaite_totale');
      expect(result.conquete).toBe(false);
    });
  });
});
```

```typescript
// tests/systems/EconomySystem.test.ts

describe('EconomySystem', () => {
  describe('calculateProduction', () => {
    it('should produce 15 argent per territory base', () => {
      const player = createPlayer({ territories: [createTerritory()] });
      const production = calculateProduction(player);
      expect(production.argent).toBe(15);
    });

    it('should add marche bonus', () => {
      const territory = createTerritory({ buildings: ['marche'] });
      const player = createPlayer({ territories: [territory] });
      const production = calculateProduction(player);
      expect(production.argent).toBe(25); // 15 + 10
    });

    it('should produce nourriture from fermiers', () => {
      const territory = createTerritory({ fermiers: 3, buildings: ['ferme'] });
      const player = createPlayer({ territories: [territory] });
      const production = calculateProduction(player);
      expect(production.nourriture).toBe(9); // 3 fermiers * 3 nourriture
    });
  });

  describe('calculateConsumption', () => {
    it('should consume 1 nourriture per habitant', () => {
      const player = createPlayer({
        territories: [createTerritory({ habitants: 10 })],
      });
      const consumption = calculateConsumption(player);
      expect(consumption.nourriture).toBe(10);
    });

    it('should consume 0.5 eau per habitant', () => {
      const player = createPlayer({
        territories: [createTerritory({ habitants: 10 })],
      });
      const consumption = calculateConsumption(player);
      expect(consumption.eau).toBe(5);
    });
  });

  describe('applyShortage', () => {
    it('should kill habitants on food shortage', () => {
      const player = createPlayer({
        resources: { nourriture: 0 },
        territories: [createTerritory({ habitants: 10 })],
      });
      const result = applyShortage(player, 'nourriture');
      expect(result.totalHabitants).toBeLessThan(10);
    });
  });
});
```

## 3. Tests d'integration

### 3.1 Scenarios

| # | Scenario | Description | Assertions |
|---|----------|-------------|------------|
| 1 | Partie complete solo | 1 joueur + 1 IA, jouer jusqu'a victoire | Pas de crash, victoire detectee |
| 2 | Cycle economique | 5 tours de production/consommation | Ressources coherentes |
| 3 | Cycle de combat | Attaque, resolution, conquete | Territoire change de proprietaire |
| 4 | Cycle diplomatique | Alliance, duree, expiration | Etats corrects |
| 5 | Construction complete | Construire les 6 batiments | Effets appliques |
| 6 | Penurie en cascade | Provoquer une penurie de nourriture | Pertes d'habitants |
| 7 | Victoire domination | Controler 60% pendant 3 tours | Victoire declenchee |
| 8 | Defaite elimination | Perdre tous les soldats | Defaite declenchee |
| 9 | Sauvegarde/chargement | Sauvegarder, recharger, continuer | Etat identique |
| 10 | Pouvoir de faction | Activer chaque pouvoir | Effet correct |

### 3.2 Exemple de test d'integration

```typescript
// tests/integration/fullGame.test.ts

describe('Full Game Integration', () => {
  it('should complete a solo game without errors', () => {
    const config = createGameConfig({
      mode: 'solo',
      difficulty: 'easy',
      players: [
        { name: 'Humain', factionId: 'lames_acier', isHuman: true },
        { name: 'IA', factionId: 'guilde_doree', isHuman: false },
      ],
    });

    const game = new GameEngine(config);
    game.initialize();

    let turns = 0;
    const MAX_TURNS = 100;

    while (game.state.status === 'playing' && turns < MAX_TURNS) {
      const currentPlayer = game.getCurrentPlayer();

      if (currentPlayer.isHuman) {
        // Simuler des actions basiques
        simulateHumanTurn(game);
      }
      // L'IA joue automatiquement

      game.advanceTurn();
      turns++;
    }

    expect(game.state.status).toBe('finished');
    expect(game.state.winner).toBeDefined();
    expect(turns).toBeLessThan(MAX_TURNS);
  });
});
```

## 4. Tests E2E (manuels)

### 4.1 Checklist de test manuel

| # | Test | Etapes | Resultat attendu |
|---|------|--------|-----------------|
| 1 | Lancer une partie solo | Menu > Solo > Config > Lancer | Ecran de jeu s'affiche |
| 2 | Selectionner un territoire | Cliquer sur un territoire | Panneau info s'ouvre |
| 3 | Construire une ferme | Panneau > Construire > Ferme | Ferme apparait, argent deduit |
| 4 | Recruter des soldats | Panneau > Recruter > 3 | Soldats augmentent, habitants diminuent |
| 5 | Jouer carte Assaut | Carte Assaut > Source > Cible | Combat resolu, modale affichee |
| 6 | Jouer carte Production | Carte Production > Territoire | Bonus applique |
| 7 | Proposer une alliance | Carte Alliance > Faction | Proposition envoyee |
| 8 | Fin de tour | Carte Fin de tour | Tour suivant, IA joue |
| 9 | Sauvegarder et quitter | Menu > Quitter | Sauvegarde creee |
| 10 | Charger la partie | Menu > Continuer | Etat restaure |
| 11 | Changer de theme | Options > Theme > Futuristic | HUD change |
| 12 | Tutoriel complet | Menu > Tutoriel > 14 etapes | Tutoriel termine |
| 13 | Hotseat 2 joueurs | Hotseat > 2 joueurs > Jouer | Transition entre joueurs |
| 14 | Victoire domination | Controler 12+ territoires 3 tours | Ecran victoire |
| 15 | Defaite elimination | Perdre tous les soldats | Ecran defaite |

## 5. Tests de gameplay et equilibrage

### 5.1 Tests IA vs IA

Lancer 50 parties automatiques IA vs IA pour verifier :
- Aucune faction ne gagne > 30% du temps (equilibre)
- La duree moyenne est entre 20 et 50 tours
- Pas de boucle infinie (parties qui ne finissent pas)
- Pas de crash

### 5.2 Tests d'equilibrage des ressources

| Test | Methode | Seuil acceptable |
|------|---------|-----------------|
| Revenu moyen par tour | 50 parties, mesurer argent/tour | 15-50 argent/tour |
| Penurie de nourriture | Frequence sur 50 parties | < 20% des tours |
| Penurie d'eau | Frequence sur 50 parties | < 10% des tours |
| Duree moyenne de partie | 50 parties IA vs IA | 25-45 tours |
| Taux de victoire par faction | 100 parties | 15-25% chacune |

### 5.3 Tests d'equilibrage du combat

| Test | Methode | Seuil acceptable |
|------|---------|-----------------|
| Ratio 2:1 → victoire | 100 combats simules | > 90% victoire |
| Ratio 1:1 → aleatoire | 100 combats simules | 40-60% victoire |
| Ratio 0.5:1 → defaite | 100 combats simules | > 85% defaite |
| Bonus montagne | 100 combats en montagne | Defense +30-40% |
| Bonus muraille | 100 combats avec muraille | Defense +50-60% |

## 6. Tests de performance

| Metrique | Seuil | Methode |
|----------|-------|---------|
| FPS en jeu | >= 60 | Chrome DevTools Performance |
| Temps de rendu carte | < 16ms | React Profiler |
| Temps de calcul tour IA | < 50ms | console.time |
| Taille du bundle | < 500KB gzip | Build output |
| Temps de chargement initial | < 3s | Lighthouse |
| Memoire utilisee | < 100MB | Chrome Task Manager |

## 7. Tests de regression

Apres chaque modification significative, relancer :
1. Tests unitaires complets (`pnpm run test`)
2. Scenario d'integration #1 (partie complete)
3. Tests manuels #1-8 (actions de base)
4. Verification visuelle des 4 themes