// Live smoke test against the real Dicta Nakdan API. Not part of the PR checks
// (it needs the network); .github/workflows/smoke.yml runs it weekly to catch
// Dicta moving or changing the endpoint.
// Usage: npm run build && npm run smoke
import { nakdan, vocalize } from "../dist/index.js";

const text = "שלום עולם. אני כותב קוד.";
const pointed = await vocalize(text);
console.log(`input:  ${text}`);
console.log(`nakdan: ${pointed}`);

const full = await nakdan("בראשית ברא אלהים", { genre: "rabbinic" });
console.log(`words: ${full.words.filter((w) => !w.isSeparator).length}`);
for (const w of full.words.filter((x) => !x.isSeparator)) {
  console.log(`  ${w.word} → ${w.vocalized}  (${w.options.length} options, confident=${w.confident})`);
}
if (pointed.includes("|")) throw new Error("prefix markers leaked into the output");
if (!/[\u05B0-\u05BC]/.test(pointed)) throw new Error("no niqqud in the output");
if (full.words.map((w) => w.word).join("") !== "בראשית ברא אלהים") throw new Error("tokens no longer line up with the input");

const morph = await nakdan("הילד הלך", { morphology: true });
const first = morph.words[0];
console.log(`morphology: ${first.vocalized} ← ${JSON.stringify(first.analyses[0])}`);
if (first.analyses.length !== first.options.length || !first.analyses[0]?.[0]?.lemma) {
  throw new Error("morphology analyses are missing or changed shape");
}

const qq = await vocalize("כל הילדים", { keepQamatzQatan: true });
console.log(`qamatz qatan: ${qq}`);
if (!qq.includes("\u05C7")) throw new Error("keepQamatzQatan no longer yields U+05C7");

const long = "שלום עולם. ".repeat(40);
const chunked = await nakdan(long, { chunkSize: 100 });
console.log(`chunked: ${long.length} chars in pieces of 100 → ${chunked.words.length} tokens`);
if (chunked.words.map((w) => w.word).join("") !== long) throw new Error("chunked tokens don't rebuild the input");
// Dicta reads context, so pieces can be pointed differently than the whole; only the letters must match.
if (chunked.text.replace(/[\u0591-\u05C7]/g, "") !== long) throw new Error("chunked text lost or gained characters");
console.log("SMOKE OK");
