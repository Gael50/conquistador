import { useMemo, useState } from 'react';
import { useGameStore, useCurrentPlayer } from '../../../stores/gameStore';
import { eventBus } from '../../../core/EventBus';
import { ArrowRight, Users, X as CloseIcon } from 'lucide-react';

/**
 * Movement modal — exposes the existing `MovementSystem` to the player.
 * Backend was wired since rev P37+ (`action:move` event listener) but no
 * frontend ever existed, so soldiers could not be redeployed manually.
 *
 * UX flow :
 *   - Source is pre-filled from the currently selected territory if it is
 *     owned by the active player.
 *   - Target list is restricted to direct neighbours of the source that
 *     are also owned by the same player.
 *   - Count slider is bounded by the source's available soldats.
 *   - Confirming emits `action:move` and closes the modal ; the system
 *     handles validation (same-owner, adjacency, headcount) and journals.
 */
export default function MovementModal() {
  const closeModal = useGameStore((s) => s.closeModal);
  const gameState = useGameStore((s) => s.gameState);
  const player = useCurrentPlayer();
  const selectedTerritoryId = useGameStore((s) => s.selectedTerritoryId);

  const ownedTerritories = useMemo(() => {
    if (!gameState || !player) return [];
    return gameState.territories.filter((t) => t.ownerId === player.id);
  }, [gameState, player]);

  const initialFrom = useMemo(() => {
    if (selectedTerritoryId && ownedTerritories.some((t) => t.id === selectedTerritoryId)) {
      return selectedTerritoryId;
    }
    // Pick the owned territory with the most soldats as a sensible default.
    const ranked = [...ownedTerritories].sort((a, b) => b.soldats - a.soldats);
    return ranked[0]?.id ?? '';
  }, [selectedTerritoryId, ownedTerritories]);

  const [fromId, setFromId] = useState<string>(initialFrom);
  const [toId, setToId] = useState<string>('');
  const [count, setCount] = useState<number>(1);

  const fromTerritory = ownedTerritories.find((t) => t.id === fromId);
  const validNeighbours = useMemo(() => {
    if (!fromTerritory) return [];
    return ownedTerritories.filter(
      (t) => t.id !== fromId && fromTerritory.neighbors?.includes(t.id),
    );
  }, [fromTerritory, ownedTerritories, fromId]);

  const maxCount = fromTerritory ? Math.max(0, fromTerritory.soldats) : 0;
  const safeCount = Math.max(1, Math.min(maxCount, Number.isFinite(count) ? count : 1));

  const canMove = !!fromTerritory && !!toId && safeCount > 0 && fromTerritory.soldats >= safeCount;

  const handleConfirm = () => {
    if (!canMove) return;
    eventBus.emit('action:move', { from: fromId, to: toId, count: safeCount });
    closeModal();
  };

  if (!gameState || !player) return null;

  return (
    <div className="flex flex-col p-6 space-y-5 clamp-viewport">
      <header className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Action</span>
          <h2 className="text-xl font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
            <Users className="w-5 h-5" /> Déplacer des soldats
          </h2>
        </div>
        <button
          onClick={closeModal}
          className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800"
          title="Fermer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </header>

      {ownedTerritories.length < 2 && (
        <div className="text-sm text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded p-3">
          Aucun mouvement possible : il vous faut au moins deux territoires adjacents que vous contrôlez.
        </div>
      )}

      {/* FROM */}
      <label className="block text-sm">
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Depuis</span>
        <select
          value={fromId}
          onChange={(e) => { setFromId(e.target.value); setToId(''); }}
          className="w-full mt-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm font-bold"
        >
          {ownedTerritories.length === 0 && <option value="">— aucun territoire —</option>}
          {ownedTerritories.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} · {t.soldats} soldats {t.isCapital ? '(capitale)' : ''}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center justify-center text-amber-300">
        <ArrowRight className="w-6 h-6" />
      </div>

      {/* TO */}
      <label className="block text-sm">
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Vers (territoire allié adjacent)</span>
        <select
          value={toId}
          onChange={(e) => setToId(e.target.value)}
          className="w-full mt-1 bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm font-bold"
        >
          <option value="">— sélectionner —</option>
          {validNeighbours.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} · {t.soldats} soldats {t.isCapital ? '(capitale)' : ''}
            </option>
          ))}
        </select>
        {fromTerritory && validNeighbours.length === 0 && (
          <p className="text-[11px] text-zinc-500 italic mt-1">
            Aucun territoire allié adjacent à {fromTerritory.name}.
          </p>
        )}
      </label>

      {/* COUNT */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Nombre de soldats</span>
          <span className="font-black text-amber-300 tabular-nums">{safeCount} / {maxCount}</span>
        </div>
        <input
          type="range"
          min={1}
          max={Math.max(1, maxCount)}
          value={safeCount}
          onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)}
          disabled={maxCount < 1}
          className="w-full"
        />
        <div className="flex gap-2">
          <button
            onClick={() => setCount(1)}
            className="flex-1 py-1 text-[11px] font-black uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded hover:border-amber-500/60"
          >
            1
          </button>
          <button
            onClick={() => setCount(Math.max(1, Math.floor(maxCount / 2)))}
            className="flex-1 py-1 text-[11px] font-black uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded hover:border-amber-500/60"
          >
            ½
          </button>
          <button
            onClick={() => setCount(maxCount)}
            className="flex-1 py-1 text-[11px] font-black uppercase tracking-widest bg-zinc-900 border border-zinc-700 rounded hover:border-amber-500/60"
          >
            Max
          </button>
        </div>
      </div>

      <footer className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
        <button
          onClick={closeModal}
          className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-sm font-bold uppercase tracking-wider"
        >
          Annuler
        </button>
        <button
          onClick={handleConfirm}
          disabled={!canMove}
          className={`px-4 py-2 rounded text-sm font-black uppercase tracking-wider transition-colors
            ${canMove ? 'bg-amber-500 hover:bg-amber-400 text-black' : 'bg-zinc-900 text-zinc-600 cursor-not-allowed border border-zinc-800'}`}
        >
          Déplacer
        </button>
      </footer>
    </div>
  );
}
