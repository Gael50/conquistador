import { eventBus } from '../core/EventBus';
import { useGameStore } from '../stores/gameStore';
import { TurnPhase, LogCategory, LogSeverity } from '../models/enums';
import { LogEntry } from '../models/types';
import { getRule } from '../stores/rulesStore';

interface RandomEvent {
  id: string;
  name: string;
  description: string;
  severity: LogSeverity;
  execute: (state: any) => string;
}

const EVENTS: RandomEvent[] = [
  {
    id: 'secheresse',
    name: 'Sécheresse Sévère',
    description: 'Une vague de chaleur assèche les réserves.',
    severity: LogSeverity.CRITICAL,
    execute: (state: any) => {
      let totalEauLost = 0;
      state.players.forEach((p: any) => {
        const perte = Math.floor(p.resources.eau * 0.2);
        p.resources.eau -= perte;
        totalEauLost += perte;
      });
      return `La sécheresse a détruit ${totalEauLost} unités d'eau à travers le monde.`;
    }
  },
  {
    id: 'peste',
    name: 'Épidémie',
    description: 'Une maladie foudroyante se répand.',
    severity: LogSeverity.CRITICAL,
    execute: (state: any) => {
      let totalMorts = 0;
      state.territories.forEach((t: any) => {
        if (t.habitants > 2) {
          const pertes = Math.floor(t.habitants * 0.1);
          t.habitants -= pertes;
          totalMorts += pertes;
        }
      });
      return `L'épidémie a fauché ${totalMorts} habitants.`;
    }
  },
  {
    id: 'recolte',
    name: 'Récolte Exceptionnelle',
    description: 'Les conditions climatiques ont été parfaites.',
    severity: LogSeverity.INFO,
    execute: (state: any) => {
      let totalNourriture = 0;
      state.players.forEach((p: any) => {
        p.resources.nourriture += 30;
        totalNourriture += 30;
      });
      return `Les greniers débordent ! (+30 nourriture pour tous)`;
    }
  },
  {
    id: 'tresor',
    name: 'Filon d\'Or',
    description: 'De nouveaux filons ont été découverts dans les montagnes.',
    severity: LogSeverity.INFO,
    execute: (state: any) => {
      state.players.forEach((p: any) => {
        p.resources.argent += 50;
      });
      return `L'économie est florissante (+50 or pour tous).`;
    }
  }
];

class EventSystem {
  constructor() {
    eventBus.on('turn:phase_change', (payload: { phase: TurnPhase }) => {
      if (payload.phase === TurnPhase.START) {
        this.checkForRandomEvents();
      }
    });
  }

  private checkForRandomEvents() {
    const { gameState, updateGameState } = useGameStore.getState();
    if (!gameState) return;

    const enabled = getRule('economy.randomEventsEnabled', true);
    const chance = getRule('economy.randomEventChance', 0.2);
    if (!enabled) return;

    if (Math.random() < chance) {
      const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      
      updateGameState((state) => {
        const resultMsg = event.execute(state);
        
        state.journal.push({
          id: `log_evt_${Date.now()}`,
          turn: state.currentTurn,
          phase: state.currentPhase,
          category: LogCategory.SYSTEM,
          severity: event.severity,
          message: `ÉVÉNEMENT: ${event.name}`,
          details: `${event.description} ${resultMsg}`,
          timestamp: Date.now()
        });

        return { ...state };
      });
    }
  }
}

export const eventSystem = new EventSystem();
