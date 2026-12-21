// Stellt die Tagesrunde aus den Schwerpunkten zusammen.
import { dueIds, unseenIds } from "./srs.js";
import { daysBetween } from "./dates.js";
import { chatLevel } from "./progress.js";

export const FOCUS_LABELS = ["aus", "wenig", "mittel", "viel"];

export const AREA_SIZES = {
  speak: [null, { review: 4, new: 2 }, { review: 7, new: 3 }, { review: 10, new: 4 }],
  vocab: [null, { review: 6, new: 3 }, { review: 10, new: 5 }, { review: 15, new: 8 }],
  grammar: [null, 3, 6, Infinity],
};

function itemsStep(area, items, state, today, size) {
  const ids = items.map((x) => x.id);
  const box = (id) => state.cards[id].box;
  const allDue = dueIds(state.cards, ids, today);
  // Was am wenigsten sitzt, kommt zuerst dran; ein Teil der Plätze gehört dem, was am längsten wartet.
  const hard = [...allDue].sort((a, b) => box(a) - box(b)).slice(0, Math.ceil(size.review * 0.7));
  const due = [...hard, ...allDue.filter((id) => !hard.includes(id))].slice(0, size.review);
  // Bei Rückstand erst wiederholen, dann Neues.
  const room = allDue.length > 2 * size.review ? 0 : allDue.length > size.review ? Math.ceil(size.new / 2) : size.new;
  const order = new Map(items.map((x, i) => [x.id, i]));
  const level = new Map(items.map((x) => [x.id, x.level ?? 1]));
  const newIds = unseenIds(state.cards, ids)
    .sort((a, b) => level.get(a) - level.get(b) || order.get(a) - order.get(b))
    .slice(0, room);
  let reviewIds = due;
  if (!due.length && !newIds.length) {
    reviewIds = ids
      .filter((id) => state.cards[id])
      .sort((a, b) => {
        const ca = state.cards[a], cb = state.cards[b];
        return ca.box - cb.box || (ca.due < cb.due ? -1 : ca.due > cb.due ? 1 : 0) || order.get(a) - order.get(b);
      })
      .slice(0, size.review);
  }
  const itemIds = [...reviewIds, ...newIds];
  return itemIds.length ? { type: "items", area, itemIds, newIds } : null;
}

function grammarStep(state, content, limit) {
  const lessons = content.lessons;
  if (!lessons.length) return null;
  let lesson = lessons.find((l) => !state.grammar[l.id]?.done);
  if (!lesson) {
    // Alles geschafft: was im Gespräch schiefging, sonst was am längsten her ist.
    const rank = (l) => [-(state.mistakes[l.id] ?? 0), state.grammar[l.id].last ?? ""];
    lesson = [...lessons].sort((a, b) => { const [ma, da] = rank(a), [mb, db] = rank(b); return ma - mb || (da < db ? -1 : da > db ? 1 : 0); })[0];
  }
  return { type: "grammar", lessonId: lesson.id, limit, withExplanation: state.grammar[lesson.id] === undefined };
}

// Passend zum neuen Thema und zum Niveau; was lange nicht dran war, zuerst.
function roleplayStep(content, speakStep, state, today) {
  if (!content.roleplays.length) return null;
  const recent = (r) => { const last = state.roleplays?.[r.id]; return !!last && daysBetween(last, today) < 5; };
  const level = chatLevel(state, content) >= 2 ? 2 : 1;
  const firstNew = speakStep?.newIds[0];
  const topic = firstNew && (content.phrases.find((p) => p.id === firstNew) ?? state.custom.find((p) => p.id === firstNew))?.topic;
  const byAge = content.roleplays
    .filter((r) => (r.level ?? 1) <= level)
    .sort((a, b) => ((state.roleplays?.[a.id] ?? "") < (state.roleplays?.[b.id] ?? "") ? -1 : (state.roleplays?.[a.id] ?? "") > (state.roleplays?.[b.id] ?? "") ? 1 : 0) || b.level - a.level);
  const fit = byAge.find((r) => r.topic === topic && !recent(r)) ?? byAge[0];
  return fit ? { type: "roleplay", roleplayId: fit.id } : null;
}

// Selbst Gemerktes ist wichtiger als der Lehrplan.
const own = (list) => list.map((x) => ({ ...x, level: 0 }));

export function buildRound({ state, content, today, hasAI }) {
  const focus = state.settings.focus;
  const steps = [];
  let speak = null;
  if (focus.speak > 0) {
    speak = itemsStep("speak", [...own(state.custom), ...content.phrases], state, today, AREA_SIZES.speak[focus.speak]);
    if (speak) steps.push(speak);
  }
  if (focus.vocab > 0) {
    const vocab = itemsStep("vocab", [...own(state.customWords), ...content.words], state, today, AREA_SIZES.vocab[focus.vocab]);
    if (vocab) steps.push(vocab);
  }
  if (focus.grammar > 0) {
    const grammar = grammarStep(state, content, AREA_SIZES.grammar[focus.grammar]);
    if (grammar) steps.push(grammar);
  }
  if (focus.speak >= 2 && hasAI) {
    const roleplay = roleplayStep(content, speak, state, today);
    if (roleplay) steps.push(roleplay);
  }
  return steps;
}
