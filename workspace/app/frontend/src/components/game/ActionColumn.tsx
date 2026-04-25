import { eventBus } from '../../core/EventBus';
import { TurnPhase } from '../../models/enums';
import { useGameStore, useCurrentPlayer } from '../../stores/gameStore';
import { TurnManager } from '../../core/TurnManager';
import { Sword, Package, Handshake, Shield, Divide as Dove, SkipForward, Eye } from 'lucide-react';
import { RichTooltip } from './RichTooltip';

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
      <RichTooltip
        title="Assaut"
        category="Action militaire"
        description="Lance une attaque depuis un territoire adjacent. Sélection source + cible, calcul force × défense + saison."
        details={[
          { label: 'Coût', value: 'Aucun' },
          { label: 'Limite', value: '1 assaut par tour', color: canAttack ? 'text-emerald-300' : 'text-red-400' },
          { label: 'Statut', value: canAttack ? 'Disponible' : 'Épuisé', color: canAttack ? 'text-emerald-300' : 'text-red-400' },
        ]}
        formula="ratioFinal = (soldats × (1 + factionBonus)) ÷ (defense × (1 + terrain + fort)) + aléa + saison"
        consequences={['Conquête si victoire écrasante/décisive/coûteuse + défenseur vaincu', 'Pertes attaquant 10-60 % selon ratio', 'Trahison si traité de paix actif']}
        blockReason={!canAttack ? 'Vous avez déjà lancé un assaut ce tour.' : undefined}
        tip="Attaquez depuis un territoire avec beaucoup de soldats vers un voisin affaibli."
      >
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
      </RichTooltip>
      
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

      <RichTooltip
        title="Renseignement"
        category="Opérations spéciales"
        description="Centre d'espionnage, reconnaissance, sabotage, contre-espionnage et infiltration."
        details={[
          { label: 'Espionnage', value: '40 or', color: 'text-purple-300' },
          { label: 'Reconnaissance', value: '20 or', color: 'text-sky-300' },
          { label: 'Sabotage', value: '80 or', color: 'text-amber-300' },
          { label: 'Contre-esp.', value: '30 or', color: 'text-emerald-300' },
          { label: 'Infiltration', value: '60 or', color: 'text-fuchsia-300' },
        ]}
        consequences={['Les résultats s\'affichent dans une popup persistante (fermeture manuelle).', 'Peuvent déclencher une riposte diplomatique.', 'Contre-espionnage bloque l\'espionnage adverse 2 tours.']}
        tip="Infiltrez les factions rivales pour fragiliser leurs traités sans déclarer la guerre."
      >
        <div style={getZoneStyle('action_renseignement')} className="pointer-events-auto">
          <ActionSlot
            title="RENSEIGNEMENT"
            icon={<Eye style={{ width: 'var(--icon-md)', height: 'var(--icon-md)' }} className="text-[#d4af37]" />}
            desc="Espionnage, recon, sabotage, infiltration"
            onClick={() => handleCardClick('cessez_le_feu')}
            disabled={!isActionPhase}
            // Only the modern key controls visibility ; the legacy
            // `action_paix` may still be present as an alias but its
            // `invisible: true` flag must NOT propagate to the new module
            // (it was set inadvertently by users before the rename).
            invisible={isZoneInvisible('action_renseignement')}
          />
        </div>
      </RichTooltip>
      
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
