# CONQUISTADOR — Dossier de Suivi Complet

> Source de vérité opérationnelle pour le projet Conquistador (Beta).
> Fusion roadmap + historique + backlog + dictionnaire + dette technique + plan d'action.
> Basé sur l'état réel du code au **2026-04-25 (rev session correctif massif Lots 1-6)**.

---

## Résumé exécutif

Conquistador est un jeu de stratégie au tour par tour asymétrique à 5 factions, construit en **React 18 + TypeScript + Vite + Zustand + shadcn/ui + Tailwind**. L'architecture est modulaire (models / data / core / systems / components / stores) avec un EventBus central, un TurnManager static orchestrant 6 phases, une couche saison + timeline stratégique, et désormais une couche profil HUD + defaults persistés + loyauté + météo + doctrines.

**État actuel** :
- **Gameplay solo + hotseat fonctionnels** (fix chaîne ACTION→RESOLUTION→END + Hotseat ModeCard active + délais inter-phases configurables).
- **Multijoueur LAN / en ligne** : scaffold serveur Express + Socket.IO (`server.cjs`) **+ NetworkManager front** câblé.
- **Desktop portable Windows** : `Conquistador-0.9.7-portable.exe` + IPC `quitApp` / `showSaveDialog` / `showOpenDialog` / `writeJsonFile` / `readJsonFile`.
- **HUD Editor** → remplacé par **Éditeur Unifié** (`/editor`). Routes legacy `/editor/hud` et `/editor/territories` portent désormais un **banner de déprécation** + redirect.
- **Saisons dynamiques** + **Timeline stratégique** + **TerritorialAlerts** + **PhaseFlash** désormais perceptible grâce aux délais `ui.phaseDisplayMs`.
- **Diplomatie profonde** + **Renseignement** complet (IntelligenceSystem + IntelligenceModal + IntelResultPopup persistant).
- **Ravitaillement** : `SupplySystem` BFS capitale + overlay carte toggle "Ravito" (liens dashes + anneau red pulsant cut-off).
- **Taxation 3 niveaux** : logique + UI 3 boutons TopBar (low/normal/high, ×0.7/1.0/1.3 argent, +0.02/0/-0.03 croissance).
- **Loyauté + rébellion** : `LoyaltySystem` tick fin de tour, seuil 25 → fuite 20 % habitants / 25 % soldats.
- **Météo régionale** : `WeatherSystem` 6 événements pondérés saison, modifier nourriture/eau ciblé région.
- **Doctrines** : 5 voies (économique / militaire / diplomatique / érudite / culturelle).
- **Mouvement soldats UI** : `MovementModal` source/target/count, slider 1/½/Max.
- **Boutons Quitter** : IPC `app.quit()` + bouton Home dédié sous Electron.
- **Popups / tooltips clampés viewport** : classe globale `.clamp-viewport` + flip RichTooltip.
- **Audio robuste** : probe HEAD parallèle au boot, LRU cache 16, fallback `theme:*` → `intro`, retry auto sur error.
- **Defaults persistés** : `defaultsStore` v1 + `repairProfile` (graphics/HUD/audio/paths) + clamp coords HUD invalides.
- **Profils HUD** : `hudProfileStore` skeleton (5 built-ins : Défaut / Compact 1366×768 / Large TV 4K / Pro minimaliste / Streamer).
- **Exports HUD/Territoires** mémorisent dernier dossier via `defaults.paths.last*ExportDir`.
- **Auto-tutoriel first launch** : trigger `conquistador_first_launch` au mount GameScreen.
- **Règles configurables** : 21 règles + 4 presets (Classique / Rapide / Total War / Économique).
- **Tests E2E** : `playwright.config.ts` + `e2e/boot.spec.ts` (3 specs smoke).
- **Repo** : `.gitignore` racine ignore dist/ dist_electron/ node_modules/ logs/ playwright-report/.

**Prochaines priorités (top 3)** :
1. **UI Doctrines** + **UI Loyauté HUD** : sélecteurs pour exposer les systèmes M2/M6 livrés backend.
2. **Visualisation Météo + Loyauté** sur carte (overlay régional, jauge par territoire).
3. **Tests stabilité multijoueur réels** : scenarios 2–5 joueurs LAN + WAN, reconnexion socket, rupture hôte.

---

## 1. Vue d'ensemble

