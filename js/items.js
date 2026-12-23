// Macht aus Karten Aufgaben: Neues erst ausprobieren, Bekanntes in der Form, die gerade passt.
import { alignWords } from "./match.js";
import { levelOf } from "./level.js";
import { difficultyOf, pickKind } from "./coach.js";
import { phraseById, wordById } from "./content.js";
import { VARIATIONS } from "../data/variations.js";

export function itemsForCards(cardIds, newIds, { state }) {
  const fresh = new Set(newIds), used = {}, out = [], later = [];
  for (const id of cardIds) {
    const phrase = phraseById(id, state);
    const card = phrase ?? wordById(id, state);
    if (!card) continue;
    const area = phrase ? "speak" : "vocab";
    const base = { cardId: id, area, en: card.en, alt: card.alt, de: card.de, example: phrase ? null : card.ex };
    if (!fresh.has(id)) { out.push(shape(state, card, base, pickKind(state, card, area, used))); continue; }
    const d = difficultyOf({ kind: "say", en: card.en, level: card.level, fresh: true });
    // Ganz am Anfang erst hören und nachsprechen, das Selbersagen folgt ein paar Aufgaben später.
    if (levelOf(state, area) === 1) { out.push({ ...base, kind: "repeat" }); later.push({ ...base, kind: "say", d: d - 0.7 }); }
    else out.push({ ...base, kind: "say", fresh: true, d });
  }
  return [...out, ...later];
}

function shape(state, card, base, { kind, d }) {
  if (kind === "build") { const v = VARIATIONS.get(card.en); return { ...base, kind, d, from: v.from, en: v.en, alt: v.alt, de: v.de }; }
  if (kind !== "sentence") return { ...base, kind, d };
  const whole = alignWords(card.ex, card.en).score === 1;
  return whole ? { cardId: base.cardId, area: base.area, kind: "say", en: card.ex, de: card.exDe, word: card.en, d } : { ...base, kind: "say", d };
}

// Nicht gewusst? Ein paar Aufgaben später kommt es noch einmal, höchstens viermal je Durchgang.
export function comeBack(queue, index, item) {
  if (!item.cardId || item.again || queue.filter((x) => x.again).length >= 4) return;
  queue.splice(Math.min(queue.length, index + 4), 0, { ...item, kind: item.kind === "build" ? "build" : "say", fresh: false, again: true });
}
