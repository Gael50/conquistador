# Conquistador (Beta) — Documentation

## Structure documentaire

```
Docs/
  README.md                              Ce fichier
  00-overview/
    project-overview.md                  Vision, piliers, modes de jeu
  01-game-design/
    game-design-document.md              GDD complet (20 sections)
    core-loop.md                         6 phases detaillees
  02-systems/
    economy-rules.md                     6 ressources, formules, penuries
    combat-rules.md                      Resolution, bonus, pillage
    diplomacy-rules.md                   4 etats, transitions, trahison
    action-cards.md                      6 cartes, processus UX
    buildings.md                         6 batiments, couts, effets
    victory-conditions.md               3 victoires, 3 defaites
    ai-design.md                         IA 3 difficultes, arbre de decision
    tutorial-design.md                   Tutoriel interactif 14 etapes
    multiplayer-design.md               5 modes de jeu, architecture reseau
  03-ui-ux/
    ui-architecture.md                   Architecture UI, ecrans, flow, z-index
    hud-mapping.md                       Mapping HUD sur images de theme
    screens.md                           Specification de tous les ecrans
    components.md                        Inventaire complet des composants
    theme-integration.md                 Guide d'integration des themes
  04-technical/
    software-architecture.md             Architecture en couches, dependances
    data-models.md                       Schemas TypeScript complets
    network-architecture.md              Socket.IO, salons, synchronisation
    events-and-state.md                  EventBus, Zustand, flux d'actions
    build-launch.md                      Stack, scripts, deploiement
  05-data/
    factions-bible.md                    5 factions completes
    territories-bible.md                 20 territoires avec adjacences
    starting-configurations.md           Configurations de demarrage par faction
    balancing-tables.md                  Tables d'equilibrage completes
  06-production/
    roadmap.md                           Roadmap 6 milestones, 12-16 semaines
    backlog.md                           Backlog priorise (87 taches)
    milestones.md                        Milestones avec criteres d'acceptation
  07-qa/
    test-plan.md                         Plan de tests (unitaires, integration, E2E)
    acceptance-criteria.md               Criteres d'acceptation par fonctionnalite
  08-build-release/
    release-checklist.md                 Checklist de release complete
```

## Statistiques

- **33 documents** au total
- **9 categories** thematiques
- Tous les documents sont en **francais**
- Les exemples de code sont en **TypeScript**
- Les noms de fichiers et variables sont en **anglais**

## Ordre de lecture recommande

### Phase 1 : Comprendre le jeu
1. `00-overview/project-overview.md`
2. `01-game-design/game-design-document.md`
3. `01-game-design/core-loop.md`

### Phase 2 : Maitriser les regles
4. `02-systems/economy-rules.md`
5. `02-systems/combat-rules.md`
6. `02-systems/diplomacy-rules.md`
7. `02-systems/action-cards.md`
8. `02-systems/buildings.md`
9. `02-systems/victory-conditions.md`

### Phase 3 : Connaitre les donnees
10. `05-data/factions-bible.md`
11. `05-data/territories-bible.md`
12. `05-data/starting-configurations.md`
13. `05-data/balancing-tables.md`

### Phase 4 : Concevoir l'interface
14. `03-ui-ux/ui-architecture.md`
15. `03-ui-ux/hud-mapping.md`
16. `03-ui-ux/screens.md`
17. `03-ui-ux/components.md`
18. `03-ui-ux/theme-integration.md`

### Phase 5 : Architecturer le code
19. `04-technical/software-architecture.md`
20. `04-technical/data-models.md`
21. `04-technical/network-architecture.md`
22. `04-technical/events-and-state.md`
23. `04-technical/build-launch.md`

### Phase 6 : Systemes avances
24. `02-systems/ai-design.md`
25. `02-systems/tutorial-design.md`
26. `02-systems/multiplayer-design.md`

### Phase 7 : Planifier et livrer
27. `06-production/roadmap.md`
28. `06-production/backlog.md`
29. `06-production/milestones.md`
30. `07-qa/test-plan.md`
31. `07-qa/acceptance-criteria.md`
32. `08-build-release/release-checklist.md`

## Convention

- Chaque document est autonome mais reference les autres si necessaire
- Les schemas TypeScript dans `data-models.md` et `balancing-tables.md` sont prets a copier dans le code
- Les constantes dans `balancing-tables.md` (GAME_CONSTANTS) sont le point de reference unique pour l'equilibrage