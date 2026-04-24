# Conquistador (Beta) — Event Bus et gestion d'etat

## 1. Event Bus

### 1.1 Principe

Le systeme d'evenements est le mecanisme central de communication entre les couches. Il decouple l'UI de la logique metier et permet l'extensibilite.

### 1.2 Implementation

```typescript
type EventCallback = (...args: unknown[]) => void;

class EventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: EventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event: string, ...args: unknown[]): void {
    this.listeners.get(event)?.forEach(cb => {
      try {
        cb(...args);
      } catch (error) {
        console.error(`Erreur dans le handler de ${event}:`, error);
      }
    });
  }

  once(event: string, callback: EventCallback): void {
    const wrapper = (...args: unknown[]) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  clear(): void {
    this.listeners.clear();
  }
}

// Singleton global
export const eventBus = new EventBus();
```

### 1.3 Catalogue des evenements

#### Evenements de tour

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `turn:start` | `{ turn, playerIndex }` | TurnManager | UI, Systems |
| `turn:phase_change` | `{ phase }` | TurnManager | UI, Systems |
| `turn:end` | `{ turn, playerIndex }` | TurnManager | UI, Network |
| `turn:all_complete` | `{ turn }` | TurnManager | VictorySystem |

#### Evenements d'action

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `action:build` | `{ buildingId, territoryId }` | UI | BuildingSystem |
| `action:recruit` | `{ territoryId, count }` | UI | RecruitmentSystem |
| `action:assign_farmers` | `{ territoryId, count }` | UI | RecruitmentSystem |
| `action:move` | `{ from, to, count }` | UI | MovementSystem |
| `action:assault` | `{ source, target }` | UI | CombatSystem |
| `action:production_bonus` | `{ territoryId }` | UI | ActionCardSystem |
| `action:exchange` | `{ targetId, offer, demand }` | UI | DiplomacySystem |
| `action:alliance` | `{ targetId }` | UI | DiplomacySystem |
| `action:peace` | `{ targetId }` | UI | DiplomacySystem |
| `action:end_turn` | `{}` | UI | TurnManager |
| `action:faction_power` | `{ targetId? }` | UI | FactionPowerSystem |
| `action:surrender` | `{}` | UI | VictorySystem |

#### Evenements de resultat

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `result:build_complete` | `{ building, territory }` | BuildingSystem | UI, Journal |
| `result:recruit_complete` | `{ territory, count }` | RecruitmentSystem | UI, Journal |
| `result:combat` | `CombatResult` | CombatSystem | UI, Journal |
| `result:production` | `{ changes }` | EconomySystem | UI, Journal |
| `result:consumption` | `{ changes }` | EconomySystem | UI, Journal |
| `result:shortage` | `{ type, losses }` | EconomySystem | UI, Journal |
| `result:diplomacy` | `{ type, accepted }` | DiplomacySystem | UI, Journal |
| `result:treaty_expired` | `{ relation }` | DiplomacySystem | UI, Journal |
| `result:faction_power` | `{ factionId, effect }` | FactionPowerSystem | UI, Journal |

#### Evenements d'etat

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `state:updated` | `GameState` | Core | UI (re-render) |
| `state:territory_changed` | `{ territoryId }` | Core | UI (carte) |
| `state:player_eliminated` | `{ playerId, reason }` | VictorySystem | UI, Journal |
| `state:game_over` | `{ winner, condition }` | VictorySystem | UI |

#### Evenements UI

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `ui:territory_selected` | `{ territoryId }` | GameMap | TerritoryPanel |
| `ui:territory_deselected` | `{}` | GameMap | TerritoryPanel |
| `ui:card_clicked` | `{ cardId }` | ActionColumn | ActionFlows |
| `ui:notification` | `{ type, message }` | Systems | NotificationStack |
| `ui:journal_entry` | `LogEntry` | Systems | WarJournal |

#### Evenements reseau

| Evenement | Payload | Emetteur | Consommateurs |
|-----------|---------|----------|---------------|
| `network:connected` | `{}` | SocketClient | UI |
| `network:disconnected` | `{}` | SocketClient | UI |
| `network:action_received` | `GameActionPayload` | MessageHandler | Systems |
| `network:sync_received` | `GameSyncPayload` | MessageHandler | Core |

## 2. Gestion d'etat avec Zustand

### 2.1 Store principal

