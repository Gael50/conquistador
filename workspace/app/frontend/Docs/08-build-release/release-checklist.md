# Conquistador (Beta) — Checklist de release

## Pre-release

### Code
- [ ] Toutes les branches mergees dans `main`
- [ ] `pnpm run lint` : 0 erreur, 0 warning
- [ ] `pnpm run check` (tsc --noEmit) : 0 erreur
- [ ] `pnpm run build` : succes, taille bundle < 500KB gzip
- [ ] `pnpm run test` : tous les tests passent
- [ ] Pas de `console.log` en production (sauf erreurs)
- [ ] Pas de TODO ou FIXME critiques restants
- [ ] Pas de dependances avec vulnerabilites connues (`pnpm audit`)

### Fonctionnalites
- [ ] Mode Solo + IA : partie complete jouable (Facile, Normal, Agressif)
- [ ] Mode Hotseat : 2-5 joueurs, transitions fonctionnelles
- [ ] Mode Reseau : creation salon, rejoindre, partie complete
- [ ] Tutoriel : 14 etapes completables, skip, replay
- [ ] Sauvegarde/chargement : fonctionnel en solo et hotseat
- [ ] 5 factions : pouvoirs fonctionnels et equilibres
- [ ] 20 territoires : carte interactive, adjacences correctes
- [ ] 6 batiments : constructibles, effets appliques
- [ ] 6 cartes d'action : toutes jouables
- [ ] 3 conditions de victoire : domination, elimination, capitulation
- [ ] 3 conditions de defaite : militaire, territoriale, capitulation
- [ ] Journal de guerre : evenements enregistres
- [ ] Notifications : production, pertes, erreurs

### Themes
- [ ] Medieval : HUD, tokens, rendu correct
- [ ] Futuristic : HUD, tokens, effets neon
- [ ] Apocalyptic : HUD, tokens, effets rouille
- [ ] Space : HUD, tokens, effets cockpit
- [ ] Changement de theme en cours de partie : fonctionnel

### Performance
- [ ] FPS >= 60 sur Chrome desktop
- [ ] Temps de chargement initial < 3s
- [ ] Pas de fuite memoire apres 50 tours
- [ ] Tour IA < 50ms (hors delai simule)

### Accessibilite
- [ ] Contraste WCAG AA sur tous les textes
- [ ] Navigation clavier fonctionnelle (raccourcis documentes)
- [ ] Taille de police ajustable
- [ ] Mode daltonisme (optionnel pour beta)

### Compatibilite
- [ ] Chrome 120+ : fonctionnel
- [ ] Firefox 120+ : fonctionnel
- [ ] Edge 120+ : fonctionnel
- [ ] Safari 17+ : fonctionnel (basique)
- [ ] Resolution 1920x1080 : optimal
- [ ] Resolution 1366x768 : jouable

---

## Deploiement

### Frontend
- [ ] Build de production genere (`pnpm run build`)
- [ ] Assets de themes inclus dans `dist/`
- [ ] Variables d'environnement configurees
- [ ] Deploiement sur Vercel/Netlify
- [ ] URL de production fonctionnelle
- [ ] HTTPS actif
- [ ] Compression gzip/brotli active

### Serveur (mode reseau)
- [ ] Serveur Node.js deploye (Railway/Render)
- [ ] Socket.IO fonctionnel en production
- [ ] CORS configure pour le domaine frontend
- [ ] Port 3001 accessible
- [ ] Logs serveur actifs
- [ ] Monitoring basique (uptime)

### DNS et domaine
- [ ] Domaine configure (si applicable)
- [ ] Certificat SSL valide
- [ ] Redirection HTTP → HTTPS

---

## Post-deploiement

### Verification
- [ ] Page d'accueil accessible
- [ ] Lancer une partie solo : fonctionnel
- [ ] Lancer une partie reseau : fonctionnel
- [ ] Changer de theme : fonctionnel
- [ ] Tutoriel : fonctionnel
- [ ] Pas d'erreurs dans la console navigateur

### Communication
- [ ] Release notes redigees (changelog)
- [ ] Version taguee dans Git (`v1.0.0-beta`)
- [ ] Annonce aux testeurs beta
- [ ] Lien de feedback/bug report fourni

### Monitoring
- [ ] Erreurs JavaScript trackees (Sentry optionnel)
- [ ] Metriques serveur (connexions, salons actifs)
- [ ] Alertes configurees (serveur down)

---

## Rollback

En cas de probleme critique apres deploiement :

1. **Frontend** : Reverter vers le deploiement precedent sur Vercel/Netlify
2. **Serveur** : Reverter vers la version precedente sur Railway/Render
3. **Communication** : Informer les testeurs du rollback
4. **Investigation** : Identifier la cause, corriger, re-deployer

---

## Template de release notes

```markdown
# Conquistador v1.0.0-beta — Release Notes

## Date : [DATE]

## Nouveautes
- Mode Solo avec IA (3 niveaux de difficulte)
- Mode Hotseat (2-5 joueurs)
- Mode Reseau (LAN et en ligne)
- 5 factions asymetriques avec pouvoirs uniques
- 20 territoires avec 6 types de terrain
- 6 batiments constructibles
- 6 cartes d'action
- 4 themes visuels (Medieval, Futuristic, Apocalyptic, Space)
- Tutoriel interactif (14 etapes)
- Sauvegarde automatique
- Journal de guerre

## Bugs connus
- [Liste des bugs mineurs connus]

## Configuration requise
- Navigateur : Chrome 120+, Firefox 120+, Edge 120+
- Resolution : 1366x768 minimum, 1920x1080 recommande
- Connexion internet (mode reseau uniquement)

## Feedback
Signalez les bugs et suggestions a : [LIEN]
```