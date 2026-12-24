// Beurteilt einen gesprochenen Satz: Welche Wörter kamen an, welche Laute passen noch nicht, wo stockte es?
import { bare } from "./model.js";
import { grade } from "./grade.js";
import { HARD, VOWELS, slipsFor } from "./slips.js";
import { LIMITS } from "../../data/sound-limits.js";

// Typische deutsche Fehler haben eigene Hilfetexte (data/sound-help.js). Alles andere bleibt ohne Namen.
const NAMES = { "TH S": "th-s", "TH Z": "th-s", "TH T": "th-t", "TH D": "th-t", "TH F": "th-f", "DH D": "th-d", "DH T": "th-d", "DH Z": "th-z", "DH S": "th-z", "W V": "w-v", "W F": "w-v", "V F": "v-f", "V W": "v-w",
  "IH IY": "i-lang", "IY IH": "i-kurz", "UH UW": "u-lang", "AE EH": "a-e", "AE EY": "a-e", "JH CH": "j-tsch", "NG K": "ng-k", "NG G": "ng-g" };
// `said`: der wahrscheinlichste typische Fehler (Laute) oder null, `heard`: was sonst am ehesten zu hören war
export function slip(phone, said, heard, { first, last }) {
  const p = bare(phone), other = said ? bare(said.at(-1) ?? "") : heard;
  if (p === "ER" || (p === "R" && !first)) return said || VOWELS.has(heard) ? "r-weg" : null;
  if (last && (HARD[p] === other || (p === "V" && other === "F"))) return "ende-hart";
  if (first && p === "S") return other === "SH" ? "s-sch" : other === "Z" ? "s-z" : null;
  if (first && p === "Z") return other === "S" ? (said?.length === 2 ? "z-ts" : "z-s") : null;
  return NAMES[`${p} ${other}`] ?? null;
}

export function judgeWords(words, grades, at) {
  let k = 0, before = null;
  const out = words.map((w) => {
    const n = w.phones.length, mine = grades.slice(k, k + n).map((x, i) => ({ ...x, kind: slip(w.phones[i], x.lead < LIMITS.lead ? x.slip : null, x.heard, { first: i === 0, last: i === n - 1 }) }));
    // Durchschnitt ohne die klar erkannten typischen Fehler: „se“ statt „the“ ist angekommen, nur der Laut passt nicht.
    const rest = mine.filter((x) => !(x.kind && x.lead < LIMITS.sure)), mark = (list) => list.reduce((sum, x) => sum + x.grade, 0) / list.length;
    const gap = before === null ? 0 : (at[k] - before) * 0.04;
    before = at[k + n - 1];
    const missed = rest.length > 0 && mark(rest) < LIMITS.word;
    const off = missed ? [] : mine.flatMap(({ kind, heard, grade }, i) => {
      const phone = bare(w.phones[i]), limit = kind ? LIMITS.known[kind] ?? LIMITS.known[phone] ?? LIMITS.other : LIMITS.other;
      return grade < limit ? [{ kind, phone, heard, grade, letters: w.spell[i] }] : [];
    });
    k += n;
    return { text: w.text, at: w.at, state: missed ? "miss" : off.length ? "off" : "ok", off, gap };
  });
  const missed = out.filter((w) => w.state === "miss").length;
  return { words: out, understood: missed === 0, other: missed > Math.max(1, out.length * LIMITS.lost) || (out.length < 3 && missed === out.length), pauses: out.filter((w) => w.gap > LIMITS.pause).map((w) => w.text) };
}

export async function assess(model, net, sound, words) {
  const phones = words.flatMap((w) => w.phones), enc = await model.listen(sound), fit = await model.align(enc, phones);
  if (!fit) return { words: [], understood: false, other: true, pauses: [] };
  const edge = words.flatMap((w) => w.phones.map((_, i) => [i === 0, i === w.phones.length - 1]));
  const leads = [], likely = [];
  for (let i = 0; i < phones.length; i++) {
    const options = slipsFor(phones, i, ...edge[i]);
    const lead = options.length ? await model.duel(enc, phones, fit.at, i, options) : null, low = lead && Math.min(...lead);
    leads.push(lead && Math.max(-9, Math.min(9, low)));
    likely.push(lead && options[lead.indexOf(low)]);
  }
  const marks = grade(net, fit.cues, phones, leads);
  // Gegenprobe: Passt der Laut, der stattdessen zu hören war, deutlich besser als der richtige? Dann gibt es Abzug.
  for (const [i, g] of marks.entries()) {
    const [rival] = await model.duel(enc, phones, fit.at, i, [[VOWELS.has(g.heard) ? g.heard + (phones[i].match(/\d/)?.[0] ?? "1") : g.heard]]);
    g.grade = Math.max(0, g.grade - LIMITS.pull * Math.max(0, -rival - LIMITS.from));
  }
  return judgeWords(words, marks.map((g, i) => ({ ...g, lead: leads[i] ?? 9, slip: likely[i] })), fit.at);
}
