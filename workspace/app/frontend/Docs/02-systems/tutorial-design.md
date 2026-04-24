# Conquistador (Beta) — Design du tutoriel interactif

## 1. Principes

### 1.1 Objectifs
- Enseigner les mecaniques de base en 10-15 minutes
- Ne jamais bloquer le joueur
- Permettre de skipper et de rejouer
- Utiliser le jeu reel (pas un mode separe)

### 1.2 Regles
- Le tutoriel est une partie simplifiee avec overlay pedagogique
- Configuration fixe : 1 joueur humain + 1 IA facile, 2 factions, 5 territoires
- Chaque etape surligne un element de l'UI et affiche un message
- Le joueur doit effectuer l'action demandee pour progresser
- Un bouton "Passer" est toujours visible
- Le tutoriel est rejouable depuis le menu Options

## 2. Configuration de la partie tutoriel

```typescript
const TUTORIAL_CONFIG: GameConfig = {
  mode: 'solo',
  difficulty: 'easy',
  themeId: 'medieval',
  maxPlayers: 2,
  mapId: 'tutorial_map',
  victory: {
    dominationPercent: 0.6,
    dominationTurns: 3,
    collapseNoSoldiersTurns: 3,
    collapseNoTerritoryInstant: true,
  },
};

const TUTORIAL_MAP = {
  territories: [
    { id: 'tuto_01', name: 'Votre Citadelle', type: 'plaine', owner: 'player' },
    { id: 'tuto_02', name: 'Plaines Fertiles', type: 'plaine', owner: 'player' },
    { id: 'tuto_03', name: 'Terre Neutre', type: 'foret', owner: null },
    { id: 'tuto_04', name: 'Camp Ennemi', type: 'plaine', owner: 'ai' },
    { id: 'tuto_05', name: 'Forteresse IA', type: 'montagne', owner: 'ai' },
  ],
  adjacencies: [
    ['tuto_01', 'tuto_02'],
    ['tuto_02', 'tuto_03'],
    ['tuto_03', 'tuto_04'],
    ['tuto_04', 'tuto_05'],
    ['tuto_01', 'tuto_03'],
  ],
};
```

## 3. Structure d'une etape

```typescript
interface TutorialStep {
  id: number;
  title: string;
  message: string;
  highlightTarget: string;        // Selecteur CSS de l'element a surligner
  highlightType: 'pulse' | 'glow' | 'arrow' | 'box';
  requiredAction: TutorialAction | null;  // null = clic sur "Suivant"
  autoAdvance: boolean;           // Avancer automatiquement apres l'action
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  dimBackground: boolean;         // Assombrir le reste de l'ecran
  allowInteraction: string[];     // Selecteurs des elements interactifs autorises
  onEnter?: () => void;           // Callback a l'entree de l'etape
  onExit?: () => void;            // Callback a la sortie de l'etape
}

type TutorialAction =
  | { type: 'click'; target: string }
  | { type: 'select_territory'; territoryId: string }
  | { type: 'play_card'; cardId: string }
  | { type: 'build'; buildingId: string; territoryId: string }
  | { type: 'recruit'; territoryId: string }
  | { type: 'end_turn' }
  | { type: 'any_action' };
```

## 4. Les 14 etapes du tutoriel

### Etape 1 : Bienvenue

```typescript
{
  id: 1,
  title: 'Bienvenue dans Conquistador !',
  message: 'Vous etes le chef d\'une faction qui cherche a dominer le monde. '
    + 'Ce tutoriel va vous apprendre les bases du jeu en quelques minutes. '
    + 'Cliquez sur "Suivant" pour commencer.',
  highlightTarget: '',
  highlightType: 'box',
  requiredAction: null,
  autoAdvance: false,
  position: 'center',
  dimBackground: true,
  allowInteraction: [],
}
```

### Etape 2 : La carte

```typescript
{
  id: 2,
  title: 'La carte du monde',
  message: 'Voici la carte. Chaque zone coloree est un territoire. '
    + 'Les territoires bleus sont les votres. Les rouges appartiennent a l\'ennemi. '
    + 'Les gris sont neutres.',
  highlightTarget: '.game-map',
  highlightType: 'glow',
  requiredAction: null,
  autoAdvance: false,
  position: 'right',
  dimBackground: false,
  allowInteraction: [],
}
```

### Etape 3 : Les ressources

```typescript
{
  id: 3,
  title: 'Vos ressources',
  message: 'En haut de l\'ecran, vous voyez vos 6 ressources : '
    + 'Argent (pour construire et recruter), Eau et Nourriture (pour nourrir votre peuple), '
    + 'Habitants, Soldats et Fermiers. Gardez-les en equilibre !',
  highlightTarget: '.hud-top-bar',
  highlightType: 'pulse',
  requiredAction: null,
  autoAdvance: false,
  position: 'bottom',
  dimBackground: false,
  allowInteraction: [],
}
```

