import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { useAudioStore } from '../../stores/audioStore';
import { Package, Droplet, Leaf, Sword, Volume2, VolumeX, Shield, AlertTriangle, Sparkles, Image as ImageIcon, ImageOff, Home, Monitor, Scale } from 'lucide-react';
import { TaxLevel } from '../../models/types';
import { RichTooltip } from './RichTooltip';
import { economySystem } from '../../systems/EconomySystem';
import { TurnPhase } from '../../models/enums';
import { NetworkManager } from '../../core/NetworkManager';
import { stopMusic, playMusic } from '../../systems/AudioSystem';
import { useEffect } from 'react';

const MAP_BG_STORAGE_KEY = 'conquistador_map_bg_visible';

const PHASE_LABELS: Record<TurnPhase, string> = {
  [TurnPhase.START]: 'Préparation',
  [TurnPhase.PRODUCTION]: 'Production',
  [TurnPhase.CONSUMPTION]: 'Consommation',
  [TurnPhase.ACTION]: 'Action',
  [TurnPhase.RESOLUTION]: 'Résolution',
  [TurnPhase.END]: 'Fin de tour',
};

const PHASE_ORDER: TurnPhase[] = [
  TurnPhase.START,
  TurnPhase.PRODUCTION,
  TurnPhase.CONSUMPTION,
  TurnPhase.ACTION,
  TurnPhase.RESOLUTION,
  TurnPhase.END,
];

const PHASE_SHORT: Record<TurnPhase, string> = {
  [TurnPhase.START]: 'Prép.',
  [TurnPhase.PRODUCTION]: 'Prod.',
  [TurnPhase.CONSUMPTION]: 'Cons.',
  [TurnPhase.ACTION]: 'Action',
  [TurnPhase.RESOLUTION]: 'Rés.',
  [TurnPhase.END]: 'Fin',
};

const PHASE_COLOR: Record<TurnPhase, string> = {
  [TurnPhase.START]: 'bg-sky-500/30 border-sky-400 text-sky-100 shadow-[0_0_10px_rgba(14,165,233,0.5)]',
  [TurnPhase.PRODUCTION]: 'bg-emerald-500/30 border-emerald-400 text-emerald-100 shadow-[0_0_10px_rgba(16,185,129,0.5)]',
  [TurnPhase.CONSUMPTION]: 'bg-orange-500/30 border-orange-400 text-orange-100 shadow-[0_0_10px_rgba(249,115,22,0.5)]',
  [TurnPhase.ACTION]: 'bg-amber-500/30 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.6)]',
  [TurnPhase.RESOLUTION]: 'bg-purple-500/30 border-purple-400 text-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.5)]',
  [TurnPhase.END]: 'bg-zinc-500/30 border-zinc-400 text-zinc-100',
};

