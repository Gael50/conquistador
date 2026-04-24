/**
 * speech-engine.js — Drop-in Web Speech API engine (vanilla JS, non-blocking)
 *
 * Usage:
 *   const engine = new SpeechEngine({ lang: 'fr-FR', onResult, onCommand, onError });
 *   engine.start();
 *   engine.stop();
 *
 * Customize PHONETIC_MAP, CATEGORIES, BRANDS for your project vocabulary.
 * Replace `fetchAiParse` endpoint with your actual AI backend route.
 */

// ── 1. Phonetic normalization map (extend per project) ────────────────────────
const PHONETIC_MAP = {
  'pe en i': 'PNY', 'pe en y': 'PNY', 'pénaille': 'PNY',
  'ache pé': 'HP',  'hache pé': 'HP',
  'assus': 'ASUS',  'azus': 'ASUS', 'aisus': 'ASUS',
  'guiga baite': 'Gigabyte', 'guiga bite': 'Gigabyte',
  'corserre': 'Corsair',
  'ti pi link': 'TP-Link', 'tipélink': 'TP-Link',
  'bi quiet': 'be quiet',
  'noctouwa': 'Noctua',
  'king ston': 'Kingston', 'king stone': 'Kingston',
  'carte mere': 'Carte-mère', 'carte mère': 'Carte-mère',
  'clef usb': 'Clé USB', 'clé usb': 'Clé USB',
  'disque dur': 'Disque Dur',
  'carte graphique': 'GPU', 'carte video': 'GPU',
  'mémoire ram': 'RAM', 'barrette': 'RAM',
};

// ── 2. Vocabulary ─────────────────────────────────────────────────────────────
const CATEGORIES = [
  'Carte-mère','RAM','SSD','HDD','GPU','CPU','Processeur',
  'Alimentation','Boîtier','Clé USB','Disque Dur','Écran',
  'Refroidissement','Câble','Imprimante','Cartouche','Toner',
];

const BRANDS = [
  'HP','ASUS','PNY','Kingston','Samsung','Seagate','Western Digital',
  'Crucial','Corsair','Gigabyte','MSI','Intel','AMD','NVIDIA',
  'Noctua','be quiet','TP-Link','Logitech','Microsoft',
];

// ── 3. Compiled regexes ───────────────────────────────────────────────────────
const _esc  = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CAT_RE   = new RegExp('\\b(' + CATEGORIES.map(_esc).join('|') + ')\\b', 'i');
const BRAND_RE = new RegExp('\\b(' + BRANDS.map(_esc).join('|') + ')\\b', 'i');
const STOCK_RE = /\b(\d+)\s*(?:en\s*stock|stock|unités?|exemplaires?|pièces?)\b|\bstock\s+(\d+)\b/i;
const QTY_RE   = /\b(\d+)\s*(?:go|to|mo|mhz|ghz|w\b|watts?|mm|cm|pouces?)/i;

// Command patterns
const CMD = {
  clear_queue:  /\b(effac[aeiez]{0,3}r?|vid[ée]r?z?|supprimer?|annuler?|clear|reset|raz)\b.{0,30}\b(liste|file|attente|produits?|queue|tout)\b/i,
  new_product:  /\b(nouveau produit|nouvel article|ajouter? (?:un )?produit|nouveau stock|start)\b/i,
  stop:         /\b(stop|arrêt(?:er)?|fin|terminer?|fermer? le micro)\b/i,
  validate:     /\b(valider?|confirmer?|ajouter? (?:à la )?(?:liste|file)|ok|envoyer?)\b/i,
};

// ── 4. Normalization ──────────────────────────────────────────────────────────
function norm(raw) {
  let s = raw.toLowerCase().trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const keys = Object.keys(PHONETIC_MAP).sort((a, b) => b.length - a.length);
  for (const v of keys) {
    s = s.replace(new RegExp('\\b' + _esc(v) + '\\b', 'gi'), PHONETIC_MAP[v]);
  }
  return s;
}

// ── 5. Synchronous rule-based parser ─────────────────────────────────────────
function parseSync(raw) {
  const fn  = norm(raw);
  const out = { categorie: null, marque: null, reference: null, stock: null, commentaire: null };

  const catM = fn.match(CAT_RE);
  if (catM) out.categorie = catM[1];

  const brandStart = fn.match(/^(?:la\s+)?(?:marque|fabricant)\s+(\S[\w\s-]{0,20}?)(?:\s|$)/i);
  const brandDe    = fn.match(/\bde\s+(?:marque|fabricant)\s+(\S[\w\s-]{0,20}?)(?:\s|$)/i);
  const brandAuto  = fn.match(BRAND_RE);

  if      (brandStart) out.marque = brandStart[1].trim();
  else if (brandDe)    out.marque = brandDe[1].trim();
  else if (brandAuto)  out.marque = brandAuto[1].trim();

  const stockM = fn.match(STOCK_RE);
  if (stockM) {
    out.stock = parseInt(stockM[1] || stockM[2], 10);
  } else {
    const nums = fn.match(/\b(\d+)\b/g);
    if (nums) out.stock = parseInt(nums[nums.length - 1], 10);
  }

  const qtyM  = fn.match(QTY_RE);
  const parts = [out.marque, out.categorie, qtyM ? qtyM[0] : null].filter(Boolean);
  if (parts.length) out.reference = parts.join(' ');

  return out;
}

// ── 6. Confidence score ───────────────────────────────────────────────────────
function score(p) {
  let c = 0;
  if (p.categorie)     c += 40;
  if (p.marque)        c += 30;
  if (p.stock != null) c += 20;
  if (p.reference)     c += 10;
  return c;
}

