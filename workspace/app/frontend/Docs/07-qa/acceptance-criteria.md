# Conquistador (Beta) — Criteres d'acceptation

## 1. Systeme economique

### AC-ECO-01 : Production de base
- **Etant donne** un joueur possedant 1 territoire sans batiment
- **Quand** la phase de production s'execute
- **Alors** le joueur recoit +15 argent, +0 nourriture, +eau selon waterSources du territoire

### AC-ECO-02 : Production avec ferme
- **Etant donne** un territoire avec 1 ferme et 3 fermiers
- **Quand** la phase de production s'execute
- **Alors** le territoire produit 3 * 3 = 9 nourriture

### AC-ECO-03 : Production avec marche
- **Etant donne** un territoire avec 1 marche et 10 habitants
- **Quand** la phase de production s'execute
- **Alors** le territoire produit 15 + 10 = 25 argent (base + bonus marche)

### AC-ECO-04 : Consommation de nourriture
- **Etant donne** un joueur avec 20 habitants au total
- **Quand** la phase de consommation s'execute
- **Alors** 20 nourriture est consommee

### AC-ECO-05 : Consommation d'eau
- **Etant donne** un joueur avec 20 habitants au total
- **Quand** la phase de consommation s'execute
- **Alors** 10 eau est consommee (0.5 par habitant)

### AC-ECO-06 : Penurie de nourriture
- **Etant donne** un joueur avec 0 nourriture et 20 habitants
- **Quand** la phase de consommation s'execute
- **Alors** 10% des habitants meurent (2 habitants), une notification critique s'affiche

### AC-ECO-07 : Penurie d'eau
- **Etant donne** un joueur avec 0 eau
- **Quand** la phase de consommation s'execute
- **Alors** la production de nourriture est reduite de 50% au tour suivant

## 2. Systeme de combat

### AC-CMB-01 : Calcul de force d'attaque
- **Etant donne** un territoire avec 10 soldats
- **Quand** le joueur lance un assaut
- **Alors** la force d'attaque est 10 (1 par soldat)

### AC-CMB-02 : Bonus de defense terrain
- **Etant donne** un territoire montagne avec 5 soldats defenseurs
- **Quand** un assaut est lance contre ce territoire
- **Alors** la force de defense est 5 + 2 = 7 (bonus montagne)

### AC-CMB-03 : Victoire ecrasante
- **Etant donne** un ratio attaque/defense >= 3.0
- **Quand** le combat est resolu
- **Alors** l'attaquant perd 10% de ses soldats, le defenseur perd 80%, le territoire est conquis

### AC-CMB-04 : Defaite totale
- **Etant donne** un ratio attaque/defense < 0.5
- **Quand** le combat est resolu
- **Alors** l'attaquant perd 60% de ses soldats, le defenseur perd 10%, pas de conquete

### AC-CMB-05 : Pillage
- **Etant donne** une victoire avec conquete
- **Quand** le combat est resolu
- **Alors** l'attaquant recoit 50% de l'argent du territoire conquis

### AC-CMB-06 : Territoire neutre
- **Etant donne** un territoire sans proprietaire
- **Quand** un joueur lance un assaut
- **Alors** la force de defense est 0, conquete automatique

## 3. Systeme diplomatique

### AC-DIP-01 : Proposition d'alliance
- **Etant donne** deux factions en etat neutre
- **Quand** le joueur propose une alliance
- **Alors** l'autre faction recoit la proposition et peut accepter ou refuser

### AC-DIP-02 : Alliance active
- **Etant donne** deux factions alliees
- **Quand** un joueur tente d'attaquer son allie
- **Alors** l'attaque est bloquee avec un message d'erreur

### AC-DIP-03 : Trahison
- **Etant donne** deux factions alliees
- **Quand** un joueur rompt l'alliance et attaque
- **Alors** l'alliance est brisee, un malus diplomatique de -20 est applique, l'attaque procede

### AC-DIP-04 : Expiration de traite
- **Etant donne** une paix de 3 tours
- **Quand** 3 tours sont ecoules
- **Alors** la relation revient a neutre, une notification est affichee

## 4. Systeme de construction

### AC-BLD-01 : Construction valide
- **Etant donne** un joueur avec 50 argent et un territoire sans ferme
- **Quand** le joueur construit une ferme (cout: 50)
- **Alors** la ferme est ajoutee, 50 argent deduit, notification de succes

### AC-BLD-02 : Argent insuffisant
- **Etant donne** un joueur avec 30 argent
- **Quand** le joueur tente de construire une ferme (cout: 50)
- **Alors** la construction est refusee avec message "Argent insuffisant"

### AC-BLD-03 : Limite par territoire
- **Etant donne** un territoire avec deja 1 ferme (limite: 1)
- **Quand** le joueur tente de construire une 2eme ferme
- **Alors** la construction est refusee avec message "Limite atteinte"

