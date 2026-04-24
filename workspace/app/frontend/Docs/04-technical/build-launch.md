# Conquistador (Beta) — Stack technique, build et lancement

## 1. Stack technique

### 1.1 Frontend

| Technologie | Version | Role |
|-------------|---------|------|
| React | 18.x | Framework UI |
| TypeScript | 5.x | Typage statique |
| Vite | 5.x | Bundler et dev server |
| Tailwind CSS | 3.x | Styles utilitaires |
| shadcn/ui | latest | Composants UI de base |
| Zustand | 4.x | Gestion d'etat global |
| React Router | 6.x | Routage SPA |
| Lucide React | latest | Icones |

### 1.2 Backend (reseau uniquement)

| Technologie | Version | Role |
|-------------|---------|------|
| Node.js | 20.x | Runtime serveur |
| Express | 4.x | Serveur HTTP |
| Socket.IO | 4.x | WebSocket temps reel |
| Socket.IO Client | 4.x | Client WebSocket |

### 1.3 Outils de developpement

| Outil | Role |
|-------|------|
| ESLint | Linting du code |
| Prettier | Formatage du code |
| pnpm | Gestionnaire de paquets |

## 2. Structure du projet

```
conquistador/
  public/
    assets/
      themes/
        medieval/
          Interface_medieval.png
          Interface_vierge_medieval.png
          Carte_medieval.jpg
        futuristic/
          interface_futuriste.png
          Interface_vierge_futuriste.png
          Carte_futuriste.jpg
        apocalyptic/
          Interface_apocalyptique.png
          Interface_vierge_apocalyptique.png
          Carte_apocalyptique.jpg
        space/
          Interface_espace.png
          Interface_espace.jpg
          Carte_espace.jpg
  src/
    models/
      types.ts
      enums.ts
      constants.ts
      interfaces.ts
    data/
      factions.ts
      territories.ts
      buildings.ts
      actionCards.ts
      config.ts
      themes.ts
    core/
      GameState.ts
      EventBus.ts
      TurnManager.ts
      SaveManager.ts
    systems/
      EconomySystem.ts
      CombatSystem.ts
      DiplomacySystem.ts
      BuildingSystem.ts
      RecruitmentSystem.ts
      MovementSystem.ts
      ActionCardSystem.ts
      FactionPowerSystem.ts
      AISystem.ts
      VictorySystem.ts
      TutorialSystem.ts
    network/
      SocketClient.ts
      MessageHandler.ts
      MessageSender.ts
      LobbyManager.ts
      SyncManager.ts
    components/
      game/
        GameScreen.tsx
        HudShell.tsx
        TopBar.tsx
        ActionColumn.tsx
        TerritoryPanel.tsx
        WarJournal.tsx
        HotseatTransition.tsx
        EndGameScreen.tsx
      map/
        GameMap.tsx
        TerritoryShape.tsx
        TerritoryLabel.tsx
        AdjacencyLines.tsx
      actions/
        AssaultFlow.tsx
        ProductionFlow.tsx
        ExchangeFlow.tsx
        DiplomacyFlow.tsx
        FactionPowerButton.tsx
        ActionCardButton.tsx
      info/
        ResourceCounter.tsx
        TerritoryInfo.tsx
        BuildingList.tsx
        FactionBadge.tsx
        TurnIndicator.tsx
      overlays/
        CombatModal.tsx
        ConstructionModal.tsx
        RecruitmentModal.tsx
        ConfirmationModal.tsx
        DiplomacyPanel.tsx
        DiplomacyProposal.tsx
      notifications/
        NotificationToast.tsx
        ResourceChange.tsx
        NotificationStack.tsx
      journal/
        JournalEntry.tsx
      menu/
        MainMenu.tsx
        ModeSelector.tsx
        FactionSelector.tsx
        DifficultySelector.tsx
        ThemeSelector.tsx
        LobbyPanel.tsx
      tutorial/
        TutorialOverlay.tsx
        TutorialHighlight.tsx
      ui/
        (composants shadcn/ui)
    hooks/
      useGameAction.ts
      useEventBus.ts
      useAutoSave.ts
      useTheme.ts
    pages/
      Index.tsx
      GamePage.tsx
      ConfigSoloPage.tsx
      ConfigHotseatPage.tsx
      LobbyPage.tsx
      OptionsPage.tsx
      TutorialPage.tsx
    stores/
      gameStore.ts
      uiStore.ts
    utils/
      math.ts
      format.ts
      validate.ts
      array.ts
    App.tsx
    main.tsx
    index.css
  server/
    server.ts
    lobby.ts
    gameHandler.ts
    validation.ts
  Docs/
    (documentation)
  package.json
  tsconfig.json
  vite.config.ts
  tailwind.config.ts
```

