import { useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { eventBus } from '../../../core/EventBus';
import { X, Sword } from 'lucide-react';

export default function CombatModal() {
  const gameState = useGameStore(s => s.gameState);
  const closeModal = useGameStore(s => s.closeModal);
  const player = useCurrentPlayer();

  const [sourceId, setSourceId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);

  if (!gameState || !player) return null;

  // Filter valid source territories (owned by player, has > 0 soldats)
  const myTerritories = gameState.territories.filter(
    t => t.ownerId === player.id && t.soldats > 0
  );

  // If a source is selected, valid targets are neighbors not owned by player
  const validTargets = sourceId
    ? gameState.territories.filter(t => {
        const source = gameState.territories.find(st => st.id === sourceId);
        if (!source) return false;
        return source.neighbors?.includes(t.id) && t.ownerId !== player.id;
      })
    : [];

  const handleAssault = () => {
    if (sourceId && targetId) {
      eventBus.emit('action:assault', { source: sourceId, target: targetId });
      closeModal();
    }
  };

  return (
    <div className="flex flex-col w-[600px] bg-zinc-950 text-white border border-red-900/30 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-red-950/40 border-b border-red-900/30">
        <div className="flex items-center space-x-2 text-red-500">
          <Sword className="w-5 h-5" />
          <h2 className="font-bold tracking-widest uppercase">Planifier un Assaut</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Step 1: Source */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            1. Depuis quel territoire attaquer ?
          </h3>
          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
            {myTerritories.map(t => (
              <button
                key={t.id}
                onClick={() => { setSourceId(t.id); setTargetId(null); }}
                className={`flex justify-between items-center p-3 rounded-lg border text-sm transition-colors
                  ${sourceId === t.id 
                    ? 'bg-red-950/30 border-red-500 text-white' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  }`}
              >
                <span className="font-semibold">{t.name}</span>
                <span className="text-red-400">⚔️ {t.soldats}</span>
              </button>
            ))}
            {myTerritories.length === 0 && (
              <div className="col-span-2 text-center text-zinc-600 italic p-4 border border-dashed border-zinc-800 rounded-lg">
                Vous n'avez aucun soldat disponible pour attaquer.
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Target */}
        <div className={`space-y-3 transition-opacity ${!sourceId ? 'opacity-30 pointer-events-none' : ''}`}>
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
            2. Quelle est votre cible ?
          </h3>
          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
            {validTargets.map(t => (
              <button
                key={t.id}
                onClick={() => setTargetId(t.id)}
                className={`flex justify-between items-center p-3 rounded-lg border text-sm transition-colors
                  ${targetId === t.id 
                    ? 'bg-red-950/30 border-red-500 text-white' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  }`}
              >
                <span className="font-semibold">{t.name}</span>
                <span className="text-zinc-500 text-xs">
                  {t.ownerId ? gameState.players.find(p=>p.id===t.ownerId)?.faction.name : 'Neutre'}
                </span>
              </button>
            ))}
            {sourceId && validTargets.length === 0 && (
              <div className="col-span-2 text-center text-zinc-600 italic p-4 border border-dashed border-zinc-800 rounded-lg">
                Aucun territoire ennemi adjacent.
              </div>
            )}
          </div>
        </div>

        {/* Action */}
        <button
          onClick={handleAssault}
          disabled={!sourceId || !targetId}
          className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all
            ${sourceId && targetId 
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20' 
              : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
            }`}
        >
          Lancer l'assaut
        </button>
      </div>
    </div>
  );
}
