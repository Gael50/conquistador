# Conquistador (Beta) — Bible des factions

## 1. Vue d'ensemble

Le jeu propose 5 factions jouables, chacune avec une identite unique, un pouvoir special et un style de jeu distinct. L'asymetrie entre factions est un pilier central de la rejouabilite.

### Tableau synthetique

| # | Faction | Style | Couleur | Pouvoir | Avantage | Faiblesse |
|---|---------|-------|---------|---------|----------|-----------|
| 1 | Les Lames d'Acier | Offensif | #C0392B (Rouge) | +25% degats attaque | Superiorite militaire | Economie fragile |
| 2 | Les Pillards du Crepuscule | Opportuniste | #8E44AD (Violet) | Pillage double | Enrichissement par conquete | Defense faible |
| 3 | La Guilde Doree | Economique | #F39C12 (Or) | +50% revenus argent | Tresorerie massive | Armee reduite |
| 4 | Les Cameleons | Adaptatif | #27AE60 (Vert) | Copie un pouvoir adverse | Flexibilite totale | Pas de specialite propre |
| 5 | L'Ordre du Silence | Perturbateur | #2C3E50 (Sombre) | Sabotage production | Affaiblir les adversaires | Croissance lente |

---

## 2. Faction 1 : Les Lames d'Acier

### Identite

| Champ | Valeur |
|-------|--------|
| **Nom complet** | Les Lames d'Acier |
| **Nom court** | Lames |
| **Code** | `lames_acier` |
| **Couleur principale** | #C0392B (Rouge sang) |
| **Couleur secondaire** | #E74C3C (Rouge clair) |
| **Symbole** | Epee croisee |
| **Devise** | Par le fer, nous regnons. |

### Philosophie
Les Lames d'Acier croient en la suprematie militaire. Pour eux, la conquete est le seul chemin vers la grandeur. Ils investissent massivement dans leurs armees et frappent fort et vite.

### Style de jeu
Offensif agressif. Le joueur Lames d'Acier doit attaquer tot et souvent pour exploiter son avantage de combat. L'expansion rapide compense une economie de depart modeste.

### Pouvoir special : Frappe d'Acier

| Propriete | Valeur |
|-----------|--------|
| **Type** | Passif permanent |
| **Effet** | +25% de degats en attaque (multiplicateur sur force_attaque) |
| **Cooldown** | Aucun (toujours actif) |
| **Condition** | Aucune |

### Avantage
- Superiorite au combat en attaque
- Conquetes plus faciles et moins couteuses
- Dissuasion naturelle

### Faiblesse
- Ressources de depart reduites en argent
- Pas de bonus economique
- Dependance a l'expansion pour compenser

### Ressources initiales

| Ressource | Quantite |
|-----------|----------|
| Argent | 100 |
| Eau | 30 |
| Nourriture | 30 |
| Habitants | 20 |
| Soldats | 8 |
| Fermiers | 5 |

### Territoires de depart
2 territoires dans la region Nord-Ouest (voir territories-bible.md)

### Comportement IA recommande
- Priorite : recrutement et attaque
- Cible : voisin le plus faible militairement
- Diplomatie : rarement propose la paix, accepte les alliances temporaires
- Construction : camp militaire en priorite

### Texte de presentation
Les Lames d'Acier forgent leur destin dans le sang et l'acier. Leur armee est leur fierte, leur epee est leur loi. Quiconque se dresse sur leur chemin sera balaye par la force implacable de leurs legions.

---

## 3. Faction 2 : Les Pillards du Crepuscule

### Identite

| Champ | Valeur |
|-------|--------|
| **Nom complet** | Les Pillards du Crepuscule |
| **Nom court** | Pillards |
| **Code** | `pillards_crepuscule` |
| **Couleur principale** | #8E44AD (Violet) |
| **Couleur secondaire** | #9B59B6 (Violet clair) |
| **Symbole** | Masque de corbeau |
| **Devise** | Ce qui est a toi sera bientot a nous. |

### Philosophie
Les Pillards ne construisent pas, ils prennent. Chaque conquete est une source de richesse. Ils frappent la ou c'est profitable et disparaissent avant que l'ennemi ne puisse riposter.

### Style de jeu
Opportuniste et predateur. Le joueur Pillards doit identifier les cibles riches et mal defendues. Chaque conquete finance la suivante. L'economie repose sur le pillage, pas sur la production.

### Pouvoir special : Razzia

| Propriete | Valeur |
|-----------|--------|
| **Type** | Passif permanent |
| **Effet** | Pillage double apres chaque conquete (x2 sur argent_pille) |
| **Cooldown** | Aucun (toujours actif) |
| **Condition** | Conquete reussie |

### Avantage
- Enrichissement massif par la conquete
- Auto-financement de l'expansion
- Argent de depart legerement superieur

