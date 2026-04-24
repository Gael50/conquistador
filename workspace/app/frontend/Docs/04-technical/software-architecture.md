# Conquistador (Beta) — Architecture logicielle

## 1. Vue d'ensemble

L'architecture suit une separation stricte en couches. Chaque couche a un role defini et des dependances controlees.

```
┌─────────────────────────────────────────────────────┐
│                      UI Layer                        │
│  (React components, screens, overlays, theme)        │
├─────────────────────────────────────────────────────┤
│                   Systems Layer                       │
│  (GameEngine, CombatSystem, DiplomacySystem, etc.)   │
├─────────────────────────────────────────────────────┤
│                   Core Layer                          │
│  (GameState, EventBus, TurnManager)                  │
├─────────────────────────────────────────────────────┤
│                   Models Layer                        │
│  (Types, interfaces, enums, constants)               │
├─────────────────────────────────────────────────────┤
│                   Data Layer                          │
│  (Factions, Territories, Buildings, Config)           │
├─────────────────────────────────────────────────────┤
│                  Network Layer                        │
│  (Socket.IO client, message handlers)                │
├─────────────────────────────────────────────────────┤
│                   Utils Layer                         │
│  (Helpers, formatters, validators)                   │
└─────────────────────────────────────────────────────┘
```

## 2. Couches detaillees

### 2.1 Models (`src/models/`)

**Role** : Definir tous les types, interfaces, enums et constantes du jeu.

**Dependances** : Aucune (couche la plus basse).

**Fichiers** :
```
models/
  types.ts          // Types principaux (GameState, Player, Territory, etc.)
  enums.ts          // Enumerations (TurnPhase, ResourceType, etc.)
  constants.ts      // Constantes de jeu (taux, couts, limites)
  interfaces.ts     // Interfaces de contrat entre modules
```

**Regle** : Aucun import depuis d'autres couches. Uniquement des definitions de types.

### 2.2 Data (`src/data/`)

**Role** : Stocker les donnees statiques du jeu (factions, territoires, batiments, cartes).

**Dependances** : Models uniquement.

**Fichiers** :
```
data/
  factions.ts       // Definitions des 5 factions
  territories.ts    // Definitions des 20 territoires + adjacences
  buildings.ts      // Definitions des 6 batiments
  actionCards.ts    // Definitions des 6 cartes d'action
  config.ts         // Configuration par defaut du jeu
  themes.ts         // Liste et metadonnees des themes
```

**Regle** : Donnees en lecture seule. Pas de logique metier.

### 2.3 Core (`src/core/`)

**Role** : Gerer l'etat global du jeu, le bus d'evenements et le gestionnaire de tours.

**Dependances** : Models, Data.

**Fichiers** :
```
core/
  GameState.ts      // Etat global mutable de la partie
  EventBus.ts       // Systeme d'evenements pub/sub
  TurnManager.ts    // Gestion des phases et de l'ordre des joueurs
  SaveManager.ts    // Sauvegarde et chargement
```

**Regle** : Pas d'import depuis UI ou Network. Le Core est le coeur independant.

### 2.4 Systems (`src/systems/`)

**Role** : Implementer la logique metier du jeu (combat, economie, diplomatie, IA).

**Dependances** : Models, Data, Core.

**Fichiers** :
```
systems/
  EconomySystem.ts      // Production, consommation, penuries
  CombatSystem.ts       // Resolution des combats
  DiplomacySystem.ts    // Relations, traites, trahisons
  BuildingSystem.ts     // Construction de batiments
  RecruitmentSystem.ts  // Transformation habitants/soldats/fermiers
  MovementSystem.ts     // Deplacement de troupes
  ActionCardSystem.ts   // Gestion des cartes d'action
  FactionPowerSystem.ts // Pouvoirs speciaux des factions
  AISystem.ts           // Intelligence artificielle
  VictorySystem.ts      // Verification des conditions de fin
  TutorialSystem.ts     // Logique du tutoriel
```

**Regle** : Chaque systeme est independant des autres. Communication via EventBus.

### 2.5 UI (`src/ui/` ou `src/components/` + `src/pages/`)

**Role** : Afficher l'interface, reagir aux interactions utilisateur.

**Dependances** : Models, Core (lecture d'etat), Systems (declenchement d'actions).

**Sous-structure** :
```
components/
  game/           // Composants de l'ecran de jeu
  map/            // Composants de la carte
  actions/        // Flux d'action (assaut, production, etc.)
  info/           // Composants d'information
  overlays/       // Modales et panneaux
  notifications/  // Notifications et toasts
  journal/        // Journal de guerre
  menu/           // Menus et configuration
  tutorial/       // Tutoriel
  ui/             // Composants shadcn/ui

pages/
  Index.tsx       // Page d'accueil
  GamePage.tsx    // Page de jeu
  ConfigPage.tsx  // Configuration de partie
  LobbyPage.tsx   // Lobby reseau
  OptionsPage.tsx // Options
```

