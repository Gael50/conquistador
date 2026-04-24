# Conquistador (Beta) — Architecture reseau

## 1. Stack technique

| Composant | Technologie | Role |
|-----------|-------------|------|
| Serveur | Node.js + Express | Serveur HTTP et WebSocket |
| WebSocket | Socket.IO | Communication temps reel bidirectionnelle |
| Client | Socket.IO Client | Connexion depuis le navigateur |

## 2. Architecture

```
┌─────────────┐     Socket.IO     ┌─────────────┐
│  Client A   │◄──────────────────│             │
│  (Navigateur)│                   │   Serveur   │
└─────────────┘                   │   Node.js   │
                                  │   Express   │
┌─────────────┐     Socket.IO     │   +         │
│  Client B   │◄──────────────────│   Socket.IO │
│  (Navigateur)│                   │             │
└─────────────┘                   │  Salons :   │
                                  │  - ABC123   │
┌─────────────┐     Socket.IO     │  - XYZ789   │
│  Client C   │◄──────────────────│             │
│  (Navigateur)│                   └─────────────┘
└─────────────┘
```

## 3. Gestion des salons

### 3.1 Creation d'un salon

```typescript
// Client → Serveur
socket.emit('lobby:create', {
  hostName: 'Joueur1',
  factionId: 'lames_acier',
  themeId: 'medieval',
  maxPlayers: 4,
  difficulty: 'normal'
});

// Serveur → Client (reponse)
socket.on('lobby:created', {
  code: 'ABC123',
  lobby: LobbyState
});
```

### 3.2 Rejoindre un salon

```typescript
// Client → Serveur
socket.emit('lobby:join', {
  code: 'ABC123',
  playerName: 'Joueur2',
  factionId: 'guilde_doree'
});

// Serveur → Tous les clients du salon
io.to('ABC123').emit('lobby:update', {
  lobby: LobbyState
});
```

### 3.3 Generation du code de salon

```typescript
function generateLobbyCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
```

## 4. Evenements Socket.IO

### 4.1 Evenements de lobby

| Evenement | Direction | Payload | Description |
|-----------|-----------|---------|-------------|
| `lobby:create` | Client → Serveur | LobbyCreatePayload | Creer un salon |
| `lobby:created` | Serveur → Client | { code, lobby } | Salon cree |
| `lobby:join` | Client → Serveur | LobbyJoinPayload | Rejoindre un salon |
| `lobby:leave` | Client → Serveur | { code } | Quitter un salon |
| `lobby:update` | Serveur → Salon | { lobby } | Mise a jour du lobby |
| `lobby:start` | Client → Serveur | { code } | Lancer la partie (hote) |
| `lobby:game_start` | Serveur → Salon | { gameState } | Partie lancee |
| `lobby:error` | Serveur → Client | { message } | Erreur |

### 4.2 Evenements de jeu

| Evenement | Direction | Payload | Description |
|-----------|-----------|---------|-------------|
| `game:action` | Client → Serveur | GameActionPayload | Action du joueur |
| `game:action_result` | Serveur → Salon | { action, result } | Resultat de l'action |
| `game:sync` | Serveur → Salon | GameSyncPayload | Synchronisation complete |
| `game:turn_start` | Serveur → Salon | { turn, playerIndex } | Debut de tour |
| `game:phase_change` | Serveur → Salon | { phase } | Changement de phase |
| `game:end` | Serveur → Salon | { winner, condition } | Fin de partie |

### 4.3 Evenements systeme

| Evenement | Direction | Payload | Description |
|-----------|-----------|---------|-------------|
| `connect` | Automatique | — | Connexion etablie |
| `disconnect` | Automatique | — | Deconnexion |
| `game:reconnect` | Client → Serveur | { code, playerId } | Reconnexion |
| `game:player_disconnected` | Serveur → Salon | { playerId } | Joueur deconnecte |
| `game:player_reconnected` | Serveur → Salon | { playerId } | Joueur reconnecte |
| `game:host_transfer` | Serveur → Salon | { newHostId } | Transfert d'hote |

## 5. Synchronisation

### 5.1 Modele autoritaire

Le serveur est l'autorite sur l'etat du jeu. Les clients envoient des actions, le serveur les valide et diffuse le resultat.

```
Client A envoie action "build ferme sur T05"
  → Serveur valide :
    - C'est bien le tour de A ?
    - A controle T05 ?
    - A a assez d'argent ?
    - Pas de ferme deja presente ?
    - Construction restante ce tour ?
  → Si valide : appliquer, diffuser le nouvel etat
  → Si invalide : renvoyer erreur au client A
```

### 5.2 Validation cote serveur

