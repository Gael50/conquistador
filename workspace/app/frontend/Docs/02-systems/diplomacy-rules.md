# Conquistador (Beta) — Règles diplomatiques

## 1. États relationnels

Chaque paire de factions possède un état relationnel. L'état par défaut est **Neutre**.

| État | Code | Durée | Effets |
|------|------|-------|--------|
| **Neutre** | `neutral` | Permanent | Aucune restriction ni bonus |
| **En guerre** | `war` | Jusqu'à paix/alliance | Attaque autorisée, échange interdit |
| **Paix** | `peace` | 3 tours | Attaque interdite, échange autorisé |
| **Alliance** | `alliance` | 5 tours | Attaque interdite, échange avec bonus +10% |

## 2. Transitions d'état

```
                    ┌──────────┐
         ┌─────────│  NEUTRE  │─────────┐
         │         └──────────┘         │
         │ (attaque)       (proposition)│
         ▼                              ▼
   ┌──────────┐                  ┌──────────┐
   │ EN GUERRE│◄─── (trahison)──│  ALLIANCE │
   └──────────┘                  └──────────┘
         │                              │
         │ (carte Paix)    (expiration) │
         ▼                              ▼
   ┌──────────┐                  ┌──────────┐
   │   PAIX   │──(expiration)──▶│  NEUTRE  │
   └──────────┘                  └──────────┘
```

### Transitions autorisées

| De | Vers | Déclencheur |
|----|------|-------------|
| Neutre → En guerre | Attaque lancée |
| Neutre → Paix | Carte Paix acceptée |
| Neutre → Alliance | Carte Alliance acceptée |
| En guerre → Paix | Carte Paix acceptée |
| En guerre → Alliance | Carte Alliance acceptée (rare) |
| Paix → Neutre | Expiration (3 tours) |
| Paix → En guerre | Attaque (trahison — malus) |
| Alliance → Neutre | Expiration (5 tours) |
| Alliance → En guerre | Attaque (trahison grave — malus lourd) |

## 3. Propositions diplomatiques

### 3.1 Proposer la paix (carte Paix)

**Conditions :**
- Carte Paix disponible
- Relation actuelle : Neutre ou En guerre
- Pas de paix déjà active

**Processus :**
1. Le joueur actif joue la carte Paix et sélectionne la faction cible
2. Si IA : décision automatique selon la personnalité et la situation
3. Si humain : notification et choix accepter/refuser
4. Si accepté : relation passe à Paix pour 3 tours
5. Si refusé : aucun changement, journalisé

**Décision IA :**
```
probabilité_acceptation = base_selon_difficulté
  + bonus_si_en_guerre_et_faible (+30%)
  + bonus_si_rapport_force_défavorable (+20%)
  - malus_si_avantage_militaire (-25%)
  - malus_si_difficulté_agressive (-15%)
```

### 3.2 Proposer une alliance (carte Alliance)

**Conditions :**
- Carte Alliance disponible
- Relation actuelle : Neutre ou Paix
- Pas d'alliance déjà active avec cette faction

**Processus :**
1. Le joueur actif joue la carte Alliance et sélectionne la faction cible
2. Même processus de décision que la paix
3. Si accepté : relation passe à Alliance pour 5 tours
4. Si refusé : aucun changement

**Effets de l'alliance :**
- Interdiction d'attaque mutuelle
- Échanges commerciaux avec bonus de +10%
- Visibilité partielle des ressources de l'allié (total uniquement)
- Pas d'obligation de défense mutuelle

### 3.3 Échange commercial (carte Échange)

**Conditions :**
- Carte Échange disponible
- Relation : Neutre, Paix ou Alliance (PAS En guerre)
- Au moins une ressource à proposer

**Processus :**
1. Le joueur sélectionne la faction cible
2. Il compose une offre : X ressource_A contre Y ressource_B
3. L'autre joueur accepte ou refuse
4. Si accepté : transfert immédiat

**Taux de change suggérés (indicatifs) :**

| Ressource | Valeur relative |
|-----------|----------------|
| 1 Argent | 1.0 |
| 1 Eau | 1.5 |
| 1 Nourriture | 1.2 |

## 4. Trahison

### 4.1 Rupture de paix

Attaquer une faction avec laquelle on a un cessez-le-feu actif :

**Conséquences :**
- La paix est immédiatement rompue
- Passage en état En guerre
- Malus diplomatique : les futures propositions de paix de cette faction ont -20% de chance d'acceptation par l'IA
- Journal : "⚠️ [Faction] rompt le cessez-le-feu avec [Faction] !"

### 4.2 Rupture d'alliance

Attaquer un allié :

**Conséquences :**
- L'alliance est immédiatement rompue
- Passage en état En guerre
- Malus diplomatique lourd : -40% sur toutes les futures propositions diplomatiques (avec toutes les factions)
- La faction trahie reçoit un bonus de moral : +10% force de défense pendant 3 tours
- Journal : "🔥 TRAHISON ! [Faction] attaque son allié [Faction] !"

## 5. Matrice relationnelle

La matrice est symétrique. L'état entre A et B est le même que entre B et A.

```typescript
interface DiplomaticRelation {
  factionA: string;
  factionB: string;
  state: 'neutral' | 'war' | 'peace' | 'alliance';
  remainingTurns: number; // -1 pour neutre et guerre
  betrayalMalus: number;  // Malus cumulé de trahisons
  establishedAtTurn: number;
}

// Initialisation : toutes les paires en "neutral"
function initDiplomacy(factions: Faction[]): DiplomaticRelation[] {
  const relations: DiplomaticRelation[] = [];
  for (let i = 0; i < factions.length; i++) {
    for (let j = i + 1; j < factions.length; j++) {
      relations.push({
        factionA: factions[i].id,
        factionB: factions[j].id,
        state: 'neutral',
        remainingTurns: -1,
        betrayalMalus: 0,
        establishedAtTurn: 0
      });
    }
  }
  return relations;
}
```

## 6. Expiration des traités

À chaque début de tour du premier joueur :

```typescript
function updateTreaties(relations: DiplomaticRelation[], currentTurn: number): void {
  for (const rel of relations) {
    if (rel.state === 'peace' || rel.state === 'alliance') {
      rel.remainingTurns--;
      if (rel.remainingTurns <= 0) {
        const oldState = rel.state;
        rel.state = 'neutral';
        rel.remainingTurns = -1;
        journal.add(`🤝 Le traité de ${oldState === 'peace' ? 'paix' : 'alliance'} entre ${rel.factionA} et ${rel.factionB} a expiré.`);
      }
    }
  }
}
```

## 7. Restrictions par état

| Action | Neutre | En guerre | Paix | Alliance |
|--------|--------|-----------|------|----------|
| Attaquer | ✅ (déclenche guerre) | ✅ | ⚠️ (trahison) | ⚠️ (trahison grave) |
| Proposer paix | ✅ | ✅ | ❌ (déjà en paix) | ❌ |
| Proposer alliance | ✅ | ❌ | ✅ | ❌ (déjà alliés) |
| Échanger | ✅ | ❌ | ✅ | ✅ (+10% bonus) |
| Voir ressources | ❌ | ❌ | ❌ | ✅ (total uniquement) |