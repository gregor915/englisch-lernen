// Kartei-Wiederholung (Leitner). Fach 0–8, Abstände in Tagen.
import { addDays } from "./dates.js";

export const INTERVALS = [0, 1, 2, 4, 7, 14, 30, 60, 120];
export const KNOWN_BOX = 3;
const MAX_BOX = INTERVALS.length - 1;

export function review(card, correct, today) {
  // Vor der Zeit geübt und gekonnt: schön, aber kein Aufstieg.
  if (correct && card && card.due > today) return { ...card, seen: (card.seen ?? 0) + 1 };
  const prev = card ?? { box: 0, due: today, streak: 0, seen: 0 };
  if (correct) {
    const box = Math.min(prev.box + 1, MAX_BOX);
    return { box, due: addDays(today, INTERVALS[box]), streak: prev.streak + 1, seen: prev.seen + 1 };
  }
  // Einmal vergessen wirft nicht alles um: morgen wieder, drei Fächer zurück.
  return { box: Math.max(1, prev.box - 3), due: addDays(today, 1), streak: 0, seen: prev.seen + 1 };
}

export function isKnown(card) {
  return !!card && card.box >= KNOWN_BOX;
}

// Fällige Karten, die älteste Fälligkeit zuerst.
export function dueIds(cards, ids, today) {
  return ids
    .map((id, index) => ({ id, index, card: cards[id] }))
    .filter((x) => x.card && x.card.due <= today)
    .sort((a, b) => (a.card.due < b.card.due ? -1 : a.card.due > b.card.due ? 1 : a.index - b.index))
    .map((x) => x.id);
}

export function unseenIds(cards, ids) {
  return ids.filter((id) => !cards[id]);
}
