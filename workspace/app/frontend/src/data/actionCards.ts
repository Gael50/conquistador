import { ActionCard } from '../models/types';
import { ActionCardType } from '../models/enums';

export const ACTION_CARDS: Record<string, ActionCard> = {
  assaut: {
    id: 'assaut',
    name: 'Assaut Militaire',
    nameShort: 'Assaut',
    type: ActionCardType.OFFENSIVE,
    icon: 'sword',
    description: 'Lancez une attaque sur un territoire adjacent.',
    maxUsesPerTurn: 2,
  },
  production: {
    id: 'production',
    name: 'Boost de Production',
    nameShort: 'Production',
    type: ActionCardType.ECONOMIC,
    icon: 'hammer',
    description: 'Double la production d\'un territoire pour ce tour.',
    maxUsesPerTurn: 1,
  },
  echange: {
    id: 'echange',
    name: 'Échange Commercial',
    nameShort: 'Échange',
    type: ActionCardType.ECONOMIC,
    icon: 'coins',
    description: 'Proposez un échange de ressources à une autre faction.',
    maxUsesPerTurn: 3,
  },
  alliance: {
    id: 'alliance',
    name: 'Proposition d\'Alliance',
    nameShort: 'Alliance',
    type: ActionCardType.DIPLOMATIC,
    icon: 'handshake',
    description: 'Proposez une alliance (5 tours) à une autre faction.',
    maxUsesPerTurn: 1,
  },
  cessez_le_feu: {
    id: 'cessez_le_feu',
    name: 'Cessez-le-feu',
    nameShort: 'Paix',
    type: ActionCardType.DIPLOMATIC,
    icon: 'flag',
    description: 'Proposez un cessez-le-feu (3 tours) à une autre faction.',
    maxUsesPerTurn: 1,
  },
  construction: {
    id: 'construction',
    name: 'Construction',
    nameShort: 'Bâtir',
    type: ActionCardType.SYSTEM,
    icon: 'hammer',
    description: 'Construisez un bâtiment sur un de vos territoires.',
    maxUsesPerTurn: 2,
  },
};
