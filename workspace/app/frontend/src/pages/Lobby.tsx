import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, Users, Shield, Copy, CheckCircle2, Wifi, WifiOff } from 'lucide-react';
import { useGameStore } from '../stores/gameStore';
import { FACTIONS } from '../data/factions';
import { createInitialGameState } from '../core/GameState';
import { AIDifficulty, GameMode } from '../models/enums';
import { NetworkManager, LobbyPlayer } from '../core/NetworkManager';
import { eventBus } from '../core/EventBus';

export default function Lobby() {
  const navigate = useNavigate();
  const setGameState = useGameStore(s => s.setGameState);
  const [lobbyCode, setLobbyCode] = useState<string | null>(null);
  const [isInLobby, setIsInLobby] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [selectedFaction, setSelectedFaction] = useState("lames_acier");
  const [copied, setCopied] = useState(false);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [serverUrl, setServerUrl] = useState(NetworkManager.getServerUrl());
  const [error, setError] = useState<string | null>(null);

  // Real players list, populated from server polling. Falls back to a
  // single local-only entry so the UI still functions offline.
  const [players, setPlayers] = useState<LobbyPlayer[]>([]);

  useEffect(() => {
    NetworkManager.health().then(setServerOnline);
  }, [serverUrl]);

  useEffect(() => {
    const handler = (s: any) => {
      if (s?.players) setPlayers(s.players);
    };
    eventBus.on('net:lobby_update', handler);
    return () => eventBus.off('net:lobby_update', handler);
  }, []);

  const handleLaunch = () => {
    const config = {
      mode: GameMode.ONLINE,
      difficulty: AIDifficulty.NORMAL,
      themeId: 'medieval',
      victory: { type: 'domination', value: 60 },
      maxPlayers: Math.max(2, players.length || 2),
      mapId: 'SMALL',
      playerFactionId: selectedFaction,
    };
    setGameState(createInitialGameState(config));
    navigate('/game');
  };

  const handleCreate = async () => {
    if (!playerName) return;
    setError(null);
    const lobby = await NetworkManager.createLobby(playerName, selectedFaction);
    if (lobby) {
      setLobbyCode(lobby.code);
      setPlayers(lobby.players);
      setIsInLobby(true);
    } else {
      // Fallback local-only
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      setLobbyCode(code);
      setPlayers([{ id: '1', name: `${playerName} (Vous)`, factionId: selectedFaction, isHost: true, isReady: true }]);
      setIsInLobby(true);
      setError('Serveur injoignable — salon local uniquement.');
    }
  };

  const handleJoin = async (code: string) => {
    if (!playerName || !code) return;
    setError(null);
    const lobby = await NetworkManager.joinLobby(code.toUpperCase(), playerName, selectedFaction);
    if (lobby) {
      setLobbyCode(lobby.code);
      setPlayers(lobby.players);
      setIsInLobby(true);
    } else {
      setError('Impossible de rejoindre le salon — vérifiez le code et l\'URL serveur.');
    }
  };

  const copyCode = () => {
    if (lobbyCode) {
      navigator.clipboard.writeText(lobbyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-zinc-950 text-white relative overflow-hidden font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-zinc-950 to-zinc-950" />
      
      <div className="absolute top-0 left-0 w-full p-8 z-20 flex justify-between items-center">
        <button
          onClick={() => navigate('/mode')}
          className="flex items-center space-x-2 text-zinc-400 hover:text-white transition-colors group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium tracking-wide">Retour</span>
        </button>
        <h1 className="text-xl font-bold tracking-widest text-zinc-500 uppercase">Lobby Réseau</h1>
      </div>

      {/* Server status banner */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-6">
        <div className={`text-xs font-bold uppercase tracking-widest rounded-lg px-4 py-2 text-center border flex items-center justify-center gap-2
          ${serverOnline === true ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' :
            serverOnline === false ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' :
            'bg-zinc-500/10 border-zinc-500/30 text-zinc-400'}`}>
          {serverOnline === true && <Wifi className="w-4 h-4" />}
          {serverOnline === false && <WifiOff className="w-4 h-4" />}
          {serverOnline === true && `Serveur en ligne : ${serverUrl}`}
          {serverOnline === false && `Serveur hors ligne (${serverUrl}) — démarrer avec npm run server`}
          {serverOnline === null && 'Vérification du serveur...'}
        </div>
        <div className="mt-2 flex justify-center">
          <input
            className="text-xs px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-300 w-80 focus:outline-none focus:border-blue-500"
            placeholder="URL serveur (ex: http://192.168.1.10:3001)"
            defaultValue={serverUrl}
            onBlur={(e) => { NetworkManager.setServerUrl(e.target.value); setServerUrl(e.target.value); }}
          />
        </div>
        {error && (
          <div className="mt-2 bg-red-500/10 border border-red-500/30 text-red-300 text-xs rounded-lg px-3 py-1.5 text-center">
            {error}
          </div>
        )}
      </div>

      <div className="z-10 flex-1 flex items-center justify-center px-6">
        {!isInLobby ? (
          <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
              <Users className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h2 className="text-3xl font-black">REJOINDRE LA BATAILLE</h2>
              <p className="text-zinc-500 text-sm italic">Connectez-vous pour affronter d'autres Conquistadors.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Votre Nom</label>
                <input 
                  type="text" 
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Entrez votre nom..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={handleCreate}
                  disabled={!playerName}
                  className="py-4 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20"
                >
                  Créer Salon
                </button>
                <div className="flex flex-col space-y-2">
                  <input 
                    type="text" 
                    placeholder="Code salon..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-center font-mono uppercase tracking-widest focus:outline-none focus:border-blue-500 transition-colors"
                    onKeyDown={(e) => e.key === 'Enter' && handleJoin((e.target as HTMLInputElement).value)}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in zoom-in-95 duration-300">
            {/* Left: Lobby Details */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Code du Salon</h2>
                    <div className="flex items-center space-x-3">
                      <span className="text-4xl font-black font-mono tracking-tighter text-blue-400">{lobbyCode}</span>
                      <button 
                        onClick={copyCode}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
                      >
                        {copied ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5 text-zinc-400" />}
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Statut</div>
                    <div className="flex items-center text-emerald-500 space-x-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-bold uppercase text-sm">En attente</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Joueurs (3/4)</h3>
                  <div className="grid gap-3">
                    {players.map(p => (
                      <div key={p.id} className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-xl border border-zinc-800">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-zinc-900 border border-zinc-800" style={{ backgroundColor: FACTIONS[p.factionId]?.colorPrimary || '#555' }}>
                            <Users className="w-5 h-5 text-white/50" />
                          </div>
                          <div>
                            <div className="font-bold flex items-center">
                              {p.name}
                              {p.isHost && <span className="ml-2 text-[8px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">HÔTE</span>}
                            </div>
                            <div className="text-xs text-zinc-500">{FACTIONS[p.factionId]?.name || 'Faction inconnue'}</div>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border
                          ${p.isReady ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-amber-500/10 border-amber-500/30 text-amber-500'}
                        `}>
                          {p.isReady ? 'PRÊT' : 'EN ATTENTE'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="lg:col-span-4 flex flex-col justify-between">
              <div className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 space-y-8 h-full">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Votre Faction</h3>
                  <select 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                    value={selectedFaction}
                    onChange={(e) => setSelectedFaction(e.target.value)}
                  >
                    {Object.values(FACTIONS).map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  {/* Chat placeholder */}
                  <div className="h-full min-h-[200px] flex flex-col">
                    <div className="flex-1 bg-zinc-950/50 rounded-xl border border-zinc-800 p-4 text-xs font-mono text-zinc-600 space-y-2">
                      <div className="text-blue-500/60">[System] Salon créé.</div>
                      <div className="text-zinc-500">Joueur_Alpha a rejoint le salon.</div>
                    </div>
                    <div className="mt-3 flex space-x-2 opacity-40">
                      <input type="text" placeholder="Chat (désactivé en local)" disabled className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs cursor-not-allowed" />
                      <button disabled title="Chat serveur requis" className="p-2 rounded-lg bg-zinc-800 cursor-not-allowed"><Send className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleLaunch}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold uppercase tracking-widest shadow-xl shadow-blue-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  Lancer la Partie
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
