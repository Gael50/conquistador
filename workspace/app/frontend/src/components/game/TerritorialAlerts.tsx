import { useMemo } from 'react';
import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { TurnPhase } from '../../models/enums';
import { AlertTriangle, Droplet, Wheat, Skull, Swords, Shield, Package, Hourglass } from 'lucide-react';

type AlertLevel = 'critical' | 'warning' | 'info' | 'phase';
type TerritoryAlert = {
  id: string;
  level: AlertLevel;
  icon: JSX.Element;
  title: string;
  detail?: string;
};

const PHASE_META: Record<TurnPhase, { label: string; color: string }> = {
  [TurnPhase.START]: { label: 'Préparation', color: 'bg-sky-500/40 border-sky-400 text-sky-100' },
  [TurnPhase.PRODUCTION]: { label: 'Production', color: 'bg-emerald-500/40 border-emerald-400 text-emerald-100' },
  [TurnPhase.CONSUMPTION]: { label: 'Consommation', color: 'bg-orange-500/40 border-orange-400 text-orange-100' },
  [TurnPhase.ACTION]: { label: 'Action', color: 'bg-amber-500/40 border-amber-400 text-amber-100' },
  [TurnPhase.RESOLUTION]: { label: 'Résolution', color: 'bg-purple-500/40 border-purple-400 text-purple-100' },
  [TurnPhase.END]: { label: 'Fin de tour', color: 'bg-zinc-500/40 border-zinc-400 text-zinc-100' },
};

export default function TerritorialAlerts() {
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();

  const alerts = useMemo<TerritoryAlert[]>(() => {
    if (!gameState || !player) return [];
    const out: TerritoryAlert[] = [];

    const myTerritories = gameState.territories.filter(t => t.ownerId === player.id);
    const totalSoldats = myTerritories.reduce((s, t) => s + t.soldats, 0);

    // Global crises
    if (player.resources.eau <= 0) {
      out.push({ id: 'water', level: 'critical', icon: <Droplet className="w-3.5 h-3.5" />, title: 'Pénurie d\'eau', detail: 'Les habitants meurent de soif.' });
    }
    if (player.resources.nourriture <= 0) {
      out.push({ id: 'famine', level: 'critical', icon: <Wheat className="w-3.5 h-3.5" />, title: 'Famine imminente', detail: 'Pertes en soldats + habitants ce tour.' });
    }
    if (totalSoldats < 5) {
      out.push({ id: 'army', level: 'warning', icon: <Shield className="w-3.5 h-3.5" />, title: 'Armée trop faible', detail: `Seulement ${totalSoldats} soldats sur la carte.` });
    }
    if (player.resources.argent < 15) {
      out.push({ id: 'treasury', level: 'warning', icon: <Package className="w-3.5 h-3.5" />, title: 'Trésorerie critique', detail: `${player.resources.argent} or restants.` });
    }

    // Per-territory threats
    for (const t of myTerritories) {
      if (t.sabotaged) {
        out.push({ id: `sabo_${t.id}`, level: 'critical', icon: <Skull className="w-3.5 h-3.5" />, title: `${t.name} saboté`, detail: `-30% production (${t.sabotageRemaining}t restant)` });
      }
      if (t.soldats === 0) {
        out.push({ id: `empty_${t.id}`, level: 'warning', icon: <Swords className="w-3.5 h-3.5" />, title: `${t.name} sans garnison`, detail: 'Conquête facile pour un ennemi.' });
      }
      if (t.buildings.includes('ferme') && t.fermiers === 0) {
        out.push({ id: `farm_${t.id}`, level: 'info', icon: <Wheat className="w-3.5 h-3.5" />, title: `${t.name} — ferme inactive`, detail: 'Assigner des fermiers.' });
      }
      if (t.habitants >= t.maxHabitants) {
        out.push({ id: `cap_${t.id}`, level: 'info', icon: <Package className="w-3.5 h-3.5" />, title: `${t.name} — capacité max`, detail: 'Construire une capitale pour élargir.' });
      }
    }

    // Near-zero water sources anywhere owned
    const waterSum = myTerritories.reduce((s, t) => s + t.waterSources, 0);
    if (waterSum === 0 && myTerritories.length > 0) {
      out.push({ id: 'nowater', level: 'warning', icon: <Droplet className="w-3.5 h-3.5" />, title: 'Aucune source d\'eau', detail: 'Construire des puits ou conquérir une côte.' });
    }

    return out;
  }, [gameState, player]);

  if (!gameState || !player) return null;
  const phase = gameState.currentPhase;
  const phaseMeta = PHASE_META[phase];

  // Group by level
  const grouped: Record<AlertLevel, TerritoryAlert[]> = { critical: [], warning: [], info: [], phase: [] };
  for (const a of alerts) grouped[a.level].push(a);

  return (
    <div
      className="absolute z-30 pointer-events-none flex flex-col items-end gap-1"
      style={{ top: '14%', right: '1.5%', width: '16vw', maxHeight: '60vh' }}
    >
      {/* Phase banner */}
      <div className={`pointer-events-auto w-full rounded-md border px-2 py-1.5 backdrop-blur-sm shadow-lg ${phaseMeta.color}`}>
        <div className="flex items-center gap-1.5">
          <Hourglass className="w-3.5 h-3.5" />
          <span className="text-[0.65vw] font-black uppercase tracking-widest flex-1">Phase : {phaseMeta.label}</span>
          <span className="text-[0.6vw] font-black tabular-nums opacity-80">T{gameState.currentTurn}</span>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="pointer-events-auto flex flex-col gap-1 overflow-y-auto custom-scrollbar w-full pr-0.5"
             style={{ scrollbarWidth: 'thin' }}>
          {grouped.critical.map(a => <AlertPill key={a.id} alert={a} />)}
          {grouped.warning.map(a => <AlertPill key={a.id} alert={a} />)}
          {grouped.info.map(a => <AlertPill key={a.id} alert={a} />)}
        </div>
      )}
    </div>
  );
}

function AlertPill({ alert }: { alert: TerritoryAlert }) {
  const palette = {
    critical: 'bg-red-950/80 border-red-500/70 text-red-100 shadow-[0_0_10px_rgba(239,68,68,0.55)]',
    warning: 'bg-amber-950/75 border-amber-500/60 text-amber-100 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
    info: 'bg-zinc-900/80 border-zinc-700/70 text-zinc-200',
    phase: 'bg-blue-950/70 border-blue-500/60 text-blue-100',
  }[alert.level];
  return (
    <div className={`w-full rounded-md border px-2 py-1 ${palette} ${alert.level === 'critical' ? 'animate-pulse' : ''}`}>
      <div className="flex items-center gap-1.5">
        <span className="opacity-90">{alert.icon}</span>
        <span className="text-[0.65vw] font-black uppercase tracking-wider flex-1 truncate">{alert.title}</span>
        {alert.level === 'critical' && <AlertTriangle className="w-3 h-3 text-red-300" />}
      </div>
      {alert.detail && (
        <div className="text-[0.55vw] opacity-80 truncate">{alert.detail}</div>
      )}
    </div>
  );
}
