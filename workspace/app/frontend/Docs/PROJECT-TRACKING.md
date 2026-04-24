# CONQUISTADOR — Dossier de Suivi Complet

> Source de vérité opérationnelle pour le projet Conquistador (Beta).
> Fusion roadmap + historique + backlog + dictionnaire + dette technique + plan d'action.
> Basé sur l'état réel du code au **2026-04-24 (rev diplomatie + renseignement + éditeur unifié)**.

---

## Résumé exécutif

Conquistador est un jeu de stratégie au tour par tour asymétrique à 5 factions, construit en **React 18 + TypeScript + Vite + Zustand + shadcn/ui + Tailwind**. L'architecture est modulaire (models / data / core / systems / components / stores) avec un EventBus central, un TurnManager static orchestrant 6 phases, et maintenant une couche saison + timeline stratégique.

**État actuel** :
- **Gameplay solo + hotseat fonctionnels** (fix chaîne ACTION→RESOLUTION→END + Hotseat ModeCard active).
- **Multijoueur LAN / en ligne** : scaffold serveur Express + Socket.IO (`server.cjs`) **+ NetworkManager front** câblé (REST + Socket.IO optionnel) — lobby réel via `/api/lobbies`, mirror des actions via eventBus, sync état toutes les 5s côté hôte.
- **Desktop portable Windows** : `Conquistador-0.9.7-portable.exe` (199 MB) fonctionne.
- **HUD Editor** → remplacé par **Éditeur Unifié** (`/editor`) : HUD + territoires + carte sur un seul canvas 16:9 aligné au jeu, contrôles image (translate/scale/rotation/visibilité + suppression fond SVG).
- **Saisons dynamiques** + **Timeline stratégique** + **TerritorialAlerts** (alertes crises + phase).
- **Diplomatie profonde** : panneau Relations cliquable, modal détaillé (faction, type, durée, stabilité, menace/opportunité, historique), rupture de traité, fragilisation tierce (action:disrupt_treaty).
- **Renseignement** : IntelligenceSystem + IntelligenceModal — espionnage, reconnaissance, sabotage, contre-espionnage, infiltration, coûts en or, contre-mesures.
- **Bouton Accueil** + confirmation de sortie en jeu.
- **Bandes noires supprimées** : GameScreen remplit viewport (fin du letterbox 16:9), Web ↔ .exe identiques.
- **Journal joueur** : filtre « Joueur / Tout » cachant les logs internes IA, couleurs par sévérité, scroll récent en haut.
- **Territory context actions** : clic territoire ennemi → Attaquer / Espionnage / Reconnaissance / Sabotage / Infiltration / Diplomatie.
- **Fix couleurs factions** : polygones mieux contrastés (opacité 0.55, stroke owner color), safety net slots < 2.
- **15 règles configurables** + **21 systèmes/stores** actifs (SeasonSystem + IntelligenceSystem).

**Prochaines priorités (top 3)** :
1. **Ultrareview** : lancé côté utilisateur avec `/ultrareview` — audit massif bugs, régressions, incohérences UI/logique.
2. **Tests stabilité multijoueur** : scenarios 2–5 joueurs LAN, sync d'état, reconnexion, rupture socket.
3. **Lignes de ravitaillement + Loyauté territoriale** — profondeur stratégique visible.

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
- ✅ `npm run build` → `dist/` web (base `/`), ~8s, 1938 modules.
- ✅ `npm run build:electron` → `dist/` electron (base `./`), 7.6s.
- ✅ `npx electron-builder --win portable` → `dist_electron/Conquistador-0.9.7-portable.exe` (199 MB).
- ✅ `npx tsc --noEmit` → exit 0.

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