### Faiblesse
- Bonus defensif nul
- Dependance a la conquete pour l'economie
- Vulnerable si bloque ou encercle

### Ressources initiales

| Ressource | Quantite |
|-----------|----------|
| Argent | 120 |
| Eau | 25 |
| Nourriture | 25 |
| Habitants | 18 |
| Soldats | 6 |
| Fermiers | 4 |

### Territoires de depart
2 territoires dans la region Est (voir territories-bible.md)

### Comportement IA recommande
- Priorite : conquete de territoires riches
- Cible : territoire avec le plus d'habitants (pillage max)
- Diplomatie : opportuniste, alliance temporaire pour isoler une cible
- Construction : camp militaire, puis marche

### Texte de presentation
Les Pillards du Crepuscule surgissent a la tombee du jour. Leurs raids sont legendaires, leurs coffres toujours pleins. Ils ne batissent pas d'empires, ils les depouillent.

---

## 4. Faction 3 : La Guilde Doree

### Identite

| Champ | Valeur |
|-------|--------|
| **Nom complet** | La Guilde Doree |
| **Nom court** | Guilde |
| **Code** | `guilde_doree` |
| **Couleur principale** | #F39C12 (Or) |
| **Couleur secondaire** | #F1C40F (Jaune dore) |
| **Symbole** | Balance et pieces d'or |
| **Devise** | L'or achete tout, meme la victoire. |

### Philosophie
La Guilde Doree croit au pouvoir de la richesse. Pourquoi combattre quand on peut acheter ? Leur tresorerie colossale leur permet de recruter massivement, de construire rapidement et de corrompre leurs voisins.

### Style de jeu
Economique et defensif. Le joueur Guilde Doree doit developper son economie rapidement, construire des marches partout, puis utiliser sa richesse pour lever une armee massive en milieu de partie.

### Pouvoir special : Coffres Dores

| Propriete | Valeur |
|-----------|--------|
| **Type** | Passif permanent |
| **Effet** | +50% de revenus d'argent globaux (taxes) |
| **Cooldown** | Aucun (toujours actif) |
| **Condition** | Aucune |

### Avantage
- Tresorerie massive des les premiers tours
- Capacite a construire et recruter plus vite
- Echanges commerciaux avantageux

### Faiblesse
- Armee de depart tres reduite (4 soldats)
- Vulnerable aux attaques precoces
- Dependance a la paix pour se developper

### Ressources initiales

| Ressource | Quantite |
|-----------|----------|
| Argent | 200 |
| Eau | 20 |
| Nourriture | 20 |
| Habitants | 25 |
| Soldats | 4 |
| Fermiers | 6 |

### Territoires de depart
2 territoires dans la region Sud (voir territories-bible.md)

### Comportement IA recommande
- Priorite : construction de marches et fermes
- Cible : eviter les conflits, developper l'economie
- Diplomatie : propose activement des alliances et des echanges
- Construction : marche en priorite, puis ferme, puis camp militaire

### Texte de presentation
La Guilde Doree ne verse pas le sang, elle verse l'or. Leurs coffres debordent, leurs marches prospèrent. Quand enfin ils levent leur armee, elle est si nombreuse que nul ne peut la contenir.

---

## 5. Faction 4 : Les Cameleons

### Identite

| Champ | Valeur |
|-------|--------|
| **Nom complet** | Les Cameleons |
| **Nom court** | Cameleons |
| **Code** | `cameleons` |
| **Couleur principale** | #27AE60 (Vert) |
| **Couleur secondaire** | #2ECC71 (Vert clair) |
| **Symbole** | Oeil de cameleon |
| **Devise** | Nous sommes ce que vous craignez le plus. |

### Philosophie
Les Cameleons s'adaptent a tout. Ils observent, apprennent et imitent. Leur force est de pouvoir devenir n'importe quelle autre faction le temps d'un instant decisif.

### Style de jeu
Adaptatif et reactif. Le joueur Cameleons doit observer les pouvoirs adverses et copier le plus utile au moment opportun. Leur flexibilite compense l'absence de specialisation.

### Pouvoir special : Mimétisme

| Propriete | Valeur |
|-----------|--------|
| **Type** | Actif avec cooldown |
| **Effet** | Copie le pouvoir passif d'une faction adverse pendant 1 tour |
| **Cooldown** | 3 tours apres utilisation |
| **Condition** | Choisir une faction adverse non eliminee |
| **Activation** | Phase d'action du joueur |

Exemples d'utilisation :
- Copier Frappe d'Acier avant un assaut majeur
- Copier Coffres Dores pour un tour de construction massive
- Copier Razzia avant une conquete lucrative
- Copier Sabotage pour affaiblir un rival avant attaque

