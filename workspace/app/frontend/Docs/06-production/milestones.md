# Conquistador (Beta) — Milestones detailles

## Milestone 1 : Fondations

### Duree : 3 semaines
### Equipe : 1 developpeur

### Objectif
Infrastructure technique complete, types, donnees statiques, rendu de base de la carte et du HUD.

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | Architecture fichiers | Tous les dossiers src/{models,data,core,systems,components,hooks,stores,utils,pages} existent |
| 2 | Types TypeScript | `types.ts`, `enums.ts`, `constants.ts` compilent sans erreur, couvrent tous les schemas de `data-models.md` |
| 3 | Donnees factions | `factions.ts` contient les 5 factions avec tous les champs de `FactionDefinition` |
| 4 | Donnees territoires | `territories.ts` contient 20 territoires avec adjacences correctes (verifiees par test) |
| 5 | Donnees batiments | `buildings.ts` contient 6 batiments avec couts et effets |
| 6 | Donnees cartes | `actionCards.ts` contient 6 cartes d'action |
| 7 | EventBus | `EventBus.ts` supporte on/off/emit/once/clear, teste unitairement |
| 8 | GameState | `GameState.ts` peut creer un etat initial valide a partir d'une config |
| 9 | Store Zustand | `gameStore.ts` expose l'etat et les selectors documentes |
| 10 | Carte SVG | 20 territoires affiches, cliquables, surbrillance au survol |
| 11 | TopBar | Affiche tour, faction, 6 compteurs de ressources |
| 12 | TerritoryPanel | Affiche nom, type, proprietaire, habitants, soldats, fermiers, batiments |
| 13 | ActionColumn | Affiche 6 cartes (visuellement, pas encore fonctionnelles) |
| 14 | HudShell | Image PNG medieval affichee en couche 20, pointer-events: none |
| 15 | GameScreen | Assemblage correct de tous les composants avec z-index |
| 16 | Navigation | Routes /, /mode, /config/solo, /game fonctionnelles |
| 17 | MainMenu | Ecran d'accueil avec boutons Nouvelle partie, Continuer (grise), Options |

### Definition of Done
- `pnpm run lint` : 0 erreur
- `pnpm run build` : succes
- La carte affiche 20 territoires avec les bonnes couleurs par proprietaire
- Le clic sur un territoire ouvre le panneau de details
- Le HUD medieval est visible et ne bloque pas les interactions

---

## Milestone 2 : Gameplay core

### Duree : 3 semaines
### Equipe : 1 developpeur

### Objectif
Toutes les mecaniques de jeu fonctionnelles. Une partie complete peut etre jouee en mode "solo sans IA" (le joueur joue tous les tours).

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | TurnManager | Les 6 phases s'enchainent correctement, le joueur actif change |
| 2 | EconomySystem production | Chaque territoire produit les bonnes ressources selon ses batiments et fermiers |
| 3 | EconomySystem consommation | Eau et nourriture consommees correctement, penuries declenchees |
| 4 | CombatSystem | Ratio calcule, table de resolution appliquee, pertes correctes, conquete fonctionnelle |
| 5 | BuildingSystem | 6 batiments constructibles, cout deduit, effet applique, limites respectees |
| 6 | RecruitmentSystem | Conversion habitants/soldats et habitants/fermiers fonctionnelle |
| 7 | DiplomacySystem | 4 etats, transitions correctes, durees respectees, trahison fonctionnelle |
| 8 | ActionCardSystem | 6 cartes jouables avec limites par tour, conditions verifiees |
| 9 | FactionPowerSystem | 5 pouvoirs fonctionnels avec cooldown |
| 10 | VictorySystem | Domination (60%, 3 tours), elimination, capitulation detectees |
| 11 | Journal | Entrees ajoutees pour chaque evenement significatif |
| 12 | Notifications | Toasts affiches pour production, pertes, erreurs |
| 13 | SaveManager | Sauvegarde auto en fin de tour, chargement depuis menu |
| 14 | AssaultFlow | Selection source puis cible, confirmation, resolution |
| 15 | CombatModal | Affiche forces, ratio, pertes, issue |
| 16 | ConstructionModal | Liste des batiments disponibles, cout, confirmation |
| 17 | RecruitmentModal | Slider habitants/soldats, cout, confirmation |
| 18 | DiplomacyPanel | Vue des relations, propositions |
| 19 | EndGameScreen | Victoire et defaite avec statistiques |
| 20 | ConfigSoloPage | Selection difficulte, nombre IA, faction, theme |

