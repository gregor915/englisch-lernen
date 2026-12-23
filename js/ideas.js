// Versteht, ob eine freie Antwort das Gemeinte enthält, statt sie mit einem festen Satz zu vergleichen.
//   "refund|money back & card"  → (refund ODER money back) UND card
//   "!not"  darf nicht vorkommen · "#yes" "#no"  Zustimmung, Ablehnung · "#words:5"  mindestens fünf Wörter
import { normalize } from "./match.js";

const YES = "yes|yeah|yep|yup|sure|of course|okay|right|correct|exactly|absolutely|definitely|certainly|please|sounds good|that is fine|that works|fine|i do|i did|i am|i have|i would|i will|it is|it does|it did|they are|perfect|great|good idea|all right|alright|gladly|no problem";
const NO = "no|nope|not|never|nothing|none|neither|no thank you|no thanks|unfortunately";

const ENDINGS = ["s", "es", "d", "ed", "ing", "er"];
function like(heard, word) {
  if (heard === word) return true;
  if (word.length < 3) return false;
  if (heard.startsWith(word) && ENDINGS.includes(heard.slice(word.length))) return true;
  return word.endsWith("e") && heard === `${word.slice(0, -1)}ing`;
}

// Mehrere Wörter müssen in dieser Reihenfolge vorkommen, höchstens zwei fremde dazwischen.
function has(words, wanted) {
  for (let i = 0; i < words.length; i++) {
    if (!like(words[i], wanted[0])) continue;
    let at = i, k = 1;
    while (k < wanted.length) {
      const next = words.slice(at + 1, at + 4).findIndex((w) => like(w, wanted[k]));
      if (next < 0) break;
      at += next + 1; k++;
    }
    if (k === wanted.length) return true;
  }
  return false;
}

const cache = new Map();
function compile(spec) {
  if (!cache.has(spec)) cache.set(spec, spec.split("&").map((group) => {
    const g = group.trim();
    const not = g.startsWith("!");
    const parts = (not ? g.slice(1) : g).split("|").map((x) => x.trim()).filter(Boolean);
    return { not, tests: parts.map((p) => {
      if (p === "#yes") return { yes: true };
      if (p === "#no") return { any: NO.split("|").map(normalize) };
      if (p.startsWith("#words:")) return { least: Number(p.slice(7)) };
      return { any: [normalize(p)] };
    }) };
  }));
  return cache.get(spec);
}
const yes = YES.split("|").map(normalize), negative = ["no", "not", "never"];
function passes(words, t) {
  if (t.least) return words.length >= t.least;
  if (t.yes) return yes.some((w) => has(words, w)) && !words.some((w, i) => negative.includes(w) && words[i + 1] !== "problem");
  return t.any.some((w) => w.length > 0 && has(words, w));
}

export function means(text, spec) {
  const words = normalize(text);
  if (!words.length) return false;
  return compile(spec).every(({ not, tests }) => tests.some((t) => passes(words, t)) !== not);
}

// Welche der Kernpunkte kamen vor? Die Erkennung liefert mehrere Lesarten, eine davon genügt je Punkt.
export const covered = (alternatives, specs) => specs.map((s) => alternatives.some((a) => means(a, s)));
