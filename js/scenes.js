// Situationen: Welche ist diese Woche Thema, welche Stufe passt, und was bleibt vom Gespräch hängen?
import { STEPS, levelOf, recordOutcome } from "./level.js";
import { parseTalk, talkResult, turnScore } from "./dialogue.js";
import { daysBetween, isoWeekKey } from "./dates.js";

export const SCENE_GROUPS = [{ id: "alltag", title: "Alltag" }, { id: "unterwegs", title: "Unterwegs" }, { id: "familie", title: "Familie" }];

export const sceneState = (state, id) => state.scenes[id] ?? { passed: 0, plays: {}, last: "" };
const played = (state, id) => sceneState(state, id).last;

const parsed = new Map();
export function talkOf(scene, stage) {
  const key = scene.stages ? `${scene.id}-${stage}` : scene.id;
  if (!parsed.has(key)) parsed.set(key, parseTalk(scene.stages ? scene.stages[stage - 1].talk : scene.talk));
  return parsed.get(key);
}

// Weiter geht es mit der nächsten Stufe, aber nicht am selben Tag. Wer sicher spricht, fängt nicht ganz unten an.
export function nextStage(state, id, today) {
  const { passed, last } = sceneState(state, id);
  if (passed && last === today) return passed;
  const step = levelOf(state, "speak");
  return Math.max(1, Math.min(STEPS, step + 1, Math.max(passed + 1, step - 1)));
}
// So viele Stufen darf man sich selbst aussuchen.
export const openStages = (state, id) => Math.min(STEPS, Math.max(sceneState(state, id).passed + 1, levelOf(state, "speak")));

/* ---------- Thema der Woche ---------- */

// Noch nie Gespieltes in der Reihenfolge der Liste, dann das, was am längsten her ist. Nicht zweimal hintereinander dieselbe Gruppe.
export function rolloverTheme(state, scenes, today) {
  const week = isoWeekKey(today);
  if (state.theme.week === week && scenes.some((s) => s.id === state.theme.scene)) return;
  const before = scenes.find((s) => s.id === state.theme.scene);
  const pool = scenes.filter((s) => s.group !== before?.group);
  const open = pool.filter((s) => sceneState(state, s.id).passed < STEPS);
  const next = [...(open.length ? open : pool)].sort((a, b) => (played(state, a.id) < played(state, b.id) ? -1 : played(state, a.id) > played(state, b.id) ? 1 : 0))[0];
  state.theme = { week, scene: next.id };
}
export const themeScene = (state, scenes) => scenes.find((s) => s.id === state.theme.scene) ?? scenes[0];

// Abwechselnd: das Thema der Woche und etwas, das schon einmal dran war. Gemischt bleibt mehr hängen als dreimal dasselbe.
export function pickTalk(state, scenes, today) {
  const theme = themeScene(state, scenes);
  const lastOne = scenes.map((s) => ({ s, last: played(state, s.id) })).filter((x) => x.last).sort((a, b) => (a.last < b.last ? 1 : -1))[0]?.s;
  let scene = theme;
  if (lastOne?.id === theme.id) {
    const old = scenes.filter((s) => s.id !== theme.id && played(state, s.id) && daysBetween(played(state, s.id), today) >= 3);
    scene = old.sort((a, b) => (played(state, a.id) < played(state, b.id) ? -1 : 1))[0] ?? theme;
  }
  return { sceneId: scene.id, stage: nextStage(state, scene.id, today), isNew: !played(state, scene.id) };
}

/* ---------- Nach dem Gespräch ---------- */

export const talkDifficulty = (stage) => 0.4 + 0.9 * stage;
const MAX_REPAIR = 6;

// Bewertet jede Antwort, merkt sich den Stand und die Stellen, die noch einmal drankommen.
export function recordTalk(state, scene, stage, talk, today) {
  const result = talkResult(talk);
  for (const t of talk.turns) recordOutcome(state, "speak", turnScore(t), talkDifficulty(stage));
  const nodes = talkOf(scene, stage);
  for (const id of result.repair) {
    const { en, de } = nodes.get(id).help[0];
    state.repair = [...state.repair.filter((r) => r.en !== en), { en, de, day: today, tries: 0 }].slice(-MAX_REPAIR);
  }
  if (scene.stages) {
    const s = sceneState(state, scene.id);
    const passed = result.reached && result.helped <= 1;
    state.scenes[scene.id] = { passed: passed ? Math.max(s.passed, stage) : s.passed, plays: { ...s.plays, [stage]: (s.plays[stage] ?? 0) + 1 }, last: today };
    return { ...result, passed, unlocked: passed && stage > s.passed && stage < STEPS };
  }
  return result;
}

// Stellen von gestern: gekonnt fliegen sie raus, sonst kommen sie bis zu dreimal wieder.
export const dueRepairs = (state, today) => state.repair.filter((r) => r.day !== today);
export function settleRepair(state, en, correct, today) {
  state.repair = state.repair.flatMap((r) => (r.en !== en ? [r] : correct || r.tries >= 2 ? [] : [{ ...r, tries: (r.tries ?? 0) + 1, day: today }]));
}

/* ---------- Prüfgespräch ---------- */

const CHECK_EVERY = 28, FIRST_AFTER = 6;
export function dueCheck(state, checks, today) {
  const last = state.checks.at(-1);
  if (last ? daysBetween(last.day, today) < CHECK_EVERY : state.practiceDays.length < FIRST_AFTER) return null;
  return checks[state.checks.length % checks.length];
}
