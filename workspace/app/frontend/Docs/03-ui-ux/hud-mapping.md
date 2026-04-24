# Conquistador (Beta) — HUD Mapping base sur les images de theme

## 1. Principe fondamental

Les images d'interface vierge (PNG/JPG) des themes constituent la **coque visuelle principale** du HUD en jeu. Elles ne sont pas des fonds decoratifs mais la **facade graphique dominante**.

### Regle non negociable
- Le PNG du theme est la couche de premier plan (z-index: 20)
- La carte de jeu vit **derriere** les ouvertures du PNG
- Le contenu HTML/JS est **injecte dans les cadres** definis par le theme
- Aucun composant HTML ne doit creer un HUD concurrent qui masque ou duplique le theme
- Les fonds HTML des zones injectees doivent etre **transparents**

### Architecture des couches

```
Couche 0 (fond)     : Couleur de fond / texture de base
Couche 5 (carte)    : Carte SVG/Canvas des territoires
Couche 10 (hover)   : Surbrillance des territoires
Couche 20 (HUD PNG) : Image d'interface vierge du theme ← COQUE PRINCIPALE
Couche 30 (contenu) : Textes, compteurs, boutons injectes
Couche 35 (cartes)  : Colonne de cartes d'action
Couche 40 (tooltip) : Infobulles
Couche 50 (overlay) : Modales, diplomatie
Couche 60 (notif)   : Notifications
Couche 70 (tuto)    : Tutoriel
```

## 2. Structure HTML du HUD

```html
<div class="game-screen" style="position: relative; width: 100vw; height: 100vh; overflow: hidden;">
  
  <!-- Couche 0 : Fond -->
  <div class="game-background" style="position: absolute; inset: 0; z-index: 0;">
    <!-- Couleur ou texture de fond du theme -->
  </div>
  
  <!-- Couche 5 : Carte interactive -->
  <div class="game-map" style="position: absolute; z-index: 5; /* position selon mapping */;">
    <!-- SVG ou Canvas de la carte -->
  </div>
  
  <!-- Couche 20 : HUD PNG (coque theme) -->
  <img 
    class="hud-shell" 
    src="/assets/themes/{theme}/Interface_vierge_{theme}.png"
    style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: 20; pointer-events: none;"
    alt=""
  />
  
  <!-- Couche 30 : Contenu injecte dans les cadres -->
  <div class="hud-content" style="position: absolute; inset: 0; z-index: 30;">
    <div class="hud-top-bar"><!-- Ressources, tour, joueur --></div>
    <div class="hud-action-column"><!-- Cartes d'action --></div>
    <div class="hud-territory-panel"><!-- Info territoire --></div>
    <div class="hud-journal"><!-- Journal de guerre --></div>
  </div>
  
  <!-- Couches superieures -->
  <div class="hud-tooltips" style="z-index: 40;"><!-- Tooltips --></div>
  <div class="hud-overlays" style="z-index: 50;"><!-- Modales --></div>
  <div class="hud-notifications" style="z-index: 60;"><!-- Notifications --></div>
  <div class="hud-tutorial" style="z-index: 70;"><!-- Tutoriel --></div>
</div>
```

## 3. Mapping des zones par theme

### 3.1 Convention de coordonnees

Toutes les coordonnees sont en **pourcentage relatif** au viewport (100vw x 100vh). Cela permet l'adaptation a differentes resolutions.

```typescript
interface HudZone {
  id: string;
  name: string;
  x: number;      // Position X en % depuis la gauche
  y: number;      // Position Y en % depuis le haut
  width: number;  // Largeur en %
  height: number; // Hauteur en %
  background: 'transparent' | 'semi-transparent' | 'theme';
  pointerEvents: boolean;
  content: string; // Type de contenu injecte
}
```

### 3.2 Zones communes a tous les themes

Ces zones sont presentes dans tous les themes. Les coordonnees exactes varient legerement selon le theme mais la structure reste identique.

| Zone | ID | x% | y% | w% | h% | Fond | Contenu |
|------|----|----|----|----|----|----|---------|
| Barre superieure | `top-bar` | 0 | 0 | 100 | 8 | semi-transparent | Tour, faction, ressources |
| Zone carte | `map-area` | 0 | 8 | 68 | 72 | transparent | Carte interactive |
| Colonne actions | `action-column` | 68 | 8 | 32 | 72 | theme | Cartes d'action |
| Panneau territoire | `territory-panel` | 0 | 80 | 35 | 20 | semi-transparent | Info territoire |
| Journal | `journal` | 35 | 80 | 65 | 20 | semi-transparent | Historique evenements |

### 3.3 Theme Medieval

Image source : `Interface_vierge_medieval.png`

Le theme medieval presente un cadre en bois et pierre avec des ornements gothiques. Les ouvertures sont clairement definies par des arches et des bordures sculptees.

