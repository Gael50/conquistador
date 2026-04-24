# Conquistador (Beta) — Guide d'integration des themes

## 1. Architecture du systeme de themes

### 1.1 Principe

Un theme est un dossier autonome contenant tous les assets visuels et les metadonnees necessaires pour personnaliser l'apparence du jeu sans modifier la logique.

### 1.2 Norme de dossier

```
themes/
  {theme_id}/
    Interface/
      interface_vierge_{theme_id}.png    [OBLIGATOIRE] HUD principal
    ActionCards/
      cartes_{theme_id}.jpg              [OBLIGATOIRE] Fond des cartes d'action
    Icons/
      resource_argent.svg                [OPTIONNEL] Icones de ressources
      resource_eau.svg
      resource_nourriture.svg
      resource_habitants.svg
      resource_soldats.svg
      resource_fermiers.svg
      faction_{faction_id}.svg           [OPTIONNEL] Icones de factions
    Panels/
      panel_territory.png                [OPTIONNEL] Fond du panneau territoire
      panel_journal.png                  [OPTIONNEL] Fond du journal
    Textures/
      background.jpg                     [OPTIONNEL] Texture de fond
      map_overlay.png                    [OPTIONNEL] Overlay sur la carte
    Audio/
      ambient.mp3                        [OPTIONNEL] Musique d'ambiance
      click.mp3                          [OPTIONNEL] Son de clic
      combat.mp3                         [OPTIONNEL] Son de combat
      victory.mp3                        [OPTIONNEL] Son de victoire
    theme.meta.json                      [OBLIGATOIRE] Metadonnees
    theme.tokens.json                    [OBLIGATOIRE] Tokens de style
    theme.css                            [OPTIONNEL] Surcharges CSS
```

## 2. Contrat theme.meta.json

```json
{
  "id": "medieval",
  "name": "Medieval",
  "version": "1.0.0",
  "description": "Ambiance feodale avec chateaux et parchemins",
  "author": "Conquistador Team",
  "assets": {
    "hudImage": "Interface/interface_vierge_medieval.png",
    "actionCardsImage": "ActionCards/cartes_medieval.jpg",
    "backgroundTexture": "Textures/background.jpg",
    "mapOverlay": null
  },
  "audio": {
    "ambient": "Audio/ambient.mp3",
    "click": "Audio/click.mp3",
    "combat": "Audio/combat.mp3",
    "victory": "Audio/victory.mp3"
  },
  "supports": {
    "customIcons": false,
    "customPanels": false,
    "customTextures": true,
    "customAudio": false
  }
}
```

### TypeScript

```typescript
interface ThemeMeta {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  assets: {
    hudImage: string;
    actionCardsImage: string;
    backgroundTexture: string | null;
    mapOverlay: string | null;
  };
  audio: {
    ambient: string | null;
    click: string | null;
    combat: string | null;
    victory: string | null;
  };
  supports: {
    customIcons: boolean;
    customPanels: boolean;
    customTextures: boolean;
    customAudio: boolean;
  };
}
```

## 3. Contrat theme.tokens.json

Les tokens definissent les couleurs et styles specifiques au theme, utilises pour adapter l'UI injectee.

```json
{
  "colors": {
    "primary": "#8B7355",
    "secondary": "#D4C5A9",
    "accent": "#C0392B",
    "background": "#2C1810",
    "surface": "rgba(44, 24, 16, 0.7)",
    "text": "#E8DCC8",
    "textMuted": "#A89880",
    "border": "#5C4A3A",
    "success": "#27AE60",
    "warning": "#F39C12",
    "danger": "#E74C3C",
    "info": "#3498DB"
  },
  "fonts": {
    "heading": "serif",
    "body": "sans-serif",
    "mono": "monospace"
  },
  "effects": {
    "panelBlur": "4px",
    "panelOpacity": 0.7,
    "borderRadius": "4px",
    "shadowColor": "rgba(0, 0, 0, 0.5)",
    "glowColor": null,
    "scanlineEffect": false
  },
  "map": {
    "territoryStroke": "#5C4A3A",
    "territoryStrokeWidth": 2,
    "selectedGlow": "#F39C12",
    "hoverOpacity": 0.3,
    "adjacencyLineColor": "#5C4A3A",
    "adjacencyLineOpacity": 0.3
  }
}
```

### TypeScript

```typescript
interface ThemeTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
  fonts: {
    heading: string;
    body: string;
    mono: string;
  };
  effects: {
    panelBlur: string;
    panelOpacity: number;
    borderRadius: string;
    shadowColor: string;
    glowColor: string | null;
    scanlineEffect: boolean;
  };
  map: {
    territoryStroke: string;
    territoryStrokeWidth: number;
    selectedGlow: string;
    hoverOpacity: number;
    adjacencyLineColor: string;
    adjacencyLineOpacity: number;
  };
}
```

## 4. Tokens par theme existant

### 4.1 Medieval

```json
{
  "colors": {
    "primary": "#8B7355",
    "secondary": "#D4C5A9",
    "accent": "#C0392B",
    "background": "#2C1810",
    "surface": "rgba(44, 24, 16, 0.7)",
    "text": "#E8DCC8",
    "textMuted": "#A89880"
  },
  "effects": {
    "panelBlur": "4px",
    "panelOpacity": 0.7,
    "borderRadius": "4px",
    "glowColor": null,
    "scanlineEffect": false
  }
}
```

### 4.2 Futuristic

