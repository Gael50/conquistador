import { useGameStore } from '../../stores/gameStore';
import CombatModal from './modals/CombatModal';
import DiplomacyModal from './modals/DiplomacyModal';
import ProductionModal from './modals/ProductionModal';
import FactionPowerModal from './modals/FactionPowerModal';
import RulesModal from './modals/RulesModal';
import RelationsModal from './modals/RelationsModal';
import IntelligenceModal from './modals/IntelligenceModal';
import GraphicsModal from './modals/GraphicsModal';
import MovementModal from './modals/MovementModal';

export default function ModalsManager() {
  const activeModal = useGameStore(s => s.activeModal);
  const closeModal = useGameStore(s => s.closeModal);

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={closeModal} />
      
      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl">
        {activeModal === 'combat' && <CombatModal />}
        {activeModal === 'diplomacy' && <DiplomacyModal />}
        {activeModal === 'production' && <ProductionModal />}
        {activeModal === 'faction_power' && <FactionPowerModal />}
        {activeModal === 'rules' && <RulesModal />}
        {activeModal === 'relations' && <RelationsModal />}
        {activeModal === 'intelligence' && <IntelligenceModal />}
        {activeModal === 'graphics' && <GraphicsModal />}
        {activeModal === 'movement' && <MovementModal />}
      </div>
    </div>
  );
}
