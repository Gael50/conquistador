import { useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { LogCategory, LogSeverity } from '../../../models/enums';
import { X, Wheat } from 'lucide-react';

export default function ProductionModal() {
  const gameState = useGameStore(s => s.gameState);
  const updateGameState = useGameStore(s => s.updateGameState);
  const closeModal = useGameStore(s => s.closeModal);
  const player = useCurrentPlayer();

  const [targetId, setTargetId] = useState<string | null>(null);

  if (!gameState || !player) return null;

  // Filter valid territories (owned, has farm, has farmers)
  const validTerritories = gameState.territories.filter(
    t => t.ownerId === player.id && t.buildings.includes('ferme') && t.fermiers > 0 && !t.productionBonus
  );

  const handleApply = () => {
    if (targetId) {
      updateGameState(state => {
        const territory = state.territories.find(t => t.id === targetId);
        if (territory) {
          territory.productionBonus = true;
          state.journal.push({
            id: `log_${Date.now()}`,
            turn: state.currentTurn,
            phase: state.currentPhase,
            category: LogCategory.SYSTEM,
            severity: LogSeverity.INFO,
            message: `🌾 ${player.faction.name} active un bonus de production sur ${territory.name} (+50%)`,
            timestamp: Date.now()
          });
        }
        return { ...state };
      });
      closeModal();
    }
  };

  return (
    <div className="flex flex-col w-[500px] bg-zinc-950 text-white border border-emerald-900/30 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center p-4 bg-emerald-950/20 border-b border-emerald-900/30">
        <div className="flex items-center space-x-2 text-emerald-400">
          <Wheat className="w-5 h-5" />
          <h2 className="font-bold tracking-widest uppercase">Boost de Production</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        <p className="text-sm text-zinc-400 leading-relaxed">
          Sélectionnez un de vos territoires contenant une ferme et des fermiers pour doubler sa production de nourriture (+50%) ce tour.
        </p>

        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
          {validTerritories.map(t => (
            <button
              key={t.id}
              onClick={() => setTargetId(t.id)}
              className={`w-full flex justify-between items-center p-3 rounded-lg border text-sm transition-colors
                ${targetId === t.id 
                  ? 'bg-emerald-950/30 border-emerald-500 text-white' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                }`}
            >
              <span className="font-semibold">{t.name}</span>
              <span className="text-emerald-400">🌾 {t.fermiers} fermiers</span>
            </button>
          ))}
          
          {validTerritories.length === 0 && (
            <div className="text-center text-zinc-600 italic p-4 border border-dashed border-zinc-800 rounded-lg">
              Aucun territoire éligible (nécessite une Ferme et des Fermiers actifs).
            </div>
          )}
        </div>

        <button
          onClick={handleApply}
          disabled={!targetId}
          className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all
            ${targetId 
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20' 
              : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
            }`}
        >
          Appliquer le boost
        </button>
      </div>
    </div>
  );
}
