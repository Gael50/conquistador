# Conquistador (Beta) — Architecture UI

## 1. Principes directeurs

### 1.1 Desktop first
L'interface est concue pour desktop (1920x1080 minimum, optimisee pour 1920x1080). Le responsive est secondaire et se limite a un support tablette basique.

### 1.2 HUD-centric
L'interface de jeu est construite autour des images de theme PNG. Le HUD n'est pas un assemblage de composants HTML classiques mais une **coque visuelle** (image PNG) avec des zones transparentes ou le contenu dynamique est injecte.

### 1.3 Hierarchie de l'information
```
Niveau 1 (toujours visible) : Ressources, tour actuel, joueur actif
Niveau 2 (visible en jeu)   : Carte, cartes d'action, panneau territoire
Niveau 3 (sur demande)      : Diplomatie, journal, details de combat
Niveau 4 (overlay)          : Modales, confirmations, tutoriel
```

### 1.4 Separation logique/visuel
- La logique de jeu ne depend jamais de l'UI
- L'UI observe l'etat du jeu et se met a jour
- Les actions utilisateur passent par un systeme d'evenements
- Le theme ne modifie que l'apparence, jamais le comportement

## 2. Inventaire des ecrans

### 2.1 Ecrans principaux

| # | Ecran | Route | Description |
|---|-------|-------|-------------|
| 1 | Accueil | `/` | Logo, menu principal, acces rapide |
| 2 | Selection de mode | `/mode` | Solo, Hotseat, Reseau |
| 3 | Configuration solo | `/config/solo` | Difficulte IA, faction, options |
| 4 | Configuration hotseat | `/config/hotseat` | Nombre de joueurs, factions |
| 5 | Lobby reseau | `/lobby` | Creation/rejoindre salon, code |
| 6 | Ecran de jeu | `/game` | HUD principal, carte, actions |
| 7 | Victoire | `/game/victory` | Overlay sur l'ecran de jeu |
| 8 | Defaite | `/game/defeat` | Overlay sur l'ecran de jeu |
| 9 | Statistiques | `/game/stats` | Recap de la partie |
| 10 | Options | `/options` | Son, theme, accessibilite |
| 11 | Tutoriel | `/tutorial` | Mode tutoriel interactif |

### 2.2 Overlays (sur l'ecran de jeu)

| # | Overlay | Declencheur |
|---|---------|-------------|
| 1 | Panneau diplomatie | Clic sur carte Alliance/Paix/Echange |
| 2 | Modale de combat | Resolution d'un assaut |
| 3 | Modale de construction | Clic sur "Construire" dans panneau territoire |
| 4 | Modale de recrutement | Clic sur "Recruter" dans panneau territoire |
| 5 | Modale de confirmation | Actions irreversibles (capituler, trahison) |
| 6 | Tooltip enrichi | Survol d'un element interactif |
| 7 | Notification | Evenement automatique (production, penurie) |
| 8 | Ecran de transition | Passage de tour en hotseat |
| 9 | Panneau tutoriel | Etape du tutoriel actif |

## 3. Flow utilisateur

### 3.1 Flow principal

```
Accueil
  ├── Nouvelle partie
  │   ├── Solo + IA → Config solo → Ecran de jeu
  │   ├── Hotseat → Config hotseat → Ecran de jeu
  │   └── Reseau
  │       ├── Creer salon → Lobby → Ecran de jeu
  │       └── Rejoindre salon → Lobby → Ecran de jeu
  ├── Continuer (charger sauvegarde) → Ecran de jeu
  ├── Tutoriel → Ecran tutoriel
  ├── Options → Ecran options
  └── Quitter
```

### 3.2 Flow en partie

```
Ecran de jeu
  │
  ├── Phase automatique (debut, production, consommation)
  │   └── Notifications animees, mise a jour compteurs
  │
  ├── Phase d'action (interactif)
  │   ├── Clic sur territoire → Panneau info territoire
  │   │   ├── Construire → Modale construction
  │   │   ├── Recruter → Modale recrutement
  │   │   └── Assigner fermiers → Interface d'assignation
  │   ├── Clic carte Assaut → Mode selection attaque
  │   │   ├── Selection source → Selection cible → Confirmation
  │   │   └── Resolution → Modale combat
  │   ├── Clic carte Production → Selection territoire
  │   ├── Clic carte Echange → Overlay diplomatie (echange)
  │   ├── Clic carte Alliance → Overlay diplomatie (alliance)
  │   ├── Clic carte Paix → Overlay diplomatie (paix)
  │   ├── Clic carte Fin de tour → Confirmation → Phase resolution
  │   └── Pouvoir de faction → Interface specifique
  │
  ├── Phase resolution (automatique)
  │   └── Resultats animes, journal mis a jour
  │
  └── Fin de partie
      ├── Victoire → Overlay victoire → Stats → Menu
      └── Defaite → Overlay defaite → Observer / Menu
```

## 4. Structure du HUD de jeu

### 4.1 Disposition generale

