# Conquistador (Beta) — Système de cartes d'action

## 1. Vue d'ensemble

Les cartes d'action sont le mécanisme principal d'interaction du joueur pendant la phase d'action. Elles sont affichées en permanence dans la colonne latérale droite du HUD, superposées sur l'image thématique des cartes.

Chaque carte représente une action majeure que le joueur peut effectuer pendant son tour.

## 2. Liste des cartes

### 2.1 Assaut ⚔️

| Propriété | Valeur |
|-----------|--------|
| **Code** | `assault` |
| **Type** | Offensive |
| **Coût** | Aucun (les soldats sont la ressource) |
| **Limite** | 1 par tour |
| **Condition d'activation** | Au moins 1 territoire avec soldats adjacent à un territoire ennemi/neutre ; pas de paix/alliance avec la cible |
| **Effet** | Déclenche un combat entre le territoire source et le territoire cible |
| **Durée** | Résolution immédiate |
| **Feedback visuel** | Animation de combat sur la carte, flash rouge sur les territoires impliqués |
| **Message journal** | Voir `combat-rules.md` pour les messages détaillés |
| **État inactif** | Grisée si aucun assaut possible (pas de soldats adjacents à un ennemi, ou déjà utilisée) |

**Processus d'utilisation :**
1. Le joueur clique sur la carte Assaut
2. L'UI passe en mode sélection : les territoires source valides sont surlignés
3. Le joueur sélectionne le territoire source
4. Les territoires cibles valides (adjacents, ennemis/neutres) sont surlignés
5. Le joueur sélectionne la cible
6. Confirmation de l'attaque
7. Résolution du combat (phase 5)

### 2.2 Production 🌾

| Propriété | Valeur |
|-----------|--------|
| **Code** | `production` |
| **Type** | Économique |
| **Coût** | Aucun |
| **Limite** | 1 par tour |
| **Condition d'activation** | Au moins 1 territoire avec une ferme et des fermiers |
| **Effet** | +50% de production de nourriture sur le territoire ciblé ce tour |
| **Durée** | Tour en cours uniquement |
| **Feedback visuel** | Icône de bonus vert sur le territoire, animation de récolte |
| **Message journal** | "🌾 [Faction] active un bonus de production sur [Territoire] (+50%)" |
| **État inactif** | Grisée si aucun territoire avec ferme et fermiers, ou déjà utilisée |

**Processus d'utilisation :**
1. Le joueur clique sur la carte Production
2. Les territoires avec ferme + fermiers sont surlignés
3. Le joueur sélectionne le territoire cible
4. Le bonus est appliqué immédiatement
5. La production supplémentaire est ajoutée aux ressources

### 2.3 Échange 🔄

