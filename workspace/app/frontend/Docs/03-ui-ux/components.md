# Conquistador (Beta) — Inventaire des composants UI

## 1. Composants de layout

### 1.1 GameScreen
- **Fichier** : `components/game/GameScreen.tsx`
- **Role** : Conteneur principal de l'ecran de jeu, gere les couches z-index
- **Props** : `gameState: GameState`, `themeConfig: ThemeHudConfig`
- **Enfants** : GameMap, HudShell, TopBar, ActionColumn, TerritoryPanel, WarJournal, OverlayLayer

### 1.2 HudShell
- **Fichier** : `components/game/HudShell.tsx`
- **Role** : Affiche l'image PNG du theme comme coque visuelle
- **Props** : `themeId: string`, `hudImagePath: string`
- **CSS** : `position: absolute; inset: 0; z-index: 20; pointer-events: none;`

### 1.3 TopBar
- **Fichier** : `components/game/TopBar.tsx`
- **Role** : Barre superieure avec tour, faction active, compteurs de ressources
- **Props** : `turn: number`, `activeFaction: Faction`, `resources: ResourcePool`
- **Enfants** : ResourceCounter (x6), TurnIndicator, FactionBadge, OptionsButton

### 1.4 ActionColumn
- **Fichier** : `components/game/ActionColumn.tsx`
- **Role** : Colonne laterale droite avec les 6 cartes d'action
- **Props** : `cards: ActionCard[]`, `themeCardsImage: string`, `onCardClick: (cardId) => void`
- **Enfants** : ActionCardButton (x6)

### 1.5 TerritoryPanel
- **Fichier** : `components/game/TerritoryPanel.tsx`
- **Role** : Panneau d'information du territoire selectionne
- **Props** : `territory: Territory | null`, `canBuild: boolean`, `canRecruit: boolean`
- **Enfants** : TerritoryInfo, BuildingList, ActionButtons

### 1.6 WarJournal
- **Fichier** : `components/game/WarJournal.tsx`
- **Role** : Journal scrollable des evenements de la partie
- **Props** : `entries: LogEntry[]`, `maxVisible: number`
- **Enfants** : JournalEntry (x n)

## 2. Composants de carte

### 2.1 GameMap
- **Fichier** : `components/map/GameMap.tsx`
- **Role** : Carte interactive SVG des territoires
- **Props** : `territories: Territory[]`, `selectedId: string | null`, `mode: MapMode`, `onTerritoryClick: (id) => void`
- **Enfants** : TerritoryShape (x20), TerritoryLabel (x20), AdjacencyLines

### 2.2 TerritoryShape
- **Fichier** : `components/map/TerritoryShape.tsx`
- **Role** : Forme SVG d'un territoire individuel
- **Props** : `territory: Territory`, `isSelected: boolean`, `isHighlighted: boolean`, `isValidTarget: boolean`
- **Etats visuels** : normal, survol, selectionne, cible valide, cible invalide, conquis (animation)

### 2.3 TerritoryLabel
- **Fichier** : `components/map/TerritoryLabel.tsx`
- **Role** : Nom et icones sur un territoire
- **Props** : `territory: Territory`, `showDetails: boolean`
- **Affiche** : Nom, icone proprietaire, nombre de soldats, icones batiments

### 2.4 AdjacencyLines
- **Fichier** : `components/map/AdjacencyLines.tsx`
- **Role** : Lignes SVG entre territoires adjacents
- **Props** : `territories: Territory[]`, `adjacencies: [string, string][]`

## 3. Composants d'action

### 3.1 ActionCardButton
- **Fichier** : `components/actions/ActionCardButton.tsx`
- **Role** : Bouton individuel de carte d'action
- **Props** : `card: ActionCard`, `onClick: () => void`
- **Etats** : disponible, indisponible (grise), survol, selectionne, utilise

### 3.2 AssaultFlow
- **Fichier** : `components/actions/AssaultFlow.tsx`
- **Role** : Gere le flux de selection source/cible pour l'assaut
- **Props** : `territories: Territory[]`, `onConfirm: (source, target) => void`, `onCancel: () => void`
- **Etapes** : selection source → selection cible → confirmation

### 3.3 ProductionFlow
- **Fichier** : `components/actions/ProductionFlow.tsx`
- **Role** : Selection du territoire pour le bonus de production
- **Props** : `territories: Territory[]`, `onConfirm: (territoryId) => void`

### 3.4 ExchangeFlow
- **Fichier** : `components/actions/ExchangeFlow.tsx`
- **Role** : Interface d'echange commercial
- **Props** : `players: Player[]`, `currentPlayer: Player`, `onConfirm: (offer) => void`
- **Contenu** : Selection partenaire, composition offre/demande

### 3.5 DiplomacyFlow
- **Fichier** : `components/actions/DiplomacyFlow.tsx`
- **Role** : Interface de proposition alliance/paix
- **Props** : `players: Player[]`, `relations: DiplomaticRelation[]`, `type: 'alliance' | 'peace'`, `onConfirm: (targetId) => void`

### 3.6 FactionPowerButton
- **Fichier** : `components/actions/FactionPowerButton.tsx`
- **Role** : Bouton d'activation du pouvoir de faction
- **Props** : `faction: Faction`, `cooldownRemaining: number`, `onActivate: () => void`

## 4. Composants d'information

### 4.1 ResourceCounter
- **Fichier** : `components/info/ResourceCounter.tsx`
- **Role** : Compteur individuel de ressource avec icone
- **Props** : `resource: ResourceType`, `value: number`, `change?: number`
- **Animation** : +X vert ou -X rouge lors des changements

