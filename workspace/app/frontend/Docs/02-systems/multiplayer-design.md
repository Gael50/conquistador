# Conquistador (Beta) — Design multijoueur et modes de jeu

## 1. Les 5 modes de jeu

### 1.1 Vue d'ensemble

| Mode | Joueurs | Reseau | Serveur | Description |
|------|---------|--------|---------|-------------|
| Solo + IA | 1 humain + 1-4 IA | Non | Non | Partie locale contre l'IA |
| Hotseat | 2-5 humains | Non | Non | Tour par tour sur un seul ecran |
| Heberge local | 2-5 (humains+IA) | LAN | Joueur hote | Un joueur heberge, les autres rejoignent en LAN |
| LAN / Hamachi | 2-5 (humains+IA) | LAN/VPN | Joueur hote | Comme heberge local mais via Hamachi/VPN |
| En ligne | 2-5 (humains+IA) | Internet | Serveur dedie | Serveur centralise, joueurs distants |

### 1.2 Matrice des fonctionnalites

| Fonctionnalite | Solo | Hotseat | Heberge | LAN | En ligne |
|----------------|------|---------|---------|-----|----------|
| IA | Oui | Optionnel | Optionnel | Optionnel | Optionnel |
| Sauvegarde | localStorage | localStorage | Hote | Hote | Serveur |
| Pause | Libre | Libre | Vote | Vote | Vote |
| Chat | Non | Non | Oui | Oui | Oui |
| Reconnexion | N/A | N/A | Oui | Oui | Oui |
| Spectateur | Non | Non | Non | Non | Futur |

## 2. Mode Solo + IA

### 2.1 Flux

```
Menu > Nouvelle partie > Solo
  > Choix difficulte IA (Facile/Normal/Agressif)
  > Choix nombre d'IA (1-4)
  > Choix faction joueur
  > Choix theme
  > Lancer
    > Partie en cours (tours alternes joueur/IA)
    > Sauvegarde auto a chaque fin de tour
    > Victoire/Defaite > Stats > Menu
```

### 2.2 Specificites
- L'IA joue immediatement apres le joueur (pas d'attente)
- Le joueur peut mettre en pause a tout moment
- Sauvegarde dans `localStorage`
- Chargement depuis le menu "Continuer"

## 3. Mode Hotseat

### 3.1 Flux

```
Menu > Nouvelle partie > Hotseat
  > Nombre de joueurs (2-5)
  > Nom et faction de chaque joueur
  > IA pour les places restantes (optionnel)
  > Choix theme
  > Lancer
    > Ecran de transition : "Passez l'ecran a [Joueur X]"
    > Joueur X joue son tour
    > Ecran de transition : "Passez l'ecran a [Joueur Y]"
    > ...
    > Victoire/Defaite > Stats > Menu
```

### 3.2 Ecran de transition

Entre chaque tour humain, un ecran opaque s'affiche pour :
- Masquer les informations du joueur precedent
- Indiquer le nom et la faction du joueur suivant
- Attendre un clic "PRET" avant de reveler le jeu

```typescript
interface HotseatTransition {
  nextPlayerName: string;
  nextPlayerFaction: FactionDefinition;
  onReady: () => void;
}
```

### 3.3 Specificites
- Pas de reseau, tout est local
- L'ecran de transition est OBLIGATOIRE (pas de skip)
- Les joueurs IA jouent automatiquement sans transition
- Sauvegarde dans `localStorage`

## 4. Mode Heberge local

### 4.1 Architecture

```
┌─────────────────┐
│  Joueur Hote    │
│  (Client + Srv) │──── LAN ────┐
│  Port 3001      │             │
└─────────────────┘             │
                           ┌────┴────┐
                           │ Joueur 2│
                           │ (Client)│
                           └─────────┘
                           ┌─────────┐
                           │ Joueur 3│
                           │ (Client)│
                           └─────────┘
```

### 4.2 Flux

```
HOTE :
  Menu > Nouvelle partie > Heberge
    > Nom, faction, theme, max joueurs
    > [CREER LE SALON]
    > Affiche le code du salon + IP locale
    > Attend les joueurs
    > [LANCER] quand pret

INVITES :
  Menu > Nouvelle partie > Rejoindre
    > Saisir IP:port ou code salon
    > Nom, faction
    > [REJOINDRE]
    > Attend le lancement par l'hote
```