### Etape 4 : Selectionner un territoire

```typescript
{
  id: 4,
  title: 'Selectionner un territoire',
  message: 'Cliquez sur votre territoire "Votre Citadelle" pour voir ses details.',
  highlightTarget: '[data-territory="tuto_01"]',
  highlightType: 'arrow',
  requiredAction: { type: 'select_territory', territoryId: 'tuto_01' },
  autoAdvance: true,
  position: 'right',
  dimBackground: false,
  allowInteraction: ['[data-territory="tuto_01"]'],
}
```

### Etape 5 : Le panneau territoire

```typescript
{
  id: 5,
  title: 'Details du territoire',
  message: 'Le panneau en bas a gauche montre les details de votre territoire : '
    + 'type de terrain, habitants, soldats, fermiers et batiments. '
    + 'C\'est ici que vous gerez chaque territoire.',
  highlightTarget: '.hud-territory-panel',
  highlightType: 'glow',
  requiredAction: null,
  autoAdvance: false,
  position: 'top',
  dimBackground: false,
  allowInteraction: [],
}
```

### Etape 6 : Construire une ferme

```typescript
{
  id: 6,
  title: 'Construire un batiment',
  message: 'Construisons une Ferme pour produire de la nourriture. '
    + 'Cliquez sur le bouton "Construire" dans le panneau territoire, '
    + 'puis selectionnez "Ferme".',
  highlightTarget: '.build-button',
  highlightType: 'pulse',
  requiredAction: { type: 'build', buildingId: 'ferme', territoryId: 'tuto_01' },
  autoAdvance: true,
  position: 'top',
  dimBackground: false,
  allowInteraction: ['.build-button', '.construction-modal'],
  onEnter: () => {
    // S'assurer que le joueur a assez d'argent
  },
}
```

### Etape 7 : Assigner des fermiers

```typescript
{
  id: 7,
  title: 'Assigner des fermiers',
  message: 'Maintenant, assignez des habitants comme fermiers. '
    + 'Les fermiers travaillent dans les fermes pour produire de la nourriture. '
    + 'Cliquez sur "Assigner fermiers" et choisissez 2 fermiers.',
  highlightTarget: '.assign-farmers-button',
  highlightType: 'pulse',
  requiredAction: { type: 'any_action' },
  autoAdvance: true,
  position: 'top',
  dimBackground: false,
  allowInteraction: ['.assign-farmers-button', '.assignment-slider'],
}
```

### Etape 8 : Les cartes d'action

```typescript
{
  id: 8,
  title: 'Les cartes d\'action',
  message: 'A droite, vous voyez vos 6 cartes d\'action. '
    + 'Chaque tour, vous pouvez jouer ces cartes pour agir : '
    + 'Assaut, Production, Echange, Alliance, Paix et Fin de tour.',
  highlightTarget: '.hud-action-column',
  highlightType: 'glow',
  requiredAction: null,
  autoAdvance: false,
  position: 'left',
  dimBackground: false,
  allowInteraction: [],
}
```

### Etape 9 : Jouer la carte Production

```typescript
{
  id: 9,
  title: 'Bonus de production',
  message: 'Jouez la carte "Production" pour donner un bonus de production '
    + 'a l\'un de vos territoires ce tour. Cliquez sur la carte Production.',
  highlightTarget: '[data-card="production"]',
  highlightType: 'pulse',
  requiredAction: { type: 'play_card', cardId: 'production' },
  autoAdvance: true,
  position: 'left',
  dimBackground: false,
  allowInteraction: ['[data-card="production"]', '.game-map'],
}
```

### Etape 10 : Recruter des soldats

```typescript
{
  id: 10,
  title: 'Recruter des soldats',
  message: 'Pour vous defendre et attaquer, vous avez besoin de soldats. '
    + 'Selectionnez votre Citadelle et cliquez sur "Recruter" '
    + 'pour transformer des habitants en soldats.',
  highlightTarget: '.recruit-button',
  highlightType: 'pulse',
  requiredAction: { type: 'recruit', territoryId: 'tuto_01' },
  autoAdvance: true,
  position: 'top',
  dimBackground: false,
  allowInteraction: ['[data-territory="tuto_01"]', '.recruit-button', '.recruitment-modal'],
}
```

### Etape 11 : L'assaut

```typescript
{
  id: 11,
  title: 'Attaquer un territoire',
  message: 'Il est temps de conquerir ! Jouez la carte "Assaut", '
    + 'puis selectionnez votre territoire d\'attaque et le territoire cible. '
    + 'Attaquons la Terre Neutre !',
  highlightTarget: '[data-card="assault"]',
  highlightType: 'pulse',
  requiredAction: { type: 'play_card', cardId: 'assault' },
  autoAdvance: true,
  position: 'left',
  dimBackground: false,
  allowInteraction: ['[data-card="assault"]', '.game-map'],
}
```

### Etape 12 : Resolution du combat