### Avantage
- Flexibilite strategique totale
- Capacite a surprendre les adversaires
- Equilibre de depart correct

### Faiblesse
- Pas de bonus permanent
- Cooldown de 3 tours entre chaque copie
- Necessite une bonne lecture du jeu

### Ressources initiales

| Ressource | Quantite |
|-----------|----------|
| Argent | 130 |
| Eau | 25 |
| Nourriture | 25 |
| Habitants | 22 |
| Soldats | 5 |
| Fermiers | 5 |

### Territoires de depart
2 territoires dans la region Centre (voir territories-bible.md)

### Comportement IA recommande
- Priorite : equilibre entre economie et militaire
- Cible : utiliser le mimetisme de maniere optimale selon le contexte
- Diplomatie : flexible, s'adapte a la situation
- Construction : equilibree

### Texte de presentation
Les Cameleons n'ont pas de visage propre, ils portent celui de leurs ennemis. Aujourd'hui guerriers, demain marchands, apres-demain saboteurs. Nul ne sait ce qu'ils seront au prochain tour.

---

## 6. Faction 5 : L'Ordre du Silence

### Identite

| Champ | Valeur |
|-------|--------|
| **Nom complet** | L'Ordre du Silence |
| **Nom court** | Silence |
| **Code** | `ordre_silence` |
| **Couleur principale** | #2C3E50 (Bleu sombre) |
| **Couleur secondaire** | #34495E (Gris bleu) |
| **Symbole** | Doigt sur les levres |
| **Devise** | Dans l'ombre, nous regnons. |

### Philosophie
L'Ordre du Silence ne combat pas frontalement. Il affaiblit, sape, destabilise. Quand l'ennemi s'effondre de l'interieur, la conquete n'est qu'une formalite.

### Style de jeu
Perturbateur et strategique. Le joueur Silence doit utiliser son sabotage pour affaiblir les adversaires avant de frapper. Le timing est crucial.

### Pouvoir special : Sabotage

| Propriete | Valeur |
|-----------|--------|
| **Type** | Actif avec cooldown |
| **Effet** | -30% de production sur un territoire ennemi cible pendant 2 tours |
| **Cooldown** | 2 tours apres la fin de l'effet |
| **Condition** | Territoire ennemi adjacent a un territoire controle |
| **Activation** | Phase d'action du joueur |

Effets du sabotage :
- La production de nourriture du territoire est reduite de 30%
- La production d'eau du territoire est reduite de 30%
- Les taxes du territoire sont reduites de 30%
- Duree : 2 tours
- Visible par le joueur cible (icone de sabotage sur le territoire)

### Avantage
- Capacite a affaiblir les adversaires sans combat
- Preparation des conquetes
- Destabilisation economique

### Faiblesse
- Croissance de depart lente
- Pas de bonus direct au combat
- Necessite de la patience et de la planification

### Ressources initiales

| Ressource | Quantite |
|-----------|----------|
| Argent | 110 |
| Eau | 25 |
| Nourriture | 25 |
| Habitants | 20 |
| Soldats | 5 |
| Fermiers | 5 |

### Territoires de depart
2 territoires dans la region Sud-Ouest (voir territories-bible.md)

### Comportement IA recommande
- Priorite : sabotage des voisins les plus forts
- Cible : territoire le plus productif de l'adversaire
- Diplomatie : secretive, alliances de convenance
- Construction : equilibree, puits en priorite si eau basse

### Texte de presentation
L'Ordre du Silence agit dans l'ombre. Leurs agents infiltrent, sabotent, detruisent de l'interieur. Quand vous remarquez leur presence, il est deja trop tard.

---

## 7. Donnees structurees (TypeScript)

