# Web Speech API — Reference Cheatsheet

## Browser Support

| Browser | SpeechRecognition | Notes |
|---------|------------------|-------|
| Chrome 33+ | `webkitSpeechRecognition` | Full support, requires HTTPS |
| Edge 79+ | `SpeechRecognition` | Full support |
| Firefox | Not supported | No native implementation |
| Safari 14.1+ | `webkitSpeechRecognition` | Limited, iOS 15+ |
| Opera 20+ | `webkitSpeechRecognition` | Via Chromium |

> **HTTPS Required** — `SpeechRecognition` is blocked on plain HTTP in all modern browsers.
> During local dev use `localhost` (exempt) or a self-signed certificate.

---

## Constructor

```js
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const rec = new SR();
```

---

## Configuration Properties

| Property | Type | Default | Description |
|---|---|---|---|
| `lang` | string | browser default | BCP 47 language tag (`'fr-FR'`, `'en-US'`) |
| `continuous` | boolean | `false` | Keep recognizing after a pause |
| `interimResults` | boolean | `false` | Fire events for partial results |
| `maxAlternatives` | number | `1` | Number of transcript alternatives (1–5) |
| `grammars` | SpeechGrammarList | empty | JSpeech Grammar Format (rarely useful) |

---

## Methods

| Method | Description |
|---|---|
| `rec.start()` | Begin recognition — throws `InvalidStateError` if already started |
| `rec.stop()` | Stop gracefully, fires `onend` after processing remaining audio |
| `rec.abort()` | Stop immediately, discards pending audio, fires `onend` |

---

## Events

### `onresult`

Fired for each new speech segment. Most important event.

```js
rec.onresult = (event) => {
  // event.resultIndex = index of first NEW result in this event
  // event.results     = SpeechRecognitionResultList (all results so far)
  for (let i = event.resultIndex; i < event.results.length; i++) {
    const result = event.results[i];
    const transcript = result[0].transcript;  // best alternative
    const confidence = result[0].confidence;  // 0.0 – 1.0 (not always set)
    const isFinal    = result.isFinal;        // true = committed, false = interim
  }
};
```

**`isFinal` semantics:**
- `false` → interim, may change on next event
- `true` → committed, will never change

### `onstart`

```js
rec.onstart = () => { /* microphone is active */ };
```

### `onspeechstart` / `onspeechend`

Fired when speech is detected / stops. Useful for visual feedback (mic pulse animation).

### `onaudiostart` / `onaudioend`

Fired when audio capture starts/stops (around the entire session).

### `onend`

```js
rec.onend = () => {
  // Always fired — after stop(), abort(), or automatic timeout
  // Reset your state machine here
};
```

### `onerror`

```js
rec.onerror = (event) => {
  // event.error: string (see error codes below)
  // event.message: optional human-readable description
};
```

**Error codes:**

| Code | Cause | Recovery |
|---|---|---|
| `not-allowed` | User denied mic permission | Show permission instructions |
| `no-speech` | Silence timeout | Silent (or show hint) |
| `audio-capture` | No microphone available | Show hardware error |
| `network` | Network error contacting speech server | Retry after delay |
| `aborted` | `abort()` was called | Ignore |
| `service-not-allowed` | Site not HTTPS or localhost | Show HTTPS notice |
| `bad-grammar` | Invalid grammar specified | Fix grammar definition |
| `language-not-supported` | `lang` value unsupported | Fallback to `'en-US'` |

### `onnomatch`

Fired when audio was recognized but confidence too low to return a result.

```js
rec.onnomatch = () => { showToast('Pas compris — parlez plus distinctement'); };
```

---

## SpeechRecognitionResult

```js
const result = event.results[i];
result.isFinal;          // boolean
result.length;           // number of alternatives
result[0].transcript;    // string — the recognized text
result[0].confidence;    // float 0–1 (may be 0 for non-Chrome browsers)
```

---

## SpeechGrammarList (advanced, rarely needed)

```js
const SGL = window.SpeechGrammarList || window.webkitSpeechGrammarList;
const grammars = new SGL();
grammars.addFromString('#JSGF V1.0; grammar commands; public <cmd> = start | stop | reset;', 1);
rec.grammars = grammars;
```

---

## Useful Language Tags

| Tag | Language |
|---|---|
| `fr-FR` | French (France) |
| `fr-CA` | French (Canada) |
| `en-US` | English (US) |
| `en-GB` | English (UK) |
| `es-ES` | Spanish |
| `de-DE` | German |
| `it-IT` | Italian |
| `pt-BR` | Portuguese (Brazil) |
| `ja-JP` | Japanese |
| `zh-CN` | Chinese (Simplified) |

---

## Timing & Behavior Notes

- Chrome auto-stops after ~5–7 s of silence when `continuous = false`
- With `continuous = true`, recognition runs until `stop()` / `abort()` or browser timeout (~60 s)
- `interimResults = true` may fire `onresult` 5–20× per utterance — keep handler fast
- `confidence` is always 0 in Firefox/Safari — don't rely on it for logic
- First `start()` after page load triggers a permission prompt — handle async
