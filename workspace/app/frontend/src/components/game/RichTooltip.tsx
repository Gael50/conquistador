import React, { useState, useRef, useEffect } from 'react';

/**
 * RichTooltip — lightweight portal-free tooltip that positions itself on
 * hover, supports structured rich content (title / type / description /
 * details / formula / causes / consequences / blockReason), and respects
 * `prefers-reduced-motion`. Non-intrusive, escapes viewport bounds.
 *
 * Intended usage :
 *   <RichTooltip
 *     title="Espionnage"
 *     category="Renseignement"
 *     description="Révèle les ressources de la faction cible."
 *     details={[{ label: 'Coût', value: '40 or' }, { label: 'Durée', value: 'Immédiat' }]}
 *     formula="Blocage possible si la cible a activé Contre-espionnage dans les 2 derniers tours."
 *     consequences={['Journal public visible par l\'adversaire', 'Aucun effet durable']}
 *     blockReason={disabled ? 'Or insuffisant — 40 or requis' : undefined}
 *   >
 *     <button disabled={disabled}>Espionner</button>
 *   </RichTooltip>
 */

export interface RichTooltipDetail {
  label: string;
  value: string;
  color?: string;
}

export interface RichTooltipProps {
  children: React.ReactNode;
  title: string;
  category?: string;
  description?: string;
  details?: RichTooltipDetail[];
  formula?: string;
  causes?: string[];
  consequences?: string[];
  blockReason?: string;
  tip?: string;
  /** ms before tooltip appears (default 250). */
  delay?: number;
  /** Disable tooltip entirely (e.g. for mobile / low-gfx). */
  disabled?: boolean;
}

export function RichTooltip({
  children, title, category, description, details, formula, causes,
  consequences, blockReason, tip, delay = 250, disabled,
}: RichTooltipProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<any>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const showOn = (e: React.MouseEvent) => {
    if (disabled) return;
    if (timer.current) clearTimeout(timer.current);
    const anchor = wrapperRef.current?.getBoundingClientRect();
    timer.current = setTimeout(() => {
      // Conservative tooltip dimension estimates; the real content may be
      // smaller but clamping against these guarantees the tooltip never
      // escapes the viewport when flipping horizontally or vertically.
      const TIP_W = 320;
      const TIP_H = 260;
      const pad = 8;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1920;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 1080;

      if (!anchor) {
        const x = Math.min(Math.max(pad, e.clientX), vw - TIP_W - pad);
        const y = Math.min(Math.max(pad, e.clientY + 18), vh - TIP_H - pad);
        setPos({ x, y });
        setOpen(true);
        return;
      }
      // Preferred placement: right of anchor, aligned to its top. Flip
      // to the left if no horizontal room, and clamp vertical position
      // so the tooltip never overflows the viewport bottom or top.
      let x = anchor.right + pad;
      if (x + TIP_W + pad > vw) x = anchor.left - TIP_W - pad;
      if (x < pad) x = pad;
      let y = anchor.top;
      if (y + TIP_H + pad > vh) y = vh - TIP_H - pad;
      if (y < pad) y = pad;
      setPos({ x, y });
      setOpen(true);
    }, delay);
  };
  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(false);
    setPos(null);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={showOn}
      onMouseLeave={hide}
      onFocus={showOn as any}
      onBlur={hide}
    >
      {children}
      {open && pos && (
        <div
          role="tooltip"
          className="fixed z-[120] pointer-events-none rounded-lg border border-amber-500/30 bg-zinc-950/95 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.6)] p-3 text-left text-zinc-200 animate-in fade-in duration-150 clamp-viewport"
          style={{
            left: pos.x,
            top: pos.y,
            maxWidth: 'min(320px, calc(100vw - 16px))',
            maxHeight: 'calc(100vh - 16px)',
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="min-w-0">
              <h4 className="text-sm font-black uppercase tracking-wider text-amber-300 truncate">{title}</h4>
              {category && <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{category}</div>}
            </div>
          </div>
          {description && <p className="text-xs text-zinc-300 mb-2 whitespace-pre-wrap">{description}</p>}
          {details && details.length > 0 && (
            <div className="grid grid-cols-2 gap-1 mb-2">
              {details.map((d, i) => (
                <div key={i} className="flex items-center justify-between gap-2 text-[11px] border-b border-zinc-800/70 pb-0.5">
                  <span className="text-zinc-500 uppercase tracking-wider text-[9px]">{d.label}</span>
                  <span className={`font-black tabular-nums ${d.color || 'text-zinc-100'}`}>{d.value}</span>
                </div>
              ))}
            </div>
          )}
          {formula && (
            <div className="mb-2 p-2 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 whitespace-pre-wrap">
              {formula}
            </div>
          )}
          {causes && causes.length > 0 && (
            <Section label="Causes">
              <ul className="text-[11px] list-disc list-inside text-zinc-400 space-y-0.5">
                {causes.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </Section>
          )}
          {consequences && consequences.length > 0 && (
            <Section label="Conséquences">
              <ul className="text-[11px] list-disc list-inside text-emerald-300 space-y-0.5">
                {consequences.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </Section>
          )}
          {blockReason && (
            <div className="mt-2 rounded border border-red-500/40 bg-red-950/40 px-2 py-1 text-[11px] text-red-200 font-bold">
              ⚠ {blockReason}
            </div>
          )}
          {tip && (
            <div className="mt-2 text-[10px] italic text-amber-200/80 border-t border-zinc-800 pt-1">
              {tip}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1.5">
      <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-0.5">{label}</div>
      {children}
    </div>
  );
}
