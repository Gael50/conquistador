import { GameConfig } from '../models/types';
import { GameMode, AIDifficulty } from '../models/enums';

export const DEFAULT_CONFIG: GameConfig = {
  mode: GameMode.SOLO,
  difficulty: AIDifficulty.NORMAL,
  themeId: 'medieval',
  victory: {
    type: 'domination',
    value: 60, // 60% of territories
  },
  maxPlayers: 5,
  mapId: 'SMALL', // 20 territories
};
