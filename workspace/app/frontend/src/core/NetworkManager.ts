import { eventBus } from './EventBus';
import { useGameStore } from '../stores/gameStore';

/**
 * NetworkManager — LAN / online multiplayer glue.
 *
 * Two modes :
 *   1. Socket.IO realtime (preferred) — loaded lazily, falls back to REST polling.
 *   2. REST polling against the Conquistador server scaffold (server.cjs).
 *
 * Philosophy : each client keeps its own deterministic game state (authoritative
 * local sim). Actions are mirrored to peers so turns stay in sync. A more
 * robust authoritative-server pass is tracked in the roadmap.
 */

type NetworkRole = 'host' | 'guest' | null;

export interface LobbyPlayer {
  id: string;
  name: string;
  factionId: string;
  isHost: boolean;
  isReady: boolean;
}

export interface LobbyState {
  code: string;
  players: LobbyPlayer[];
  state: any;
  pendingActions: Array<{ at: number; [k: string]: any }>;
}

class NetworkManagerImpl {
  private baseUrl: string;
  private code: string | null = null;
  private role: NetworkRole = null;
  private pollTimer: any = null;
  private socket: any = null;
  private connected = false;
  private lastActionAt = 0;

  constructor() {
    this.baseUrl = this.resolveBaseUrl();
  }

  private resolveBaseUrl(): string {
    if (typeof window === 'undefined') return 'http://localhost:3001';
    // File :// (Electron portable) → use localhost default (user can override via localStorage)
    const override = window.localStorage.getItem('conquistador_server_url');
    if (override) return override.replace(/\/$/, '');
    if (window.location.protocol === 'file:') return 'http://localhost:3001';
    // Web : same origin (server.cjs serves dist/ on port 3001 by default)
    return `${window.location.protocol}//${window.location.hostname}:3001`;
  }

  setServerUrl(url: string) {
    this.baseUrl = url.replace(/\/$/, '');
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('conquistador_server_url', this.baseUrl);
    }
  }

  getServerUrl() { return this.baseUrl; }

  isConnected() { return this.connected; }
  getCode() { return this.code; }
  getRole() { return this.role; }

  async health(): Promise<boolean> {
    try {
      const r = await fetch(`${this.baseUrl}/api/health`, { method: 'GET' });
      return r.ok;
    } catch { return false; }
  }

  async createLobby(hostName: string, factionId: string): Promise<LobbyState | null> {
    try {
      const r = await fetch(`${this.baseUrl}/api/lobbies`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ hostName, factionId }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      this.code = j.lobby.code;
      this.role = 'host';
      this.connected = true;
      await this.connectSocket();
      this.startPolling();
      return j.lobby;
    } catch (e) {
      console.warn('[NetworkManager] createLobby failed', e);
      return null;
    }
  }

  async joinLobby(code: string, name: string, factionId: string): Promise<LobbyState | null> {
    try {
      const r = await fetch(`${this.baseUrl}/api/lobbies/${encodeURIComponent(code)}/join`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, factionId }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      this.code = j.lobby.code;
      this.role = 'guest';
      this.connected = true;
      await this.connectSocket();
      this.startPolling();
      return j.lobby;
    } catch (e) {
      console.warn('[NetworkManager] joinLobby failed', e);
      return null;
    }
  }

  async fetchLobbyState(): Promise<LobbyState | null> {
    if (!this.code) return null;
    try {
      const r = await fetch(`${this.baseUrl}/api/lobbies/${this.code}/state`);
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  }

  async syncState(state: any) {
    if (!this.code) return;
    try {
      await fetch(`${this.baseUrl}/api/lobbies/${this.code}/sync`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ state }),
      });
      if (this.socket) this.socket.emit('state', { code: this.code, state });
    } catch (e) { /* ignore */ }
  }

  async sendAction(action: any) {
    if (!this.code) return;
    try {
      await fetch(`${this.baseUrl}/api/lobbies/${this.code}/sync`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: { ...action, at: Date.now() } }),
      });
      if (this.socket) this.socket.emit('action', { code: this.code, action });
    } catch (e) { /* ignore */ }
  }

  private async connectSocket() {
    // Socket.IO client is optional. If unavailable, REST polling still works.
    try {
      // @ts-ignore — dynamic import; package may or may not be installed
      const mod = await import('socket.io-client').catch(() => null);
      if (!mod || !mod.io) return;
      this.socket = mod.io(this.baseUrl, { transports: ['websocket'] });
      this.socket.on('connect', () => {
        this.socket.emit('join', { code: this.code, name: this.role });
      });
      this.socket.on('peer:action', (action: any) => {
        eventBus.emit('net:peer_action', action);
        // Replay action on local bus so it effects local sim
        if (action?.event) {
          eventBus.emit(action.event, action.payload);
        }
      });
      this.socket.on('peer:state', (state: any) => {
        eventBus.emit('net:peer_state', state);
      });
      this.socket.on('peer:joined', (info: any) => {
        eventBus.emit('net:peer_joined', info);
      });
    } catch (e) {
      console.info('[NetworkManager] socket.io-client unavailable, falling back to polling.');
    }
  }

  private startPolling() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = setInterval(async () => {
      if (!this.code) return;
      const s = await this.fetchLobbyState();
      if (!s) return;
      eventBus.emit('net:lobby_update', s);

      // Consume new actions since last tick (REST bulletin board pattern)
      for (const a of s.pendingActions) {
        if (a.at > this.lastActionAt && a.event) {
          eventBus.emit(a.event, a.payload);
        }
      }
      if (s.pendingActions.length) {
        this.lastActionAt = Math.max(...s.pendingActions.map(a => a.at || 0));
      }
    }, 1500);
  }

  disconnect() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = null;
    if (this.socket) {
      try { this.socket.disconnect(); } catch { /* ignore */ }
      this.socket = null;
    }
    this.connected = false;
    this.code = null;
    this.role = null;
  }
}

export const NetworkManager = new NetworkManagerImpl();

// Auto-mirror local actions to the network when connected. Opt-in events only.
const MIRRORED = new Set([
  'action:assault', 'action:build', 'action:recruit',
  'action:alliance', 'action:peace', 'action:exchange',
  'action:break_treaty', 'action:disrupt_treaty',
  'action:intel:espionage', 'action:intel:recon',
  'action:intel:sabotage', 'action:intel:counter',
  'action:intel:infiltration',
  'action:end_turn',
]);

export function wireNetworkMirror() {
  for (const evt of MIRRORED) {
    eventBus.on(evt, (payload: any) => {
      if (!NetworkManager.isConnected()) return;
      NetworkManager.sendAction({ event: evt, payload });
    });
  }
  // Periodically sync authoritative gameState snapshot (hosts only)
  setInterval(() => {
    if (!NetworkManager.isConnected()) return;
    if (NetworkManager.getRole() !== 'host') return;
    const { gameState } = useGameStore.getState();
    if (!gameState) return;
    NetworkManager.syncState(gameState);
  }, 5000);
}
