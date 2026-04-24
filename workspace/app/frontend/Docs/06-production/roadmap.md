# Conquistador (Beta) — Roadmap

## Vue d'ensemble

Le developpement est decoupe en 6 milestones sur une periode estimee de 12-16 semaines.

```
M1: Fondations     ████████░░░░░░░░░░░░░░░░  Semaines 1-3
M2: Gameplay core   ░░░░░░░░████████░░░░░░░░  Semaines 3-6
M3: IA & Tutoriel   ░░░░░░░░░░░░░░░░████░░░░  Semaines 6-8
M4: Multijoueur     ░░░░░░░░░░░░░░░░░░░░████  Semaines 8-11
M5: Polish & Themes ░░░░░░░░░░░░░░░░░░░░████  Semaines 11-13
M6: Beta Release    ░░░░░░░░░░░░░░░░░░░░░░██  Semaines 13-16
```

## Milestone 1 : Fondations (Semaines 1-3)

**Objectif** : Infrastructure technique fonctionnelle, types, donnees, rendu de base.

### Livrables
- [ ] Architecture de fichiers complete (models, data, core, systems, components)
- [ ] Tous les types TypeScript (GameState, Player, Territory, etc.)
- [ ] Donnees statiques (5 factions, 20 territoires, 6 batiments, 6 cartes)
- [ ] EventBus fonctionnel
- [ ] GameState initial creeable
- [ ] Carte SVG des 20 territoires (cliquable, surbrillance)
- [ ] HUD de base (barre de ressources, panneau territoire)
- [ ] Theme medieval applique (PNG + zones injectees)
- [ ] Navigation React Router (menu, config, jeu)
- [ ] Store Zustand fonctionnel

### Criteres de validation
- La carte affiche 20 territoires cliquables
- Le HUD affiche les ressources et le tour
- Le panneau territoire affiche les details
- Le theme medieval est visible

## Milestone 2 : Gameplay core (Semaines 3-6)

**Objectif** : Toutes les mecaniques de jeu fonctionnelles en mode solo.

### Livrables
- [ ] TurnManager (6 phases)
- [ ] EconomySystem (production, consommation, penuries)
- [ ] CombatSystem (resolution, pertes, conquete, pillage)
- [ ] BuildingSystem (construction des 6 batiments)
- [ ] RecruitmentSystem (habitants → soldats/fermiers)
- [ ] DiplomacySystem (4 etats, transitions, trahison)
- [ ] ActionCardSystem (6 cartes jouables)
- [ ] FactionPowerSystem (5 pouvoirs)
- [ ] VictorySystem (3 victoires, 3 defaites)
- [ ] Journal de guerre fonctionnel
- [ ] Systeme de notifications
- [ ] Sauvegarde/chargement (localStorage)
- [ ] Ecrans de victoire et defaite

### Criteres de validation
- Une partie complete peut etre jouee en solo (sans IA)
- Toutes les cartes d'action fonctionnent
- Les ressources sont calculees correctement
- Le combat donne des resultats coherents
- La victoire/defaite se declenche correctement

## Milestone 3 : IA et Tutoriel (Semaines 6-8)

**Objectif** : IA jouable a 3 niveaux de difficulte, tutoriel interactif.

### Livrables
- [ ] AISystem avec 3 profils (Facile, Normal, Agressif)
- [ ] Arbre de decision complet (attaque, construction, diplomatie)
- [ ] Adaptation de l'IA par faction
- [ ] Delai de reflexion simule
- [ ] Tutoriel interactif (14 etapes)
- [ ] Systeme de surlignage
- [ ] Carte tutoriel simplifiee (5 territoires)
- [ ] Sauvegarde de progression du tutoriel

### Criteres de validation
- L'IA Facile est battable par un debutant
- L'IA Normal offre un defi equilibre
- L'IA Agressive est difficile a battre
- Le tutoriel guide le joueur sans le bloquer
- Le tutoriel est skippable et rejouable

## Milestone 4 : Multijoueur (Semaines 8-11)

**Objectif** : Modes hotseat et reseau fonctionnels.

### Livrables
- [ ] Mode Hotseat (ecran de transition, 2-5 joueurs)
- [ ] Serveur Express + Socket.IO
- [ ] Systeme de salons (creation, code, rejoindre)
- [ ] Mode Heberge local
- [ ] Synchronisation d'etat (deltas + checksum)
- [ ] Gestion des deconnexions/reconnexions
- [ ] Transfert d'hote
- [ ] Chat en jeu
- [ ] Timer par tour (optionnel)
- [ ] IA cote serveur

### Criteres de validation
- 2 joueurs peuvent jouer en hotseat sans voir les infos de l'autre
- 2 joueurs peuvent jouer en reseau local
- La reconnexion fonctionne apres une deconnexion
- L'etat reste synchronise entre les clients

## Milestone 5 : Polish et Themes (Semaines 11-13)

**Objectif** : Les 4 themes fonctionnels, animations, sons, accessibilite.

### Livrables
- [ ] Theme Futuristic complet (HUD, tokens, effets neon)
- [ ] Theme Apocalyptic complet (HUD, tokens, effets rouille)
- [ ] Theme Space complet (HUD, tokens, effets cockpit)
- [ ] Animations de jeu (combat, conquete, production)
- [ ] Animations UI (transitions, hover, modales)
- [ ] Sons (ambiance, clics, combat, victoire)
- [ ] Ecran d'options complet
- [ ] Accessibilite (contraste, taille police, daltonisme)
- [ ] Responsive basique (1366x768 minimum)
- [ ] Performance optimisee (< 16ms par frame)

### Criteres de validation
- Les 4 themes sont visuellement distincts et fonctionnels
- Les animations sont fluides (60fps)
- Le jeu est jouable a 1366x768
- L'accessibilite est correcte (WCAG AA)

## Milestone 6 : Beta Release (Semaines 13-16)

**Objectif** : Version beta stable, testee, deployee.

### Livrables
- [ ] Tests unitaires (> 80% couverture sur Systems)
- [ ] Tests d'integration (flux complets)
- [ ] Tests de gameplay (equilibrage)
- [ ] Correction des bugs critiques
- [ ] Documentation utilisateur
- [ ] Build de production optimise
- [ ] Deploiement frontend (Vercel/Netlify)
- [ ] Deploiement serveur (Railway/Render)
- [ ] Metriques de base (erreurs, connexions)
- [ ] Release notes v1.0.0-beta

### Criteres de validation
- Aucun bug bloquant connu
- Le jeu est jouable de bout en bout dans tous les modes
- Le deploiement est fonctionnel
- La documentation est a jour