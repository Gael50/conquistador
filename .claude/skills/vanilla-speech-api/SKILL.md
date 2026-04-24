---
name: vanilla-speech-api
description: >
  Best practices for implementing Web Speech API voice recognition in pure JavaScript
  without blocking the main thread. Covers SpeechRecognition lifecycle, async/event-driven
  patterns, phonetic normalization, confidence scoring, AI enrichment, and robust error handling.
  Use when implementing or improving voice input features in vanilla JS or HTML5 applications.
---

# vanilla-speech-api

Skill for implementing Web Speech API (`SpeechRecognition`) in pure JavaScript with zero
main-thread blocking, correct lifecycle management, and production-grade robustness.

## When to Trigger

Use this skill when the task involves:
- Creating or refactoring a voice recognition feature in vanilla JS / HTML5
- Fixing bugs in SpeechRecognition (no-speech, permission denied, zombie listeners)
- Adding phonetic normalization, confidence scoring, or AI enrichment to voice input
- Ensuring voice processing never freezes or delays the UI

---

## Core Rule: Never Block the Main Thread

All speech processing MUST be asynchronous and event-driven. The `onresult` callback runs
on the main thread — keep it under 1 ms of synchronous work.

```
DO    → parse transcript with pure regex / Map lookups (O(1) or O(n) short strings)
DO    → schedule heavy work with queueMicrotask() or Promise.resolve().then()
DO    → call external APIs (Gemini, etc.) with async/await inside the callback
DO NOT → use while/for loops over large datasets in onresult
DO NOT → call synchronous XHR or localStorage.setItem() in onresult
DO NOT → block with alert() / confirm() in any speech handler
```

---

## Workflow

### 1. Feature Detection & Guard

```js
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) { /* graceful degradation */ return; }
```

Always check before instantiating. See `references/api-reference.md` for browser support matrix.

### 2. Configure Once, Reuse

```js
const rec = new SR();
rec.lang            = 'fr-FR';   // or 'en-US'
rec.continuous      = true;      // keep listening between sentences
rec.interimResults  = true;      // stream partial transcripts
rec.maxAlternatives = 1;
```

Instantiate **once** at page load. Never create a new instance per utterance — it leaks
event listeners and triggers garbage-collection pauses.

### 3. Lifecycle State Machine

Track state explicitly to avoid double-start crashes:

```js
let state = 'idle'; // 'idle' | 'listening' | 'stopping'

function start() {
  if (state !== 'idle') return;
  state = 'listening';
  rec.start();
}

function stop() {
  if (state !== 'listening') return;
  state = 'stopping';
  rec.stop();            // triggers onend
}

rec.onend = () => { state = 'idle'; };
```

### 4. Non-Blocking onresult Handler

```js
rec.onresult = (event) => {
  // 1. Collect final segments only (non-blocking string concat)
  let transcript = '';
  for (let i = event.resultIndex; i < event.results.length; i++) {
    if (event.results[i].isFinal) {
      transcript += event.results[i][0].transcript;
    }
  }
  if (!transcript) return;

  // 2. Sync: fast rule-based parse (O(1) map lookups)
  const parsed = parseSync(transcript);
  renderResult(parsed);               // immediate UI feedback

  // 3. Async: AI enrichment — never awaited inline
  enrichWithAI(transcript).then(ai => {
    if (ai) renderResult(merge(parsed, ai));
  });
};
```

### 5. Error Handling (all cases)

```js
rec.onerror = (e) => {
  state = 'idle';
  const MESSAGES = {
    'not-allowed':   'Microphone refusé — vérifiez les permissions navigateur.',
    'no-speech':     null,              // silent, user just didn't speak
    'audio-capture': 'Aucun micro détecté.',
    'network':       'Erreur réseau — vérifiez la connexion.',
    'aborted':       null,              // voluntary stop, ignore
    'service-not-allowed': 'Service vocal non disponible (HTTP ?).',
  };
  const msg = MESSAGES[e.error];
  if (msg) showToast(msg, 'error');
};
```

### 6. Phonetic Normalization

Apply before any parsing to handle ASR homophones:

```js
// Load from references/patterns.md or lexique_vocal.js
const PHONETIC_MAP = { 'pé en i': 'PNY', 'ache pé': 'HP', /* … */ };

function norm(raw) {
  let s = raw.toLowerCase().trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // strip accents
  for (const [variant, canon] of Object.entries(PHONETIC_MAP)) {
    s = s.replace(new RegExp('\\b' + variant + '\\b', 'gi'), canon);
  }
  return s;
}
```

### 7. Confidence Scoring

```js
function score(parsed) {
  let c = 0;
  if (parsed.categorie) c += 40;
  if (parsed.marque)    c += 30;
  if (parsed.stock != null) c += 20;
  if (parsed.reference) c += 10;
  return c; // 0–100
}
```

### 8. AI Enrichment (async, non-blocking)

```js
async function enrichWithAI(transcript) {
  try {
    const res = await fetch('/api/voice/ai-parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
      signal: AbortSignal.timeout(8000),   // never hang forever
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }   // timeout or network error → silent fallback
}
```

Always use `AbortSignal.timeout()` so a slow API never freezes the UI.

### 9. Restart on Unexpected End (optional)

For always-on mic mode:

```js
rec.onend = () => {
  state = 'idle';
  if (shouldKeepListening) {
    setTimeout(() => start(), 300);   // small delay avoids rapid restart loops
  }
};
```

---

## Reference Files

- `references/api-reference.md` — Full SpeechRecognition API cheatsheet, browser support, events
- `references/patterns.md` — Phonetic map template, command detection patterns, debounce
- `assets/speech-engine.js` — Drop-in JS template implementing all patterns above

---

## Anti-Patterns to Avoid

| Anti-pattern | Consequence | Fix |
|---|---|---|
| `new SpeechRecognition()` on every click | Memory/listener leak | Instantiate once at init |
| `rec.start()` without state guard | `InvalidStateError` crash | Use state machine |
| Sync XHR in `onresult` | UI freeze | `fetch()` + `async/await` |
| No `AbortSignal.timeout` on AI call | Infinite hang | Always set timeout 8 s |
| Parsing `e.results[0]` only | Misses multi-utterance | Loop `resultIndex → length` |
| Matching "marque X" anywhere | False positives ("marque ça") | Only match at phrase start or "de marque X" |
| Restarting immediately in `onend` | Rapid restart loop, CPU spike | `setTimeout(..., 300)` |
