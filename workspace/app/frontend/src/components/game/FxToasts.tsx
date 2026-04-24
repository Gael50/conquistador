import { useFxStore, FxKind } from '../../stores/fxStore';

const TOAST_STYLES: Record<FxKind, { cls: string; accent: string }> = {
  combat:    { cls: 'bg-red-950/90 border-red-500/60 text-red-50',         accent: '#ef4444' },
  production:{ cls: 'bg-amber-950/90 border-amber-500/60 text-amber-50',   accent: '#f59e0b' },
  recruit:   { cls: 'bg-red-900/80 border-red-400/50 text-red-50',         accent: '#f87171' },
  build:     { cls: 'bg-amber-900/80 border-amber-400/50 text-amber-50',   accent: '#fbbf24' },
  sabotage:  { cls: 'bg-purple-950/90 border-purple-500/60 text-purple-50',accent: '#a855f7' },
  diplomacy: { cls: 'bg-blue-950/90 border-blue-500/60 text-blue-50',      accent: '#3b82f6' },
  exchange:  { cls: 'bg-emerald-950/90 border-emerald-500/60 text-emerald-50', accent: '#10b981' },
  phase:     { cls: 'bg-zinc-900/90 border-amber-500/40 text-amber-100',   accent: '#d4af37' },
};

export default function FxToasts() {
  const toasts = useFxStore(s => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div
      className="absolute z-[90] flex flex-col items-end space-y-1.5 pointer-events-none"
      style={{ top: '12%', right: '2%', maxWidth: '24%' }}
    >
      {toasts.map(t => {
        const s = TOAST_STYLES[t.kind] || TOAST_STYLES.phase;
        return (
          <div
            key={t.id}
            className={`fx-toast relative pl-4 pr-3 py-1.5 rounded-md border shadow-[0_4px_18px_rgba(0,0,0,0.55)] backdrop-blur-sm ${s.cls}`}
            style={{ fontSize: 'clamp(0.6rem, 0.75vw, 0.85rem)' }}
          >
            {/* left accent bar */}
            <span
              className="absolute left-0 top-0 bottom-0 w-1 rounded-l-md"
              style={{ background: s.accent, boxShadow: `0 0 8px ${s.accent}aa` }}
            />
            <span className="font-black uppercase tracking-widest drop-shadow">{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