```typescript
function validateAction(gameState: GameState, action: GameActionPayload): ValidationResult {
  // Verifier que c'est le bon joueur
  if (action.playerIndex !== gameState.currentPlayerIndex) {
    return { valid: false, reason: 'Ce n est pas votre tour' };
  }

  // Verifier que c'est la bonne phase
  if (gameState.currentPhase !== TurnPhase.ACTION) {
    return { valid: false, reason: 'Pas en phase d action' };
  }

  // Verifier le numero de tour
  if (action.turnNumber !== gameState.currentTurn) {
    return { valid: false, reason: 'Desynchronisation de tour' };
  }

  // Validation specifique a l'action
  switch (action.actionType) {
    case 'build':
      return validateBuild(gameState, action.data);
    case 'recruit':
      return validateRecruit(gameState, action.data);
    case 'assault':
      return validateAssault(gameState, action.data);
    // ...
  }
}
```

### 5.3 Resynchronisation

Si un client detecte une incoherence (checksum different), il demande une synchronisation complete :

```typescript
// Client detecte une incoherence
socket.emit('game:request_sync', { code: lobbyCode });

// Serveur envoie l'etat complet
socket.emit('game:sync', {
  gameState: fullGameState,
  checksum: calculateChecksum(fullGameState)
});
```

## 6. Gestion des deconnexions

### 6.1 Detection

Socket.IO detecte automatiquement les deconnexions via heartbeat.

### 6.2 Comportement

```
Joueur deconnecte
  → Serveur notifie les autres joueurs
  → Timer de reconnexion : 60 secondes
  → Si le joueur est actif : pause du tour
  → Si le joueur n'est pas actif : la partie continue

Apres 60 secondes sans reconnexion :
  → Le joueur est remplace par une IA
  → Ou la partie est mise en pause (selon config)
```

### 6.3 Reconnexion

```typescript
// Client se reconnecte
socket.emit('game:reconnect', {
  code: 'ABC123',
  playerId: 'player_uuid'
});

// Serveur verifie et renvoie l'etat
socket.emit('game:sync', { gameState });
socket.emit('game:reconnected', { success: true });
```

## 7. Transfert d'hote

Si l'hote se deconnecte :

```typescript
function transferHost(lobby: LobbyState): void {
  const connectedPlayers = lobby.players.filter(p => p.isConnected && !p.isHost);
  if (connectedPlayers.length > 0) {
    const newHost = connectedPlayers[0];
    newHost.isHost = true;
    io.to(lobby.code).emit('game:host_transfer', { newHostId: newHost.id });
  } else {
    // Aucun joueur connecte, fermer le salon
    closeLobby(lobby.code);
  }
}
```

## 8. Structure du serveur

```typescript
// server.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

// Stockage en memoire des salons
const lobbies = new Map<string, LobbyState>();
const games = new Map<string, GameState>();

io.on('connection', (socket) => {
  console.log('Client connecte:', socket.id);

  socket.on('lobby:create', (data: LobbyCreatePayload) => {
    const code = generateLobbyCode();
    const lobby = createLobby(code, socket.id, data);
    lobbies.set(code, lobby);
    socket.join(code);
    socket.emit('lobby:created', { code, lobby });
  });

  socket.on('lobby:join', (data: LobbyJoinPayload) => {
    const lobby = lobbies.get(data.code);
    if (!lobby) {
      socket.emit('lobby:error', { message: 'Salon introuvable' });
      return;
    }
    if (lobby.players.length >= lobby.maxPlayers) {
      socket.emit('lobby:error', { message: 'Salon plein' });
      return;
    }
    addPlayerToLobby(lobby, socket.id, data);
    socket.join(data.code);
    io.to(data.code).emit('lobby:update', { lobby });
  });

  socket.on('game:action', (data: GameActionPayload) => {
    // Trouver le salon du joueur
    const code = findPlayerLobby(socket.id);
    if (!code) return;

    const gameState = games.get(code);
    if (!gameState) return;

    const validation = validateAction(gameState, data);
    if (!validation.valid) {
      socket.emit('game:action_error', { reason: validation.reason });
      return;
    }

    // Appliquer l'action
    const result = applyAction(gameState, data);
    io.to(code).emit('game:action_result', { action: data, result });
  });

  socket.on('disconnect', () => {
    handleDisconnect(socket.id);
  });
});

httpServer.listen(3001, () => {
  console.log('Serveur Conquistador sur le port 3001');
});
```

## 9. Securite minimale

| Mesure | Implementation |
|--------|---------------|
| Validation des actions | Toute action est validee cote serveur |
| Rate limiting | Maximum 10 actions par seconde par client |
| Code de salon | 6 caracteres alphanumeriques, non devinable |
| Pas de donnees sensibles | L'etat complet est partage (pas de fog of war) |
| Timeout | Deconnexion apres 5 minutes d'inactivite |