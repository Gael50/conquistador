# Conquistador (Beta) — Boucle de jeu (Core Loop)

## 1. Vue d'ensemble

La boucle de jeu de Conquistador suit un cycle tour par tour séquentiel. Chaque joueur joue l'intégralité de son tour avant de passer au suivant. Un tour complet comprend 6 phases, dont 3 automatiques et 1 interactive principale.

```
┌──────────────────────────────────────────────────┐
│  TOUR N — Joueur X                                │
│                                                    │
│  ① Début de tour ............ [AUTOMATIQUE]       │
│  ② Production ............... [AUTOMATIQUE]       │
│  ③ Consommation ............. [AUTOMATIQUE]       │
│  ④ Actions du joueur ........ [INTERACTIF]        │
│  ⑤ Résolution ............... [AUTOMATIQUE]       │
│  ⑥ Fin de tour .............. [JOUEUR CONFIRME]   │
│                                                    │
│  → Passage au joueur suivant                      │
│  → Si dernier joueur du tour : Tour N+1           │
└──────────────────────────────────────────────────┘
```

## 2. Phase 1 : Début de tour (automatique)

### Déclencheur
Passage du tour au joueur actif.

### Actions système
1. Incrémenter le compteur de tour (si premier joueur du tour)
2. Mettre à jour la vue carte centrée sur les territoires du joueur
3. Calculer les revenus prévisionnels et les afficher
4. Vérifier les traités diplomatiques :
   - Décrémenter les compteurs de durée
   - Expirer les traités arrivés à 0
   - Journaliser les expirations
5. Appliquer les effets passifs de faction
6. Vérifier les alertes :
   - Pénurie imminente (ressources < consommation prévue)
   - Territoire vulnérable (0 soldats, voisin hostile)
   - Traité expirant ce tour

### Affichage
- Bandeau "Tour X — [Nom de faction]"
- Icônes d'alerte si applicable
- Prévision de production dans le panneau ressources

### Données modifiées
```typescript
gameState.currentTurn++ // si premier joueur
gameState.currentPlayerIndex = nextPlayerIndex
// Expiration des traités
treaties.forEach(t => { t.remainingTurns--; if (t.remainingTurns <= 0) expire(t); })
```

## 3. Phase 2 : Production (automatique)

### Déclencheur
Fin de la phase 1.

### Calculs

#### Argent
```
argent_produit = 0
Pour chaque territoire contrôlé :
  argent_base = territoire.habitants × TAUX_TAXE (1.0)
  bonus_marché = territoire.hasMarché ? 0.25 : 0
  bonus_faction = joueur.faction.bonusArgent || 0
  argent_territoire = floor(argent_base × (1 + bonus_marché + bonus_faction))
  argent_produit += argent_territoire
joueur.argent += argent_produit
```

#### Nourriture
```
nourriture_produite = 0
Pour chaque territoire contrôlé :
  SI territoire.hasFerme ET territoire.fermiers > 0 :
    nourriture_base = territoire.fermiers × RENDEMENT_FERMIER (2.0)
    bonus_carte_production = carteProductionActive ? 0.5 : 0
    bonus_faction = joueur.faction.bonusNourriture || 0
    nourriture_territoire = floor(nourriture_base × (1 + bonus_carte_production + bonus_faction))
    nourriture_produite += nourriture_territoire
joueur.nourriture += nourriture_produite
```

#### Eau
```
eau_produite = 0
Pour chaque territoire contrôlé :
  eau_base = territoire.sourceEau × DEBIT_EAU (3.0)
  bonus_puits = territoire.hasPuits ? 3 : 0
  eau_territoire = eau_base + bonus_puits
  eau_produite += eau_territoire
joueur.eau += eau_produite
```

#### Croissance de population
```
SI joueur.nourriture > 0 ET joueur.eau > 0 :
  croissance = floor(joueur.totalHabitants × TAUX_CROISSANCE (0.05))
  croissance = min(croissance, capacitéLibreMax)
  // Répartir la croissance sur les territoires avec de la place
  distribuerCroissance(joueur.territoires, croissance)
```