```
┌──────────────────────────────────────────────────────────────┐
│                    BARRE SUPERIEURE                           │
│  [Tour X] [Faction active] [💰 Argent] [💧 Eau] [🌾 Nourr] │
│  [👥 Hab] [⚔️ Soldats] [🌿 Fermiers]     [⚙️ Options]     │
├──────────────────────────────────────┬───────────────────────┤
│                                      │                       │
│                                      │   COLONNE D'ACTION    │
│                                      │                       │
│           CARTE INTERACTIVE          │   [⚔️ Assaut]        │
│           (zone centrale)            │   [🌾 Production]    │
│                                      │   [🔄 Echange]       │
│                                      │   [🤝 Alliance]      │
│                                      │   [☮️ Paix]          │
│                                      │   [⏭️ Fin de tour]   │
│                                      │                       │
├──────────────────────┬───────────────┴───────────────────────┤
│   PANNEAU INFO       │           JOURNAL DE GUERRE           │
│   TERRITOIRE         │                                       │
│   (territoire        │   [⚔️ Combat a Plaines du Nord...]   │
│    selectionne)      │   [💰 Production: +45 argent...]     │
│                      │   [🤝 Alliance proposee...]          │
└──────────────────────┴───────────────────────────────────────┘
```

### 4.2 Proportions recommandees (en % de viewport)

| Zone | Largeur | Hauteur | Position |
|------|---------|---------|----------|
| Barre superieure | 100% | 8% | top: 0 |
| Carte interactive | 70% | 72% | top: 8%, left: 0 |
| Colonne d'action | 30% | 72% | top: 8%, right: 0 |
| Panneau info territoire | 35% | 20% | bottom: 0, left: 0 |
| Journal de guerre | 65% | 20% | bottom: 0, right: 0 |

### 4.3 Z-index

| Couche | Z-index | Contenu |
|--------|---------|---------|
| Fond de carte | 0 | Carte SVG/Canvas |
| Territoires interactifs | 10 | Zones cliquables de la carte |
| HUD PNG (coque theme) | 20 | Image d'interface vierge du theme |
| Contenu injecte | 30 | Textes, compteurs, boutons dans les cadres |
| Cartes d'action | 35 | Colonne de cartes |
| Tooltips | 40 | Infobulles |
| Overlays | 50 | Modales, panneaux diplomatie |
| Notifications | 60 | Alertes, messages temporaires |
| Tutoriel | 70 | Surbrillance et texte du tutoriel |

## 5. Systeme de notifications

### 5.1 Types

| Type | Position | Duree | Style |
|------|----------|-------|-------|
| Info | Haut-centre | 3s | Fond neutre, texte clair |
| Succes | Haut-centre | 3s | Fond vert, texte blanc |
| Warning | Haut-centre | 5s | Fond orange, texte sombre |
| Critique | Centre ecran | Clic pour fermer | Fond rouge, texte blanc, animation |
| Production | Pres du compteur | 2s | Texte vert "+X" anime |
| Perte | Pres du compteur | 2s | Texte rouge "-X" anime |

### 5.2 File de notifications
Les notifications sont empilees verticalement. Maximum 3 visibles simultanement. Les plus anciennes disparaissent automatiquement.

## 6. Systeme de tooltips

### 6.1 Regles
- Delai d'apparition : 500ms de survol
- Position : au-dessus de l'element, centree
- Repositionnement automatique si debordement
- Contenu : texte + eventuellement icones et valeurs

### 6.2 Tooltips par element

| Element | Contenu du tooltip |
|---------|-------------------|
| Compteur ressource | Nom, production/tour, consommation/tour, prevision |
| Territoire (carte) | Nom, type, proprietaire, soldats, habitants |
| Carte d'action | Nom, description, conditions, etat |
| Batiment (panneau) | Nom, effet, capacite |
| Faction (diplomatie) | Nom, relation, duree traite |

## 7. Regles d'interaction

### 7.1 Selection de territoire
- Clic gauche : selectionner (ouvre panneau info)
- Clic gauche sur territoire selectionne : deselectionner
- Survol : surbrillance legere + tooltip
- En mode attaque : seuls les territoires valides sont cliquables

### 7.2 Cartes d'action
- Clic : activer la carte (si disponible)
- Survol : tooltip detaille
- Carte grisee : non cliquable, tooltip expliquant pourquoi
- Carte utilisee : marquee, non recliquable

### 7.3 Raccourcis clavier

| Touche | Action |
|--------|--------|
| `1-6` | Selectionner carte d'action 1-6 |
| `Espace` | Fin de tour |
| `Echap` | Annuler action en cours / Fermer overlay |
| `M` | Ouvrir/fermer carte en plein ecran |
| `J` | Ouvrir/fermer journal |
| `D` | Ouvrir/fermer diplomatie |
| `O` | Ouvrir options |
| `T` | Ouvrir/fermer panneau territoire |

## 8. Animations

### 8.1 Animations de jeu

| Animation | Declencheur | Duree |
|-----------|-------------|-------|
| Flash territoire | Conquete/perte | 800ms |
| Deplacement troupes | Mouvement de soldats | 600ms |
| Production (+X) | Phase de production | 1000ms |
| Perte (-X) | Penurie/combat | 1000ms |
| Transition de tour | Fin de tour | 500ms |
| Apparition overlay | Ouverture modale | 300ms |
| Pulsation carte | Carte d'action disponible | Continu (2s loop) |

### 8.2 Animations UI

| Animation | Element | Type |
|-----------|---------|------|
| Fade-in | Overlays, modales | opacity 0 → 1, 300ms |
| Slide-up | Panneau info | translateY(100%) → 0, 300ms |
| Scale | Boutons au clic | scale(0.95) → 1, 150ms |
| Shake | Erreur/action invalide | translateX oscillation, 400ms |