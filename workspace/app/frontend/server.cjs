/**
 * Conquistador multiplayer server scaffold.
 *
 * Minimal Express + (optional) Socket.IO bootstrap. It serves the static
 * production build from `dist/` and exposes a couple of JSON endpoints
 * for lobby management. Socket.IO is loaded lazily so the server starts
 * even if the dependency is not installed yet — in that case realtime
 * features gracefully degrade to HTTP polling endpoints.
 *
 * This file is intentionally additive : `npm run dev`, `npm run build`,
 * `npm run preview` and the web target remain untouched.
 *
 * Status :
 *   ✓ Static file serving from ./dist
 *   ✓ /api/health                      — liveness check
 *   ✓ /api/lobbies                     — list current lobbies
 *   ✓ /api/lobbies   (POST)            — create a lobby
 *   ✓ /api/lobbies/:code/join (POST)   — join a lobby
 *   ✓ /api/lobbies/:code/state (GET)   — poll lobby state
 *   ⚠ /api/lobbies/:code/sync (POST)   — placeholder broadcast channel
 *   ⚠ Socket.IO realtime sync          — loaded if the module is available
 *
 * Known limits :
 *   - No persistent storage (in-memory only, lost on restart)
 *   - No authentication; intended for LAN / Hamachi / trusted network use
 *   - Authoritative game state is still computed client-side. Network sync
 *     is a bulletin board pattern : clients push actions, peers read them.
 *     A full authoritative server is tracked for a later pass.
 */

const http = require('http');
const path = require('path');
const fs = require('fs');

let express;
try {
  express = require('express');
} catch (e) {
  console.error('[conquistador-server] express is not installed. Run `npm install express` to enable the server.');
  process.exit(1);
}

const PORT = parseInt(process.env.PORT || '3001', 10);
const DIST_DIR = path.join(__dirname, 'dist');

const app = express();
app.use(express.json({ limit: '1mb' }));

// --- Lobby store (in-memory) ---
/** @type {Map<string, {code:string, hostName:string, players:Array, createdAt:number, lastState:any, pendingActions:Array}>} */
const lobbies = new Map();

function makeCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, version: '0.9.7', lobbies: lobbies.size, time: Date.now() });
});

app.get('/api/lobbies', (_req, res) => {
  const list = Array.from(lobbies.values()).map(l => ({
    code: l.code,
    hostName: l.hostName,
    playerCount: l.players.length,
    createdAt: l.createdAt,
  }));
  res.json({ lobbies: list });
});

app.post('/api/lobbies', (req, res) => {
  const { hostName, factionId } = req.body || {};
  if (!hostName) return res.status(400).json({ error: 'hostName required' });
  const code = makeCode();
  const lobby = {
    code,
    hostName,
    players: [{ id: '1', name: hostName, factionId: factionId || 'lames_acier', isHost: true, isReady: true }],
    createdAt: Date.now(),
    lastState: null,
    pendingActions: [],
  };
  lobbies.set(code, lobby);
  res.json({ lobby });
});

app.post('/api/lobbies/:code/join', (req, res) => {
  const { name, factionId } = req.body || {};
  const lobby = lobbies.get(req.params.code);
  if (!lobby) return res.status(404).json({ error: 'lobby not found' });
  if (lobby.players.length >= 5) return res.status(409).json({ error: 'lobby full' });
  const player = {
    id: String(lobby.players.length + 1),
    name: name || `Joueur ${lobby.players.length + 1}`,
    factionId: factionId || 'lames_acier',
    isHost: false,
    isReady: false,
  };
  lobby.players.push(player);
  res.json({ lobby, player });
});

app.get('/api/lobbies/:code/state', (req, res) => {
  const lobby = lobbies.get(req.params.code);
  if (!lobby) return res.status(404).json({ error: 'lobby not found' });
  res.json({
    code: lobby.code,
    players: lobby.players,
    state: lobby.lastState,
    pendingActions: lobby.pendingActions.slice(-100),
  });
});

app.post('/api/lobbies/:code/sync', (req, res) => {
  const lobby = lobbies.get(req.params.code);
  if (!lobby) return res.status(404).json({ error: 'lobby not found' });
  const { state, action } = req.body || {};
  if (state) lobby.lastState = state;
  if (action) lobby.pendingActions.push({ ...action, at: Date.now() });
  res.json({ ok: true });
});

// --- Static file serving (production build) ---
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  console.warn('[conquistador-server] dist/ not found. Run `npm run build` first to serve static assets.');
  app.get('/', (_req, res) => {
    res.status(200).send(`<h1>Conquistador server is up.</h1><p>Run <code>npm run build</code> then restart to serve the web client.</p>`);
  });
}

const server = http.createServer(app);

// --- Optional Socket.IO ---
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Server } = require('socket.io');
  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });
  io.on('connection', (socket) => {
    console.log('[io] connected', socket.id);
    socket.on('join', ({ code, name }) => {
      socket.join(code);
      socket.to(code).emit('peer:joined', { id: socket.id, name });
    });
    socket.on('action', ({ code, action }) => {
      socket.to(code).emit('peer:action', action);
      const lobby = lobbies.get(code);
      if (lobby) lobby.pendingActions.push({ ...action, at: Date.now() });
    });
    socket.on('state', ({ code, state }) => {
      socket.to(code).emit('peer:state', state);
      const lobby = lobbies.get(code);
      if (lobby) lobby.lastState = state;
    });
    socket.on('disconnect', () => {
      console.log('[io] disconnected', socket.id);
    });
  });
  console.log('[conquistador-server] Socket.IO ready.');
} catch (e) {
  console.warn('[conquistador-server] socket.io not installed — realtime features disabled. Run `npm install socket.io` to enable.');
}

server.listen(PORT, () => {
  console.log(`[conquistador-server] listening on http://localhost:${PORT}`);
});