export default function TopBar({ getZoneStyle, isZoneInvisible }: { getZoneStyle: (zoneName: string) => React.CSSProperties, isZoneInvisible: (zoneName: string) => boolean }) {
  const navigate = useNavigate();
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();
  const openModal = useGameStore(s => s.openModal);
  const muted = useAudioStore(s => s.muted);
  const toggleMute = useAudioStore(s => s.toggleMute);
  const [confirmHome, setConfirmHome] = useState(false);

  const [bgVisible, setBgVisible] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(MAP_BG_STORAGE_KEY);
        if (raw === null) return true;
        return raw === '1';
      }
    } catch { /* ignore */ }
    return true;
  });

  useEffect(() => {
    const sync = () => {
      try {
        if (typeof window !== 'undefined') {
          setBgVisible(window.localStorage.getItem(MAP_BG_STORAGE_KEY) === '1');
        }
      } catch { /* ignore */ }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', sync);
      return () => window.removeEventListener('storage', sync);
    }
  }, []);

  if (!gameState || !player) return null;

  const powerOnCooldown = player.power.cooldownRemaining > 0;
  const powerIsActive = player.power.isActive;

  const toggleMapBg = () => {
    const next = !bgVisible;
    setBgVisible(next);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(MAP_BG_STORAGE_KEY, next ? '1' : '0');
        window.dispatchEvent(new Event('map-bg-change'));
      }
    } catch { /* ignore */ }
  };

  const totalSoldiers = gameState.territories
    .filter(t => t.ownerId === player.id)
    .reduce((sum, t) => sum + t.soldats, 0);

  const forecast = economySystem.getForecast(player.id, gameState);

  const crises: string[] = [];
  if (player.resources.nourriture + forecast.nourriture < 0) crises.push('Famine Imminente');
  if (player.resources.eau + forecast.eau < 0) crises.push('Pénurie d\'Eau');
  if (player.resources.argent + forecast.argent < 10) crises.push('Trésorerie Critique');
  if (totalSoldiers < 5) crises.push('Armée Trop Faible');

  const goHome = () => {
    // Fully tear down the running match so the user gets a clean state on
    // return : clear the game store, disconnect network sessions, stop game
    // music, and close any open modal.
    try { NetworkManager.disconnect(); } catch { /* ignore */ }
    try { stopMusic(); } catch { /* ignore */ }
    try {
      useGameStore.getState().clearGameState();
    } catch { /* ignore */ }
    setConfirmHome(false);
    navigate('/', { replace: true });
    // Resume intro music on Home (it will also re-trigger on Home mount).
    try { playMusic('intro', { loop: true }); } catch { /* ignore */ }
  };

  return (
    <>

      {/* 1. TOUR NUMBER (compact, phase moved to its own module below) */}
      <div style={getZoneStyle('topBar_tour')} className={`flex items-center justify-center gap-1 drop-shadow-xl pointer-events-none transition-opacity ${isZoneInvisible('topBar_tour') ? 'opacity-0' : 'opacity-100'}`}>
        <span className="font-bold uppercase text-[#e5d5b5]" style={{ fontSize: 'var(--text-lg)', letterSpacing: 'var(--tracking-wide)' }}>Tour</span>
        <span className="font-black text-white" style={{ fontSize: 'var(--text-2xl)', lineHeight: 'var(--leading-none)' }}>{gameState.currentTurn}</span>
      </div>

      {/* 1bis. PHASE INDICATOR — standalone module, editable from the HUD
           editor like any other zone. Compact pill so it never spans the
           full TopBar width. */}
      <div
        style={getZoneStyle('phase_indicator')}
        className={`flex items-center justify-center pointer-events-none transition-opacity ${isZoneInvisible('phase_indicator') ? 'opacity-0' : 'opacity-100'}`}
      >
        <div
          className={`px-3 py-1 rounded-md border font-black uppercase tracking-widest text-center ${PHASE_COLOR[gameState.currentPhase]}`}
          style={{ fontSize: 'var(--text-sm)' }}
        >
          {PHASE_LABELS[gameState.currentPhase] || gameState.currentPhase}
        </div>
      </div>

      {/* 2. FACTION_X */}
      <div style={getZoneStyle('topBar_faction')} className={`flex items-center px-[2%] space-x-[0.5vw] pointer-events-auto transition-opacity ${isZoneInvisible('topBar_faction') ? 'opacity-0' : 'opacity-100'}`}>
        <div
          className="rounded-full flex items-center justify-center shadow-lg shrink-0 border border-black/30"
          style={{ backgroundColor: player.faction.colorPrimary, width: 'var(--icon-md)', height: 'var(--icon-md)' }}
        >
          <Shield className="w-[60%] h-[60%] text-white/90" />
        </div>
        <div className="flex flex-col truncate leading-tight flex-1">
          <span className="font-black text-white italic truncate drop-shadow-md" style={{ fontSize: 'var(--text-lg)', letterSpacing: 'var(--tracking-tight)' }}>
            {player.faction.name}
          </span>
          <span className="font-bold text-gray-400 uppercase" style={{ fontSize: 'var(--text-micro)', letterSpacing: 'var(--tracking-wide)' }}>
            {player.isHuman ? '(vous)' : '(IA)'}
          </span>
        </div>

        <button
          onClick={() => openModal('faction_power')}
          title={`${player.faction.power.name} — ${player.faction.power.description}`}
          className={`relative flex items-center justify-center rounded-md border-2 transition-all
            ${powerIsActive
              ? 'border-purple-300 bg-purple-900/70 shadow-[0_0_16px_rgba(192,132,252,0.9)] animate-pulse'
              : powerOnCooldown
                ? 'border-zinc-700 bg-zinc-900/60 opacity-60'
                : 'border-purple-400 bg-purple-900/40 hover:bg-purple-800/60 shadow-[0_0_10px_rgba(168,85,247,0.5)]'}
          `}
          style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }}
        >
          <Sparkles className={`w-[60%] h-[60%] ${powerIsActive ? 'text-purple-100' : powerOnCooldown ? 'text-zinc-500' : 'text-purple-200'}`} />
          {!powerOnCooldown && (
            <span
              className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-black
                ${powerIsActive ? 'bg-purple-400' : 'bg-emerald-400 animate-pulse'}`}
              style={{ boxShadow: powerIsActive ? '0 0 8px #c084fc' : '0 0 6px #34d399' }}
            />
          )}
          {powerOnCooldown && player.power.cooldownRemaining > 0 && (
            <span className="absolute -bottom-1 -right-1 text-[0.55vw] font-black bg-zinc-800 text-amber-300 px-0.5 rounded border border-zinc-700">
              {player.power.cooldownRemaining}
            </span>
          )}
        </button>
      </div>

      {/* ARGENT — high-contrast pill */}
      <ResourcePill
        zone="res_or"
        getZoneStyle={getZoneStyle}
        invisible={isZoneInvisible('res_or')}
        tint="amber"
        icon={<Package className="text-[#ffd95b] drop-shadow-md" style={{ width: 'var(--icon-sm)', height: 'var(--icon-sm)' }} />}
        label="Argent"
        value={player.resources.argent}
        delta={forecast.argent}
        title={`Argent : ${player.resources.argent}\nProduction nette : ${forecast.argent >= 0 ? '+' : ''}${forecast.argent}/tour\nGénéré par les habitants × marché × pouvoir Guilde Dorée.`}
      />

      {/* SOLDAT */}
      <ResourcePill
        zone="res_soldat"
        getZoneStyle={getZoneStyle}
        invisible={isZoneInvisible('res_soldat')}
        tint="red"
        icon={<Sword className="text-red-400 drop-shadow-md" style={{ width: 'var(--icon-sm)', height: 'var(--icon-sm)' }} />}
        label="Soldats"
        value={totalSoldiers}
        title={`Soldats : ${totalSoldiers}\nCombat, conquête, défense. Recruter depuis un camp militaire.`}
      />

      {/* EAU */}
      <ResourcePill
        zone="res_eau"
        getZoneStyle={getZoneStyle}
        invisible={isZoneInvisible('res_eau')}
        tint="blue"
        icon={<Droplet className="text-blue-400 drop-shadow-md" style={{ width: 'var(--icon-sm)', height: 'var(--icon-sm)' }} />}
        label="Eau"
        value={player.resources.eau}
        delta={forecast.eau}
        title={`Eau : ${player.resources.eau}\nProduction nette : ${forecast.eau >= 0 ? '+' : ''}${forecast.eau}/tour\nGénérée par les sources d'eau × bonus Puits.`}
      />

      {/* NOURRITURE */}
      <ResourcePill
        zone="res_nourriture"
        getZoneStyle={getZoneStyle}
        invisible={isZoneInvisible('res_nourriture')}
        tint="emerald"
        icon={<Leaf className="text-emerald-400 drop-shadow-md" style={{ width: 'var(--icon-sm)', height: 'var(--icon-sm)' }} />}
        label="Nourriture"
        value={player.resources.nourriture}
        delta={forecast.nourriture}
        title={`Nourriture : ${player.resources.nourriture}\nProduction nette : ${forecast.nourriture >= 0 ? '+' : ''}${forecast.nourriture}/tour`}
      />

      {/* TAXATION SELECTOR — exposes the `Player.taxLevel` logic to the
           player. Low reduces gold but boosts growth, High boosts gold at
           the cost of growth. Sits below the phase timeline, clamped to the
           viewport so it cannot escape on small screens. */}
      {player.isHuman && (
        <div
          className="absolute z-40 flex items-center gap-1 pointer-events-auto"
          style={{ top: '11%', left: '50%', transform: 'translateX(-50%)' }}
        >
          <RichTooltip
            title="Taxation"
            category="Politique économique"
            description="Ajuste la pression fiscale sur la faction. Impacte argent produit et croissance de la population."
            details={[
              { label: 'Basse', value: '×0.70 or · +2% croissance', color: 'text-emerald-300' },
              { label: 'Normale', value: '×1.00 or · ±0%', color: 'text-zinc-200' },
              { label: 'Haute', value: '×1.30 or · −3% croissance', color: 'text-red-300' },
            ]}
            tip="La taxation haute prépare la guerre ; la basse prépare la paix."
          >
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-zinc-700 bg-zinc-950/80 shadow-md">
              <Scale className="w-3 h-3 text-amber-300 shrink-0" />
              {(['low', 'normal', 'high'] as TaxLevel[]).map((level) => {
                const active = (player.taxLevel ?? 'normal') === level;
                const label = level === 'low' ? 'Basse' : level === 'normal' ? 'Normale' : 'Haute';
                const color = level === 'low'
                  ? (active ? 'bg-emerald-600/60 text-emerald-50 border-emerald-400' : 'text-emerald-300 border-emerald-800 hover:bg-emerald-900/40')
                  : level === 'high'
                  ? (active ? 'bg-red-600/60 text-red-50 border-red-400' : 'text-red-300 border-red-800 hover:bg-red-900/40')
                  : (active ? 'bg-amber-600/60 text-amber-50 border-amber-400' : 'text-zinc-300 border-zinc-700 hover:bg-zinc-800');
                return (
                  <button
                    key={level}
                    onClick={() => useGameStore.getState().setPlayerTaxLevel(player.id, level)}
                    className={`px-1.5 py-0.5 rounded border text-[0.55vw] font-black uppercase tracking-widest transition-all ${color}`}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </RichTooltip>
        </div>
      )}

      {/* PHASE TIMELINE */}
      <div className="absolute z-40 flex items-center space-x-1 pointer-events-none" style={{ top: '5.5%', left: '50%', transform: 'translateX(-50%)' }}>
        {PHASE_ORDER.map((phase, idx) => {
          const currentIdx = PHASE_ORDER.indexOf(gameState.currentPhase);
          const isActive = phase === gameState.currentPhase;
          const isDone = idx < currentIdx;
          return (
            <div key={phase} className="flex items-center">
              <div
                className={`flex items-center justify-center px-2 py-0.5 rounded-md border transition-all duration-300 text-[0.6vw] font-black uppercase tracking-wider
                  ${isActive ? PHASE_COLOR[phase] :
                    isDone ? 'bg-zinc-900/60 border-zinc-700 text-zinc-500' :
                    'bg-zinc-900/30 border-zinc-800/50 text-zinc-600'}
                `}
              >
                {PHASE_SHORT[phase]}
              </div>
              {idx < PHASE_ORDER.length - 1 && (
                <div className={`w-2 h-[1px] mx-0.5 ${idx < currentIdx ? 'bg-amber-500/60' : 'bg-zinc-700/60'}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* CRISES ALERTS — docked left of action column so they never cover
           resources or action buttons. Stacked vertically for readability. */}
      {crises.length > 0 && (
        <div className="absolute z-50 flex flex-col space-y-1" style={{ top: '9%', right: '19%', maxWidth: '16vw' }}>
          {crises.map((c, i) => (
            <div key={i} className="flex items-center space-x-1 bg-red-950/90 border border-red-500/70 px-2 py-1 rounded-md shadow-[0_0_14px_rgba(239,68,68,0.55)] animate-pulse">
              <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
              <span className="text-[0.65vw] font-black text-red-100 uppercase tracking-wider truncate">{c}</span>
            </div>
          ))}
        </div>
      )}

      {/* Settings : home + graphics + map bg + mute */}
      <div style={getZoneStyle('topBar_settings')} className={`flex items-center justify-center space-x-[0.4vw] pointer-events-auto transition-opacity ${isZoneInvisible('topBar_settings') ? 'opacity-0' : 'opacity-100'}`}>
        <button onClick={() => setConfirmHome(true)} title="Retour à l'accueil" className="hover:opacity-80">
          <Home style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />
        </button>
        <button onClick={() => openModal('graphics')} title="Paramètres graphiques & audio" className="hover:opacity-80">
          <Monitor style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />
        </button>
        <button onClick={toggleMapBg} title={bgVisible ? 'Masquer le fond de carte' : 'Afficher le fond de carte'} className="hover:opacity-80">
          {bgVisible
            ? <ImageIcon style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />
            : <ImageOff style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-zinc-500" />}
        </button>
        <button onClick={toggleMute} title={muted ? 'Activer le son' : 'Couper le son'} className="hover:opacity-80">
          {muted
            ? <VolumeX style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-zinc-500" />
            : <Volume2 style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />}
        </button>
      </div>

      {/* Home confirm modal (overlay above HUD) — z-[200] passes over every
           layer (IntelResultPopup z-[95], territory FX, GameMap clicks).
           The backdrop captures clicks (closes modal) ; the inner body
           stops propagation so a click on the buttons doesn't re-trigger
           the backdrop close. Without this guard, clicks were leaking to
           the SVG territories underneath. */}
      {confirmHome && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm pointer-events-auto"
          onClick={() => setConfirmHome(false)}
        >
          <div
            className="bg-zinc-950 border border-amber-500/40 rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4 clamp-viewport"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black uppercase tracking-widest text-amber-300 mb-2">Quitter la partie ?</h3>
            <p className="text-sm text-zinc-300 mb-6">La partie en cours sera interrompue. La progression peut être sauvegardée automatiquement.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmHome(false)}
                className="flex-1 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold uppercase tracking-wider text-sm"
              >
                Annuler
              </button>
              <button
                onClick={goHome}
                className="flex-1 py-2 rounded bg-amber-600 hover:bg-amber-500 text-black font-black uppercase tracking-wider text-sm"
              >
                Accueil
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}

type Tint = 'amber' | 'red' | 'blue' | 'emerald';
const TINTS: Record<Tint, { bg: string; border: string; label: string; value: string }> = {
  amber: { bg: 'bg-amber-950/55 hover:bg-amber-900/60', border: 'border-amber-500/40', label: 'text-amber-300', value: 'text-amber-50' },
  red: { bg: 'bg-red-950/55 hover:bg-red-900/60', border: 'border-red-500/40', label: 'text-red-300', value: 'text-red-50' },
  blue: { bg: 'bg-blue-950/55 hover:bg-blue-900/60', border: 'border-blue-500/40', label: 'text-blue-300', value: 'text-blue-50' },
  emerald: { bg: 'bg-emerald-950/55 hover:bg-emerald-900/60', border: 'border-emerald-500/40', label: 'text-emerald-300', value: 'text-emerald-50' },
};

function ResourcePill({
  zone, getZoneStyle, invisible, tint, icon, label, value, delta, title,
}: {
  zone: string;
  getZoneStyle: (z: string) => React.CSSProperties;
  invisible: boolean;
  tint: Tint;
  icon: React.ReactNode;
  label: string;
  value: number;
  delta?: number;
  title?: string;
}) {
  const c = TINTS[tint];
  return (
    <div
      style={getZoneStyle(zone)}
      title={title}
      className={`flex flex-col items-center justify-center pointer-events-auto group rounded-md border transition-all ${c.bg} ${c.border} shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${invisible ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="flex items-center space-x-[0.35vw]">
        {icon}
        <span className={`font-black tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] ${c.value}`} style={{ fontSize: 'var(--text-lg)' }}>
          {value}
        </span>
      </div>
      <div className="flex items-center gap-1.5 mt-0.5">
        <span className={`font-black uppercase tracking-widest ${c.label}`} style={{ fontSize: 'calc(var(--text-micro) * 0.95)' }}>
          {label}
        </span>
        {typeof delta === 'number' && (
          <span className={`text-[0.6vw] font-black tabular-nums ${delta >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
            {delta >= 0 ? '+' : ''}{delta}/t
          </span>
        )}
      </div>
    </div>
  );
}
