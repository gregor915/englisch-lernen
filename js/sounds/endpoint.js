// Findet Anfang und Ende des Gesagten. Bekommt Stücke von 80 ms (16 kHz) und meldet: "wait", "speech", "end", "silence".
const CHUNK = 0.08;
const WARMUP = 4; // Mikrofone laufen leise an: Diese Stücke sagen nichts über das Zimmer
const ROOM = 32; // so viele Stücke zurück gilt als „das Zimmer jetzt“
export function endpointer({ quiet = 0.72, patience = 6, max = 5 } = {}) {
  const chunks = [], levels = [];
  let first = -1, last = -1, peak = 0, since = 0;
  // Grundgeräusch: die leisesten Stücke der letzten Sekunden. Der Anlauf des Mikrofons fällt so von selbst heraus.
  const floor = () => {
    const recent = levels.slice(Math.max(Math.min(WARMUP, levels.length - 1), levels.length - ROOM)).sort((a, b) => a - b);
    return recent[Math.floor(recent.length * 0.1)];
  };
  return {
    level: () => levels.at(-1) ?? 0,
    dead: () => Math.max(0, ...levels) < 1e-5, // gar kein Ton, nicht einmal Rauschen
    push(chunk) {
      let sum = 0;
      for (const v of chunk) sum += v * v;
      const level = Math.sqrt(sum / chunk.length), i = chunks.push(chunk) - 1;
      levels.push(level);
      const room = levels.length > WARMUP + 2 ? floor() : Math.min(floor(), 0.015); // wer sofort losspricht, ist nicht das Zimmer
      const limit = Math.max(0.004, room * 2.4);
      const loud = level > (peak ? Math.min(Math.max(limit, peak * 0.07), Math.max(0.004, peak * 0.3)) : limit);
      if (loud) { if (first < 0) first = i; last = i; peak = Math.max(peak, level); }
      if (first < 0) return (i - since) * CHUNK > patience ? "silence" : "wait";
      if ((i - last) * CHUNK >= quiet || (i - first) * CHUNK >= max) {
        if (last > first || i - first > 20) return "end";
        first = last = -1; peak = 0; since = i; // nur ein Klicken, danach wieder volle Geduld
        return "wait";
      }
      return "speech";
    },
    // Das Gesagte mit etwas Luft davor und danach, auf gleiche Lautstärke gebracht. Wurde kein Anfang erkannt, aber es war
    // etwas da, kommt alles zurück: Dann soll das Lautmodell entscheiden.
    result() {
      const heard = levels.slice(WARMUP);
      if (first < 0 && !(Math.max(0, ...heard) > Math.max(0.0015, floor() * 1.7))) return null;
      const part = first < 0 ? chunks.slice(WARMUP) : chunks.slice(Math.max(0, first - 3), last + 3), out = new Float32Array(part.reduce((n, c) => n + c.length, 0));
      let at = 0, top = 0;
      for (const c of part) { out.set(c, at); at += c.length; }
      for (const v of out) top = Math.max(top, Math.abs(v));
      return top ? out.map((v) => (v * 0.5) / top) : null;
    },
  };
}
