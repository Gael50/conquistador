# Audit du Projet : Conquistador (Beta)

L'audit a révélé que le projet est actuellement dans une phase de préproduction extrêmement détaillée (spécifications, GDD, architecture documentée). Le socle de base a été généré via un template React/Vite (shadcn/ui), mais la logique métier (dossiers `src/systems`, `src/core`, `src/models`) reste encore à implémenter selon le plan décrit dans les documents. 

Voici le résumé complet de l'analyse du workspace.

---

## 1. Arborescence & Fichiers Critiques

L'arborescence s'articule autour des dossiers suivants :
- **`/Docs/`** : Cœur actuel du projet. Contient toute la préproduction (Game Design, Architecture technique, UI/UX, Données, QA).
- **`/src/`** : Structure préparée pour le code (models, data, core, systems, network, components, etc.), actuellement pré-remplie par un template de base Vite/React.
- **`/Themes/`** : Contient les assets graphiques statiques des différents thèmes du jeu (`medieval`, `futuristic`, `apocalyptic`, `space`).
- **`/menu.bat` & `/menu.sh`** : Lanceurs du projet (dev, server, build).

**Fichiers critiques identifiés :**
- `Docs/04-technical/software-architecture.md` (Architecture en couches)
- `Docs/01-game-design/game-design-document.md` (GDD)
- `Docs/05-data/factions-bible.md` (Spécifications asymétriques)
- `Docs/03-ui-ux/ui-architecture.md` (Structure du HUD)
- `Docs/04-technical/build-launch.md` (Stack et déploiement)
- `todo.md` (Suivi de l'avancement de la préproduction, marquée comme complétée).

---

## 2. Architecture Logicielle

L'architecture est pensée pour être **strictement en couches (Layered Architecture)**, découplant l'affichage de la logique :
1. **Models (`src/models`)** : Interfaces et Types TypeScript. Aucune dépendance.
2. **Data (`src/data`)** : Données statiques en lecture seule (Factions, territoires, bâtiments).
3. **Core (`src/core`)** : Cœur de l'état (GameState), EventBus (Pub/Sub) et TurnManager. Indépendant de l'UI.
4. **Systems (`src/systems`)** : Logique métier compartimentée (Combat, Économie, IA, Diplomatie).
5. **Network (`src/network`)** : Client/Serveur Socket.IO pour la synchronisation du GameState en multijoueur.
6. **UI (`src/components`)** : Composants React qui écoutent le GameState via Zustand et communiquent via l'EventBus. L'UI ne mute jamais l'état directement.

---

## 3. Règles du Jeu (Game Design)

Conquistador est un jeu de stratégie asymétrique au tour par tour.
- **Objectif** : Domination totale, domination majoritaire, ou dernier survivant.
- **Ressources** : Argent (monnaie globale), Eau et Nourriture (survie), Habitants (taxes/production), Soldats (combat), Fermiers (production agricole).
- **Phases d'un tour** :
  1. Début de tour (calculs initiaux).
  2. Production (Taxes, Eau, Nourriture).
  3. Consommation (Pénuries entraînent la mort d'habitants ou soldats).
  4. Actions interactives (Constructions, déplacements, recrutement, cartes d'actions).
  5. Résolution (Combat, Diplomatie).
- **Combat** : Résolution déterministe par ratio de forces (`soldats + bonus` vs `soldats + garnison`). Pertes calculées des deux côtés.
- **Diplomatie** : Alliances (5 tours) et Cessez-le-feu (3 tours). Les trahisons existent.

---

## 4. Les Thèmes

Le jeu utilise un système de thèmes visuels qui ne modifie pas les règles mais habille entièrement l'interface (HUD).
- **Thèmes existants** : Medieval (défaut), Futuristic, Apocalyptic, Space.
- **Principe Technique** : Une grande image PNG "percée" (Interface Vierge) agit comme une coque par-dessus le rendu React de la carte. Les boutons, textes et données viennent s'injecter dans les espaces transparents du PNG.
- Fallback automatique vers le thème *Medieval* si un asset manque.

---

## 5. UI et HUD

- **Approche** : *Desktop-first* (optimisé 1920x1080), l'interface ne ressemble pas à un site web classique mais à un jeu vidéo.
- **Découpage de l'écran** :
  - **Barre supérieure** : Ressources, Tour, Joueur actif.
  - **Centre** : Carte interactive SVG/Canvas.
  - **Droite (Colonne d'action)** : Cartes jouables (Assaut, Production, Échange, Alliance).
  - **Bas Gauche (Panneau)** : Infos du territoire sélectionné.
  - **Bas Droite (Journal)** : Logs de guerre et événements.
- L'utilisation de Zustand est privilégiée pour l'état global React. Z-index très contrôlés pour que les overlays diplomatiques ou de combat s'affichent correctement par-dessus la coque du thème.

---

## 6. Données : Factions et Territoires

### Territoires
20 territoires interconnectés répartis par biomes influençant les statistiques : Plaine (équilibré), Montagne (défense), Forêt (embuscade), Côte (commerce), Désert (minerais), Marais (difficile à attaquer).

### Factions (Asymétrie)
1. **Les Lames d'Acier** (Rouge) : +25% dégâts en attaque (Guerriers).
2. **Les Pillards du Crépuscule** (Violet) : Pillage d'argent doublé après conquête (Opportunistes).
3. **La Guilde Dorée** (Or) : +50% revenus d'argent (Économistes).
4. **Les Caméléons** (Vert) : Peuvent copier le pouvoir passif d'un adversaire (Adaptables).
5. **L'Ordre du Silence** (Bleu sombre) : Peuvent saboter 30% de la production d'un territoire ennemi (Perturbateurs).

---

## 7. Scripts de Build & Lancement

- **Stack** : Vite, React 18, TypeScript 5, Tailwind CSS, shadcn/ui.
- **Backend réseau** : Node.js avec Express & Socket.IO.
- **Scripts principaux (`menu.bat` / `menu.sh`)** offrant des choix interactifs :
  - `start:solo` : Lance le dev server Vite.
  - `start:network` : Concurrently lance Vite + tsx watch sur server.ts.
  - `build` : TypeScript compile + Vite build pour la prod.
  - `server:dev` : Lance le backend en standalone.
- Les dépendances et scripts sont gérés par **pnpm**.

---
*Conclusion : L'audit montre un projet dont les fondations théoriques et documentaires sont abouties et remarquablement structurées. Le travail qui reste à accomplir concerne désormais l'implémentation du code TypeScript conformément à cette architecture.*
