// Importer tous les systèmes instancie les singletons et enregistre leurs écouteurs d'événements
import './EconomySystem';
import './CombatSystem';
import './DiplomacySystem';
import './VictorySystem';
import './BuildingSystem';
import './MovementSystem';
import './RecruitmentSystem';
import './AISystem';
import './EventSystem';
import './FactionPowerSystem';
import './SeasonSystem';
import './AudioSystem';
import './IntelligenceSystem';
import './LoyaltySystem';
import './WeatherSystem';
import { wireFxListeners } from '../stores/fxStore';
import { wireNetworkMirror } from '../core/NetworkManager';

// Visual/audio effect listeners. Fire-and-forget, must never block the loop.
wireFxListeners();
// Network mirror — fires only when a lobby is connected.
wireNetworkMirror();

export const systemsInitialized = true;
