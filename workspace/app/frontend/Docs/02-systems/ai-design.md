# Conquistador (Beta) — Design de l'Intelligence Artificielle

## 1. Vue d'ensemble

L'IA controle les factions non-humaines. Elle prend des decisions a chaque phase d'action en evaluant l'etat du jeu et en suivant un arbre de priorites parametre par la difficulte.

### Principes
- L'IA joue selon les memes regles que le joueur humain
- L'IA n'a pas acces a des informations cachees (pas de triche)
- L'IA est deterministe pour un etat donne (reproductibilite)
- L'IA est parametrable par difficulte sans changer la logique

## 2. Profils de difficulte

### 2.1 Parametres par difficulte

```typescript
interface AIProfile {
  difficulty: AIDifficulty;
  aggressiveness: number;       // 0.0 - 1.0 : tendance a attaquer
  expansionism: number;         // 0.0 - 1.0 : tendance a s'etendre
  economicFocus: number;        // 0.0 - 1.0 : priorite a l'economie
  diplomacyOpenness: number;    // 0.0 - 1.0 : ouverture diplomatique
  riskTolerance: number;        // 0.0 - 1.0 : acceptation du risque
  buildPriority: number;        // 0.0 - 1.0 : priorite construction
  recruitThreshold: number;     // Ratio soldats/territoires minimum
  attackMinRatio: number;       // Ratio force minimum pour attaquer
  allianceBreakChance: number;  // Probabilite de trahison par tour
  reactionSpeed: number;        // Tours avant de reagir a une menace
  maxSimultaneousWars: number;  // Nombre max de guerres simultanees
  savingsTarget: number;        // Or a garder en reserve
  errorRate: number;            // 0.0 - 1.0 : chance de faire un choix sous-optimal
}
```

### 2.2 Facile

```typescript
const EASY_PROFILE: AIProfile = {
  difficulty: 'easy',
  aggressiveness: 0.2,
  expansionism: 0.3,
  economicFocus: 0.5,
  diplomacyOpenness: 0.8,
  riskTolerance: 0.2,
  buildPriority: 0.6,
  recruitThreshold: 1.0,
  attackMinRatio: 2.0,
  allianceBreakChance: 0.02,
  reactionSpeed: 3,
  maxSimultaneousWars: 1,
  savingsTarget: 30,
  errorRate: 0.3,
};
```

**Comportement** :
- Attaque rarement et seulement avec un avantage ecrasant (ratio 2:1)
- Privilegie la construction et l'economie
- Propose souvent des alliances et les respecte
- Reagit lentement aux menaces (3 tours)
- Fait des erreurs strategiques 30% du temps (choix sous-optimal)
- Ne mene qu'une seule guerre a la fois

### 2.3 Normal

```typescript
const NORMAL_PROFILE: AIProfile = {
  difficulty: 'normal',
  aggressiveness: 0.5,
  expansionism: 0.5,
  economicFocus: 0.5,
  diplomacyOpenness: 0.5,
  riskTolerance: 0.5,
  buildPriority: 0.5,
  recruitThreshold: 1.5,
  attackMinRatio: 1.5,
  allianceBreakChance: 0.08,
  reactionSpeed: 2,
  maxSimultaneousWars: 2,
  savingsTarget: 50,
  errorRate: 0.1,
};
```

**Comportement** :
- Equilibre entre attaque et economie
- Attaque avec un avantage raisonnable (ratio 1.5:1)
- Diplomatie opportuniste
- Reagit en 2 tours aux menaces
- Erreurs rares (10%)
- Peut mener 2 guerres simultanees

### 2.4 Agressif

```typescript
const AGGRESSIVE_PROFILE: AIProfile = {
  difficulty: 'aggressive',
  aggressiveness: 0.8,
  expansionism: 0.8,
  economicFocus: 0.3,
  diplomacyOpenness: 0.2,
  riskTolerance: 0.8,
  buildPriority: 0.3,
  recruitThreshold: 2.0,
  attackMinRatio: 1.2,
  allianceBreakChance: 0.15,
  reactionSpeed: 1,
  maxSimultaneousWars: 3,
  savingsTarget: 20,
  errorRate: 0.0,
};
```