- 🟡 **server.cjs** : REST lobby (`/api/lobbies`, `/join`, `/state`, `/sync`) + Socket.IO events (`join`, `action`, `state`, `peer:*`). En mémoire, sans persistance.
- 🟡 **Client Socket.IO** : pas de NetworkManager côté front.
- 🟡 **Audio** : AudioSystem listener + mute/volume persisté, mais `THEMES[*].audio` tous à `null` → silencieux.
- 🟡 **Tutoriel** : TutorialOverlay + TutorialStore complets, `startTutorial` jamais appelé automatiquement.
- 🟡 **MovementSystem** : fonctionnel mais pas d'UI humain ni d'usage par l'IA.
- 🟡 **Icône .exe** : spec écrite `electron/resources/ICON-SPEC.md`, pas de `.ico` généré.

### 2.3 Ce qui n'est pas implémenté

- ❌ Client NetworkManager / sync temps réel.
- ❌ Salon multijoueur interactif (Lobby mode local-only).
- ❌ Éditeur de pouvoirs de faction.
- ❌ Panthéon (historique parties local).
- ❌ Tests E2E Playwright (dépendances installées, aucun spec écrit).
- ❌ Météo régionale, ravitaillement, loyauté, rébellions, moral militaire, espionnage, taxation avancée, routes commerciales, ressources rares, doctrines, ordres permanents, crises majeures, brouillard partiel, pouvoirs évolutifs, événements faction-spécifiques (voir roadmap § 14-bis).

---

## 3. Historique des corrections et livraisons majeures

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

### Sprint 2 (1 semaine, recommandé)

- [ ] **B1** Client Socket.IO (NetworkManager front)
- [ ] **B2** Assets audio minimaux (5-8 clips .mp3)
- [ ] **B3** Auto-start tutoriel premier lancement
- [ ] **B5** Icône .ico desktop
- [ ] **M1** Lignes de ravitaillement
- [ ] **M3** Taxation 3 niveaux
- [ ] **A1** Flash phase-change plein écran

### Sprint 3 (2 semaines)

- [ ] **B4** UI Mouvement soldats
- [ ] **M2** Loyauté + rébellions
- [ ] **M8** IA MovementSystem
- [ ] **M9** Tests E2E Playwright
- [ ] **X1** Règles présets

### Sprint 4 (3-4 semaines)

- [ ] **M4** Météo régionale
- [ ] **M5** Espionnage / contre-espionnage
- [ ] **M6** Doctrines (5 branches)
- [ ] **M7** Éditeur pouvoirs faction
- [ ] **F2** Fog of war configurable
- [ ] **F11** Mode Royaume éternel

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

## 15. Top 10 actions immédiates

1. **Commit** de l'état actuel (saisons + timeline + hotseat + HUD persist + fix .exe).
2. **Tester le .exe** : lancer `Conquistador-0.9.7-portable.exe` → valider Home, lancer solo, passer 2 tours, vérifier timeline basse + saison + transition.
3. **Tester Hotseat** : depuis Home → Hotseat → configurer 2 humains + 3 IA → lancer.
4. **Ajouter 5-8 assets audio** dans `public/audio/` (combat.mp3, click.mp3, victory.mp3, build.mp3, phase.mp3, etc.).
5. **Référencer audio** dans `data/themes.ts` (4 thèmes × 4 clips).
6. **Auto-tutoriel** : `localStorage.conquistador_first_launch` + `useTutorialStore.startTutorial()`.
7. **NetworkManager** : `src/core/NetworkManager.ts` écoute `action:*` → `peer:action` Socket.IO.
8. **E2E Playwright** : scénario "démarrage → tour 1 → fin tour → tour 2 → saison change".
9. **UI Mouvement** : nouveau modal "Déplacer" from/to/count.
10. **Ravitaillement + Loyauté** (sprint 2, fort impact stratégique).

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
```

---

*Dernière mise à jour : 2026-04-24 ~09:33 (P21 : polish carte + modes éditeur + sync Electron).*
*Mainteneur : équipe interne.*
*À mettre à jour après chaque sprint ou correction majeure.*
