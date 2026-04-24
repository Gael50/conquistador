# Spec d'icône — Conquistador.exe

L'icône desktop n'est pas incluse dans ce dépôt. Ce fichier décrit
précisément ce qui est attendu et comment l'intégrer une fois générée.

## Chemins d'intégration attendus

Placer les fichiers suivants dans `workspace/app/frontend/electron/resources/` :

```
electron/resources/
├── icon.ico            # Windows icon (multi-size : 16/32/48/64/128/256)
├── icon.png            # 1024x1024 PNG (source)
├── icon-256.png        # 256x256
├── icon-128.png        # 128x128
├── icon-64.png         # 64x64
└── icon-32.png         # 32x32
```

Puis ajouter dans `electron-builder.json` :

```json
"win": {
  "icon": "electron/resources/icon.ico",
  ...
}
```

## Direction artistique

- **Style** : emblème / blason / insigne. Pas d'illustration pleine page.
- **Sujet central** : un des suivants, bien lisible en 32×32
  - Lettre **C** gravée fusionnée avec une couronne ou une rose des vents
  - Blason rond ou bouclier noble
  - Couronne de guerre
  - Compas stratégique
- **Palette** : or ancien, bronze chaud, noir brun, rouge profond en accent discret.
- **Finition** : métal gravé, éclairage dramatique net, contraste fort.
- **Ambiance** : dark militaire, état-major, carte de guerre premium.

## À éviter strictement

- Couleurs néon ou violet futuriste.
- Style cartoon ou mobile game générique.
- Texte / slogan dans l'icône.
- Personnage humain.
- Détails fins qui disparaissent en 32×32.
- Surcharge d'effets.

## Prompt de génération recommandé

```
Premium Windows application icon for "Conquistador", a turn-based strategy
game. Emblem style, dark military / high-command aesthetic. A gilded letter
C engraved inside a crown or compass rose, rendered in aged gold and bronze
on a dark brown / obsidian background. Strong silhouette, heavy contrast,
readable at 32×32 and 256×256. No text, no characters, no futuristic neon.
Flat square composition, clean edges, premium crest appearance.
```

## Outils suggérés

- Midjourney / SDXL pour le PNG source (1024×1024).
- GIMP + plugin .ico pour la conversion multi-taille.
- Alternativement : https://icoconvert.com (en ligne).

## Validation

Une fois l'icône en place :

1. Ajouter `"icon": "electron/resources/icon.ico"` sous la clef `win` de
   `electron-builder.json`.
2. Rebuild : `build-electron-portable.bat`.
3. Vérifier que `dist_electron/Conquistador-*.exe` affiche la nouvelle
   icône dans l'explorateur Windows et la barre des tâches.

## Limite connue

Cette passe **ne génère pas** l'icône (pas d'outil de génération d'image
côté agent). Le script `build-electron-portable.bat` utilise l'icône par
défaut d'Electron tant que ces fichiers ne sont pas fournis. Le log
electron-builder affiche :

```
default Electron icon is used  reason=application icon is not set
```

C'est attendu et n'empêche pas l'exécution du `.exe` portable.
