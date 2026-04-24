import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { Shield, Handshake, Sword, Map as MapIcon, Skull } from 'lucide-react';
import { DiplomaticState } from '../../models/enums';

const STATE_COLORS: Record<DiplomaticState, string> = {
  [DiplomaticState.NEUTRAL]: 'text-zinc-400',
  [DiplomaticState.WAR]: 'text-red-400',
  [DiplomaticState.PEACE]: 'text-blue-300',
  [DiplomaticState.ALLIANCE]: 'text-emerald-300',
};

const STATE_LABEL: Record<DiplomaticState, string> = {
  [DiplomaticState.NEUTRAL]: 'Neutre',
  [DiplomaticState.WAR]: 'Guerre',
  [DiplomaticState.PEACE]: 'Paix',
  [DiplomaticState.ALLIANCE]: 'Alliance',
};

export default function DiplomacySidePanel({ getZoneStyle, isZoneInvisible }: { getZoneStyle: (zoneName: string) => React.CSSProperties, isZoneInvisible: (zoneName: string) => boolean }) {
  const gameState = useGameStore(s => s.gameState);
  const currentPlayer = useCurrentPlayer();
  const openModal = useGameStore(s => s.openModal);
  if (!gameState || !currentPlayer) return null;

  const relationFor = (otherId: string) => {
    const rel = gameState.diplomacy.find(r =>
      (r.factionA === currentPlayer.id && r.factionB === otherId) ||
      (r.factionA === otherId && r.factionB === currentPlayer.id));
    return rel?.state || DiplomaticState.NEUTRAL;
  };

  const factionStats = (pId: string) => {
    const terrs = gameState.territories.filter(t => t.ownerId === pId);
    const soldats = terrs.reduce((s, t) => s + t.soldats, 0);
    return { territories: terrs.length, soldats };
  };

  // Compute leader by territory count (excluding eliminated)
  const scored = gameState.players
    .filter(p => !p.eliminated)
    .map(p => ({ p, count: gameState.territories.filter(t => t.ownerId === p.id).length }));
  const leaderCount = scored.length ? Math.max(...scored.map(s => s.count)) : 0;

  return (
    <>
      {Array.from({ length: 5 }).map((_, idx) => {
        const player = gameState.players[idx];
        const zoneStyle = getZoneStyle(`faction_${idx + 1}`);

        if (!player) return null;

        const isMe = player.id === currentPlayer.id;
        const stats = factionStats(player.id);
        const rel = isMe ? null : relationFor(player.id);
        const isLeader = !player.eliminated && stats.territories === leaderCount && leaderCount > 0;

        return (
          <div
            key={player.id}
            style={zoneStyle}
            onClick={() => { if (!isMe) openModal('relations', { factionId: player.id }); }}
            role={isMe ? undefined : 'button'}
            title={isMe ? undefined : 'Ouvrir le panneau de relation'}
            className={`pointer-events-auto flex items-center justify-between px-[5%] transition-opacity ${isMe ? '' : 'cursor-pointer hover:bg-white/5 rounded'} ${isZoneInvisible(`faction_${idx + 1}`) ? 'opacity-0' : 'opacity-100'}`}
          >
            <div className="flex items-center space-x-[5%] w-full min-w-0">
              {/* Shield Icon */}
              <div
                className={`relative w-[2vw] h-[2vw] rounded-full border flex items-center justify-center shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] shrink-0
                  ${isMe ? 'border-amber-400 ring-2 ring-amber-500/40' : 'border-white/20'}`}
                style={{ backgroundColor: player.eliminated ? '#3f3f46' : player.faction.colorPrimary }}
              >
                {player.eliminated
                  ? <Skull className="w-[1vw] h-[1vw] text-red-400" />
                  : <Shield className="w-[1vw] h-[1vw] text-white/60" />}
                {isLeader && !player.eliminated && (
                  <span className="absolute -top-1 -right-1 w-[0.6vw] h-[0.6vw] rounded-full bg-amber-400 border border-black/40 shadow" title="Leader territoires" />
                )}
              </div>

              {/* Name + stats */}
              <div className="flex flex-col min-w-0 flex-1">
                <span
                  className={`font-serif italic drop-shadow-md ${player.eliminated ? 'text-zinc-500 line-through' : 'text-white'}`}
                  style={{ fontSize: 'var(--hud-panel-item)', lineHeight: '1.1', wordBreak: 'break-word' }}
                  title={player.faction.name}
                >
                  {player.faction.name}
                </span>
                <div className="flex items-center space-x-[0.5vw] text-[0.58vw] font-black uppercase tracking-wider opacity-80">
                  <span className="flex items-center space-x-[0.2vw] text-emerald-300">
                    <MapIcon className="w-[0.55vw] h-[0.55vw]" />
                    <span>{stats.territories}</span>
                  </span>
                  <span className="flex items-center space-x-[0.2vw] text-red-300">
                    <Sword className="w-[0.55vw] h-[0.55vw]" />
                    <span>{stats.soldats}</span>
                  </span>
                  {rel && !player.eliminated && (
                    <span className={`font-black uppercase ${STATE_COLORS[rel]}`}>
                      {STATE_LABEL[rel]}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Turn indicator : only when this faction is currently playing */}
            {gameState.currentPlayerIndex === idx && !player.eliminated && (
              <div
                className="w-[1.4vw] h-[1.4vw] rounded-full border-2 border-amber-400 bg-amber-500/30 shrink-0 ml-2 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                title="Tour actuel"
              />
            )}
          </div>
        );
      })}

      {/* RELATION SLOT — click opens relations detail panel */}
      <button
        style={getZoneStyle('relation')}
        onClick={() => openModal('relations', {})}
        title="Voir toutes les relations diplomatiques"
        className={`pointer-events-auto flex items-center px-[5%] transition-all hover:bg-blue-500/10 rounded ${isZoneInvisible('relation') ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="flex items-center space-x-[5%] w-full">
          <div className="w-[2vw] h-[2vw] rounded-full border border-white/20 flex items-center justify-center bg-gray-800 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] shrink-0">
            <Handshake className="w-[1vw] h-[1vw] text-white/50" />
          </div>
          <div className="flex flex-col flex-1 min-w-0 text-left">
            <span
              className="font-serif italic text-white drop-shadow-md truncate uppercase"
              style={{ fontSize: 'var(--hud-panel-item)', letterSpacing: 'var(--tracking-wide)' }}
            >
              Relations
            </span>
            <span className="text-[0.55vw] font-black uppercase tracking-widest text-blue-300 truncate">
              {gameState.diplomacy.filter(r => r.state !== DiplomaticState.NEUTRAL).length} active(s) — détails
            </span>
          </div>
        </div>
      </button>
    </>
  );
}
