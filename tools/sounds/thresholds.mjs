// Macht aus den Messungen die Schwellen: node thresholds.mjs items.json m0.json m1.json … → data/sounds.js
// Eine Prüfung kommt nur in die App, wenn sie richtig und falsch bei allen Teststimmen klar trennt.
import { readFileSync, writeFileSync } from "node:fs";
const [, , itemsFile, ...files] = process.argv;
const items = JSON.parse(readFileSync(itemsFile)), rows = files.flatMap((f) => JSON.parse(readFileSync(f)));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y), k = p * (s.length - 1), i = Math.floor(k); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (k - i); };
const LEARN = new Set([2, 16, 4, 11]); // Gegenprobe: Schwelle nur aus diesen Stimmen, geprüft an den anderen
// Näher am Fehler als an der Mitte: lieber einmal zu nachsichtig als zu Unrecht tadeln.
// Obergrenze aus echten Aufnahmen (Speech Commands, 246 richtig gesprochene Wörter): Menschen liegen näher an der Null als Computerstimmen.
const CAP = { "r-weg": 6, "ende-hart": 1, "a-e": 1 }, cap = (kind) => CAP[kind] ?? 1.8;
const limit = (good, bad) => { const lo = q(bad, 0.85), hi = q(good, 0.07); return { gap: hi - lo, min: lo + 0.35 * (hi - lo) }; };
let kept = 0, dropped = [], alarms = 0, goods = 0, hits = 0, bads = 0, strays = [], others = 0, otherHits = 0;
const out = items.map((item, i) => {
  const mine = rows.filter((r) => r.i === i), said = mine.filter((r) => r.said !== "anderes");
  const stray = +Math.max(1.5, q(said.map((r) => r.stray), 0.98) + 0.35).toFixed(2);
  strays.push(stray);
  for (const r of rows.filter((r) => r.i === i && r.said === "anderes")) { others++; if (r.stray > stray) otherHits++; }
  const checks = item.checks.map((c, n) => ({ at: c.at, len: c.len, phone: c.phone, alts: c.alts.flatMap((a, k) => {
    const pick = (what, test = () => true) => mine.filter((r) => r.said === what && test(r.v)).map((r) => r.margins[n][k]);
    const good = pick("ok"), bad = pick(`${n}-${a.kind}`);
    if (good.length < 8 || bad.length < 4) return [];
    const { gap, min: mid } = limit(good, bad), top = cap(a.kind), min = Math.min(mid, top), caught = bad.filter((x) => x < min).length / bad.length;
    if (gap < 1.2 || caught < 0.75) { dropped.push(`${item.en}/${a.kind} ${gap.toFixed(1)} ${caught}`); return []; }
    const t = Math.min(top, limit(pick("ok", (v) => LEARN.has(v)), pick(`${n}-${a.kind}`, (v) => LEARN.has(v))).min), g = pick("ok", (v) => !LEARN.has(v)), b = pick(`${n}-${a.kind}`, (v) => !LEARN.has(v));
    kept++; goods += g.length; alarms += g.filter((x) => x < t).length; bads += b.length; hits += b.filter((x) => x < t).length;
    return [{ kind: a.kind, say: a.say, min: +min.toFixed(2) }];
  }) })).filter((c) => c.alts.length);
  return { unit: item.unit, en: item.en, de: item.de, phones: item.phones, stray, checks };
}).filter((x) => x.checks.length);
writeFileSync(new URL("../../data/sounds.js", import.meta.url), `// Erzeugt von tools/sounds/thresholds.mjs – nicht von Hand ändern.\n// Lautfolge je Wortgruppe, typische Fehler und ab wann einer als gehört gilt.\nexport const SOUNDS = [\n${out.map((x) => `  ${JSON.stringify(x)},`).join("\n")}\n];\n`);
console.log(`${out.length} Wortgruppen, ${kept} Prüfungen behalten, verworfen: ${dropped.join(" · ") || "keine"}`);
console.log(`Gegenprobe mit fremden Stimmen: Fehlalarm ${alarms}/${goods}, erkannt ${hits}/${bads}. Anderer Satz erkannt: ${otherHits}/${others}`);