// ── 7. AI enrichment (async, non-blocking) ────────────────────────────────────
async function fetchAiParse(transcript) {
  try {
    const res = await fetch('/api/voice/ai-parse', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ transcript }),
      signal:  AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

function merge(rules, ai) {
  if (!ai) return rules;
  const out = { ...rules };
  for (const k of ['categorie', 'marque', 'reference', 'stock', 'commentaire']) {
    if ((out[k] == null || out[k] === '') && ai[k] != null && ai[k] !== '') {
      out[k] = ai[k];
    }
  }
  return out;
}

// ── 8. SpeechEngine class ─────────────────────────────────────────────────────
class SpeechEngine {
  /**
   * @param {object} options
   * @param {string}   options.lang           BCP-47 tag, default 'fr-FR'
   * @param {function} options.onResult       (parsed, confidence) → called twice: sync then AI-enriched
   * @param {function} options.onCommand      (commandName) → 'clear_queue' | 'new_product' | 'stop' | 'validate'
   * @param {function} options.onInterim      (text) → called with partial transcripts
   * @param {function} options.onError        (errorCode, message)
   * @param {function} options.onStateChange  ('idle' | 'listening' | 'stopping')
   * @param {boolean}  options.continuous     Default true
   * @param {boolean}  options.useAI          Enable Gemini enrichment, default true
   */
  constructor(options = {}) {
    this.lang            = options.lang           ?? 'fr-FR';
    this.onResult        = options.onResult        ?? (() => {});
    this.onCommand       = options.onCommand       ?? (() => {});
    this.onInterim       = options.onInterim       ?? (() => {});
    this.onError         = options.onError         ?? (() => {});
    this.onStateChange   = options.onStateChange   ?? (() => {});
    this.continuous      = options.continuous      ?? true;
    this.useAI           = options.useAI           ?? true;
    this._state          = 'idle';
    this._keepListening  = false;
    this._restartCount   = 0;
    this._debounceTimer  = null;
    this._rec            = null;
    this._init();
  }

  // ── Private ─────────────────────────────────────────────────────────────────

  _init() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { this.onError('not-supported', 'Web Speech API non disponible.'); return; }

    this._rec                = new SR();
    this._rec.lang           = this.lang;
    this._rec.continuous     = this.continuous;
    this._rec.interimResults = true;
    this._rec.maxAlternatives = 1;

    this._rec.onstart  = () => { this._restartCount = 0; this._setState('listening'); };
    this._rec.onend    = () => { this._setState('idle'); this._scheduleRestart(); };
    this._rec.onerror  = (e) => { this._handleError(e); };
    this._rec.onresult = (e) => { this._handleResult(e); };
  }

  _setState(s) {
    this._state = s;
    this.onStateChange(s);
  }

  _handleError(e) {
    this._setState('idle');
    const MSGS = {
      'not-allowed':         'Microphone refusé — vérifiez les permissions.',
      'audio-capture':       'Aucun micro détecté.',
      'network':             'Erreur réseau.',
      'service-not-allowed': 'Service vocal non disponible (HTTPS requis).',
      'language-not-supported': `Langue "${this.lang}" non supportée.`,
    };
    const silent = ['no-speech', 'aborted'];
    if (!silent.includes(e.error)) this.onError(e.error, MSGS[e.error] ?? `Erreur micro: ${e.error}`);
    this._scheduleRestart();
  }

  _handleResult(event) {
    let interim = '', final = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0].transcript;
      if (event.results[i].isFinal) final += t;
      else interim += t;
    }

    if (interim) this.onInterim(interim);

    if (final) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = setTimeout(() => this._process(final), 300);
    }
  }

  async _process(transcript) {
    const fn = norm(transcript);

    // 1. Check for commands first
    for (const [name, re] of Object.entries(CMD)) {
      if (re.test(fn)) { this.onCommand(name); return; }
    }

    // 2. Sync parse → immediate result
    const syncParsed = parseSync(transcript);
    this.onResult(syncParsed, score(syncParsed));

    // 3. AI enrichment → async result (non-blocking)
    if (this.useAI) {
      const ai = await fetchAiParse(transcript);
      if (ai) {
        const merged = merge(syncParsed, ai);
        this.onResult(merged, score(merged));
      }
    }
  }

  _scheduleRestart() {
    if (!this._keepListening || this._state !== 'idle') return;
    const delay = Math.min(300 * (this._restartCount + 1), 3000);
    setTimeout(() => { this._restartCount++; this.start(true); }, delay);
  }

  // ── Public API ───────────────────────────────────────────────────────────────

  start(internal = false) {
    if (!this._rec) return;
    if (this._state !== 'idle') return;
    if (!internal) this._keepListening = true;
    this._setState('listening');
    try { this._rec.start(); } catch (e) { this._setState('idle'); }
  }

  stop() {
    if (!this._rec) return;
    this._keepListening = false;
    if (this._state !== 'listening') return;
    this._setState('stopping');
    this._rec.stop();
  }

  toggle() {
    if (this._state === 'idle') this.start();
    else this.stop();
  }

  get state() { return this._state; }
  get isListening() { return this._state === 'listening'; }
}

// ── Export ────────────────────────────────────────────────────────────────────
// CommonJS:  module.exports = { SpeechEngine, parseSync, norm, score, PHONETIC_MAP };
// ESM:       export { SpeechEngine, parseSync, norm, score, PHONETIC_MAP };
// Browser:   window.SpeechEngine = SpeechEngine;
if (typeof window !== 'undefined') window.SpeechEngine = SpeechEngine;
