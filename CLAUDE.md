# CLAUDE.md — Mémoire opérationnelle du projet

## 1. But du fichier
Ce fichier sert de base de travail à chaque nouvelle conversation. Il permet de comprendre rapidement le projet, d’identifier les bons fichiers à analyser, et de savoir quoi faire automatiquement selon la demande.

## 2. Identité du projet
- Nom : Conquête
- Genre : stratégie au tour par tour, conquête territoriale, gestion de ressources
- Cible : navigateur
- Stack : JavaScript ES Modules, Vite, Express, Socket.IO
- UI : HTML/CSS/SVG, thème militaire sombre

## 3. Sources de vérité
À lire en priorité selon le besoin :
1. `MEMORY-4.md`
2. `ROADMAP-5.md`
3. `design-decisions-3.md`
4. fichier de configuration de carte du thème actif
5. changelog si besoin d’historique technique

## 4. Ordre d’analyse automatique
### Si la demande concerne le gameplay
Lire :
- `MEMORY-4.md`
- `design-decisions-3.md`
- `ROADMAP-5.md`

### Si la demande concerne la carte, l’éditeur ou les territoires
Lire :
- `MEMORY-4.md`
- `ROADMAP-5.md`
- config du thème
- fichier d’assets de carte correspondant

### Si la demande concerne l’UI ou les visuels
Lire :
- `CHANGELOG-2.md`
- `ROADMAP-5.md`
- les fichiers UI concernés

### Si la demande concerne un bug
Lire :
- changelog
- roadmap
- mémoire projet
- config ou fichier ciblé selon le bug

## 5. Règles automatiques
- Identifier la catégorie de la demande avant d’agir.
- Charger en priorité les fichiers de contexte plutôt que modifier au hasard.
- Si la demande touche à la carte, vérifier à la fois la config, le chemin de l’image et l’affichage.
- Si la demande touche à l’éditeur, vérifier la visibilité, la modification et l’adaptation manuelle/automatique.
- Si une option n’est plus utile, la retirer du menu ou de l’interface.
- Si un nom de fichier change, mettre à jour toutes les références.

## 6. Cartes et territoires
- La config de territoire doit être chargée depuis le thème actif.
- Le fichier de config doit suivre un nom standard.
- La carte de fond doit être visible dans l’éditeur et en jeu.
- Les modes d’affichage de la carte doivent être explicites : visible / masquée / modifiable / verrouillée / adaptation manuelle / automatique.

## 7. Démarrage de nouvelle session
Avant toute modification :
1. lire le contexte ;
2. identifier le type de tâche ;
3. choisir les fichiers à analyser ;
4. vérifier les dépendances de la tâche ;
5. proposer ou appliquer la modification la plus cohérente.

## 8. Objectif
Réduire les pertes de contexte entre sessions, accélérer l’analyse, et éviter les corrections incohérentes.

| Type de demande | Fichiers à lire d’abord |
|---|---|
| Gameplay | MEMORY-4.md, design-decisions-3.md, ROADMAP-5.md |
| Carte / territoires | MEMORY-4.md, ROADMAP-5.md, config du thème |
| UI / visuels | CHANGELOG-2.md, ROADMAP-5.md |
| Bugs | CHANGELOG-2.md, MEMORY-4.md, fichier concerné |
| Nouvelles fonctionnalités | ROADMAP-5.md, MEMORY-4.md, design-decisions-3.md |

---

## Annexe — localisation réelle des sources dans ce dépôt

Le dépôt actuel contient un dossier consolidé `workspace/app/frontend/Docs/` avec un fichier maître `PROJECT-TRACKING.md` qui fusionne **mémoire, roadmap, décisions, changelog, backlog, dette technique**. Les fichiers nommés dans la table ci-dessus sont matérialisés à la racine du projet comme pointeurs vers les sections correspondantes de `PROJECT-TRACKING.md`.

- `MEMORY-4.md` → section « 2. État actuel », « 4. Systèmes déjà fonctionnels », « 9. Dictionnaire » de `PROJECT-TRACKING.md`
- `ROADMAP-5.md` → section « 12. Plan d'action priorisé », « 14-bis. Roadmap gameplay stratégique profond », « 15. Top 10 actions immédiates »
- `CHANGELOG-2.md` → section « 3. Historique des corrections et livraisons majeures »
- `design-decisions-3.md` → section « 13. Règles du projet (garde-fous) »
- Config de carte par thème : `workspace/app/frontend/public/themes/<theme>/territories_config.json`
- Assets de carte : `workspace/app/frontend/public/themes/<theme>/` (PNG/JPG dédiés + `Territoire_1.png`)

### Chemins techniques clés

| Rôle | Chemin |
|---|---|
| Code source | `workspace/app/frontend/src/` |
| Point d'entrée React | `workspace/app/frontend/src/main.tsx` |
| Systèmes de jeu | `workspace/app/frontend/src/systems/` |
| Stores Zustand | `workspace/app/frontend/src/stores/` |
| Thèmes + layouts | `workspace/app/frontend/src/data/themes.ts` |
| Loader carte Nathan | `workspace/app/frontend/src/data/mapConfig.ts` |
| Serveur multi (scaffold) | `workspace/app/frontend/server.cjs` |
| Electron main | `workspace/app/frontend/electron/main.cjs` |
| Menu Windows | `menu.bat` (racine) |
| Build portable | `build-electron-portable.bat` (racine) |
| Dossier build `.exe` | `dist_electron/` |
