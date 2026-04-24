# Conquistador (Beta) — Backlog priorise

## Legende des priorites

| Priorite | Label | Description |
|----------|-------|-------------|
| P0 | Critique | Bloquant, doit etre fait en premier |
| P1 | Haute | Essentiel pour le MVP |
| P2 | Moyenne | Important mais pas bloquant |
| P3 | Basse | Nice-to-have, peut etre reporte |

## Legende des tailles

| Taille | Estimation |
|--------|-----------|
| XS | < 2h |
| S | 2-4h |
| M | 4-8h |
| L | 1-2 jours |
| XL | 2-5 jours |

---

## 1. Infrastructure et types (M1)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 1.1 | Creer `src/models/types.ts` avec tous les types | P0 | M | M1 |
| 1.2 | Creer `src/models/enums.ts` avec toutes les enumerations | P0 | S | M1 |
| 1.3 | Creer `src/models/constants.ts` avec les constantes de jeu | P0 | S | M1 |
| 1.4 | Creer `src/data/factions.ts` (5 factions) | P0 | M | M1 |
| 1.5 | Creer `src/data/territories.ts` (20 territoires + adjacences) | P0 | M | M1 |
| 1.6 | Creer `src/data/buildings.ts` (6 batiments) | P0 | S | M1 |
| 1.7 | Creer `src/data/actionCards.ts` (6 cartes) | P0 | S | M1 |
| 1.8 | Creer `src/core/EventBus.ts` | P0 | S | M1 |
| 1.9 | Creer `src/core/GameState.ts` | P0 | M | M1 |
| 1.10 | Creer `src/stores/gameStore.ts` (Zustand) | P0 | M | M1 |