**Regle** : L'UI ne modifie jamais l'etat directement. Elle emet des actions via le systeme d'evenements.

### 2.6 Network (`src/network/`)

**Role** : Gerer la communication reseau (Socket.IO).

**Dependances** : Models, Core.

**Fichiers** :
```
network/
  SocketClient.ts     // Client Socket.IO
  MessageHandler.ts   // Traitement des messages entrants
  MessageSender.ts    // Envoi de messages
  LobbyManager.ts     // Gestion du lobby
  SyncManager.ts      // Synchronisation de l'etat
```

**Regle** : Le reseau traduit les evenements locaux en messages reseau et vice-versa.

### 2.7 Utils (`src/utils/`)

**Role** : Fonctions utilitaires sans etat.

**Dependances** : Models uniquement.

**Fichiers** :
```
utils/
  math.ts         // Fonctions mathematiques (floor, ceil, clamp, random)
  format.ts       // Formatage de nombres, textes
  validate.ts     // Validation de donnees
  array.ts        // Helpers sur les tableaux
```

## 3. Matrice de dependances

| Couche | Peut importer depuis | Ne peut PAS importer depuis |
|--------|---------------------|----------------------------|
| Models | (rien) | Tout le reste |
| Data | Models | Core, Systems, UI, Network, Utils |
| Utils | Models | Core, Systems, UI, Network, Data |
| Core | Models, Data, Utils | Systems, UI, Network |
| Systems | Models, Data, Utils, Core | UI, Network |
| Network | Models, Data, Utils, Core | Systems, UI |
| UI | Models, Data, Utils, Core, Systems | Network (sauf via hooks) |

## 4. Flux de donnees

### 4.1 Action utilisateur

```
Utilisateur clique "Construire Ferme"
  → UI: ConstructionModal.onConfirm('ferme', 't05')
    → EventBus.emit('action:build', { buildingId: 'ferme', territoryId: 't05' })
      → BuildingSystem.handleBuild(gameState, 'ferme', 't05')
        → GameState.update(...)
          → EventBus.emit('state:updated', gameState)
            → UI re-render (React state update)
            → Network.sendAction('build', { buildingId: 'ferme', territoryId: 't05' })
```

### 4.2 Tour automatique

```
TurnManager.advancePhase()
  → Phase: PRODUCTION
    → EconomySystem.calculateProduction(gameState)
      → GameState.update(resources)
        → EventBus.emit('production:complete', { changes })
          → UI: ResourceCounter animations
          → UI: NotificationToast("+45 argent, +12 nourriture")
          → Journal: new LogEntry(...)
  → Phase: CONSUMPTION
    → EconomySystem.calculateConsumption(gameState)
      → ...
```

### 4.3 Reseau

```
Joueur distant joue une action
  → SocketClient.onMessage('action', data)
    → MessageHandler.handleAction(data)
      → EventBus.emit('action:remote', data)
        → System correspondant execute l'action
          → GameState.update(...)
            → UI re-render
```

## 5. Etat global

### 5.1 Principe

L'etat global du jeu est un objet unique (`GameState`) gere par le Core. Les Systems le modifient, l'UI le lit.

### 5.2 Gestion React

Deux approches possibles :
- **Zustand** (recommande) : Store global avec selectors
- **React Context + useReducer** : Plus simple mais moins performant

### 5.3 Immutabilite

Les mises a jour de l'etat doivent etre immutables pour permettre :
- Le re-render React optimise
- La sauvegarde/chargement
- Le undo eventuel
- La synchronisation reseau

```typescript
// BON
const newState = {
  ...gameState,
  players: gameState.players.map(p =>
    p.id === playerId ? { ...p, argent: p.argent - cost } : p
  )
};

// MAUVAIS
gameState.players[0].argent -= cost;
```

## 6. Initialisation

### Ordre de demarrage

```
1. Charger la configuration (Data)
2. Initialiser l'EventBus (Core)
3. Creer le GameState initial (Core)
4. Initialiser les Systems (Systems)
5. Charger le theme (UI)
6. Monter les composants React (UI)
7. Si reseau : connecter le SocketClient (Network)
8. Demarrer le TurnManager (Core)
```

## 7. Points d'attention

### 7.1 Performance
- La carte SVG avec 20 territoires doit rester fluide
- Les animations ne doivent pas bloquer le thread principal
- Les re-renders React doivent etre minimises (memo, selectors)

### 7.2 Testabilite
- Les Systems sont testables unitairement (pas de dependance UI)
- Le Core est testable independamment
- Les Models sont de purs types

### 7.3 Extensibilite
- Ajouter une faction = ajouter une entree dans `data/factions.ts`
- Ajouter un territoire = ajouter une entree dans `data/territories.ts`
- Ajouter un batiment = ajouter une entree dans `data/buildings.ts`
- Ajouter un theme = ajouter un dossier dans `themes/`