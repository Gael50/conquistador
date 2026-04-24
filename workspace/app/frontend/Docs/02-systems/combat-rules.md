# Conquistador (Beta) — Règles de combat

## 1. Principes fondamentaux

- Le combat est déclenché par la carte d'action **Assaut**
- L'attaquant choisit un territoire source (avec soldats) et un territoire cible (adjacent, ennemi ou neutre)
- Le défenseur utilise automatiquement tous les soldats présents sur le territoire
- Le résultat combine calcul déterministe et composante aléatoire contrôlée
- Les deux camps subissent des pertes
- Limite : **1 assaut par tour** par joueur

## 2. Conditions d'attaque

Pour lancer un assaut, toutes les conditions suivantes doivent être remplies :

| Condition | Détail |
|-----------|--------|
| Carte Assaut disponible | Non déjà jouée ce tour |
| Territoire source | Contrôlé par l'attaquant, contient ≥ 1 soldat |
| Territoire cible | Adjacent au territoire source |
| Pas d'alliance | Pas de traité d'alliance actif avec le propriétaire du territoire cible |
| Pas de paix | Pas de cessez-le-feu actif avec le propriétaire du territoire cible |

## 3. Calcul des forces

### 3.1 Force d'attaque

```
force_attaque_base = soldats_attaquant × PUISSANCE_SOLDAT (1.0)

Modificateurs d'attaque :
  + bonus_faction_attaque    (Les Lames d'Acier : +0.25, autres : 0)
  + bonus_pouvoir_actif      (variable selon la faction et le pouvoir copié)

force_attaque = force_attaque_base × (1 + somme_modificateurs_attaque)
```

### 3.2 Force de défense

```
force_défense_base = soldats_défenseur × PUISSANCE_SOLDAT (1.0)

Modificateurs de défense :
  + bonus_terrain             (voir table des terrains)
  + bonus_fortification       (Fortification : +0.20)
  + bonus_capitale            (Capitale : +0.10)

force_défense = force_défense_base × (1 + somme_modificateurs_défense)
```

### 3.3 Bonus de terrain

| Type de terrain | Bonus défensif |
|-----------------|---------------|
| Plaine | +0.00 |
| Forêt | +0.15 |
| Montagne | +0.30 |
| Côte | +0.05 |
| Désert | +0.10 |
| Marais | +0.25 |

## 4. Résolution du combat

### 4.1 Calcul du ratio

```
ratio = force_attaque / force_défense
```

### 4.2 Composante aléatoire

```
aléa = random(-0.15, +0.15)  // Facteur de chance
ratio_final = ratio + aléa
```

### 4.3 Table de résolution

| Ratio final | Issue | Pertes attaquant | Pertes défenseur |
|-------------|-------|------------------|------------------|
| ≥ 2.0 | **Victoire écrasante** | 10% des soldats | 80% des soldats |
| ≥ 1.5 | **Victoire décisive** | 20% des soldats | 70% des soldats |
| ≥ 1.0 | **Victoire coûteuse** | 40% des soldats | 60% des soldats |
| ≥ 0.7 | **Défaite partielle** | 50% des soldats | 30% des soldats |
| < 0.7 | **Défaite totale** | 60% des soldats | 15% des soldats |

Les pertes sont arrondies au supérieur (`ceil`). Minimum 1 perte par camp si soldats > 0.

### 4.4 Conquête

Le territoire est conquis si et seulement si :
- L'issue est une victoire (ratio_final ≥ 1.0)
- Le défenseur n'a plus de soldats après application des pertes

Si conquête :
```
territoire.ownerId = attaquant.id
territoire.soldats = soldats_attaquant_restants
// Les bâtiments restent mais changent de propriétaire
// Les habitants restent sur le territoire
// Les fermiers sont libérés (redeviennent habitants)
```

## 5. Pillage

Après une conquête réussie, l'attaquant pille le territoire :

```
argent_pillé = floor(territoire.habitants × TAUX_PILLAGE (2.0))

Si faction = "Les Pillards du Crépuscule" :
  argent_pillé = argent_pillé × 2  // Pillage doublé

attaquant.argent += argent_pillé
```

## 6. Attaque de territoire neutre

Les territoires neutres (sans propriétaire) ont une garnison de base :

