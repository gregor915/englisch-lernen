// Stellt die Tagesrunde zusammen: Aufwärmen und Neues, Übungsform des Tages, Grammatik, Gespräch.
import { dueIds, unseenIds } from "./srs.js";
import { sortForLevel, nextLesson, bandOf } from "./level.js";
import { chooseForm, formItems } from "./coach.js";
import { dueRepairs, pickTalk, themeScene } from "./scenes.js";

export const FOCUS_LABELS = ["aus", "wenig", "mittel", "viel"];

export const AREA_SIZES = {
  speak: [null, { review: 4, new: 2 }, { review: 6, new: 3 }, { review: 8, new: 4 }],
  vocab: [null, { review: 4, new: 3 }, { review: 7, new: 4 }, { review: 10, new: 7 }],
  grammar: [null, 3, 5, 9],
};
const SHORT = { review: 6, new: 0 };

function itemsStep(area, items, state, today, size, first) {
  const ids = items.map((x) => x.id);
  const box = (id) => (state.cards[id].streak === 0 ? 0 : state.cards[id].box); // zuletzt Vergessenes ganz nach vorn
  const allDue = dueIds(state.cards, ids, today);
  // Was am wenigsten sitzt, kommt zuerst dran; ein Teil der Plätze gehört dem, was am längsten wartet.
  // Bei Rückstand weniger Neues, aber nie gar nichts: Sonst kommt man über dieselben Sätze nicht hinaus.
  const behind = allDue.length / size.review;
  const room = Math.min(size.new, behind > 3 ? 1 : behind > 1 ? 2 : size.new);
  const places = size.review + size.new - room;
  const hard = [...allDue].sort((a, b) => box(a) - box(b)).slice(0, Math.ceil(places * 0.7));
  const due = [...hard, ...allDue.filter((id) => !hard.includes(id))].slice(0, places);
  const sorted = sortForLevel(items, bandOf(state, area));
  const own = sorted.filter((x) => x.level === 0), rest = sorted.filter((x) => x.level !== 0);
  const newIds = unseenIds(state.cards, [...own, ...rest.filter(first), ...rest.filter((x) => !first(x))].map((x) => x.id)).slice(0, room);
  let reviewIds = due;
  if (!due.length && !newIds.length) {
    reviewIds = ids.filter((id) => state.cards[id]).sort((a, b) => {
      const ca = state.cards[a], cb = state.cards[b];
      return ca.box - cb.box || (ca.due < cb.due ? -1 : ca.due > cb.due ? 1 : 0);
    }).slice(0, size.review);
  }
  const itemIds = [...reviewIds, ...newIds];
  return itemIds.length ? { type: "items", area, itemIds, newIds } : null;
}

function grammarStep(state, content, limit, theme) {
  const lessons = content.lessons;
  if (!lessons.length) return null;
  let lesson = nextLesson(state, lessons);
  if (!lesson) {
    // Alles geschafft: was im Gespräch schiefging, dann was zum Thema passt, sonst was am längsten her ist.
    const rank = (l) => [-(state.mistakes[l.id] ?? 0), state.grammar[l.id].last ?? "", theme?.lessons.includes(l.id) ? 0 : 1];
    lesson = [...lessons].sort((a, b) => { const [ma, da, ta] = rank(a), [mb, db, tb] = rank(b); return ma - mb || (da < db ? -1 : da > db ? 1 : 0) || ta - tb; })[0];
  }
  return { type: "grammar", lessonId: lesson.id, limit, withExplanation: state.grammar[lesson.id] === undefined };
}

// Selbst Gemerktes ist wichtiger als der Lehrplan.
const own = (list) => list.map((x) => ({ ...x, level: 0 }));

// `short`: für wenig Zeit, nur Aufwärmen und Gespräch.
export function buildRound({ state, content, today, short = false }) {
  const focus = state.settings.focus;
  const theme = content.scenes.length ? themeScene(state, content.scenes) : null;
  const steps = [];
  const repairs = dueRepairs(state, today).slice(0, 3);
  if (focus.speak > 0 || short) {
    const size = short ? SHORT : AREA_SIZES.speak[focus.speak];
    const speak = itemsStep("speak", [...own(state.custom), ...content.phrases], state, today, size, (p) => !!theme?.topics.includes(p.topic))
      ?? (repairs.length ? { type: "items", area: "speak", itemIds: [], newIds: [] } : null);
    if (speak) steps.push({ ...speak, repairs });
  }
  if (!short) {
    if (focus.vocab > 0) {
      const vocab = itemsStep("vocab", [...own(state.customWords), ...content.words], state, today, AREA_SIZES.vocab[focus.vocab], (w) => !!theme?.words.includes(w.group));
      if (vocab) steps.push(vocab);
    }
    const pick = focus.speak > 0 && chooseForm(state, content);
    if (pick) steps.push({ type: "form", ...pick, items: formItems(state, content, pick.form) });
    if (focus.grammar > 0) {
      const grammar = grammarStep(state, content, AREA_SIZES.grammar[focus.grammar], theme);
      if (grammar) steps.push(grammar);
    }
  }
  if (theme && (short || focus.speak >= 2)) steps.push({ type: "talk", ...pickTalk(state, content.scenes, today) });
  return steps;
}
