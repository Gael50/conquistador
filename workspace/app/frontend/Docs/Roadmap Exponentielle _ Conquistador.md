# Roadmap Exponentielle : Conquistador

## Introduction

Ce document présente une roadmap exhaustive et détaillée pour le développement du jeu **Conquistador**, de la conception initiale à la livraison finale. Il s'appuie sur la structure documentaire existante du projet, telle que définie dans le `README.md`, pour offrir une vue d'ensemble complète et structurée de toutes les étapes nécessaires. L'objectif est de fournir un "dictionnaire de la roadmap" qui couvre les règles, la nomenclature, les systèmes de jeu, l'architecture technique, la production et les processus de livraison, garantissant ainsi qu'aucun aspect crucial ne soit négligé.

## 1. Compréhension Fondamentale du Jeu

Cette phase initiale est dédiée à l'assimilation de la vision globale du jeu, de ses principes fondamentaux et de son fonctionnement de base. Elle est cruciale pour aligner toutes les équipes sur une compréhension commune du projet.

### 1.1. Vision et Piliers du Projet

Le document `00-overview/project-overview.md` détaille la vision stratégique du jeu, ses objectifs principaux, les valeurs fondamentales qu'il incarne, et les différents modes de jeu envisagés. Il sert de référence pour toutes les décisions de conception et de développement.

### 1.2. Conception du Jeu (Game Design Document - GDD)

Le `01-game-design/game-design-document.md` est le GDD complet, structuré en 20 sections, qui couvre tous les aspects du jeu, des mécaniques aux narratifs. Il est complété par le `01-game-design/core-loop.md`, qui décrit les six phases détaillées du cycle de jeu principal, essentiel pour comprendre l'expérience utilisateur répétitive.

## 2. Maîtrise des Systèmes et Règles

Cette section se concentre sur la définition précise et l'implémentation des règles qui régissent les interactions et les systèmes au sein du jeu.
Ajouter la possibilité de trahir une alliance.

### 2.1. Règles Économiques

Le `02-systems/economy-rules.md` spécifie les six ressources du jeu, les formules de calcul associées, et les mécanismes de pénurie. Ces règles sont fondamentales pour l'équilibrage et la stratégie économique.
Chaque ressources doit être personnalisé en rapport au thème du jeu (Médiéval, futuriste, apocalyptique, espace..)

### 2.2. Règles de Combat

Le `02-systems/combat-rules.md` décrit le système de résolution des combats, les bonus applicables, et les règles de pillage. Ces éléments sont essentiels pour la dynamique des affrontements entre joueurs. Tout doit être détailler, le nombre de soldats, le nombre perdu, pourquoi, où, comment, accompagné d'un petit texte explicatif du déroulé du combat sur un ton parfois comique.

### 2.3. Règles Diplomatiques

Le `02-systems/diplomacy-rules.md` définit les quatre états diplomatiques possibles, les transitions entre ces états, et les conséquences de la trahison. La diplomatie est un pilier de l'interaction entre factions.

### 2.4. Cartes d'Action

Le `02-systems/action-cards.md` présente les six types de cartes d'action disponibles et le processus UX associé à leur utilisation. Ces cartes ajoutent une couche stratégique et imprévisible au gameplay.

### 2.5. Bâtiments

Le `02-systems/buildings.md` liste les six types de bâtiments, leurs coûts de construction et leurs effets sur le jeu. Les bâtiments sont des éléments clés de la progression et de la stratégie territoriale. Les effets et leur utilité doivent bien être mentionné.

### 2.6. Conditions de Victoire et de Défaite

Le `02-systems/victory-conditions.md` établit clairement les trois conditions de victoire et les trois conditions de défaite, fournissant ainsi des objectifs clairs pour les joueurs.

## 3. Données du Jeu

Cette phase est dédiée à la structuration et à l'organisation de toutes les données statiques et dynamiques qui alimentent le jeu.

### 3.1. Bible des Factions

Le `05-data/factions-bible.md` contient les descriptions complètes des cinq factions jouables, incluant leurs caractéristiques, leurs histoires et leurs spécificités.

### 3.2. Bible des Territoires

Le `05-data/territories-bible.md` détaille les 20 territoires du jeu, y compris leurs adjacences, leurs ressources potentielles et leurs particularités géographiques.
A modifier, jusqu'à 30, 40 territoires possible en fonction de la difficulté.

### 3.3. Configurations de Démarrage

Le `05-data/starting-configurations.md` spécifie les configurations initiales pour chaque faction, assurant un point de départ équilibré et varié pour chaque partie.

### 3.4. Tables d'Équilibrage

