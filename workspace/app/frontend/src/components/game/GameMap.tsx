import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { useFxStore } from '../../stores/fxStore';
import { Territory } from '../../models/types';
import { THEMES, getTheme } from '../../data/themes';
import {
  loadThemeMapConfig,
  resolveMapImageUrl,
  MapConfig,
  getMapBackgroundTransform,
  getMapBackgroundStyle,
  DEFAULT_MAP_BG_TRANSFORM,
} from '../../data/mapConfig';
import { Sword, Users, Link2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveTerritoryStates } from '../../core/territoryState';
import { computeSuppliedTerritories } from '../../systems/SupplySystem';
import { getRule } from '../../stores/rulesStore';

const MAP_BG_STORAGE_KEY = 'conquistador_map_bg_visible';
const MAP_SUPPLY_STORAGE_KEY = 'conquistador_map_supply_visible';

/**
 * Neutral territories must remain visually distinct from owned ones AND
 * from the map background. The previous 5 % white made them invisible on
 * bright themes (medieval). Stone-500 at 30 % gives a clear "not yours"
 * tint that reads on every theme without drowning the owner colours.
 */
const NEUTRAL_FILL = 'rgba(120, 113, 108, 0.30)';
const NEUTRAL_STROKE = 'rgba(168, 162, 158, 0.65)';

const FX_COLORS: Record<string, string> = {
  combat: 'rgba(239,68,68,0.55)',
  production: 'rgba(245,158,11,0.45)',
  recruit: 'rgba(239,68,68,0.40)',
  build: 'rgba(217,119,6,0.45)',
  sabotage: 'rgba(168,85,247,0.55)',
  diplomacy: 'rgba(59,130,246,0.45)',
  exchange: 'rgba(16,185,129,0.45)',
  // Conquest = gold ring overlay so the territory swap is obvious even
  // without reading the journal. Pairs with the FX label "★ Conquis".
  conquest: 'rgba(245,158,11,0.75)',
};