```typescript
{
  id: 12,
  title: 'Resolution du combat',
  message: 'Le combat est resolu automatiquement. Vous voyez les forces en presence, '
    + 'le ratio, les pertes et le resultat. Si vous gagnez, vous conquerez le territoire !',
  highlightTarget: '.combat-modal',
  highlightType: 'glow',
  requiredAction: null,
  autoAdvance: false,
  position: 'center',
  dimBackground: true,
  allowInteraction: ['.combat-modal .close-button'],
}
```

### Etape 13 : La diplomatie

```typescript
{
  id: 13,
  title: 'La diplomatie',
  message: 'Vous pouvez aussi proposer des Alliances ou la Paix aux autres factions. '
    + 'Les alliances empechent les attaques mutuelles pendant 5 tours. '
    + 'Mais attention aux trahisons !',
  highlightTarget: '[data-card="alliance"], [data-card="peace"]',
  highlightType: 'glow',
  requiredAction: null,
  autoAdvance: false,
  position: 'left',
  dimBackground: false,
  allowInteraction: [],
}
```

### Etape 14 : Fin de tour et conclusion

```typescript
{
  id: 14,
  title: 'Fin du tutoriel !',
  message: 'Bravo ! Vous connaissez maintenant les bases de Conquistador. '
    + 'Cliquez sur "Fin de tour" pour terminer votre tour. '
    + 'Objectif : controlez 60% des territoires pendant 3 tours consecutifs pour gagner. '
    + 'Bonne chance, Conquistador !',
  highlightTarget: '[data-card="end_turn"]',
  highlightType: 'pulse',
  requiredAction: { type: 'end_turn' },
  autoAdvance: true,
  position: 'left',
  dimBackground: false,
  allowInteraction: ['[data-card="end_turn"]'],
}
```

## 5. Systeme de surlignage

### 5.1 Types de surlignage

| Type | Effet visuel | Usage |
|------|-------------|-------|
| `pulse` | Pulsation lumineuse autour de l'element | Boutons a cliquer |
| `glow` | Halo lumineux statique | Zones a observer |
| `arrow` | Fleche animee pointant vers l'element | Elements precis |
| `box` | Cadre lumineux autour de l'element | Zones larges |

### 5.2 Implementation CSS

```css
.tutorial-highlight-pulse {
  animation: tutorial-pulse 1.5s ease-in-out infinite;
  box-shadow: 0 0 0 4px rgba(255, 200, 0, 0.6);
  border-radius: 4px;
  position: relative;
  z-index: 71;
}

@keyframes tutorial-pulse {
  0%, 100% { box-shadow: 0 0 0 4px rgba(255, 200, 0, 0.6); }
  50% { box-shadow: 0 0 0 8px rgba(255, 200, 0, 0.3); }
}

.tutorial-highlight-glow {
  box-shadow: 0 0 20px 4px rgba(255, 200, 0, 0.4);
  border-radius: 4px;
  position: relative;
  z-index: 71;
}

.tutorial-dim-background {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 69;
}
```

## 6. Gestion de la progression

### 6.1 Stockage

```typescript
interface TutorialProgress {
  completed: boolean;
  currentStep: number;
  completedAt: number | null;
}

// Stocke dans localStorage
const TUTORIAL_KEY = 'conquistador_tutorial';
```

### 6.2 Conditions de progression

| Etape | Condition pour avancer |
|-------|----------------------|
| 1 | Clic sur "Suivant" |
| 2 | Clic sur "Suivant" |
| 3 | Clic sur "Suivant" |
| 4 | Clic sur territoire tuto_01 |
| 5 | Clic sur "Suivant" |
| 6 | Construction d'une ferme sur tuto_01 |
| 7 | Assignation de fermiers |
| 8 | Clic sur "Suivant" |
| 9 | Carte Production jouee |
| 10 | Recrutement effectue |
| 11 | Carte Assaut jouee |
| 12 | Fermeture de la modale combat |
| 13 | Clic sur "Suivant" |
| 14 | Carte Fin de tour jouee |

## 7. Boutons de controle

```
┌──────────────────────────────────────┐
│  💡 Etape 6/14 : Construire          │
│                                      │
│  Construisons une Ferme pour         │
│  produire de la nourriture...        │
│                                      │
│  [← Precedent] [Suivant →] [Passer] │
└──────────────────────────────────────┘
```

| Bouton | Comportement |
|--------|-------------|
| Precedent | Revient a l'etape precedente (si > 1) |
| Suivant | Avance a l'etape suivante (si pas d'action requise) |
| Passer | Termine le tutoriel immediatement, marque comme complete |

## 8. Rejouabilite

- Le tutoriel peut etre relance depuis : Menu principal > Tutoriel
- Le tutoriel peut etre relance depuis : Options > Rejouer le tutoriel
- La progression est reinitialise a chaque relance
- Le tutoriel utilise toujours la meme configuration de carte