// Findet Anfang und Ende des Gesagten. Bekommt Stücke von 80 ms (16 kHz) und meldet: "wait", "speech", "end", "silence".
const CHUNK = 0.08;
export function endpointer({ quiet = 0.72, patience = 6, max = 5 } = {}) {
  const chunks = [];
  let floor = null, first = -1, last = -1;
  return {
    push(chunk) {
      let sum = 0;
      for (const v of chunk) sum += v * v;
      const level = Math.sqrt(sum / chunk.length), i = chunks.push(chunk) - 1;
      if (level > 0) floor = floor === null ? Math.min(level, 0.015) : level < floor ? level : floor * 1.02; // steigt langsam mit dem Raum
      const loud = level > Math.max(0.006, (floor ?? 0) * 3.5);
      if (loud) { if (first < 0) first = i; last = i; }
      if (first < 0) return i * CHUNK > patience ? "silence" : "wait";
      if ((i - last) * CHUNK >= quiet || (i - first) * CHUNK >= max) {
        if (last - first >= 2 || i - first > 20) return "end";
        first = last = -1; // nur ein Klicken
        return "wait";
      }
      return "speech";
    },
    // Das Gesagte mit etwas Luft davor und danach, auf gleiche Lautstärke gebracht
    result() {
      if (first < 0) return null;
      const part = chunks.slice(Math.max(0, first - 3), last + 3), out = new Float32Array(part.reduce((n, c) => n + c.length, 0));
      let at = 0, peak = 0;
      for (const c of part) { out.set(c, at); at += c.length; }
      for (const v of out) peak = Math.max(peak, Math.abs(v));
      return peak ? out.map((v) => (v * 0.5) / peak) : null;
    },
  };
}
