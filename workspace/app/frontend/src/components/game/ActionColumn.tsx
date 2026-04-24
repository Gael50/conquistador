import { eventBus } from '../../core/EventBus';
import { TurnPhase } from '../../models/enums';
import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { TurnManager } from '../../core/TurnManager';
import { Sword, Package, Handshake, Shield, Divide as Dove, SkipForward, Eye } from 'lucide-react';

export default function ActionColumn({ getZoneStyle, isZoneInvisible }: { getZoneStyle: (zoneName: string) => React.CSSProperties, isZoneInvisible: (zoneName: string) => boolean }) {
  const gameState = useGameStore(s => s.gameState);
  const player = useCurrentPlayer();
  const openModal = useGameStore(s => s.openModal);

  if (!gameState || !player) return null;

  const isActionPhase = gameState.currentPhase === TurnPhase.ACTION;
  const canAttack = isActionPhase && player.turnState.assaultsUsed < 1;

  const handleCardClick = (cardId: string) => {
    if (!isActionPhase) return;
    switch (cardId) {
      case 'assaut': if (canAttack) openModal('combat'); break;
      case 'production': openModal('production'); break;
      case 'echange': openModal('diplomacy', { tab: 'exchange' }); break;
      case 'alliance': openModal('relations', {}); break;
      case 'cessez_le_feu': openModal('intelligence', { tab: 'espionage' }); break;
      default: console.log(`Action ${cardId} non implémentée`);
    }
  };

  return (
    <>
      <div style={getZoneStyle('action_assaut')} className="pointer-events-auto">
        <ActionSlot 
          title="ASSAUT" 
          icon={<Sword style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />} 
          desc="+10 soldats lors d'une attaque" 
          onClick={() => handleCardClick('assaut')} 
          disabled={!canAttack} 
          invisible={isZoneInvisible('action_assaut')}
        />
      </div>
      
      <div style={getZoneStyle('action_production')} className="pointer-events-auto">
        <ActionSlot 
          title="PRODUCTION" 
          icon={<Package style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />} 
          desc="Générer des ressources supplémentaires" 
          onClick={() => handleCardClick('production')} 
          disabled={!isActionPhase} 
          invisible={isZoneInvisible('action_production')}
        />
      </div>
      
      <div style={getZoneStyle('action_echange')} className="pointer-events-auto">
        <ActionSlot 
          title="ÉCHANGE" 
          icon={<Handshake style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />} 
          desc="Échanger des ressources" 
          onClick={() => handleCardClick('echange')} 
          disabled={!isActionPhase} 
          invisible={isZoneInvisible('action_echange')}
        />
      </div>
      
      <div style={getZoneStyle('action_alliance')} className="pointer-events-auto">
        <ActionSlot
          title="RELATIONS"
          icon={<Handshake style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />}
          desc="Diplomatie, alliance, paix, rupture"
          onClick={() => handleCardClick('alliance')}
          disabled={!isActionPhase}
          invisible={isZoneInvisible('action_alliance')}
        />
      </div>

      <div style={getZoneStyle('action_paix')} className="pointer-events-auto">
        <ActionSlot
          title="RENSEIGNEMENT"
          icon={<Eye style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />}
          desc="Espionnage, recon, sabotage, infiltration"
          onClick={() => handleCardClick('cessez_le_feu')}
          disabled={!isActionPhase}
          invisible={isZoneInvisible('action_paix')}
        />
      </div>
      
      <div style={getZoneStyle('action_fin_tour')} className="pointer-events-auto">
        <ActionSlot 
          title="FIN DU TOUR" 
          icon={<SkipForward style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />} 
          desc="Terminer votre tour" 
          onClick={() => TurnManager.endPlayerActionPhase()} 
          disabled={!isActionPhase} 
          invisible={isZoneInvisible('action_fin_tour')}
        />
      </div>
    </>
  );
}

function ActionSlot({ title, icon, desc, onClick, disabled, invisible }: { title: string; icon: any; desc: string; onClick: () => void; disabled: boolean; invisible?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full h-full flex flex-col items-center justify-center
        transition-all duration-300 rounded-lg outline-none
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${!invisible && !disabled ? 'hover:bg-white/10 hover:shadow-[inset_0_0_20px_rgba(255,255,255,0.2)]' : ''}
      `}
      style={{ padding: invisible ? 0 : 'var(--card-padding-y) var(--card-padding-x)' }}
    >
      <div className={`flex flex-col items-center justify-center transition-opacity duration-300 ${invisible ? 'opacity-0' : (disabled ? 'opacity-40' : 'opacity-100')}`}>
      <span 
        className="font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
        style={{ 
          fontSize: 'var(--text-lg)', 
          letterSpacing: 'var(--tracking-wider)', 
          lineHeight: 'var(--leading-tight)' 
        }}
      >
        {title}
      </span>
      
      <div className="opacity-90 drop-shadow-md my-[0.8vh]">
        {icon}
      </div>
      
        <span 
          className="font-bold text-gray-300 drop-shadow-[0_1px_1px_rgba(0,0,0,1)] text-center"
          style={{ 
            fontSize: 'var(--text-tiny)', 
            lineHeight: 'var(--leading-snug)',
            letterSpacing: 'var(--tracking-normal)'
          }}
        >
          {desc}
        </span>
      </div>
    </button>
  );
}
