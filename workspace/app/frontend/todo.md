# Conquistador (Beta) — Préproduction Complète

## Design Guidelines

### Thème appliqué : Zen Garden
- **Inspiration** : Jardins de pierre, textures naturelles, minimalisme tranquille
- **Palette** : Tons chauds terreux — fond `hsl(40 12% 95%)`, texte `hsl(24 10% 15%)`, accent `hsl(75 15% 40%)`
- **Typographie** : Noto Sans SC (corps), Noto Serif SC (titres), Fira Code (mono)
- **Rayon** : 0.25rem — angles nets, sobriété
- **Espacement** : letter-spacing 0.05em — aéré, zen

### Thèmes de jeu disponibles (assets dans public/assets/themes/)
- Medieval, Futuristic, Apocalyptic, Space
- Chaque thème contient : interface vierge (HUD) + cartes d'action

---

## Development Tasks

- [x] Initialiser le template shadcn/ui
- [x] Appliquer le thème Zen (globals.css + tailwind.config.ts)
- [x] Copier les assets de thèmes dans public/assets/themes/
- [x] Créer l'arborescence documentaire complète (Docs/)
- [x] Rédiger README.md du projet
- [x] Rédiger Docs/00-overview/project-overview.md
- [x] Rédiger Docs/01-game-design/game-design-document.md (GDD complet)
- [x] Rédiger Docs/01-game-design/core-loop.md
- [x] Rédiger Docs/02-systems/economy-rules.md
- [x] Rédiger Docs/02-systems/combat-rules.md
- [x] Rédiger Docs/02-systems/diplomacy-rules.md
- [x] Rédiger Docs/02-systems/action-cards.md
- [x] Rédiger Docs/02-systems/buildings.md
- [x] Rédiger Docs/02-systems/victory-conditions.md
- [x] Rédiger Docs/05-data/factions-bible.md
- [x] Rédiger Docs/05-data/territories-bible.md
- [x] Créer la page d'accueil du projet (Index.tsx)
- [x] Lint & build final

### Tâche 2 : Documents UI/UX et techniques

- [x] Copier les nouvelles images d'interface (Interface_VARIABLE) dans public/assets/themes/
- [x] Rédiger Docs/03-ui-ux/ui-architecture.md (architecture UI, écrans, flow, z-index)
- [x] Rédiger Docs/03-ui-ux/hud-mapping.md (mapping HUD sur images de thème, zones, coordonnées)
- [x] Rédiger Docs/03-ui-ux/screens.md (spécification de tous les écrans)
- [x] Rédiger Docs/03-ui-ux/components.md (inventaire complet des composants)
- [x] Rédiger Docs/03-ui-ux/theme-integration.md (guide d'intégration des thèmes)
- [x] Rédiger Docs/04-technical/software-architecture.md (architecture en couches)
- [x] Rédiger Docs/04-technical/data-models.md (schémas TypeScript complets)
- [x] Rédiger Docs/04-technical/network-architecture.md (Socket.IO, salons, sync)
- [x] Rédiger Docs/04-technical/events-and-state.md (EventBus, Zustand, flux)
- [x] Rédiger Docs/04-technical/build-launch.md (stack, scripts, déploiement)
- [x] Mettre à jour Docs/README.md (index complet)
- [x] Lint & build final (Tâche 2)

### Tâche 3 : Documents systèmes avancés, production et données structurées

- [x] Rédiger Docs/02-systems/ai-design.md (IA 3 difficultés, arbre de décision, pseudo-code)
- [x] Rédiger Docs/02-systems/tutorial-design.md (tutoriel interactif 14 étapes)
- [x] Rédiger Docs/02-systems/multiplayer-design.md (5 modes de jeu, architecture réseau)
- [x] Rédiger Docs/06-production/roadmap.md (roadmap 6 milestones)
- [x] Rédiger Docs/06-production/backlog.md (backlog priorisé 87 tâches)
- [x] Rédiger Docs/06-production/milestones.md (milestones avec critères d'acceptation)
- [x] Rédiger Docs/07-qa/test-plan.md (plan de tests complet)
- [x] Rédiger Docs/07-qa/acceptance-criteria.md (critères d'acceptation)
- [x] Rédiger Docs/08-build-release/release-checklist.md (checklist de release)
- [x] Rédiger Docs/05-data/starting-configurations.md (configurations de démarrage)
- [x] Rédiger Docs/05-data/balancing-tables.md (tables d'équilibrage + GAME_CONSTANTS)
- [x] Mettre à jour Docs/README.md (index final 33 documents)
- [x] Lint & build final (Tâche 3)