```typescript
import { create } from 'zustand';

interface GameStore {
  // Etat
  gameState: GameState | null;
  selectedTerritoryId: string | null;
  mapMode: MapMode;
  notifications: Notification[];
  isLoading: boolean;

  // Actions
  setGameState: (state: GameState) => void;
  updateGameState: (updater: (state: GameState) => GameState) => void;
  selectTerritory: (id: string | null) => void;
  setMapMode: (mode: MapMode) => void;
  addNotification: (notif: Notification) => void;
  removeNotification: (id: string) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: null,
  selectedTerritoryId: null,
  mapMode: MapMode.NORMAL,
  notifications: [],
  isLoading: false,

  setGameState: (gameState) => set({ gameState }),

  updateGameState: (updater) =>
    set((store) => ({
      gameState: store.gameState ? updater(store.gameState) : null,
    })),

  selectTerritory: (id) => set({ selectedTerritoryId: id }),

  setMapMode: (mode) => set({ mapMode: mode }),

  addNotification: (notif) =>
    set((store) => ({
      notifications: [...store.notifications.slice(-2), notif],
    })),

  removeNotification: (id) =>
    set((store) => ({
      notifications: store.notifications.filter((n) => n.id !== id),
    })),
}));
```

### 2.2 Selectors

```typescript
// Selectors pour eviter les re-renders inutiles
export const useCurrentPlayer = () =>
  useGameStore((s) => {
    if (!s.gameState) return null;
    return s.gameState.players[s.gameState.currentPlayerIndex];
  });

export const usePlayerResources = () =>
  useGameStore((s) => {
    if (!s.gameState) return null;
    return s.gameState.players[s.gameState.currentPlayerIndex]?.resources;
  });

export const useSelectedTerritory = () =>
  useGameStore((s) => {
    if (!s.gameState || !s.selectedTerritoryId) return null;
    return s.gameState.territories.find((t) => t.id === s.selectedTerritoryId);
  });

export const usePlayerTerritories = (playerId: string) =>
  useGameStore((s) => {
    if (!s.gameState) return [];
    return s.gameState.territories.filter((t) => t.ownerId === playerId);
  });

export const useJournalEntries = () =>
  useGameStore((s) => s.gameState?.journal ?? []);

export const useDiplomacy = () =>
  useGameStore((s) => s.gameState?.diplomacy ?? []);
```

## 3. Flux complet d'une action

### Exemple : Construction d'une ferme

```
1. UI: Joueur clique "Construire" puis "Ferme" sur territoire T05
   |
2. UI: dispatch action
   |  eventBus.emit('action:build', { buildingId: 'ferme', territoryId: 't05' })
   |
3. BuildingSystem: recoit l'evenement
   |  - Valide les preconditions
   |  - Deduit le cout (50 argent)
   |  - Ajoute le batiment au territoire
   |  - Met a jour le GameState
   |
4. Core: GameState mis a jour
   |  eventBus.emit('state:updated', newGameState)
   |  eventBus.emit('result:build_complete', { building: 'ferme', territory: 't05' })
   |
5. UI: Zustand store mis a jour, React re-render
   |  - Compteur argent mis a jour
   |  - Panneau territoire mis a jour
   |  - Carte mise a jour (icone ferme)
   |
6. Journal: Nouvelle entree
   |  "Construction d'une Ferme sur Citadelle des Ombres"
   |
7. Notification: Toast
   |  "Ferme construite ! (-50 argent)"
   |
8. Network (si reseau):
   |  socket.emit('game:action', { actionType: 'build', data: { buildingId: 'ferme', territoryId: 't05' } })
```

## 4. Sauvegarde et chargement

### 4.1 Format de sauvegarde

```typescript
interface SaveData {
  version: string;
  timestamp: number;
  gameState: GameState;
  checksum: string;
}
```

### 4.2 Stockage

- **Local** : `localStorage` pour les parties solo et hotseat
- **Cle** : `conquistador_save_{gameId}`
- **Auto-save** : a chaque fin de tour

### 4.3 Implementation

