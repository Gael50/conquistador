import { create } from 'zustand';

export interface TutorialStep {
  id: number;
  title: string;
  message: string;
  highlightSelector?: string;
  actionRequired?: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 1,
    title: "Bienvenue, Conquistador !",
    message: "Le destin de votre faction est entre vos mains. Ce guide va vous apprendre à régner sur ce monde.",
  },
  {
    id: 2,
    title: "La Carte du Monde",
    message: "Voici vos territoires. Cliquez sur une région pour voir ses détails en bas à gauche.",
    highlightSelector: ".game-map-node",
  },
  {
    id: 3,
    title: "Vos Ressources",
    message: "L'argent, l'eau et la nourriture sont essentiels. Surveillez les compteurs en haut de l'écran.",
    highlightSelector: ".top-bar-resources",
  },
  {
    id: 4,
    title: "Production & Population",
    message: "À chaque tour, vos habitants produisent des ressources. Plus vous avez d'habitants, plus vous consommez de vivres.",
  },
  {
    id: 5,
    title: "Bâtir votre Empire",
    message: "Utilisez le panneau de territoire pour construire des fermes (nourriture) ou des camps (militaire).",
    highlightSelector: ".territory-panel-actions",
  },
  {
    id: 6,
    title: "L'Art de la Guerre",
    message: "Utilisez la carte 'Assaut' pour attaquer un voisin. La victoire dépend de votre force et d'un peu de chance.",
    highlightSelector: ".action-card-assaut",
  },
  {
    id: 7,
    title: "Fin du Tour",
    message: "Une fois vos actions terminées, cliquez sur 'Terminer le tour' pour laisser vos ennemis agir.",
    highlightSelector: ".end-turn-button",
  }
];

interface TutorialStore {
  isActive: boolean;
  currentStepIndex: number;
  startTutorial: () => void;
  stopTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
}

export const useTutorialStore = create<TutorialStore>((set) => ({
  isActive: false,
  currentStepIndex: 0,
  startTutorial: () => set({ isActive: true, currentStepIndex: 0 }),
  stopTutorial: () => set({ isActive: false }),
  nextStep: () => set((state) => ({ 
    currentStepIndex: Math.min(state.currentStepIndex + 1, TUTORIAL_STEPS.length - 1) 
  })),
  prevStep: () => set((state) => ({ 
    currentStepIndex: Math.max(state.currentStepIndex - 1, 0) 
  })),
}));
