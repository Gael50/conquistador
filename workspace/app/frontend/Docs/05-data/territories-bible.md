# Conquistador (Beta) — Bible des territoires

## 1. Vue d'ensemble

La carte de jeu contient 20 territoires repartis en 5 regions. Chaque territoire possede des proprietes uniques qui influencent la strategie. Les adjacences definissent les routes de deplacement et d'attaque.

## 2. Regions

| Region | Territoires | Faction de depart |
|--------|-------------|-------------------|
| Nord-Ouest | T01-T04 | Les Lames d'Acier |
| Est | T05-T08 | Les Pillards du Crepuscule |
| Sud | T09-T12 | La Guilde Doree |
| Centre | T13-T16 | Les Cameleons |
| Sud-Ouest | T17-T20 | L'Ordre du Silence |

## 3. Liste complete des territoires

### T01 - Forteresse de Fer

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t01` |
| **Nom** | Forteresse de Fer |
| **Region** | Nord-Ouest |
| **Type** | Montagne |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 18 |
| **Bonus defensif terrain** | +30% |
| **Valeur strategique** | Elevee (position defensive) |
| **Depart** | Lames d'Acier (capitale) |
| **Batiments initiaux** | Capitale, Camp militaire |
| **Voisins** | T02, T03, T13 |
| **Description** | Citadelle imprenable perchee dans les montagnes du nord. |

### T02 - Plaines du Nord

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t02` |
| **Nom** | Plaines du Nord |
| **Region** | Nord-Ouest |
| **Type** | Plaine |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 22 |
| **Bonus defensif terrain** | +0% |
| **Valeur strategique** | Moyenne (bonne capacite) |
| **Depart** | Lames d'Acier |
| **Batiments initiaux** | Ferme |
| **Voisins** | T01, T04, T05, T13 |
| **Description** | Vastes plaines fertiles au nord du continent. |

### T03 - Col des Vents

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t03` |
| **Nom** | Col des Vents |
| **Region** | Nord-Ouest |
| **Type** | Montagne |
| **Sources d'eau** | 0 |
| **Capacite habitants** | 12 |
| **Bonus defensif terrain** | +30% |
| **Valeur strategique** | Moyenne (verrou defensif) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T01, T17, T14 |
| **Description** | Passage etroit entre les montagnes, battu par les vents. |

### T04 - Foret Brumeuse

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t04` |
| **Nom** | Foret Brumeuse |
| **Region** | Nord-Ouest |
| **Type** | Foret |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 16 |
| **Bonus defensif terrain** | +15% |
| **Valeur strategique** | Moyenne |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T02, T05, T14 |
| **Description** | Foret dense enveloppee d'une brume perpetuelle. |

### T05 - Citadelle des Ombres

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t05` |
| **Nom** | Citadelle des Ombres |
| **Region** | Est |
| **Type** | Foret |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 18 |
| **Bonus defensif terrain** | +15% |
| **Valeur strategique** | Elevee (position centrale est) |
| **Depart** | Pillards du Crepuscule (capitale) |
| **Batiments initiaux** | Capitale, Camp militaire |
| **Voisins** | T02, T04, T06, T14, T15 |
| **Description** | Forteresse cachee au coeur de la foret orientale. |

### T06 - Cote des Epaves

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t06` |
| **Nom** | Cote des Epaves |
| **Region** | Est |
| **Type** | Cote |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 20 |
| **Bonus defensif terrain** | +5% |
| **Valeur strategique** | Elevee (eau abondante) |
| **Depart** | Pillards du Crepuscule |
| **Batiments initiaux** | Ferme |
| **Voisins** | T05, T07, T15 |
| **Description** | Littoral jonche d'epaves, riche en ressources marines. |

### T07 - Marais Putrides

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t07` |
| **Nom** | Marais Putrides |
| **Region** | Est |
| **Type** | Marais |
| **Sources d'eau** | 3 |
| **Capacite habitants** | 10 |
| **Bonus defensif terrain** | +25% |
| **Valeur strategique** | Faible (capacite limitee) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T06, T08, T12, T16 |
| **Description** | Marecages dangereux, difficiles a traverser. |

### T08 - Falaises de l'Aurore

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t08` |
| **Nom** | Falaises de l'Aurore |
| **Region** | Est |
| **Type** | Montagne |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 14 |
| **Bonus defensif terrain** | +30% |
| **Valeur strategique** | Moyenne (defense naturelle) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T07, T12 |
| **Description** | Falaises abruptes face a l'est, baignees par la lumiere de l'aube. |

