# Conquistador (Beta) — Specification des ecrans

## 1. Ecran d'accueil

### Route : `/`

### Disposition

```
┌──────────────────────────────────────────┐
│                                          │
│              [LOGO / TITRE]              │
│            CONQUISTADOR                  │
│               (Beta)                     │
│                                          │
│         ┌────────────────────┐           │
│         │  Nouvelle partie   │           │
│         ├────────────────────┤           │
│         │  Continuer         │           │
│         ├────────────────────┤           │
│         │  Tutoriel          │           │
│         ├────────────────────┤           │
│         │  Options           │           │
│         ├────────────────────┤           │
│         │  Quitter           │           │
│         └────────────────────┘           │
│                                          │
│           v1.0.0-beta                    │
└──────────────────────────────────────────┘
```

### Elements

| Element | Type | Action |
|---------|------|--------|
| Logo/Titre | Image + texte | Decoratif |
| Nouvelle partie | Bouton | Navigation vers `/mode` |
| Continuer | Bouton | Charge la derniere sauvegarde, navigation vers `/game` |
| Tutoriel | Bouton | Navigation vers `/tutorial` |
| Options | Bouton | Navigation vers `/options` |
| Quitter | Bouton | Ferme l'application (si applicable) |
| Version | Texte | Informatif |

### Comportement
- Le bouton "Continuer" est grise si aucune sauvegarde n'existe
- Fond : texture ou couleur du theme actif
- Animation d'entree : fade-in du logo puis des boutons en sequence

---

## 2. Selection de mode

### Route : `/mode`

### Disposition

```
┌──────────────────────────────────────────┐
│  [← Retour]          CHOISIR UN MODE    │
│                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │          │ │          │ │          │ │
│  │  SOLO    │ │ HOTSEAT  │ │ RESEAU   │ │
│  │  + IA    │ │  LOCAL   │ │  EN      │ │
│  │          │ │          │ │  LIGNE   │ │
│  │ 1 joueur │ │ 2-5 sur  │ │ 2-5 en  │ │
│  │ vs IA    │ │ 1 ecran  │ │ reseau   │ │
│  └──────────┘ └──────────┘ └──────────┘ │
│                                          │
└──────────────────────────────────────────┘
```

### Elements

| Element | Type | Action |
|---------|------|--------|
| Retour | Bouton | Navigation vers `/` |
| Solo + IA | Carte cliquable | Navigation vers `/config/solo` |
| Hotseat | Carte cliquable | Navigation vers `/config/hotseat` |
| Reseau | Carte cliquable | Navigation vers `/lobby` |

### Comportement
- Chaque mode est presente dans une carte avec icone, titre et description
- Survol : elevation et surbrillance
- Clic : transition vers l'ecran de configuration correspondant

---

## 3. Configuration solo

### Route : `/config/solo`

### Disposition

```
┌──────────────────────────────────────────┐
│  [← Retour]       PARTIE SOLO           │
│                                          │
│  Difficulte IA :                         │
│  [Facile] [Normal] [Agressif]            │
│                                          │
│  Nombre d'adversaires IA :               │
│  [1] [2] [3] [4]                         │
│                                          │
│  Votre faction :                         │
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐         │
│  │ L │ │ P │ │ G │ │ C │ │ S │         │
│  └───┘ └───┘ └───┘ └───┘ └───┘         │
│                                          │
│  [Description de la faction selectionnee]│
│  Pouvoir : [...]                         │
│  Ressources de depart : [...]            │
│                                          │
│  Theme visuel :                          │
│  [Medieval] [Futuristic] [Apocalyptic]   │
│  [Space]                                 │
│                                          │
│           [LANCER LA PARTIE]             │
└──────────────────────────────────────────┘
```

### Elements

| Element | Type | Donnees |
|---------|------|---------|
| Difficulte | Radio group | easy, normal, aggressive |
| Nombre IA | Radio group | 1, 2, 3, 4 |
| Faction | Cartes selectionnables | 5 factions (voir factions-bible.md) |
| Detail faction | Panneau dynamique | Nom, pouvoir, description, ressources |
| Theme | Radio group | medieval, futuristic, apocalyptic, space |
| Lancer | Bouton | Cree la partie et navigue vers `/game` |

