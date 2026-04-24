# Patterns — Web Speech API (vanilla JS)

## 1. Phonetic Map Template

Starter map for French hardware/tech vocabulary. Extend per project.

```js
const PHONETIC_MAP = {
  // Brands
  'pe en i':         'PNY',
  'pe en y':         'PNY',
  'pénaille':        'PNY',
  'ache pé':         'HP',
  'hache pé':        'HP',
  'assus':           'ASUS',
  'azus':            'ASUS',
  'aisus':           'ASUS',
  'guiga baite':     'Gigabyte',
  'guiga bite':      'Gigabyte',
  'guigabit':        'Gigabyte',
  'corserre':        'Corsair',
  'corsair':         'Corsair',
  'ti pi link':      'TP-Link',
  'tipélink':        'TP-Link',
  'séagate':         'Seagate',
  'western digital': 'Western Digital',
  'bi quiet':        'be quiet',
  'noctouwa':        'Noctua',
  'king ston':       'Kingston',
  'king stone':      'Kingston',
  'micro soft':      'Microsoft',
  'logitek':         'Logitech',
  'logitèque':       'Logitech',
  'intel coeur':     'Intel Core',
  'aie di':          'AMD',

  // Categories (French ASR variants)
  'carte mère':      'Carte-mère',
  'carte mere':      'Carte-mère',
  'disque dur':      'Disque Dur',
  'clé usb':         'Clé USB',
  'clef usb':        'Clé USB',
  'écran':           'Écran',
  'mémoire ram':     'RAM',
  'barrette':        'RAM',
  'processeur':      'Processeur',
  'carte graphique': 'GPU',
  'carte video':     'GPU',
  'boitier':         'Boîtier',
  'alimentation':    'Alimentation',
  'refroidissement': 'Refroidissement',
};

function norm(raw) {
  let s = raw
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');  // strip diacritics

  // Apply phonetic substitutions (longest match first)
  const keys = Object.keys(PHONETIC_MAP).sort((a, b) => b.length - a.length);
  for (const variant of keys) {
    const re = new RegExp('\\b' + variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    s = s.replace(re, PHONETIC_MAP[variant]);
  }
  return s;
}
```

---

## 2. Command Detection Pattern

Use flexible two-part matching (verb + noun) instead of exact phrases:

```js
// Clear / reset queue — matches any combo of (action verb) + (queue noun)
const CMD_CLEAR_QUEUE = /\b(effac[aeiez]{0,3}r?|vid[ée]r?z?|supprimer?|annuler?|clear|reset|raz)\b.{0,30}\b(liste|file|attente|produits?|queue|tout)\b|\b(tout\s+(?:effac|vider|supprim|annul))/i;

// Start listening / new product
const CMD_NEW_PRODUCT = /\b(nouveau produit|nouvel article|ajouter? (?:un )?produit|nouveau stock|commencer?|start)\b/i;

// Stop listening
const CMD_STOP = /\b(stop|arrêt(?:er)?|fin|terminer?|fermer? le micro|couper? le son)\b/i;

// Validate / add to queue
const CMD_VALIDATE = /\b(valider?|confirmer?|ajouter? (?:à la )?(?:liste|file)|ok|envoyer?)\b/i;

function detectCommand(fn) {
  if (CMD_CLEAR_QUEUE.test(fn)) return 'clear_queue';
  if (CMD_NEW_PRODUCT.test(fn)) return 'new_product';
  if (CMD_STOP.test(fn))        return 'stop';
  if (CMD_VALIDATE.test(fn))    return 'validate';
  return null;
}
```

---

## 3. Rule-Based Product Parser

Fast synchronous parse — no async, safe in `onresult`.

