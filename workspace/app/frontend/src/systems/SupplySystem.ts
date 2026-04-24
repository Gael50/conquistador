import { Territory } from '../models/types';

/**
 * Supply lines — a territory is considered "supplied" if there is a chain
 * of owned, connected territories from it to a capital owned by the same
 * player. Territories that are cut off from their capital suffer a malus
 * in production and combat effectiveness until reconnected.
 *
 * Algorithm : breadth-first search from each capital of the player, only
 * traversing territories that are (a) owned by that same player and (b)
 * listed as direct neighbours. The resulting set is the supplied tier.
 *
 * Returned as a flat `Set<string>` of territory ids for O(1) membership
 * checks inside the economy / combat loops.
 */
export function computeSuppliedTerritories(
  territories: Territory[],
  playerId: string,
): Set<string> {
  const ownedById = new Map<string, Territory>();
  for (const t of territories) {
    if (t.ownerId === playerId) ownedById.set(t.id, t);
  }

  const capitals = Array.from(ownedById.values()).filter(t => t.isCapital);
  // No capital = everything is "cut off by definition" but we fall back to
  // treating every owned territory as supplied so the player is not double
  // punished for losing a capital (CombatSystem already handles collapse).
  if (capitals.length === 0) {
    return new Set(ownedById.keys());
  }

  const supplied = new Set<string>();
  const queue: Territory[] = [...capitals];
  while (queue.length > 0) {
    const t = queue.shift()!;
    if (supplied.has(t.id)) continue;
    supplied.add(t.id);
    for (const neighbourId of t.neighbors) {
      const n = ownedById.get(neighbourId);
      if (n && !supplied.has(n.id)) queue.push(n);
    }
  }
  return supplied;
}

/**
 * Convenience helper : returns `true` when supply-line enforcement is ON
 * AND the territory is not reachable from a capital. Kept as a pure fn so
 * it can be called from both the runtime production loop and the HUD
 * forecast helper without duplicating the BFS.
 */
export function isCutOff(
  territoryId: string,
  suppliedIds: Set<string>,
): boolean {
  return !suppliedIds.has(territoryId);
}
