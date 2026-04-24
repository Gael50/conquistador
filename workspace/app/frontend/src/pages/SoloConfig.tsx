import { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Play, Shield, Users, Map as MapIcon, Palette, Sword, Laptop, Globe, HelpCircle, Edit3, Bot, User, MinusCircle } from 'lucide-react';
import { FACTIONS } from '../data/factions';
import { THEMES, getTheme } from '../data/themes';
import { createInitialGameState } from '../core/GameState';
import { useGameStore } from '../stores/gameStore';
import { AIDifficulty, GameMode, FactionStyle } from '../models/enums';
import { FactionSlot, SlotKind } from '../models/types';
import RulesModal from '../components/game/modals/RulesModal';

const STYLE_LABELS: Record<FactionStyle, string> = {
  [FactionStyle.OFFENSIVE]: 'Offensif',
  [FactionStyle.OPPORTUNIST]: 'Opportuniste',
  [FactionStyle.ECONOMIC]: 'Économique',
  [FactionStyle.ADAPTIVE]: 'Adaptatif',
  [FactionStyle.DISRUPTIVE]: 'Disruptif',
};

export default function SoloConfig() {
  const navigate = useNavigate();
  const location = useLocation();
  const setGameState = useGameStore(s => s.setGameState);

  // Accept ?mode=hotseat via URL to pre-select hotseat from the Home shortcut
  const initialMode = useMemo<GameMode>(() => {
    const params = new URLSearchParams(location.search || (location.hash.includes('?') ? '?' + location.hash.split('?')[1] : ''));
    const m = params.get('mode');
    if (m === 'hotseat') return GameMode.HOTSEAT;
    if (m === 'online') return GameMode.ONLINE;
    return GameMode.SOLO;
  }, [location]);

  const [mode, setMode] = useState<GameMode>(initialMode);
  const [difficulty, setDifficulty] = useState<AIDifficulty>(AIDifficulty.NORMAL);
  const [selectedFactionId, setSelectedFactionId] = useState<string>('lames_acier');
  const [themeId, setThemeId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'medieval';
    return window.localStorage.getItem('conquistador_theme_pref') || 'medieval';
  });
  const [rulesOpen, setRulesOpen] = useState(false);

  const factions = Object.values(FACTIONS);
  const themes = Object.values(THEMES);

  // Slot config : one slot per faction. Default = 4 factions active (1 human
  // + 3 IA), the 5th slot is empty. Keeps the match tighter and matches the
  // project default. User can still activate the 5th faction from the UI.
  const [slots, setSlots] = useState<FactionSlot[]>(() => factions.map((f, idx) => {
    const isHumanFaction = f.id === 'lames_acier';
    const isFifth = idx >= 4;
    return {
      factionId: f.id,
      kind: (isHumanFaction ? 'human' : isFifth ? 'empty' : 'ai') as SlotKind,
      name: isHumanFaction ? 'Joueur' : isFifth ? undefined : `IA ${idx}`,
    };
  }));

  // Keep slots' human assignment in sync with selectedFactionId.
  // SOLO : exactly one human (selected faction). HOTSEAT / MULTI : clicking
  // a faction card only updates the "player faction" marker but lets the
  // slot grid freely mix humans & AIs.
  const setHumanFaction = (factionId: string) => {
    setSelectedFactionId(factionId);
    if (mode === GameMode.SOLO) {
      setSlots(prev => prev.map(s => {
        if (s.factionId === factionId) return { ...s, kind: 'human' };
        if (s.kind === 'human') return { ...s, kind: 'ai' };
        return s;
      }));
    } else {
      // Ensure the target faction slot is at least human (if currently empty / AI)
      setSlots(prev => prev.map(s => s.factionId === factionId ? { ...s, kind: 'human' } : s));
    }
  };

  const cycleSlotKind = (factionId: string) => {
    setSlots(prev => prev.map(s => {
      if (s.factionId !== factionId) return s;
      const next: SlotKind = s.kind === 'human' ? 'ai' : s.kind === 'ai' ? 'empty' : 'human';
      return { ...s, kind: next };
    }));
  };

  const handleLaunch = () => {
    // Make sure at least one human in solo/hotseat. In solo mode enforce exactly one.
    let cleanSlots = slots.slice();
    if (mode === GameMode.SOLO) {
      const humans = cleanSlots.filter(s => s.kind === 'human');
      if (humans.length === 0) {
        cleanSlots = cleanSlots.map(s => s.factionId === selectedFactionId ? { ...s, kind: 'human' } : s);
      } else if (humans.length > 1) {
        const keep = selectedFactionId;
        cleanSlots = cleanSlots.map(s => (s.kind === 'human' && s.factionId !== keep) ? { ...s, kind: 'ai' } : s);
      }
    }
    const activeCount = cleanSlots.filter(s => s.kind !== 'empty').length;

    const config = {
      mode,
      difficulty,
      themeId,
      victory: { type: 'domination', value: 60 },
      // Cap at 5 — project supports 2..5 factions, default is 4.
      maxPlayers: Math.max(2, Math.min(5, activeCount)),
      mapId: 'SMALL',
      playerFactionId: selectedFactionId,
      slots: cleanSlots,
    };

    const newState = createInitialGameState(config);
    setGameState(newState);
    navigate('/game');
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-zinc-950 font-sans text-zinc-100 overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle at center, #3f3f46 1px, transparent 0)', backgroundSize: '20px 20px' }} />
      
      <div className="relative z-10 px-12 py-6 flex flex-col items-center border-b border-white/5 bg-zinc-950/50 backdrop-blur-md">
        <button 
          onClick={() => navigate('/')}
          className="absolute left-12 top-8 flex items-center space-x-2 text-zinc-500 hover:text-white transition-colors group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-bold uppercase tracking-widest">Retour</span>
        </button>
        
        <div className="flex items-center space-x-4 mb-1">
          <Sword className="w-6 h-6 text-amber-500" />
          <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600 uppercase">Préparatifs</h1>
          <Sword className="w-6 h-6 text-amber-500 transform scale-x-[-1]" />
        </div>
      </div>

      <div className="relative z-10 flex-1 grid grid-cols-12 gap-8 px-12 py-6 max-w-7xl mx-auto w-full overflow-hidden">
        
        <div className="col-span-8 flex flex-col space-y-6 overflow-y-auto pr-4 custom-scrollbar">
          
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Mode de Conquête</h3>
            <div className="grid grid-cols-2 gap-2">
              <ModeCard active={mode === GameMode.SOLO} onClick={() => setMode(GameMode.SOLO)} icon={<Users className="w-4 h-4" />} title="CAMPAGNE SOLO" />
              <ModeCard active={mode === GameMode.HOTSEAT} onClick={() => setMode(GameMode.HOTSEAT)} icon={<Users className="w-4 h-4" />} title="HOTSEAT LOCAL" />
              <ModeCard active={mode === GameMode.LAN} onClick={() => navigate('/lobby')} icon={<Laptop className="w-4 h-4" />} title="MULTI LAN" />
              <ModeCard active={mode === GameMode.ONLINE} onClick={() => navigate('/lobby')} icon={<Globe className="w-4 h-4" />} title="SERVEUR EN LIGNE" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Niveau d'Opposition</h3>
              <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-lg">
                {([AIDifficulty.EASY, AIDifficulty.NORMAL, AIDifficulty.AGGRESSIVE, AIDifficulty.NIGHTMARE] as AIDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 py-2 text-[9px] font-black tracking-widest rounded transition-all ${
                      difficulty === diff ? 'bg-amber-600 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'
                    }`}
                  >
                    {diff.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Ambiance Tactique</h3>
              <div className="grid grid-cols-2 gap-2">
                {themes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`
                      px-3 py-2 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all
                      ${themeId === t.id 
                        ? 'bg-amber-500/10 border-amber-500 text-amber-500' 
                        : 'bg-zinc-900 border-zinc-800 text-zinc-600 hover:border-zinc-600'}
                    `}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map Preview Area with ACTUAL IMAGE */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Configuration du Monde</h3>
            <div className="h-44 bg-zinc-900 border border-zinc-800 rounded-xl relative overflow-hidden flex items-center justify-center group shadow-inner">
               {/* Map Background Preview */}
               <div className="absolute inset-0 bg-cover bg-center opacity-40 grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    style={{ backgroundImage: `url(${getTheme(themeId).assets.backgroundTexture})` }} />
               
               <MapIcon className="w-12 h-12 text-white/20 relative z-10" />
               <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent z-10" />
               
               <div className="absolute bottom-4 left-6 z-20">
                 <span className="text-sm font-black text-white uppercase tracking-[0.2em] drop-shadow-lg">GRAND CONTINENT — {themeId.toUpperCase()}</span>
                 <p className="text-[9px] text-amber-500 font-black uppercase tracking-widest mt-1">Génération Aléatoire • 20 Secteurs</p>
               </div>
            </div>
          </div>

          {/* Slots : Humain / IA / Vide */}
          <div className="space-y-2">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Configuration des sièges</h3>
            <div className="grid grid-cols-5 gap-1.5">
              {slots.map(s => {
                const f = FACTIONS[s.factionId];
                const kindLabel = s.kind === 'human' ? 'Humain' : s.kind === 'ai' ? 'IA' : 'Vide';
                const kindClass = s.kind === 'human'
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                  : s.kind === 'ai'
                  ? 'bg-blue-500/15 border-blue-500/50 text-blue-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-600';
                const KindIcon = s.kind === 'human' ? User : s.kind === 'ai' ? Bot : MinusCircle;
                return (
                  <button
                    key={s.factionId}
                    onClick={() => cycleSlotKind(s.factionId)}
                    className={`flex flex-col items-center rounded-lg border p-2 transition-all ${kindClass}`}
                    title="Clic : Humain → IA → Vide"
                  >
                    <div className="w-6 h-6 rounded-full mb-1 shadow-md" style={{ backgroundColor: f.colorPrimary }} />
                    <span className="text-[9px] font-black uppercase tracking-wider leading-tight text-center">{f.shortName}</span>
                    <div className="flex items-center space-x-1 mt-1">
                      <KindIcon className="w-3 h-3" />
                      <span className="text-[8px] font-black uppercase tracking-widest">{kindLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[9px] text-zinc-500 italic">Clic pour changer : Humain → IA → Vide. En solo, un seul humain max.</p>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-white/5">
            <div className="flex space-x-6">
              <SmallAction icon={<HelpCircle className="w-4 h-4" />} label="Tutoriel" onClick={() => alert('Le tutoriel s\'active automatiquement en début de partie pour les nouveaux joueurs.')} />
              <SmallAction icon={<Edit3 className="w-4 h-4" />} label="Éditeur HUD" onClick={() => navigate('/editor')} />
              <SmallAction icon={<Sword className="w-4 h-4" />} label="Règles" onClick={() => setRulesOpen(true)} />
            </div>

            <button
              onClick={handleLaunch}
              className="px-10 py-4 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white rounded-xl font-black uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center space-x-4"
            >
              <span className="text-sm">Lancer l'Offensive</span>
              <Play className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="col-span-4 flex flex-col space-y-4 overflow-hidden">
          <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Délégation de Faction</h3>
          <div className="flex-1 bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-4 flex flex-col space-y-2 overflow-y-auto custom-scrollbar">
            {factions.map(f => {
              const selected = selectedFactionId === f.id;
              const powerTypeLabel = f.power.type === 'active' ? 'Actif' : 'Passif';
              return (
                <button
                  key={f.id}
                  onClick={() => setHumanFaction(f.id)}
                  className={`
                    flex flex-col p-4 rounded-xl border transition-all duration-300 group text-left
                    ${selected ? 'bg-amber-600/20 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'bg-zinc-950/50 border-zinc-800/50 hover:border-zinc-700'}
                  `}
                >
                  <div className="flex items-center w-full">
                    <div className="w-10 h-10 rounded-full mr-4 flex items-center justify-center shadow-lg border-2 border-white/10 shrink-0" style={{ backgroundColor: f.colorPrimary }}>
                      <Shield className="w-5 h-5 text-white/50" />
                    </div>
                    <div className="flex-1">
                      <div className={`text-xs font-black uppercase tracking-widest ${selected ? 'text-white' : 'text-zinc-400'}`}>
                        {f.name}
                      </div>
                      <div className="text-[9px] text-zinc-600 font-bold uppercase tracking-wider mt-0.5">{STYLE_LABELS[f.style] || 'Équilibré'}</div>
                    </div>
                    <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded
                      ${f.power.type === 'active'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'}`}>
                      {powerTypeLabel}
                    </span>
                  </div>

                  <div className={`mt-3 pl-14 pr-1 ${selected ? 'opacity-100' : 'opacity-60'} transition-opacity`}>
                    <div className="text-[10px] font-black text-amber-400 uppercase tracking-widest">
                      ✦ {f.power.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                      {f.power.description}
                    </div>
                    {f.power.type === 'active' && (
                      <div className="text-[9px] text-zinc-500 mt-1 font-bold uppercase tracking-wider">
                        Cooldown {f.power.cooldown} • Durée {f.power.duration}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {rulesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setRulesOpen(false)} />
          <div className="relative z-10">
            <RulesModal onClose={() => setRulesOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function ModeCard({ active, onClick, icon, title, disabled = false }: { active: boolean; onClick: () => void; icon: any; title: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center p-3 rounded-xl border transition-all duration-300
        ${active ? 'bg-amber-600/10 border-amber-500' : 'bg-zinc-900/50 border-zinc-800/50 hover:border-zinc-700'}
        ${disabled ? 'opacity-20 cursor-not-allowed' : ''}
      `}
    >
      <div className={`p-2 rounded-lg mr-3 ${active ? 'bg-amber-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-black tracking-widest uppercase ${active ? 'text-white' : 'text-zinc-500'}`}>{title}</span>
    </button>
  );
}

function SmallAction({ icon, label, onClick }: { icon: any; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center space-x-2 group">
      <div className="text-zinc-600 group-hover:text-amber-500 transition-colors">{icon}</div>
      <span className="text-[9px] font-black uppercase tracking-widest text-zinc-700 group-hover:text-zinc-400 transition-colors">{label}</span>
    </button>
  );
}
