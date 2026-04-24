# Conquistador (Beta) — Système de bâtiments

## 1. Principes

- Chaque territoire peut accueillir des bâtiments
- La construction coûte de l'argent et prend effet immédiatement
- Limite : **1 construction par tour** par joueur
- Chaque type de bâtiment est limité à **1 par territoire** (sauf mention contraire)
- Les bâtiments survivent au changement de propriétaire (conquête)
- Les bâtiments ne peuvent pas être détruits volontairement (sauf pouvoir spécial)

## 2. Liste des bâtiments

### 2.1 Capitale 🏰

| Propriété | Valeur |
|-----------|--------|
| **Code** | `capitale` |
| **Coût** | — (attribué au départ) |
| **Constructible** | Non (1 par faction, pré-placé) |
| **Effet** | Centre de commandement. +2 capacité d'habitants sur le territoire. +10% bonus défensif. |
| **Capacité** | — |
| **Limite** | 1 par faction (non déplaçable) |
| **Perte** | Si le territoire de la capitale est conquis, la capitale passe au conquérant. La faction perd son bonus mais n'est pas éliminée tant qu'elle possède d'autres territoires. |

**Règles spéciales :**
- La capitale est le territoire de départ principal de chaque faction
- Elle ne peut pas être construite ni déplacée
- Sa perte est un événement majeur journalisé

### 2.2 Ferme 🌾

| Propriété | Valeur |
|-----------|--------|
| **Code** | `ferme` |
| **Coût** | 50 argent |
| **Constructible** | Oui |
| **Effet** | Permet l'assignation de fermiers sur le territoire |
| **Capacité** | 10 fermiers maximum |
| **Limite** | 1 par territoire |
| **Production** | Chaque fermier assigné produit 2 nourriture/tour |

**Conditions de construction :**
- Territoire contrôlé
- Pas de ferme déjà présente
- 50 argent disponibles
- Construction restante ce tour (1 max)

### 2.3 Camp militaire ⚔️

| Propriété | Valeur |
|-----------|--------|
| **Code** | `camp_militaire` |
| **Coût** | 80 argent |
| **Constructible** | Oui |
| **Effet** | Permet le recrutement de soldats sur le territoire |
| **Capacité** | 15 soldats maximum |
| **Limite** | 1 par territoire |
| **Recrutement** | Habitants → Soldats au coût de 10 argent/soldat |

**Conditions de construction :**
- Territoire contrôlé
- Pas de camp militaire déjà présent
- 80 argent disponibles
- Construction restante ce tour

### 2.4 Fortification 🛡️

| Propriété | Valeur |
|-----------|--------|
| **Code** | `fortification` |
| **Coût** | 60 argent |
| **Constructible** | Oui |
| **Effet** | +20% bonus défensif sur le territoire |
| **Capacité** | — |
| **Limite** | 1 par territoire |
| **Cumul** | Se cumule avec le bonus de terrain et le bonus de capitale |

### 2.5 Marché 💰

| Propriété | Valeur |
|-----------|--------|
| **Code** | `marche` |
| **Coût** | 70 argent |
| **Constructible** | Oui |
| **Effet** | +25% revenus d'argent du territoire |
| **Capacité** | — |
| **Limite** | 1 par territoire |
| **Cumul** | Se cumule avec le bonus de faction (Guilde Dorée) |

### 2.6 Puits 💧

| Propriété | Valeur |
|-----------|--------|
| **Code** | `puits` |
| **Coût** | 40 argent |
| **Constructible** | Oui |
| **Effet** | +3 eau par tour sur le territoire |
| **Capacité** | — |
| **Limite** | 1 par territoire |

## 3. Tableau récapitulatif

| Bâtiment | Code | Coût | Effet principal | Capacité | Limite |
|----------|------|------|-----------------|----------|--------|
| Capitale | `capitale` | — | +2 hab, +10% déf | — | 1/faction |
| Ferme | `ferme` | 50 | Fermiers → Nourriture | 10 fermiers | 1/territoire |
| Camp militaire | `camp_militaire` | 80 | Habitants → Soldats | 15 soldats | 1/territoire |
| Fortification | `fortification` | 60 | +20% défense | — | 1/territoire |
| Marché | `marche` | 70 | +25% argent | — | 1/territoire |
| Puits | `puits` | 40 | +3 eau/tour | — | 1/territoire |

## 4. Priorité de construction (recommandation IA)

| Priorité | Situation | Bâtiment recommandé |
|----------|-----------|---------------------|
| 1 | Pas de nourriture | Ferme |
| 2 | Pas de soldats | Camp militaire |
| 3 | Pénurie d'eau | Puits |
| 4 | Territoire frontalier | Fortification |
| 5 | Économie stable | Marché |

## 5. Données TypeScript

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

const BUILDINGS: Record<string, BuildingDefinition> = {
  capitale: {
    id: 'capitale',
    name: 'Capitale',
    icon: '🏰',
    cost: 0,
    constructible: false,
    effect: '+2 capacité habitants, +10% défense',
    capacity: 2,
    capacityType: 'habitants',
    defenseBonus: 0.10,
    limitPerTerritory: 1,
  },
  ferme: {
    id: 'ferme',
    name: 'Ferme',
    icon: '🌾',
    cost: 50,
    constructible: true,
    effect: 'Permet l\'assignation de fermiers (max 10)',
    capacity: 10,
    capacityType: 'fermiers',
    limitPerTerritory: 1,
  },
  camp_militaire: {
    id: 'camp_militaire',
    name: 'Camp militaire',
    icon: '⚔️',
    cost: 80,
    constructible: true,
    effect: 'Permet le recrutement de soldats (max 15)',
    capacity: 15,
    capacityType: 'soldats',
    limitPerTerritory: 1,
  },
  fortification: {
    id: 'fortification',
    name: 'Fortification',
    icon: '🛡️',
    cost: 60,
    constructible: true,
    effect: '+20% défense du territoire',
    defenseBonus: 0.20,
    limitPerTerritory: 1,
  },
  marche: {
    id: 'marche',
    name: 'Marché',
    icon: '💰',
    cost: 70,
    constructible: true,
    effect: '+25% revenus d\'argent du territoire',
    revenueBonus: 0.25,
    limitPerTerritory: 1,
  },
  puits: {
    id: 'puits',
    name: 'Puits',
    icon: '💧',
    cost: 40,
    constructible: true,
    effect: '+3 eau par tour',
    waterBonus: 3,
    limitPerTerritory: 1,
  },
};
```

## 6. Affichage UI

### Dans le panneau d'information du territoire
- Liste des bâtiments présents avec icône et nom
- Bouton "Construire" si construction possible
- Menu déroulant des bâtiments constructibles avec coût

### Sur la carte
- Icônes miniatures des bâtiments sur chaque territoire
- Taille proportionnelle à l'importance du bâtiment
- Capitale : icône plus grande et distinctive