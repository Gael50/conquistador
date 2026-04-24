import { useMemo, useState } from 'react';
import { useGameStore } from '../../../stores/gameStore';
import { RULES_CATALOG, useRulesStore, RuleDef, RULE_PRESETS, RulePresetId } from '../../../stores/rulesStore';
import { X, Settings2, RotateCcw, Sparkles } from 'lucide-react';

interface RulesModalProps {
  onClose?: () => void;
}

const CATEGORY_LABELS: Record<RuleDef['category'], string> = {
  victory: 'Victoire',
  combat: 'Combat',
  economy: 'Économie',
  diplomacy: 'Diplomatie',
  ai: 'Intelligence artificielle',
  misc: 'Divers',
};

const CATEGORY_ORDER: RuleDef['category'][] = ['victory', 'combat', 'economy', 'diplomacy', 'ai', 'misc'];

export default function RulesModal({ onClose }: RulesModalProps = {}) {
  const closeModalStore = useGameStore(s => s.closeModal);
  const closeModal = onClose || closeModalStore;
  const rules = useRulesStore(s => s.rules);
  const setRule = useRulesStore(s => s.set);
  const resetRules = useRulesStore(s => s.reset);
  const applyPreset = useRulesStore(s => s.applyPreset);
  const [category, setCategory] = useState<RuleDef['category']>('victory');

  const grouped = useMemo(() => {
    const g: Record<string, RuleDef[]> = {};
    RULES_CATALOG.forEach(r => {
      g[r.category] = g[r.category] || [];
      g[r.category].push(r);
    });
    return g;
  }, []);

  return (
    <div className="flex flex-col w-[720px] max-w-[95vw] max-h-[85vh] bg-zinc-950 text-white border border-amber-500/20 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex justify-between items-center p-4 bg-amber-950/20 border-b border-amber-500/20">
        <div className="flex items-center space-x-2 text-amber-400">
          <Settings2 className="w-5 h-5" />
          <h2 className="font-bold tracking-widest uppercase">Règles du jeu</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={resetRules}
            title="Réinitialiser toutes les règles"
            className="flex items-center space-x-1 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-700 rounded"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Réinitialiser</span>
          </button>
          <button onClick={closeModal} className="text-zinc-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Preset selector — one-click apply curated rule sets. Hovering a
           preset surfaces its description in the title attribute ; the row
           is responsive (wraps on narrow viewports) so it never escapes
           the modal width. */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3 bg-zinc-900/40 border-b border-zinc-800">
        <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-zinc-500">
          <Sparkles className="w-3 h-3 text-amber-400" /> Presets
        </span>
        {RULE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            title={preset.description}
            onClick={() => applyPreset(preset.id as RulePresetId)}
            className="px-2 py-1 rounded border border-zinc-700 bg-zinc-950 hover:border-amber-500/60 hover:bg-amber-500/10 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:text-amber-200 transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Category tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-900/40">
        {CATEGORY_ORDER.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all border-b-2
              ${category === cat
                ? 'text-amber-400 border-amber-500'
                : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
          >
            {CATEGORY_LABELS[cat]}
            <span className="ml-2 text-zinc-600">{grouped[cat]?.length || 0}</span>
          </button>
        ))}
      </div>

      <div className="p-5 space-y-3 overflow-y-auto custom-scrollbar">
        {(grouped[category] || []).map(rule => {
          const value = rules[rule.id] ?? rule.defaultValue;
          return (
            <div
              key={rule.id}
              className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-4">
                  <div className="text-sm font-bold text-white">{rule.label}</div>
                  <div className="text-[11px] text-zinc-500 leading-snug mt-1">{rule.description}</div>
                </div>
                <div className="shrink-0">
                  {rule.kind === 'bool' ? (
                    <button
                      onClick={() => setRule(rule.id, !value)}
                      className={`relative w-12 h-6 rounded-full transition-colors
                        ${value ? 'bg-amber-500' : 'bg-zinc-700'}`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all
                        ${value ? 'left-6' : 'left-0.5'}`} />
                    </button>
                  ) : (
                    <input
                      type="number"
                      value={value as number}
                      min={rule.min}
                      max={rule.max}
                      step={rule.step}
                      onChange={e => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) setRule(rule.id, v);
                      }}
                      className="w-20 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-white text-right focus:outline-none focus:border-amber-500"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-zinc-800 bg-zinc-900/30 text-[10px] text-zinc-500 italic">
        Les règles sont sauvegardées localement. Elles s'appliquent au prochain tour / calcul du moteur.
      </div>
    </div>
  );
}
