import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Settings, Info, Trophy, Sword, Users, Globe, Shield, Sparkles, Map as MapIcon, Palette, HelpCircle, Settings2, BookOpen, X as CloseIcon } from 'lucide-react';
import { THEMES } from '../data/themes';
import { FACTIONS } from '../data/factions';
import RulesModal from '../components/game/modals/RulesModal';
import { useGameStore } from '../stores/gameStore';

const THEME_STORAGE_KEY = 'conquistador_theme_pref';

export default function Home() {
  const navigate = useNavigate();
  const [rulesOpen, setRulesOpen] = useState(false);

  const [themeId, setThemeId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'medieval';
    return window.localStorage.getItem(THEME_STORAGE_KEY) || 'medieval';
  });

  useEffect(() => {
    try { window.localStorage.setItem(THEME_STORAGE_KEY, themeId); } catch { /* ignore */ }
  }, [themeId]);

  const theme = THEMES[themeId] || THEMES.medieval;
  const factions = Object.values(FACTIONS);

  // Theme-based accent color per theme id
  const accent: Record<string, { primary: string; from: string; via: string; to: string; glow: string }> = {
    medieval: { primary: '#d4af37', from: 'from-amber-100', via: 'via-amber-500', to: 'to-amber-900', glow: 'rgba(245,158,11,0.35)' },
    futuristic: { primary: '#22d3ee', from: 'from-cyan-100', via: 'via-cyan-400', to: 'to-cyan-900', glow: 'rgba(34,211,238,0.35)' },
    apocalyptic: { primary: '#ef4444', from: 'from-red-100', via: 'via-red-500', to: 'to-red-900', glow: 'rgba(239,68,68,0.35)' },
    space: { primary: '#a78bfa', from: 'from-violet-100', via: 'via-violet-400', to: 'to-violet-900', glow: 'rgba(167,139,250,0.35)' },
  };
  const acc = accent[themeId] || accent.medieval;

  return (
    <div className="relative w-screen min-h-screen overflow-y-auto bg-zinc-950 font-sans text-zinc-100 flex flex-col items-center">
      {/* Theme-aware backdrop */}
      <div className="fixed inset-0 z-0">
        {theme.assets.backgroundTexture && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 transition-opacity duration-700"
            style={{ backgroundImage: `url(${theme.assets.backgroundTexture})`, filter: 'saturate(0.7) contrast(1.05)' }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/90 via-zinc-950/85 to-zinc-950" />
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: `radial-gradient(circle at 2px 2px, ${acc.primary} 1px, transparent 0)`, backgroundSize: '40px 40px' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center max-w-6xl w-full px-6 py-10 space-y-10">

        {/* Logo — agrandi et coloré */}
        <div className="text-center space-y-4 animate-in fade-in zoom-in duration-1000 pt-8">
          <div className="flex justify-center items-center space-x-4 opacity-90">
            <Sword className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: acc.primary }} />
            <span className="font-bold uppercase tracking-[0.45em] text-sm sm:text-base" style={{ color: acc.primary }}>
              Stratégie · Conquête · Domination
            </span>
            <Sword className="w-7 h-7 sm:w-8 sm:h-8 transform scale-x-[-1]" style={{ color: acc.primary }} />
          </div>
          <h1
            className={`text-[clamp(3.5rem,10vw,8.5rem)] font-black tracking-tighter leading-[0.9] text-transparent bg-clip-text bg-gradient-to-b ${acc.from} ${acc.via} ${acc.to} drop-shadow-2xl`}
            style={{ textShadow: `0 0 60px ${acc.glow}` }}
          >
            CONQUISTADOR
          </h1>
          <div className="flex items-center justify-center space-x-3">
            <div className="h-[2px] w-20" style={{ background: `linear-gradient(to right, transparent, ${acc.primary})` }} />
            <span className="text-xs font-black uppercase tracking-[0.35em]" style={{ color: acc.primary }}>Beta v0.9.7</span>
            <div className="h-[2px] w-20" style={{ background: `linear-gradient(to left, transparent, ${acc.primary})` }} />
          </div>
          <p className="text-base sm:text-lg text-zinc-300 italic max-w-2xl mx-auto mt-4 leading-relaxed font-serif">
            Un jeu de stratégie au tour par tour asymétrique à <span className="font-black" style={{ color: acc.primary }}>5 factions</span>.
            Forgez une alliance ou trahissez pour régner sur le continent.
          </p>
        </div>

        {/* Theme picker row */}
        <div className="w-full flex flex-col items-center space-y-2 animate-in fade-in duration-700 delay-200">
          <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-zinc-500">
            <Palette className="w-3 h-3" />
            <span>Ambiance</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {Object.values(THEMES).map(t => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-all
                    ${active
                      ? 'text-white border-[color:var(--home-accent)] bg-[color:var(--home-accent)]/20 shadow-lg'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'}`}
                  style={{ ['--home-accent' as any]: acc.primary }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode quick-picker : solo / multi lobby / hotseat (inline) */}
        <div className="w-full max-w-4xl animate-in slide-in-from-bottom-8 duration-700 delay-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ModeCard
              icon={<Sword className="w-8 h-8" />}
              title="Solo"
              subtitle="1 joueur + IA"
              description="Affrontez 4 factions IA."
              acc={acc.primary}
              onClick={() => navigate('/config/solo')}
              primary
            />
            <ModeCard
              icon={<Users className="w-8 h-8" />}
              title="Hotseat"
              subtitle="Local — même écran"
              description="Jusqu'à 5 humains à tour de rôle."
              acc={acc.primary}
              onClick={() => navigate('/config/solo?mode=hotseat')}
            />
            <ModeCard
              icon={<Globe className="w-8 h-8" />}
              title="Multijoueur"
              subtitle="LAN / En ligne"
              description="Créez ou rejoignez un salon."
              acc={acc.primary}
              onClick={() => navigate('/lobby')}
            />
          </div>
        </div>

        {/* Secondary actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-2xl animate-in fade-in duration-700 delay-500">
          <SmallBtn icon={<MapIcon className="w-4 h-4" />} label="Éditeur Carte" onClick={() => navigate('/editor/territories')} />
          <SmallBtn icon={<Settings className="w-4 h-4" />} label="Éditeur HUD" onClick={() => navigate('/editor')} />
          <SmallBtn icon={<Settings2 className="w-4 h-4" />} label="Règles" onClick={() => setRulesOpen(true)} />
          <SmallBtn icon={<BookOpen className="w-4 h-4" />} label="Tutoriel" onClick={() => alert('Le tutoriel s\'affiche automatiquement lors de votre première partie.')} />
          <SmallBtn icon={<Info className="w-4 h-4" />} label="Crédits" onClick={() => alert('Conquistador (Beta) — Développé par DeepMind Labs.')} />
        </div>

        {/* Info strip : modes + règles */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-1000 delay-500">
          <InfoCard
            title="Modes de jeu"
            icon={<Users className="w-4 h-4" style={{ color: acc.primary }} />}
            items={[
              'Solo vs IA (Easy → Nightmare)',
              'Hotseat local (même écran)',
              'LAN / Hamachi',
              'En ligne hébergé',
            ]}
          />
          <InfoCard
            title="Règles clés"
            icon={<Sword className="w-4 h-4" style={{ color: acc.primary }} />}
            items={[
              'Tour par tour, 5 factions',
              '1 combat max par tour',
              'Victoire : domination ou survie',
              '6 phases : Prép / Prod / Conso / Action / Rés / Fin',
            ]}
          />
          <InfoCard
            title="Ambiance tactique"
            icon={<MapIcon className="w-4 h-4" style={{ color: acc.primary }} />}
            items={[
              `${Object.keys(THEMES).length} thèmes visuels`,
              '20 territoires interconnectés',
              '6 bâtiments, 6 cartes d\'action',
              'Pouvoirs uniques par faction',
            ]}
          />
        </div>

        {/* Factions showcase */}
        <div className="w-full animate-in fade-in duration-1000 delay-700 pb-6">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Shield className="w-4 h-4" style={{ color: acc.primary }} />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400">Les 5 Factions</h2>
            <Shield className="w-4 h-4" style={{ color: acc.primary }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {factions.map(f => (
              <div
                key={f.id}
                className="group relative p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-sm hover:border-zinc-600 transition-all"
              >
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg shrink-0" style={{ backgroundColor: f.colorPrimary }}>
                    <Shield className="w-3.5 h-3.5 text-white/80" />
                  </div>
                  <div className="flex-1 leading-tight">
                    <div className="text-[11px] font-black uppercase tracking-wider text-white truncate">{f.shortName}</div>
                    <div className="text-[8px] font-bold uppercase tracking-widest text-zinc-500">{f.power.type === 'active' ? 'Actif' : 'Passif'}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 mb-1">
                  <Sparkles className="w-3 h-3 text-zinc-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-300">{f.power.name}</span>
                </div>
                <p className="text-[10px] text-zinc-500 leading-snug line-clamp-3">{f.power.description}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Version footer */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-4 opacity-40 hover:opacity-100 transition-opacity z-20">
        <span className="text-[10px] font-bold tracking-widest uppercase">Conquistador Beta v0.9.7</span>
        <div className="w-1 h-1 rounded-full" style={{ backgroundColor: acc.primary }} />
        <span className="text-[10px] font-bold tracking-widest uppercase">© 2026 DeepMind Labs</span>
      </div>

      {/* Rules modal (local overlay) */}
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

function SmallBtn({ icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-800/60 transition-all text-zinc-400 hover:text-white"
    >
      <div>{icon}</div>
      <span className="text-xs font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

function ModeCard({ icon, title, subtitle, description, acc, onClick, primary }: {
  icon: any; title: string; subtitle: string; description: string; acc: string; onClick: () => void; primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col items-center text-center p-6 rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl
        ${primary ? 'bg-zinc-900/80 border-[color:var(--acc)]' : 'bg-zinc-900/40 border-zinc-800 hover:border-[color:var(--acc)]'}`}
      style={{ ['--acc' as any]: acc, boxShadow: primary ? `0 0 30px ${acc}33` : undefined }}
    >
      <div className="mb-3 transition-transform group-hover:scale-110" style={{ color: acc }}>
        {icon}
      </div>
      <h2 className="text-xl font-black tracking-widest uppercase text-white mb-1">{title}</h2>
      <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-3" style={{ color: acc }}>{subtitle}</div>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
      {primary && (
        <div className="mt-4 inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest" style={{ borderColor: acc, color: acc }}>
          <Play className="w-3 h-3" />
          <span>Jouer</span>
        </div>
      )}
    </button>
  );
}

function InfoCard({ title, icon, items }: { title: string; icon: any; items: string[] }) {
  return (
    <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800 backdrop-blur-sm">
      <div className="flex items-center space-x-2 mb-3">
        {icon}
        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-300">{title}</h3>
      </div>
      <ul className="space-y-1 text-[11px] text-zinc-400 font-medium leading-snug">
        {items.map((i, idx) => (
          <li key={idx} className="flex items-start space-x-2">
            <span className="text-zinc-600 mt-0.5">▸</span>
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