### 4.3 Specificites
- Le joueur hote lance un serveur Express + Socket.IO sur son poste
- Les autres joueurs se connectent via l'IP locale (ex: `192.168.1.42:3001`)
- Le serveur tourne dans le meme processus que le client hote
- Si l'hote quitte, la partie est terminee (pas de migration d'hote en LAN)

## 5. Mode LAN / Hamachi

Identique au mode Heberge local, mais les joueurs utilisent un VPN (Hamachi, ZeroTier, Tailscale) pour simuler un reseau local.

### Specificites
- L'IP utilisee est celle du VPN (ex: `25.x.x.x` pour Hamachi)
- Aucune difference technique avec le mode Heberge local
- Le jeu affiche un guide rapide pour configurer Hamachi

## 6. Mode En ligne

### 6.1 Architecture

```
┌─────────────┐     Internet     ┌──────────────┐
│  Joueur 1   │◄────────────────►│              │
│  (Client)   │                  │   Serveur    │
└─────────────┘                  │   Dedie      │
                                 │   (Node.js)  │
┌─────────────┐     Internet     │              │
│  Joueur 2   │◄────────────────►│   Express    │
│  (Client)   │                  │   Socket.IO  │
└─────────────┘                  │              │
                                 └──────────────┘
```

### 6.2 Flux

```
CREATEUR :
  Menu > Nouvelle partie > En ligne
    > Nom, faction, theme, max joueurs, difficulte IA
    > [CREER LE SALON]
    > Recoit un code a 6 caracteres (ex: ABC123)
    > Partage le code aux amis
    > Attend les joueurs
    > [LANCER]

INVITES :
  Menu > Nouvelle partie > En ligne > Rejoindre
    > Saisir le code du salon
    > Nom, faction
    > [REJOINDRE]
    > Attend le lancement
```

### 6.3 Specificites
- Serveur dedie heberge sur un VPS
- Communication via WebSocket (Socket.IO)
- Modele autoritaire : le serveur valide toutes les actions
- Reconnexion automatique en cas de deconnexion
- Transfert d'hote si le createur se deconnecte
- Timer par tour (optionnel, configurable)

## 7. Architecture serveur detaillee

### 7.1 Composants serveur

```typescript
// Structure du serveur
server/
  server.ts           // Point d'entree Express + Socket.IO
  lobby.ts            // Gestion des salons
  gameHandler.ts      // Logique de jeu cote serveur
  validation.ts       // Validation des actions
  aiRunner.ts         // Execution de l'IA cote serveur
  syncManager.ts      // Synchronisation d'etat
```

### 7.2 Cycle de vie d'un salon

```
CREE
  │ Joueurs rejoignent
  v
EN ATTENTE
  │ Hote clique "Lancer"
  v
EN JEU
  │ Partie en cours
  │ (tours, actions, sync)
  v
TERMINE
  │ Victoire/defaite
  v
FERME
  │ Nettoyage memoire
  v
SUPPRIME
```

### 7.3 Gestion memoire

```typescript
// Nettoyage automatique des salons inactifs
const LOBBY_TIMEOUT = 30 * 60 * 1000;  // 30 minutes
const GAME_TIMEOUT = 2 * 60 * 60 * 1000;  // 2 heures

setInterval(() => {
  const now = Date.now();
  for (const [code, lobby] of lobbies) {
    if (lobby.status === 'waiting' && now - lobby.createdAt > LOBBY_TIMEOUT) {
      closeLobby(code);
    }
    if (lobby.status === 'in_game' && now - lobby.lastActivity > GAME_TIMEOUT) {
      closeLobby(code);
    }
  }
}, 60000);  // Verifier toutes les minutes
```

## 8. Evenements reseau complets

### 8.1 Phase Lobby

| Evenement | Direction | Payload |
|-----------|-----------|---------|
| `lobby:create` | C → S | `{ hostName, factionId, themeId, maxPlayers, difficulty }` |
| `lobby:created` | S → C | `{ code, lobby }` |
| `lobby:join` | C → S | `{ code, playerName, factionId }` |
| `lobby:joined` | S → C | `{ lobby }` |
| `lobby:leave` | C → S | `{ code }` |
| `lobby:update` | S → Salon | `{ lobby }` |
| `lobby:kick` | C → S | `{ code, playerId }` |
| `lobby:change_faction` | C → S | `{ code, factionId }` |
| `lobby:change_ready` | C → S | `{ code, ready }` |
| `lobby:start` | C → S | `{ code }` |
| `lobby:game_start` | S → Salon | `{ gameState }` |
| `lobby:error` | S → C | `{ message }` |

