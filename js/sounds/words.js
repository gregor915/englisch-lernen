// Text → Wörter mit Lauten, und zu jedem Laut die Buchstaben, die ihn schreiben.
import { normalize } from "../match.js";

export function readLexicon(text) {
  const map = new Map();
  for (const line of text.split("\n")) { const at = line.indexOf(" "); if (at > 0) map.set(line.slice(0, at), line.slice(at + 1)); }
  return map;
}

const plain = (w) => w.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z']/g, "").replace(/^'+|'+$/g, "");
const LATER = { S: ["P", "T", "K", "F", "TH"], IZ: ["S", "Z", "SH", "ZH", "CH", "JH"] };
function lookup(lex, word) {
  const hit = lex.get(word);
  if (hit) return hit.split(" ");
  const own = word.match(/^(.+)'s?$/); // Lily's, kids'
  if (own && lex.has(own[1])) {
    const p = lex.get(own[1]).split(" "), end = p.at(-1);
    return !word.endsWith("s") || own[1].endsWith("s") && word.endsWith("'") ? p : LATER.IZ.includes(end) ? [...p, "IH0", "Z"] : LATER.S.includes(end) ? [...p, "S"] : [...p, "Z"];
  }
  return null;
}

// Welche Buchstaben einen Laut schreiben können. Reicht für die Markierung, muss nicht jede Ausnahme kennen.
const SPELL = {
  TH: ["th"], DH: ["the", "th"], W: ["wh", "w", "u", "o"], V: ["ve", "vv", "v", "f"], R: ["wr", "rr", "rh", "re", "r"], ER: ["ere", "ear", "urr", "err", "irr", "eur", "our", "er", "ir", "ur", "or", "ar", "yr", "re", "r"],
  F: ["ff", "gh", "ph", "fe", "f"], S: ["ss", "sce", "ps", "ce", "se", "sc", "st", "c", "s", "z"], Z: ["zz", "ze", "ss", "se", "es", "z", "s", "x"], SH: ["sh", "ti", "ci", "ssi", "si", "ch", "s"], ZH: ["si", "su", "s", "g", "ge"], CH: ["tch", "ch", "t"], JH: ["dge", "dg", "ge", "j", "g", "d"],
  B: ["bb", "be", "b"], P: ["pp", "pe", "p"], D: ["dd", "ed", "de", "ld", "d"], T: ["tt", "ght", "bt", "te", "ed", "th", "t"], G: ["gg", "gue", "gh", "gu", "g", "x"], K: ["ck", "cc", "ch", "que", "ke", "qu", "k", "c", "q", "x"],
  L: ["lle", "ll", "le", "l"], M: ["mm", "mb", "me", "m"], N: ["nn", "kn", "gn", "ne", "n"], NG: ["ngue", "ng", "n"], HH: ["wh", "h"], Y: ["y", "i", "u", "e"],
};
const VOWEL = /^(augh|ough|eigh|aigh|igh|eau|eye|ieu|iew|oul|eou|iou|[aeiouy][aeiouyw]e|[aeiou][aeiouyw]|[aeiou]y|[aeiouy][hl](?=[^aeiouy])|[aeiouy])/;

// → je Laut [von, bis) im Wort; null, wo nichts gefunden wurde
export function spelling(word, phones) {
  const w = word.toLowerCase().replace(/[’‘]/g, "'"), P = phones.map((p) => p.replace(/\d/, "")), memo = new Map();
  const go = (i, k) => {
    if (k === P.length) return { cost: (w.length - i) * 0.6, next: null };
    const key = i * 64 + k;
    if (memo.has(key)) return memo.get(key);
    let best = { cost: Infinity };
    const take = (len, extra) => { const rest = go(i + len, k + 1), cost = rest.cost + extra; if (cost < best.cost) best = { cost, from: i, to: i + len, rest: [i + len, k + 1] }; };
    const rest = w.slice(i);
    if (P[k] in SPELL) SPELL[P[k]].forEach((s, n) => { if (rest.startsWith(s)) take(s.length, n * 0.02); });
    if (!(P[k] in SPELL)) { const m = rest.match(VOWEL); if (m) { take(m[0].length, 0.05); take(1, 0.3); } }
    take(0, 1.5); // Laut ohne Buchstaben
    if (i < w.length) { const skip = go(i + 1, k); if (skip.cost + 0.6 < best.cost) best = { ...skip, cost: skip.cost + 0.6 }; } // stummer Buchstabe
    memo.set(key, best);
    return best;
  };
  const out = [];
  for (let i = 0, k = 0; k < P.length; ) { const b = go(i, k); out.push(b.to > b.from ? [b.from, b.to] : null); [i, k] = b.rest; }
  return out;
}

const NUMBER = /\d/;
// → [{ text, at, phones: [], spell: [] }]; null, wenn ein Wort unbekannt ist
export function wordsOf(lex, text) {
  const out = [];
  for (const m of String(text).matchAll(/[^\s–—/-]+/g)) {
    const token = m[0];
    if (!/[\p{L}\d]/u.test(token)) continue;
    const parts = NUMBER.test(token) ? normalize(token) : [plain(token)];
    const phones = [];
    for (const p of parts) { const found = lookup(lex, p); if (!found) return null; phones.push(...found); }
    out.push({ text: token, at: m.index, phones, spell: NUMBER.test(token) ? phones.map(() => null) : spelling(token, phones) });
  }
  return out.length ? out : null;
}