## 3. package.json

```json
{
  "name": "conquistador-beta",
  "version": "1.0.0-beta",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview",
    "server": "tsx server/server.ts",
    "server:dev": "tsx watch server/server.ts",
    "start:solo": "vite",
    "start:network": "concurrently \"pnpm run dev\" \"pnpm run server:dev\"",
    "check": "tsc --noEmit",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.x",
    "zustand": "^4.x",
    "lucide-react": "latest",
    "socket.io-client": "^4.x",
    "class-variance-authority": "latest",
    "clsx": "latest",
    "tailwind-merge": "latest"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react-swc": "latest",
    "typescript": "^5.x",
    "vite": "^5.x",
    "tailwindcss": "^3.x",
    "autoprefixer": "latest",
    "postcss": "latest",
    "eslint": "latest",
    "prettier": "latest",
    "vitest": "latest"
  }
}
```

## 4. Scripts de lancement

### 4.1 menu.bat (Windows)

```batch
@echo off
title Conquistador (Beta) - Lanceur
color 0A

:menu
cls
echo ================================================
echo        CONQUISTADOR (Beta) - LANCEUR
echo ================================================
echo.
echo  1. Lancer en mode Solo (dev)
echo  2. Lancer en mode Reseau (client + serveur)
echo  3. Lancer le serveur uniquement
echo  4. Build de production
echo  5. Lancer les tests
echo  6. Verifier le code (lint + types)
echo  7. Installer les dependances
echo  8. Quitter
echo.
set /p choice=Votre choix (1-8) :

if "%choice%"=="1" goto solo
if "%choice%"=="2" goto network
if "%choice%"=="3" goto server
if "%choice%"=="4" goto build
if "%choice%"=="5" goto test
if "%choice%"=="6" goto check
if "%choice%"=="7" goto install
if "%choice%"=="8" goto quit

echo Choix invalide.
pause
goto menu

:solo
echo Lancement en mode Solo...
pnpm run start:solo
goto menu

:network
echo Lancement en mode Reseau...
pnpm run start:network
goto menu

:server
echo Lancement du serveur...
pnpm run server:dev
goto menu

:build
echo Build de production...
pnpm run build
pause
goto menu

:test
echo Lancement des tests...
pnpm run test
pause
goto menu

:check
echo Verification du code...
pnpm run lint
pnpm run check
pause
goto menu

:install
echo Installation des dependances...
pnpm install
pause
goto menu

:quit
exit
```

### 4.2 menu.sh (Linux / macOS)

```bash
#!/bin/bash

RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

show_menu() {
  clear
  echo -e "${CYAN}================================================${NC}"
  echo -e "${GREEN}       CONQUISTADOR (Beta) - LANCEUR${NC}"
  echo -e "${CYAN}================================================${NC}"
  echo ""
  echo -e "  ${YELLOW}1.${NC} Lancer en mode Solo (dev)"
  echo -e "  ${YELLOW}2.${NC} Lancer en mode Reseau (client + serveur)"
  echo -e "  ${YELLOW}3.${NC} Lancer le serveur uniquement"
  echo -e "  ${YELLOW}4.${NC} Build de production"
  echo -e "  ${YELLOW}5.${NC} Lancer les tests"
  echo -e "  ${YELLOW}6.${NC} Verifier le code (lint + types)"
  echo -e "  ${YELLOW}7.${NC} Installer les dependances"
  echo -e "  ${YELLOW}8.${NC} Quitter"
  echo ""
  read -p "Votre choix (1-8) : " choice
}

while true; do
  show_menu

  case $choice in
    1)
      echo -e "${GREEN}Lancement en mode Solo...${NC}"
      pnpm run start:solo
      ;;
    2)
      echo -e "${GREEN}Lancement en mode Reseau...${NC}"
      pnpm run start:network
      ;;
    3)
      echo -e "${GREEN}Lancement du serveur...${NC}"
      pnpm run server:dev
      ;;
    4)
      echo -e "${GREEN}Build de production...${NC}"
      pnpm run build
      read -p "Appuyez sur Entree pour continuer..."
      ;;
    5)
      echo -e "${GREEN}Lancement des tests...${NC}"
      pnpm run test
      read -p "Appuyez sur Entree pour continuer..."
      ;;
    6)
      echo -e "${GREEN}Verification du code...${NC}"
      pnpm run lint
      pnpm run check
      read -p "Appuyez sur Entree pour continuer..."
      ;;
    7)
      echo -e "${GREEN}Installation des dependances...${NC}"
      pnpm install
      read -p "Appuyez sur Entree pour continuer..."
      ;;
    8)
      echo -e "${GREEN}Au revoir !${NC}"
      exit 0
      ;;
    *)
      echo -e "${RED}Choix invalide.${NC}"
      read -p "Appuyez sur Entree pour continuer..."
      ;;
  esac
done
```