### T09 - Port Dore

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t09` |
| **Nom** | Port Dore |
| **Region** | Sud |
| **Type** | Cote |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 24 |
| **Bonus defensif terrain** | +5% |
| **Valeur strategique** | Tres elevee (meilleure capacite) |
| **Depart** | Guilde Doree (capitale) |
| **Batiments initiaux** | Capitale, Marche |
| **Voisins** | T10, T11, T16 |
| **Description** | Port prospere, coeur commercial du sud. |

### T10 - Oasis du Marchand

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t10` |
| **Nom** | Oasis du Marchand |
| **Region** | Sud |
| **Type** | Desert |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 16 |
| **Bonus defensif terrain** | +10% |
| **Valeur strategique** | Elevee (eau en desert) |
| **Depart** | Guilde Doree |
| **Batiments initiaux** | Ferme |
| **Voisins** | T09, T11, T16, T19 |
| **Description** | Oasis luxuriante au milieu du desert, carrefour commercial. |

### T11 - Desert des Sables Rouges

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t11` |
| **Nom** | Desert des Sables Rouges |
| **Region** | Sud |
| **Type** | Desert |
| **Sources d'eau** | 0 |
| **Capacite habitants** | 14 |
| **Bonus defensif terrain** | +10% |
| **Valeur strategique** | Faible (pas d'eau) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T09, T10, T12 |
| **Description** | Etendue aride de sable rouge, hostile a toute vie. |

### T12 - Ruines du Sud

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t12` |
| **Nom** | Ruines du Sud |
| **Region** | Sud |
| **Type** | Plaine |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 18 |
| **Bonus defensif terrain** | +0% |
| **Valeur strategique** | Moyenne |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T07, T08, T11, T16 |
| **Description** | Vestiges d'une civilisation ancienne, terrain ouvert. |

### T13 - Carrefour Central

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t13` |
| **Nom** | Carrefour Central |
| **Region** | Centre |
| **Type** | Plaine |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 22 |
| **Bonus defensif terrain** | +0% |
| **Valeur strategique** | Tres elevee (hub central) |
| **Depart** | Cameleons (capitale) |
| **Batiments initiaux** | Capitale, Ferme |
| **Voisins** | T01, T02, T14, T15, T17 |
| **Description** | Point nevralgique au centre du continent, croisement de toutes les routes. |

### T14 - Vallee des Echos

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t14` |
| **Nom** | Vallee des Echos |
| **Region** | Centre |
| **Type** | Foret |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 16 |
| **Bonus defensif terrain** | +15% |
| **Valeur strategique** | Moyenne |
| **Depart** | Cameleons |
| **Batiments initiaux** | Camp militaire |
| **Voisins** | T03, T04, T05, T13, T18 |
| **Description** | Vallee boisee ou chaque son resonne etrangement. |

### T15 - Collines Verdoyantes

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t15` |
| **Nom** | Collines Verdoyantes |
| **Region** | Centre |
| **Type** | Plaine |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 20 |
| **Bonus defensif terrain** | +0% |
| **Valeur strategique** | Elevee (bonne capacite, eau) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T05, T06, T13, T16 |
| **Description** | Douces collines couvertes de vegetation, terres fertiles. |

### T16 - Lac Miroir

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t16` |
| **Nom** | Lac Miroir |
| **Region** | Centre |
| **Type** | Cote |
| **Sources d'eau** | 3 |
| **Capacite habitants** | 18 |
| **Bonus defensif terrain** | +5% |
| **Valeur strategique** | Tres elevee (eau maximale) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T07, T09, T10, T12, T15, T19 |
| **Description** | Grand lac aux eaux cristallines, ressource vitale du continent. |

