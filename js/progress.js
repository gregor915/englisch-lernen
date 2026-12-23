// Fortschritt: Wochenziel, Mission, Zähler, Fehler-Themen, Meilensteine.
import { addDays, daysBetween, isoWeekKey, weekDays } from "./dates.js";
import { isKnown } from "./srs.js";
import { STEPS, levelOf } from "./level.js";

// Auch freies Üben zählt als Übungstag, nicht nur die Tagesrunde.
const SPOKEN_FOR_DAY = 10;

export function recordSpoken(state, today, n = 1) {
  state.stats.spokenTotal += n;
  state.stats.history[today] = (state.stats.history[today] ?? 0) + n;
  if (state.stats.history[today] >= SPOKEN_FOR_DAY) markPracticed(state, today);
}

export function spokenOn(state, day) {
  return state.stats.history[day] ?? 0;
}

export function markPracticed(state, today) {
  if (!state.practiceDays.includes(today)) state.practiceDays.push(today);
}

export function weekProgress(state, today) {
  const days = weekDays(today).map((d) => state.practiceDays.includes(d));
  return { done: days.filter(Boolean).length, goal: state.settings.weeklyGoal, days };
}

export function weeklySpoken(state, today, weeks = 8) {
  const perWeek = {};
  for (const [day, count] of Object.entries(state.stats.history)) {
    const key = isoWeekKey(day);
    perWeek[key] = (perWeek[key] ?? 0) + count;
  }
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const week = isoWeekKey(addDays(today, -7 * i));
    out.push({ week, count: perWeek[week] ?? 0 });
  }
  return out;
}

export function rolloverMission(state, missionCount, today) {
  const week = isoWeekKey(today);
  if (state.mission.week === week || missionCount <= 0) return;
  state.mission = { week, index: (state.mission.index + 1) % missionCount, done: false };
}

export function currentMission(state, missions) {
  if (state.mission.index < 0 || !missions.length) return null;
  return { mission: missions[state.mission.index % missions.length], done: state.mission.done };
}

export function completeMission(state) {
  state.mission.done = true;
}

export function recordMistake(state, lessonId) {
  state.mistakes[lessonId] = (state.mistakes[lessonId] ?? 0) + 1;
}

export function suggestedLesson(state, today) {
  let best = null;
  for (const [id, count] of Object.entries(state.mistakes)) {
    if (count < 3) continue;
    const last = state.suggested[id];
    if (last && daysBetween(last, today) < 7) continue;
    if (!best || count > state.mistakes[best]) best = id;
  }
  return best;
}

export function markSuggested(state, lessonId, today) {
  state.suggested[lessonId] = today;
}

export function resetMistakes(state, lessonId) {
  delete state.mistakes[lessonId];
}

function knownCount(state, ids) {
  return ids.filter((id) => isKnown(state.cards[id])).length;
}

export function areaCounts(state, content) {
  const phraseIds = [...content.phrases.map((p) => p.id), ...state.custom.map((p) => p.id)];
  const wordIds = [...content.words.map((w) => w.id), ...state.customWords.map((w) => w.id)];
  return {
    phrasesKnown: knownCount(state, phraseIds),
    phrasesTotal: phraseIds.length,
    wordsKnown: knownCount(state, wordIds),
    wordsTotal: wordIds.length,
    grammarDone: content.lessons.filter((l) => state.grammar[l.id]?.done).length,
    grammarTotal: content.lessons.length,
  };
}

// Wie einfach die Figuren reden, 1 bis 4. Folgt Sprechen und Hören, im Zweifel leichter.
export function chatLevel(state) {
  return [1, 1, 1, 2, 3, 4][Math.floor((levelOf(state, "speak") + levelOf(state, "listen")) / 2)];
}

export const MILESTONES = [
  { id: "spoken-50", titleDe: "50 Sätze laut gesagt" },
  { id: "spoken-100", titleDe: "100 Sätze laut gesagt" },
  { id: "spoken-500", titleDe: "500 Sätze laut gesagt" },
  { id: "spoken-1000", titleDe: "1000 Sätze laut gesagt" },
  { id: "spoken-5000", titleDe: "5000 Sätze laut gesagt" },
  { id: "talk-1", titleDe: "Erstes Gespräch geschafft" },
  { id: "talk-12", titleDe: "Alle zwölf Situationen einmal geschafft" },
  { id: "talk-top", titleDe: "Eine Situation auf der höchsten Stufe" },
  { id: "phrases-50", titleDe: "50 Sätze kann ich" },
  { id: "phrases-200", titleDe: "200 Sätze kann ich" },
  { id: "words-100", titleDe: "100 Wörter kann ich" },
  { id: "words-300", titleDe: "300 Wörter kann ich" },
  { id: "grammar-basis", titleDe: "Alle Basis-Lektionen geschafft" },
  { id: "grammar-aufbau-1", titleDe: "Erste Aufbau-Lektion geschafft" },
  { id: "story-1", titleDe: "Erste Geschichte vorgelesen" },
  { id: "weeks-4", titleDe: "4 Wochen das Wochenziel geschafft" },
  { id: "weeks-12", titleDe: "12 Wochen das Wochenziel geschafft" },
];

function weeksWithGoal(state) {
  const perWeek = {};
  for (const day of state.practiceDays) perWeek[isoWeekKey(day)] = (perWeek[isoWeekKey(day)] ?? 0) + 1;
  return Object.values(perWeek).filter((n) => n >= state.settings.weeklyGoal).length;
}

export function milestones(state, content) {
  const c = areaCounts(state, content);
  const basis = content.lessons.filter((l) => (l.level ?? 1) === 1);
  const aufbau = content.lessons.filter((l) => l.level === 2);
  const total = state.stats.spokenTotal;
  const talks = Object.values(state.scenes ?? {}).filter((s) => s.passed);
  const reached = {
    "spoken-50": total >= 50,
    "spoken-100": total >= 100,
    "spoken-500": total >= 500,
    "spoken-1000": total >= 1000,
    "spoken-5000": total >= 5000,
    "talk-1": talks.length >= 1,
    "talk-12": talks.length >= 12,
    "talk-top": talks.some((s) => s.passed >= STEPS),
    "phrases-50": c.phrasesKnown >= 50,
    "phrases-200": c.phrasesKnown >= 200,
    "words-100": c.wordsKnown >= 100,
    "words-300": c.wordsKnown >= 300,
    "grammar-basis": basis.length > 0 && basis.every((l) => state.grammar[l.id]?.done),
    "grammar-aufbau-1": aufbau.some((l) => state.grammar[l.id]?.done),
    "story-1": Object.values(state.stories).some((s) => s?.done),
    "weeks-4": weeksWithGoal(state) >= 4,
    "weeks-12": weeksWithGoal(state) >= 12,
  };
  return MILESTONES.map((m) => ({ ...m, reached: reached[m.id] }));
}