```typescript
interface FactionDefinition {
  id: string;
  name: string;
  shortName: string;
  colorPrimary: string;
  colorSecondary: string;
  symbol: string;
  motto: string;
  style: 'offensive' | 'opportunist' | 'economic' | 'adaptive' | 'disruptive';
  power: FactionPower;
  startingResources: ResourcePool;
  startingTerritoryRegion: string;
  description: string;
}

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

interface ResourcePool {
  argent: number;
  eau: number;
  nourriture: number;
  habitants: number;
  soldats: number;
  fermiers: number;
}

const FACTIONS: FactionDefinition[] = [
  {
    id: 'lames_acier',
    name: "Les Lames d'Acier",
    shortName: 'Lames',
    colorPrimary: '#C0392B',
    colorSecondary: '#E74C3C',
    symbol: 'sword-crossed',
    motto: 'Par le fer, nous regnons.',
    style: 'offensive',
    power: {
      id: 'frappe_acier',
      name: "Frappe d'Acier",
      type: 'passive',
      description: '+25% de degats en attaque',
      cooldown: 0,
      duration: -1,
      effect: { type: 'attack_bonus', value: 0.25 },
    },
    startingResources: { argent: 100, eau: 30, nourriture: 30, habitants: 20, soldats: 8, fermiers: 5 },
    startingTerritoryRegion: 'nord_ouest',
    description: "Les Lames d'Acier forgent leur destin dans le sang et l'acier.",
  },
  {
    id: 'pillards_crepuscule',
    name: 'Les Pillards du Crepuscule',
    shortName: 'Pillards',
    colorPrimary: '#8E44AD',
    colorSecondary: '#9B59B6',
    symbol: 'crow-mask',
    motto: 'Ce qui est a toi sera bientot a nous.',
    style: 'opportunist',
    power: {
      id: 'razzia',
      name: 'Razzia',
      type: 'passive',
      description: 'Pillage double apres conquete',
      cooldown: 0,
      duration: -1,
      effect: { type: 'loot_multiplier', value: 2.0 },
    },
    startingResources: { argent: 120, eau: 25, nourriture: 25, habitants: 18, soldats: 6, fermiers: 4 },
    startingTerritoryRegion: 'est',
    description: 'Les Pillards du Crepuscule surgissent a la tombee du jour.',
  },
  {
    id: 'guilde_doree',
    name: 'La Guilde Doree',
    shortName: 'Guilde',
    colorPrimary: '#F39C12',
    colorSecondary: '#F1C40F',
    symbol: 'gold-balance',
    motto: "L'or achete tout, meme la victoire.",
    style: 'economic',
    power: {
      id: 'coffres_dores',
      name: 'Coffres Dores',
      type: 'passive',
      description: "+50% de revenus d'argent",
      cooldown: 0,
      duration: -1,
      effect: { type: 'revenue_bonus', value: 0.50 },
    },
    startingResources: { argent: 200, eau: 20, nourriture: 20, habitants: 25, soldats: 4, fermiers: 6 },
    startingTerritoryRegion: 'sud',
    description: "La Guilde Doree ne verse pas le sang, elle verse l'or.",
  },
  {
    id: 'cameleons',
    name: 'Les Cameleons',
    shortName: 'Cameleons',
    colorPrimary: '#27AE60',
    colorSecondary: '#2ECC71',
    symbol: 'chameleon-eye',
    motto: 'Nous sommes ce que vous craignez le plus.',
    style: 'adaptive',
    power: {
      id: 'mimetisme',
      name: 'Mimetisme',
      type: 'active',
      description: 'Copie le pouvoir passif adverse pendant 1 tour',
      cooldown: 3,
      duration: 1,
      effect: { type: 'copy_power', targetFactionId: '' },
    },
    startingResources: { argent: 130, eau: 25, nourriture: 25, habitants: 22, soldats: 5, fermiers: 5 },
    startingTerritoryRegion: 'centre',
    description: "Les Cameleons n'ont pas de visage propre.",
  },
  {
    id: 'ordre_silence',
    name: "L'Ordre du Silence",
    shortName: 'Silence',
    colorPrimary: '#2C3E50',
    colorSecondary: '#34495E',
    symbol: 'silence-finger',
    motto: "Dans l'ombre, nous regnons.",
    style: 'disruptive',
    power: {
      id: 'sabotage',
      name: 'Sabotage',
      type: 'active',
      description: '-30% production territoire ennemi pendant 2 tours',
      cooldown: 2,
      duration: 2,
      effect: { type: 'sabotage', reductionPercent: 0.30, durationTurns: 2 },
    },
    startingResources: { argent: 110, eau: 25, nourriture: 25, habitants: 20, soldats: 5, fermiers: 5 },
    startingTerritoryRegion: 'sud_ouest',
    description: "L'Ordre du Silence agit dans l'ombre.",
  },
];
```

## 8. Equilibrage inter-factions

### Matrice de forces

| Faction | vs Lames | vs Pillards | vs Guilde | vs Cameleons | vs Silence |
|---------|----------|-------------|-----------|--------------|------------|
| Lames | - | Avantage (combat) | Avantage (rush) | Neutre | Leger avantage |
| Pillards | Desavantage | - | Avantage (pillage) | Neutre | Neutre |
| Guilde | Desavantage (debut) | Desavantage (debut) | - | Neutre | Desavantage (sabotage) |
| Cameleons | Neutre | Neutre | Neutre | - | Neutre |
| Silence | Leger desavantage | Neutre | Avantage (sabotage) | Neutre | - |

### Principes d'equilibrage
- Aucune faction ne doit avoir un avantage systematique contre toutes les autres
- Les faiblesses doivent etre compensables par le skill du joueur
- Les pouvoirs actifs (Cameleons, Silence) ont un cooldown pour eviter l'abus
- Les pouvoirs passifs (Lames, Pillards, Guilde) sont plus faibles individuellement mais permanents