```typescript
class SaveManager {
  private readonly SAVE_KEY_PREFIX = 'conquistador_save_';
  private readonly VERSION = '1.0.0';

  save(gameState: GameState): void {
    const saveData: SaveData = {
      version: this.VERSION,
      timestamp: Date.now(),
      gameState: structuredClone(gameState),
      checksum: this.calculateChecksum(gameState),
    };

    try {
      const key = this.SAVE_KEY_PREFIX + gameState.id;
      localStorage.setItem(key, JSON.stringify(saveData));
      console.log(`Partie sauvegardee: ${key}`);
    } catch (error) {
      console.error('Erreur de sauvegarde:', error);
      eventBus.emit('ui:notification', {
        type: 'warning',
        message: 'Erreur lors de la sauvegarde',
      });
    }
  }

  load(gameId: string): GameState | null {
    try {
      const key = this.SAVE_KEY_PREFIX + gameId;
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const saveData: SaveData = JSON.parse(raw);

      // Verifier la version
      if (saveData.version !== this.VERSION) {
        console.warn('Version de sauvegarde incompatible');
        return null;
      }

      // Verifier l'integrite
      const checksum = this.calculateChecksum(saveData.gameState);
      if (checksum !== saveData.checksum) {
        console.warn('Checksum de sauvegarde invalide');
        return null;
      }

      return saveData.gameState;
    } catch (error) {
      console.error('Erreur de chargement:', error);
      return null;
    }
  }

  getLatestSave(): SaveData | null {
    const saves: SaveData[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.SAVE_KEY_PREFIX)) {
        try {
          const data = JSON.parse(localStorage.getItem(key)!);
          saves.push(data);
        } catch {
          // Ignorer les sauvegardes corrompues
        }
      }
    }
    if (saves.length === 0) return null;
    return saves.sort((a, b) => b.timestamp - a.timestamp)[0];
  }

  deleteSave(gameId: string): void {
    localStorage.removeItem(this.SAVE_KEY_PREFIX + gameId);
  }

  private calculateChecksum(gameState: GameState): string {
    const str = JSON.stringify({
      turn: gameState.currentTurn,
      players: gameState.players.length,
      territories: gameState.territories.length,
      status: gameState.status,
    });
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return hash.toString(36);
  }
}

export const saveManager = new SaveManager();
```

## 5. Hooks React personnalises

### 5.1 useGameAction

```typescript
function useGameAction() {
  const updateGameState = useGameStore((s) => s.updateGameState);

  const build = (buildingId: string, territoryId: string) => {
    eventBus.emit('action:build', { buildingId, territoryId });
  };

  const recruit = (territoryId: string, count: number) => {
    eventBus.emit('action:recruit', { territoryId, count });
  };

  const assault = (source: string, target: string) => {
    eventBus.emit('action:assault', { source, target });
  };

  const endTurn = () => {
    eventBus.emit('action:end_turn', {});
  };

  const activatePower = (targetId?: string) => {
    eventBus.emit('action:faction_power', { targetId });
  };

  return { build, recruit, assault, endTurn, activatePower };
}
```

### 5.2 useEventBus

```typescript
function useEventBus(event: string, callback: EventCallback) {
  useEffect(() => {
    eventBus.on(event, callback);
    return () => {
      eventBus.off(event, callback);
    };
  }, [event, callback]);
}
```

### 5.3 useAutoSave

```typescript
function useAutoSave() {
  const gameState = useGameStore((s) => s.gameState);

  useEventBus('turn:end', () => {
    if (gameState && gameState.config.mode !== 'online') {
      saveManager.save(gameState);
    }
  });
}
```

## 6. Diagramme de flux global

```
                    ┌─────────┐
                    │  USER   │
                    └────┬────┘
                         │ clic / touche
                         v
                    ┌─────────┐
                    │   UI    │
                    │ (React) │
                    └────┬────┘
                         │ eventBus.emit('action:*')
                         v
                    ┌─────────┐
                    │ EventBus│
                    └────┬────┘
                    ┌────┴────┐
                    v         v
              ┌──────────┐ ┌──────────┐
              │ Systems  │ │ Network  │
              │ (logique)│ │(Socket.IO│
              └────┬─────┘ └────┬─────┘
                   │            │
                   v            v
              ┌──────────┐ ┌──────────┐
              │  Core    │ │ Serveur  │
              │(GameState│ │ distant  │
              └────┬─────┘ └──────────┘
                   │
                   │ eventBus.emit('state:updated')
                   v
              ┌──────────┐
              │ Zustand  │
              │  Store   │
              └────┬─────┘
                   │ React re-render
                   v
              ┌──────────┐
              │   UI     │
              │ (updated)│
              └──────────┘
```