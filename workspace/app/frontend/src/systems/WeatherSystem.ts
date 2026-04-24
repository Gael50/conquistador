import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';
import { getCurrentSeason } from './SeasonSystem';
import { getRule } from '../stores/rulesStore';

/**
 * Regional weather. The `SeasonSystem` already drives global modifiers ;
 * `WeatherSystem` adds a per-region overlay that lasts one full round
 * (until the next season tick) so the player feels micro-events on top
 * of the macro climate.
 *
 * Minimal scope :
 *   - One weather event per round, randomly assigned to a region drawn
 *     from the territories present in the current game.
 *   - Effect kept tiny (±10 % food / water on the affected region for one
 *     round) so it doesn't overlap the season's existing global swing.
 *   - Surfaced via a journal log + an `event:weather` event so HUD layers
 *     can render an overlay later without changing this system.
 *
 * State lives in module scope (no store) so the existing GameState shape
 * stays untouched ; multiplayer sync is out of scope for the skeleton.
 */

export type WeatherKind = 'storm' | 'drought' | 'rain' | 'snow' | 'fog' | 'clear';

export interface WeatherEvent {
  kind: WeatherKind;
  region: string;
  /** Multiplicateur appliqué aux récoltes nourriture du round (1 = neutre). */
  foodMult: number;
  /** Multiplicateur appliqué à l'eau du round (1 = neutre). */
  waterMult: number;
  startedAtTurn: number;
  label: string;
  icon: string;
}

let currentWeather: WeatherEvent | null = null;

/** Read the active weather event (or null when none). Pure accessor. */
export function getCurrentWeather(): WeatherEvent | null {
  return currentWeather;
}

const WEATHER_TABLE: Array<Omit<WeatherEvent, 'region' | 'startedAtTurn'>> = [
  { kind: 'storm',   foodMult: 0.85, waterMult: 1.15, label: 'Tempête',    icon: '⛈️' },
  { kind: 'drought', foodMult: 0.80, waterMult: 0.70, label: 'Sécheresse', icon: '🥵' },
  { kind: 'rain',    foodMult: 1.10, waterMult: 1.20, label: 'Pluies',     icon: '🌧️' },
  { kind: 'snow',    foodMult: 0.90, waterMult: 0.90, label: 'Chutes de neige', icon: '🌨️' },
  { kind: 'fog',     foodMult: 1.00, waterMult: 1.00, label: 'Brouillard', icon: '🌫️' },
  { kind: 'clear',   foodMult: 1.05, waterMult: 1.05, label: 'Beau temps', icon: '☀️' },
];

function pickWeatherFor(season: ReturnType<typeof getCurrentSeason>): Omit<WeatherEvent, 'region' | 'startedAtTurn'> {
  // Season biases the random draw a bit so winter is colder, summer dryer.
  const pool = WEATHER_TABLE.filter(w => {
    if (season === 'summer') return w.kind !== 'snow';
    if (season === 'winter') return w.kind !== 'drought';
    return true;
  });
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Recompute weather. Called once per `turn:all_complete` (start of round). */
function rollWeather() {
  if (!getRule<boolean>('weather.enabled', true)) {
    currentWeather = null;
    return;
  }
  const { gameState } = useGameStore.getState();
  if (!gameState) return;

  const regions = Array.from(new Set(gameState.territories.map(t => t.region).filter(Boolean)));
  if (regions.length === 0) {
    currentWeather = null;
    return;
  }

  const season = getCurrentSeason();
  const tpl = pickWeatherFor(season);
  const region = regions[Math.floor(Math.random() * regions.length)];
  currentWeather = {
    kind: tpl.kind,
    region,
    foodMult: tpl.foodMult,
    waterMult: tpl.waterMult,
    startedAtTurn: gameState.currentTurn,
    label: tpl.label,
    icon: tpl.icon,
  };

  // Journal log so the player notices ; severity scales with food impact.
  useGameStore.getState().updateGameState((state) => {
    const sev = tpl.foodMult <= 0.85 ? LogSeverity.WARNING : LogSeverity.INFO;
    const log: LogEntry = {
      id: `log_${Date.now()}_${Math.random()}`,
      turn: state.currentTurn,
      phase: state.currentPhase,
      category: LogCategory.ECONOMIC,
      severity: sev,
      message: `${tpl.icon} Météo ${tpl.label.toLowerCase()} sur la région ${region} (×${tpl.foodMult.toFixed(2)} nourriture, ×${tpl.waterMult.toFixed(2)} eau).`,
      timestamp: Date.now(),
    };
    state.journal.push(log);
    return { ...state };
  });

  eventBus.emit('event:weather', { weather: currentWeather });
}

/**
 * Apply the active weather modifiers to a per-territory production
 * computation. Returns `{ foodMult, waterMult }` defaulting to 1 / 1
 * when the territory's region is not the weather target or weather is
 * disabled. Callers (EconomySystem) multiply their own per-territory
 * yields by these values.
 */
export function getWeatherModifiersFor(region: string | undefined): { foodMult: number; waterMult: number } {
  if (!currentWeather || !region || currentWeather.region !== region) {
    return { foodMult: 1, waterMult: 1 };
  }
  return { foodMult: currentWeather.foodMult, waterMult: currentWeather.waterMult };
}

eventBus.on('turn:all_complete', () => {
  rollWeather();
});