export default function GameMap() {
  const gameState = useGameStore(s => s.gameState);
  const selectedId = useGameStore(s => s.selectedTerritoryId);
  const selectTerritory = useGameStore(s => s.selectTerritory);
  const territoryFx = useFxStore(s => s.territoryFx);
  const currentPlayer = useCurrentPlayer();

  const [bgVisible, setBgVisible] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(MAP_BG_STORAGE_KEY);
        if (raw === null) return true; // default ON when never set
        return raw === '1';
      }
    } catch { /* ignore */ }
    return true;
  });

  // Supply lines overlay — off by default. Enabled via the small toggle
  // pinned at the bottom-left of the map. Persists across reloads so the
  // player can keep it on as part of their HUD profile.
  const [supplyVisible, setSupplyVisible] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(MAP_SUPPLY_STORAGE_KEY);
        return raw === '1';
      }
    } catch { /* ignore */ }
    return false;
  });
  const toggleSupply = () => {
    const next = !supplyVisible;
    setSupplyVisible(next);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(MAP_SUPPLY_STORAGE_KEY, next ? '1' : '0');
      }
    } catch { /* ignore */ }
  };

  // Runtime map image URL resolved from the theme's territories_config.json.
  // Falls back to the theme's legacy `backgroundTexture` when no config image
  // is declared.
  const [runtimeMapImage, setRuntimeMapImage] = useState<string | null>(null);
  const [mapImageMissing, setMapImageMissing] = useState(false);
  // Single source of truth for the background transform — re-loaded with
  // the map config so the runtime renders with the exact same offset /
  // scale / rotation as the editor preview.
  const [bgTransform, setBgTransform] = useState(DEFAULT_MAP_BG_TRANSFORM);

  useEffect(() => {
    let cancelled = false;
    const reload = async () => {
      if (!gameState) return;
      const cfg = await loadThemeMapConfig(gameState.config.themeId);
      if (cancelled) return;
      const url = resolveMapImageUrl(gameState.config.themeId, cfg);
      setRuntimeMapImage(url);
      setMapImageMissing(false);
      setBgTransform(getMapBackgroundTransform(cfg));
    };
    reload();
    // Editor save dispatches `mapconfig:active_changed` ; pick up the
    // new transform without a full game restart.
    const onActive = () => { reload(); };
    if (typeof window !== 'undefined') {
      window.addEventListener('mapconfig:active_changed', onActive);
    }
    return () => {
      cancelled = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('mapconfig:active_changed', onActive);
      }
    };
  }, [gameState?.config.themeId]);

  useEffect(() => {
    const sync = () => {
      try {
        if (typeof window !== 'undefined') {
          setBgVisible(window.localStorage.getItem(MAP_BG_STORAGE_KEY) === '1');
        }
      } catch { /* ignore */ }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('map-bg-change', sync);
      window.addEventListener('storage', sync);
      return () => {
        window.removeEventListener('map-bg-change', sync);
        window.removeEventListener('storage', sync);
      };
    }
  }, []);

  if (!gameState) return null;
  const theme = getTheme(gameState.config.themeId);

  const fxByTerritory = new Map<string, typeof territoryFx[0]>();
  for (const fx of territoryFx) {
    fxByTerritory.set(fx.territoryId, fx);
  }

  // Supply state for the active player. Computed once per render and only
  // when the overlay is enabled — the BFS is cheap (≤ ~20 territories) but
  // there's no point spending it when the user has the layer hidden.
  const supplyEnabled = supplyVisible && getRule<boolean>('economy.supplyLinesEnabled', true);
  const suppliedIds = (supplyEnabled && currentPlayer)
    ? computeSuppliedTerritories(gameState.territories, currentPlayer.id)
    : null;
  const myCapital = currentPlayer
    ? gameState.territories.find(t => t.ownerId === currentPlayer.id && t.isCapital)
    : null;

  return (
    <div className="w-full h-full relative flex items-center justify-center p-[2%] rounded-lg overflow-hidden ring-1 ring-white/5 bg-black/25 shadow-[inset_0_0_40px_rgba(0,0,0,0.55)]">

      {/* 1. THE MAP — flat 2D, toggleable via TopBar (default OFF).
         Image source order :
           1. `territories_config.json` → mapImage (theme folder)
           2. theme.assets.backgroundTexture (legacy) */}
      {bgVisible && bgTransform.visible && (() => {
        const src = runtimeMapImage || theme?.assets.backgroundTexture || '';
        if (!src) {
          return (
            <div className="absolute inset-0 z-0 flex items-center justify-center text-red-400 text-[0.7vw] font-black uppercase tracking-widest pointer-events-none">
              ⚠ Image de carte introuvable pour ce thème
            </div>
          );
        }
        // Identical formula to UnifiedEditor preview (`getMapBackgroundStyle`)
        // so the saved offset / scale / rotation render at the exact same
        // place in the runtime map as in the editor.
        const sharedStyle = getMapBackgroundStyle(bgTransform);
        return (
          <>
            <img
              src={src}
              alt="Carte"
              className="z-0 pointer-events-none select-none"
              style={{
                ...sharedStyle,
                filter: 'contrast(1.05) saturate(0.95)',
              }}
              onError={() => setMapImageMissing(true)}
              onLoad={() => setMapImageMissing(false)}
            />
            {mapImageMissing && (
              <div className="absolute inset-0 z-0 flex items-center justify-center text-red-400 text-[0.7vw] font-black uppercase tracking-widest pointer-events-none bg-black/40">
                ⚠ Impossible de charger {src}
              </div>
            )}
          </>
        );
      })()}

      {/* 2. THE SVG POLYGON LAYER */}
      <svg
        className="absolute inset-0 w-full h-full z-10"
        viewBox="0 0 900 700"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Supply line overlay — drawn UNDER territories so labels remain
             readable. A dashed amber link goes from the capital to every
             owned territory the BFS reached ; cut-off territories get a
             pulsing red ring. Toggled by `supplyVisible`. */}
        {suppliedIds && currentPlayer && myCapital && (
          <g pointerEvents="none">
            {gameState.territories
              .filter(t => t.ownerId === currentPlayer.id && t.id !== myCapital.id)
              .map(t => {
                const supplied = suppliedIds.has(t.id);
                return (
                  <line
                    key={`supply-${t.id}`}
                    x1={myCapital.position.x}
                    y1={myCapital.position.y}
                    x2={t.position.x}
                    y2={t.position.y}
                    stroke={supplied ? 'rgba(245,158,11,0.55)' : 'rgba(239,68,68,0.55)'}
                    strokeWidth={supplied ? 1.5 : 2}
                    strokeDasharray={supplied ? '4 6' : '6 3'}
                  />
                );
              })}
            {gameState.territories
              .filter(t => t.ownerId === currentPlayer.id && !suppliedIds.has(t.id))
              .map(t => (
                <circle
                  key={`cutoff-${t.id}`}
                  cx={t.position.x}
                  cy={t.position.y}
                  r={26}
                  fill="none"
                  stroke="rgba(239,68,68,0.7)"
                  strokeWidth={2}
                  className="supply-cutoff-ring"
                />
              ))}
          </g>
        )}
        {gameState.territories.map(t => {
          // Skip hidden territories (editor can flag `visible = false`)
          if (t.visible === false) return null;
          // Must have either a polygon points string or a full SVG path
          if (!t.svgPolygon && !t.svgPath) return null;
          const isSelected = selectedId === t.id;
          const owner = t.ownerId ? gameState.players.find(p => p.id === t.ownerId) : null;
          const ownerColor = owner?.faction.colorPrimary || 'transparent';
          const fx = fxByTerritory.get(t.id);

          const isOwned = ownerColor !== 'transparent';
          const baseFill = isOwned ? ownerColor : NEUTRAL_FILL;
          // Owner = 0.70 opacity + thicker stroke for unmistakable possession ;
          // neutral keeps full alpha (it's already encoded in NEUTRAL_FILL).
          const fillOpacity = isSelected ? 0.85 : (isOwned ? 0.70 : 1.0);
          const baseStroke = isSelected ? '#d4af37' : (isOwned ? ownerColor : NEUTRAL_STROKE);
          const baseWidth = isSelected ? 4 : (isOwned ? 4 : 1.5);
          const onClick = () => selectTerritory(isSelected ? null : t.id);

          return (
            <g key={`poly-${t.id}`}>
              {t.svgPath ? (
                <path
                  d={t.svgPath}
                  fill={baseFill}
                  fillOpacity={fillOpacity}
                  stroke={baseStroke}
                  strokeWidth={baseWidth}
                  strokeOpacity={isOwned ? 0.9 : 0.5}
                  className="cursor-pointer transition-all duration-300 hover:fill-white/40"
                  onClick={onClick}
                />
              ) : (
                <polygon
                  points={t.svgPolygon}
                  fill={baseFill}
                  fillOpacity={fillOpacity}
                  stroke={baseStroke}
                  strokeWidth={baseWidth}
                  strokeOpacity={isOwned ? 0.9 : 0.5}
                  className="cursor-pointer transition-all duration-300 hover:fill-white/40"
                  onClick={onClick}
                />
              )}
              {fx && (() => {
                const isConquest = fx.kind === 'conquest';
                const fxClass = isConquest ? 'fx-conquest' : '';
                const fxStyle = isConquest ? undefined : { animation: 'fxPulse 1.5s ease-out forwards' };
                return t.svgPath ? (
                  <path
                    d={t.svgPath}
                    fill={FX_COLORS[fx.kind] || 'rgba(255,255,255,0.4)'}
                    stroke={FX_COLORS[fx.kind] || 'rgba(255,255,255,0.8)'}
                    strokeWidth={isConquest ? 5 : 3}
                    pointerEvents="none"
                    className={fxClass}
                    style={fxStyle}
                  />
                ) : (
                  <polygon
                    points={t.svgPolygon}
                    fill={FX_COLORS[fx.kind] || 'rgba(255,255,255,0.4)'}
                    stroke={FX_COLORS[fx.kind] || 'rgba(255,255,255,0.8)'}
                    strokeWidth={isConquest ? 5 : 3}
                    pointerEvents="none"
                    className={fxClass}
                    style={fxStyle}
                  />
                );
              })()}
            </g>
          );
        })}
      </svg>

      {/* 3. Interactive Layer (Territory Labels) — titles/subtitles retirés
             pour alléger la carte. Les infos de tour/phase/faction sont déjà
             présentes dans la TopBar et la StrategicTimeline. */}
      <div className="absolute inset-0 z-20 pointer-events-none">

        {gameState.territories.map((t) => {
          if (t.visible === false) return null;
          const fx = fxByTerritory.get(t.id);
          const visual = resolveTerritoryStates(t, gameState, currentPlayer, selectedId, fx ? { kind: fx.kind } : undefined);
          return (
            <div key={`node-${t.id}`}>
              <TerritoryNode
                territory={t}
                isSelected={selectedId === t.id}
                onClick={() => selectTerritory(selectedId === t.id ? null : t.id)}
                ownerColor={
                  t.ownerId
                    ? gameState.players.find(p => p.id === t.ownerId)?.faction.colorPrimary || 'transparent'
                    : 'transparent'
                }
                stateClasses={visual.classes}
              />
              {fx?.label && (
                <div
                  className="absolute pointer-events-none z-30 fx-toast"
                  style={{
                    left: `${(t.position.x / 900) * 100}%`,
                    top: `calc(${(t.position.y / 700) * 100}% - 2.2vw)`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div
                    className="px-2 py-0.5 rounded text-[0.65vw] font-black uppercase tracking-widest text-white border"
                    style={{
                      backgroundColor: FX_COLORS[fx.kind] || 'rgba(0,0,0,0.7)',
                      borderColor: 'rgba(255,255,255,0.3)',
                      textShadow: '0 1px 2px rgba(0,0,0,0.9)',
                    }}
                  >
                    {fx.label}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Overlay toggles — anchored to the bottom-left so they never collide
           with the journal (bottom-left is reserved by the editor zones too,
           but only on hover). Pure UX widget, never blocks territory clicks. */}
      <div className="absolute bottom-2 left-2 z-30 flex flex-col gap-1 pointer-events-auto">
        <button
          onClick={toggleSupply}
          title={supplyVisible ? 'Masquer les lignes de ravitaillement' : 'Afficher les lignes de ravitaillement'}
          aria-pressed={supplyVisible}
          className={`flex items-center gap-1 px-2 py-1 rounded border text-[0.6vw] font-black uppercase tracking-widest transition-colors
            ${supplyVisible
              ? 'bg-amber-500/30 border-amber-400 text-amber-100'
              : 'bg-zinc-900/80 border-zinc-700 text-zinc-400 hover:border-amber-500/40 hover:text-amber-200'}`}
        >
          <Link2 className="w-3 h-3" />
          Ravito
        </button>
      </div>
    </div>
  );
}

function TerritoryNode({ territory, isSelected, onClick, ownerColor, stateClasses }: { territory: Territory; isSelected: boolean; onClick: () => void; ownerColor: string; stateClasses?: string }) {
  return (
    <button
      onClick={onClick}
      className={`absolute z-10 transition-all duration-300 game-map-node ${isSelected ? 'z-40' : ''} ${stateClasses || ''}`}
      style={{
        width: '10vw',
        left: `${(territory.position.x / 900) * 100}%`,
        top: `${(territory.position.y / 700) * 100}%`,
        // Flat 2D : single translate, no scale, no 3D transforms.
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div className="flex flex-col items-center justify-center space-y-0.5 pointer-events-none">
        
        {/* Territory Name */}
        <span 
          className={`font-black tracking-widest drop-shadow-[0_2px_1px_rgba(0,0,0,1)] text-center leading-tight ${isSelected ? 'text-[#d4af37]' : 'text-white'}`}
          style={{ fontSize: 'var(--hud-map-label)' }}
        >
          {territory.name}
        </span>
        
        {/* Small stats under name */}
        <div className="flex items-center space-x-[0.5vw] px-1">
           <div className="flex items-center space-x-[0.2vw] drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
             <div className="w-[1vw] h-[1vw] rounded bg-emerald-600/80 flex items-center justify-center border border-white/20">
               <Users className="w-[0.6vw] h-[0.6vw] text-white" />
             </div>
             <span className="font-black text-white" style={{ fontSize: 'calc(var(--hud-map-label) * 0.9)' }}>
               {territory.habitants}
             </span>
           </div>
           
           <div className="flex items-center space-x-[0.2vw] drop-shadow-[0_1px_1px_rgba(0,0,0,1)]">
             <div className="w-[1vw] h-[1vw] rounded bg-red-600/80 flex items-center justify-center border border-white/20">
               <Sword className="w-[0.6vw] h-[0.6vw] text-white" />
             </div>
             <span className="font-black text-white" style={{ fontSize: 'calc(var(--hud-map-label) * 0.9)' }}>
               {territory.soldats}
             </span>
           </div>
        </div>

        {/* Ownership Marker */}
        {ownerColor !== 'transparent' && (
          <div 
            className="mt-[0.5vw] w-[0.8vw] h-[0.8vw] rounded-full border border-black/50 shadow-sm" 
            style={{ backgroundColor: ownerColor }} 
          />
        )}
      </div>
    </button>
  );
}