```js
// ── Vocabularies ────────────────────────────────────────────────────────────
const CATEGORIES = ['Carte-mère','RAM','SSD','HDD','GPU','CPU','Processeur',
  'Alimentation','Boîtier','Clé USB','Disque Dur','Écran','Refroidissement',
  'Câble','Imprimante','Cartouche','Toner','Souris','Clavier'];

const BRANDS = ['HP','ASUS','PNY','Kingston','Samsung','Seagate','Western Digital',
  'Crucial','Corsair','Gigabyte','MSI','ASUS','Intel','AMD','NVIDIA','Noctua',
  'be quiet','TP-Link','Logitech','Microsoft'];

// ── Helpers ──────────────────────────────────────────────────────────────────
const CAT_RE   = new RegExp('\\b(' + CATEGORIES.map(c =>
  c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'i');

const BRAND_RE = new RegExp('\\b(' + BRANDS.map(b =>
  b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'i');

const STOCK_RE = /\b(\d+)\s*(?:en\s*stock|stock|unités?|exemplaires?|pièces?)\b|\bstock\s+(\d+)\b/i;
const QTY_RE   = /\b(\d+)\s*(?:go|to|mo|mhz|ghz|w\b|watts?|mm|cm|pouces?|inch(?:es)?)/i;

// ── Parser ───────────────────────────────────────────────────────────────────
function parseSync(raw) {
  const fn = norm(raw);  // normalized, accent-free
  const result = { categorie: null, marque: null, reference: null, stock: null, commentaire: null };

  // Category
  const catM = fn.match(CAT_RE);
  if (catM) result.categorie = catM[1];

  // Brand — only at phrase start, or "de marque X", or phonetic map hit
  const brandStartM = fn.match(/^(?:la\s+)?(?:marque|fabricant|brand)\s+(\S[\w\s-]{0,20}?)(?:\s|$)/i);
  const brandDeM    = fn.match(/\bde\s+(?:marque|fabricant)\s+(\S[\w\s-]{0,20}?)(?:\s|$)/i);
  const brandAutoM  = fn.match(BRAND_RE);

  if (brandStartM) {
    result.marque = brandStartM[1].trim();
  } else if (brandDeM) {
    result.marque = brandDeM[1].trim();
  } else if (brandAutoM) {
    result.marque = brandAutoM[1].trim();
  }

  // Stock count
  const stockM = fn.match(STOCK_RE);
  if (stockM) result.stock = parseInt(stockM[1] || stockM[2], 10);

  // Fallback: last standalone number
  if (result.stock == null) {
    const nums = fn.match(/\b(\d+)\b/g);
    if (nums) result.stock = parseInt(nums[nums.length - 1], 10);
  }

  // Reference = brand + category + optional qty
  const qtyM = fn.match(QTY_RE);
  const parts = [result.marque, result.categorie, qtyM ? qtyM[0] : null].filter(Boolean);
  if (parts.length) result.reference = parts.join(' ');

  return result;
}
```

---

## 4. Debounced Interim Results

Avoid processing every interim event during continuous speech:

```js
let debounceTimer = null;

rec.onresult = (event) => {
  let interimTranscript = '';
  let finalTranscript   = '';

  for (let i = event.resultIndex; i < event.results.length; i++) {
    const t = event.results[i][0].transcript;
    if (event.results[i].isFinal) finalTranscript += t;
    else interimTranscript += t;
  }

  // Show interim immediately (fast, cheap DOM update)
  if (interimTranscript) showInterimText(interimTranscript);

  // Process final after 300 ms silence (debounce multi-segment utterances)
  if (finalTranscript) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => processTranscript(finalTranscript), 300);
  }
};
```

---

## 5. Merge Rule-Based + AI Results

AI enriches only missing fields — never overwrites confident rule-based values.

```js
function merge(rules, ai) {
  if (!ai) return rules;
  const out = { ...rules };
  for (const key of ['categorie', 'marque', 'reference', 'stock', 'commentaire']) {
    if ((out[key] == null || out[key] === '') && ai[key] != null && ai[key] !== '') {
      out[key] = ai[key];
    }
  }
  return out;
}
```

---

## 6. Confidence Score

```js
function score(parsed) {
  let c = 0;
  if (parsed.categorie)      c += 40;
  if (parsed.marque)         c += 30;
  if (parsed.stock != null)  c += 20;
  if (parsed.reference)      c += 10;
  return c;   // 0 – 100
}
```

Color guide: `< 40` → red, `40–69` → orange, `≥ 70` → green.

---

## 7. Permission-First Pattern

Request mic permission before showing the "Start" button:

```js
async function requestMicPermission() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());  // release immediately
    return true;
  } catch (e) {
    if (e.name === 'NotAllowedError') showError('Accès micro refusé.');
    else if (e.name === 'NotFoundError') showError('Aucun micro trouvé.');
    return false;
  }
}
```

---

## 8. Always-On Restart with Back-off

```js
let restartAttempts = 0;

rec.onend = () => {
  state = 'idle';
  if (!shouldKeepListening) return;
  const delay = Math.min(300 * (restartAttempts + 1), 3000);  // 300ms → 3s back-off
  setTimeout(() => { restartAttempts++; start(); }, delay);
};

rec.onstart = () => { restartAttempts = 0; };  // reset on successful start
```