```json
{
  "colors": {
    "primary": "#00D4FF",
    "secondary": "#1A1A2E",
    "accent": "#E94560",
    "background": "#0F0F1A",
    "surface": "rgba(15, 15, 26, 0.8)",
    "text": "#E0E0FF",
    "textMuted": "#6060A0"
  },
  "effects": {
    "panelBlur": "8px",
    "panelOpacity": 0.8,
    "borderRadius": "2px",
    "glowColor": "#00D4FF",
    "scanlineEffect": true
  }
}
```

### 4.3 Apocalyptic

```json
{
  "colors": {
    "primary": "#B8860B",
    "secondary": "#4A3728",
    "accent": "#FF4500",
    "background": "#1A1008",
    "surface": "rgba(26, 16, 8, 0.75)",
    "text": "#D4A574",
    "textMuted": "#8B6914"
  },
  "effects": {
    "panelBlur": "2px",
    "panelOpacity": 0.75,
    "borderRadius": "0px",
    "glowColor": null,
    "scanlineEffect": false
  }
}
```

### 4.4 Space

```json
{
  "colors": {
    "primary": "#4FC3F7",
    "secondary": "#0D1B2A",
    "accent": "#FF6F00",
    "background": "#050A14",
    "surface": "rgba(5, 10, 20, 0.85)",
    "text": "#B0D4F1",
    "textMuted": "#4A6A8A"
  },
  "effects": {
    "panelBlur": "6px",
    "panelOpacity": 0.85,
    "borderRadius": "4px",
    "glowColor": "#4FC3F7",
    "scanlineEffect": false
  }
}
```

## 5. Strategie de fallback

### 5.1 Principe
Si un asset de theme est manquant, le systeme utilise le theme par defaut (medieval).

### 5.2 Implementation

```typescript
const DEFAULT_THEME_ID = 'medieval';

function resolveThemeAsset(themeId: string, assetPath: string): string {
  const themePath = `/assets/themes/${themeId}/${assetPath}`;
  const fallbackPath = `/assets/themes/${DEFAULT_THEME_ID}/${assetPath}`;
  
  // Verifier si l'asset existe (pre-charge au demarrage)
  if (themeAssetExists(themePath)) {
    return themePath;
  }
  console.warn(`Asset manquant pour theme ${themeId}: ${assetPath}, fallback vers ${DEFAULT_THEME_ID}`);
  return fallbackPath;
}

function loadTheme(themeId: string): ThemeConfig {
  const meta = loadThemeMeta(themeId) ?? loadThemeMeta(DEFAULT_THEME_ID);
  const tokens = loadThemeTokens(themeId) ?? loadThemeTokens(DEFAULT_THEME_ID);
  
  return {
    meta,
    tokens,
    hudImage: resolveThemeAsset(themeId, meta.assets.hudImage),
    actionCardsImage: resolveThemeAsset(themeId, meta.assets.actionCardsImage),
  };
}
```

### 5.3 Ordre de fallback

```
1. Asset du theme demande
2. Asset du theme medieval (defaut)
3. Couleur/forme CSS generique (dernier recours)
```

## 6. Nomenclature stricte des fichiers

### 6.1 Images d'interface
- Format : `interface_vierge_{theme_id}.png`
- Exemple : `interface_vierge_medieval.png`
- Resolution recommandee : 1920x1080
- Format : PNG avec transparence

### 6.2 Cartes d'action
- Format : `cartes_{theme_id}.jpg`
- Exemple : `cartes_medieval.jpg`
- Resolution recommandee : proportionnelle a la colonne (environ 600x1080)
- Format : JPG

### 6.3 Icones
- Format : `{categorie}_{nom}.svg`
- Exemple : `resource_argent.svg`, `faction_lames_acier.svg`
- Taille : 24x24 ou 32x32
- Format : SVG

### 6.4 Audio
- Format : `{type}.mp3`
- Exemple : `ambient.mp3`, `combat.mp3`
- Format : MP3, 128kbps minimum

## 7. Guide d'ajout d'un nouveau theme

### Etape 1 : Creer le dossier
```
themes/{nouveau_theme_id}/
```

### Etape 2 : Preparer les assets obligatoires
- `Interface/interface_vierge_{id}.png` — HUD principal
- `ActionCards/cartes_{id}.jpg` — Fond des cartes

### Etape 3 : Creer theme.meta.json
Copier le template et adapter les valeurs.

### Etape 4 : Creer theme.tokens.json
Definir les couleurs et effets du theme.

### Etape 5 : (Optionnel) Creer theme.css
Ajouter des surcharges CSS specifiques.

### Etape 6 : Enregistrer le theme
Ajouter l'ID du theme dans la liste des themes disponibles :
```typescript
const AVAILABLE_THEMES = ['medieval', 'futuristic', 'apocalyptic', 'space', '{nouveau_theme_id}'];
```

### Etape 7 : Tester
- Verifier que le HUD s'affiche correctement
- Verifier que les cartes d'action sont visibles
- Verifier les fallbacks pour les assets optionnels manquants
- Verifier la lisibilite du texte sur les fonds du theme

## 8. Correspondance theme visuel / modules HUD

| Module HUD | Medieval | Futuristic | Apocalyptic | Space |
|------------|----------|------------|-------------|-------|
| Barre superieure | Parchemin dore | Bande holographique | Plaque metallique | Bandeau cockpit |
| Zone carte | Arche en pierre | Ecran principal | Ouverture rouille | Hublot |
| Colonne actions | Banniere tissu | Interface tactile | Tole ondulee | Panneau commande |
| Panneau territoire | Plaque gravee | Console terminale | Ecran casse | Scanner |
| Journal | Rouleau parchemin | Flux de donnees | Radio gresillante | Log comm |
| Texte principal | Serif, dore | Sans-serif, cyan | Sans-serif, ambre | Sans-serif, bleu |
| Effets | Aucun | Glow neon, scanlines | Aucun | Glow subtil |