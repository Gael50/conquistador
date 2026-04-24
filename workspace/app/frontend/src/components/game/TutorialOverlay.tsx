import { useTutorialStore, TUTORIAL_STEPS } from '../../stores/tutorialStore';
import { ChevronRight, ChevronLeft, X, Lightbulb } from 'lucide-react';

export default function TutorialOverlay() {
  const { isActive, currentStepIndex, nextStep, prevStep, stopTutorial } = useTutorialStore();

  if (!isActive) return null;

  const step = TUTORIAL_STEPS[currentStepIndex];
  const isLast = currentStepIndex === TUTORIAL_STEPS.length - 1;
  const isFirst = currentStepIndex === 0;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* Dimmed background with hole (simulated here with a simple backdrop for now) */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-all duration-500" />
      
      {/* Tutorial Card */}
      <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-md pointer-events-auto animate-in slide-in-from-bottom-8 duration-500">
        <div className="bg-zinc-900 border-2 border-amber-500/50 rounded-2xl shadow-2xl shadow-amber-900/20 overflow-hidden">
          <div className="bg-amber-500/10 px-6 py-3 border-b border-amber-500/20 flex justify-between items-center">
            <div className="flex items-center space-x-2 text-amber-500">
              <Lightbulb className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Guide Tactique</span>
            </div>
            <button onClick={stopTutorial} className="text-zinc-500 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="p-8 space-y-4">
            <h3 className="text-xl font-bold text-white">{step.title}</h3>
            <p className="text-zinc-300 leading-relaxed">
              {step.message}
            </p>
          </div>

          <div className="px-6 py-4 bg-zinc-950 flex justify-between items-center border-t border-zinc-800">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">
              Étape {step.id} / {TUTORIAL_STEPS.length}
            </div>
            
            <div className="flex space-x-2">
              {!isFirst && (
                <button 
                  onClick={prevStep}
                  className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              
              <button 
                onClick={isLast ? stopTutorial : nextStep}
                className="flex items-center space-x-2 px-6 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all"
              >
                <span>{isLast ? 'Compris !' : 'Suivant'}</span>
                {!isLast && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
