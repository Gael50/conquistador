import { useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { eventBus } from '../../../core/EventBus';
import { X, Eye, Binoculars, Bomb, ShieldCheck, UserCheck } from 'lucide-react';

type IntelTab = 'espionage' | 'recon' | 'sabotage' | 'counter' | 'infiltration';

const TABS: Array<{ id: IntelTab; label: string; icon: JSX.Element; cost: number; needs: 'faction' | 'territory' | 'none' }> = [
  { id: 'espionage',    label: 'Espionnage',       icon: <Eye className="w-4 h-4" />,          cost: 40, needs: 'faction' },
  { id: 'recon',        label: 'Reconnaissance',   icon: <Binoculars className="w-4 h-4" />,   cost: 20, needs: 'territory' },
  { id: 'sabotage',     label: 'Sabotage',         icon: <Bomb className="w-4 h-4" />,         cost: 80, needs: 'territory' },
  { id: 'counter',      label: 'Contre-esp.',      icon: <ShieldCheck className="w-4 h-4" />,  cost: 30, needs: 'none' },
  { id: 'infiltration', label: 'Infiltration',     icon: <UserCheck className="w-4 h-4" />,    cost: 60, needs: 'faction' },
];

export default function IntelligenceModal() {
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();
  const closeModal = useGameStore(s => s.closeModal);
  const payload = useGameStore(s => s.modalPayload);

  const [tab, setTab] = useState<IntelTab>(payload?.tab || 'espionage');
  const [targetFaction, setTargetFaction] = useState<string | null>(payload?.factionId || null);
  const [targetTerritory, setTargetTerritory] = useState<string | null>(payload?.territoryId || null);

  if (!gameState || !player) return null;

  const meta = TABS.find(t => t.id === tab)!;
  const canAfford = player.resources.argent >= meta.cost;
  const otherPlayers = gameState.players.filter(p => p.id !== player.id && !p.eliminated);
  const foreignTerritories = gameState.territories.filter(t => t.ownerId && t.ownerId !== player.id);

  const readyToFire = (() => {
    if (!canAfford) return false;
    if (meta.needs === 'faction') return !!targetFaction;
    if (meta.needs === 'territory') return !!targetTerritory;
    return true;
  })();

  const fire = () => {
    if (!readyToFire) return;
    switch (tab) {
      case 'espionage':
        eventBus.emit('action:intel:espionage', { sourceId: player.id, targetId: targetFaction });
        break;
      case 'recon':
        eventBus.emit('action:intel:recon', { sourceId: player.id, targetTerritoryId: targetTerritory });
        break;
      case 'sabotage':
        eventBus.emit('action:intel:sabotage', { sourceId: player.id, targetTerritoryId: targetTerritory });
        break;
      case 'counter':
        eventBus.emit('action:intel:counter', { sourceId: player.id });
        break;
      case 'infiltration':
        eventBus.emit('action:intel:infiltration', { sourceId: player.id, targetId: targetFaction });
        break;
    }
    closeModal();
  };

  return (
    <div className="flex flex-col w-[620px] bg-zinc-950 text-white border border-purple-900/40 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center p-4 bg-purple-950/30 border-b border-purple-900/40">
        <div className="flex items-center space-x-2 text-purple-300">
          <Eye className="w-5 h-5" />
          <h2 className="font-black tracking-widest uppercase">Renseignement</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Tabs */}
        <div className="grid grid-cols-5 gap-1 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 text-[10px] font-black uppercase tracking-widest rounded-md transition-all gap-1
                ${tab === t.id ? 'bg-purple-800/60 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-200'}`}
              title={`${t.label} — coût ${t.cost} or`}
            >
              {t.icon}
              <span className="truncate">{t.label}</span>
              <span className="text-[9px] text-amber-300 font-black">{t.cost}💰</span>
            </button>
          ))}
        </div>

        {/* Target selection */}
        {meta.needs === 'faction' && (
          <div className="space-y-2">
            <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Faction cible</h3>
            <div className="flex flex-col space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
              {otherPlayers.map(p => (
                <button
                  key={p.id}
                  onClick={() => setTargetFaction(p.id)}
                  className={`flex items-center p-2 rounded-lg border transition-colors text-left
                    ${targetFaction === p.id ? 'bg-purple-950/40 border-purple-500' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
                >
                  <div className="w-6 h-6 rounded-full mr-2 border border-black/40" style={{ backgroundColor: p.faction.colorPrimary }} />
                  <span className="font-bold">{p.faction.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {meta.needs === 'territory' && (
          <div className="space-y-2">
            <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Territoire cible</h3>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto custom-scrollbar">
              {foreignTerritories.map(t => {
                const owner = gameState.players.find(p => p.id === t.ownerId);
                return (
                  <button
                    key={t.id}
                    onClick={() => setTargetTerritory(t.id)}
                    className={`flex items-center p-2 rounded-lg border transition-colors text-left text-xs
                      ${targetTerritory === t.id ? 'bg-purple-950/40 border-purple-500' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'}`}
                  >
                    <div className="w-3 h-3 rounded-full mr-2 border border-black/40 shrink-0" style={{ backgroundColor: owner?.faction.colorPrimary || '#666' }} />
                    <span className="font-bold truncate">{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={fire}
          disabled={!readyToFire}
          className={`w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all
            ${readyToFire ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30' : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'}`}
        >
          {canAfford ? `Lancer ${meta.label} (${meta.cost}💰)` : `Or insuffisant (${meta.cost}💰 requis)`}
        </button>
      </div>
    </div>
  );
}
