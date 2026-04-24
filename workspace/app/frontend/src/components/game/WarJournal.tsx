import { useGameStore } from '../../stores/gameStore';
import { LogEntry } from '../../models/types';
import { LogCategory, LogSeverity } from '../../models/enums';
import { useEffect, useMemo, useRef, useState } from 'react';

type FilterMode = 'player' | 'all';

const FILTER_STORAGE_KEY = 'conquistador_journal_filter_mode';

// Messages that are pure AI internal chatter — always hidden in 'player' mode
const AI_NOISE_PATTERNS = [
  /🤖\s*L['’]IA .* réfléchit/i,
  /^L['’]IA .* réfléchit/i,
];

function isAiNoise(entry: LogEntry): boolean {
  if (entry.category === LogCategory.SYSTEM && entry.severity === LogSeverity.INFO) {
    return AI_NOISE_PATTERNS.some(rx => rx.test(entry.message));
  }
  return false;
}

// In 'player' mode, we keep only events that matter to the human :
// - All CRITICAL / WARNING / SUCCESS entries (regardless of category)
// - All combat / diplomatic / faction outcomes
// - Player's own INFO actions (recruit, build, move) when tied to current player
//   (we can't easily tell — so we keep INFO for MILITARY + FACTION but strip
//    the AI reflection spam and neutral SYSTEM chatter)
function passesPlayerFilter(entry: LogEntry): boolean {
  if (isAiNoise(entry)) return false;
  if (entry.severity === LogSeverity.CRITICAL) return true;
  if (entry.severity === LogSeverity.WARNING) return true;
  if (entry.severity === LogSeverity.SUCCESS) return true;
  // INFO : keep player-meaningful categories
  switch (entry.category) {
    case LogCategory.MILITARY:
    case LogCategory.DIPLOMATIC:
    case LogCategory.FACTION:
      return true;
    case LogCategory.ECONOMIC:
      // Keep only economic crises / production issues, not routine notices
      return /pénurie|famine|perd|critique|effondre|stock/i.test(entry.message);
    case LogCategory.SYSTEM:
    default:
      return false;
  }
}

export default function WarJournal() {
  const journal = useGameStore(s => s.gameState?.journal || []);
  const currentTurn = useGameStore(s => s.gameState?.currentTurn || 1);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<FilterMode>(() => {
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(FILTER_STORAGE_KEY);
        if (raw === 'all' || raw === 'player') return raw;
      }
    } catch { /* ignore */ }
    return 'player';
  });

  const setModeAndPersist = (next: FilterMode) => {
    setMode(next);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(FILTER_STORAGE_KEY, next);
      }
    } catch { /* ignore */ }
  };

  const visible = useMemo(() => {
    const filtered = mode === 'all' ? journal : journal.filter(passesPlayerFilter);
    return [...filtered].reverse().slice(0, 40);
  }, [journal, mode]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0; // reverse order -> newest on top
    }
  }, [visible.length]);

  const hiddenCount = journal.length - (mode === 'all' ? journal.length : journal.filter(passesPlayerFilter).length);

  return (
    <div className="w-full h-full flex font-serif overflow-hidden">

      {/* LEFT PAGE — compact header + filter toggle */}
      <div className="w-[38%] h-full flex flex-col p-[5%] pl-[8%] pt-[8%]">
        <div className="flex text-[#3e2723] items-start">
          <div
            className="font-black mr-[3%] text-[#b71c1c] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)] shrink-0"
            style={{ fontSize: 'calc(var(--hud-journal-title) * 2.4)', lineHeight: '0.9' }}
          >
            T
          </div>
          <div
            className="font-bold text-[#4e342e] leading-tight min-w-0"
            style={{ fontSize: 'var(--hud-journal-text)' }}
          >
            our {currentTurn}.<br />
            <span className="italic opacity-80">
              Les alliances se forgent, les armées se rassemblent.
            </span>
          </div>
        </div>

        {/* Filter toggle */}
        <div className="mt-auto flex flex-col gap-1">
          <div
            className="flex rounded-sm overflow-hidden border border-[#b71c1c]/30"
            style={{ fontSize: 'calc(var(--hud-journal-text) * 0.75)' }}
          >
            <button
              onClick={() => setModeAndPersist('player')}
              className={`flex-1 px-1 py-0.5 font-black uppercase tracking-wider transition-colors
                ${mode === 'player' ? 'bg-[#b71c1c] text-white' : 'text-[#5d4037] hover:bg-[#b71c1c]/10'}`}
              title="Afficher uniquement les événements importants pour le joueur"
            >
              Joueur
            </button>
            <button
              onClick={() => setModeAndPersist('all')}
              className={`flex-1 px-1 py-0.5 font-black uppercase tracking-wider transition-colors border-l border-[#b71c1c]/30
                ${mode === 'all' ? 'bg-[#b71c1c] text-white' : 'text-[#5d4037] hover:bg-[#b71c1c]/10'}`}
              title="Afficher tous les événements (y compris internes à l'IA)"
            >
              Tout
            </button>
          </div>
          {mode === 'player' && hiddenCount > 0 && (
            <span
              className="text-[#8d6e63] italic"
              style={{ fontSize: 'calc(var(--hud-journal-text) * 0.65)' }}
            >
              {hiddenCount} événement{hiddenCount > 1 ? 's' : ''} interne{hiddenCount > 1 ? 's' : ''} masqué{hiddenCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* RIGHT PAGE — full event list */}
      <div className="w-[62%] h-full flex flex-col py-[6%] pr-[8%] pl-[3%] overflow-hidden">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-[3%] pr-1"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#b71c1c #00000000' }}
        >
          <style>{`
            .wj-scroll::-webkit-scrollbar { width: 4px; }
            .wj-scroll::-webkit-scrollbar-thumb { background: rgba(183,28,28,0.5); border-radius: 2px; }
            .wj-scroll::-webkit-scrollbar-track { background: transparent; }
          `}</style>

          {visible.length === 0 ? (
            <p className="font-bold text-[#8d6e63] text-center mt-4 italic" style={{ fontSize: 'var(--hud-journal-text)' }}>
              {mode === 'player' ? 'Aucun événement majeur' : 'Aucun événement répertorié'}
            </p>
          ) : (
            visible.map((entry) => (
              <LogEntryItem key={entry.id} entry={entry} />
            ))
          )}
        </div>
      </div>

    </div>
  );
}

function LogEntryItem({ entry }: { entry: LogEntry }) {
  const getPrefix = (category: string) => {
    switch (category) {
      case 'military': return <span className="text-[#b71c1c] mr-1">⚔</span>;
      case 'economic': return <span className="text-[#f57f17] mr-1">💰</span>;
      case 'diplomatic': return <span className="text-[#0d47a1] mr-1">🛡</span>;
      case 'faction': return <span className="text-[#4a148c] mr-1">✦</span>;
      default: return <span className="text-[#5d4037] mr-1">•</span>;
    }
  };

  const severityStyle = (() => {
    switch (entry.severity) {
      case LogSeverity.CRITICAL: return 'text-[#b71c1c] font-black';
      case LogSeverity.WARNING: return 'text-[#e65100] font-black';
      case LogSeverity.SUCCESS: return 'text-[#1b5e20] font-bold';
      case LogSeverity.INFO:
      default: return 'text-[#4e342e] font-bold';
    }
  })();

  return (
    <div className="flex items-start">
      <div className="mt-[2%]" style={{ fontSize: 'calc(var(--hud-journal-text) * 0.9)' }}>
        {getPrefix(entry.category)}
      </div>
      <div className="flex-1 leading-tight">
        <p className={severityStyle} style={{ fontSize: 'var(--hud-journal-text)' }}>
          {entry.message}
        </p>
      </div>
    </div>
  );
}