### T17 - Cavernes de l'Ombre

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t17` |
| **Nom** | Cavernes de l'Ombre |
| **Region** | Sud-Ouest |
| **Type** | Montagne |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 16 |
| **Bonus defensif terrain** | +30% |
| **Valeur strategique** | Elevee (tres defensif) |
| **Depart** | Ordre du Silence (capitale) |
| **Batiments initiaux** | Capitale, Camp militaire |
| **Voisins** | T03, T13, T18 |
| **Description** | Reseau de cavernes souterraines, repaire ideal pour les operations secretes. |

### T18 - Lande Desolee

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t18` |
| **Nom** | Lande Desolee |
| **Region** | Sud-Ouest |
| **Type** | Plaine |
| **Sources d'eau** | 1 |
| **Capacite habitants** | 18 |
| **Bonus defensif terrain** | +0% |
| **Valeur strategique** | Moyenne |
| **Depart** | Ordre du Silence |
| **Batiments initiaux** | Ferme |
| **Voisins** | T14, T17, T19 |
| **Description** | Terres grises et venteuses, peu accueillantes mais exploitables. |

### T19 - Gorge du Serpent

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t19` |
| **Nom** | Gorge du Serpent |
| **Region** | Sud-Ouest |
| **Type** | Marais |
| **Sources d'eau** | 2 |
| **Capacite habitants** | 12 |
| **Bonus defensif terrain** | +25% |
| **Valeur strategique** | Moyenne (passage strategique) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T10, T16, T18, T20 |
| **Description** | Gorge sinueuse et marecageuse, passage dangereux vers le sud. |

### T20 - Pic du Desespoir

| Propriete | Valeur |
|-----------|--------|
| **ID** | `t20` |
| **Nom** | Pic du Desespoir |
| **Region** | Sud-Ouest |
| **Type** | Montagne |
| **Sources d'eau** | 0 |
| **Capacite habitants** | 10 |
| **Bonus defensif terrain** | +30% |
| **Valeur strategique** | Faible (isole, pas d'eau) |
| **Depart** | Neutre |
| **Batiments initiaux** | Aucun |
| **Voisins** | T19 |
| **Description** | Sommet isole et inhospitalier, dernier refuge des desesperes. |

## 4. Tableau des adjacences

```
T01 -- T02, T03, T13
T02 -- T01, T04, T05, T13
T03 -- T01, T17, T14
T04 -- T02, T05, T14
T05 -- T02, T04, T06, T14, T15
T06 -- T05, T07, T15
T07 -- T06, T08, T12, T16
T08 -- T07, T12
T09 -- T10, T11, T16
T10 -- T09, T11, T16, T19
T11 -- T09, T10, T12
T12 -- T07, T08, T11, T16
T13 -- T01, T02, T14, T15, T17
T14 -- T03, T04, T05, T13, T18
T15 -- T05, T06, T13, T16
T16 -- T07, T09, T10, T12, T15, T19
T17 -- T03, T13, T18
T18 -- T14, T17, T19
T19 -- T10, T16, T18, T20
T20 -- T19
```

## 5. Repartition de depart

| Faction | Territoires de depart | Territoires neutres adjacents |
|---------|----------------------|-------------------------------|
| Lames d'Acier | T01 (capitale), T02 | T03, T04, T05, T13 |
| Pillards du Crepuscule | T05 (capitale), T06 | T02, T04, T07, T14, T15 |
| Guilde Doree | T09 (capitale), T10 | T11, T16, T19 |
| Cameleons | T13 (capitale), T14 | T01, T02, T03, T04, T05, T15, T17, T18 |
| Ordre du Silence | T17 (capitale), T18 | T03, T13, T14, T19 |

Note : Les Cameleons au centre ont le plus de voisins neutres mais sont aussi les plus exposes.

## 6. Donnees structurees (TypeScript)

```typescript
interface TerritoryDefinition {
  id: string;
  name: string;
  region: string;
  type: 'plaine' | 'montagne' | 'foret' | 'cote' | 'desert' | 'marais';
  waterSources: number;
  maxHabitants: number;
  defenseBonus: number;
  strategicValue: 'faible' | 'moyenne' | 'elevee' | 'tres_elevee';
  startingOwner: string | null;
  isCapital: boolean;
  startingBuildings: string[];
  neighbors: string[];
  description: string;
  position: { x: number; y: number };
}