### Journal
- Entrée : "[Faction] produit +X argent, +X nourriture, +X eau, +X habitants"

## 4. Phase 3 : Consommation (automatique)

### Déclencheur
Fin de la phase 2.

### Calculs

```
eau_nécessaire = 0
nourriture_nécessaire = 0

Pour chaque territoire contrôlé :
  eau_nécessaire += territoire.habitants × 0.5
  eau_nécessaire += territoire.soldats × 1.0
  eau_nécessaire += territoire.fermiers × 0.5
  nourriture_nécessaire += territoire.habitants × 0.5
  nourriture_nécessaire += territoire.soldats × 1.5

joueur.eau -= eau_nécessaire
joueur.nourriture -= nourriture_nécessaire
```

### Gestion des pénuries

```
SI joueur.eau < 0 :
  déficit_eau = abs(joueur.eau)
  joueur.eau = 0
  pertes_habitants = ceil(joueur.totalHabitants × 0.10)
  retirerHabitants(joueur, pertes_habitants)
  journal.add("CRITIQUE: Pénurie d'eau ! -" + pertes_habitants + " habitants")

SI joueur.nourriture < 0 :
  déficit_nourriture = abs(joueur.nourriture)
  joueur.nourriture = 0
  pertes_soldats = ceil(joueur.totalSoldats × 0.05)
  pertes_habitants = ceil(joueur.totalHabitants × 0.05)
  retirerSoldats(joueur, pertes_soldats)
  retirerHabitants(joueur, pertes_habitants)
  journal.add("CRITIQUE: Famine ! -" + pertes_soldats + " soldats, -" + pertes_habitants + " habitants")
```

### Affichage
- Déduction visible des compteurs
- Alerte rouge si pénurie
- Animation de perte si applicable

## 5. Phase 4 : Actions du joueur (interactif)

### Déclencheur
Fin de la phase 3.

### Actions disponibles

Le joueur peut effectuer les actions suivantes dans n'importe quel ordre :

#### A. Construction (1 par tour maximum)
```
Préconditions :
  - Territoire contrôlé sélectionné
  - Argent suffisant
  - Emplacement disponible (pas de doublon de bâtiment)
  
Action :
  joueur.argent -= bâtiment.coût
  territoire.bâtiments.push(bâtiment)
  journal.add("Construction de [bâtiment] sur [territoire]")
  
Limite : constructionsRestantes = 1 → 0
```

#### B. Transformation d'habitants
```
Recrutement de soldats :
  Préconditions :
    - Territoire avec camp militaire
    - Habitants disponibles
    - Argent suffisant (10/soldat)
    - Camp non plein
  Action :
    territoire.habitants -= nombre
    territoire.soldats += nombre
    joueur.argent -= nombre × 10

Assignation de fermiers :
  Préconditions :
    - Territoire avec ferme
    - Habitants disponibles
    - Ferme non pleine
  Action :
    territoire.habitants -= nombre
    territoire.fermiers += nombre
```

#### C. Déplacement de troupes
```
Préconditions :
  - Territoire source contrôlé avec soldats
  - Territoire destination contrôlé et adjacent
  - Soldats non déjà déplacés ce tour

Action :
  source.soldats -= nombre
  destination.soldats += nombre
  soldats.déplacésCeTour = true
```

#### D. Jouer une carte d'action
Voir `Docs/02-systems/action-cards.md` pour les détails de chaque carte.

#### E. Utiliser le pouvoir de faction
Voir `Docs/05-data/factions-bible.md` pour les conditions de chaque pouvoir.

### Interface
- Les cartes d'action sont affichées dans la colonne droite du HUD
- Les cartes non jouables sont grisées avec tooltip explicatif
- Un clic sur un territoire ouvre le panneau d'information avec les actions possibles
- Les actions effectuées sont immédiatement reflétées dans l'UI

## 6. Phase 5 : Résolution (automatique)

### Déclencheur
Le joueur a joué la carte "Fin de tour" ou confirmé la fin de ses actions.

