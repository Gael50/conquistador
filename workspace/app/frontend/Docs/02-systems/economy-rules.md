# Conquistador (Beta) — Règles économiques

## 1. Les six ressources

### 1.1 Argent (💰)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Monnaie universelle |
| **Stockage** | Global (pool du joueur) |
| **Plafond** | Illimité |
| **Production** | Taxes sur habitants : 1 argent/habitant/tour |
| **Bonus** | Marché : +25%, Guilde Dorée : +50% |
| **Consommation** | Construction, recrutement, échanges |
| **Pénurie** | Impossible de construire ou recruter |

### 1.2 Eau (💧)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Ressource de survie |
| **Stockage** | Global |
| **Plafond** | Illimité |
| **Production** | Sources d'eau territoriales : variable × 3/tour + puits (+3) |
| **Consommation** | Habitants ×0.5 + Soldats ×1.0 + Fermiers ×0.5 |
| **Pénurie** | Perte de 10% des habitants |

### 1.3 Nourriture (🌾)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Ressource de survie |
| **Stockage** | Global |
| **Plafond** | Illimité |
| **Production** | Fermiers sur fermes : 2 nourriture/fermier/tour |
| **Consommation** | Habitants ×0.5 + Soldats ×1.5 |
| **Pénurie** | Perte de 5% soldats + 5% habitants |

### 1.4 Habitants (👥)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Population — main-d'œuvre |
| **Stockage** | Par territoire |
| **Plafond** | Capacité du territoire (base 20, +2 si capitale) |
| **Production** | Croissance naturelle : 5%/tour si nourriture ET eau > 0 |
| **Consommation** | Convertis en soldats ou fermiers |
| **Pénurie** | Pas de recrutement ni d'assignation possible |

### 1.5 Soldats (⚔️)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Force militaire |
| **Stockage** | Par territoire |
| **Plafond** | Capacité du camp militaire (15) |
| **Production** | Recrutement depuis habitants (coût : 10 argent/soldat) |
| **Consommation** | Eau ×1.0 + Nourriture ×1.5 par tour |
| **Pénurie** | Pertes en cas de famine |

### 1.6 Fermiers (🌿)

| Propriété | Valeur |
|-----------|--------|
| **Type** | Producteur agricole |
| **Stockage** | Par territoire |
| **Plafond** | Capacité de la ferme (10) |
| **Production** | Assignation gratuite depuis habitants |
| **Consommation** | Eau ×0.5 par tour |
| **Pénurie** | Pas de production de nourriture |

## 2. Matrice de production

```
┌─────────────┐     ┌──────────────┐     ┌────────────┐
│  TERRITOIRES │────▶│  SOURCES EAU │────▶│    EAU     │
│  (naturel)   │     │  × 3/tour    │     │  (global)  │
└─────────────┘     └──────────────┘     └────────────┘

┌─────────────┐     ┌──────────────┐     ┌────────────┐
│  HABITANTS   │────▶│  TAXES       │────▶│   ARGENT   │
│  (territoire)│     │  × 1/tour    │     │  (global)  │
└─────────────┘     └──────────────┘     └────────────┘

┌─────────────┐     ┌──────────────┐     ┌────────────┐
│  FERMIERS    │────▶│  FERME       │────▶│ NOURRITURE │
│  (territoire)│     │  × 2/tour    │     │  (global)  │
└─────────────┘     └──────────────┘     └────────────┘

┌─────────────┐     ┌──────────────┐     ┌────────────┐
│  HABITANTS   │────▶│  CROISSANCE  │────▶│ +HABITANTS │
│  (si nourri) │     │  × 5%/tour   │     │ (répartis) │
└─────────────┘     └──────────────┘     └────────────┘
```

## 3. Matrice de consommation

| Unité | Eau/tour | Nourriture/tour | Argent/tour |
|-------|----------|-----------------|-------------|
| Habitant | 0.5 | 0.5 | — |
| Soldat | 1.0 | 1.5 | — |
| Fermier | 0.5 | — | — |

## 4. Conversions

| De | Vers | Coût | Condition |
|----|------|------|-----------|
| Habitant → Soldat | 1:1 | 10 argent | Camp militaire sur le territoire |
| Habitant → Fermier | 1:1 | Gratuit | Ferme sur le territoire |
| Fermier → Habitant | 1:1 | Gratuit | À tout moment |
| Soldat → Habitant | Interdit | — | Les soldats ne redeviennent pas civils |

## 5. Effets de pénurie

### 5.1 Pénurie d'eau (eau < 0 après consommation)

```
pertes = ceil(totalHabitants × 0.10)
Répartition : proportionnelle au nombre d'habitants par territoire
L'eau est remise à 0
Journal : "⚠️ PÉNURIE D'EAU — Perte de X habitants"
```

### 5.2 Famine (nourriture < 0 après consommation)

