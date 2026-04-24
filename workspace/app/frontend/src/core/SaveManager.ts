import { GameState } from '../models/types';
import { eventBus } from './EventBus';

interface SaveData {
  version: string;
  timestamp: number;
  gameState: GameState;
  checksum: string;
}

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
      console.log(`Partie sauvegardée: ${key}`);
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

      // Vérifier la version
      if (saveData.version !== this.VERSION) {
        console.warn('Version de sauvegarde incompatible');
        return null;
      }

      // Vérifier l'intégrité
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
