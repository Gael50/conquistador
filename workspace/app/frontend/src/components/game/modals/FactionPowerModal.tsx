import { useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { eventBus } from '../../../core/EventBus';
import { X, Sparkles } from 'lucide-react';

export default function FactionPowerModal() {
  const gameState = useGameStore(s => s.gameState);
  const closeModal = useGameStore(s => s.closeModal);
  const player = useCurrentPlayer();

  const [targetFactionId, setTargetFactionId] = useState<string | null>(null);
  const [targetTerritoryId, setTargetTerritoryId] = useState<string | null>(null);

  if (!gameState || !player) return null;

  const power = player.faction.power;
  const isPassive = power.type === 'passive';
  const onCooldown = player.power.cooldownRemaining > 0;

  const otherPlayers = gameState.players.filter(p => p.id !== player.id && !p.eliminated);
  const enemyTerritories = gameState.territories.filter(t => t.ownerId && t.ownerId !== player.id);

  const handleActivate = () => {
    const payload: any = { playerId: player.id };
    if (power.effect.type === 'copy_power' && targetFactionId) {
      payload.targetFactionId = targetFactionId;
    }
    if (power.effect.type === 'sabotage' && targetTerritoryId) {
      payload.targetTerritoryId = targetTerritoryId;
    }
    eventBus.emit('action:activate_power', payload);
    closeModal();
  };

  const canActivate =
    !isPassive &&
    !onCooldown &&
    ((power.effect.type === 'copy_power' && !!targetFactionId) ||
      (power.effect.type === 'sabotage' && !!targetTerritoryId));

  return (
    <div className="flex flex-col w-[600px] bg-zinc-950 text-white border border-purple-900/30 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center p-4 bg-purple-950/30 border-b border-purple-900/30">
        <div className="flex items-center space-x-2 text-purple-400">
          <Sparkles className="w-5 h-5" />
          <h2 className="font-bold tracking-widest uppercase">Pouvoir de Faction</h2>
        </div>
        <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
          <div className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
            {power.type === 'passive' ? 'Pouvoir Passif' : 'Pouvoir Actif'}
          </div>
          <div className="text-lg font-black mt-1">{power.name}</div>
          <div className="text-sm text-zinc-400 mt-1">{power.description}</div>
          {!isPassive && (
            <div className="mt-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              Cooldown : {power.cooldown} tours • Durée : {power.duration} tour(s)
              {onCooldown && <span className="ml-2 text-red-400">({player.power.cooldownRemaining} tour(s) restants)</span>}
            </div>
          )}
        </div>

        {isPassive && (
          <div className="text-center text-zinc-400 italic text-sm">
            Ce pouvoir est passif et toujours actif.
          </div>
        )}

        {!isPassive && power.effect.type === 'copy_power' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Copier le pouvoir de quelle faction ?
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {otherPlayers.map(p => (
                <button
                  key={p.id}
                  onClick={() => setTargetFactionId(p.faction.id)}
                  className={`flex items-center p-3 rounded-lg border transition-colors text-left
                    ${targetFactionId === p.faction.id
                      ? 'bg-purple-950/40 border-purple-500'
                      : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'
                    }`}
                >
                  <div className="w-8 h-8 rounded-full mr-3" style={{ backgroundColor: p.faction.colorPrimary }} />
                  <div className="flex-1">
                    <div className="font-bold text-sm">{p.faction.name}</div>
                    <div className="text-[10px] text-zinc-500 uppercase">{p.faction.power.name}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {!isPassive && power.effect.type === 'sabotage' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Cible du sabotage (territoire ennemi) ?
            </h3>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              {enemyTerritories.map(t => {
                const ownerName = gameState.players.find(p => p.id === t.ownerId)?.faction.name || 'Inconnu';
                return (
                  <button
                    key={t.id}
                    onClick={() => setTargetTerritoryId(t.id)}
                    className={`flex flex-col items-start p-3 rounded-lg border transition-colors text-left
                      ${targetTerritoryId === t.id
                        ? 'bg-purple-950/40 border-purple-500'
                        : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'
                      }`}
                  >
                    <div className="font-bold text-sm">{t.name}</div>
                    <div className="text-[10px] text-zinc-500 uppercase">{ownerName}</div>
                  </button>
                );
              })}
              {enemyTerritories.length === 0 && (
                <div className="col-span-2 text-center italic text-zinc-500 p-4 border border-dashed border-zinc-800 rounded-lg">
                  Aucun territoire ennemi disponible.
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={handleActivate}
          disabled={!canActivate}
          className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all
            ${canActivate
              ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/20'
              : 'bg-zinc-900 text-zinc-600 cursor-not-allowed'
            }`}
        >
          {isPassive ? 'Pouvoir passif actif' : onCooldown ? 'En rechargement' : 'Activer le pouvoir'}
        </button>
      </div>
    </div>
  );
}