| Difficulté | Garnison neutre |
|------------|----------------|
| Facile | 2 soldats |
| Normal | 4 soldats |
| Agressif | 6 soldats |

Les territoires neutres n'ont pas de bonus de faction mais conservent leur bonus de terrain.

## 7. Pseudo-code complet

```typescript
function resolveAssault(
  attacker: Player,
  defender: Player | null,
  sourceTerritory: Territory,
  targetTerritory: Territory,
  gameConfig: GameConfig
): CombatResult {
  // 1. Calculer les forces
  const attackBase = sourceTerritory.soldats * PUISSANCE_SOLDAT;
  let attackModifier = 0;
  if (attacker.faction.id === 'lames_acier') attackModifier += 0.25;
  // Ajouter bonus de pouvoir actif si applicable
  const forceAttaque = attackBase * (1 + attackModifier);

  const defenseBase = targetTerritory.soldats * PUISSANCE_SOLDAT;
  let defenseModifier = 0;
  defenseModifier += TERRAIN_BONUS[targetTerritory.type];
  if (targetTerritory.buildings.includes('fortification')) defenseModifier += 0.20;
  if (targetTerritory.buildings.includes('capitale')) defenseModifier += 0.10;
  const forceDefense = defenseBase * (1 + defenseModifier);

  // 2. Calculer le ratio avec aléa
  const ratio = forceDefense > 0 ? forceAttaque / forceDefense : 999;
  const alea = (Math.random() * 0.30) - 0.15;
  const ratioFinal = ratio + alea;

  // 3. Déterminer l'issue
  let issue: CombatOutcome;
  let pertesAttaquantPct: number;
  let pertesDefenseurPct: number;

  if (ratioFinal >= 2.0) {
    issue = 'victoire_ecrasante';
    pertesAttaquantPct = 0.10;
    pertesDefenseurPct = 0.80;
  } else if (ratioFinal >= 1.5) {
    issue = 'victoire_decisive';
    pertesAttaquantPct = 0.20;
    pertesDefenseurPct = 0.70;
  } else if (ratioFinal >= 1.0) {
    issue = 'victoire_couteuse';
    pertesAttaquantPct = 0.40;
    pertesDefenseurPct = 0.60;
  } else if (ratioFinal >= 0.7) {
    issue = 'defaite_partielle';
    pertesAttaquantPct = 0.50;
    pertesDefenseurPct = 0.30;
  } else {
    issue = 'defaite_totale';
    pertesAttaquantPct = 0.60;
    pertesDefenseurPct = 0.15;
  }

  // 4. Calculer les pertes
  const pertesAttaquant = Math.max(1, Math.ceil(sourceTerritory.soldats * pertesAttaquantPct));
  const pertesDefenseur = Math.max(1, Math.ceil(targetTerritory.soldats * pertesDefenseurPct));

  const soldatsAttaquantRestants = sourceTerritory.soldats - pertesAttaquant;
  const soldatsDefenseurRestants = targetTerritory.soldats - pertesDefenseur;

  // 5. Déterminer la conquête
  const conquete = issue.startsWith('victoire') && soldatsDefenseurRestants <= 0;

  // 6. Calculer le pillage
  let pillage = 0;
  if (conquete) {
    pillage = Math.floor(targetTerritory.habitants * TAUX_PILLAGE);
    if (attacker.faction.id === 'pillards_crepuscule') pillage *= 2;
  }

  return {
    issue,
    ratioFinal,
    pertesAttaquant,
    pertesDefenseur,
    soldatsAttaquantRestants,
    soldatsDefenseurRestants,
    conquete,
    pillage
  };
}
```

## 8. Messages de journal

| Issue | Message |
|-------|---------|
| Victoire écrasante | "⚔️ [Faction] écrase la défense de [Territoire] ! -X attaquants, -X défenseurs. Territoire conquis !" |
| Victoire décisive | "⚔️ [Faction] remporte une victoire décisive à [Territoire] ! -X/-X. Conquête !" |
| Victoire coûteuse | "⚔️ [Faction] s'empare de [Territoire] au prix de lourdes pertes. -X/-X." |
| Défaite partielle | "⚔️ L'assaut de [Faction] sur [Territoire] est repoussé. -X/-X." |
| Défaite totale | "⚔️ L'assaut de [Faction] sur [Territoire] est un désastre. -X/-X." |