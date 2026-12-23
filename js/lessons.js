// Grammatik-Lektionen: welche Übungen kommen dran, wann ist eine Lektion geschafft?
import { resetMistakes } from "./progress.js";
import { solvedSentence } from "./clips.js";
import { difficultyOf } from "./coach.js";

const PASS = 0.6;
const MAX_EXTRA = 30;

// Zum Abschluss zählen nur die Übungen der Lektion; KI-Übungen kommen danach zur Wiederholung dazu.
function exercisesOf(state, lesson) {
  return state.grammar[lesson.id]?.done ? [...lesson.exercises, ...(state.extraExercises[lesson.id] ?? [])] : lesson.exercises;
}

// Eine Lektion kommt in Häppchen; `pos` merkt sich, wo es weitergeht.
export function takeExercises(state, lesson, limit) {
  const all = exercisesOf(state, lesson);
  const pos = state.grammar[lesson.id]?.pos ?? 0;
  const start = pos < all.length ? pos : 0;
  return all.slice(start, start + limit);
}

// Nach jeder einzelnen Übung aufrufen – so geht beim Abbrechen nichts verloren.
export function recordExercise(state, lesson, correct, today) {
  const prev = state.grammar[lesson.id] ?? { done: false, best: 0 };
  const total = exercisesOf(state, lesson).length;
  const pos = (prev.pos ?? 0) + 1;
  const right = (prev.right ?? 0) + (correct ? 1 : 0);
  if (pos < total) {
    state.grammar[lesson.id] = { done: prev.done, best: prev.best, pos, right, last: today };
    return;
  }
  const score = right / pos;
  state.grammar[lesson.id] = { done: prev.done || score >= PASS, best: Math.max(prev.best ?? 0, score), last: today };
  if (score >= PASS) resetMistakes(state, lesson.id);
}

export function restartLesson(state, lesson) {
  const g = state.grammar[lesson.id];
  if (g) { delete g.pos; delete g.right; }
}

export function addExtraExercises(state, lesson, exercises) {
  state.extraExercises[lesson.id] = [...(state.extraExercises[lesson.id] ?? []), ...exercises].slice(-MAX_EXTRA);
}

const FIELDS = { say: ["de", "en"], transform: ["instructionDe", "from", "en"], answer: ["questionEn", "questionDe", "en"] };

export function cleanExercises(list) {
  return (list ?? [])
    .filter((e) => FIELDS[e?.type]?.every((f) => typeof e[f] === "string" && e[f].trim()))
    .map((e) => Object.fromEntries([["type", e.type], ...FIELDS[e.type].map((f) => [f, e[f].trim()])]));
}

// Auf der untersten Stufe gibt es beim Auswählen nur zwei Wörter, ab „Mittel“ sagt man jeden zweiten, ab „Sicher“
// jeden Satz ganz, und als „Profi“ hört man die Vorlage nur noch.
export function toItems(exercises, step = 2, level = 1) {
  let choices = 0;
  const plain = exercises.map((e) => {
    const item = { ...e, kind: e.type, area: "grammar" };
    if (e.type === "choice" && (step >= 4 || (step === 3 && choices++ % 2))) return { ...item, kind: "fill", en: solvedSentence(e) };
    if (e.type === "choice" && step === 1) {
      const options = e.options.filter((_, i) => i === e.answer || i === (e.answer + 1) % e.options.length);
      return { ...item, options, answer: options.indexOf(e.options[e.answer]) };
    }
    return step >= 5 && (e.type === "transform" || e.type === "answer") ? { ...item, byEar: true } : item;
  });
  return plain.map((item) => ({ ...item, d: difficultyOf({ kind: item.kind, en: item.en ?? item.question, level }) }));
}