### Validation
- Une faction doit etre selectionnee
- Le nombre d'IA + 1 (joueur) ne doit pas depasser 5
- Le theme est optionnel (defaut : medieval)

---

## 4. Configuration hotseat

### Route : `/config/hotseat`

### Disposition

```
┌──────────────────────────────────────────┐
│  [← Retour]      PARTIE HOTSEAT         │
│                                          │
│  Nombre de joueurs : [2] [3] [4] [5]    │
│                                          │
│  Joueur 1 : [Nom] [Faction ▼]           │
│  Joueur 2 : [Nom] [Faction ▼]           │
│  Joueur 3 : [Nom] [Faction ▼]           │
│  ...                                     │
│                                          │
│  IA pour les places restantes :          │
│  [Oui / Non]  Difficulte : [Normal ▼]   │
│                                          │
│  Theme visuel : [Medieval ▼]             │
│                                          │
│           [LANCER LA PARTIE]             │
└──────────────────────────────────────────┘
```

### Validation
- Chaque joueur doit avoir une faction differente
- Au moins 2 joueurs
- Noms non vides

---

## 5. Lobby reseau

### Route : `/lobby`

### Disposition

```
┌──────────────────────────────────────────┐
│  [← Retour]        LOBBY RESEAU         │
│                                          │
│  ┌─────────────────┐ ┌────────────────┐ │
│  │ CREER UN SALON  │ │ REJOINDRE      │ │
│  │                 │ │                │ │
│  │ Votre nom: [  ] │ │ Code: [      ] │ │
│  │ Faction: [▼]    │ │ Nom: [       ] │ │
│  │ Theme: [▼]      │ │                │ │
│  │ Max joueurs:[▼] │ │ [REJOINDRE]    │ │
│  │                 │ │                │ │
│  │ [CREER]         │ │                │ │
│  └─────────────────┘ └────────────────┘ │
│                                          │
│  ─── SALON ACTIF ───                     │
│  Code : ABC123                           │
│  Joueurs connectes :                     │
│  ✅ Joueur1 (Lames d'Acier) [HOTE]      │
│  ✅ Joueur2 (Guilde Doree)              │
│  ⏳ En attente...                        │
│                                          │
│  [LANCER] (hote uniquement)              │
└──────────────────────────────────────────┘
```

### Etats

| Etat | Affichage |
|------|-----------|
| Pas de salon | Formulaires creer/rejoindre |
| Salon cree (hote) | Liste des joueurs + bouton Lancer |
| Salon rejoint | Liste des joueurs + attente |
| Partie lancee | Transition vers `/game` |

---

## 6. Ecran de jeu (HUD principal)

### Route : `/game`

Voir `hud-mapping.md` pour le mapping detaille des zones.
Voir `ui-architecture.md` pour la disposition generale.

### Composants principaux

| Composant | Position | Contenu |
|-----------|----------|---------|
| TopBar | Haut | Tour, faction, 6 compteurs de ressources, bouton options |
| GameMap | Centre | Carte SVG interactive avec territoires |
| ActionColumn | Droite | 6 cartes d'action sur fond theme |
| TerritoryPanel | Bas-gauche | Details du territoire selectionne |
| WarJournal | Bas-droite | Historique des evenements scrollable |

### Etats de l'ecran de jeu

| Etat | Description | Elements actifs |
|------|-------------|-----------------|
| Attente | Tour d'un autre joueur (IA ou reseau) | Carte visible, actions desactivees |
| Phase auto | Production/consommation en cours | Animations, compteurs |
| Phase action | Tour du joueur actif | Toutes les cartes et interactions |
| Mode attaque | Selection de cible d'assaut | Carte en surbrillance, cartes desactivees |
| Mode construction | Choix de batiment | Modale de construction |
| Overlay actif | Diplomatie, combat, etc. | Overlay au premier plan |

---

## 7. Ecran de victoire

### Route : `/game/victory` (overlay)

### Disposition

