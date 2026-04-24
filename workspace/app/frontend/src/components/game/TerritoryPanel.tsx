import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { BUILDINGS } from '../../data/buildings';
import { eventBus } from '../../core/EventBus';
import { TurnPhase } from '../../models/enums';
import { Territory } from '../../models/types';
import { MapPin, Users, Sword, Hammer, Shield, Coins, Droplet, Wheat, Tent, X, Crown, Eye, Binoculars, Bomb, UserCheck, Handshake } from 'lucide-react';

function territoryForecast(t: Territory, playerFactionId: string | undefined) {
  let argentMult = 1;
  if (t.buildings.includes('marche')) argentMult += 0.25;
  if (playerFactionId === 'guilde_doree') argentMult += 0.5;
  const argent = Math.floor(t.habitants * 1 * argentMult);

  let nourriture = 0;
  if (t.buildings.includes('ferme') && t.fermiers > 0) {
    let mult = 1;
    if (t.productionBonus) mult += 0.5;
    if (t.sabotaged) mult -= 0.3;
    nourriture = Math.floor(t.fermiers * 2 * mult);
  }

  const eau = t.waterSources * 3 + (t.buildings.includes('puits') ? 3 : 0);

  const conso_eau = Math.ceil(t.habitants * 0.5 + t.soldats * 1 + t.fermiers * 0.5);
  const conso_nourr = Math.ceil(t.habitants * 0.5 + t.soldats * 1.5);

  return { argent, nourriture, eau, conso_eau, conso_nourr };
}