### Résolution des combats
Si un Assaut a été lancé :
1. Calculer force_attaque et force_défense (voir `combat-rules.md`)
2. Déterminer le ratio et l'issue
3. Appliquer les pertes aux deux camps
4. Si victoire : transférer le territoire
5. Appliquer le pillage éventuel
6. Journaliser le résultat détaillé

### Résolution diplomatique
- Traités acceptés entrent en vigueur
- Traités refusés sont journalisés
- Trahisons détectées appliquent les malus

### Mise à jour de l'état
```typescript
// Après combat victorieux
if (combatResult.victoire) {
  territoire.owner = attaquant.id;
  territoire.soldats = combatResult.soldatsRestantsAttaquant;
  if (attaquant.faction.bonusPillage) {
    attaquant.argent += floor(défenseur.argentTerritoire × tauxPillage × 2);
  } else {
    attaquant.argent += floor(défenseur.argentTerritoire × tauxPillage);
  }
}
```

## 7. Phase 6 : Fin de tour

### Déclencheur
Fin de la phase 5.

### Actions système
1. Vérifier les conditions de victoire pour tous les joueurs
2. Vérifier les conditions de défaite pour tous les joueurs
3. Si condition remplie : déclencher l'écran de fin
4. Sinon : passer au joueur suivant
5. Sauvegarder l'état de jeu (auto-save)

### Passage au joueur suivant
```typescript
gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
// Sauter les joueurs éliminés
while (gameState.players[gameState.currentPlayerIndex].eliminated) {
  gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
}
```

## 8. Diagramme de flux complet

```
DÉBUT DE PARTIE
     │
     ▼
┌─ TOUR N ──────────────────────────────────────┐
│                                                │
│  Pour chaque joueur actif (dans l'ordre) :     │
│     │                                          │
│     ├─① Début de tour (auto)                  │
│     ├─② Production (auto)                     │
│     ├─③ Consommation (auto)                   │
│     ├─④ Actions du joueur (interactif)        │
│     │   ├─ Construction                        │
│     │   ├─ Transformation                      │
│     │   ├─ Déplacement                         │
│     │   ├─ Cartes d'action                     │
│     │   └─ Pouvoir de faction                  │
│     ├─⑤ Résolution (auto)                     │
│     │   ├─ Combats                             │
│     │   ├─ Diplomatie                          │
│     │   └─ Mise à jour état                    │
│     └─⑥ Fin de tour                           │
│         ├─ Vérif victoire/défaite              │
│         └─ Passage joueur suivant              │
│                                                │
│  Si tous les joueurs ont joué → Tour N+1       │
└────────────────────────────────────────────────┘
     │
     ▼ (condition de fin remplie)
FIN DE PARTIE → Écran résultats
```

## 9. Constantes de la boucle

| Constante | Valeur | Description |
|-----------|--------|-------------|
| `TAUX_TAXE` | 1.0 | Argent par habitant par tour |
| `RENDEMENT_FERMIER` | 2.0 | Nourriture par fermier par tour |
| `DEBIT_EAU` | 3.0 | Eau par source par tour |
| `TAUX_CROISSANCE` | 0.05 | 5% de croissance naturelle |
| `CONSO_EAU_HABITANT` | 0.5 | Eau par habitant par tour |
| `CONSO_EAU_SOLDAT` | 1.0 | Eau par soldat par tour |
| `CONSO_EAU_FERMIER` | 0.5 | Eau par fermier par tour |
| `CONSO_NOURR_HABITANT` | 0.5 | Nourriture par habitant par tour |
| `CONSO_NOURR_SOLDAT` | 1.5 | Nourriture par soldat par tour |
| `PERTE_PENURIE_EAU` | 0.10 | 10% habitants perdus si pénurie d'eau |
| `PERTE_PENURIE_NOURR_SOLDATS` | 0.05 | 5% soldats perdus si famine |
| `PERTE_PENURIE_NOURR_HABITANTS` | 0.05 | 5% habitants perdus si famine |
| `COUT_RECRUTEMENT` | 10 | Argent par soldat recruté |
| `MAX_CONSTRUCTIONS_PAR_TOUR` | 1 | Limite de construction par tour |
| `MAX_ASSAUTS_PAR_TOUR` | 1 | Limite d'attaque par tour |