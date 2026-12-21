import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultState } from "../../js/storage.js";
import { recordSpoken, spokenOn, markPracticed, weekProgress, weeklySpoken, rolloverMission, currentMission, completeMission,
  recordMistake, suggestedLesson, markSuggested, resetMistakes, areaCounts, chatLevel, MILESTONES, milestones } from "../../js/progress.js";
import { fixtureContent } from "../helpers/fixtures.mjs";

const T = "2026-12-23"; // Mittwoch
test("Wochenfortschritt", () => {
  const s = defaultState(); s.practiceDays = ["2026-12-20", "2026-12-21", "2026-12-23"];
  assert.deepEqual(weekProgress(s, T), { done: 2, goal: 4, days: [true, false, true, false, false, false, false] });
});
test("markPracticed nur einmal pro Tag", () => { const s = defaultState(); markPracticed(s, T); markPracticed(s, T); assert.deepEqual(s.practiceDays, [T]); });
test("gesprochene Sätze pro Tag", () => {
  const s = defaultState(); recordSpoken(s, T, 3); recordSpoken(s, "2026-12-24");
  assert.equal(s.stats.spokenTotal, 4); assert.deepEqual(s.stats.history, { [T]: 3, "2026-12-24": 1 }); assert.equal(spokenOn(s, T), 3);
  assert.equal(spokenOn(s, "2026-12-01"), 0);
});
test("Wochenbalken", () => {
  const s = defaultState(); recordSpoken(s, "2026-12-15", 5); recordSpoken(s, T, 2);
  assert.deepEqual(weeklySpoken(s, T, 3), [{ week: "2026-W50", count: 0 }, { week: "2026-W51", count: 5 }, { week: "2026-W52", count: 2 }]);
});
test("Mission wechselt wöchentlich", () => {
  const s = defaultState(); rolloverMission(s, 3, T); assert.deepEqual(s.mission, { week: "2026-W52", index: 0, done: false });
  completeMission(s); rolloverMission(s, 3, "2026-12-27"); assert.equal(s.mission.done, true);
  rolloverMission(s, 3, "2026-12-28"); assert.deepEqual(s.mission, { week: "2026-W53", index: 1, done: false });
  assert.deepEqual(currentMission(s, ["m1", "m2", "m3"]), { mission: "m2", done: false });
  assert.equal(currentMission(defaultState(), ["m1"]), null);
});
test("Lektionsvorschlag nach 3 Fehlern, dann 7 Tage Pause", () => {
  const s = defaultState(); recordMistake(s, "g08"); recordMistake(s, "g08"); assert.equal(suggestedLesson(s, T), null);
  recordMistake(s, "g08"); assert.equal(suggestedLesson(s, T), "g08");
  markSuggested(s, "g08", T); assert.equal(suggestedLesson(s, "2026-12-29"), null); assert.equal(suggestedLesson(s, "2026-12-30"), "g08");
  resetMistakes(s, "g08"); assert.equal(suggestedLesson(s, "2026-12-30"), null);
});
test("Zähler je Bereich", () => {
  const c = fixtureContent(); const s = defaultState();
  s.cards = { p1: { box: 3 }, p2: { box: 1 }, w1: { box: 4 } }; s.grammar = { g1: { done: true, best: 0.8 } }; s.custom = [{ id: "c-1", en: "Hi", de: "Hallo" }];
  assert.deepEqual(areaCounts(s, c), { phrasesKnown: 1, phrasesTotal: 13, wordsKnown: 1, wordsTotal: 12, grammarDone: 1, grammarTotal: 3 });
});
test("Gesprächs-Niveau", () => {
  const c = fixtureContent(); const s = defaultState(); assert.equal(chatLevel(s, c), 1);
  for (let i = 1; i <= 8; i++) s.grammar["x" + i] = { done: true, best: 1 }; assert.equal(chatLevel(s, c), 2);
  for (let i = 9; i <= 16; i++) s.grammar["x" + i] = { done: true, best: 1 }; assert.equal(chatLevel(s, c), 3);
});
test("Meilensteine", () => {
  assert.equal(MILESTONES.length, 12);
  const s = defaultState(); s.stats.spokenTotal = 120; const m = Object.fromEntries(milestones(s, fixtureContent()).map((x) => [x.id, x.reached]));
  assert.equal(m["spoken-50"], true); assert.equal(m["spoken-100"], true); assert.equal(m["spoken-500"], false); assert.equal(m["story-1"], false);
  s.stories.s1 = { done: true }; s.practiceDays = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"];
  const m2 = Object.fromEntries(milestones(s, fixtureContent()).map((x) => [x.id, x.reached]));
  assert.equal(m2["story-1"], true); assert.equal(m2["weeks-4"], false);
});
test("auch freies Üben zählt als Übungstag – ab zehn gesprochenen Sätzen", () => {
  const s = defaultState(); recordSpoken(s, T, 9); assert.deepEqual(s.practiceDays, []);
  recordSpoken(s, T); recordSpoken(s, T); assert.deepEqual(s.practiceDays, [T]);
});