**Comportement** :
- Attaque frequemment, meme avec un faible avantage (ratio 1.2:1)
- Recrute massivement des soldats
- Diplomatie rare et souvent temporaire (trahison 15%/tour)
- Reagit immediatement aux menaces
- Ne fait jamais d'erreurs strategiques
- Peut mener 3 guerres simultanees

## 3. Arbre de decision principal

### 3.1 Pseudo-code du tour IA

```
FONCTION tourIA(gameState, joueurIA, profil):
  
  // Phase 1 : Evaluation de la situation
  situation = evaluerSituation(gameState, joueurIA)
  
  // Phase 2 : Determiner la strategie du tour
  strategie = choisirStrategie(situation, profil)
  
  // Phase 3 : Executer les actions dans l'ordre de priorite
  actionsRestantes = 6  // Nombre max d'actions par tour
  
  // 3a : Actions critiques (toujours en premier)
  SI situation.enDanger:
    executerActionsDefensives(gameState, joueurIA, profil)
    actionsRestantes -= 1
  
  // 3b : Construction (si budget le permet)
  SI profil.buildPriority > random() ET joueurIA.argent > profil.savingsTarget:
    constructionsPossibles = evaluerConstructions(gameState, joueurIA)
    SI constructionsPossibles.length > 0:
      construire(constructionsPossibles[0])
      actionsRestantes -= 1
  
  // 3c : Recrutement
  SI joueurIA.soldats / joueurIA.territoires.length < profil.recruitThreshold:
    recruterSoldats(gameState, joueurIA)
    actionsRestantes -= 1
  
  // 3d : Attaque (si strategie offensive)
  SI strategie == 'offensive' ET actionsRestantes > 1:
    ciblesAttaque = evaluerCiblesAttaque(gameState, joueurIA, profil)
    POUR CHAQUE cible DANS ciblesAttaque:
      SI actionsRestantes <= 1: SORTIR
      SI evaluerRatioForce(joueurIA, cible) >= profil.attackMinRatio:
        SI random() > profil.errorRate:
          attaquer(cible.source, cible.target)
        SINON:
          attaquer(cible.sourceSubOptimale, cible.target)  // Erreur
        actionsRestantes -= 1
  
  // 3e : Diplomatie
  SI actionsRestantes > 0:
    actionsDiplomatiques = evaluerDiplomatie(gameState, joueurIA, profil)
    POUR CHAQUE action DANS actionsDiplomatiques:
      SI actionsRestantes <= 0: SORTIR
      executerDiplomatie(action)
      actionsRestantes -= 1
  
  // 3f : Bonus de production
  SI actionsRestantes > 0 ET carteProductionDisponible():
    meilleurTerritoire = choisirTerritoireProduction(gameState, joueurIA)
    jouerCarteProduction(meilleurTerritoire)
    actionsRestantes -= 1
  
  // 3g : Pouvoir de faction
  SI joueurIA.power.cooldownRemaining == 0:
    SI evaluerPouvoir(gameState, joueurIA) > 0.5:
      activerPouvoir(gameState, joueurIA)
  
  // Phase 4 : Fin de tour
  finDeTour()
```

### 3.2 Evaluation de la situation

