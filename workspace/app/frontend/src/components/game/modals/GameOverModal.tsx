import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { useNavigate } from 'react-router-dom';
import { GameStatus } from '../../../models/enums';
import { Trophy, Skull, RefreshCw, LogOut, Sword, Crown, Shield } from 'lucide-react';
import { useMemo } from 'react';

const WIN_CONDITION_LABELS: Record<string, string> = {
  elimination: 'Élimination',
  total_domination: 'Domination Totale',
  majority_domination: 'Domination Majoritaire',
};

export default function GameOverModal() {
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();
  const navigate = useNavigate();

  if (!gameState || !player) return null;

  const isFinished = gameState.status === GameStatus.FINISHED;
  const isEliminated = player.eliminated;

  if (!isFinished && !isEliminated) return null;

  const winner = gameState.winner
    ? gameState.players.find(p => p.id === gameState.winner)
    : null;
  const isWinner = isFinished && gameState.winner === player.id;

  // Compute richer stats across the whole match
  const matchStats = useMemo(() => {
    const totalTerritories = gameState.territories.length;
    const playerTerrs = gameState.territories.filter(t => t.ownerId === player.id).length;
    const topFaction = gameState.players
      .slice()
      .sort((a, b) => (a.stats?.battlesWon || 0) - (b.stats?.battlesWon || 0))
      .reverse()[0];
    const totalBattles = gameState.players.reduce((s, p) => s + (p.stats?.battlesWon || 0) + (p.stats?.battlesLost || 0), 0);
    return { totalTerritories, playerTerrs, topFaction, totalBattles };
  }, [gameState]);

  const winColor = isWinner ? (winner?.faction.colorPrimary || '#d4af37') : '#7f1d1d';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-700 overflow-y-auto">
      {/* Cinematic backdrop with vignette and glow */}
      <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${winColor}40 0%, transparent 70%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(212,175,55,0.4) 1px, transparent 0)',
          backgroundSize: '30px 30px',
        }}
      />

      {/* Main panel */}
      <div
        className={`relative z-10 w-full max-w-3xl rounded-3xl overflow-hidden border-2 shadow-[0_0_80px_var(--glow)]
          animate-in zoom-in-95 slide-in-from-bottom-4 duration-1000
          ${isWinner ? 'bg-zinc-950' : 'bg-zinc-950'}`}
        style={{
          borderColor: winColor,
          ['--glow' as any]: `${winColor}55`,
        }}
      >
        {/* Top banner */}
        <div
          className="relative px-10 py-6 border-b-2 text-center"
          style={{
            background: `linear-gradient(180deg, ${winColor}22 0%, transparent 100%)`,
            borderColor: `${winColor}88`,
          }}
        >
          {/* Decorative corners */}
          <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2" style={{ borderColor: winColor }} />
          <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2" style={{ borderColor: winColor }} />

          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-500/40 max-w-[80px]" />
            {isWinner
              ? <Crown className="w-6 h-6" style={{ color: winColor }} />
              : <Skull className="w-6 h-6 text-red-500" />}
            <span className="text-[10px] font-black uppercase tracking-[0.4em]" style={{ color: winColor }}>
              {isWinner ? 'Cérémonie du Triomphe' : 'Chute du Royaume'}
            </span>
            {isWinner
              ? <Crown className="w-6 h-6" style={{ color: winColor }} />
              : <Skull className="w-6 h-6 text-red-500" />}
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-500/40 max-w-[80px]" />
          </div>

          <h1
            className="text-6xl sm:text-7xl font-black tracking-tighter mt-2 drop-shadow-2xl"
            style={{
              color: winColor,
              textShadow: `0 0 30px ${winColor}88`,
              fontVariant: 'small-caps',
            }}
          >
            {isWinner ? 'VICTOIRE' : 'DÉFAITE'}
          </h1>

          <p className="text-sm text-zinc-300 font-serif italic mt-3">
            {isWinner
              ? `${player.faction.name} règne sans partage sur le continent.`
              : winner
                ? `${winner.faction.name} domine. ${player.faction.name} s'incline.`
                : `${player.faction.name} a été anéantie.`}
          </p>

          {gameState.winCondition && (
            <div className="mt-3 inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-[0.25em]"
              style={{ borderColor: winColor, color: winColor, background: `${winColor}11` }}>
              <Trophy className="w-3 h-3" />
              <span>Condition : {WIN_CONDITION_LABELS[gameState.winCondition] || gameState.winCondition}</span>
            </div>
          )}
        </div>

        {/* Winner showcase (if not us) */}
        {isFinished && winner && (
          <div className="px-10 py-4 border-b border-zinc-800 flex items-center space-x-4 bg-black/30">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shrink-0 ring-2 ring-black/50"
              style={{ backgroundColor: winner.faction.colorPrimary }}
            >
              <Shield className="w-7 h-7 text-white/80" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Faction victorieuse</div>
              <div className="text-xl font-black text-white truncate">{winner.faction.name}</div>
              <div className="text-xs italic text-zinc-400 font-serif">« {winner.faction.motto} »</div>
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="px-10 py-6 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <StatCard label="Tours survécus" value={player.stats.turnsPlayed || gameState.currentTurn} icon="🛡" />
          <StatCard label="Territoires conquis" value={player.stats.territoriesConquered} icon="🏰" />
          <StatCard label="Territoires perdus" value={player.stats.territoriesLost} icon="💔" />
          <StatCard label="Batailles gagnées" value={player.stats.battlesWon} icon="⚔" />
          <StatCard label="Batailles perdues" value={player.stats.battlesLost} icon="🗡" />
          <StatCard label="Or produit" value={player.stats.totalGoldProduced} icon="💰" />
          <StatCard label="Nourriture produite" value={player.stats.totalFoodProduced} icon="🌾" />
          <StatCard label="Eau produite" value={player.stats.totalWaterProduced} icon="💧" />
          <StatCard label="Trahisons commises" value={player.stats.betrayalsCommitted} icon="🔥" />
        </div>

        {/* Match-wide footer */}
        <div className="px-10 py-4 border-t border-zinc-800 bg-black/40 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
          <div>Durée : <span className="text-amber-400">{gameState.currentTurn} tours</span></div>
          <div>Batailles totales : <span className="text-amber-400">{matchStats.totalBattles}</span></div>
          <div>Monde : <span className="text-amber-400">{matchStats.playerTerrs} / {matchStats.totalTerritories}</span></div>
        </div>

        {/* Actions */}
        <div className="px-10 py-6 border-t border-zinc-800 bg-zinc-950 flex flex-col sm:flex-row items-stretch gap-3">
          <button
            onClick={() => navigate('/config/solo')}
            className="flex-1 flex items-center justify-center space-x-3 px-6 py-4 rounded-xl font-black uppercase tracking-[0.25em] text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ backgroundColor: winColor }}
          >
            <Sword className="w-4 h-4" />
            <span className="text-sm">Nouvelle conquête</span>
          </button>

          <button
            onClick={() => navigate('/mode')}
            className="flex-1 flex items-center justify-center space-x-3 px-6 py-4 rounded-xl font-black uppercase tracking-[0.25em] bg-zinc-800 hover:bg-zinc-700 text-white transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-sm">Changer de mode</span>
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex-1 flex items-center justify-center space-x-3 px-6 py-4 rounded-xl font-black uppercase tracking-[0.25em] border border-zinc-700 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Menu principal</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <div className="flex items-center space-x-3 p-3 bg-zinc-900/60 border border-zinc-800 rounded-lg hover:border-amber-500/30 transition-colors">
      <div className="text-xl">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 truncate">{label}</div>
        <div className="text-lg font-black font-mono text-white">{value}</div>
      </div>
    </div>
  );
}