```typescript
const MEDIEVAL_ZONES: HudZone[] = [
  {
    id: 'top-bar',
    name: 'Bandeau superieur (parchemin)',
    x: 2, y: 1, width: 96, height: 7,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Ressources et info tour sur fond parchemin'
  },
  {
    id: 'map-area',
    name: 'Zone carte (arche centrale)',
    x: 3, y: 9, width: 63, height: 70,
    background: 'transparent',
    pointerEvents: true,
    content: 'Carte visible a travers l arche principale'
  },
  {
    id: 'action-column',
    name: 'Colonne droite (banniere)',
    x: 67, y: 9, width: 31, height: 70,
    background: 'theme',
    pointerEvents: true,
    content: 'Cartes d action sur fond de banniere'
  },
  {
    id: 'territory-panel',
    name: 'Panneau bas-gauche (plaque de pierre)',
    x: 2, y: 81, width: 33, height: 18,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Details du territoire selectionne'
  },
  {
    id: 'journal',
    name: 'Journal bas-droite (rouleau)',
    x: 36, y: 81, width: 62, height: 18,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Journal de guerre sur fond de rouleau'
  },
];
```

### 3.4 Theme Futuristic

Image source : `interface_vierge_futuriste.png`

Le theme futuriste presente un cadre holographique avec des bordures neon. Les zones sont delimitees par des lignes lumineuses.

```typescript
const FUTURISTIC_ZONES: HudZone[] = [
  {
    id: 'top-bar',
    name: 'Bandeau holographique',
    x: 1, y: 0, width: 98, height: 8,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Ressources avec effets neon'
  },
  {
    id: 'map-area',
    name: 'Zone carte (ecran principal)',
    x: 2, y: 9, width: 65, height: 71,
    background: 'transparent',
    pointerEvents: true,
    content: 'Carte avec grille holographique'
  },
  {
    id: 'action-column',
    name: 'Panneau lateral (interface tactile)',
    x: 68, y: 9, width: 30, height: 71,
    background: 'theme',
    pointerEvents: true,
    content: 'Cartes d action style boutons holographiques'
  },
  {
    id: 'territory-panel',
    name: 'Console inferieure gauche',
    x: 2, y: 82, width: 34, height: 17,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Donnees territoire en style terminal'
  },
  {
    id: 'journal',
    name: 'Flux de donnees inferieur droit',
    x: 37, y: 82, width: 61, height: 17,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Journal en style flux de donnees'
  },
];
```

### 3.5 Theme Apocalyptic

Image source : `Interface_vierge_apocalyptique.png`

Le theme apocalyptique presente un cadre rouille et degrade avec des elements industriels.

```typescript
const APOCALYPTIC_ZONES: HudZone[] = [
  {
    id: 'top-bar',
    name: 'Barre metallique rouillee',
    x: 1, y: 1, width: 98, height: 7,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Ressources sur plaque metallique'
  },
  {
    id: 'map-area',
    name: 'Zone carte (ouverture centrale)',
    x: 3, y: 9, width: 64, height: 70,
    background: 'transparent',
    pointerEvents: true,
    content: 'Carte visible a travers le cadre rouille'
  },
  {
    id: 'action-column',
    name: 'Panneau lateral (tole ondulee)',
    x: 68, y: 9, width: 30, height: 70,
    background: 'theme',
    pointerEvents: true,
    content: 'Cartes d action sur fond industriel'
  },
  {
    id: 'territory-panel',
    name: 'Console basse gauche (ecran casse)',
    x: 2, y: 81, width: 34, height: 18,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Info territoire style ecran endommage'
  },
  {
    id: 'journal',
    name: 'Journal bas droit (radio)',
    x: 37, y: 81, width: 61, height: 18,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Journal style transmission radio'
  },
];
```

### 3.6 Theme Space

Image source : `Interface_espace.jpg`

Le theme spatial presente un cockpit de vaisseau avec des ecrans et des panneaux de controle.

```typescript
const SPACE_ZONES: HudZone[] = [
  {
    id: 'top-bar',
    name: 'Bandeau de cockpit',
    x: 1, y: 0, width: 98, height: 8,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Ressources style tableau de bord spatial'
  },
  {
    id: 'map-area',
    name: 'Ecran principal (hublot)',
    x: 3, y: 9, width: 64, height: 71,
    background: 'transparent',
    pointerEvents: true,
    content: 'Carte vue a travers le hublot'
  },
  {
    id: 'action-column',
    name: 'Panneau de commande lateral',
    x: 68, y: 9, width: 30, height: 71,
    background: 'theme',
    pointerEvents: true,
    content: 'Cartes d action style boutons de commande'
  },
  {
    id: 'territory-panel',
    name: 'Ecran secondaire gauche',
    x: 2, y: 82, width: 34, height: 17,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Donnees territoire style scanner'
  },
  {
    id: 'journal',
    name: 'Log de communication',
    x: 37, y: 82, width: 61, height: 17,
    background: 'semi-transparent',
    pointerEvents: true,
    content: 'Journal style log de communication spatiale'
  },
];
```

