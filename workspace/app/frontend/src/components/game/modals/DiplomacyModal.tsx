import { useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { eventBus } from '../../../core/EventBus';
import { X, Handshake, Flag, ArrowRightLeft } from 'lucide-react';

export default function DiplomacyModal() {
  const gameState = useGameStore(s => s.gameState);
  const closeModal = useGameStore(s => s.closeModal);
  const payload = useGameStore(s => s.modalPayload);
  const player = useCurrentPlayer();

  const defaultTab = payload?.tab || 'alliance';
  const [tab, setTab] = useState<'alliance'|'peace'|'exchange'>(defaultTab);
  const [targetId, setTargetId] = useState<string | null>(null);

  const [offer, setOffer] = useState({ argent: 0, eau: 0, nourriture: 0 });
  const [demand, setDemand] = useState({ argent: 0, eau: 0, nourriture: 0 });

  if (!gameState || !player) return null;

  const otherPlayers = gameState.players.filter(p => p.id !== player.id && !p.eliminated);

  const handleSubmit = () => {
    if (!targetId) return;

    if (tab === 'alliance') {
      eventBus.emit('action:alliance', { sourceId: player.id, targetId });
    } else if (tab === 'peace') {
      eventBus.emit('action:peace', { sourceId: player.id, targetId });
    } else if (tab === 'exchange') {
      eventBus.emit('action:exchange', { sourceId: player.id, targetId, offer, demand });
    }
    
    closeModal();
  };

  return (
    <div className="flex flex-col w-[600px] bg-zinc-950 text-white border border-blue-900/30 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-blue-950/20 border-b border-blue-900/30">
        <div className="flex items-center space-x-2 text-blue-400">
          <Handshake className="w-5 h-5" />
          <h2 className="font-bold tracking-widest uppercase">Diplomatie</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="flex bg-zinc-900/50 p-1 rounded-lg border border-zinc-800/50">
          <TabButton active={tab === 'alliance'} onClick={() => setTab('alliance')} icon={<Handshake className="w-4 h-4"/>} label="Alliance" />
          <TabButton active={tab === 'peace'} onClick={() => setTab('peace')} icon={<Flag className="w-4 h-4"/>} label="Paix" />
          <TabButton active={tab === 'exchange'} onClick={() => setTab('exchange')} icon={<ArrowRightLeft className="w-4 h-4"/>} label="Échange" />
        </div>

        {/* Target Selection */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            Sélectionnez une faction
          </h3>
          <div className="flex flex-col space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
            {otherPlayers.map(p => {
              // Vérifier la relation actuelle pour voir si l'action est pertinente
              const relation = gameState.diplomacy.find(r => 
                (r.factionA === player.id && r.factionB === p.id) || 
                (r.factionB === player.id && r.factionA === p.id)
              );
              
              const stateName = relation ? relation.state : 'neutre';
              
              return (
                <button
                  key={p.id}
                  onClick={() => setTargetId(p.id)}
                  className={`flex items-center p-3 rounded-lg border transition-colors text-left
                    ${targetId === p.id 
                      ? 'bg-blue-950/30 border-blue-500' 
                      : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'
                    }`}
                >
                  <div className="w-8 h-8 rounded-full mr-3" style={{ backgroundColor: p.faction.colorPrimary }} />
                  <div className="flex-1">
                    <div className={`font-bold ${targetId === p.id ? 'text-white' : 'text-zinc-300'}`}>
                      {p.faction.name}
                    </div>
                    <div className="text-xs text-zinc-500 uppercase">
                      Relation actuelle : {stateName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {tab === 'exchange' && (
          <div className="flex space-x-4 border-t border-zinc-800 pt-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-xs font-bold text-amber-500 uppercase tracking-widest">Vous Offrez</h3>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Argent</span>
                <input type="number" min="0" value={offer.argent} onChange={e => setOffer({...offer, argent: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Eau</span>
                <input type="number" min="0" value={offer.eau} onChange={e => setOffer({...offer, eau: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Nourr.</span>
                <input type="number" min="0" value={offer.nourriture} onChange={e => setOffer({...offer, nourriture: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest">Vous Demandez</h3>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Argent</span>
                <input type="number" min="0" value={demand.argent} onChange={e => setDemand({...demand, argent: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Eau</span>
                <input type="number" min="0" value={demand.eau} onChange={e => setDemand({...demand, eau: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-16 text-xs text-zinc-400">Nourr.</span>
                <input type="number" min="0" value={demand.nourriture} onChange={e => setDemand({...demand, nourriture: parseInt(e.target.value)||0})} className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1" />
              </div>
            </div>
          </div>
        )}

        {/* Action */}
        <button
          onClick={handleSubmit}
          disabled={!targetId}
          className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all
            ${targetId 
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20' 
              : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
            }`}
        >
          Envoyer la proposition
        </button>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center space-x-2 py-3 px-2 text-sm font-semibold rounded-md transition-all
        ${active ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
