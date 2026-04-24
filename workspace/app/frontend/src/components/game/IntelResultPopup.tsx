import { useEffect, useState } from 'react';
import { eventBus } from '../../core/EventBus';
import { useGameStore } from '../../stores/gameStore';
import { Eye, Binoculars, Bomb, ShieldCheck, UserCheck, X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

/**
 * IntelResultPopup — persistent queue of intelligence results.
 *
 * Design :
 *   - Results are NEVER auto-closed. Player must explicitly dismiss.
 *   - If several actions fire quickly the queue grows and shows a navigator
 *     (<prev / next>) so the player reads each at their pace.
 *   - Esc closes the currently visible result (keyboard-friendly).
 *   - "Effacer tout" button clears the queue in one move.
 *   - A small badge indicates "nouveau" on the freshest unread result.
 */

type IntelKind = 'espionage' | 'recon' | 'sabotage' | 'counter' | 'infiltration';
type IntelResult = {
  id: string;
  kind: IntelKind;
  title: string;
  success: boolean;
  targetName?: string;
  factionName?: string;
  details: string[];
  cost: number;
  createdAt: number;
  read: boolean;
};

const ICONS: Record<IntelKind, JSX.Element> = {
  espionage: <Eye className="w-6 h-6 text-purple-300" />,
  recon: <Binoculars className="w-6 h-6 text-sky-300" />,
  sabotage: <Bomb className="w-6 h-6 text-amber-300" />,
  counter: <ShieldCheck className="w-6 h-6 text-emerald-300" />,
  infiltration: <UserCheck className="w-6 h-6 text-fuchsia-300" />,
};

const COSTS: Record<IntelKind, number> = {
  espionage: 40, recon: 20, sabotage: 80, counter: 30, infiltration: 60,
};

function id() { return `intel_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`; }

export default function IntelResultPopup() {
  const [queue, setQueue] = useState<IntelResult[]>([]);
  const [index, setIndex] = useState(0);
  const gameState = useGameStore(s => s.gameState);

  // Subscribe to intel results
  useEffect(() => {
    const add = (res: Omit<IntelResult, 'id' | 'createdAt' | 'read'>) => {
      const entry: IntelResult = { ...res, id: id(), createdAt: Date.now(), read: false };
      setQueue(q => [...q, entry]);
      setIndex(() => queue.length);  // show newest
    };
    const handlers: Array<[string, (p: any) => void]> = [
      ['result:intel:espionage', (p) => {
        const target = gameState?.players.find(pl => pl.id === p.targetId);
        if (!target || !gameState) return;
        const r = target.resources;
        add({
          kind: 'espionage',
          title: p.blocked ? 'Espionnage bloqué' : 'Espionnage réussi',
          success: !p.blocked,
          factionName: target.faction.name,
          details: p.blocked
            ? [`${target.faction.name} disposait d'un réseau de contre-espionnage actif.`,
               'Aucune information obtenue.',
               'Envisager une infiltration ou attendre 2 tours.']
            : [`Or ennemi : ${r.argent}`, `Eau : ${r.eau}`, `Nourriture : ${r.nourriture}`,
               `Soldats totaux : ${gameState.territories.filter(t => t.ownerId === target.id).reduce((s, t) => s + t.soldats, 0)}`,
               `Territoires : ${gameState.territories.filter(t => t.ownerId === target.id).length}`],
          cost: COSTS.espionage,
        });
      }],
      ['result:intel:recon', (p) => {
        const t = gameState?.territories.find(tt => tt.id === p.targetTerritoryId);
        if (!t) return;
        add({
          kind: 'recon',
          title: 'Reconnaissance',
          success: true,
          targetName: t.name,
          details: [
            `Soldats : ${t.soldats}`,
            `Habitants : ${t.habitants}/${t.maxHabitants}`,
            `Fermiers : ${t.fermiers}`,
            `Défense terrain : +${Math.round(t.defenseBonus * 100)}%`,
            t.buildings.length ? `Bâtiments : ${t.buildings.join(', ')}` : 'Aucun bâtiment',
            t.isCapital ? '★ Capitale' : '',
          ].filter(Boolean),
          cost: COSTS.recon,
        });
      }],
      ['result:intel:sabotage', (p) => {
        const t = gameState?.territories.find(tt => tt.id === p.targetTerritoryId);
        if (!t) return;
        add({
          kind: 'sabotage',
          title: 'Sabotage réussi',
          success: true,
          targetName: t.name,
          details: ['−30 % production pendant 2 tours', 'Le territoire est marqué sur la carte.', 'Peut provoquer une riposte diplomatique.'],
          cost: COSTS.sabotage,
        });
      }],
      ['result:intel:counter', () => {
        add({
          kind: 'counter',
          title: 'Contre-espionnage activé',
          success: true,
          details: ['Bloque la prochaine tentative d\'espionnage adverse pendant 2 tours.',
                    'N\'empêche pas infiltration ni sabotage.',
                    'Peut être cumulé en relançant l\'action.'],
          cost: COSTS.counter,
        });
      }],
      ['result:intel:infiltration', (p) => {
        const target = gameState?.players.find(pl => pl.id === p.targetId);
        add({
          kind: 'infiltration',
          title: p.success ? 'Infiltration réussie' : 'Infiltration échouée',
          success: !!p.success,
          factionName: target?.faction.name,
          details: p.success
            ? ['Un traité de la faction cible est fragilisé (−2 tours, −stabilité).',
               'La faction ne peut pas détecter l\'agent.',
               'Aucun impact sur les territoires.']
            : ['Votre agent a été repéré.',
               'Aucun effet.',
               'Le contre-espionnage adverse augmente d\'un cran.'],
          cost: COSTS.infiltration,
        });
      }],
    ];
    handlers.forEach(([ev, fn]) => eventBus.on(ev, fn));
    return () => { handlers.forEach(([ev, fn]) => eventBus.off(ev, fn)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  // Esc dismisses the visible one
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && queue.length > 0) {
        e.preventDefault();
        dismissCurrent();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, index]);

  const dismissCurrent = () => {
    setQueue(q => q.filter((_, i) => i !== index));
    setIndex(i => Math.max(0, Math.min(i, queue.length - 2)));
  };
  const clearAll = () => { setQueue([]); setIndex(0); };

  if (queue.length === 0) return null;
  const current = queue[Math.min(index, queue.length - 1)];
  if (!current) return null;

  // Mark as read when viewed
  if (!current.read) {
    setTimeout(() => setQueue(q => q.map((r, i) => i === index ? { ...r, read: true } : r)), 0);
  }

  const unreadCount = queue.filter(r => !r.read).length;

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center pointer-events-none pt-20 px-4">
      <div
        className={`pointer-events-auto bg-zinc-950/95 backdrop-blur-md border-2 rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.75)] px-5 py-4 w-full animate-in fade-in zoom-in-95 duration-200 clamp-viewport
          ${current.success ? 'border-purple-500/60' : 'border-red-500/60'}`}
        style={{ minWidth: 'min(380px, 92vw)' }}
      >
        <header className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {ICONS[current.kind]}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Renseignement</span>
                {!current.read && <span className="px-1.5 py-0.5 rounded bg-amber-500 text-black text-[9px] font-black uppercase tracking-widest">Nouveau</span>}
              </div>
              <h3 className={`text-base font-black uppercase tracking-wider ${current.success ? 'text-purple-200' : 'text-red-300'}`}>
                {current.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {queue.length > 1 && (
              <>
                <button
                  disabled={index <= 0}
                  onClick={() => setIndex(i => Math.max(0, i - 1))}
                  className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300"
                  title="Précédent"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 px-1">
                  {index + 1}/{queue.length}
                </span>
                <button
                  disabled={index >= queue.length - 1}
                  onClick={() => setIndex(i => Math.min(queue.length - 1, i + 1))}
                  className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300"
                  title="Suivant"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
            {queue.length > 1 && (
              <button onClick={clearAll} title="Effacer tout" className="p-1 rounded bg-red-950/60 hover:bg-red-900/70 text-red-300 hover:text-white">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={dismissCurrent} title="Fermer (Esc)" className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {(current.factionName || current.targetName) && (
          <div className="text-xs text-amber-300 font-bold uppercase tracking-wider mb-2">
            {current.factionName || current.targetName}
          </div>
        )}

        <ul className="space-y-1 text-sm text-zinc-200 list-disc list-inside mb-3">
          {current.details.map((d, i) => <li key={i}>{d}</li>)}
        </ul>

        <footer className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
          <span>Coût : {current.cost}💰</span>
          <span>
            {unreadCount > 0 && `${unreadCount} non lu${unreadCount > 1 ? 's' : ''} · `}
            Fermeture manuelle · Esc
          </span>
        </footer>
      </div>
    </div>
  );
}
