# CHANGELOG-2 — Historique technique

> Historique des corrections et livraisons. Source maître : `workspace/app/frontend/Docs/PROJECT-TRACKING.md` section 3.

## 2026-04-24 — P21 (polish carte + modes éditeur + sync Electron)

- Suppression du titre "Renaissance Royale" + sous-titre "5 joueurs - Tour par tour" au-dessus de la carte.
- Per-theme `mapImage` : medieval→`Carte_medieval.png`, futuristic→`Cartes_futuriste.jpg`, apocalyptic→`Cartes_apocalyptique.jpg`, space→`Carte_espace.jpg`.
- Copie des maps dans chaque dossier thème (`public/themes/{futuristic,apocalyptic,space}/`).
- Fond de carte ON par défaut.
- TerritoryEditor : tri-mode (Consultation / Édition / Verrouillé) + adaptation Auto/Manuel (zoom + offsets).
- Bannière de mode sur canvas éditeur.
- Electron : `Menu.setApplicationMenu(null)` + maximize au démarrage → match browser fullscreen.

## 2026-04-24 — P20 (config par thème + image auto)

- `territories_config.json` + `Territoire_1.png` copiés dans chaque thème.
- `data/mapConfig.ts` refactor : `themeConfigPath`, `resolveMapImageUrl`, `loadThemeMapConfig`, `saveThemeMapConfigLocal`, `settings` dans MapConfig.
- TerritoryEditor : auto-load sur changement de thème, export avec persist localStorage + download.
- GameMap : résolution image via config thème + fallback `backgroundTexture`, rendu via `<img>` avec `onError`.
- GameScreen : merge au mount des overrides du thème dans `gameState.territories`.

## 2026-04-24 — P19 (map config Nathan + éditeur étendu)

- Assets `Territoire_1.png` + config JSON copiés dans `public/maps/`.
- `data/mapConfig.ts` (nouveau) : loader + saver format Nathan `{ mapImage, showLabels, territories, settings }`.
- Territory étend `svgPath`, `visible`, `fontSize`, `terrainTag`.
- GameMap : rendu `<path d=svgPath>` + skip `visible === false` + toggle background localStorage.
- TopBar : bouton Image/ImageOff toggle fond de carte.
- TerritoryEditor : bouton "Charger Territoire_1" + import/export Nathan + 4 nouveaux champs.
- `menu.bat` : option 8 "Editeur de territoires" (dev → `/editor/territories`).

## 2026-04-24 soirée — Saisons + Timeline + Hotseat + HUD persist

- `SeasonSystem` : cycle 4 saisons × 3 rounds, modificateurs food/water/combat/growth/events.
- `StrategicTimeline` : barre basse avec saison + ordre factions + signaux.
- Hotseat ModeCard enfin cliquable (+ LAN/Online actifs).
- HUD layout persistance localStorage (sync Web ↔ .exe).
- Numéros factions 1-5 supprimés, nom complet affiché.
- LED pouvoir (verte pulse, violette actif, overlay cooldown).
- Tooltips natifs ressources TopBar.
- Journal récents en haut, scrollbar mince.
- Home typo `clamp(3.5rem, 10vw, 8.5rem)` + 3 ModeCards inline.
- Map 2D plat (suppression scale-1.25).
- SoloConfig URL param `?mode=hotseat`.

## 2026-04-24 mi-journée — Electron fix & premium polish

- Fix écran noir `.exe` : batch utilise `build:electron` + vite `base: './'` conditionnel.
- HashRouter auto sous file:// (détection `window.conquistador` ou `location.protocol`).
- `server.js` → `server.cjs` (ESM fix require).
- Paths assets `./themes/...` pour file://.
- Package.json : `name/version/description/author/license` + scripts electron.
- Territory Editor standalone (route `/editor/territories`).
- GameOverModal cinématique (vignette, glow, StatCards, banner cérémonie).
- FxToasts premium (accent bar glow 8 kinds).
- `phase` FxKind + listener `turn:start`.
- `fxGoldBloom` + `fxBannerSheen` keyframes.
- Icon spec doc.

## 2026-04-24 matinée — Stabilité + UX

- TurnManager status guard (PLAYING only).
- `checkConditions` déduplication (tick 1×/round).
- Autosave sur `turn:all_complete`.
- IA pouvoirs actifs (copy + sabotage heuristique par difficulté).
- Paths cartes thèmes corrigés.
- Home renommée CONQUISTADOR + theme-aware.
- Slots Humain/IA/Vide par faction.
- `rulesStore` 15 règles + RulesModal.
- `server.cjs` scaffold (REST + Socket.IO lazy).
- Electron scaffold (main + preload + builder + batch).

## 2026-04-23 — Première passe de stabilisation

- Boucle ACTION→RESOLUTION→END chaînée (fix Tour 1 freeze).
- Variables CSS `--hud-*` ajoutées.
- Faction `ombres_nuit` → `ordre_silence` (Lobby crash fix).
- Difficulté `hardcore` → `AIDifficulty.NIGHTMARE`.
- `maxPlayers` 4 → 5.
- Capitale start : ajout buildings `camp/ferme/capitale`.
- Journal categories alignées enum.
- `adjacentTo` retiré (3 sites).
- Emits morts `action:end_turn` retirés.
- Copy_power lu par Combat + Economy (Vert effectif).

---

*Pour les fichiers modifiés et diffs, voir le git log du dépôt.*