Le `05-data/balancing-tables.md` regroupe les tables d'équilibrage complètes et les constantes de jeu (GAME_CONSTANTS), qui sont le point de référence unique pour l'ajustement des mécaniques de jeu.

## 4. Conception de l'Interface Utilisateur (UI/UX)

Cette section aborde la conception de l'interface utilisateur et de l'expérience utilisateur, éléments cruciaux pour l'accessibilité et l'immersion du joueur.

### 4.1. Architecture UI

Le `03-ui-ux/ui-architecture.md` décrit l'architecture générale de l'interface utilisateur, y compris les différents écrans, les flux de navigation et la gestion du z-index.

### 4.2. Mapping HUD

Le `03-ui-ux/hud-mapping.md` présente le mapping du HUD (Head-Up Display) sur des images thématiques, illustrant la disposition des informations essentielles à l'écran.

### 4.3. Spécification des Écrans

Le `03-ui-ux/screens.md` fournit une spécification détaillée de tous les écrans du jeu, incluant leur contenu, leur agencement et leurs interactions.

### 4.4. Inventaire des Composants

Le `03-ui-ux/components.md` est un inventaire complet de tous les composants UI réutilisables, garantissant une cohérence visuelle et fonctionnelle.

### 4.5. Intégration des Thèmes

Le `03-ui-ux/theme-integration.md` guide l'intégration des différents thèmes visuels dans l'interface utilisateur.

## 5. Architecture Technique

Cette phase est dédiée à la conception et à l'implémentation de la structure technique sous-jacente du jeu.

### 5.1. Architecture Logicielle

Le `04-technical/software-architecture.md` décrit l'architecture en couches du logiciel, les dépendances entre les modules et les principes de conception.

### 5.2. Modèles de Données

Le `04-technical/data-models.md` contient les schémas TypeScript complets pour toutes les données du jeu, prêts à être intégrés dans le code.

### 5.3. Architecture Réseau

Le `04-technical/network-architecture.md` détaille l'utilisation de Socket.IO pour la communication réseau, la gestion des salons de jeu et la synchronisation des états.

### 5.4. Événements et État

Le `04-technical/events-and-state.md` explique la gestion des événements via un EventBus et la gestion de l'état global du jeu avec Zustand, ainsi que les flux d'actions.

### 5.5. Build et Déploiement

Le `04-technical/build-launch.md` couvre la stack technologique utilisée, les scripts de build et les procédures de déploiement du jeu.

## 6. Systèmes Avancés

Cette section se concentre sur l'intégration de fonctionnalités plus complexes et sophistiquées.

### 6.1. Conception de l'IA

Le `02-systems/ai-design.md` décrit la conception de l'intelligence artificielle pour les adversaires, incluant trois niveaux de difficulté et l'arbre de décision associé.

Modification à intégrer : 4 niveau de difficultés, IA plus performante, ultra redoutable et intelligente.
### 6.2. Conception du Tutoriel

Le `02-systems/tutorial-design.md` détaille la conception d'un tutoriel interactif en 14 étapes, visant à guider les nouveaux joueurs dans la découverte du jeu.

### 6.3. Conception du Multijoueur

Le `02-systems/multiplayer-design.md` explore les cinq modes de jeu multijoueur et l'architecture réseau spécifique nécessaire pour les supporter.

## 7. Production, QA et Livraison

Cette dernière phase englobe la planification de la production, l'assurance qualité et les processus de mise sur le marché.

### 7.1. Planification de la Production

Le `06-production/roadmap.md` présente la roadmap de production avec six milestones clés et une estimation de durée de 12 à 16 semaines. Le `06-production/backlog.md` contient un backlog priorisé de 87 tâches, et le `06-production/milestones.md` définit les critères d'acceptation pour chaque milestone.

### 7.2. Assurance Qualité (QA)

Le `07-qa/test-plan.md` décrit le plan de tests complet, incluant les tests unitaires, d'intégration et E2E (End-to-End). Le `07-qa/acceptance-criteria.md` spécifie les critères d'acceptation pour chaque fonctionnalité, garantissant la qualité du produit.

### 7.3. Build et Release

Le `08-build-release/release-checklist.md` fournit une checklist complète pour la release du jeu, couvrant toutes les étapes finales avant le lancement. 

## Conclusion

Cette roadmap offre une structure solide pour le développement de Conquistador, en s'appuyant sur une documentation riche et bien organisée. Chaque section représente une étape clé, avec des documents de référence spécifiques pour guider le processus. En suivant cette approche, le projet peut progresser de manière efficace et cohérente, en minimisant les risques et en maximisant la qualité du produit final.
