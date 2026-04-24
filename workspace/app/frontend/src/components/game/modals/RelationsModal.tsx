import { useMemo } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { DiplomaticState, LogCategory } from '../../../models/enums';
import { X, Shield, Sword, Handshake, Flag, AlertTriangle, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { eventBus } from '../../../core/EventBus';

const STATE_META: Record<DiplomaticState, { label: string; color: string; bg: string; icon: JSX.Element }> = {
  [DiplomaticState.NEUTRAL]: { label: 'Neutre', color: 'text-zinc-300', bg: 'bg-zinc-800/60', icon: <Flag className="w-4 h-4" /> },
  [DiplomaticState.WAR]: { label: 'Guerre', color: 'text-red-300', bg: 'bg-red-950/60', icon: <Sword className="w-4 h-4" /> },
  [DiplomaticState.PEACE]: { label: 'Paix', color: 'text-blue-300', bg: 'bg-blue-950/60', icon: <Flag className="w-4 h-4" /> },
  [DiplomaticState.ALLIANCE]: { label: 'Alliance', color: 'text-emerald-300', bg: 'bg-emerald-950/60', icon: <Handshake className="w-4 h-4" /> },
};

export default function RelationsModal() {
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();
  const closeModal = useGameStore(s => s.closeModal);
  const payload = useGameStore(s => s.modalPayload);
  const openModal = useGameStore(s => s.openModal);

  const focusedId: string | null = payload?.factionId || null;

  const relations = useMemo(() => {
    if (!gameState || !player) return [];
    return gameState.players
      .filter(p => p.id !== player.id && !p.eliminated)
      .map(p => {
        const rel = gameState.diplomacy.find(r =>
          (r.factionA === player.id && r.factionB === p.id) ||
          (r.factionA === p.id && r.factionB === player.id));
        return { player: p, rel };
      });
  }, [gameState, player]);

  const recentHistory = useMemo(() => {
    if (!gameState || !player) return [] as any[];
    const focusedFaction = focusedId && gameState.players.find(p => p.id === focusedId)?.faction.name;
    return gameState.journal
      .filter(e => e.category === LogCategory.DIPLOMATIC)
      .filter(e => !focusedFaction || e.message.includes(focusedFaction))
      .slice(-20)
      .reverse();
  }, [gameState, player, focusedId]);

  if (!gameState || !player) return null;

  const focusPlayer = focusedId ? gameState.players.find(p => p.id === focusedId) : null;
  const focusRel = focusPlayer
    ? gameState.diplomacy.find(r => (r.factionA === player.id && r.factionB === focusPlayer.id) || (r.factionA === focusPlayer.id && r.factionB === player.id))
    : null;

  const assessThreat = (otherId: string): { level: 'danger' | 'warn' | 'safe' | 'opportunity'; reason: string } => {
    const other = gameState.players.find(p => p.id === otherId);
    if (!other) return { level: 'safe', reason: '' };
    const myTerr = gameState.territories.filter(t => t.ownerId === player.id).length;
    const theirTerr = gameState.territories.filter(t => t.ownerId === other.id).length;
    const theirSoldats = gameState.territories.filter(t => t.ownerId === other.id).reduce((s, t) => s + t.soldats, 0);
    const mySoldats = gameState.territories.filter(t => t.ownerId === player.id).reduce((s, t) => s + t.soldats, 0);
    const rel = gameState.diplomacy.find(r => (r.factionA === player.id && r.factionB === otherId) || (r.factionA === otherId && r.factionB === player.id));
    if (rel?.state === DiplomaticState.WAR && theirSoldats > mySoldats * 1.3) return { level: 'danger', reason: 'Ennemi supérieur militairement' };
    if (theirTerr > myTerr * 1.5) return { level: 'warn', reason: 'Leader territorial' };
    if (theirSoldats < mySoldats * 0.5 && rel?.state !== DiplomaticState.ALLIANCE) return { level: 'opportunity', reason: 'Armée affaiblie' };
    return { level: 'safe', reason: 'Aucune menace immédiate' };
  };

  return (
    <div className="flex flex-col w-[760px] bg-zinc-950 text-white border border-blue-900/30 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center p-4 bg-blue-950/30 border-b border-blue-900/40">
        <div className="flex items-center space-x-2 text-blue-300">
          <Shield className="w-5 h-5" />
          <h2 className="font-black tracking-widest uppercase">Relations Actives</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT : list */}
        <div className="w-[340px] border-r border-zinc-800 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {relations.map(({ player: p, rel }) => {
            const st = rel?.state || DiplomaticState.NEUTRAL;
            const meta = STATE_META[st];
            const threat = assessThreat(p.id);
            const isFocused = focusedId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => openModal('relations', { factionId: p.id })}
                className={`w-full text-left rounded-lg border transition-all p-3 ${
                  isFocused ? 'border-amber-500 bg-amber-950/20' : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full shrink-0 border border-black/40" style={{ backgroundColor: p.faction.colorPrimary }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-sm truncate">{p.faction.name}</div>
                    <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${meta.color}`}>
                      {meta.icon}
                      <span>{meta.label}</span>
                      {rel && rel.remainingTurns > 0 && (
                        <span className="ml-1 text-zinc-400">
                          <Clock className="w-3 h-3 inline" /> {rel.remainingTurns}t
                        </span>
                      )}
                    </div>
                  </div>
                  <ThreatBadge level={threat.level} />
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT : detail */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {!focusPlayer ? (
            <p className="text-zinc-500 italic text-sm">Sélectionne une faction à gauche pour voir les détails.</p>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-white/20" style={{ backgroundColor: focusPlayer.faction.colorPrimary }} />
                <div>
                  <div className="text-xl font-black italic">{focusPlayer.faction.name}</div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-zinc-400">{focusPlayer.faction.motto}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <InfoCell label="Relation" value={STATE_META[focusRel?.state || DiplomaticState.NEUTRAL].label} color={STATE_META[focusRel?.state || DiplomaticState.NEUTRAL].color} />
                <InfoCell label="Durée restante" value={focusRel && focusRel.remainingTurns > 0 ? `${focusRel.remainingTurns} tours` : '—'} />
                <InfoCell label="Stabilité" value={computeStability(focusRel?.betrayalMalus || 0)} />
                <InfoCell label="Établi tour" value={focusRel?.establishedAtTurn ? `T${focusRel.establishedAtTurn}` : '—'} />
              </div>

              {/* Menace/opportunité */}
              {(() => {
                const t = assessThreat(focusPlayer.id);
                return (
                  <div className={`rounded-lg border p-3 ${
                    t.level === 'danger' ? 'border-red-500/50 bg-red-950/30' :
                    t.level === 'warn' ? 'border-amber-500/50 bg-amber-950/30' :
                    t.level === 'opportunity' ? 'border-emerald-500/50 bg-emerald-950/30' :
                    'border-zinc-700 bg-zinc-900/50'
                  }`}>
                    <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest">
                      {t.level === 'danger' && <AlertTriangle className="w-4 h-4 text-red-400" />}
                      {t.level === 'warn' && <TrendingUp className="w-4 h-4 text-amber-400" />}
                      {t.level === 'opportunity' && <TrendingDown className="w-4 h-4 text-emerald-400" />}
                      {t.level === 'safe' && <Shield className="w-4 h-4 text-zinc-400" />}
                      <span>{t.level === 'danger' ? 'Menace' : t.level === 'warn' ? 'Surveillance' : t.level === 'opportunity' ? 'Opportunité' : 'Stable'}</span>
                    </div>
                    <div className="mt-1 text-xs text-zinc-300">{t.reason}</div>
                  </div>
                );
              })()}

              {/* Actions */}
              <div className="pt-2 border-t border-zinc-800">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Actions diplomatiques</div>
                <div className="grid grid-cols-2 gap-2">
                  <ActionBtn label="Proposer alliance" onClick={() => { closeModal(); openModal('diplomacy', { tab: 'alliance' }); }} />
                  <ActionBtn label="Proposer paix" onClick={() => { closeModal(); openModal('diplomacy', { tab: 'peace' }); }} />
                  <ActionBtn label="Échange" onClick={() => { closeModal(); openModal('diplomacy', { tab: 'exchange' }); }} />
                  <ActionBtn
                    label="Rompre traité"
                    variant="danger"
                    disabled={!focusRel || (focusRel.state !== DiplomaticState.PEACE && focusRel.state !== DiplomaticState.ALLIANCE)}
                    onClick={() => {
                      eventBus.emit('action:break_treaty', { sourceId: player.id, targetId: focusPlayer.id });
                    }}
                  />
                  <ActionBtn label="Espionnage" onClick={() => eventBus.emit('action:intel:espionage', { sourceId: player.id, targetId: focusPlayer.id })} />
                  <ActionBtn label="Infiltration" onClick={() => eventBus.emit('action:intel:infiltration', { sourceId: player.id, targetId: focusPlayer.id })} />
                </div>
              </div>

              {/* Third-party disrupt */}
              <div className="pt-2 border-t border-zinc-800">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Fragiliser un autre traité ({focusPlayer.faction.shortName})</div>
                <div className="flex flex-wrap gap-2">
                  {relations
                    .filter(r => r.player.id !== focusPlayer.id)
                    .map(r => {
                      const otherRel = gameState.diplomacy.find(rel =>
                        (rel.factionA === focusPlayer.id && rel.factionB === r.player.id) ||
                        (rel.factionA === r.player.id && rel.factionB === focusPlayer.id));
                      const active = otherRel && (otherRel.state === DiplomaticState.ALLIANCE || otherRel.state === DiplomaticState.PEACE);
                      return (
                        <button
                          key={r.player.id}
                          disabled={!active}
                          onClick={() => eventBus.emit('action:disrupt_treaty', { sourceId: player.id, factionA: focusPlayer.id, factionB: r.player.id })}
                          className={`px-2 py-1 rounded text-[11px] font-black uppercase tracking-wider border ${
                            active ? 'border-purple-500/50 bg-purple-950/40 hover:bg-purple-900/50 text-purple-200' : 'border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed'
                          }`}
                        >
                          vs {r.player.faction.shortName} {active && `(${STATE_META[otherRel!.state].label})`}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* History */}
              <div className="pt-2 border-t border-zinc-800">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Historique récent</div>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-2">
                  {recentHistory.length === 0
                    ? <p className="text-xs italic text-zinc-600">Aucun événement enregistré.</p>
                    : recentHistory.map(e => (
                      <div key={e.id} className="text-xs text-zinc-300 border-l-2 border-zinc-700 pl-2">
                        <span className="text-zinc-500 mr-1">T{e.turn}</span>
                        {e.message}
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function computeStability(malus: number): string {
  if (malus >= 40) return 'Effondrée';
  if (malus >= 20) return 'Fragile';
  if (malus >= 10) return 'Précaire';
  return 'Solide';
}

function ThreatBadge({ level }: { level: 'danger' | 'warn' | 'safe' | 'opportunity' }) {
  const m: Record<string, string> = {
    danger: 'bg-red-500/80 text-white',
    warn: 'bg-amber-500/80 text-black',
    opportunity: 'bg-emerald-500/80 text-black',
    safe: 'bg-zinc-700/60 text-zinc-300',
  };
  const l: Record<string, string> = { danger: '⚠', warn: '↑', opportunity: '◆', safe: '•' };
  return <span className={`text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full ${m[level]}`}>{l[level]}</span>;
}

function InfoCell({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-md bg-zinc-900/60 border border-zinc-800 p-2">
      <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{label}</div>
      <div className={`text-sm font-black ${color || 'text-white'}`}>{value}</div>
    </div>
  );
}

function ActionBtn({ label, onClick, disabled, variant }: { label: string; onClick: () => void; disabled?: boolean; variant?: 'danger' }) {
  const base = 'px-3 py-2 rounded-md text-[11px] font-black uppercase tracking-widest border transition-all disabled:opacity-40 disabled:cursor-not-allowed';
  const cls = variant === 'danger'
    ? 'border-red-500/50 bg-red-950/40 hover:bg-red-900/60 text-red-200'
    : 'border-blue-500/40 bg-blue-950/30 hover:bg-blue-900/50 text-blue-200';
  return <button className={`${base} ${cls}`} onClick={onClick} disabled={disabled}>{label}</button>;
}