## 2. UI de base (M1)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 2.1 | Carte SVG des 20 territoires | P0 | XL | M1 |
| 2.2 | TerritoryShape avec etats visuels | P0 | L | M1 |
| 2.3 | TopBar (ressources, tour, faction) | P0 | M | M1 |
| 2.4 | TerritoryPanel (details territoire) | P0 | L | M1 |
| 2.5 | ActionColumn (6 cartes) | P0 | L | M1 |
| 2.6 | WarJournal (journal scrollable) | P1 | M | M1 |
| 2.7 | GameScreen (assemblage des composants) | P0 | L | M1 |
| 2.8 | HudShell (image PNG du theme) | P0 | M | M1 |
| 2.9 | MainMenu (ecran d'accueil) | P1 | M | M1 |
| 2.10 | Navigation React Router | P0 | S | M1 |

## 3. Systemes de jeu (M2)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 3.1 | TurnManager (6 phases) | P0 | L | M2 |
| 3.2 | EconomySystem (production) | P0 | L | M2 |
| 3.3 | EconomySystem (consommation + penuries) | P0 | L | M2 |
| 3.4 | CombatSystem (resolution complete) | P0 | XL | M2 |
| 3.5 | BuildingSystem | P0 | L | M2 |
| 3.6 | RecruitmentSystem | P0 | M | M2 |
| 3.7 | DiplomacySystem | P1 | XL | M2 |
| 3.8 | ActionCardSystem | P0 | L | M2 |
| 3.9 | FactionPowerSystem (5 pouvoirs) | P1 | XL | M2 |
| 3.10 | VictorySystem | P0 | L | M2 |
| 3.11 | SaveManager (localStorage) | P1 | M | M2 |

## 4. UI de jeu avancee (M2)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 4.1 | AssaultFlow (selection source/cible) | P0 | L | M2 |
| 4.2 | CombatModal (resultats) | P0 | L | M2 |
| 4.3 | ConstructionModal | P0 | M | M2 |
| 4.4 | RecruitmentModal | P0 | M | M2 |
| 4.5 | DiplomacyPanel | P1 | L | M2 |
| 4.6 | DiplomacyProposal | P1 | M | M2 |
| 4.7 | NotificationStack | P1 | M | M2 |
| 4.8 | ResourceCounter (animations +/-) | P1 | S | M2 |
| 4.9 | EndGameScreen (victoire/defaite) | P0 | L | M2 |
| 4.10 | ConfigSoloPage | P0 | L | M2 |

## 5. IA (M3)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 5.1 | AISystem : evaluation de situation | P0 | L | M3 |
| 5.2 | AISystem : choix de strategie | P0 | L | M3 |
| 5.3 | AISystem : logique d'attaque | P0 | XL | M3 |
| 5.4 | AISystem : logique de construction | P0 | L | M3 |
| 5.5 | AISystem : logique de recrutement | P0 | M | M3 |
| 5.6 | AISystem : logique diplomatique | P1 | L | M3 |
| 5.7 | AISystem : pouvoir de faction | P1 | L | M3 |
| 5.8 | 3 profils de difficulte | P0 | M | M3 |
| 5.9 | Adaptation par faction | P1 | M | M3 |
| 5.10 | Delai de reflexion simule | P2 | S | M3 |

## 6. Tutoriel (M3)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 6.1 | TutorialSystem (14 etapes) | P1 | XL | M3 |
| 6.2 | TutorialOverlay + TutorialHighlight | P1 | L | M3 |
| 6.3 | Carte tutoriel (5 territoires) | P1 | M | M3 |
| 6.4 | Sauvegarde progression tutoriel | P2 | S | M3 |

## 7. Multijoueur (M4)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 7.1 | HotseatTransition | P1 | M | M4 |
| 7.2 | ConfigHotseatPage | P1 | L | M4 |
| 7.3 | Serveur Express + Socket.IO | P1 | XL | M4 |
| 7.4 | Systeme de salons (lobby) | P1 | XL | M4 |
| 7.5 | LobbyPage | P1 | L | M4 |
| 7.6 | SocketClient + MessageHandler | P1 | L | M4 |
| 7.7 | Synchronisation d'etat | P1 | XL | M4 |
| 7.8 | Gestion deconnexions/reconnexions | P1 | L | M4 |
| 7.9 | Transfert d'hote | P2 | M | M4 |
| 7.10 | Chat en jeu | P2 | M | M4 |
| 7.11 | Timer par tour | P3 | M | M4 |
| 7.12 | IA cote serveur | P1 | L | M4 |

## 8. Themes et polish (M5)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 8.1 | Theme Futuristic (tokens + effets) | P2 | L | M5 |
| 8.2 | Theme Apocalyptic (tokens + effets) | P2 | L | M5 |
| 8.3 | Theme Space (tokens + effets) | P2 | L | M5 |
| 8.4 | Animations de jeu | P2 | XL | M5 |
| 8.5 | Animations UI | P2 | L | M5 |
| 8.6 | Integration audio | P3 | L | M5 |
| 8.7 | OptionsPage complete | P2 | L | M5 |
| 8.8 | Accessibilite (WCAG AA) | P2 | L | M5 |
| 8.9 | Responsive (1366x768) | P2 | L | M5 |
| 8.10 | Optimisation performance | P2 | L | M5 |

## 9. Tests et release (M6)

| # | Tache | Priorite | Taille | Milestone |
|---|-------|----------|--------|-----------|
| 9.1 | Tests unitaires Systems | P1 | XL | M6 |
| 9.2 | Tests unitaires Core | P1 | L | M6 |
| 9.3 | Tests d'integration (flux complets) | P1 | XL | M6 |
| 9.4 | Tests de gameplay (equilibrage) | P1 | XL | M6 |
| 9.5 | Correction bugs critiques | P0 | XL | M6 |
| 9.6 | Documentation utilisateur | P2 | L | M6 |
| 9.7 | Build de production | P0 | M | M6 |
| 9.8 | Deploiement frontend | P0 | M | M6 |
| 9.9 | Deploiement serveur | P1 | M | M6 |
| 9.10 | Release notes | P2 | S | M6 |

---

## Resume

| Milestone | Taches | P0 | P1 | P2 | P3 |
|-----------|--------|----|----|----|----|
| M1 | 20 | 14 | 4 | 2 | 0 |
| M2 | 21 | 13 | 7 | 1 | 0 |
| M3 | 14 | 6 | 6 | 2 | 0 |
| M4 | 12 | 0 | 8 | 2 | 2 |
| M5 | 10 | 0 | 0 | 8 | 2 |
| M6 | 10 | 3 | 4 | 2 | 1 |
| **Total** | **87** | **36** | **29** | **17** | **5** |