```
┌──────────────────────────────────────────┐
│                                          │
│           🏆 VICTOIRE ! 🏆              │
│                                          │
│     [Nom de la faction victorieuse]      │
│     [Type de victoire]                   │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Statistiques                       │  │
│  │ Tours joues : 32                   │  │
│  │ Territoires max : 14              │  │
│  │ Batailles gagnees : 8             │  │
│  │ Batailles perdues : 2             │  │
│  │ Argent produit : 2,450            │  │
│  │ Alliances formees : 3             │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [Nouvelle partie]  [Retour au menu]     │
└──────────────────────────────────────────┘
```

---

## 8. Ecran de defaite

### Route : `/game/defeat` (overlay)

### Disposition

```
┌──────────────────────────────────────────┐
│                                          │
│           💀 DEFAITE 💀                 │
│                                          │
│     [Nom de la faction eliminee]         │
│     [Type de defaite]                    │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Statistiques                       │  │
│  │ Tours survecus : 18               │  │
│  │ Territoires max : 6              │  │
│  │ ...                               │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [Observer]  [Nouvelle partie]  [Menu]   │
└──────────────────────────────────────────┘
```

---

## 9. Ecran d'options

### Route : `/options`

### Sections

| Section | Options |
|---------|---------|
| Audio | Volume general, volume musique, volume effets |
| Visuel | Theme (medieval/futuristic/apocalyptic/space), mode sombre |
| Gameplay | Vitesse des animations, confirmation avant fin de tour |
| Accessibilite | Taille de police, contraste eleve, daltonisme |

---

## 10. Ecran tutoriel

### Route : `/tutorial`

Le tutoriel est une partie simplifiee avec un overlay pedagogique.

### Structure

```
┌──────────────────────────────────────────┐
│  [Ecran de jeu normal]                   │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ 💡 Etape 3/12 : Les ressources    │  │
│  │                                    │  │
│  │ Regardez la barre superieure.      │  │
│  │ Vous y voyez vos 6 ressources :    │  │
│  │ argent, eau, nourriture,           │  │
│  │ habitants, soldats et fermiers.    │  │
│  │                                    │  │
│  │ [← Precedent] [Suivant →] [Passer]│  │
│  └────────────────────────────────────┘  │
│                                          │
│  [Zone surlignee : barre de ressources]  │
└──────────────────────────────────────────┘
```

### Etapes du tutoriel

| # | Titre | Element surligne | Texte |
|---|-------|-----------------|-------|
| 1 | Bienvenue | Ecran entier | Bienvenue dans Conquistador ! Ce tutoriel va vous guider. |
| 2 | La carte | Zone carte | Voici la carte du monde. Chaque zone est un territoire. |
| 3 | Les ressources | Barre superieure | Vos 6 ressources vitales sont affichees ici. |
| 4 | Votre territoire | Territoire de depart | Cliquez sur votre territoire pour voir ses details. |
| 5 | La production | Compteurs | A chaque tour, vos territoires produisent des ressources. |
| 6 | Construire | Panneau territoire | Construisez une ferme pour produire de la nourriture. |
| 7 | Assigner des fermiers | Panneau territoire | Assignez des habitants comme fermiers. |
| 8 | Recruter | Panneau territoire | Recrutez des soldats dans votre camp militaire. |
| 9 | L'assaut | Carte Assaut | Utilisez la carte Assaut pour attaquer un voisin. |
| 10 | Le combat | Modale combat | Voici comment se deroule un combat. |
| 11 | La diplomatie | Cartes Alliance/Paix | Proposez des alliances ou la paix. |
| 12 | Votre pouvoir | Bouton pouvoir | Chaque faction a un pouvoir unique. Utilisez-le ! |

---

## 11. Ecran de transition hotseat

### Affichage entre les tours en mode hotseat

```
┌──────────────────────────────────────────┐
│                                          │
│                                          │
│        Passez l'ecran a :                │
│                                          │
│        [Nom du joueur suivant]           │
│        [Icone de faction]                │
│                                          │
│        [PRET — Cliquez pour commencer]   │
│                                          │
│                                          │
└──────────────────────────────────────────┘
```

Cet ecran masque toutes les informations du joueur precedent pour eviter la triche en hotseat.