## 5. Configuration Vite

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@models': path.resolve(__dirname, './src/models'),
      '@data': path.resolve(__dirname, './src/data'),
      '@core': path.resolve(__dirname, './src/core'),
      '@systems': path.resolve(__dirname, './src/systems'),
      '@components': path.resolve(__dirname, './src/components'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@stores': path.resolve(__dirname, './src/stores'),
      '@utils': path.resolve(__dirname, './src/utils'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true,
      },
    },
  },
});
```

## 6. Dependances detaillees

### 6.1 Dependances de production

| Package | Usage |
|---------|-------|
| `react` | Framework UI |
| `react-dom` | Rendu DOM |
| `react-router-dom` | Navigation SPA |
| `zustand` | Store d'etat global |
| `lucide-react` | Icones SVG |
| `socket.io-client` | Client WebSocket (mode reseau) |
| `class-variance-authority` | Variantes de composants (shadcn) |
| `clsx` | Concatenation de classes CSS |
| `tailwind-merge` | Fusion intelligente de classes Tailwind |

### 6.2 Dependances de developpement

| Package | Usage |
|---------|-------|
| `typescript` | Compilateur TypeScript |
| `vite` | Bundler et serveur de dev |
| `@vitejs/plugin-react-swc` | Plugin React pour Vite (SWC) |
| `tailwindcss` | Framework CSS utilitaire |
| `autoprefixer` | Prefixes CSS automatiques |
| `postcss` | Processeur CSS |
| `eslint` | Linter |
| `prettier` | Formateur de code |
| `vitest` | Framework de tests |

### 6.3 Dependances serveur (reseau uniquement)

| Package | Usage |
|---------|-------|
| `express` | Serveur HTTP |
| `socket.io` | Serveur WebSocket |
| `tsx` | Execution TypeScript directe |
| `concurrently` | Lancement parallele de commandes |

## 7. Variables d'environnement

```env
# .env (local)
VITE_APP_TITLE=Conquistador (Beta)
VITE_APP_VERSION=1.0.0-beta

# .env.network (mode reseau)
VITE_SOCKET_URL=http://localhost:3001
VITE_SERVER_PORT=3001
```

## 8. Build de production

### 8.1 Frontend

```bash
pnpm run build
```

Genere un dossier `dist/` contenant :
- `index.html` — Point d'entree
- `assets/` — JS et CSS bundles
- `assets/themes/` — Images de themes

### 8.2 Serveur (si reseau)

Le serveur est lance directement avec `tsx` en developpement. Pour la production, compiler avec `tsc` et lancer avec `node`.

```bash
# Compilation
npx tsc --project tsconfig.server.json

# Lancement
node dist-server/server.js
```

## 9. Deploiement

### 9.1 Mode solo / hotseat

Le frontend seul suffit. Deployer le contenu de `dist/` sur n'importe quel hebergeur statique (Vercel, Netlify, GitHub Pages, etc.).

### 9.2 Mode reseau

Deployer le frontend et le serveur Node.js separement :
- Frontend : hebergeur statique
- Serveur : VPS, Railway, Render, ou tout service supportant Node.js
- Configurer `VITE_SOCKET_URL` pour pointer vers le serveur de production

## 10. Checklist de lancement

- [ ] `pnpm install` — Dependances installees
- [ ] `pnpm run lint` — Aucune erreur de lint
- [ ] `pnpm run check` — Aucune erreur TypeScript
- [ ] `pnpm run build` — Build reussi
- [ ] `pnpm run test` — Tests passes
- [ ] Themes verifies (4 themes, images presentes)
- [ ] Mode solo fonctionnel
- [ ] Mode hotseat fonctionnel
- [ ] Mode reseau fonctionnel (si applicable)
- [ ] Sauvegarde/chargement fonctionnel
- [ ] Tutoriel fonctionnel