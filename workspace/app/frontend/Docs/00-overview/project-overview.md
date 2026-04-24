# Conquistador (Beta) — Vue d'ensemble du projet

## 1. Identité

| Champ | Valeur |
|-------|--------|
| **Nom** | Conquistador (Beta) |
| **Genre** | Stratégie au tour par tour — conquête territoriale |
| **Plateforme** | Web (desktop first) |
| **Stack** | React + TypeScript + Vite + shadcn/ui + Tailwind CSS |
| **Thème visuel** | Zen Garden (UI framework) + thèmes de jeu interchangeables |
| **Cible** | Joueurs de stratégie, 16+ ans, desktop |
| **Durée de partie** | 30–90 minutes selon le nombre de joueurs et la taille de carte |

## 2. Promesse produit

Conquistador offre une expérience de stratégie au tour par tour où chaque décision compte. Le joueur dirige une faction unique, gère ses ressources, développe ses territoires, forge des alliances et mène des campagnes militaires pour dominer la carte. L'asymétrie entre factions garantit une rejouabilité élevée.

## 3. Piliers de conception

### 3.1 Décisions significatives
Chaque tour présente des choix mutuellement exclusifs : investir dans l'économie ou l'armée, attaquer ou consolider, s'allier ou trahir. Aucune stratégie dominante unique.

### 3.2 Asymétrie des factions
Cinq factions avec des pouvoirs, avantages et faiblesses distincts. Chaque faction impose un style de jeu différent et une approche stratégique unique.

### 3.3 Lisibilité et immersion
L'interface est construite autour d'images de thèmes premium (HUD en PNG superposé à la carte). L'information est hiérarchisée, les feedbacks sont clairs, l'ambiance est forte.

### 3.4 Multijoueur natif
Le jeu est conçu dès le départ pour supporter : solo contre IA, hotseat local, hébergement local, LAN et en ligne via Socket.IO.

### 3.5 Modularité et évolutivité
Architecture modulaire permettant l'ajout de nouvelles factions, territoires, cartes d'action et thèmes visuels sans refactoring majeur.

## 4. Modes de jeu

| Mode | Description | Joueurs |
|------|-------------|---------|
| **Solo + IA** | Partie contre 1–4 IA de difficulté variable | 1 humain |
| **Hotseat** | Joueurs alternent sur le même écran | 2–5 humains |
| **Hébergé local** | Un joueur héberge, les autres rejoignent en LAN | 2–5 |
| **LAN / Hamachi** | Connexion via réseau local ou VPN | 2–5 |
| **En ligne** | Serveur dédié, salons avec code d'accès | 2–5 |

## 5. Ressources du jeu

Six ressources fondamentales forment le socle économique :

| Ressource | Rôle | Production | Consommation |
|-----------|------|------------|--------------|
| **Argent** | Monnaie universelle | Taxes sur habitants | Construction, recrutement, échanges |
| **Eau** | Survie de base | Territoires avec sources | Habitants, fermiers, soldats |
| **Nourriture** | Alimentation | Fermiers sur fermes | Habitants, soldats |
| **Habitants** | Main-d'œuvre | Croissance naturelle | Conversion en fermiers/soldats |
| **Soldats** | Force militaire | Recrutement depuis habitants | Consomment eau + nourriture |
| **Fermiers** | Production agricole | Assignation depuis habitants | Consomment eau |

## 6. Thèmes visuels

Le jeu supporte un système de thèmes interchangeables. Chaque thème fournit :
- Une image d'interface vierge (HUD principal en PNG)
- Des cartes d'action thématiques (JPG)
- Des tokens de couleur et de style

### Thèmes disponibles au lancement
- **Medieval** — Châteaux, parchemins, ambiance féodale
- **Futuristic** — Néon, hologrammes, ambiance cyberpunk
- **Apocalyptic** — Ruines, rouille, ambiance post-apocalyptique
- **Space** — Étoiles, vaisseaux, ambiance spatiale

## 7. Références documentaires

| Document | Chemin | Contenu |
|----------|--------|---------|
| GDD complet | `Docs/01-game-design/game-design-document.md` | Conception détaillée |
| Boucle de jeu | `Docs/01-game-design/core-loop.md` | Phases de tour |
| Économie | `Docs/02-systems/economy-rules.md` | Règles économiques |
| Combat | `Docs/02-systems/combat-rules.md` | Formules de combat |
| Diplomatie | `Docs/02-systems/diplomacy-rules.md` | Alliances, paix, trahison |
| Cartes d'action | `Docs/02-systems/action-cards.md` | Système de cartes |
| Bâtiments | `Docs/02-systems/buildings.md` | Construction |
| Victoire | `Docs/02-systems/victory-conditions.md` | Conditions fin de partie |
| Factions | `Docs/05-data/factions-bible.md` | 5 factions détaillées |
| Territoires | `Docs/05-data/territories-bible.md` | 20 territoires + adjacences |

## 8. Ambition technique

Le projet vise un résultat :
- **Jouable** : partie complète de bout en bout
- **Stable** : pas de crash, gestion d'erreurs
- **Lisible** : code propre, nommage clair, modules séparés
- **Complet** : toutes les fonctionnalités décrites sont implémentées
- **Modulaire** : ajout facile de contenu
- **Documenté** : chaque système est documenté
- **Évolutif** : architecture prête pour de futures extensions
- **Thémable** : changement de thème sans toucher à la logique