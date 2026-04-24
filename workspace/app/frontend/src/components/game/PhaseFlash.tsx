import { useFxStore } from '../../stores/fxStore';
import { TurnPhase } from '../../models/enums';

/**
 * Fullscreen coloured pulse fired on every turn-phase transition. Gives
 * the player an immediate peripheral cue (~300 ms) that the turn has
 * advanced, layered above the HUD. Colour is phase-specific so glanceable
 * even without reading the label.
 */

const PHASE_COLORS: Record<TurnPhase, string> = {
  [TurnPhase.START]:       'rgba(59,130,246,0.35)',   // blue
  [TurnPhase.PRODUCTION]:  'rgba(245,158,11,0.40)',   // amber
  [TurnPhase.CONSUMPTION]: 'rgba(217,119,6,0.35)',    // darker amber
  [TurnPhase.ACTION]:      'rgba(239,68,68,0.45)',    // red — most important
  [TurnPhase.RESOLUTION]:  'rgba(168,85,247,0.35)',   // violet
  [TurnPhase.END]:         'rgba(16,185,129,0.30)',   // emerald
};

const PHASE_LABELS: Record<TurnPhase, string> = {
  [TurnPhase.START]:       'Préparation',
  [TurnPhase.PRODUCTION]:  'Production',
  [TurnPhase.CONSUMPTION]: 'Consommation',
  [TurnPhase.ACTION]:      'Action',
  [TurnPhase.RESOLUTION]:  'Résolution',
  [TurnPhase.END]:         'Fin de tour',
};

export default function PhaseFlash() {
  const flash = useFxStore((s) => s.phaseFlash);
  if (!flash) return null;

  const color = PHASE_COLORS[flash.phase] ?? 'rgba(255,255,255,0.25)';
  const label = PHASE_LABELS[flash.phase] ?? String(flash.phase);

  return (
    <div
      key={flash.id}
      className="fixed inset-0 z-[9998] pointer-events-none flex items-center justify-center overflow-hidden"
      aria-hidden
    >
      {/* Full-viewport colour wash that fades in & out */}
      <div
        className="absolute inset-0 phase-flash-layer"
        style={{ background: `radial-gradient(ellipse at center, ${color} 0%, transparent 70%)` }}
      />
      {/* Phase name — bold, briefly visible */}
      <div className="relative text-white font-black uppercase tracking-[0.4em] text-4xl md:text-5xl drop-shadow-[0_0_20px_rgba(0,0,0,0.9)] phase-flash-label">
        {label}
      </div>
      <style>{`
        @keyframes phaseFlashLayer {
          0%   { opacity: 0; transform: scale(0.85); }
          25%  { opacity: 1; transform: scale(1.02); }
          100% { opacity: 0; transform: scale(1.08); }
        }
        @keyframes phaseFlashLabel {
          0%   { opacity: 0; transform: translateY(8px) scale(0.9); letter-spacing: 0.1em; }
          35%  { opacity: 1; transform: translateY(0) scale(1); letter-spacing: 0.4em; }
          100% { opacity: 0; transform: translateY(-8px) scale(1.04); letter-spacing: 0.6em; }
        }
        .phase-flash-layer { animation: phaseFlashLayer 450ms ease-out forwards; }
        .phase-flash-label { animation: phaseFlashLabel 450ms ease-out forwards; }
      `}</style>
    </div>
  );
}