const TERRITORIES: TerritoryDefinition[] = [
  {
    id: 't01', name: 'Forteresse de Fer', region: 'nord_ouest',
    type: 'montagne', waterSources: 1, maxHabitants: 18, defenseBonus: 0.30,
    strategicValue: 'elevee', startingOwner: 'lames_acier', isCapital: true,
    startingBuildings: ['capitale', 'camp_militaire'],
    neighbors: ['t02', 't03', 't13'],
    description: 'Citadelle imprenable perchee dans les montagnes du nord.',
    position: { x: 15, y: 10 },
  },
  {
    id: 't02', name: 'Plaines du Nord', region: 'nord_ouest',
    type: 'plaine', waterSources: 2, maxHabitants: 22, defenseBonus: 0.00,
    strategicValue: 'moyenne', startingOwner: 'lames_acier', isCapital: false,
    startingBuildings: ['ferme'],
    neighbors: ['t01', 't04', 't05', 't13'],
    description: 'Vastes plaines fertiles au nord du continent.',
    position: { x: 30, y: 8 },
  },
  {
    id: 't03', name: 'Col des Vents', region: 'nord_ouest',
    type: 'montagne', waterSources: 0, maxHabitants: 12, defenseBonus: 0.30,
    strategicValue: 'moyenne', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t01', 't17', 't14'],
    description: 'Passage etroit entre les montagnes, battu par les vents.',
    position: { x: 10, y: 30 },
  },
  {
    id: 't04', name: 'Foret Brumeuse', region: 'nord_ouest',
    type: 'foret', waterSources: 1, maxHabitants: 16, defenseBonus: 0.15,
    strategicValue: 'moyenne', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t02', 't05', 't14'],
    description: 'Foret dense enveloppee d une brume perpetuelle.',
    position: { x: 35, y: 22 },
  },
  {
    id: 't05', name: 'Citadelle des Ombres', region: 'est',
    type: 'foret', waterSources: 1, maxHabitants: 18, defenseBonus: 0.15,
    strategicValue: 'elevee', startingOwner: 'pillards_crepuscule', isCapital: true,
    startingBuildings: ['capitale', 'camp_militaire'],
    neighbors: ['t02', 't04', 't06', 't14', 't15'],
    description: 'Forteresse cachee au coeur de la foret orientale.',
    position: { x: 55, y: 15 },
  },
  {
    id: 't06', name: 'Cote des Epaves', region: 'est',
    type: 'cote', waterSources: 2, maxHabitants: 20, defenseBonus: 0.05,
    strategicValue: 'elevee', startingOwner: 'pillards_crepuscule', isCapital: false,
    startingBuildings: ['ferme'],
    neighbors: ['t05', 't07', 't15'],
    description: 'Littoral jonche d epaves, riche en ressources marines.',
    position: { x: 75, y: 12 },
  },
  {
    id: 't07', name: 'Marais Putrides', region: 'est',
    type: 'marais', waterSources: 3, maxHabitants: 10, defenseBonus: 0.25,
    strategicValue: 'faible', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t06', 't08', 't12', 't16'],
    description: 'Marecages dangereux, difficiles a traverser.',
    position: { x: 80, y: 35 },
  },
  {
    id: 't08', name: "Falaises de l'Aurore", region: 'est',
    type: 'montagne', waterSources: 1, maxHabitants: 14, defenseBonus: 0.30,
    strategicValue: 'moyenne', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t07', 't12'],
    description: 'Falaises abruptes face a l est.',
    position: { x: 90, y: 45 },
  },
  {
    id: 't09', name: 'Port Dore', region: 'sud',
    type: 'cote', waterSources: 2, maxHabitants: 24, defenseBonus: 0.05,
    strategicValue: 'tres_elevee', startingOwner: 'guilde_doree', isCapital: true,
    startingBuildings: ['capitale', 'marche'],
    neighbors: ['t10', 't11', 't16'],
    description: 'Port prospere, coeur commercial du sud.',
    position: { x: 60, y: 75 },
  },
  {
    id: 't10', name: 'Oasis du Marchand', region: 'sud',
    type: 'desert', waterSources: 2, maxHabitants: 16, defenseBonus: 0.10,
    strategicValue: 'elevee', startingOwner: 'guilde_doree', isCapital: false,
    startingBuildings: ['ferme'],
    neighbors: ['t09', 't11', 't16', 't19'],
    description: 'Oasis luxuriante au milieu du desert.',
    position: { x: 50, y: 85 },
  },
  {
    id: 't11', name: 'Desert des Sables Rouges', region: 'sud',
    type: 'desert', waterSources: 0, maxHabitants: 14, defenseBonus: 0.10,
    strategicValue: 'faible', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t09', 't10', 't12'],
    description: 'Etendue aride de sable rouge.',
    position: { x: 70, y: 85 },
  },
  {
    id: 't12', name: 'Ruines du Sud', region: 'sud',
    type: 'plaine', waterSources: 1, maxHabitants: 18, defenseBonus: 0.00,
    strategicValue: 'moyenne', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t07', 't08', 't11', 't16'],
    description: 'Vestiges d une civilisation ancienne.',
    position: { x: 80, y: 65 },
  },
  {
    id: 't13', name: 'Carrefour Central', region: 'centre',
    type: 'plaine', waterSources: 2, maxHabitants: 22, defenseBonus: 0.00,
    strategicValue: 'tres_elevee', startingOwner: 'cameleons', isCapital: true,
    startingBuildings: ['capitale', 'ferme'],
    neighbors: ['t01', 't02', 't14', 't15', 't17'],
    description: 'Point nevralgique au centre du continent.',
    position: { x: 35, y: 40 },
  },
  {
    id: 't14', name: 'Vallee des Echos', region: 'centre',
    type: 'foret', waterSources: 1, maxHabitants: 16, defenseBonus: 0.15,
    strategicValue: 'moyenne', startingOwner: 'cameleons', isCapital: false,
    startingBuildings: ['camp_militaire'],
    neighbors: ['t03', 't04', 't05', 't13', 't18'],
    description: 'Vallee boisee ou chaque son resonne etrangement.',
    position: { x: 28, y: 30 },
  },
  {
    id: 't15', name: 'Collines Verdoyantes', region: 'centre',
    type: 'plaine', waterSources: 2, maxHabitants: 20, defenseBonus: 0.00,
    strategicValue: 'elevee', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t05', 't06', 't13', 't16'],
    description: 'Douces collines couvertes de vegetation.',
    position: { x: 50, y: 35 },
  },
  {
    id: 't16', name: 'Lac Miroir', region: 'centre',
    type: 'cote', waterSources: 3, maxHabitants: 18, defenseBonus: 0.05,
    strategicValue: 'tres_elevee', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t07', 't09', 't10', 't12', 't15', 't19'],
    description: 'Grand lac aux eaux cristallines.',
    position: { x: 60, y: 55 },
  },
  {
    id: 't17', name: "Cavernes de l'Ombre", region: 'sud_ouest',
    type: 'montagne', waterSources: 1, maxHabitants: 16, defenseBonus: 0.30,
    strategicValue: 'elevee', startingOwner: 'ordre_silence', isCapital: true,
    startingBuildings: ['capitale', 'camp_militaire'],
    neighbors: ['t03', 't13', 't18'],
    description: 'Reseau de cavernes souterraines.',
    position: { x: 15, y: 50 },
  },
  {
    id: 't18', name: 'Lande Desolee', region: 'sud_ouest',
    type: 'plaine', waterSources: 1, maxHabitants: 18, defenseBonus: 0.00,
    strategicValue: 'moyenne', startingOwner: 'ordre_silence', isCapital: false,
    startingBuildings: ['ferme'],
    neighbors: ['t14', 't17', 't19'],
    description: 'Terres grises et venteuses.',
    position: { x: 20, y: 65 },
  },
  {
    id: 't19', name: 'Gorge du Serpent', region: 'sud_ouest',
    type: 'marais', waterSources: 2, maxHabitants: 12, defenseBonus: 0.25,
    strategicValue: 'moyenne', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t10', 't16', 't18', 't20'],
    description: 'Gorge sinueuse et marecageuse.',
    position: { x: 35, y: 78 },
  },
  {
    id: 't20', name: 'Pic du Desespoir', region: 'sud_ouest',
    type: 'montagne', waterSources: 0, maxHabitants: 10, defenseBonus: 0.30,
    strategicValue: 'faible', startingOwner: null, isCapital: false,
    startingBuildings: [],
    neighbors: ['t19'],
    description: 'Sommet isole et inhospitalier.',
    position: { x: 25, y: 90 },
  },
];
```

## 7. Statistiques globales

| Statistique | Valeur |
|-------------|--------|
| Total territoires | 20 |
| Territoires de depart (factions) | 10 (2 par faction) |
| Territoires neutres | 10 |
| Sources d'eau totales | 27 |
| Capacite habitants totale | 338 |
| Types : Plaine | 7 |
| Types : Montagne | 6 |
| Types : Foret | 3 |
| Types : Cote | 3 |
| Types : Desert | 2 |
| Types : Marais | 2 |