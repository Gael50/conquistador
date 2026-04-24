import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase } from '../models/enums';
import { TurnManager } from '../core/TurnManager';
import { THEMES, getTheme } from '../data/themes';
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
import IntelResultPopup from '../components/game/IntelResultPopup';
import PhaseFlash from '../components/game/PhaseFlash';
import { useTutorialStore } from '../stores/tutorialStore';
import { useLayoutEffect, useRef as useReactRef, useState as useReactState, ReactNode } from 'react';
import { useGameStore as useGs } from '../stores/gameStore';
import { useGraphicsStore } from '../stores/graphicsStore';
import { playMusic, stopMusic } from '../systems/AudioSystem';

export default function GameScreen() {
  const navigate = useNavigate();
  const gameState = useGameStore(s => s.gameState);
  const selectedTerritoryId = useGameStore(s => s.selectedTerritoryId);
  const gfx = useGraphicsStore();

  const theme = gameState ? getTheme(gameState.config.themeId) : null;

  useEffect(() => {
    if (!gameState) navigate('/');
  }, [gameState, navigate]);

  // Swap intro music for theme ambient when the game loads. Theme ambient is
  // optional — the AudioSystem silently skips if the file is missing.
  useEffect(() => {
    if (!gameState) return;
    const cue = `theme:${gameState.config.themeId}` as any;
    playMusic(cue, { loop: true, volumeMult: 0.7 });
    return () => stopMusic();
  }, [gameState?.config.themeId]);

  useEffect(() => {
    if (gameState?.currentPhase === TurnPhase.START) {
      const timer = setTimeout(() => TurnManager.advancePhase(), 2000);
      return () => clearTimeout(timer);
    }
  }, [gameState?.currentPhase]);

  // Auto-launch the tutorial on the player's very first match (B3). The
  // localStorage flag is keyed `conquistador_first_launch` ; once the
  // tutorial has been triggered once we never auto-show it again, even if
  // the player aborts it. Manual restart is still available from Home.
  useEffect(() => {
    if (!gameState) return;
    if (typeof window === 'undefined') return;
    try {
      const flag = window.localStorage.getItem('conquistador_first_launch');
      if (flag === null) {
        window.localStorage.setItem('conquistador_first_launch', 'seen');
        // Defer one tick so the GameScreen layout has mounted and the
        // tutorial overlay can attach to its anchor selectors.
        setTimeout(() => useTutorialStore.getState().startTutorial(), 600);
      }
    } catch { /* private mode / quota — silently skip */ }
  }, [gameState?.id]);

  // On first mount of the game, AND every time the editor dispatches
  // `mapconfig:active_changed`, apply the theme's map config to the live
  // state. We only augment cosmetic / geometric fields ; runtime gameplay
  // data (ownerId, habitants, soldats, …) is never touched.
  //
  // The clear-on-change of `svgPolygon` is critical : without it, an
  // editor save would update `svgPath` but the stale `svgPolygon` would
  // still be present and `GameMap` keeps rendering the polygon path
  // because the polygon branch was never reset.
  useEffect(() => {
    if (!gameState) return;
    let cancelled = false;

    const apply = async () => {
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
            // Reset polygon when a fresh path arrives so the renderer
            // does not draw the previous shape on top of the new one.
            svgPolygon: o.svgPath ? undefined : t.svgPolygon,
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
    };

    apply();

    const onActiveChanged = (evt: Event) => {
      const detail = (evt as CustomEvent).detail as { themeId?: string } | undefined;
      if (!detail || detail.themeId === gameState.config.themeId) {
        apply();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('mapconfig:active_changed', onActiveChanged);
    }

    return () => {
      cancelled = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('mapconfig:active_changed', onActiveChanged);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState?.id]);

  if (!gameState || !theme) return null;

  // Aliases for zones that were renamed after Lot 6 ; keep legacy keys
  // working so saved layouts written before the rename still produce a
  // visible button. The new key wins when both are present.
  const ZONE_ALIASES: Record<string, string> = {
    action_renseignement: 'action_paix',
  };

  /**
   * Resolve a zone block, falling back to its legacy alias if missing.
   * Also clamps coordinates to the 1920×1080 safe area so a stale layout
   * cannot push the module off-screen on small windows or scaled DPI.
   */
  const resolveZone = (zoneName: string) => {
    const zones = theme.layout.zones;
    let zone = zones[zoneName];
    if (!zone && ZONE_ALIASES[zoneName] && zones[ZONE_ALIASES[zoneName]]) {
      zone = zones[ZONE_ALIASES[zoneName]];
    }
    if (!zone) return null;
    const w = theme.layout.sourceResolution.width;
    const h = theme.layout.sourceResolution.height;
    const safe = 8;
    const width = Math.max(20, Math.min(w - safe * 2, Number.isFinite(zone.width) ? zone.width : 100));
    const height = Math.max(20, Math.min(h - safe * 2, Number.isFinite(zone.height) ? zone.height : 60));
    const x = Math.max(safe, Math.min(w - width - safe, Number.isFinite(zone.x) ? zone.x : safe));
    const y = Math.max(safe, Math.min(h - height - safe, Number.isFinite(zone.y) ? zone.y : safe));
    return { ...zone, x, y, width, height };
  };

  const getZoneStyle = (zoneName: string) => {
    const zone = resolveZone(zoneName);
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

  const isZoneInvisible = (zoneName: string) => {
    const zones = theme.layout.zones;
    const direct = zones[zoneName]?.invisible;
    if (direct !== undefined) return direct || false;
    const alias = ZONE_ALIASES[zoneName];
    if (alias && zones[alias]) return zones[alias].invisible || false;
    return false;
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#0a0a0a] text-white flex items-center justify-center">

      {/*
        HUD viewport — wraps the entire HUD in a fixed 1920×1080 surface and
        scales it via `transform: scale(min(w/1920, h/1080))` so any window
        size keeps the original ratio. Letterbox bars sit in the parent's
        background. Modals and global overlays live OUTSIDE this wrapper
        because they declare their own `fixed inset-0` positioning and must
        not be re-scaled (otherwise their backdrop would no longer cover
        the full window).
      */}
      <HudViewport>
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

        {/* Gameplay FX toasts — gated by graphics prefs */}
        {gfx.particleToasts && <FxToasts />}

        {/* Territorial alerts + phase banner (floating right) */}
        {gfx.territorialAlerts && <TerritorialAlerts />}

        {/* Strategic timeline bar (bottom) */}
        {gfx.strategicTimeline && <StrategicTimeline />}

        {/* FLOATING TERRITORY DETAIL — clamped to the 16:9 canvas so it never
             overflows the viewport. Shows bottom-left by default, flips to
             bottom-right if selection is on the map's left half. */}
        {selectedTerritoryId && <ClampedTerritoryPanel territoryId={selectedTerritoryId} />}

      </div>
      </HudViewport>

      <ModalsManager />
      <GameOverModal />
      <TutorialOverlay />
      <IntelResultPopup />
      <PhaseFlash />
    </div>
  );
}

/**
 * HUD viewport scaler — keeps the entire HUD on a 1920×1080 canvas and
 * scales it down (or up) to fit the actual window via `transform: scale`.
 * Eliminates clipping at 1366×768 and DPR != 1 without altering any
 * absolute zone position. The wrapper observes its own parent so the
 * Electron `resize` event triggers an automatic recompute.
 */
function HudViewport({ children }: { children: ReactNode }) {
  const wrapperRef = useReactRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useReactState(1);

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const compute = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const next = Math.max(0.1, Math.min(w / 1920, h / 1080));
      setScale(next);
    };
    compute();
    const obs = new ResizeObserver(compute);
    obs.observe(el);
    window.addEventListener('resize', compute);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="absolute inset-0 overflow-hidden flex items-center justify-center">
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          flex: 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Viewport-safe wrapper for the TerritoryPanel. Picks the side opposite to
 * the selected territory (based on its x position in the 900×700 SVG grid)
 * and clamps size so the panel always fits inside the 16:9 canvas.
 */
function ClampedTerritoryPanel({ territoryId }: { territoryId: string }) {
  const territory = useGs(s => s.gameState?.territories.find(t => t.id === territoryId));
  if (!territory) return null;
  // Flip side based on horizontal position
  const onLeftHalf = territory.position.x < 450;
  const horizontalSide: React.CSSProperties = onLeftHalf
    ? { right: '2%' }
    : { left: '2%' };
  return (
    <div
      className="absolute z-30 pointer-events-auto"
      style={{
        ...horizontalSide,
        bottom: '6%',
        width: 'min(30%, 420px)',
        maxHeight: 'min(55%, 520px)',
      }}
    >
      <div className="w-full h-full bg-zinc-950/90 backdrop-blur-md border border-amber-500/30 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.6)] overflow-hidden">
        <TerritoryPanel />
      </div>
    </div>
  );
}
