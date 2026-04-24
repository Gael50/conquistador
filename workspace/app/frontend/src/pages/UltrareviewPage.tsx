import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, AlertTriangle, XCircle, Cog, Activity, Database, Palette, Volume2, Map as MapIcon, Shield } from 'lucide-react';
import { THEMES, getTheme } from '../data/themes';
import { FACTIONS } from '../data/factions';
import { loadThemeMapConfig } from '../data/mapConfig';
import { NetworkManager } from '../core/NetworkManager';

/**
 * Ultrareview — internal health audit of the running project. Reports on
 * route registration, theme asset integrity, localStorage overrides,
 * system singletons, multiplayer server reachability, and audio assets.
 *
 * This is the in-app complement of `/ultrareview` slash commands. It
 * surfaces problems BEFORE the user experiences them in a match.
 */

type Severity = 'ok' | 'warn' | 'error';
type Check = {
  id: string;
  category: string;
  label: string;
  severity: Severity;
  detail?: string;
};

export default function UltrareviewPage() {
  const navigate = useNavigate();
  const [checks, setChecks] = useState<Check[]>([]);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [running, setRunning] = useState(false);

  const runAudit = async () => {
    setRunning(true);
    const out: Check[] = [];

    // 1. Factions integrity
    const factionKeys = Object.keys(FACTIONS);
    out.push({
      id: 'factions_count',
      category: 'Gameplay',
      label: `Factions : ${factionKeys.length}`,
      severity: factionKeys.length === 5 ? 'ok' : 'warn',
      detail: factionKeys.length === 5 ? 'Les 5 factions canoniques sont présentes.' : `Attendu 5, trouvé ${factionKeys.length}.`,
    });

    // 2. Themes integrity
    for (const tid of Object.keys(THEMES)) {
      const t = THEMES[tid];
      const missingAssets: string[] = [];
      if (!t.assets.hudImage) missingAssets.push('hudImage');
      if (!t.assets.backgroundTexture) missingAssets.push('backgroundTexture');
      out.push({
        id: `theme_${tid}`,
        category: 'Thèmes',
        label: `Thème « ${t.name} »`,
        severity: missingAssets.length === 0 ? 'ok' : 'warn',
        detail: missingAssets.length === 0 ? 'Tous les assets clés référencés.' : `Assets manquants : ${missingAssets.join(', ')}`,
      });

      // Map config per theme
      try {
        const cfg = await loadThemeMapConfig(tid);
        out.push({
          id: `map_${tid}`,
          category: 'Thèmes',
          label: `Config territoires (${tid})`,
          severity: cfg && cfg.territories?.length ? 'ok' : 'warn',
          detail: cfg && cfg.territories?.length
            ? `${cfg.territories.length} territoires chargés.`
            : 'Aucune config trouvée — repli sur générateur par défaut.',
        });
      } catch (e: any) {
        out.push({ id: `map_${tid}`, category: 'Thèmes', label: `Config territoires (${tid})`, severity: 'error', detail: String(e) });
      }
    }

    // 3. localStorage overrides
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('conquistador_'));
      out.push({
        id: 'ls_overrides',
        category: 'Persistance',
        label: `localStorage : ${keys.length} entrées`,
        severity: 'ok',
        detail: keys.length > 0 ? keys.slice(0, 12).join(', ') + (keys.length > 12 ? '…' : '') : 'Aucune customisation locale.',
      });
    } catch { /* ignore */ }

    // 4. Image of each theme map asset — attempt HEAD fetch
    for (const tid of Object.keys(THEMES)) {
      const url = getTheme(tid).assets.backgroundTexture;
      if (!url) continue;
      try {
        const res = await fetch(url, { method: 'HEAD' });
        out.push({
          id: `asset_${tid}`,
          category: 'Assets',
          label: `Carte ${tid}`,
          severity: res.ok ? 'ok' : 'warn',
          detail: `${url} → HTTP ${res.status}`,
        });
      } catch (e) {
        out.push({
          id: `asset_${tid}`,
          category: 'Assets',
          label: `Carte ${tid}`,
          severity: 'warn',
          detail: `${url} injoignable (peut être normal sous file://).`,
        });
      }
    }

    // 5. Audio assets (common to all themes + intro + sfx)
    const audioAssets = [
      '/audio/intro/intro.mp3',
      '/audio/sfx/explosion.mp3',
    ];
    for (const url of audioAssets) {
      try {
        const res = await fetch(url, { method: 'HEAD' });
        out.push({
          id: `audio_${url}`,
          category: 'Audio',
          label: url.replace(/^\/audio\//, ''),
          severity: res.ok ? 'ok' : 'warn',
          detail: res.ok ? 'Présent' : `Manquant (HTTP ${res.status}).`,
        });
      } catch {
        out.push({
          id: `audio_${url}`,
          category: 'Audio',
          label: url.replace(/^\/audio\//, ''),
          severity: 'warn',
          detail: 'Impossible de vérifier (contexte file:// ou build sans copie).',
        });
      }
    }

    // 6. Multiplayer server
    const online = await NetworkManager.health();
    setServerOnline(online);
    out.push({
      id: 'mp_server',
      category: 'Multijoueur',
      label: 'Serveur multijoueur',
      severity: online ? 'ok' : 'warn',
      detail: online ? `En ligne (${NetworkManager.getServerUrl()})` : `Hors ligne (${NetworkManager.getServerUrl()}). Lancer "npm run server".`,
    });

    // 7. Socket.IO client
    let hasSocket = false;
    try {
      const pkg = 'socket.io-client';
      // @ts-ignore
      const mod = await import(/* @vite-ignore */ pkg).catch(() => null);
      hasSocket = !!mod?.io;
    } catch { /* ignore */ }
    out.push({
      id: 'mp_client',
      category: 'Multijoueur',
      label: 'Client Socket.IO',
      severity: hasSocket ? 'ok' : 'warn',
      detail: hasSocket ? 'Installé' : 'Optionnel — REST polling utilisé à la place.',
    });

    // 8. Browser capabilities
    out.push({
      id: 'cap_ls',
      category: 'Environnement',
      label: 'localStorage disponible',
      severity: typeof localStorage !== 'undefined' ? 'ok' : 'error',
    });
    out.push({
      id: 'cap_audio',
      category: 'Environnement',
      label: 'Audio HTML5',
      severity: typeof Audio !== 'undefined' ? 'ok' : 'error',
    });

    setChecks(out);
    setRunning(false);
  };

  useEffect(() => { runAudit(); /* eslint-disable-next-line */ }, []);

  const byCat = checks.reduce((acc, c) => {
    (acc[c.category] = acc[c.category] || []).push(c);
    return acc;
  }, {} as Record<string, Check[]>);

  const counts = checks.reduce((acc, c) => { acc[c.severity] = (acc[c.severity] || 0) + 1; return acc; }, {} as Record<Severity, number>);

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-white flex flex-col">
      <header className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-zinc-900/60 backdrop-blur">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm">
          <ChevronLeft className="w-4 h-4" /> Accueil
        </button>
        <h1 className="text-lg font-black tracking-widest uppercase text-amber-300 flex items-center gap-2">
          <Shield className="w-5 h-5" /> Ultrareview
        </h1>
        <button
          onClick={runAudit}
          disabled={running}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-black font-black text-xs uppercase tracking-widest"
        >
          <Activity className="w-3.5 h-3.5" /> {running ? 'Analyse…' : 'Relancer'}
        </button>
      </header>

      <section className="px-6 py-4 border-b border-zinc-800 bg-zinc-900/30 flex flex-wrap gap-6">
        <Stat label="OK" value={counts.ok || 0} color="text-emerald-400" icon={<CheckCircle2 className="w-4 h-4" />} />
        <Stat label="Avertissements" value={counts.warn || 0} color="text-amber-400" icon={<AlertTriangle className="w-4 h-4" />} />
        <Stat label="Erreurs" value={counts.error || 0} color="text-red-400" icon={<XCircle className="w-4 h-4" />} />
        <Stat label="Serveur MP" value={serverOnline === true ? 'En ligne' : serverOnline === false ? 'Hors ligne' : '—'} color={serverOnline === true ? 'text-emerald-400' : 'text-amber-400'} />
      </section>

      <main className="flex-1 overflow-y-auto p-6 space-y-4 max-w-5xl mx-auto w-full">
        {Object.keys(byCat).sort().map(cat => (
          <section key={cat} className="bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-hidden">
            <header className="px-4 py-2 bg-zinc-900/60 border-b border-zinc-800 flex items-center gap-2">
              {categoryIcon(cat)}
              <h2 className="text-sm font-black uppercase tracking-widest text-amber-300">{cat}</h2>
              <span className="ml-auto text-[10px] text-zinc-500">{byCat[cat].length} checks</span>
            </header>
            <ul>
              {byCat[cat].map(c => (
                <li key={c.id} className="flex items-start gap-3 px-4 py-2 border-b border-zinc-800/60 last:border-b-0">
                  <span className="mt-1">{severityIcon(c.severity)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm">{c.label}</div>
                    {c.detail && <div className="text-xs text-zinc-400 truncate" title={c.detail}>{c.detail}</div>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

function Stat({ label, value, color, icon }: { label: string; value: number | string; color: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className={color}>{icon}</span>
      <div>
        <div className={`text-xl font-black ${color}`}>{value}</div>
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{label}</div>
      </div>
    </div>
  );
}

function severityIcon(s: Severity) {
  if (s === 'ok') return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
  if (s === 'warn') return <AlertTriangle className="w-4 h-4 text-amber-400" />;
  return <XCircle className="w-4 h-4 text-red-400" />;
}

function categoryIcon(cat: string) {
  switch (cat) {
    case 'Gameplay': return <Cog className="w-4 h-4 text-amber-400" />;
    case 'Thèmes': return <Palette className="w-4 h-4 text-amber-400" />;
    case 'Persistance': return <Database className="w-4 h-4 text-amber-400" />;
    case 'Assets': return <MapIcon className="w-4 h-4 text-amber-400" />;
    case 'Audio': return <Volume2 className="w-4 h-4 text-amber-400" />;
    case 'Multijoueur': return <Activity className="w-4 h-4 text-amber-400" />;
    default: return <Cog className="w-4 h-4 text-amber-400" />;
  }
}
