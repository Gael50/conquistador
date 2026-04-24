import { useGameStore } from '../../stores/gameStore';
import { useMemo } from 'react';
import { Sparkles, Skull, Snowflake, AlertTriangle, Flag, Shield } from 'lucide-react';
import { getCurrentSeason, getSeasonModifiers, getSeasonProgress } from '../../systems/SeasonSystem';
import { DiplomaticState } from '../../models/enums';

/**
 * StrategicTimeline — compact bottom bar, always visible in GameScreen.
 * Shows :
 *   - faction play order with current highlight + eliminated slashed
 *   - season badge + turns left
 *   - upcoming known events (treaty expirations, cooldowns, low supply)
 *
 * Fully compatible with the HUD : positioned absolute bottom=0, small height,
 * does NOT overlap the map (map is min-h 16:9 centered).
 */
export default function StrategicTimeline() {
  const gameState = useGameStore(s => s.gameState);

  const signals = useMemo(() => {
    if (!gameState) return [] as Array<{ id: string; kind: 'info' | 'warn' | 'crit' | 'good'; label: string; icon: any }>;
    const out: Array<{ id: string; kind: 'info' | 'warn' | 'crit' | 'good'; label: string; icon: any }> = [];

    // Treaty expirations
    gameState.diplomacy.forEach(r => {
      if ((r.state === DiplomaticState.ALLIANCE || r.state === DiplomaticState.PEACE) && r.remainingTurns > 0 && r.remainingTurns <= 2) {
        const a = gameState.players.find(p => p.id === r.factionA)?.faction.shortName;
        const b = gameState.players.find(p => p.id === r.factionB)?.faction.shortName;
        out.push({
          id: `treaty_${r.factionA}_${r.factionB}`,
          kind: 'warn',
          label: `${r.state === DiplomaticState.ALLIANCE ? 'Alliance' : 'Paix'} ${a}/${b} — ${r.remainingTurns}t`,
          icon: Flag,
        });
      }
    });

    // Faction powers ready soon
    gameState.players.forEach(p => {
      if (p.eliminated) return;
      if (p.faction.power.type === 'active' && p.power.cooldownRemaining === 1) {
        out.push({
          id: `power_${p.id}`,
          kind: 'info',
          label: `${p.faction.shortName} — pouvoir prêt T+1`,
          icon: Sparkles,
        });
      }
    });

    // Supply / collapse warnings
    gameState.players.forEach(p => {
      if (p.eliminated) return;
      if (p.collapseCounter >= 3) {
        out.push({
          id: `collapse_${p.id}`,
          kind: 'crit',
          label: `${p.faction.shortName} s'effondre (${p.collapseCounter}/5)`,
          icon: Skull,
        });
      }
      if (p.resources.nourriture < 5) {
        out.push({
          id: `starve_${p.id}`,
          kind: 'warn',
          label: `${p.faction.shortName} manque de nourriture`,
          icon: AlertTriangle,
        });
      }
    });

    // Season incoming
    const progress = getSeasonProgress();
    if (progress.turnsLeft === 1) {
      out.push({
        id: 'season_change',
        kind: 'info',
        label: `Saison prochaine : ${getSeasonModifiers(progress.next).label}`,
        icon: Snowflake,
      });
    }

    return out.slice(0, 6);
  }, [gameState]);

  if (!gameState) return null;

  const season = getSeasonModifiers();
  const progress = getSeasonProgress();

  return (
    <div className="absolute left-0 right-0 bottom-0 z-30 pointer-events-auto">
      <div className="mx-auto max-w-[96%] bg-black/70 backdrop-blur-md border-t-2 border-amber-700/40 border-x border-zinc-800 rounded-t-xl px-3 py-1.5 flex items-center space-x-2 shadow-[0_-4px_20px_rgba(0,0,0,0.4)]">

        {/* Season badge */}
        <div
          className="flex items-center space-x-1.5 px-2 py-1 rounded-md bg-zinc-900/80 border border-amber-500/30 shrink-0"
          title={`${season.label} · Nourriture ${season.foodBonus >= 0 ? '+' : ''}${Math.round(season.foodBonus * 100)}% · Eau ${season.waterBonus >= 0 ? '+' : ''}${Math.round(season.waterBonus * 100)}% · Combat ${season.combatModifier >= 0 ? '+' : ''}${Math.round(season.combatModifier * 100)}%`}
        >
          <span className="text-base leading-none">{season.icon}</span>
          <div className="flex flex-col leading-tight">
            <span className="text-[9px] font-black uppercase tracking-widest text-amber-200">{season.label}</span>
            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">{progress.turnsLeft}t restant{progress.turnsLeft > 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Faction order */}
        <div className="flex items-center space-x-1 shrink-0">
          {gameState.players.map((p, idx) => {
            const isCurrent = idx === gameState.currentPlayerIndex;
            return (
              <div
                key={p.id}
                className={`flex items-center space-x-1 px-1.5 py-1 rounded-md border transition-all
                  ${isCurrent ? 'bg-amber-500/25 border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-zinc-900/60 border-zinc-800'}
                  ${p.eliminated ? 'opacity-40' : ''}`}
                title={p.eliminated ? `${p.faction.name} (éliminé)` : p.faction.name}
              >
                <div
                  className="w-3 h-3 rounded-full border border-black/40 shrink-0"
                  style={{ backgroundColor: p.eliminated ? '#4b5563' : p.faction.colorPrimary }}
                />
                <span className={`text-[9px] font-black uppercase tracking-widest ${isCurrent ? 'text-amber-100' : 'text-zinc-400'} ${p.eliminated ? 'line-through' : ''}`}>
                  {p.faction.shortName}
                </span>
              </div>
            );
          })}
        </div>

        {/* Divider */}
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent mx-2" />

        {/* Signals / upcoming events */}
        <div className="flex items-center space-x-1 overflow-x-auto max-w-[50%]">
          {signals.length === 0 ? (
            <span className="text-[9px] italic text-zinc-600 px-2">Aucun signal stratégique</span>
          ) : signals.map(s => {
            const kindCls = s.kind === 'crit'  ? 'bg-red-950/80 border-red-500/50 text-red-200'
                        : s.kind === 'warn' ? 'bg-amber-950/70 border-amber-500/40 text-amber-200'
                        : s.kind === 'good' ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                        :                     'bg-zinc-900/80 border-zinc-700 text-zinc-300';
            const Icon = s.icon;
            return (
              <div
                key={s.id}
                className={`flex items-center space-x-1 px-2 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${kindCls}`}
              >
                <Icon className="w-3 h-3" />
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* Turn counter */}
        <div className="flex items-center space-x-1 px-2 py-1 rounded-md bg-zinc-900/80 border border-zinc-700 shrink-0">
          <Shield className="w-3 h-3 text-amber-400" />
          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-300">Tour {gameState.currentTurn}</span>
        </div>
      </div>
    </div>
  );
}
