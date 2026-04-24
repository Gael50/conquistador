import { create } from 'zustand';
import { GameState, TaxLevel } from '../models/types';
import { MapMode } from '../models/enums';
import { cancelScheduledPhase } from '../core/TurnManager';

export interface GameStore {
  // État
  gameState: GameState | null;
  selectedTerritoryId: string | null;
  mapMode: MapMode;
  notifications: NotificationItem[];
  isLoading: boolean;
  activeModal: string | null;
  // tslint:disable-next-line:no-any
  modalPayload: any | null;

  // Actions
  setGameState: (state: Partial<GameState>) => void;
  updateGameState: (updater: (state: GameState) => GameState) => void;
  clearGameState: () => void;
  selectTerritory: (id: string | null) => void;
  setMapMode: (mode: MapMode) => void;
  addNotification: (notif: NotificationItem) => void;
  removeNotification: (id: string) => void;
  // tslint:disable-next-line:no-any
  openModal: (modalId: string, payload?: any) => void;
  closeModal: () => void;
  setPlayerTaxLevel: (playerId: string, level: TaxLevel) => void;
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: null,
  selectedTerritoryId: null,
  mapMode: MapMode.NORMAL,
  notifications: [],
  isLoading: false,
  activeModal: null,
  modalPayload: null,

  setGameState: (newState) =>
    set((store) => ({
      gameState: store.gameState ? { ...store.gameState, ...newState } : (newState as GameState),
    })),

  updateGameState: (updater) =>
    set((store) => ({
      gameState: store.gameState ? updater(store.gameState) : null,
    })),

  clearGameState: () => {
    // Kill any in-flight phase auto-advance so the next game does not inherit
    // a pending transition from the previous match (source of "phantom turn"
    // bugs after quitting to Home mid-round).
    try { cancelScheduledPhase(); } catch { /* ignore */ }
    set({
      gameState: null,
      selectedTerritoryId: null,
      activeModal: null,
      modalPayload: null,
      notifications: [],
    });
  },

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

  openModal: (modalId, payload) => set({ activeModal: modalId, modalPayload: payload }),

  closeModal: () => set({ activeModal: null, modalPayload: null }),

  setPlayerTaxLevel: (playerId, level) =>
    set((store) => {
      if (!store.gameState) return store;
      const players = store.gameState.players.map((p) =>
        p.id === playerId ? { ...p, taxLevel: level } : p
      );
      return { gameState: { ...store.gameState, players } };
    }),
}));

// Selectors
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
