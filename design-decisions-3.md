# design-decisions-3 — Règles du projet et décisions de design

> Source maître : `workspace/app/frontend/Docs/PROJECT-TRACKING.md` section 13 + sections transverses.

## Garde-fous techniques

1. Ne jamais réécrire dans un autre framework. **React 18 + TypeScript** reste la base.
2. Toute nouvelle feature est **additive**. Pas de breaking change sans raison forte.
3. Builds verts avant tout : `npx tsc --noEmit` exit 0, `npm run build` OK.
4. Préserver l'**identité visuelle** dark militaire, thèmes projetables, SVG polygones.
5. **Priorité bugs bloquants** d'abord. Polish ensuite.
6. **Enums** partout (`LogCategory`, `LogSeverity`, `GameMode`, `TurnPhase`, …) plutôt que strings libres.
7. Chaque **règle gameplay** a sa valeur par défaut dans `rulesStore`. Pas de magic number dans les systèmes.
8. Pas de dépendance runtime lourde sans justification.
9. **Lire chaque fichier avant édition**.
10. **EventBus handlers** doivent toujours être try/catch (géré dans la classe EventBus).
11. Assets référencés en **chemin relatif** (`./`) pour compat Web + file:// (Electron).
12. Persistance **localStorage préférée** au fetch pour réglages utilisateur (HUD layout, règles, audio, map config).

## Décisions gameplay

- **Ordre des factions** : Rouge (Lames) → Orange (Pillards) → Jaune (Guilde) → Vert (Caméléons) → Violet (Ordre) — fixe, pas de randomisation.
- **6 phases de tour** : START / PRODUCTION / CONSUMPTION / ACTION / RESOLUTION / END. L'humain n'interagit qu'en phase ACTION.
- **1 combat max par tour** (configurable via `rulesStore.combat.maxAssaultsPerTurn`).
- **Victoire** par 3 conditions : élimination, domination totale, domination majoritaire (≥60% × 3 rounds, tous configurables).
- **Saisons** globales 4×3 rounds, modifient food/water/combat/growth/events.
- **Bonus passifs** toujours actifs (Lames, Pillards, Guilde). **Pouvoirs actifs** avec cooldown (Cameleons, Ordre).
- **Trahison** = attaque sur partenaire d'alliance/paix → rupture + malus.

## Décisions UI

- Fixed aspect ratio **16:9** centré, scalable via viewport.
- HUD défini par un **layout de zones** positionnées en pourcentage via `{x,y,width,height,zIndex,invisible}` par thème.
- Chaque zone accepte un flag `invisible` (contenu caché mais clic actif) pour les HUD intégrés à l'image.
- **SVG polygones** ou paths pour les territoires (data-driven, pas en code).
- **Toasts** éphémères droite-haut avec accent bar glow par type d'événement.
- **StrategicTimeline** basse toujours visible (saison + factions + signaux).
- **Pas de scale ni perspective** sur la carte : rendu 2D plat strict.
- **Default bg ON** : la carte du thème s'affiche par défaut (toggleable via TopBar).

## Décisions serveur / desktop

- **`server.cjs`** (CommonJS explicit) car package.json est `type: "module"`.
- Electron sans menu natif (`Menu.setApplicationMenu(null)`), maximize au démarrage, HashRouter auto sous `file://`.
- Vite `base: './'` quand `ELECTRON_BUILD=1` pour paths relatifs compatibles `file://`.
- Persistance cross Web/.exe via **localStorage** (origins différents mais partagés par stockage navigateur).

## Décisions carte / éditeur

- **Config par thème** : `./themes/<theme>/territories_config.json` est la source unique.
- **Format Nathan** : `{ mapImage, showLabels, settings, territories: [{ id, name, x, y, terrain, visible, fontSize, path }] }`.
- **Résolution auto de `mapImage`** : bare filename → résolu dans le dossier thème. URL absolue → conservée.
- L'éditeur de territoires **écrit dans localStorage** + propose téléchargement JSON. Le runtime lit localStorage en priorité.
- Tri-mode éditeur : **Consultation / Édition / Verrouillé**.
- Bi-mode adaptation : **Auto / Manuel** (zoom + offset).

## Anti-patterns à éviter

- ❌ Hardcode de valeurs de gameplay en dehors de `rulesStore`.
- ❌ Fetch absolu (`/assets/...`) — casse Electron file://.
- ❌ BrowserRouter en desktop — toujours HashRouter sous file://.
- ❌ Modification d'une seule origine (Web OR .exe) sans penser à l'autre.
- ❌ Emits EventBus non documentés (chaque event doit avoir un payload typé).
- ❌ Textes UI en dur sur la carte (utiliser TopBar / StrategicTimeline).
- ❌ Ajout de boutons décoratifs sans action. Toujours : wire, disable explicite ou retrait.

## Extensibilité planifiée

- **Système de règles** : ajouter une règle = push dans `RULES_CATALOG` + lecture via `getRule()` dans le système concerné.
- **Système de thèmes** : ajouter un thème = nouveau dossier `public/themes/<id>/` + entrée dans `data/themes.ts`.
- **Système de modes** : ajouter un mode = entrée dans `GameMode` enum + logique dans `SoloConfig` / `GameState.ts`.
- **Système d'événements** : extension via `EventSystem` avec pool par faction ou par tier (INFO/MAJOR/CRITICAL).

---

*Toute décision majeure doit être documentée ici avant implémentation.*
