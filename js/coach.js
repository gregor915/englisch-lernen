// Der Trainer: wie schwer eine Aufgabe ist, welche Übungsform gerade passt und wann es Zeit für etwas Neues ist.
import { TARGET, chance, levelOf, skillOf, stalled } from "./level.js";
import { VARIATIONS } from "../data/variations.js";

const words = (en) => en.trim().split(/\s+/).length;
const limit = (n, max) => Math.min(max, Math.max(-max, n));

// Wie viel schwerer oder leichter eine Übungsform denselben Satz macht (in Stufen).
const FORM = { repeat: -1.2, choice: -0.8, hear: -0.1, say: 0, fill: 0.1, transform: 0.3, sentence: 0.4, build: 0.6, answer: 0.3, react: 0, ask: 0.1, describe: 0.5, retell: 0.4 };

// Grundwert je Inhalt: Basis 2, Aufbau 3,1; lange Sätze schwerer, Vertrautes leichter.
export function difficultyOf({ kind, en = "", level = 1, box = 0, fresh = false }) {
  const base = level >= 2 ? 3.1 : 2;
  return base + limit((words(en) - 5) * 0.12, 0.7) + (FORM[kind] ?? 0) - 0.2 * Math.min(box, 6) + (fresh ? 0.7 : 0);
}

// Welche Formen für eine bekannte Karte in Frage kommen: je sicherer, desto weniger Vorsagen.
function kindsFor(card, area, step, box) {
  if (area === "vocab") return ["say", ...(step <= 3 ? ["hear"] : []), ...(step >= 3 && card.exDe ? ["sentence"] : [])];
  return ["say", "hear", ...(step >= 3 && box >= 3 && VARIATIONS.has(card.en) ? ["build"] : [])];
}

// Die Form, die am ehesten in acht von zehn Fällen klappt – und die in dieser Runde noch nicht dauernd dran war.
export function pickKind(state, card, area, used = {}) {
  const box = state.cards[card.id]?.box ?? 0;
  let best = null;
  for (const kind of kindsFor(card, area, levelOf(state, area), box)) {
    const d = difficultyOf({ kind, en: card.en, level: card.level, box });
    const cost = Math.abs(chance(skillOf(state, kind === "hear" ? "listen" : area), d) - TARGET) + 0.07 * (used[kind] ?? 0);
    if (!best || cost < best.cost) best = { kind, d, cost };
  }
  used[best.kind] = (used[best.kind] ?? 0) + 1;
  return best;
}

/* ---------- Übungsform des Tages ---------- */

// `from`: ab dieser Sprech-Stufe. `n`: so viele Aufgaben je Runde.
export const FORMS = {
  build: { title: "Umbauen", from: 2, n: 5, why: "Den ersten Satz kennst du schon. Mach daraus einen neuen." },
  react: { title: "Reagieren", from: 2, n: 4, why: "Du liest, was gerade los ist, und sagst, was du sagen würdest. Viele Antworten passen." },
  ask: { title: "Selbst fragen", from: 2, n: 4, why: "Du weißt, was du erfahren möchtest. Stell die Frage dazu." },
  retell: { title: "Weitersagen", from: 3, n: 1, why: "Du hörst eine Nachricht und sagst in deinen Worten, worum es ging. Der genaue Wortlaut ist egal." },
  describe: { title: "Umschreiben", from: 3, n: 3, why: "Ein Wort fehlt dir? Erklär es mit anderen Wörtern. Das hilft in jedem Gespräch weiter." },
  tell: { title: "Frei erzählen", from: 4, n: 1, why: "Du erzählst eine Weile am Stück. Fehler sind hier egal, es geht ums Weiterreden." },
};
const MONTH = 16; // Übungstage, nach denen eine weitere Form dazukommt, auch ohne neue Stufe

// Neues gibt es mit steigender Stufe, mit der Zeit und wenn es stockt.
export function openForms(state) {
  const reach = levelOf(state, "speak") + Math.min(2, Math.floor(state.practiceDays.length / MONTH)) + (stalled(state, "speak") ? 1 : 0);
  return Object.keys(FORMS).filter((f) => FORMS[f].from <= reach);
}

const seenDay = (state, id) => state.forms.seen[id] ?? "";
const itemsOf = (form, state, content) => (form === "build"
  ? content.phrases.filter((p) => (state.cards[p.id]?.box ?? 0) >= 1 && VARIATIONS.has(p.en)).map((p) => ({ ...VARIATIONS.get(p.en), id: `build-${p.id}`, form, level: p.level }))
  : content.forms.filter((x) => x.form === form));
const hardness = (x) => (x.form === "retell" ? 2.2 + words(x.text) * 0.03 : difficultyOf({ kind: x.form, en: x.en, level: x.level ?? 1.5 }) + (x.level ? 0 : 0.5));

// Was lange nicht dran war, und davon das, was am besten passt.
export function formItems(state, content, form) {
  const fit = (x) => Math.abs(hardness(x) - skillOf(state, "speak"));
  return itemsOf(form, state, content)
    .sort((a, b) => (seenDay(state, a.id) < seenDay(state, b.id) ? -1 : seenDay(state, a.id) > seenDay(state, b.id) ? 1 : fit(a) - fit(b)))
    .slice(0, FORMS[form].n).map((x) => ({ ...x, kind: form, area: "speak", d: form === "tell" ? undefined : hardness(x) }));
}

// Erst eine Form, die sie noch nie hatte, sonst die, die am längsten her ist. Nie zweimal dieselbe hintereinander.
export function chooseForm(state, content) {
  const open = openForms(state).filter((f) => formItems(state, content, f).length >= Math.min(3, FORMS[f].n));
  const rest = open.length > 1 ? open.filter((f) => f !== state.forms.last) : open;
  const at = (f) => state.forms.used[f] ?? 0;
  const form = [...rest].sort((a, b) => at(a) - at(b))[0];
  return form ? { form, isNew: !at(form) } : null;
}

export function markForm(state, form, ids, today) {
  state.forms.last = form;
  state.forms.used[form] = Math.max(0, ...Object.values(state.forms.used)) + 1;
  for (const id of ids) state.forms.seen[id] = today;
}
