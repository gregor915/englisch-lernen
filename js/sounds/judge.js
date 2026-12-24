// Vergleicht das Gesagte mit der richtigen Lautfolge und den typischen Fehlern.
// Jeder Ton wird zweimal bewertet, einmal etwas gedehnt: Das gleicht Zufälle aus.
const PACES = [1, 0.88];
const stretch = (x, pace) => {
  if (pace === 1) return x;
  const out = new Float32Array(Math.floor((x.length - 1) / pace));
  for (let i = 0; i < out.length; i++) { const p = i * pace, k = Math.floor(p); out[i] = x[k] + (x[k + 1] - x[k]) * (p - k); }
  return out;
};
export const wrongPhones = (phones, at, instead) => [...phones.slice(0, at), ...instead, ...phones.slice(at + 1)];

// `item`: { phones, checks: [{ phone, alts: [{ kind, say, min }] }] } → { stray, margins: [[…], …] }
export async function measure(model, sound, item) {
  const wrongs = item.checks.flatMap((c) => c.alts.map((a) => wrongPhones(item.phones, c.phone, a.say)));
  const sums = wrongs.map(() => 0);
  let stray = 0;
  for (const pace of PACES) {
    const enc = await model.listen(stretch(sound, pace)), res = await model.compare(enc, item.phones, wrongs);
    res.margins.forEach((m, i) => { sums[i] += m / PACES.length; });
    if (pace === 1) stray = ((await model.hear(enc)).score - res.score) / item.phones.length; // wie weit weg vom Satz überhaupt
  }
  let i = 0;
  return { stray, margins: item.checks.map((c) => c.alts.map(() => sums[i++])) };
}

// → { other: true } oder je Stelle { kind: null | Fehler }
export function verdict({ stray, margins }, item) {
  if (stray > item.stray) return { other: true, found: [] };
  return { other: false, found: item.checks.map((c, n) => {
    const under = c.alts.map((a, k) => [a.kind, margins[n][k] - a.min]).filter(([, d]) => d < 0).sort((x, y) => x[1] - y[1]);
    return under[0]?.[0] ?? null;
  }) };
}