| Propriété | Valeur |
|-----------|--------|
| **Code** | `exchange` |
| **Type** | Commerce |
| **Coût** | Les ressources échangées |
| **Limite** | Illimité (tant qu'il y a des partenaires et des ressources) |
| **Condition d'activation** | Au moins 1 autre faction non en guerre ; ressources disponibles |
| **Effet** | Ouvre l'interface d'échange pour proposer un commerce |
| **Durée** | Résolution immédiate |
| **Feedback visuel** | Overlay d'échange avec sélecteurs de ressources |
| **Message journal** | "🔄 [Faction] échange X [ressource] contre Y [ressource] avec [Faction]" |
| **État inactif** | Grisée si toutes les factions sont en guerre avec le joueur |

**Processus d'utilisation :**
1. Le joueur clique sur la carte Échange
2. Sélection de la faction partenaire (non en guerre)
3. Composition de l'offre : quantité + type de ressource offerte
4. Composition de la demande : quantité + type de ressource demandée
5. Envoi de la proposition
6. L'autre joueur accepte ou refuse
7. Si accepté : transfert immédiat des ressources

### 2.4 Alliance 🤝

| Propriété | Valeur |
|-----------|--------|
| **Code** | `alliance` |
| **Type** | Diplomatique |
| **Coût** | Aucun |
| **Limite** | Illimité |
| **Condition d'activation** | Faction cible en état Neutre ou Paix ; pas d'alliance déjà active |
| **Effet** | Propose une alliance de 5 tours à la faction cible |
| **Durée** | 5 tours si acceptée |
| **Feedback visuel** | Icône d'alliance sur les deux factions, lien visuel sur la carte |
| **Message journal** | "🤝 [Faction] propose une alliance à [Faction]" puis "✅ Alliance acceptée" ou "❌ Alliance refusée" |
| **État inactif** | Grisée si aucune faction éligible |

### 2.5 Paix ☮️

| Propriété | Valeur |
|-----------|--------|
| **Code** | `peace` |
| **Type** | Diplomatique |
| **Coût** | Aucun |
| **Limite** | Illimité |
| **Condition d'activation** | Faction cible en état Neutre ou En guerre ; pas de paix déjà active |
| **Effet** | Propose un cessez-le-feu de 3 tours |
| **Durée** | 3 tours si acceptée |
| **Feedback visuel** | Icône de paix, changement de couleur de la relation |
| **Message journal** | "☮️ [Faction] propose la paix à [Faction]" puis résultat |
| **État inactif** | Grisée si aucune faction éligible |

### 2.6 Fin de tour ⏭️

| Propriété | Valeur |
|-----------|--------|
| **Code** | `end_turn` |
| **Type** | Système |
| **Coût** | Aucun |
| **Limite** | 1 (termine le tour) |
| **Condition d'activation** | Toujours active |
| **Effet** | Passe à la phase de résolution puis au joueur suivant |
| **Durée** | Immédiat |
| **Feedback visuel** | Transition de fin de tour, animation de passage |
| **Message journal** | "[Faction] termine son tour." |
| **État inactif** | Jamais inactive |

## 3. Disposition dans le HUD

Les cartes sont disposées verticalement dans la colonne droite du HUD :

```
┌─────────────────┐
│    ⚔️ ASSAUT    │  ← Position 1 (haut)
├─────────────────┤
│  🌾 PRODUCTION  │  ← Position 2
├─────────────────┤
│   🔄 ÉCHANGE    │  ← Position 3
├─────────────────┤
│   🤝 ALLIANCE   │  ← Position 4
├─────────────────┤
│     ☮️ PAIX     │  ← Position 5
├─────────────────┤
│  ⏭️ FIN DE TOUR │  ← Position 6 (bas)
└─────────────────┘
```

## 4. Intégration avec les images de thème

### Principe
L'image JPG des cartes d'action du thème actif sert de fond visuel à la colonne de cartes. Les zones cliquables sont des éléments HTML transparents positionnés par-dessus l'image.

### Mapping
```typescript
interface CardZone {
  cardId: string;
  x: number;      // Position X relative (%)
  y: number;      // Position Y relative (%)
  width: number;  // Largeur relative (%)
  height: number; // Hauteur relative (%)
}

const defaultCardZones: CardZone[] = [
  { cardId: 'assault',    x: 5, y: 2,  width: 90, height: 14 },
  { cardId: 'production', x: 5, y: 18, width: 90, height: 14 },
  { cardId: 'exchange',   x: 5, y: 34, width: 90, height: 14 },
  { cardId: 'alliance',   x: 5, y: 50, width: 90, height: 14 },
  { cardId: 'peace',      x: 5, y: 66, width: 90, height: 14 },
  { cardId: 'end_turn',   x: 5, y: 82, width: 90, height: 14 },
];
```

## 5. États visuels des cartes

| État | Apparence | Interaction |
|------|-----------|-------------|
| **Disponible** | Opacité 100%, bordure lumineuse | Cliquable, tooltip d'aide |
| **Indisponible** | Opacité 40%, grisée | Non cliquable, tooltip expliquant pourquoi |
| **Survolée** | Légère élévation, lueur | Tooltip détaillé |
| **Sélectionnée** | Bordure dorée, pulsation | En cours d'utilisation |
| **Utilisée** | Opacité 30%, marquée "✓" | Non cliquable ce tour |

## 6. Données TypeScript

```typescript
interface ActionCard {
  id: string;
  name: string;
  nameShort: string;
  type: 'offensive' | 'economic' | 'diplomatic' | 'system';
  icon: string;
  description: string;
  maxUsesPerTurn: number;
  usesThisTurn: number;
  isAvailable: boolean;
  unavailableReason?: string;
}

const ACTION_CARDS: ActionCard[] = [
  {
    id: 'assault',
    name: 'Assaut',
    nameShort: 'Assaut',
    type: 'offensive',
    icon: '⚔️',
    description: 'Lancer une attaque sur un territoire adjacent ennemi ou neutre.',
    maxUsesPerTurn: 1,
    usesThisTurn: 0,
    isAvailable: true,
  },
  {
    id: 'production',
    name: 'Bonus de Production',
    nameShort: 'Production',
    type: 'economic',
    icon: '🌾',
    description: '+50% de production de nourriture sur un territoire avec ferme ce tour.',
    maxUsesPerTurn: 1,
    usesThisTurn: 0,
    isAvailable: true,
  },
  {
    id: 'exchange',
    name: 'Échange Commercial',
    nameShort: 'Échange',
    type: 'diplomatic',
    icon: '🔄',
    description: 'Proposer un échange de ressources à une autre faction.',
    maxUsesPerTurn: 99,
    usesThisTurn: 0,
    isAvailable: true,
  },
  {
    id: 'alliance',
    name: 'Proposition d\'Alliance',
    nameShort: 'Alliance',
    type: 'diplomatic',
    icon: '🤝',
    description: 'Proposer une alliance de 5 tours à une faction.',
    maxUsesPerTurn: 99,
    usesThisTurn: 0,
    isAvailable: true,
  },
  {
    id: 'peace',
    name: 'Proposition de Paix',
    nameShort: 'Paix',
    type: 'diplomatic',
    icon: '☮️',
    description: 'Proposer un cessez-le-feu de 3 tours.',
    maxUsesPerTurn: 99,
    usesThisTurn: 0,
    isAvailable: true,
  },
  {
    id: 'end_turn',
    name: 'Fin de Tour',
    nameShort: 'Fin',
    type: 'system',
    icon: '⏭️',
    description: 'Terminer votre tour et passer au joueur suivant.',
    maxUsesPerTurn: 1,
    usesThisTurn: 0,
    isAvailable: true,
  },
];
```