| Dimension | Valeur |
|---|---|
| Nom produit (UI) | **Conquistador** |
| Version | Beta v0.9.7 |
| Stack front | React 18 + TypeScript + Vite 5 + Zustand + shadcn/ui + Tailwind 3 |
| Stack serveur | Express + Socket.IO (scaffold, port 3001) |
| Packaging desktop | Electron 31 + electron-builder 24 (opérationnel) |
| Cible principale | Web + Desktop Windows portable |
| Nombre de factions | 5 (Lames d'Acier, Pillards du Crépuscule, Guilde Dorée, Caméléons, Ordre du Silence) |
| Territoires | 20 interconnectés |
| Thèmes visuels | 4 (Medieval, Futuristic, Apocalyptic, Space) |
| Phases par tour | 6 (Préparation / Production / Consommation / Action / Résolution / Fin) |
| Saisons | 4 (Printemps / Été / Automne / Hiver) × 3 rounds chacune |
| Modes de victoire | 3 (élimination, domination totale, domination majoritaire) |
| Règles configurables | 15 |
| Stores Zustand | 5 (game, tutorial, fx, audio, rules) |
| Systèmes | 11 (Economy, Combat, Diplomacy, Building, Movement, Recruitment, Victory, AI, Events, FactionPower, Season, Audio) |

---

## 2. État actuel du projet

### 2.1 Ce qui fonctionne réellement (validé via build)

**Build & deploy**
- ✅ `npm run build` → `dist/` web (base `/`), ~5.7-8.5s, 1968 modules (rev session correctif Lots 1-6).
- ✅ `npm run build:electron` → `dist/` electron (base `./`).
- ✅ `npx electron-builder --win portable` → `dist_electron/Conquistador-0.9.7-portable.exe`.
- ✅ `npx tsc --noEmit` → exit 0 à chaque step.
- 🟡 `npm run test:e2e` → 3 specs configurées (boot.spec.ts), nécessite `npx playwright install chromium` une fois.

**Boucle de tour**
- ✅ ACTION chaîne automatiquement vers RESOLUTION→END→nouveau joueur (fix racine).
- ✅ `status === PLAYING` guard partout.
- ✅ GameScreen useEffect + AISystem turn:start sans double-advance.

**Factions (5)**
- ✅ Lames d'Acier : +25% attaque (passif, câblé Combat).
- ✅ Pillards du Crépuscule : pillage ×2 (passif, câblé Combat).
- ✅ Guilde Dorée : +50% revenus (passif, câblé Economy).
- ✅ Caméléons : copie pouvoir 1 tour (actif, `FactionPowerSystem`).
- ✅ Ordre du Silence : sabotage -30% 2 tours (actif, `FactionPowerSystem`).

**IA (4 difficultés)**
- ✅ EASY / NORMAL / AGGRESSIVE / NIGHTMARE.
- ✅ Heuristique recrutement / construction / assaut.
- ✅ Activation automatique des pouvoirs actifs (probabilité par difficulté).
- ✅ Stop auto si game.status !== PLAYING.

**Modes**
- ✅ SOLO (1 humain + 4 IA).
- ✅ HOTSEAT (slots Humain/IA/Vide librement configurables) ← **fix du jour**.
- 🟡 LAN / ONLINE : Lobby UI affiche bannière honnête, redirige vers serveur backend scaffoldé.

**Saisons & timeline**
- ✅ Cycle Printemps → Été → Automne → Hiver (3 rounds chacune).
- ✅ Modificateurs globaux food / water / combat / growth / event.
- ✅ Journal log automatique à chaque changement.
- ✅ Timeline stratégique basse toujours visible.

**UI**
- ✅ Home moderne, theme-aware, typo `clamp(3.5rem,10vw,8.5rem)`.
- ✅ 3 ModeCards inline (Solo primaire / Hotseat / Multijoueur).
- ✅ TopBar : 6 phases timeline mini, 4 ressources avec tooltips natifs, bouton Pouvoir avec LED + cooldown overlay, mute audio.
- ✅ DiplomacySidePanel : 5 slots, nom complet, mini-stats territoires+soldats, leader badge, état diplomatique, pulse tour actuel (plus de numéros 1-5).
- ✅ TerritoryPanel flottant : bâtiments, capacités, défense, eau, valeur stratégique, prévision production locale, actions contextuelles, sabotage/boost status.
- ✅ WarJournal : récents en haut, scrollbar mince, padding optimisé, icônes par catégorie.
- ✅ FxToasts : accent bar glow par kind (8 types), shadow renforcée.
- ✅ GameMap : 2D plat (plus de scale-1.25), FX pulse polygon + labels flottants, animations `fxPulse` 1.5s.
- ✅ GameOverModal cinématique : vignette faction color, glow 80px, banner "Cérémonie du Triomphe/Chute", 9 StatCards, motto italique, badge condition, 3 actions.
- ✅ StrategicTimeline basse : saison + ordre factions + signaux (trêves, pouvoirs, famine, collapse).
- ✅ RulesModal : 15 règles, 6 catégories, toggles/inputs, persistence localStorage.
- ✅ TerritoryEditor standalone (`/editor/territories`) : liste, edit, drag SVG, voisins bilatéraux, import/export JSON, undo.
- ✅ HUDEditor (`/editor`) : inputs num, grille, snap 10px, preview, undo, clavier, reset zone.
- ✅ HUD layout persisté localStorage (sync Web ↔ .exe portable).

**Infra**
- ✅ `server.cjs` Express + Socket.IO (lazy load).
- ✅ Electron main + preload + builder config fonctionnels.
- ✅ `menu.bat` 8 options, `build-electron-portable.bat` autonome.
- ✅ Paths relatifs `./` en build électron, HashRouter auto sous file://.

### 2.2 Ce qui est scaffoldé / partiel

- 🟡 **server.cjs** : REST lobby (`/api/lobbies`, `/join`, `/state`, `/sync`, `/probe`, `/ping`, `/upnp`) + Socket.IO events (`join`, `action`, `state`, `peer:*`) + middleware auth password + version + throttle IP. En mémoire, sans persistance.
- 🟡 **Client NetworkManager + sync temps réel** : `src/core/NetworkManager.ts` câblé, `wireNetworkMirror()` actif dans `systems/index.ts`, utilisé par `Lobby.tsx` + `AutoHostPage.tsx` (create/join REST, Socket.IO optionnel avec handshake auth, mirror d'actions via eventBus, sync gameState host→guests toutes 5 s). Serveur = relais (bulletin board), non autoritatif. Sync fonctionne mais pas de validation serveur des actions, polling ~1.5 s sans Socket.IO, reconnexion auto partielle.
- 🟡 **Salon multijoueur interactif** : `Lobby.tsx` + `AutoHostPage.tsx` opérationnels — création/rejoindre serveur réel, password (défaut `1998`), player list live via `net:lobby_update`, lancement de partie. Sync complète host↔guests sur une partie entière non validée end-to-end en conditions réelles LAN.
- 🟡 **Audio** : AudioSystem multi-pistes avec rotation aléatoire (`AUDIO_BANK`), assetUrl helper file:// compatible. Intro `intro.mp3` + `sfx/explosion.mp3` présents ; thèmes ambient + autres SFX = fallback silencieux (fichiers non fournis).
- 🟡 **Tutoriel** : TutorialOverlay + TutorialStore complets, `startTutorial` jamais appelé automatiquement.
- 🟡 **MovementSystem** : fonctionnel mais pas d'UI humain ni d'usage par l'IA.
- 🟡 **Icône .exe** : spec écrite `electron/resources/ICON-SPEC.md`, pas de `.ico` généré.
- 🟡 **Rébellions** : représentées uniquement comme événement aléatoire `revolte` dans `EventSystem.ts` (sabotage territoire 2 tours). Pas de mécanique loyauté-driven ni de soulèvement scripté.
- 🟡 **Crises majeures** : `EventSystem` livre 10 catastrophes discrètes (sécheresse, peste, famine, tempête, incendie, mutinerie, crise diplomatique, effondrement minier, révolte, saboteur). Pas de crises multi-tours scriptées avec phases/objectifs.

### 2.3 Ce qui n'est pas implémenté

- ❌ **Éditeur de pouvoirs de faction** : `FactionPowerModal.tsx` n'est qu'un activateur du pouvoir existant. Aucun CRUD, aucune route `/editor/powers`.
- ❌ **Panthéon / historique local des parties** : aucun store, aucune persistance cross-match, aucune UI de consultation.
- ❌ **Tests E2E Playwright** : `@playwright/test` + `playwright` en devDependencies, aucun `playwright.config.*`, aucun `*.spec.ts`, aucun dossier `e2e/` ou `tests/`.
- ❌ **Météo régionale** : `SeasonSystem` applique des modificateurs globaux (monde entier), pas par région/biome.
- ❌ **Ravitaillement / lignes de supply** : aucune logique entre territoires.
- ❌ **Loyauté territoriale** : pas de champ `loyalty` ni de calcul associé.
- ❌ **Moral militaire** : pas de stat morale sur les soldats.
- ❌ **Taxation avancée** : revenus simples via habitants × marché × Guilde Dorée, aucune politique fiscale.
- ❌ **Routes commerciales** : aucune route marchande entre territoires.
- ❌ **Ressources rares** : 3 ressources (argent / eau / nourriture) uniquement.
- ❌ **Doctrines** : aucun arbre ou système doctrinaire.
- ❌ **Ordres permanents** : actions valides pour un tour uniquement.
- ❌ **Brouillard partiel** : visibilité binaire (`visible`/`hidden` par territoire), pas de fog of war dynamique.
- ❌ **Pouvoirs évolutifs** : `FactionPowerSystem` expose 5 pouvoirs fixes (cooldown + active/passive), aucune progression/déblocage.
- ❌ **Événements faction-spécifiques** : `EventSystem` events génériques, aucun filtre ou trigger par faction.

### 2.4 Ce qui est réellement implémenté (ajouts depuis P22)

- ✅ **Espionnage / Reconnaissance / Sabotage / Contre-espionnage / Infiltration** : `IntelligenceSystem.ts` + `IntelligenceModal.tsx` + `IntelResultPopup.tsx` (queue persistante fermeture manuelle). Événements eventBus `action:intel:*` + `result:intel:*`, coûts en or, flags défensifs, intégration FX + SFX + journal.
- ✅ **Auto-hébergement** : `/autohost` avec host + join par IP:port:password (défaut `1998`), middleware Socket.IO auth, throttle REST, UPnP optionnel via `nat-upnp`.
- ✅ **UltraView tracker** : `/ultraview` backlog projet persistant localStorage + export/import JSON, Ctrl+Shift+U capture rapide globale avec contexte (route/mode/tour/phase).
- ✅ **Ultrareview audit** : `/ultrareview` santé projet (routes / thèmes / assets / audio / MP / environnement).
- ✅ **Config partagée Web/.exe** : Electron IPC bridge (`src/lib/sharedStorage.ts`) hydrate localStorage depuis `userData/conquistador-config.json` au boot, mirror automatique des writes.

---

## 3. Historique des corrections et livraisons majeures

### 2026-04-25 — Session correctif massif (Lots 1-6, commit `b9ef2b0c` + suite)

| Lot | Domaine | Détail |
|---|---|---|
| 0 (pre) | Crash boot | `getTheme()` + `purgeInvalidThemePrefs` + guards multi-pages (`Home`, `SoloConfig`, `HUDEditor`, `UnifiedEditor`, `TerritoryEditor`, `UltrareviewPage`, `GameScreen`, `GameMap`) ; `ErrorBoundary` reset inclut `conquistador-*` ; `AudioSystem` retry + replay unlock ; `SupplySystem` BFS + journal malus ; `TaxLevel` model + Economy 0.7/1.0/1.3 ; `PhaseFlash` 6 couleurs |
| 1 | Urgences joueur | `TurnManager.schedulePhaseAdvance` + rule `ui.phaseDisplayMs` (default 500) ; IPC `quitApp` + bouton Home ; classe `.clamp-viewport` + flip RichTooltip + IntelResultPopup ; probe HEAD audio + LRU 16 + fallback `theme:*` → `intro` ; UI taxLevel 3 boutons TopBar |
| 2 | Robustesse + persistance | `defaultsStore` v1 (graphics/HUD/audio/paths) + `validateProfile` + `repairProfile` ; `repairAllStoredLayouts` clamp coords HUD invalides ; IPC `showSaveDialog` + `showOpenDialog` + `writeJsonFile` + `readJsonFile` ; `exportHelpers` mémorise dernier dossier ; boutons Exporter/Importer HUDEditor + UnifiedEditor |
| 3 | UX HUD | `hudProfileStore` + 5 built-ins (Défaut / Compact 1366×768 / Large TV 4K / Pro minimaliste / Streamer) + `clampPosition` + `clampSize` ; vertex handle halo pulsant + bandeau hint enrichi ; auto-tutoriel first launch via `conquistador_first_launch` |
| 4 | Gameplay exposé | `LoyaltySystem` tick fin de tour + seuil 25 → fuite 20 % hab / 25 % sold + log CRITICAL + event `result:rebellion` ; `MovementModal` source/target/count + bouton "Déplacer (N)" TerritoryPanel ; overlay carte "Ravito" toggle + cut-off ring rouge pulsant |
| 5 | Enrichissements | UnifiedEditor : duplicate territoire (offset +24/+24) + snap angle 15° (Shift) / 5° (Alt+Shift) ; `WeatherSystem` 6 météos pondérées saison + Economy hook ; `DoctrineSystem` 5 voies + `getDoctrineEffects` + Economy hook (argent + croissance) ; flash conquête `.fx-conquest` 1.5 s ; `RULE_PRESETS` 4 entrées (Classique / Rapide / Total War / Économique) + selector RulesModal |
| 6 | Tests + hygiène | `playwright.config.ts` + `e2e/boot.spec.ts` (3 specs : Home title, themeId stale, Quit hidden web) ; `package.json` scripts `test:e2e` ; `.gitignore` racine ; banner deprecation `/editor/hud` + `/editor/territories` |

Validation continue : `npx tsc --noEmit` exit 0 et `npm run build` OK à chaque lot.

### 2026-04-23 (première passe de stabilisation)

| Fix | Fichier principal |
|---|---|
| Boucle ACTION→RESOLUTION→END chaînée (fix Tour 1 freeze) | `core/TurnManager.ts` |
| CSS `--hud-*` variables ajoutées (typo HUD cassée) | `index.css` |
| Faction `ombres_nuit` → `ordre_silence` (Lobby crash) | `pages/Lobby.tsx` |
| Difficulté `hardcore` → `AIDifficulty.NIGHTMARE` | `pages/SoloConfig.tsx` |
| `maxPlayers` 4 → 5 (alignement spec 5 factions) | `pages/SoloConfig.tsx` |
| Capitale start : ajout camp/ferme/capitale buildings | `core/GameState.ts` |
| Journal categories alignées enum (icônes enfin visibles) | `components/game/WarJournal.tsx` |
| `adjacentTo` retiré (3 sites) | `AISystem`, `MovementSystem`, `CombatModal` |
| Emits morts `action:end_turn` retirés | `systems/EconomySystem.ts` |
| Copy_power lu par Combat + Economy (Vert effectif) | 2 fichiers |

### 2026-04-24 matinée (stabilité + UX)

| Fix / feature | Fichier |
|---|---|
| TurnManager status guard (PLAYING only) | `core/TurnManager.ts` |
| checkConditions déduplication (tick 1×/round) | `systems/VictorySystem.ts` |
| Autosave sur turn:all_complete | `systems/VictorySystem.ts` |
| IA active powers (copy + sabotage heuristique par difficulté) | `systems/AISystem.ts` |
| Paths cartes thèmes corrigés | `data/themes.ts` |
| Home renommée CONQUISTADOR + theme-aware + Factions showcase | `pages/Home.tsx` |
| Slots Humain/IA/Vide par faction | `types.ts` + `GameState.ts` + `SoloConfig.tsx` |
| Rules store central (15 règles) + RulesModal | `stores/rulesStore.ts` + modal |
| server.cjs scaffold (REST + Socket.IO lazy) | `server.cjs` (renommé) |
| Electron scaffold (main + preload + builder + batch) | `electron/*`, `build-electron-portable.bat` |

### 2026-04-24 mi-journée (Desktop fix & premium polish)

| Fix / feature | Fichier |
|---|---|
| Fix écran noir .exe (batch → `build:electron` + vite `base: './'`) | `build-electron-portable.bat` + `vite.config.ts` |
| HashRouter auto sous file:// (via `window.conquistador.isElectron` ou `location.protocol`) | `App.tsx` |
| `server.js` → `server.cjs` (ESM fix `require is not defined`) | rename |
| Paths assets themes `./themes/...` (fonctionne file://) | `data/themes.ts` |
| `loadThemeLayouts` + HUDEditor : skip fetch sous file://, fallback localStorage | 2 fichiers |
| Package.json : `name/version/description/author/license` + scripts electron | `package.json` |
| Territory Editor standalone | `pages/TerritoryEditor.tsx` |
| GameOverModal cinématique (vignette, glow, StatCards ×9, banner, motto) | `components/game/modals/GameOverModal.tsx` |
| FxToasts premium (accent bar glow par kind, 8 types) | `FxToasts.tsx` |
| Phase-change FX (toast turn:start) | `stores/fxStore.ts` |
| index.css : animations `fxGoldBloom` + `fxBannerSheen` | `index.css` |
| Icon spec doc | `electron/resources/ICON-SPEC.md` |

### 2026-04-24 soirée (gameplay profondeur + final UX)

| Fix / feature | Fichier |
|---|---|
| **SeasonSystem** (4 saisons × 3 rounds, modificateurs Economy/Combat) | `systems/SeasonSystem.ts` |
| **StrategicTimeline** bar basse (saison + ordre factions + signaux) | `components/game/StrategicTimeline.tsx` |
| **Hotseat ModeCard enfin cliquable** (+ LAN/Online actifs) | `pages/SoloConfig.tsx` |
| HUD layout persist localStorage (sync Web ↔ .exe) | `themes.ts` + `HUDEditor.tsx` |
| Numéros factions 1-5 supprimés (pulse doré tour actuel uniquement) | `DiplomacySidePanel.tsx` |
| Nom complet de faction affiché (plus de truncate) | `DiplomacySidePanel.tsx` |
| LED pouvoir (verte pulse prêt, violette actif, overlay cooldown) | `TopBar.tsx` |
| Tooltips natifs ressources (formule + sources + contexte) | `TopBar.tsx` |
| Journal HUD resized (38/62, padding -50%, reverse order, scrollbar mince) | `WarJournal.tsx` |
| Home typography agrandie `clamp(3.5rem,10vw,8.5rem)` + 3 ModeCards inline | `Home.tsx` |
| SoloConfig URL param `?mode=hotseat` | `SoloConfig.tsx` |
| Map 2D plat (suppression scale-1.25 + filter contrast) | `GameMap.tsx` |
| SeasonSystem → hooks dans Economy (food/water/growth) + Combat (ratio) | 2 fichiers |

### 2026-04-24 late (Map config Nathan + éditeur territoires étendu)

| Fix / feature | Fichier |
|---|---|
| Ref assets copiés (Territoire_1.png + config JSON + vierge) | `public/maps/*` |
| `data/mapConfig.ts` : loader + saver format Nathan (`MapConfig`, `territoriesFromNathanConfig`, `toNathanConfig`) | nouveau |
| Territory type étendu : `svgPath`, `visible`, `fontSize`, `terrainTag` | `models/types.ts` |
| GameMap : rendu `<path d=svgPath>` en plus de `<polygon>`, skip `visible === false`, toggle background | `GameMap.tsx` |
| TopBar : bouton Image / ImageOff pour toggle fond de carte (localStorage persist + event) | `TopBar.tsx` |
| TerritoryEditor : "Charger Territoire_1" button, import/export Nathan JSON, 4 nouveaux champs (svgPath, terrainTag, fontSize, visible), fond de carte optionnel via mapImage config | `TerritoryEditor.tsx` |
| menu.bat : option **8. Editeur de territoires** (dev mode → `/editor/territories`) | `menu.bat` |

### 2026-04-24 P20 (config par thème + image auto)

| Fix / feature | Fichier |
|---|---|
| `territories_config.json` + `Territoire_1.png` copiés dans chaque thème | `public/themes/{medieval,futuristic,apocalyptic,space}/` |
| `data/mapConfig.ts` étendu : `settings`, `themeConfigPath(id)`, `themeFolder(id)`, `themeConfigStorageKey(id)`, `resolveMapImageUrl(id, cfg)`, `loadThemeMapConfig(id)`, `saveThemeMapConfigLocal`, `clearThemeMapConfigLocal` | refactor |
| TerritoryEditor : charge `territories_config.json` du thème à chaque changement de thème, export = sauve localStorage + téléchargement, bouton "Recharger thème" + "Effacer overrides" | `pages/TerritoryEditor.tsx` |
| GameMap : charge image de carte via `resolveMapImageUrl` avec fallback `theme.backgroundTexture`, affiche erreur si introuvable, rendu via `<img>` au lieu de `background-image` pour capter `onError` | `GameMap.tsx` |
| GameScreen : merge la config du thème dans `gameState.territories` au mount (override name/position/svgPath/visible/fontSize/defenseBonus/etc. sans toucher ownerId/habitants/soldats) | `pages/GameScreen.tsx` |

### 2026-04-24 P46 (corrections critiques : Quitter la partie + écran blanc relance)

| Fix | Fichier |
|---|---|
| ❌ Fixé : `Quitter la partie` ne réinitialisait pas l'état — ajout `clearGameState()` sur `gameStore`, `TopBar.goHome` disconnecte NetworkManager, stoppe musique, clear store, navigate replace, relance intro | `src/stores/gameStore.ts`, `src/components/game/TopBar.tsx` |
| ❌ Fixé : écran blanc au relancement possible si JSON layout corrompu, fetch hang, IPC bridge bloqué — chaque step du boot wrap try/catch, timeout 2 s sur fetch layout, safety boot 4 s force `layoutsLoaded=true`, JSON layout corrompu auto-supprimé | `src/data/themes.ts`, `src/App.tsx` |
| ❌ Fixé : aucune ErrorBoundary racine — renderer crash = blank → ajout `AppErrorBoundary` avec bouton recharger + reset config locale | `src/components/AppErrorBoundary.tsx`, `src/App.tsx` |

### 2026-04-24 P37–P45 (config Web/.exe + audio packaging + layout + alertes + timeline + 4 factions + polygone + UPnP + docs)

| Fix / feature | Fichier |
|---|---|
| **Config partagée Web/.exe** : Electron preload `conquistador.{load,save,list}Config`, main.cjs IPC écrit JSON userData, hydrateFromBridge + installLocalStorageMirror au boot de App | `electron/preload.cjs`, `electron/main.cjs`, `src/lib/sharedStorage.ts`, `src/App.tsx` |
| **Audio packaging** : assetUrl helper rewrite `/audio/*` → `./audio/*` sous file://, AudioSystem pickVariant filtre via assetUrl → .exe retrouve mp3 intro+SFX | `src/lib/assetUrl.ts`, `src/systems/AudioSystem.ts` |
| **Layout Electron** : main.cjs bind window à `screen.getPrimaryDisplay().workArea`, minWidth 1024 minHeight 600, cap 1920×1080 | `electron/main.cjs` |
| **Alertes repositionnées** : TerritorialAlerts dock gauche sous panneau factions (left 23%), crises TopBar dock droit sous ressources (right 19%) → n'écrasent plus les boutons | `components/game/TerritorialAlerts.tsx`, `components/game/TopBar.tsx` |
| **Timeline métier** : StrategicTimeline filtre signaux au joueur courant seulement (traités, pouvoir, nourriture, eau, guerre) — plus d'info IA/ennemi en clair | `components/game/StrategicTimeline.tsx` |
| **Défaut 4 factions** : SoloConfig slot init met la 5e faction en `empty`, cap maxPlayers à 5 | `pages/SoloConfig.tsx` |
| **Éditeur unifié polygones** : `TerritorySvgLayer` drag territoire entier + handles de sommets (drag pour déplacer, clic droit pour supprimer, double-clic midpoint pour ajouter) | `pages/UnifiedEditor.tsx` |
| **UPnP auto** : server.cjs `tryUpnpMap()` via optional dep `nat-upnp`, endpoint `/api/upnp` + `RemoteAccessPanel` affiche état + IP externe | `server.cjs`, `pages/AutoHostPage.tsx`, `package.json` |
| **Auto hébergement** : `/autohost` avec host + join via IP:port:password (défaut 1998), Socket.IO middleware auth, REST throttle, Home carte dédiée, menu.bat option 18 | `pages/AutoHostPage.tsx`, `server.cjs`, `core/NetworkManager.ts`, `pages/Home.tsx`, `menu.bat` |
| Docs mises à jour (résumé + changelog + roadmap) | `workspace/app/frontend/Docs/PROJECT-TRACKING.md` |

### 2026-04-24 P22 (diplomatie + renseignement + éditeur unifié + MP client)

| Fix / feature | Fichier |
|---|---|
| WarJournal filtre « Joueur / Tout » (masque logs IA internes), couleurs par sévérité, compteur masqué | `components/game/WarJournal.tsx` |
| TopBar : pilules ressources haute lisibilité (borders colorés, drop-shadow, delta/tour), bouton Home + modal confirmation | `components/game/TopBar.tsx` |
| TerritorialAlerts flottant : bannière phase + alertes groupées critical/warning/info (pénurie, famine, sans garnison, saboté, etc.) | nouveau `components/game/TerritorialAlerts.tsx` |
| GameMap : opacité polygone 0.55 + stroke owner color → couleurs factions plus lisibles, safety check owner lookup | `components/game/GameMap.tsx` |
| GameState safety : fallback à 2 factions mini si slots mal configurés (évite « seulement 2 factions jouent ») | `core/GameState.ts` |
| GameScreen : conteneur full viewport (bye-bye bandes noires 16:9), Web ↔ .exe identiques | `pages/GameScreen.tsx` |
| **DiplomacySystem** : `action:break_treaty` (rupture) + `action:disrupt_treaty` (fragilise traité tiers) | `systems/DiplomacySystem.ts` |
| **IntelligenceSystem** (NEW) : espionnage/reconnaissance/sabotage/contre-espionnage/infiltration via eventBus, coûts en or, flags défensifs | nouveau `systems/IntelligenceSystem.ts` |
| **RelationsModal** (NEW) : liste relations, détail faction (type, durée, stabilité, menace/opportunité, historique, actions, rupture, fragilisation tierce) | nouveau `components/game/modals/RelationsModal.tsx` |
| **IntelligenceModal** (NEW) : onglets 5 actions, sélection faction/territoire, coût + feedback | nouveau `components/game/modals/IntelligenceModal.tsx` |
| DiplomacySidePanel : clic sur faction/relation → ouvre RelationsModal | `components/game/DiplomacySidePanel.tsx` |
| TerritoryPanel : boutons contextuels Attaquer / Espionner / Recon / Sabotage / Infiltrer / Diplomatie sur territoire ennemi | `components/game/TerritoryPanel.tsx` |
| ActionColumn : ALLIANCE → RELATIONS, PAIX → RENSEIGNEMENT (redirect vers modals dédiés) | `components/game/ActionColumn.tsx` |
| **NetworkManager** (NEW) : REST + Socket.IO lazy, createLobby/joinLobby/sync/action, mirror eventBus auto | nouveau `core/NetworkManager.ts` |
| Lobby : câblage réel NetworkManager (create/join via `/api/lobbies`), bannière statut serveur, input URL serveur | `pages/Lobby.tsx` |
| **UnifiedEditor v2** (NEW) : canvas 16:9 aligné GameScreen, HUD + territoires + carte + filtres SVG bg-removal (white/black/threshold), upload image, translate/scale/rotation | nouveau `pages/UnifiedEditor.tsx` |
| Routes : `/editor` → UnifiedEditor, legacy `/editor/hud` + `/editor/territories` conservés | `App.tsx` |

### 2026-04-24 P21 (polish carte + modes éditeur + sync Electron)

| Fix / feature | Fichier |
|---|---|
| Suppression titre "Renaissance Royale" + libellé "5 joueurs - Tour par tour" au-dessus de la carte | `components/game/GameMap.tsx` |
| Per-theme `mapImage` corrigé : medieval→Carte_medieval.png, futuristic→Cartes_futuriste.jpg, apocalyptic→Cartes_apocalyptique.jpg, space→Carte_espace.jpg | `public/themes/*/territories_config.json` |
| Copie des maps dans chaque dossier thème pour résolution locale | `public/themes/{futuristic,apocalyptic,space}/*.jpg` |
| Fond de carte activé par défaut (bgVisible ON) — la carte du thème s'affiche immédiatement | `TopBar.tsx` + `GameMap.tsx` |
| TerritoryEditor : tri-mode édition (Consultation / Édition / Verrouillé) avec garde-fou contre edits en lecture seule | `pages/TerritoryEditor.tsx` |
| TerritoryEditor : adaptation Auto / Manuel (zoom + offset X/Y sliders) | idem |
| TerritoryEditor : bannière de mode en haut du canvas (couleur par état) | idem |
| Electron : `Menu.setApplicationMenu(null)` + `win.setMenu(null)` + `setMenuBarVisibility(false)` + maximize au démarrage → match browser fullscreen exactement | `electron/main.cjs` |

---

## 4. Systèmes déjà fonctionnels (inventaire)

### 4.1 Core

| Module | Fichier | État |
|---|---|---|
| GameState factory | `core/GameState.ts` | ✅ honor slots, territoires starting, enums propres |
| TurnManager | `core/TurnManager.ts` | ✅ chaîne complète + status guard + power lifecycle |
| EventBus singleton | `core/EventBus.ts` | ✅ on/off/emit/once/clear, try/catch par handler |
| SaveManager | `core/SaveManager.ts` | ✅ save/load/delete/getLatestSave + checksum |

### 4.2 Systems (11)

| Système | Fichier | État |
|---|---|---|
| Economy | `systems/EconomySystem.ts` | ✅ production, consommation, pénuries, getForecast, copy_power-aware, **season-aware** |
| Combat | `systems/CombatSystem.ts` | ✅ 5 outcomes, pillage, bonus factions, règles configurables, **season modifier** |
| Diplomacy | `systems/DiplomacySystem.ts` | ✅ alliances/paix/échange/trahison, durées réglables |
| Building | `systems/BuildingSystem.ts` | ✅ construction, journal, validation coût/existence |
| Movement | `systems/MovementSystem.ts` | 🟡 fonctionnel, pas d'UI humain/IA |
| Recruitment | `systems/RecruitmentSystem.ts` | ✅ recrutement + assignation fermiers |
| Victory | `systems/VictorySystem.ts` | ✅ 3 conditions, counters dédoublés, autosave |
| AI | `systems/AISystem.ts` | ✅ recrute/build/assaut + active powers (heuristique par difficulté) |
| Events | `systems/EventSystem.ts` | ✅ 4 événements aléatoires, gated par règle |
| FactionPower | `systems/FactionPowerSystem.ts` | ✅ copy_power + sabotage |
| **Season** | `systems/SeasonSystem.ts` | ✅ 4 saisons, modificateurs, log auto, timeline-aware |
| Audio | `systems/AudioSystem.ts` | 🟡 hooks prêts, silencieux (pas d'assets) |

### 4.3 UI game (13 composants + 5 modals)

| Composant | Fichier | État |
|---|---|---|
| TopBar | `TopBar.tsx` | ✅ ressources+tooltips, phases mini-timeline, crises, pouvoir LED, mute |
| GameMap | `GameMap.tsx` | ✅ 2D plat, SVG polygones + FX pulse + labels flottants |
| ActionColumn | `ActionColumn.tsx` | ✅ 6 cartes d'action |
| TerritoryPanel | `TerritoryPanel.tsx` | ✅ rich, prévision locale, actions contextuelles |
| WarJournal | `WarJournal.tsx` | ✅ récents en haut, icônes catégories |
| DiplomacySidePanel | `DiplomacySidePanel.tsx` | ✅ 5 slots, nom complet, mini-stats, leader, pulse tour |
| **StrategicTimeline** | `StrategicTimeline.tsx` | ✅ saison + ordre factions + signaux stratégiques |
| ModalsManager | `ModalsManager.tsx` | ✅ combat/diplo/prod/power/rules |
| FxToasts | `FxToasts.tsx` | ✅ 8 kinds, accent bar glow |
| TutorialOverlay | `TutorialOverlay.tsx` | 🟡 existe, jamais déclenché auto |
| Modals | `modals/*` | ✅ Combat, Diplomacy, Production, FactionPower, Rules, **GameOver cinématique** |

### 4.4 Pages

| Page | Route | État |
|---|---|---|
| Home | `/` | ✅ theme-aware, typo agrandie, 3 ModeCards inline |
| ModeSelection | `/mode` | ✅ solo / hotseat / réseau |
| SoloConfig | `/config/solo` | ✅ slots, rules, power preview, Hotseat actif, URL param |
| Lobby | `/lobby` | 🟡 local-only, bannière honnête |
| GameScreen | `/game` | ✅ HUD complet + timeline + modals |
| HUDEditor | `/editor` | ✅ inputs num, grille, snap, undo, reset, **persist localStorage** |
| TerritoryEditor | `/editor/territories` | ✅ drag SVG, voisins bilatéraux, import/export, undo |

### 4.5 Stores Zustand (5)

| Store | Fichier | État |
|---|---|---|
| gameStore | `stores/gameStore.ts` | ✅ gameState, selected, modals, notifications |
| tutorialStore | `stores/tutorialStore.ts` | 🟡 jamais démarré auto |
| fxStore | `stores/fxStore.ts` | ✅ ephemeral FX + toasts (8 kinds) |
| audioStore | `stores/audioStore.ts` | ✅ mute/volume persistés |
| rulesStore | `stores/rulesStore.ts` | ✅ 15 règles éditables |

---

## 5. Backlog restant

### 5.1 Bloquants / Haute priorité

| # | Item | Impact | Effort |
|---|---|---|---|
| B1 | Câbler client Socket.IO dans un `NetworkManager` front | Débloque LAN/online | M (3-5j) |
| B2 | Assets audio (.mp3/.ogg) + référencer dans `THEMES[*].audio` | Retour sonore activé | S (1j assets + 15 min code) |
| B3 | Auto-start tutoriel premier lancement (localStorage flag) | UX onboarding | S (2h) |
| B4 | UI Mouvement de soldats (modal ou drag) | Feature manquante | M (1-2j) |
| B5 | Icône `.ico` desktop (voir `electron/resources/ICON-SPEC.md`) | Finition premium | S (1h avec outil ext) |

### 5.2 Moyenne priorité — gameplay profond (voir § 14-bis)

| # | Item | Impact | Effort |
|---|---|---|---|
| M1 | Lignes de ravitaillement (BFS capitale) | Stratégie territoriale | M (1-2j) |
| M2 | Loyauté territoriale + rébellions | Conséquences conquête | M (2j) |
| M3 | Taxation 3 niveaux | Levier économique | S (4h) |
| M4 | Météo régionale (sur territoires) | Amplifie saisons | M (2-3j) |
| M5 | Espionnage + contre-espionnage | Opacité maîtrisée | M (2-3j) |
| M6 | Doctrines / Technologies (5 branches) | Progression verticale | L (3-5j) |
| M7 | Éditeur de pouvoirs de faction | Custom game modes | M (2-3j) |
| M8 | IA utilise MovementSystem (consolider armées) | IA crédible | S (4h) |
| M9 | Tests E2E Playwright (démarrage + 5 tours) | Régression | M (1-2j) |
| M10 | Mode Hotseat avec écran de passation explicite | Multi local | S (1j) |

### 5.3 Basse priorité / polish

| # | Item | Impact |
|---|---|---|
| L1 | Lint `--fix` des issues pré-existants | Hygiene |
| L2 | Docs audit_report.md → fermer points anciens | Traçabilité |
| L3 | HUDEditor : duplicate/paste zone | Productivité |
| L4 | WarJournal : filtres catégorie | Lecture |
| L5 | Ambiance sonore par thème (assets) | Immersion |
| L6 | Zoom/pan carte SVG | Confort |
| L7 | Panthéon (historique parties local) | Engagement |
| L8 | Traduction EN/ES | Portée |

---

## 6. Améliorations suggérées (existant)

ROI = valeur/effort.

| # | Amélioration | ROI |
|---|---|---|
| A1 | Flash phase-change plein écran (bref 200ms) | ★★★★ |
| A2 | Hover preview territoire sur la carte (tooltip bref) | ★★★★ |
| A3 | Bouton "Nouvelle partie" dans GameOver sans retour menu | ★★★ (fait : 3 boutons action) |
| A4 | Barre progression réflexion IA | ★★★ |
| A5 | Raccourcis clavier (Espace = fin de tour) | ★★★ |
| A6 | Indicator "tour X / objectif Y" | ★★ |
| A7 | Tooltips détaillés sur bâtiments | ★★ |

---

## 7. Amplifications (extensions de l'existant)

| # | Amplification | Description |
|---|---|---|
| X1 | Règles présets (Spec officielle / Chaos / Rapide) | Boutons d'application rapide rulesStore |
| X2 | Import/Export layout HUD en fichier | HUDEditor partageable |
| X3 | Replay via `turnHistory` | Historique navigable |
| X4 | Remplir `PlayerActionSummary` + `TurnSummary` | Debrief fin partie |
| X5 | Notifications Zustand rendues | Transition entre tours |
| X6 | `actionCardsState.usesThisTurn` affiché sur cartes | Clarté cap |
| X7 | Mini-carte (overview) en coin | Navigation fluide |
| X8 | Comparateur de factions sur Home | Aide au choix |

---

## 8. Idées futures

| # | Idée | Catégorie |
|---|---|---|
| F1 | Campagne scénarisée (enchaînement parties) | Contenu |
| F2 | Fog of war configurable (règle) | Gameplay |
| F3 | Monument / Merveille : bâtiment unique rare | Gameplay |
| F4 | Météo locale (déjà scaffoldé via saisons globales) | Immersion |
| F5 | Éditeur de scénarios (positions + règles) | Outils |
| F6 | Intégration Steamworks (workshop thèmes/maps) | Desktop |
| F7 | Traduction EN / ES | Portée |
| F8 | Mobile adaptatif (9:16) | Plateforme |
| F9 | Tutoriel vidéo intégré | Onboarding |
| F10 | Bot Discord lobby tracking | Communauté |
| F11 | Mode "Royaume éternel" (sans fin, score high) | Rejouabilité |
| F12 | Événements épisodiques saisonniers (Halloween etc.) | Événementiel |

---

## 9. Dictionnaire de suivi

| Terme | Définition |
|---|---|
| **Phase** | `START, PRODUCTION, CONSUMPTION, ACTION, RESOLUTION, END` |
| **Round** | Tour complet de tous les joueurs (index wrap à 0) |
| **Saison** | Cycle de 3 rounds : Printemps / Été / Automne / Hiver |
| **Slot** | Config Humain/IA/Vide d'une faction en début de partie |
| **Zone** | Région positionnable du HUD `{x,y,width,height,zIndex,invisible?}` |
| **FX** | Effet visuel éphémère (flash polygone, toast) |
| **Règle (Rule)** | Paramètre gameplay éditable via `rulesStore` |
| **Pouvoir actif** | Pouvoir faction déclenchable (Caméléons / Ordre du Silence) |
| **Pouvoir passif** | Pouvoir toujours actif (Lames / Pillards / Guilde) |
| **Copy_power** | Caméléons : duplique pouvoir autre faction 1 tour |
| **Sabotage** | Ordre du Silence : -30% production territoire cible N tours |
| **Crise** | Alerte TopBar (famine, pénurie, trésorerie, armée faible) |
| **Domination majoritaire** | ≥60% territoires ×3 rounds (configurable) |
| **Collapse** | 5 rounds consécutifs sans capacité militaire → élimination |
| **Pillage** | Or après conquête (habitants ×2, ×2 pour Pillards) |
| **Trahison** | Attaque sur allié → rupture + malus |
| **Thème** | Pack visuel : HUD image + map texture + (future) audio |
| **Layout** | Mapping zones pour un thème (`layout.json` optionnel ou localStorage) |
| **Signal stratégique** | Alerte dans la timeline basse (trêves, pouvoirs prêts, famine) |

---

## 10. Dette technique

| # | Dette | Risque | Coût |
|---|---|---|---|
| D1 | Mutations en place dans `updateGameState` + spread top-level | Selectors Zustand peuvent rater updates nested | M |
| D2 | Pas de tests automatisés | Régressions furtives | H |
| D3 | Lint errors pré-existants (`prefer-const`, `no-case-declarations`) | Cosmétique | L |
| D4 | Textes FR en dur dans composants | Blocage i18n | M |
| D5 | `setGameState` vs `updateGameState` sémantiques proches | Bugs subtils | M |
| D6 | `turnHistory` typé mais jamais rempli | Replay impossible | L |
| D7 | `PlayerStatistics` partiellement calculé | Stats GameOver partielles | L |
| D8 | `THEMES[*].audio` tous null | AudioSystem silencieux | L |
| D9 | server.cjs in-memory (lost on restart) | Pas production-ready | M |
| D10 | Électron main CJS + app ESM Vite — pas de HMR Electron-side | DX dev electron limité | L |
| D11 | Pas de schema validation payloads EventBus | Bugs typage runtime | M |
| D12 | `SeasonSystem` état module-level (pas dans gameState) | Saves ne contiennent pas la saison | M |

---

## 11. Risques

| # | Risque | Prob | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Installation electron/electron-builder échoue user | M | H | Script `build-electron-portable.bat` auto-install |
| R2 | Conflit port 3001 server | L | L | `process.env.PORT` |
| R3 | Autoplay audio bloqué | H | L | Silent catch, user-gesture unlock |
| R4 | localStorage quota dépassé | L | L | try/catch partout |
| R5 | Double-advance phase (React StrictMode) | L | M | useEffect cleanup + status guard |
| R6 | IA perçue lente (5s+) | M | M | Réduire setTimeout global |
| R7 | Texte HUD illisible en 1366×768 | M | M | Clamp() en place |
| R8 | HUD layout localStorage incompatible entre versions | M | M | Ajouter `version` au blob JSON, fallback si mismatch |

---

## 12. Plan d'action priorisé

### Sprint 1 — livré 2026-04-23 / 2026-04-24

- [x] Fix bloquant Tour 1
- [x] 15 règles éditables + modal
- [x] Server + Electron scaffolds
- [x] Slots Humain/IA/Vide
- [x] Fix écran noir .exe
- [x] Territory Editor
- [x] GameOverModal cinématique
- [x] Saisons + timeline stratégique
- [x] Hotseat enfin actif
- [x] HUD layout persisté localStorage

### Sprint 2 — livré 2026-04-25

- [x] **B1** Client Socket.IO (NetworkManager front) — déjà livré rev P37+
- [x] **B2** Audio robuste (probe HEAD + LRU + retry + fallback)
- [x] **B3** Auto-start tutoriel premier lancement
- [ ] **B5** Icône .ico desktop — différé Lot 6 (asset binaire à fournir)
- [x] **M1** Lignes de ravitaillement (`SupplySystem` + overlay carte)
- [x] **M3** Taxation 3 niveaux (logique + UI 3 boutons)
- [x] **A1** Flash phase-change plein écran (`PhaseFlash` 6 couleurs, perceptible grâce délais Lot 1)

### Sprint 3 — livré 2026-04-25

- [x] **B4** UI Mouvement soldats (`MovementModal`)
- [x] **M2** Loyauté + rébellions (`LoyaltySystem`)
- [ ] **M8** IA MovementSystem — à vérifier dans `AISystem`
- [x] **M9** Tests E2E Playwright (`playwright.config.ts` + `e2e/boot.spec.ts`)
- [x] **X1** Règles présets (4 entrées + selector RulesModal)

### Sprint 4 — partiel 2026-04-25

- [x] **M4** Météo régionale (`WeatherSystem` + Economy hook, UI HUD à venir)
- [x] **M5** Espionnage / contre-espionnage — déjà livré rev P37+
- [x] **M6** Doctrines (5 branches : `DoctrineSystem`, UI selector à venir)
- [ ] **M7** Éditeur pouvoirs faction
- [ ] **F2** Fog of war configurable
- [ ] **F11** Mode Royaume éternel

### Sprint 5 — à planifier

- [ ] UI Doctrines (sélecteur début de partie ou settings faction)
- [ ] UI Loyauté (jauge HUD par territoire)
- [ ] UI Météo (icône + région affectée TopBar / overlay carte)
- [ ] HUD Editor runtime (Ctrl+Shift+H + duplicate profil utilisateur)
- [ ] Suppression complète routes legacy `/editor/hud` et `/editor/territories` (déprécation Lot 6 → suppression définitive)
- [ ] Refactor scheduler `TurnManager` queue + tests unit
- [ ] Tests Playwright étendus : `tax.spec.ts`, `supply.spec.ts`, `quit.spec.ts`
- [ ] B5 icône `.ico` une fois asset disponible
- [ ] Tests stabilité multijoueur réels 2-5 joueurs LAN + WAN

---

## 13. Règles du projet (garde-fous)

1. Ne jamais réécrire dans un autre framework. React 18 + TS reste la base.
2. Toute nouvelle feature est additive. Pas de breaking sans raison forte.
3. Builds verts avant tout : `npx tsc --noEmit` exit 0, `npm run build` OK.
4. Préserver l'identité visuelle dark militaire, thèmes projetables, SVG polygones.
5. Priorité bugs bloquants d'abord. Polish ensuite.
6. Enums plutôt que strings libres (LogCategory, LogSeverity, GameMode…).
7. Chaque règle gameplay a sa version par défaut dans `rulesStore`.
8. Pas de dépendance runtime lourde sans justification.
9. Lire chaque fichier avant édition.
10. EventBus handlers try/catch.
11. Assets référencés par chemin relatif (`./`) pour compat Web + file://.
12. Persistence localStorage préférée au fetch pour réglages utilisateur.

---

## 14. Métriques actuelles

| Métrique | Valeur |
|---|---|
| Fichiers TS source | ~55 dans `src/` |
| Modules Vite | 1938 |
| Taille bundle JS gzip | ~185 Ko (index + vendors) |
| Taille CSS gzip | ~20 Ko |
| Temps build web | ~8s |
| Temps build electron | ~7.6s |
| Taille .exe portable | 199 MB |
| Règles configurables | 15 |
| Saisons | 4 (cycle 12 rounds) |
| Events distincts EventBus | ~30 |
| Composants React game | 13 |
| Modals | 5 |
| Systèmes | 11 |
| Stores Zustand | 5 |

---

## 14-bis. Roadmap gameplay stratégique profond

Livrable demandé le 2026-04-24, classé par effort.

### Livré ✅

| Système | Fichier |
|---|---|
| Saisons dynamiques (cycle 4 × 3 rounds) | `systems/SeasonSystem.ts` |
| Modificateurs saison → Economy (food/water/growth) | `EconomySystem.ts` |
| Modificateurs saison → Combat (ratio ±10%) | `CombatSystem.ts` |
| Timeline stratégique basse (ordre, saison, signaux) | `components/game/StrategicTimeline.tsx` |
| Signaux : trêves expirantes, pouvoirs prêts T+1, famine, collapse, saison à venir | `StrategicTimeline.tsx` |
| Événements fréquents (récolte, sécheresse, épidémie, filon d'or) | `EventSystem.ts` |
| Difficulté IA (EASY / NORMAL / AGGRESSIVE / NIGHTMARE) | `AISystem.ts` |
| IA active powers heuristique | `AISystem.ts` |

### À faire — priorité haute

| Système | Effort | Plan d'implémentation |
|---|---|---|
| Lignes de ravitaillement | M | BFS depuis capitale, flag `supplied` sur Territory, malus prod/combat si non, halo rouge sur carte |
| Loyauté territoriale | S | `Territory.loyalty: 0..100`, décr après conquête, incr avec temps + garnison, badge sur TerritoryPanel |
| Rébellions | S | Si loyalty < 20 + prob, retirer ownerId, spawn 5 soldats rebelles, event dans timeline |
| Taxation 3 niveaux (faible/normal/lourde) | S | `Player.taxLevel`, multiplier argent + malus loyauté, switch dans TopBar |
| Moral militaire | S | `Territory.morale: 0..100`, modif combat force ratio, récupération en paix |

### À faire — priorité moyenne

| Système | Effort | Plan |
|---|---|---|
| Météo régionale (sécheresse/pluie/tempête/gel/brouillard) | M | `state.weather: Record<region, WeatherType>`, tick `turn:all_complete`, modif Economy/Combat par territoire, icône sur map |
| Espionnage + contre-espionnage | M | `SpySystem`, actions `action:spy` / `action:counter`, pool ressource espion par faction |
| Routes commerciales | M | `state.tradeRoutes: {a, b, active}[]`, bonus argent si reliées, vulnérable au pillage |
| Ressources rares régionales (fer/sel/chevaux/pierre/prestige/eau profonde) | M | `Territory.rareResource?: RareResourceType`, bonus dédiés, affichage carte |
| Fatigue de guerre | S | `Player.warFatigue: 0..100`, incr avec batailles, malus moral/loyauté, réduit en paix |
| Ordres permanents (priorités faction) | S | `Player.standingOrders: Order[]`, IA les consulte |

### À faire — priorité stratégique long terme

| Système | Effort | Plan |
|---|---|---|
| Doctrines / Technologies (5 branches × 3 niveaux) | L | `DoctrinesSystem`, UI dédiée, coût argent, bonus cumulatifs |
| Crises majeures (peste/incendie/famine/crise diplo/effondrement) | M | Extension `EventSystem` tier MAJOR + cooldown 10 rounds |
| Différenciation IA par difficulté (EASY = erreurs, NIGHTMARE = exploit failles) | M | Branches distinctes dans `AISystem.executeAILogic` |
| Brouillard partiel (ressources opposées masquées) | S | Condition d'affichage sur `DiplomacySidePanel` selon relation |
| Pouvoirs de faction évolutifs (niveaux / branches) | M | Extension `FactionPower` avec `level`, choix tous les 5 rounds |
| Événements propres faction | S | `EventSystem` pool par `factionId` |

### Ordre d'exécution recommandé

1. **Lignes de ravitaillement** (prévisibles, lisibles, fort impact).
2. **Loyauté** (conséquences concrètes de la conquête).
3. **Taxation** (levier direct joueur).
4. **Rébellions** (suite naturelle de la loyauté).
5. **Moral** (retombée gameplay des combats).
6. **Météo régionale** (amplifie saisons à l'échelle locale).
7. **Fatigue de guerre** (retombée gameplay de la durée).
8. **Doctrines** (progression verticale, fin de partie).
9. **Espionnage / contre-espionnage** (opacité maîtrisée).
10. **IA différenciée** (bouclage difficulté).
11. **Ressources rares + routes** (enjeu carte).
12. **Crises majeures + événements faction** (narration).
13. **Pouvoirs évolutifs** (last stretch).

---

## 15. Top 10 actions immédiates (rev 2026-04-25)

1. **Commit Lots 1-6** de la session correctif massif (en cours).
2. **Ajouter SFX physiques** `public/audio/sfx/` (`click.mp3`, `victory.mp3`, `diplomacy.mp3`, `espionage.mp3`) — placeholder accepté ; le probe HEAD filtre déjà l'absence.
3. **UI Doctrines** (sélecteur début de partie) pour exposer `DoctrineSystem` livré backend.
4. **UI Loyauté** (jauge HUD par territoire) pour visualiser `LoyaltySystem`.
5. **UI Météo** (icône + région affectée) pour rendre `WeatherSystem` lisible joueur.
6. **HUD Editor runtime** (`Ctrl+Shift+H`) connecté à `hudProfileStore` (5 built-ins déjà livrés).
7. **`npx playwright install chromium`** + `npm run test:e2e` pour valider les 3 specs `boot.spec.ts`.
8. **Tester le `.exe`** : Quitter Conquistador depuis Home → fenêtre se ferme.
9. **Tests stabilité multijoueur réels** : 2-5 joueurs LAN, reconnexion socket.
10. **B5 icône `.ico`** + référence `electron-builder.json` une fois asset disponible.

---

## 16. Commandes de référence

```bash
# Dev web (port 3000)
npm run dev

# Build web production
npm run build

# Build spécifique Electron (paths relatifs)
npm run build:electron

# Serveur multijoueur scaffold
npm run server

# Electron dev (Vite + Electron simultané)
npm run electron:dev

# Package .exe portable
npm run electron:portable
# ou via batch autonome :
..\..\..\build-electron-portable.bat

# Menu interactif (8 options)
..\..\..\menu.bat

# Tests E2E Playwright (après `npx playwright install chromium`)
npm run test:e2e
npm run test:e2e:ui
```

---

*Dernière mise à jour : 2026-04-25 (session correctif massif Lots 1-6 : crash boot, audio, taxe UI, supply, loyauté, météo, doctrines, HUD profiles, defaults persistés, IPC quit/dialog, exports mémoire dossier, snap éditeur, presets règles, Playwright, .gitignore, déprécation éditeurs legacy).*
*Mainteneur : équipe interne.*
*À mettre à jour après chaque sprint ou correction majeure.*