```
FONCTION evaluerSituation(gameState, joueurIA):
  situation = {
    territoiresControles: compter(joueurIA.territoires),
    totalTerritoires: 20,
    ratioControle: territoiresControles / 20,
    
    forceMilitaire: somme(joueurIA.territoires.soldats),
    forceEnnemiMax: max(ennemis.map(e => somme(e.territoires.soldats))),
    ratioMilitaire: forceMilitaire / max(forceEnnemiMax, 1),
    
    argentParTour: calculerRevenu(joueurIA),
    nourritureParTour: calculerProduction(joueurIA, 'nourriture'),
    eauParTour: calculerProduction(joueurIA, 'eau'),
    
    enDanger: FAUX,
    menaces: [],
    opportunites: [],
    alliancesActives: compterAlliances(joueurIA),
  }
  
  // Detecter les menaces
  POUR CHAQUE territoire DANS joueurIA.territoires:
    POUR CHAQUE voisin DANS territoire.neighbors:
      SI voisin.ownerId != joueurIA.id ET voisin.soldats > territoire.soldats * 1.5:
        situation.menaces.ajouter({
          territoire: territoire,
          menace: voisin,
          urgence: voisin.soldats / max(territoire.soldats, 1)
        })
  
  SI situation.menaces.length > 0:
    situation.enDanger = VRAI
  
  // Detecter les opportunites
  POUR CHAQUE territoire DANS joueurIA.territoires:
    POUR CHAQUE voisin DANS territoire.neighbors:
      SI voisin.ownerId != joueurIA.id:
        ratio = territoire.soldats / max(voisin.soldats, 1)
        SI ratio >= 1.2:
          situation.opportunites.ajouter({
            source: territoire,
            cible: voisin,
            ratio: ratio,
            valeur: voisin.strategicValue
          })
  
  RETOURNER situation
```

### 3.3 Choix de strategie

```
FONCTION choisirStrategie(situation, profil):
  scores = {
    offensive: 0,
    defensive: 0,
    economique: 0,
    diplomatique: 0,
  }
  
  // Score offensif
  scores.offensive += profil.aggressiveness * 40
  scores.offensive += situation.opportunites.length * 10
  scores.offensive += situation.ratioMilitaire * 20
  SI situation.ratioControle < 0.3:
    scores.offensive += 20  // Besoin de s'etendre
  
  // Score defensif
  SI situation.enDanger:
    scores.defensive += 50
  scores.defensive += situation.menaces.length * 15
  SI situation.ratioMilitaire < 0.8:
    scores.defensive += 30
  
  // Score economique
  scores.economique += profil.economicFocus * 40
  SI situation.argentParTour < 20:
    scores.economique += 30
  SI situation.nourritureParTour < 0:
    scores.economique += 40  // Penurie imminente
  
  // Score diplomatique
  scores.diplomatique += profil.diplomacyOpenness * 30
  SI situation.alliancesActives == 0:
    scores.diplomatique += 20
  
  RETOURNER cle_avec_score_max(scores)
```

## 4. Logique detaillee par action

### 4.1 Logique d'attaque

```
FONCTION evaluerCiblesAttaque(gameState, joueurIA, profil):
  cibles = []
  guerresActuelles = compterGuerres(joueurIA)
  
  SI guerresActuelles >= profil.maxSimultaneousWars:
    RETOURNER []
  
  POUR CHAQUE territoire DANS joueurIA.territoires:
    POUR CHAQUE voisinId DANS territoire.neighbors:
      voisin = trouverTerritoire(voisinId)
      
      SI voisin.ownerId == joueurIA.id: CONTINUER
      SI voisin.ownerId == null: CONTINUER  // Territoire neutre
      
      // Verifier les traites
      relation = trouverRelation(joueurIA.id, voisin.ownerId)
      SI relation.state == 'alliance':
        SI random() > profil.allianceBreakChance: CONTINUER
      SI relation.state == 'peace':
        CONTINUER  // Respecter la paix
      
      // Calculer le ratio de force
      forceAttaque = territoire.soldats
      forceDefense = voisin.soldats + voisin.defenseBonus
      ratio = forceAttaque / max(forceDefense, 1)
      
      SI ratio >= profil.attackMinRatio:
        score = ratio * 10
        score += valeurStrategique(voisin) * 5
        SI voisin.isCapital: score += 20
        SI voisin.buildings.length > 0: score += voisin.buildings.length * 3
        
        cibles.ajouter({
          source: territoire,
          target: voisin,
          ratio: ratio,
          score: score,
        })
  
  // Trier par score decroissant
  cibles.trier((a, b) => b.score - a.score)
  RETOURNER cibles
```