### 4.2 TerritoryInfo
- **Fichier** : `components/info/TerritoryInfo.tsx`
- **Role** : Details complets d'un territoire
- **Props** : `territory: Territory`
- **Affiche** : Nom, type, proprietaire, habitants, soldats, fermiers, batiments, bonus

### 4.3 BuildingList
- **Fichier** : `components/info/BuildingList.tsx`
- **Role** : Liste des batiments d'un territoire
- **Props** : `buildings: string[]`, `territory: Territory`

### 4.4 FactionBadge
- **Fichier** : `components/info/FactionBadge.tsx`
- **Role** : Badge visuel d'une faction (couleur + icone + nom)
- **Props** : `faction: Faction`, `size: 'sm' | 'md' | 'lg'`

### 4.5 TurnIndicator
- **Fichier** : `components/info/TurnIndicator.tsx`
- **Role** : Indicateur du tour actuel et de la phase
- **Props** : `turn: number`, `phase: TurnPhase`, `playerName: string`

## 5. Composants d'overlay

### 5.1 CombatModal
- **Fichier** : `components/overlays/CombatModal.tsx`
- **Role** : Affiche les resultats d'un combat
- **Props** : `result: CombatResult`, `attacker: Player`, `defender: Player`
- **Contenu** : Forces, ratio, pertes, issue, pillage

### 5.2 ConstructionModal
- **Fichier** : `components/overlays/ConstructionModal.tsx`
- **Role** : Choix de batiment a construire
- **Props** : `territory: Territory`, `availableBuildings: BuildingDefinition[]`, `playerGold: number`

### 5.3 RecruitmentModal
- **Fichier** : `components/overlays/RecruitmentModal.tsx`
- **Role** : Interface de recrutement/assignation
- **Props** : `territory: Territory`, `playerGold: number`
- **Contenu** : Slider habitants→soldats, slider habitants→fermiers

### 5.4 ConfirmationModal
- **Fichier** : `components/overlays/ConfirmationModal.tsx`
- **Role** : Modale de confirmation generique
- **Props** : `title: string`, `message: string`, `onConfirm: () => void`, `onCancel: () => void`

### 5.5 DiplomacyPanel
- **Fichier** : `components/overlays/DiplomacyPanel.tsx`
- **Role** : Vue d'ensemble des relations diplomatiques
- **Props** : `relations: DiplomaticRelation[]`, `factions: Faction[]`

### 5.6 DiplomacyProposal
- **Fichier** : `components/overlays/DiplomacyProposal.tsx`
- **Role** : Notification de proposition diplomatique recue
- **Props** : `proposal: DiplomacyProposal`, `onAccept: () => void`, `onReject: () => void`

## 6. Composants de notification

### 6.1 NotificationToast
- **Fichier** : `components/notifications/NotificationToast.tsx`
- **Role** : Notification temporaire
- **Props** : `type: 'info' | 'success' | 'warning' | 'critical'`, `message: string`, `duration: number`

### 6.2 ResourceChange
- **Fichier** : `components/notifications/ResourceChange.tsx`
- **Role** : Animation de changement de ressource (+X / -X)
- **Props** : `resource: ResourceType`, `amount: number`, `positive: boolean`

### 6.3 NotificationStack
- **Fichier** : `components/notifications/NotificationStack.tsx`
- **Role** : Pile de notifications (max 3 visibles)
- **Props** : `notifications: Notification[]`

## 7. Composants de journal

### 7.1 JournalEntry
- **Fichier** : `components/journal/JournalEntry.tsx`
- **Role** : Entree individuelle du journal
- **Props** : `entry: LogEntry`
- **Affiche** : Icone categorie, tour, message, details expandables

## 8. Composants de menu

### 8.1 MainMenu
- **Fichier** : `components/menu/MainMenu.tsx`
- **Role** : Menu principal de l'ecran d'accueil

### 8.2 ModeSelector
- **Fichier** : `components/menu/ModeSelector.tsx`
- **Role** : Selection du mode de jeu

### 8.3 FactionSelector
- **Fichier** : `components/menu/FactionSelector.tsx`
- **Role** : Selection de faction avec preview
- **Props** : `factions: Faction[]`, `selectedId: string | null`, `onSelect: (id) => void`

### 8.4 DifficultySelector
- **Fichier** : `components/menu/DifficultySelector.tsx`
- **Role** : Selection de la difficulte IA

### 8.5 ThemeSelector
- **Fichier** : `components/menu/ThemeSelector.tsx`
- **Role** : Selection du theme visuel avec preview

### 8.6 LobbyPanel
- **Fichier** : `components/menu/LobbyPanel.tsx`
- **Role** : Interface du lobby reseau

## 9. Composants de tutoriel

### 9.1 TutorialOverlay
- **Fichier** : `components/tutorial/TutorialOverlay.tsx`
- **Role** : Overlay du tutoriel avec surbrillance
- **Props** : `step: TutorialStep`, `onNext: () => void`, `onPrev: () => void`, `onSkip: () => void`

### 9.2 TutorialHighlight
- **Fichier** : `components/tutorial/TutorialHighlight.tsx`
- **Role** : Zone de surbrillance autour d'un element
- **Props** : `targetSelector: string`, `padding: number`

## 10. Composants utilitaires

### 10.1 Tooltip
- **Fichier** : `components/ui/Tooltip.tsx` (shadcn/ui)
- **Role** : Infobulle generique

### 10.2 HotseatTransition
- **Fichier** : `components/game/HotseatTransition.tsx`
- **Role** : Ecran de transition entre joueurs en hotseat
- **Props** : `nextPlayer: Player`, `onReady: () => void`

### 10.3 EndGameScreen
- **Fichier** : `components/game/EndGameScreen.tsx`
- **Role** : Ecran de victoire ou defaite
- **Props** : `type: 'victory' | 'defeat'`, `stats: GameStatistics`, `condition: string`