### 8.2 Phase Jeu

| Evenement | Direction | Payload |
|-----------|-----------|---------|
| `game:action` | C → S | `{ actionType, data, turnNumber, playerIndex }` |
| `game:action_result` | S → Salon | `{ action, result, newState }` |
| `game:action_error` | S → C | `{ reason }` |
| `game:turn_start` | S → Salon | `{ turn, playerIndex, phase }` |
| `game:phase_change` | S → Salon | `{ phase }` |
| `game:ai_action` | S → Salon | `{ aiPlayerId, action, result }` |
| `game:sync` | S → C | `{ gameState, checksum }` |
| `game:request_sync` | C → S | `{ code }` |
| `game:chat` | C → S | `{ message }` |
| `game:chat_broadcast` | S → Salon | `{ senderId, senderName, message }` |
| `game:end` | S → Salon | `{ winner, condition, stats }` |

### 8.3 Phase Systeme

| Evenement | Direction | Payload |
|-----------|-----------|---------|
| `sys:ping` | C → S | `{ timestamp }` |
| `sys:pong` | S → C | `{ timestamp, serverTime }` |
| `sys:disconnect` | Auto | — |
| `sys:reconnect` | C → S | `{ code, playerId, lastTurn }` |
| `sys:reconnected` | S → C | `{ gameState }` |
| `sys:player_disconnected` | S → Salon | `{ playerId, timeout }` |
| `sys:player_reconnected` | S → Salon | `{ playerId }` |
| `sys:host_transfer` | S → Salon | `{ newHostId }` |
| `sys:server_shutdown` | S → Tous | `{ reason, saveState }` |

## 9. Synchronisation

### 9.1 Strategie

- **Etat complet** : envoye au debut de la partie et lors des reconnexions
- **Deltas** : envoyes apres chaque action (seules les modifications)
- **Checksum** : calcule a chaque tour pour detecter les desynchronisations

### 9.2 Detection de desynchronisation

```typescript
function calculateChecksum(state: GameState): string {
  const critical = {
    turn: state.currentTurn,
    phase: state.currentPhase,
    playerResources: state.players.map(p => ({
      id: p.id,
      argent: p.resources.argent,
      soldats: p.territories.reduce((s, t) => s + t.soldats, 0),
    })),
    territoryOwners: state.territories.map(t => ({
      id: t.id,
      owner: t.ownerId,
    })),
  };
  return hashObject(critical);
}
```

### 9.3 Resolution

```
Client detecte checksum different
  → Envoie game:request_sync
    → Serveur envoie game:sync avec etat complet
      → Client remplace son etat local
        → UI re-render
```

## 10. Timer par tour (mode en ligne)

### 10.1 Configuration

```typescript
interface TurnTimerConfig {
  enabled: boolean;
  baseDuration: number;      // Secondes par tour (ex: 120)
  bonusPerTerritory: number; // Secondes bonus par territoire (ex: 5)
  maxDuration: number;       // Maximum absolu (ex: 300)
  warningAt: number;         // Alerte a X secondes restantes (ex: 30)
}
```

### 10.2 Comportement

| Evenement | Action |
|-----------|--------|
| Debut du tour | Timer demarre |
| Action jouee | Timer continue |
| Timer a 30s | Notification d'alerte |
| Timer a 0s | Fin de tour automatique |
| Joueur clique Fin de tour | Timer arrete |

## 11. Chat en jeu

### 11.1 Types de messages

| Type | Visibilite | Exemple |
|------|-----------|---------|
| Global | Tous les joueurs | "Qui veut une alliance ?" |
| Prive | 1 joueur | "Je t'attaque au prochain tour" |
| Systeme | Tous | "Joueur 3 s'est deconnecte" |

### 11.2 Moderation

- Pas de filtre de mots (jeu entre amis)
- Rate limit : 1 message par seconde
- Longueur max : 200 caracteres