### 4.2 Logique de construction

```
FONCTION evaluerConstructions(gameState, joueurIA):
  options = []
  
  POUR CHAQUE territoire DANS joueurIA.territoires:
    POUR CHAQUE batiment DANS BATIMENTS_DISPONIBLES:
      SI peutConstruire(territoire, batiment, joueurIA):
        score = 0
        
        SELON batiment.id:
          CAS 'ferme':
            SI joueurIA.nourriture < joueurIA.habitants * 2:
              score = 80  // Priorite haute si penurie proche
            SINON:
              score = 40
          
          CAS 'puits':
            SI territoire.waterSources == 0:
              score = 70  // Priorite si pas d'eau naturelle
            SINON:
              score = 20
          
          CAS 'marche':
            score = 50 + territoire.habitants * 2
          
          CAS 'camp_militaire':
            SI joueurIA.soldats < joueurIA.territoires.length * 3:
              score = 75  // Besoin de soldats
            SINON:
              score = 30
          
          CAS 'muraille':
            SI territoire est en frontiere:
              score = 60
            SINON:
              score = 10
          
          CAS 'tour_guet':
            score = 25
        
        options.ajouter({ territoire, batiment, score })
  
  options.trier((a, b) => b.score - a.score)
  RETOURNER options
```

### 4.3 Logique de recrutement

```
FONCTION recruterSoldats(gameState, joueurIA):
  // Trouver le meilleur territoire pour recruter
  meilleur = null
  meilleurScore = 0
  
  POUR CHAQUE territoire DANS joueurIA.territoires:
    SI territoire.habitants < 3: CONTINUER  // Garder un minimum
    SI !aCampMilitaire(territoire): CONTINUER
    
    score = 0
    score += territoire.habitants * 5  // Plus d'habitants = plus de potentiel
    SI estEnFrontiere(territoire): score += 20  // Priorite aux frontieres
    SI territoire.soldats < 3: score += 15  // Territoire vulnerable
    
    SI score > meilleurScore:
      meilleur = territoire
      meilleurScore = score
  
  SI meilleur != null:
    // Recruter la moitie des habitants disponibles (minimum 1)
    nombre = max(1, floor(meilleur.habitants / 2))
    recruter(meilleur.id, nombre)
```

### 4.4 Logique diplomatique

```
FONCTION evaluerDiplomatie(gameState, joueurIA, profil):
  actions = []
  
  POUR CHAQUE autreFaction DANS gameState.players:
    SI autreFaction.id == joueurIA.id: CONTINUER
    SI autreFaction.eliminated: CONTINUER
    
    relation = trouverRelation(joueurIA.id, autreFaction.id)
    
    SELON relation.state:
      CAS 'neutral':
        // Proposer alliance si ouvert et pas trop fort
        SI profil.diplomacyOpenness > 0.4:
          SI autreFaction.forceMilitaire > joueurIA.forceMilitaire * 0.8:
            actions.ajouter({ type: 'alliance', target: autreFaction.id, score: 60 })
          SINON SI profil.diplomacyOpenness > 0.6:
            actions.ajouter({ type: 'peace', target: autreFaction.id, score: 40 })
      
      CAS 'war':
        // Proposer la paix si en difficulte
        SI joueurIA.forceMilitaire < autreFaction.forceMilitaire * 0.6:
          actions.ajouter({ type: 'peace', target: autreFaction.id, score: 80 })
      
      CAS 'alliance':
        // Evaluer la trahison
        SI random() < profil.allianceBreakChance:
          SI autreFaction.territoires.some(t => estVulnerable(t)):
            actions.ajouter({ type: 'betray', target: autreFaction.id, score: 50 })
      
      CAS 'peace':
        // Rien de special, attendre l'expiration
        PASSER
  
  actions.trier((a, b) => b.score - a.score)
  RETOURNER actions
```