```
pertes_soldats = ceil(totalSoldats × 0.05)
pertes_habitants = ceil(totalHabitants × 0.05)
Répartition : proportionnelle
La nourriture est remise à 0
Journal : "⚠️ FAMINE — Perte de X soldats et X habitants"
```

### 5.3 Pénuries cumulatives

Les deux pénuries peuvent se produire simultanément. Les pertes sont calculées séparément puis appliquées. L'ordre est : eau d'abord, nourriture ensuite.

## 6. Bonus économiques

### Par bâtiment

| Bâtiment | Bonus |
|----------|-------|
| Ferme | Permet fermiers (cap. 10) |
| Marché | +25% argent du territoire |
| Puits | +3 eau/tour |
| Capitale | +2 capacité habitants |

### Par faction

| Faction | Bonus économique |
|---------|-----------------|
| La Guilde Dorée | +50% revenus d'argent globaux |
| Autres | Aucun bonus économique direct |

### Par carte d'action

| Carte | Bonus |
|-------|-------|
| Production | +50% production d'un territoire ce tour |
| Échange | Permet le commerce inter-joueurs |

## 7. Formules complètes de production par tour

```typescript
function calculateProduction(player: Player, territories: Territory[]): ProductionResult {
  let argentTotal = 0;
  let nourritureTotal = 0;
  let eauTotal = 0;
  let croissanceTotal = 0;

  for (const t of territories.filter(t => t.ownerId === player.id)) {
    // Argent
    let argentBase = t.habitants * TAUX_TAXE;
    let argentMultiplier = 1;
    if (t.buildings.includes('marche')) argentMultiplier += 0.25;
    if (player.faction.id === 'guilde_doree') argentMultiplier += 0.50;
    argentTotal += Math.floor(argentBase * argentMultiplier);

    // Nourriture
    if (t.buildings.includes('ferme') && t.fermiers > 0) {
      let nourritureBase = t.fermiers * RENDEMENT_FERMIER;
      let nourritureMultiplier = 1;
      if (player.activeCards.includes('production') && player.productionTarget === t.id) {
        nourritureMultiplier += 0.50;
      }
      nourritureTotal += Math.floor(nourritureBase * nourritureMultiplier);
    }

    // Eau
    let eauBase = t.waterSources * DEBIT_EAU;
    let eauBonus = t.buildings.includes('puits') ? 3 : 0;
    eauTotal += eauBase + eauBonus;
  }

  // Croissance
  if (player.nourriture + nourritureTotal > 0 && player.eau + eauTotal > 0) {
    const totalHabitants = territories
      .filter(t => t.ownerId === player.id)
      .reduce((sum, t) => sum + t.habitants, 0);
    croissanceTotal = Math.floor(totalHabitants * TAUX_CROISSANCE);
  }

  return { argentTotal, nourritureTotal, eauTotal, croissanceTotal };
}
```

## 8. Formules complètes de consommation par tour

```typescript
function calculateConsumption(player: Player, territories: Territory[]): ConsumptionResult {
  let eauNecessaire = 0;
  let nourritureNecessaire = 0;

  for (const t of territories.filter(t => t.ownerId === player.id)) {
    eauNecessaire += t.habitants * CONSO_EAU_HABITANT;
    eauNecessaire += t.soldats * CONSO_EAU_SOLDAT;
    eauNecessaire += t.fermiers * CONSO_EAU_FERMIER;
    nourritureNecessaire += t.habitants * CONSO_NOURR_HABITANT;
    nourritureNecessaire += t.soldats * CONSO_NOURR_SOLDAT;
  }

  return { eauNecessaire, nourritureNecessaire };
}
```

## 9. Équilibrage initial par faction

| Faction | Argent | Eau | Nourriture | Habitants | Soldats | Fermiers |
|---------|--------|-----|------------|-----------|---------|----------|
| Les Lames d'Acier | 100 | 30 | 30 | 20 | 8 | 5 |
| Les Pillards du Crépuscule | 120 | 25 | 25 | 18 | 6 | 4 |
| La Guilde Dorée | 200 | 20 | 20 | 25 | 4 | 6 |
| Les Caméléons | 130 | 25 | 25 | 22 | 5 | 5 |
| L'Ordre du Silence | 110 | 25 | 25 | 20 | 5 | 5 |

## 10. Alertes économiques

| Condition | Seuil | Sévérité | Message |
|-----------|-------|----------|---------|
| Eau basse | eau < consommation × 2 | Warning | "Réserves d'eau critiques" |
| Nourriture basse | nourriture < consommation × 2 | Warning | "Stocks de nourriture bas" |
| Argent bas | argent < 50 | Info | "Trésorerie faible" |
| Pénurie d'eau | eau < 0 | Critical | "PÉNURIE D'EAU" |
| Famine | nourriture < 0 | Critical | "FAMINE" |
| Pas de fermiers | totalFermiers === 0 | Warning | "Aucun fermier actif" |
| Pas de soldats | totalSoldats === 0 | Warning | "Aucune force militaire" |