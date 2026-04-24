# Conquistador (Beta) — Game Design Document

## Table des matières

1. [Vision et fantasy](#1-vision-et-fantasy)
2. [Cible joueur](#2-cible-joueur)
3. [Boucle de satisfaction](#3-boucle-de-satisfaction)
4. [Structure d'une partie](#4-structure-dune-partie)
5. [Phases de tour détaillées](#5-phases-de-tour-détaillées)
6. [Système de ressources](#6-système-de-ressources)
7. [Système de factions](#7-système-de-factions)
8. [Système territorial](#8-système-territorial)
9. [Système de combat](#9-système-de-combat)
10. [Système diplomatique](#10-système-diplomatique)
11. [Cartes d'action](#11-cartes-daction)
12. [Bâtiments](#12-bâtiments)
13. [Intelligence artificielle](#13-intelligence-artificielle)
14. [Conditions de victoire et défaite](#14-conditions-de-victoire-et-défaite)
15. [Modes de jeu](#15-modes-de-jeu)
16. [Interface et HUD](#16-interface-et-hud)
17. [Système de thèmes](#17-système-de-thèmes)
18. [Tutoriel](#18-tutoriel)
19. [Journal de guerre](#19-journal-de-guerre)
20. [Accessibilité](#20-accessibilité)

---

## 1. Vision et fantasy

### 1.1 Fantasy produit

Le joueur incarne le dirigeant d'une faction unique dans un monde contesté. Il doit transformer un petit territoire de départ en un empire dominant par la ruse, la force et la gestion. Chaque partie raconte une histoire différente : alliances forgées et brisées, batailles décisives, famines évitées de justesse, expansions fulgurantes.

### 1.2 Promesse émotionnelle

- **Tension** : chaque tour apporte des choix difficiles avec des conséquences durables
- **Satisfaction** : voir son empire grandir, ses ennemis reculer
- **Surprise** : les pouvoirs de faction et les événements diplomatiques créent des retournements
- **Maîtrise** : comprendre et optimiser les systèmes économiques et militaires

### 1.3 Ambitions

| Horizon | Objectif |
|---------|----------|
| **Court terme (Beta)** | Partie solo complète contre IA, 5 factions, 20 territoires, 4 thèmes |
| **Moyen terme** | Multijoueur en ligne, classement, scénarios personnalisés |
| **Long terme** | Éditeur de cartes, nouvelles factions, campagne narrative |

---

## 2. Cible joueur

### 2.1 Profil principal
- Joueurs de stratégie au tour par tour (Civilization, Risk, Polytopia)
- 16–45 ans
- Desktop (souris + clavier)
- Sessions de 30–90 minutes
- Apprécient la profondeur stratégique sans complexité excessive

### 2.2 Profil secondaire
- Joueurs occasionnels attirés par l'esthétique premium
- Joueurs de jeux de société numériques
- Groupes d'amis cherchant un jeu multijoueur accessible

---

## 3. Boucle de satisfaction

```
┌─────────────────────────────────────────────────────┐
│                   DÉBUT DE TOUR                      │
│  Le joueur voit ses territoires, ses ressources,     │
│  l'état diplomatique. Il planifie.                   │
├─────────────────────────────────────────────────────┤
│              PHASE DE PRODUCTION                     │
│  Les fermes produisent, les taxes rentrent,          │
│  la population croît. Satisfaction de croissance.    │
├─────────────────────────────────────────────────────┤
│              PHASE DE DÉCISION                       │
│  Construire ? Recruter ? Transformer ?               │
│  Tension du choix, ressources limitées.              │
├─────────────────────────────────────────────────────┤
│              PHASE D'ACTION                          │
│  Jouer des cartes : attaquer, échanger, s'allier.    │
│  Adrénaline du combat, satisfaction de la diplomatie.│
├─────────────────────────────────────────────────────┤
│              RÉSOLUTION                              │
│  Résultats des combats, effets des cartes.           │
│  Surprise, adaptation, planification du tour suivant.│
├─────────────────────────────────────────────────────┤
│              FIN DE TOUR                             │
│  Consommation des ressources, journal mis à jour.    │
│  Le joueur évalue sa position et anticipe.           │
└─────────────────────────────────────────────────────┘
```

La boucle crée un cycle **planification → action → conséquence → adaptation** qui maintient l'engagement tour après tour.

---

## 4. Structure d'une partie

### 4.1 Configuration initiale

1. Choix du mode de jeu (solo, hotseat, réseau)
2. Choix de la difficulté IA (si applicable)
3. Choix de la faction (parmi 5)
4. Attribution des territoires de départ (2–3 par faction selon la carte)
5. Distribution des ressources initiales (selon la faction)
6. Choix du thème visuel

### 4.2 Déroulement

- La partie se joue en tours successifs
- Chaque tour, tous les joueurs jouent dans l'ordre défini (tirage initial ou fixe)
- Un tour comprend les phases décrites en section 5
- La partie se termine quand une condition de victoire ou défaite est remplie

### 4.3 Ordre des joueurs

- Déterminé aléatoirement au début de la partie
- Fixe pour toute la durée de la partie
- En multijoueur, les tours sont séquentiels (pas simultanés)

### 4.4 Durée estimée

| Joueurs | Territoires | Tours estimés | Durée estimée |
|---------|-------------|---------------|---------------|
| 2 | 12 | 15–25 | 20–40 min |
| 3 | 16 | 20–35 | 30–60 min |
| 4 | 20 | 25–40 | 40–75 min |
| 5 | 20 | 25–45 | 45–90 min |

---

## 5. Phases de tour détaillées

Chaque tour d'un joueur se décompose en phases séquentielles :

### Phase 1 : Début de tour (automatique)

**Ce qui se passe :**
- Affichage du numéro de tour et du joueur actif
- Mise à jour de la vue carte centrée sur les territoires du joueur
- Calcul et affichage des revenus prévisionnels
- Vérification des traités diplomatiques (expiration, conditions)
- Activation du pouvoir passif de faction (si applicable)

**Ce que le joueur voit :**
- Notification "Tour X — Votre tour"
- Résumé des revenus attendus
- Alertes éventuelles (pénurie imminente, traité expirant)

**Ce que le joueur peut faire :**
- Observer la carte et les informations
- Rien d'actif — phase automatique

### Phase 2 : Production (automatique)

**Calculs effectués :**
- Chaque ferme avec des fermiers assignés produit de la nourriture
- Chaque territoire habité génère des taxes (argent)
- Chaque source d'eau produit de l'eau
- La population croît naturellement si nourriture et eau suffisantes
- Application des bonus de faction

**Formules de base :**
```
nourriture_produite = Σ (fermiers[territoire] × rendement_ferme)
argent_produit = Σ (habitants[territoire] × taux_taxe)
eau_produite = Σ (sources_eau[territoire] × débit)
croissance_pop = floor(habitants_total × taux_croissance) si nourriture > 0 ET eau > 0
```

**Ce que le joueur voit :**
- Animation de production (+X nourriture, +X argent, etc.)
- Mise à jour des compteurs de ressources
- Entrée dans le journal

### Phase 3 : Consommation (automatique)

**Calculs effectués :**
```
eau_consommée = habitants × 0.5 + soldats × 1.0 + fermiers × 0.5
nourriture_consommée = habitants × 0.5 + soldats × 1.5
```

**Effets de pénurie :**
- Si eau insuffisante : perte de 10% des habitants (arrondi sup.)
- Si nourriture insuffisante : perte de 5% des soldats + 5% des habitants
- Les pénuries sont cumulatives
- Message d'alerte critique affiché

**Ce que le joueur voit :**
- Déduction des ressources consommées
- Alertes de pénurie si applicable
- Entrée dans le journal

### Phase 4 : Actions du joueur (interactif)

C'est la phase principale où le joueur agit. Il peut effectuer les actions suivantes dans l'ordre qu'il souhaite, avec des limites :

#### 4a. Construction
- Construire un bâtiment sur un territoire contrôlé
- Limite : 1 construction par tour
- Coût en argent et éventuellement en ressources
- Effet immédiat ou au tour suivant selon le bâtiment

#### 4b. Recrutement / Transformation
- Convertir des habitants en soldats (coût en argent)
- Assigner des habitants comme fermiers (gratuit)
- Limite : transformations illimitées tant que les habitants sont disponibles

#### 4c. Déplacement de troupes
- Déplacer des soldats entre territoires adjacents contrôlés
- Limite : 1 déplacement par groupe de soldats par tour
- Pas de coût

#### 4d. Jouer des cartes d'action
- **Assaut** : attaquer un territoire adjacent ennemi
- **Production** : bonus de production immédiat
- **Échange** : commercer des ressources avec un autre joueur
- **Alliance** : proposer une alliance à une faction
- **Paix** : proposer un cessez-le-feu
- Limite : 1 carte d'action offensive par tour (Assaut), cartes diplomatiques illimitées

#### 4e. Utiliser le pouvoir de faction
- Activation du pouvoir spécial unique
- Conditions et cooldown spécifiques à chaque faction
- Voir `factions-bible.md` pour les détails

### Phase 5 : Résolution (automatique)

**Ce qui se passe :**
- Résolution des combats initiés
- Application des effets de cartes
- Mise à jour des territoires conquis/perdus
- Mise à jour des relations diplomatiques
- Calcul du pillage éventuel

**Ce que le joueur voit :**
- Résultats de combat détaillés
- Territoires gagnés/perdus avec animation
- Messages diplomatiques
- Mise à jour du journal

### Phase 6 : Fin de tour

**Ce qui se passe :**
- Vérification des conditions de victoire/défaite
- Passage au joueur suivant
- Sauvegarde automatique de l'état

**Ce que le joueur voit :**
- Bouton "Fin de tour" ou carte "Fin de tour" jouée
- Transition vers le joueur suivant

---

## 6. Système de ressources

Voir `Docs/02-systems/economy-rules.md` pour les détails complets.

### Résumé

| Ressource | Type | Stockage | Plafond |
|-----------|------|----------|---------|
| Argent | Monnaie | Global | Illimité |
| Eau | Survie | Global | Illimité |
| Nourriture | Survie | Global | Illimité |
| Habitants | Population | Par territoire | Capacité du territoire |
| Soldats | Militaire | Par territoire | Capacité du camp |
| Fermiers | Économie | Par territoire | Capacité de la ferme |

### Interactions clés

```
Habitants → (recrutement) → Soldats     [coût: 10 argent/soldat]
Habitants → (assignation) → Fermiers    [gratuit]
Fermiers  → (production)  → Nourriture  [2 nourriture/fermier/tour]
Habitants → (taxes)       → Argent      [1 argent/habitant/tour]
Territoire avec source   → Eau          [variable selon territoire]
```

---

## 7. Système de factions

Voir `Docs/05-data/factions-bible.md` pour les détails complets.

### Résumé des 5 factions

| Faction | Style | Pouvoir spécial |
|---------|-------|-----------------|
| **Les Lames d'Acier** | Offensif | +25% dégâts en attaque |
| **Les Pillards du Crépuscule** | Opportuniste | Pillage doublé après conquête |
| **La Guilde Dorée** | Économique | +50% revenus d'argent |
| **Les Caméléons** | Adaptatif | Copie le pouvoir d'une faction adverse (1x/3 tours) |
| **L'Ordre du Silence** | Perturbateur | Sabotage : -30% production d'un territoire ennemi |

---

## 8. Système territorial

Voir `Docs/05-data/territories-bible.md` pour les détails complets.

### Principes

- La carte contient 20 territoires interconnectés
- Chaque territoire a des propriétés uniques (ressources, capacité, défense)
- Les territoires sont reliés par des adjacences définissant les routes d'attaque et de déplacement
- Chaque faction commence avec 2–3 territoires
- Les territoires neutres peuvent être conquis

### Types de territoires

| Type | Caractéristique |
|------|-----------------|
| **Plaine** | Équilibré, bonne capacité d'habitants |
| **Montagne** | Bonus défensif, peu de capacité agricole |
| **Forêt** | Bonus d'embuscade, ressources en bois |
| **Côte** | Accès à l'eau, commerce |
| **Désert** | Peu d'eau, riche en minerais |
| **Marais** | Difficile à attaquer, faible production |

---

## 9. Système de combat

Voir `Docs/02-systems/combat-rules.md` pour les détails complets.

### Principes fondamentaux

- Le combat oppose les soldats de l'attaquant aux soldats + garnison du défenseur
- Le défenseur bénéficie d'un bonus de terrain
- Le résultat est déterministe avec une composante aléatoire contrôlée
- Les pertes sont calculées pour les deux camps
- La conquête transfère le territoire si le défenseur n'a plus de soldats

### Formule simplifiée

```
force_attaque = soldats_attaquant × (1 + bonus_faction + bonus_carte)
force_défense = soldats_défenseur × (1 + bonus_terrain + bonus_fortification)
ratio = force_attaque / force_défense

Si ratio > 1.5 : victoire décisive (pertes faibles attaquant, lourdes défenseur)
Si ratio > 1.0 : victoire coûteuse (pertes modérées des deux côtés)
Si ratio > 0.7 : défaite partielle (attaquant repoussé, pertes des deux côtés)
Si ratio ≤ 0.7 : défaite totale (attaquant repoussé, pertes lourdes)
```

---

## 10. Système diplomatique

Voir `Docs/02-systems/diplomacy-rules.md` pour les détails complets.

### Relations possibles

| Relation | Effet |
|----------|-------|
| **Neutre** | État par défaut, aucune restriction |
| **En guerre** | Combat autorisé, pas d'échange |
| **Alliance** | Pas d'attaque mutuelle, bonus d'échange, durée 5 tours |
| **Paix** | Cessez-le-feu, durée 3 tours, échanges autorisés |

### Mécaniques

- Les alliances et paix sont proposées via les cartes d'action
- L'autre joueur peut accepter ou refuser
- Rompre une alliance avant expiration coûte un malus diplomatique
- L'IA prend des décisions diplomatiques selon sa personnalité et la difficulté

---

## 11. Cartes d'action

Voir `Docs/02-systems/action-cards.md` pour les détails complets.

### Les 6 cartes

| Carte | Type | Effet principal |
|-------|------|-----------------|
| **Assaut** | Offensive | Lancer une attaque sur un territoire adjacent |
| **Production** | Économique | +50% production sur un territoire ce tour |
| **Échange** | Commerce | Proposer un échange de ressources à un joueur |
| **Alliance** | Diplomatique | Proposer une alliance de 5 tours |
| **Paix** | Diplomatique | Proposer un cessez-le-feu de 3 tours |
| **Fin de tour** | Système | Terminer son tour |

### Principe d'affichage

Les cartes sont affichées dans la colonne latérale du HUD, utilisant les images JPG du thème actif comme fond visuel. Les zones cliquables sont superposées de manière transparente sur l'image thématique.

---

## 12. Bâtiments

Voir `Docs/02-systems/buildings.md` pour les détails complets.

### Bâtiments disponibles

| Bâtiment | Coût | Effet | Limite |
|----------|------|-------|--------|
| **Capitale** | — | Centre de commandement, +2 capacité habitants | 1 par faction |
| **Ferme** | 50 argent | Permet l'assignation de fermiers (cap. 10) | 1 par territoire |
| **Camp militaire** | 80 argent | Permet le recrutement de soldats (cap. 15) | 1 par territoire |
| **Fortification** | 60 argent | +20% défense du territoire | 1 par territoire |
| **Marché** | 70 argent | +25% revenus d'argent du territoire | 1 par territoire |
| **Puits** | 40 argent | +3 eau/tour | 1 par territoire |

---

## 13. Intelligence artificielle

Voir `Docs/02-systems/ai-design.md` (à créer) pour les détails complets.

### Niveaux de difficulté

| Difficulté | Comportement |
|------------|-------------|
| **Facile** | Décisions sous-optimales, erreurs volontaires, passivité militaire |
| **Normal** | Équilibre entre économie et militaire, diplomatie basique |
| **Agressif** | Expansion rapide, attaques fréquentes, diplomatie opportuniste |

### Arbre décisionnel simplifié

```
SI pénurie_critique ALORS
  priorité = SURVIE (construire puits/ferme, assigner fermiers)
SINON SI soldats < seuil_sécurité ALORS
  priorité = DÉFENSE (recruter, fortifier)
SINON SI opportunité_attaque (voisin faible) ALORS
  priorité = ATTAQUE (si difficulté ≥ Normal)
SINON
  priorité = ÉCONOMIE (construire, développer)
FIN SI
```

---

## 14. Conditions de victoire et défaite

Voir `Docs/02-systems/victory-conditions.md` pour les détails complets.

### Victoire

| Condition | Description |
|-----------|-------------|
| **Domination totale** | Contrôler 100% des territoires |
| **Domination majoritaire** | Contrôler ≥ 60% des territoires pendant 3 tours consécutifs |
| **Élimination** | Être la dernière faction en jeu |
| **Dernier survivant** | Toutes les autres factions ont capitulé ou sont éliminées |

### Défaite

| Condition | Description |
|-----------|-------------|
| **Élimination** | Perte de tous les territoires |
| **Capitulation** | Le joueur choisit de se rendre |
| **Effondrement** | 5 tours consécutifs sans aucun soldat ni possibilité d'en recruter |

---

## 15. Modes de jeu

### 15.1 Solo + IA
- 1 joueur humain contre 1–4 IA
- Choix de la difficulté par IA
- Partie locale, pas de réseau

### 15.2 Hotseat
- 2–5 joueurs sur le même écran
- Écran de transition entre les tours (masquer les informations)
- Pas de réseau

### 15.3 Hébergé local
- Un joueur crée un salon (hôte)
- Les autres rejoignent via l'adresse IP locale
- L'hôte gère le serveur de jeu

### 15.4 LAN / Hamachi
- Identique à l'hébergé local mais via VPN
- Code de salon pour rejoindre

### 15.5 En ligne
- Serveur dédié
- Création de salon avec code
- Gestion des déconnexions et reconnexions
- Synchronisation via Socket.IO

---

## 16. Interface et HUD

### 16.1 Principe fondamental

L'interface est construite autour des images de thèmes. Le PNG d'interface vierge constitue la **coque visuelle principale** du HUD. La carte de jeu est rendue derrière cette coque, visible à travers les ouvertures. Les éléments HTML/JS sont injectés dans les cadres définis par le thème.

### 16.2 Zones du HUD

| Zone | Position | Contenu |
|------|----------|---------|
| **Barre supérieure** | Haut | Tour, joueur actif, ressources |
| **Carte** | Centre | Carte interactive des territoires |
| **Colonne d'action** | Droite | Cartes d'action (Assaut, Production, etc.) |
| **Panneau info** | Bas-gauche | Détails du territoire sélectionné |
| **Journal** | Bas-droite | Historique des événements |
| **Diplomatie** | Overlay | Relations et propositions |

### 16.3 Écrans

1. **Écran d'accueil** — Logo, menu principal
2. **Sélection de mode** — Solo, Hotseat, Réseau
3. **Configuration de partie** — Faction, difficulté, options
4. **Lobby multijoueur** — Salon, joueurs connectés
5. **Écran de jeu** — HUD principal avec carte
6. **Écran de victoire/défaite** — Résultats, statistiques
7. **Options** — Son, thème, accessibilité
8. **Tutoriel** — Guide interactif

---

## 17. Système de thèmes

### 17.1 Architecture

Chaque thème est un dossier autonome contenant :
```
themes/{nom}/
  Interface/          Images HUD (PNG)
  ActionCards/        Images cartes d'action (JPG)
  Icons/              Icônes thématiques
  Panels/             Panneaux et cadres
  Textures/           Textures de fond
  theme.css           Surcharges CSS
  theme.tokens.json   Tokens de couleur/style
  theme.meta.json     Métadonnées du thème
```

### 17.2 Contrat theme.meta.json

```json
{
  "id": "medieval",
  "name": "Medieval",
  "version": "1.0.0",
  "description": "Ambiance féodale avec châteaux et parchemins",
  "author": "Conquistador Team",
  "hudImage": "Interface/Interface_vierge_medieval.png",
  "actionCardsImage": "ActionCards/Carte_medieval.jpg",
  "colorPrimary": "#8B7355",
  "colorSecondary": "#D4C5A9",
  "colorAccent": "#C0392B"
}
```

### 17.3 Fallback

Si un asset de thème est manquant, le système utilise le thème par défaut (Medieval). Les tokens CSS ont des valeurs par défaut définies dans le thème de base.

---

## 18. Tutoriel

### Conception

Le tutoriel est un mode de jeu spécial qui guide le joueur à travers une partie simplifiée en 12 étapes :

1. Bienvenue et présentation du monde
2. Comprendre la carte et les territoires
3. Lire les ressources
4. Phase de production
5. Construire une ferme
6. Assigner des fermiers
7. Recruter des soldats
8. Lancer un assaut
9. Comprendre le combat
10. Proposer une alliance
11. Utiliser le pouvoir de faction
12. Gagner la partie

Chaque étape met en surbrillance l'élément UI concerné et affiche un texte explicatif. Le joueur peut passer ou rejouer le tutoriel à tout moment.

---

## 19. Journal de guerre

### Types d'entrées

| Catégorie | Icône | Exemples |
|-----------|-------|----------|
| **Militaire** | ⚔️ | Combat, conquête, perte de territoire |
| **Économique** | 💰 | Production, pénurie, construction |
| **Diplomatique** | 🤝 | Alliance, paix, trahison, rupture |
| **Système** | ℹ️ | Début/fin de tour, victoire, défaite |
| **Faction** | ⭐ | Activation de pouvoir spécial |

### Format d'entrée

```typescript
interface LogEntry {
  id: string;
  turn: number;
  phase: TurnPhase;
  category: 'military' | 'economic' | 'diplomatic' | 'system' | 'faction';
  severity: 'info' | 'warning' | 'critical' | 'success';
  message: string;
  details?: string;
  involvedPlayers?: string[];
  involvedTerritories?: string[];
  timestamp: number;
}
```

---

## 20. Accessibilité

### Principes

- Contraste suffisant pour tous les textes (ratio WCAG AA minimum)
- Tooltips sur tous les éléments interactifs
- Raccourcis clavier pour les actions principales
- Taille de police ajustable
- Daltonisme : les factions sont distinguées par couleur ET par symbole
- Pause possible à tout moment en solo