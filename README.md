# dicta-nakdan

Typed, zero-dependency client for **[Dicta](https://dicta.org.il/)'s free Nakdan API** — automatic Hebrew **vocalization** (adding niqqud / nikud to unpointed text), with per-word alternatives and confidence.

```
npm install dicta-nakdan
```

## Why

Adding niqqud (vowel points) to Hebrew text is genuinely hard — it's a context-dependent NLP problem, not a lookup. Dicta, a nonprofit, offers a remarkably good vocalizer for free, but its raw API returns a terse word-array format with no types and no documented contract. This wraps it in a clean, typed TypeScript API and normalizes the response — so you can add nikud in one call.

```ts
import { vocalize, nakdan } from "dicta-nakdan";

await vocalize("שלום עולם");  // "שָׁלוֹם עוֹלָם"

const r = await nakdan("בראשית ברא אלהים", { genre: "rabbinic" });
r.text;                        // the fully pointed string
r.words[0].vocalized;          // "בְּרֵאשִׁית"
r.words[0].options;            // the vocalizations Dicta considered, best first
r.words[0].confident;          // whether Dicta was sure
```

Long texts are split into several requests for you, and `{ morphology: true }` adds lemmas and morphology codes.

## API

- **`vocalize(text, opts?)`** → the pointed string (the common case).
- **`nakdan(text, opts?)`** → `{ text, words }`, where each word is `{ word, vocalized, isSeparator, options, confident, analyses }`. Separators (spaces, punctuation, and also digits and Latin text) are kept in order, and `word` is the token exactly as it appears in your input, so `words.map(w => w.word).join("")` gives back the input.

**`opts`**:

| Option | Default | What it does |
|---|---|---|
| `genre` | `"modern"` | `"modern"`, `"rabbinic"`, or `"poetry"`. |
| `morphology` | `false` | Also return Dicta's morphological analyses for every option (see below). |
| `keepQamatzQatan` | `false` | Mark qamatz qatan with its own code point (U+05C7): כׇּל instead of כָּל. |
| `chunkSize` | `10000` | Longest text sent in one request, in UTF-16 units. Longer text is split and sent one request at a time. `Infinity` turns splitting off. |
| `timeoutMs` | `30000` | Timeout per request, covering the whole response. |
| `signal` | none | An `AbortSignal` to cancel. |
| `fetch` | global `fetch` | Inject for tests or proxies. |
| `endpoint` | pinned URL | Override the API URL. |

Empty or non-Hebrew input, an unknown genre, HTTP failures (with Dicta's error message when it sends one), timeouts, aborts, and unexpected responses all throw `NakdanError`.

### Morphology

```ts
const r = await nakdan("הילד הלך", { morphology: true });
r.words[0].options[0];   // "הַיֶּלֶד"
r.words[0].analyses[0];  // [{ lemma: "יֶלֶד", morph: "1093009412" }]
```

`analyses[i]` lists the readings behind `options[i]`. `lemma` is the dictionary form (pointed for nouns, a bare root for verbs). `morph` is Dicta's morphology code, a decimal bitmask covering part of speech, gender, number, tense and prefixes. Dicta doesn't publish the bit layout, so the code is passed through unchanged. Responses are several times larger with morphology on.

### Long texts

Text over `chunkSize` is split at a line break or sentence end where it can, otherwise at a space, and never inside a word unless a single unbroken run is longer than `chunkSize`. The pieces are sent one after another (not in parallel, to go easy on Dicta), and the results are joined, so `words` still rebuilds your input. Two things to know:

- Dicta uses context, so a word next to a split can come back pointed differently than it would in one request. Splitting at sentence ends keeps this rare.
- If one request fails, the whole call throws; there are no partial results or retries.

### What comes back

- Dicta's API echoes a normalized copy of your text: it drops existing niqqud and bidi marks, straightens ׳ ״ and curly quotes to `'` `"`, and turns no-break spaces into plain ones. This client lines the tokens back up with your input, so the pointed text keeps your own spacing and punctuation (צה״ל → צַהַ״ל, not צַהַ"ל). If the tokens ever fail to line up, it falls back to Dicta's text.
- Dicta marks prefix boundaries in its options with `|` (בְּ|בֵית). They're removed from `vocalized`, `options` and `text`.
- Words in the pointed text follow pointing conventions and can lose a mater lectionis: בבוקר comes back as בַּבֹּקֶר.
- Input that already has niqqud gets Dicta's own vocalization in place of it.

The mocked test suite runs offline against captured real responses and runs on every push. `npm run smoke` calls the live API, and a weekly GitHub Actions job runs it to catch changes on Dicta's side.

## A note on the upstream service

Dicta is a nonprofit and the Nakdan API is offered free with no formal published contract; its endpoints are version-numbered. This package pins a working endpoint and lets you override it via `opts.endpoint` if Dicta rolls a new version. Please use the service considerately.

## Related

By the same author: [`mispar`](https://github.com/moshejs/mispar) (Hebrew gematria, 13 classical methods) and [Gamatria](https://gamatria.vercel.app), a gematria search engine over the Tanakh and Mishnah.

Also by the same author, separate from this package:
- [Hebrabic](https://hebrabic.com) — a web app that teaches Arabic to Hebrew speakers and Hebrew to Arabic speakers.

## Author

Built by **[Moshe Malka](https://moshemalka.com)** — engineering leader in New York City. Studio work at [Quentin.Code](https://www.quentin.software/).

MIT © Moshe Malka