## 4. Regles CSS pour les zones injectees

### 4.1 Fond transparent obligatoire

```css
.hud-content > * {
  background: transparent;
}

.hud-content .semi-transparent {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4px);
}
```

### 4.2 Fonds HTML interdits

Les elements suivants ne doivent JAMAIS avoir de fond opaque :
- `.hud-top-bar` (sauf semi-transparent)
- `.hud-territory-panel` (sauf semi-transparent)
- `.hud-journal` (sauf semi-transparent)
- `.hud-action-column` (le fond est l'image de cartes du theme)

### 4.3 Pointer-events

```css
.hud-shell {
  pointer-events: none; /* Le PNG ne bloque pas les clics */
}

.hud-content {
  pointer-events: none; /* Par defaut, transparent aux clics */
}

.hud-content > * {
  pointer-events: auto; /* Chaque zone reactive individuellement */
}
```

## 5. Mapping des cartes d'action sur l'image theme

### 5.1 Principe

L'image JPG des cartes d'action du theme sert de fond a la colonne d'action. Les zones cliquables sont des elements HTML transparents positionnes par-dessus.

### 5.2 Structure

```html
<div class="action-column" style="position: relative;">
  <!-- Image de fond des cartes du theme -->
  <img 
    src="/assets/themes/{theme}/Carte_{theme}.jpg"
    style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;"
    alt=""
  />
  
  <!-- Zones cliquables transparentes -->
  <div class="action-zones" style="position: relative; z-index: 35; height: 100%;">
    <button class="action-zone" data-card="assault" 
            style="position: absolute; top: 2%; left: 5%; width: 90%; height: 14%; background: transparent; border: none;">
      <span class="sr-only">Assaut</span>
    </button>
    <!-- ... autres cartes ... -->
  </div>
</div>
```

### 5.3 Zones de cartes (coordonnees relatives a la colonne)

| Carte | top% | left% | width% | height% |
|-------|------|-------|--------|---------|
| Assaut | 2 | 5 | 90 | 14 |
| Production | 18 | 5 | 90 | 14 |
| Echange | 34 | 5 | 90 | 14 |
| Alliance | 50 | 5 | 90 | 14 |
| Paix | 66 | 5 | 90 | 14 |
| Fin de tour | 82 | 5 | 90 | 14 |

## 6. Adaptation a la resolution

### 6.1 Strategie

Le HUD est concu pour 1920x1080. Pour d'autres resolutions :
- Les coordonnees en % s'adaptent automatiquement
- L'image PNG est stretchee pour couvrir le viewport
- Le contenu injecte utilise des unites relatives (%, vw, vh)
- Les polices utilisent `clamp()` pour s'adapter

### 6.2 Breakpoints

| Resolution | Adaptation |
|------------|------------|
| >= 1920x1080 | Affichage optimal |
| 1366x768 | Reduction proportionnelle, polices plus petites |
| 1024x768 | Colonne d'action reduite, journal masquable |
| < 1024 | Non supporte (message d'avertissement) |

## 7. Implementation React recommandee

```typescript
interface ThemeHudConfig {
  themeId: string;
  hudImage: string;
  actionCardsImage: string;
  zones: HudZone[];
  cardZones: CardZone[];
}

function GameHud({ config }: { config: ThemeHudConfig }) {
  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Carte */}
      <GameMap className="absolute z-[5]" style={zoneToStyle(config.zones.find(z => z.id === 'map-area')!)} />
      
      {/* Coque HUD */}
      <img
        src={config.hudImage}
        className="absolute inset-0 w-full h-full z-[20] pointer-events-none"
        alt=""
      />
      
      {/* Contenu injecte */}
      <TopBar className="absolute z-[30]" style={zoneToStyle(config.zones.find(z => z.id === 'top-bar')!)} />
      <ActionColumn className="absolute z-[35]" style={zoneToStyle(config.zones.find(z => z.id === 'action-column')!)} />
      <TerritoryPanel className="absolute z-[30]" style={zoneToStyle(config.zones.find(z => z.id === 'territory-panel')!)} />
      <Journal className="absolute z-[30]" style={zoneToStyle(config.zones.find(z => z.id === 'journal')!)} />
      
      {/* Couches superieures */}
      <TooltipLayer className="z-[40]" />
      <OverlayLayer className="z-[50]" />
      <NotificationLayer className="z-[60]" />
      <TutorialLayer className="z-[70]" />
    </div>
  );
}

function zoneToStyle(zone: HudZone): React.CSSProperties {
  return {
    left: `${zone.x}%`,
    top: `${zone.y}%`,
    width: `${zone.width}%`,
    height: `${zone.height}%`,
  };
}
```