import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase } from '../models/enums';
import { TurnManager } from '../core/TurnManager';
import { THEMES } from '../data/themes';
import { loadThemeMapConfig, territoriesFromNathanConfig } from '../data/mapConfig';

import TopBar from '../components/game/TopBar';
import GameMap from '../components/game/GameMap';
import ActionColumn from '../components/game/ActionColumn';
import DiplomacySidePanel from '../components/game/DiplomacySidePanel';
import WarJournal from '../components/game/WarJournal';
import ModalsManager from '../components/game/ModalsManager';
import GameOverModal from '../components/game/modals/GameOverModal';
import TutorialOverlay from '../components/game/TutorialOverlay';
import TerritoryPanel from '../components/game/TerritoryPanel';
import FxToasts from '../components/game/FxToasts';
import StrategicTimeline from '../components/game/StrategicTimeline';
import TerritorialAlerts from '../components/game/TerritorialAlerts';

export default function GameScreen() {
  const navigate = useNavigate();
  const gameState = useGameStore(s => s.gameState);
  const selectedTerritoryId = useGameStore(s => s.selectedTerritoryId);

  const theme = gameState ? THEMES[gameState.config.themeId] : null;

  useEffect(() => {
    if (!gameState) navigate('/');
  }, [gameState, navigate]);

  useEffect(() => {
    if (gameState?.currentPhase === TurnPhase.START) {
      const timer = setTimeout(() => TurnManager.advancePhase(), 2000);
      return () => clearTimeout(timer);
    }
  }, [gameState?.currentPhase]);

  // On first mount of the game, apply the theme's map config to the live state
  // if the user has edited it. We only augment missing fields (svgPath, visible,
  // fontSize, position) — we never overwrite runtime gameplay data (ownerId,
  // habitants, soldats, …) that the turn loop already populated.
  useEffect(() => {
    if (!gameState) return;
    let cancelled = false;
    (async () => {
      const cfg = await loadThemeMapConfig(gameState.config.themeId);
      if (cancelled || !cfg || !cfg.territories?.length) return;
      const overrides = territoriesFromNathanConfig(cfg);
      useGameStore.getState().updateGameState(state => {
        state.territories = state.territories.map(t => {
          const o = overrides.find(x => x.id === t.id);
          if (!o) return t;
          return {
            ...t,
            name: o.name ?? t.name,
            position: o.position ?? t.position,
            type: o.type ?? t.type,
            svgPath: o.svgPath ?? t.svgPath,
            svgPolygon: t.svgPolygon, // keep legacy if already set
            fontSize: o.fontSize ?? t.fontSize,
            visible: o.visible,
            terrainTag: o.terrainTag ?? t.terrainTag,
            defenseBonus: o.defenseBonus ?? t.defenseBonus,
            strategicValue: o.strategicValue ?? t.strategicValue,
            waterSources: o.waterSources ?? t.waterSources,
          };
        });
        return { ...state };
      });
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState?.id]);

  if (!gameState || !theme) return null;

  const getZoneStyle = (zoneName: string) => {
    const zone = theme.layout.zones[zoneName];
    if (!zone) return { display: 'none' };
    return {
      position: 'absolute' as const,
      left: `${(zone.x / theme.layout.sourceResolution.width) * 100}%`,
      top: `${(zone.y / theme.layout.sourceResolution.height) * 100}%`,
      width: `${(zone.width / theme.layout.sourceResolution.width) * 100}%`,
      height: `${(zone.height / theme.layout.sourceResolution.height) * 100}%`,
      zIndex: zone.zIndex || 20,
    };
  };

  const isZoneInvisible = (zoneName: string) => theme.layout.zones[zoneName]?.invisible || false;

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#0a0a0a] text-white flex items-center justify-center">

      {/*
        Master container — fills viewport. The HUD shell (hudImage) is stretched
        with `bg-cover` so the Web view matches the .exe portable (no letterbox
        side bars). Internal zone projection still uses a 16:9 source grid so
        layouts remain intact.
      */}
      <div
        className="relative w-full h-full shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: theme.assets.hudImage ? `url(${theme.assets.hudImage})` : 'none'
        }}
      >
        
        {/* CENTER MAP */}
        <div style={getZoneStyle('map')} className="pointer-events-auto">
          <GameMap />
        </div>

        {/* FACTIONS / DIPLOMACY */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <DiplomacySidePanel getZoneStyle={getZoneStyle} isZoneInvisible={isZoneInvisible} />
        </div>

        {/* WAR JOURNAL */}
        <div style={getZoneStyle('journal')} className="pointer-events-auto">
          <WarJournal />
        </div>

        {/* ACTION BUTTONS */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <ActionColumn getZoneStyle={getZoneStyle} isZoneInvisible={isZoneInvisible} />
        </div>

        {/* FULL SCREEN TOP BAR - Let it position itself internally if it needs multiple small zones, or pass the getZoneStyle so it handles it */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <TopBar getZoneStyle={getZoneStyle} isZoneInvisible={isZoneInvisible} />
        </div>

        {/* Gameplay FX toasts (ephemeral feedback) */}
        <FxToasts />

        {/* Territorial alerts + phase banner (floating right) */}
        <TerritorialAlerts />

        {/* Strategic timeline bar (bottom, always visible) */}
        <StrategicTimeline />

        {/* FLOATING TERRITORY DETAIL (appears only when a territory is selected) */}
        {selectedTerritoryId && (
          <div className="absolute z-30 pointer-events-auto" style={{ left: '2%', bottom: '2%', width: '28%', maxHeight: '45%' }}>
            <div className="w-full h-full bg-zinc-950/85 backdrop-blur-md border border-amber-500/20 rounded-xl shadow-2xl overflow-hidden">
              <TerritoryPanel />
            </div>
          </div>
        )}

      </div>

      <ModalsManager />
      <GameOverModal />
      <TutorialOverlay />
    </div>
  );
}
