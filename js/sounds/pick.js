// Welche Wortgruppen kommen dran?
export const ENOUGH = 4; // darunter lohnt keine eigene Runde, die Wortgruppen kommen dann nur gemischt vor
export const soundsOf = (content, unit) => content.sounds.filter((s) => s.unit === unit);

// Gemischt: erst was noch nicht geklappt hat, dann Neues, dann das Sichere. Reihum aus den Einheiten, damit nicht zehnmal derselbe Laut kommt.
export function mixedSounds(content, results, size = 10) {
  const rank = (s) => (s.en in results ? (results[s.en] ? 2 : 0) : 1);
  const place = new Map(), nth = {};
  for (const s of content.sounds) { const key = `${rank(s)}${s.unit}`; place.set(s, (nth[key] = (nth[key] ?? 0) + 1)); }
  return [...content.sounds].sort((a, b) => rank(a) - rank(b) || place.get(a) - place.get(b)).slice(0, size);
}
