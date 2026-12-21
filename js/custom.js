// Eigene und KI-erzeugte Sätze/Wörter. Keine Duplikate (nach normalisiertem Englisch).
import { normalize } from "./match.js";

const key = (en) => normalize(en).join(" ");
let counter = 0;
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;

export function addCustomPhrase(state, { en, de, topic, source = "user" }, content) {
  const k = key(en);
  if (!k) return false;
  const existing = [...state.custom, ...(content?.phrases ?? [])];
  if (existing.some((p) => key(p.en) === k)) return false;
  const entry = { id: newId("c"), en: String(en).trim(), de: String(de ?? "").trim(), source };
  if (topic) entry.topic = topic;
  state.custom.push(entry);
  return true;
}

export function removeCustom(state, id) {
  state.custom = state.custom.filter((p) => p.id !== id);
  state.customWords = state.customWords.filter((w) => w.id !== id);
  delete state.cards[id];
}

export function addCustomWord(state, { en, de }, content) {
  const k = key(en);
  if (!k) return false;
  const existing = [...state.customWords, ...(content?.words ?? [])];
  if (existing.some((w) => key(w.en) === k)) return false;
  state.customWords.push({ id: newId("cw"), en: String(en).trim(), de: String(de ?? "").trim() });
  return true;
}
