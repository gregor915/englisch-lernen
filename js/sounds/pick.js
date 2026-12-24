// Welche Wortgruppen kommen dran?
export const ENOUGH = 4; // darunter lohnt keine eigene Runde, die Wortgruppen kommen dann nur gemischt vor
export const soundsOf = (content, unit) => content.sounds.filter((s) => s.unit === unit);

// Merkt sich, welche Laute in ganzen Sätzen noch nicht passen. Danach richtet sich, was gemischt drankommt.
export function noteSlips(state, words) {
  const slips = (state.slips ??= {});
  for (const w of words) for (const o of w.off) if (o.kind) slips[o.kind] = Math.min(9, (slips[o.kind] ?? 0) + 1);
}
export function settleSlips(state, kinds) { for (const k of kinds) if (state.slips?.[k]) state.slips[k]--; }

// Gemischt: erst was noch nicht geklappt hat, dann Neues, dann das Sichere. Reihum aus den Einheiten, damit nicht zehnmal derselbe Laut kommt.
export function mixedSounds(content, results, slips = {}, size = 10) {
  const rank = (s) => (s.en in results && !results[s.en] ? 0 : s.checks?.some((c) => c.alts.some((a) => slips[a.kind] > 1)) ? 0.5 : s.en in results ? 2 : 1);
  const place = new Map(), nth = {};
  for (const s of content.sounds) { const key = `${rank(s)}${s.unit}`; place.set(s, (nth[key] = (nth[key] ?? 0) + 1)); }
  return [...content.sounds].sort((a, b) => rank(a) - rank(b) || place.get(a) - place.get(b)).slice(0, size);
}