### Definition of Done
- Une partie complete (debut → victoire/defaite) peut etre jouee
- Toutes les formules de `economy-rules.md` et `combat-rules.md` sont implementees
- La sauvegarde/chargement fonctionne
- Aucun crash pendant une partie de 30 tours

---

## Milestone 3 : IA et Tutoriel

### Duree : 2 semaines
### Equipe : 1 developpeur

### Objectif
L'IA est jouable a 3 niveaux. Le tutoriel guide les nouveaux joueurs.

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | AISystem evaluation | L'IA evalue correctement les menaces et opportunites |
| 2 | AISystem strategie | L'IA choisit une strategie coherente selon la situation |
| 3 | AISystem attaque | L'IA attaque des cibles valides avec un ratio suffisant |
| 4 | AISystem construction | L'IA construit des batiments pertinents |
| 5 | AISystem recrutement | L'IA recrute quand necessaire |
| 6 | AISystem diplomatie | L'IA propose/accepte/refuse des traites de maniere coherente |
| 7 | 3 profils | Facile, Normal, Agressif ont des comportements distincts |
| 8 | Adaptation faction | L'IA ajuste son comportement selon sa faction |
| 9 | Tutoriel 14 etapes | Les 14 etapes fonctionnent avec surlignage et progression |
| 10 | Skip et replay | Le tutoriel peut etre passe et rejoue |

### Definition of Done
- 10 parties test contre chaque difficulte sans crash
- L'IA Facile perd > 70% du temps contre un joueur moyen
- L'IA Agressive gagne > 50% du temps contre un joueur moyen
- Le tutoriel est completable en < 15 minutes

---

## Milestone 4 : Multijoueur

### Duree : 3 semaines
### Equipe : 1 developpeur

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | Hotseat | 2-5 joueurs sur un ecran, transition opaque entre tours |
| 2 | Serveur | Express + Socket.IO fonctionnel sur port 3001 |
| 3 | Salons | Creation avec code, rejoindre, quitter, lancer |
| 4 | Mode heberge | 2 clients sur le meme LAN peuvent jouer |
| 5 | Synchronisation | Etat identique sur tous les clients (checksum) |
| 6 | Deconnexion | Joueur deconnecte → notification → timer → IA remplace |
| 7 | Reconnexion | Joueur reconnecte → etat restaure |
| 8 | Chat | Messages globaux fonctionnels |

### Definition of Done
- 2 joueurs completent une partie en hotseat sans bug
- 2 joueurs completent une partie en reseau local sans desynchronisation
- La reconnexion fonctionne apres une deconnexion de 30 secondes

---

## Milestone 5 : Polish et Themes

### Duree : 2 semaines

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | Theme Futuristic | HUD, tokens, effets neon, scanlines fonctionnels |
| 2 | Theme Apocalyptic | HUD, tokens, effets rouille fonctionnels |
| 3 | Theme Space | HUD, tokens, effets cockpit fonctionnels |
| 4 | Animations jeu | Combat, conquete, production animes |
| 5 | Animations UI | Transitions, hover, modales animes |
| 6 | Audio | Ambiance, clics, combat, victoire |
| 7 | Options | Volume, theme, accessibilite fonctionnels |
| 8 | Responsive | Jouable a 1366x768 |

### Definition of Done
- Les 4 themes sont visuellement distincts
- Les animations sont fluides (60fps)
- Le jeu est jouable a 1366x768

---

## Milestone 6 : Beta Release

### Duree : 3 semaines

### Livrables detailles

| # | Livrable | Critere d'acceptation |
|---|---------|----------------------|
| 1 | Tests unitaires | > 80% couverture sur src/systems/ |
| 2 | Tests integration | 5 scenarios de partie complete |
| 3 | Tests equilibrage | 50 parties IA vs IA sans anomalie |
| 4 | Bug fixes | 0 bug critique, < 5 bugs mineurs |
| 5 | Documentation | Guide utilisateur complet |
| 6 | Deploiement | Frontend + serveur en production |
| 7 | Release notes | Changelog v1.0.0-beta |

### Definition of Done
- Aucun bug bloquant
- Tous les modes de jeu fonctionnent
- Le deploiement est accessible publiquement