export default function TerritoryPanel() {
  const gameState = useGameStore(s => s.gameState);
  const selectedId = useGameStore(s => s.selectedTerritoryId);
  const selectTerritory = useGameStore(s => s.selectTerritory);
  const openModal = useGameStore(s => s.openModal);
  const player = useCurrentPlayer();

  if (!gameState || !selectedId || !player) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6">
        <div className="p-4 bg-black/20 rounded-2xl border border-dashed border-white/10 text-center space-y-3">
          <MapPin className="w-8 h-8 text-white/20 mx-auto" />
          <span className="block text-[10px] font-black tracking-[0.3em] uppercase text-white/40">
            Sélectionner un Secteur
          </span>
        </div>
      </div>
    );
  }

  const territory = gameState.territories.find(t => t.id === selectedId);
  if (!territory) return null;

  const owner = territory.ownerId ? gameState.players.find(p => p.id === territory.ownerId) : null;
  const isMine = territory.ownerId === player.id;
  const isActionPhase = gameState.currentPhase === TurnPhase.ACTION;

  const handleBuild = (buildingId: string) => eventBus.emit('action:build', { buildingId, territoryId: territory.id });
  const handleRecruit = () => eventBus.emit('action:recruit', { territoryId: territory.id, count: 1 });
  const handleAssignFarmer = (count: number) => eventBus.emit('action:assign_farmers', { territoryId: territory.id, count });

  const constructibleBuildings = Object.values(BUILDINGS).filter(b => b.constructible && !territory.buildings.includes(b.id));

  const iconFor = (id: string) => {
    switch (id) {
      case 'ferme': return <Wheat className="w-3 h-3" />;
      case 'camp': return <Tent className="w-3 h-3" />;
      case 'fortification': return <Shield className="w-3 h-3" />;
      case 'marche': return <Coins className="w-3 h-3" />;
      case 'puits': return <Droplet className="w-3 h-3" />;
      case 'capitale': return <Crown className="w-3 h-3" />;
      default: return <Hammer className="w-3 h-3" />;
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-transparent relative font-sans overflow-hidden">
      {/* Close */}
      <button
        onClick={() => selectTerritory(null)}
        className="absolute top-2 right-2 z-10 p-1 rounded-md bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        aria-label="Fermer le panneau"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex flex-col mb-3">
          <h2 className="text-base font-black text-white tracking-tight uppercase drop-shadow-md pr-6">{territory.name}</h2>
          <div className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest text-white/60">
            <span>{territory.type}</span>
            <div className="w-1 h-1 rounded-full bg-white/20" />
            <span className={owner ? 'text-amber-400' : 'text-white/40'}>
              {owner ? owner.faction.name : 'Territoire Sauvage'}
            </span>
            {territory.isCapital && <span className="text-amber-500">★ Capitale</span>}
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <PanelBadge icon={<Users className="w-3 h-3" />} value={`${territory.habitants}/${territory.maxHabitants}`} color="text-emerald-400" label="Hab." />
          <PanelBadge icon={<Sword className="w-3 h-3" />} value={territory.soldats} color="text-red-400" label="Sold." />
          <PanelBadge icon={<Wheat className="w-3 h-3" />} value={territory.fermiers} color="text-amber-400" label="Ferm." />
        </div>

        {/* Terrain / strategic / defense row */}
        <div className="flex flex-wrap items-center gap-1 mb-2 text-[9px] font-black uppercase tracking-widest">
          {territory.defenseBonus > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-zinc-800/60 border border-zinc-700 text-blue-300">
              Défense +{Math.round(territory.defenseBonus * 100)}%
            </span>
          )}
          {territory.waterSources > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-zinc-800/60 border border-zinc-700 text-cyan-300">
              💧 ×{territory.waterSources}
            </span>
          )}
          <span className="px-1.5 py-0.5 rounded bg-zinc-800/60 border border-zinc-700 text-zinc-400">
            {territory.strategicValue}
          </span>
        </div>

        {/* Local production / consumption forecast */}
        {(() => {
          const f = territoryForecast(territory, owner?.faction.id);
          return (
            <div className="grid grid-cols-3 gap-1 mb-3 text-[9px] font-black uppercase tracking-widest">
              <ForecastCell label="Or / tour" value={`+${f.argent}`} color="text-amber-300" />
              <ForecastCell label="Nourr." value={`+${f.nourriture} / -${f.conso_nourr}`} color={f.nourriture - f.conso_nourr >= 0 ? 'text-emerald-300' : 'text-red-400'} />
              <ForecastCell label="Eau" value={`+${f.eau} / -${f.conso_eau}`} color={f.eau - f.conso_eau >= 0 ? 'text-cyan-300' : 'text-red-400'} />
            </div>
          );
        })()}

        {/* Existing buildings */}
        {territory.buildings.length > 0 && (
          <div className="mb-3">
            <div className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-1">Bâtiments</div>
            <div className="flex flex-wrap gap-1">
              {territory.buildings.map(bid => (
                <span key={bid} className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-amber-900/30 border border-amber-700/30 text-[9px] text-amber-200 uppercase tracking-wider">
                  {iconFor(bid)}
                  <span>{BUILDINGS[bid]?.name || bid}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Sabotage status */}
        {territory.sabotaged && (
          <div className="mb-3 text-[9px] font-bold text-purple-400 uppercase tracking-widest">
            ⚠ Sabotage actif ({territory.sabotageRemaining} tours)
          </div>
        )}
        {territory.productionBonus && (
          <div className="mb-3 text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
            ★ Boost production (+50%)
          </div>
        )}

        {/* Actions (only for owned territories during ACTION phase) */}
        {isMine && isActionPhase && (
          <div className="space-y-1.5 mt-auto">
            {territory.buildings.includes('camp') && (
              <ActionBtn label="Recruter 1 soldat" cost={10} icon={<Sword className="w-3 h-3" />} onClick={handleRecruit} color="red" />
            )}
            {/* Movement — opens the dedicated modal preset on this territory.
                 Only worth showing if the territory has at least one soldier
                 to redeploy ; the modal does its own owner / adjacency checks. */}
            {territory.soldats > 0 && (
              <ActionBtn
                label={`Déplacer (${territory.soldats})`}
                cost={0}
                icon={<Users className="w-3 h-3" />}
                onClick={() => openModal('movement', { sourceTerritoryId: territory.id })}
                color="slate"
              />
            )}
            {territory.buildings.includes('ferme') && territory.habitants > 0 && territory.fermiers < 10 && (
              <ActionBtn label="Assigner 1 fermier" cost={0} icon={<Wheat className="w-3 h-3" />} onClick={() => handleAssignFarmer(1)} color="amber" />
            )}
            {territory.buildings.includes('ferme') && territory.fermiers > 0 && (
              <ActionBtn label="Désassigner 1 fermier" cost={0} icon={<Users className="w-3 h-3" />} onClick={() => handleAssignFarmer(-1)} color="slate" />
            )}

            {constructibleBuildings.length > 0 && (
              <div className="pt-1 border-t border-white/5">
                <div className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-1">Construire</div>
                <div className="grid grid-cols-1 gap-1">
                  {constructibleBuildings.map(b => (
                    <ActionBtn
                      key={b.id}
                      label={b.name}
                      cost={b.cost}
                      icon={iconFor(b.id)}
                      onClick={() => handleBuild(b.id)}
                      color="amber"
                      disabled={player.resources.argent < b.cost}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Context actions on enemy / neutral territory */}
        {!isMine && isActionPhase && (
          <div className="space-y-1.5 mt-auto pt-2 border-t border-white/5">
            <div className="text-[9px] font-black uppercase tracking-widest text-white/50 mb-1">Actions contextuelles</div>
            <div className="grid grid-cols-2 gap-1">
              <ActionBtn
                label="Attaquer"
                cost={0}
                icon={<Sword className="w-3 h-3" />}
                onClick={() => openModal('combat', { targetTerritoryId: territory.id })}
                color="red"
                disabled={player.turnState.assaultsUsed >= 1}
              />
              <ActionBtn
                label="Reconnaissance"
                cost={20}
                icon={<Binoculars className="w-3 h-3" />}
                onClick={() => eventBus.emit('action:intel:recon', { sourceId: player.id, targetTerritoryId: territory.id })}
                color="slate"
                disabled={player.resources.argent < 20}
              />
              <ActionBtn
                label="Sabotage"
                cost={80}
                icon={<Bomb className="w-3 h-3" />}
                onClick={() => eventBus.emit('action:intel:sabotage', { sourceId: player.id, targetTerritoryId: territory.id })}
                color="amber"
                disabled={player.resources.argent < 80}
              />
              {owner && (
                <>
                  <ActionBtn
                    label="Espionner"
                    cost={40}
                    icon={<Eye className="w-3 h-3" />}
                    onClick={() => eventBus.emit('action:intel:espionage', { sourceId: player.id, targetId: owner.id })}
                    color="slate"
                    disabled={player.resources.argent < 40}
                  />
                  <ActionBtn
                    label="Infiltrer"
                    cost={60}
                    icon={<UserCheck className="w-3 h-3" />}
                    onClick={() => eventBus.emit('action:intel:infiltration', { sourceId: player.id, targetId: owner.id })}
                    color="amber"
                    disabled={player.resources.argent < 60}
                  />
                  <ActionBtn
                    label="Diplomatie"
                    cost={0}
                    icon={<Handshake className="w-3 h-3" />}
                    onClick={() => openModal('relations', { factionId: owner.id })}
                    color="slate"
                  />
                </>
              )}
            </div>
          </div>
        )}
        {!isMine && !isActionPhase && (
          <div className="mt-2 text-[10px] italic text-zinc-500">
            Vous ne contrôlez pas ce territoire. Actions disponibles en phase d'Action.
          </div>
        )}
        {isMine && !isActionPhase && (
          <div className="mt-2 text-[10px] italic text-zinc-500">
            Actions disponibles uniquement pendant la phase d'Action.
          </div>
        )}
      </div>
    </div>
  );
}

function PanelBadge({ icon, value, color, label }: { icon: any; value: number | string; color: string; label?: string }) {
  return (
    <div className="flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-black/40 border border-white/5">
      <div className="opacity-70">{icon}</div>
      <span className={`text-[10px] font-black tabular-nums ${color}`}>{value}</span>
      {label && <span className="text-[8px] font-bold text-white/40 uppercase tracking-wider">{label}</span>}
    </div>
  );
}

function ForecastCell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center px-1.5 py-1 rounded bg-black/30 border border-white/5">
      <span className={`text-[10px] font-black tabular-nums ${color}`}>{value}</span>
      <span className="text-[7px] font-black uppercase tracking-widest text-white/40 mt-0.5">{label}</span>
    </div>
  );
}

function ActionBtn({ label, cost, icon, onClick, color, disabled = false }: { label: string; cost: number; icon: any; onClick: () => void; color: string; disabled?: boolean }) {
  const colors: any = {
    red: 'bg-red-600/20 border-red-500/30 text-red-400 hover:bg-red-500/40',
    amber: 'bg-amber-600/20 border-amber-500/30 text-amber-400 hover:bg-amber-500/40',
    slate: 'bg-zinc-700/20 border-zinc-600/30 text-zinc-300 hover:bg-zinc-600/40',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center justify-between p-2 rounded-lg border transition-all duration-200 group ${colors[color]} ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <div className="flex items-center space-x-2">
        {icon}
        <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
      </div>
      {cost > 0 && <span className="text-[9px] font-black opacity-70">{cost}💰</span>}
    </button>
  );
}