### AC-BLD-04 : Effet du batiment
- **Etant donne** un territoire avec un puits nouvellement construit
- **Quand** la phase de production s'execute
- **Alors** le territoire produit +5 eau supplementaire

## 5. Pouvoirs de faction

### AC-PWR-01 : Charge Brutale (Lames d'Acier)
- **Etant donne** le pouvoir actif
- **Quand** le joueur lance un assaut
- **Alors** la force d'attaque est multipliee par 1.5, cooldown de 4 tours

### AC-PWR-02 : Impot Dore (Guilde Doree)
- **Etant donne** le pouvoir actif et 5 territoires
- **Quand** la phase de production s'execute
- **Alors** +20 argent bonus, cooldown de 3 tours

### AC-PWR-03 : Mimesis (Cameleons)
- **Etant donne** le pouvoir actif
- **Quand** le joueur choisit une faction cible
- **Alors** le pouvoir de la cible est copie pour 2 tours, cooldown de 5 tours

### AC-PWR-04 : Sabotage (Ordre du Silence)
- **Etant donne** le pouvoir actif
- **Quand** le joueur choisit une faction cible
- **Alors** la production de la cible est reduite de 30% pendant 2 tours, cooldown de 4 tours

### AC-PWR-05 : Pillage Majeur (Pillards du Crepuscule)
- **Etant donne** le pouvoir actif
- **Quand** le joueur conquiert un territoire
- **Alors** le pillage est double (100% au lieu de 50%), cooldown de 3 tours

## 6. Conditions de victoire/defaite

### AC-VIC-01 : Domination
- **Etant donne** un joueur controlant 12+ territoires (60%)
- **Quand** cette situation persiste pendant 3 tours consecutifs
- **Alors** le joueur gagne par domination

### AC-VIC-02 : Elimination militaire
- **Etant donne** un joueur avec 0 soldats
- **Quand** cette situation persiste pendant 3 tours consecutifs
- **Alors** le joueur est elimine

### AC-VIC-03 : Elimination territoriale
- **Etant donne** un joueur avec 0 territoires
- **Quand** son dernier territoire est conquis
- **Alors** le joueur est elimine immediatement

### AC-VIC-04 : Capitulation
- **Etant donne** un joueur en jeu
- **Quand** le joueur clique "Capituler" et confirme
- **Alors** le joueur est elimine, ses territoires deviennent neutres

## 7. Interface utilisateur

### AC-UI-01 : Selection de territoire
- **Etant donne** l'ecran de jeu affiche
- **Quand** le joueur clique sur un territoire
- **Alors** le territoire est surligne et le panneau info s'affiche en < 100ms

### AC-UI-02 : Carte d'action
- **Etant donne** une carte d'action disponible
- **Quand** le joueur clique dessus
- **Alors** le mode d'action correspondant s'active

### AC-UI-03 : Carte d'action indisponible
- **Etant donne** une carte d'action deja jouee ce tour
- **Quand** le joueur tente de cliquer
- **Alors** rien ne se passe, un tooltip explique pourquoi

### AC-UI-04 : Notification de production
- **Etant donne** la phase de production terminee
- **Quand** les ressources changent
- **Alors** des animations "+X" vertes apparaissent pres des compteurs

### AC-UI-05 : Journal de guerre
- **Etant donne** un evenement significatif (combat, construction, diplomatie)
- **Quand** l'evenement se produit
- **Alors** une entree est ajoutee au journal avec icone, tour et message

## 8. Multijoueur

### AC-NET-01 : Creation de salon
- **Etant donne** un joueur sur l'ecran lobby
- **Quand** il clique "Creer"
- **Alors** un salon est cree avec un code a 6 caracteres

### AC-NET-02 : Rejoindre un salon
- **Etant donne** un salon existant avec des places libres
- **Quand** un joueur entre le code et clique "Rejoindre"
- **Alors** il rejoint le salon et tous les joueurs voient la mise a jour

### AC-NET-03 : Synchronisation
- **Etant donne** 2 joueurs en partie reseau
- **Quand** un joueur effectue une action
- **Alors** l'autre joueur voit le resultat en < 500ms

### AC-NET-04 : Deconnexion
- **Etant donne** un joueur en partie reseau
- **Quand** il se deconnecte
- **Alors** les autres joueurs sont notifies en < 5s

## 9. Tutoriel

### AC-TUT-01 : Progression
- **Etant donne** le tutoriel a l'etape N
- **Quand** le joueur effectue l'action requise
- **Alors** le tutoriel avance a l'etape N+1

### AC-TUT-02 : Skip
- **Etant donne** le tutoriel en cours
- **Quand** le joueur clique "Passer"
- **Alors** le tutoriel se termine, le joueur est en partie libre

### AC-TUT-03 : Replay
- **Etant donne** le tutoriel deja complete
- **Quand** le joueur va dans Options > Rejouer tutoriel
- **Alors** le tutoriel recommence a l'etape 1