### 4.5 Logique du pouvoir de faction

```
FONCTION evaluerPouvoir(gameState, joueurIA):
  SELON joueurIA.faction.power.id:
    CAS 'charge_brutale':  // Lames d'Acier
      // Activer avant une attaque importante
      SI prochainAssautPlanifie() ET ratioForce < 1.8:
        RETOURNER 0.9
      RETOURNER 0.2
    
    CAS 'pillage_majeur':  // Pillards du Crépuscule
      // Activer si on va conquérir un territoire riche
      SI prochainAssautPlanifie() ET cible.argentEstime > 50:
        RETOURNER 0.8
      RETOURNER 0.1
    
    CAS 'impot_dore':  // Guilde Dorée
      // Activer quand on a beaucoup de territoires
      SI joueurIA.territoires.length >= 6:
        RETOURNER 0.9
      RETOURNER 0.3
    
    CAS 'mimesis':  // Caméléons
      // Copier le pouvoir le plus utile
      meilleurPouvoir = evaluerPouvoirsAdversaires(gameState, joueurIA)
      SI meilleurPouvoir.utilite > 0.6:
        RETOURNER 0.8
      RETOURNER 0.3
    
    CAS 'sabotage':  // Ordre du Silence
      // Saboter le joueur le plus fort
      joueurPlusFort = trouverJoueurPlusFort(gameState, joueurIA)
      SI joueurPlusFort.ratioControle > 0.4:
        RETOURNER 0.9
      RETOURNER 0.4
```

## 5. Adaptation par faction

L'IA ajuste ses parametres selon la faction qu'elle controle :

```typescript
function adjustProfileForFaction(base: AIProfile, factionId: string): AIProfile {
  const adjusted = { ...base };
  
  switch (factionId) {
    case 'lames_acier':
      adjusted.aggressiveness += 0.15;
      adjusted.recruitThreshold += 0.5;
      adjusted.attackMinRatio -= 0.2;
      break;
    
    case 'pillards_crepuscule':
      adjusted.aggressiveness += 0.1;
      adjusted.riskTolerance += 0.15;
      adjusted.allianceBreakChance += 0.05;
      break;
    
    case 'guilde_doree':
      adjusted.economicFocus += 0.2;
      adjusted.buildPriority += 0.15;
      adjusted.savingsTarget += 30;
      adjusted.aggressiveness -= 0.1;
      break;
    
    case 'cameleons':
      adjusted.diplomacyOpenness += 0.15;
      adjusted.riskTolerance += 0.1;
      adjusted.allianceBreakChance += 0.03;
      break;
    
    case 'ordre_silence':
      adjusted.aggressiveness -= 0.1;
      adjusted.diplomacyOpenness -= 0.1;
      adjusted.riskTolerance += 0.1;
      break;
  }
  
  // Clamper toutes les valeurs entre 0 et 1
  for (const key of Object.keys(adjusted)) {
    if (typeof adjusted[key] === 'number' && key !== 'savingsTarget' 
        && key !== 'recruitThreshold' && key !== 'attackMinRatio'
        && key !== 'reactionSpeed' && key !== 'maxSimultaneousWars') {
      adjusted[key] = Math.max(0, Math.min(1, adjusted[key]));
    }
  }
  
  return adjusted;
}
```

## 6. Timing et performance

### 6.1 Delai de reflexion simule

Pour donner l'impression d'une reflexion naturelle, l'IA attend un delai avant d'agir :

| Difficulte | Delai par action | Delai total max |
|------------|-----------------|-----------------|
| Facile | 800ms - 1500ms | 8s |
| Normal | 500ms - 1000ms | 6s |
| Agressif | 300ms - 600ms | 4s |

### 6.2 Performance

- L'evaluation de la situation doit prendre < 10ms
- Le choix de strategie doit prendre < 5ms
- Chaque action individuelle doit prendre < 5ms
- Le tour complet de l'IA (hors delai simule) doit prendre < 50ms