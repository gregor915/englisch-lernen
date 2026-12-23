import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultState } from "../../js/storage.js";
import { takeExercises, recordExercise, restartLesson, addExtraExercises, cleanExercises, toItems } from "../../js/lessons.js";
import { fixtureContent } from "../helpers/fixtures.mjs";

const T = "2026-12-21";
const lesson = fixtureContent().lessons[0]; // 8 Übungen
const run = (s, results) => results.forEach((ok) => recordExercise(s, lesson, ok, T));
test("Lektion über mehrere Tage: weiter, wo man aufgehört hat", () => {
  const s = defaultState();
  assert.deepEqual(takeExercises(s, lesson, 3).map((e) => e.en), ["Sentence 0", "Sentence 1", "Sentence 2"]);
  run(s, [true, true]); // mitten im Häppchen abgebrochen
  assert.deepEqual(s.grammar.g1, { done: false, best: 0, pos: 2, right: 2, last: T });
  assert.equal(takeExercises(s, lesson, 3)[0].en, "Sentence 2");
  s.mistakes.g1 = 4; run(s, [true, true, true, false, true, false]);
  assert.deepEqual(s.grammar.g1, { done: true, best: 0.75, last: T }); assert.equal(s.mistakes.g1, undefined);
});
test("unter 60 % ist nicht geschafft und beginnt von vorn", () => {
  const s = defaultState(); run(s, [true, true, true, false, false, false, false, false]);
  assert.equal(s.grammar.g1.done, false); assert.equal(takeExercises(s, lesson, 3)[0].en, "Sentence 0");
});
test("geschafft bleibt geschafft", () => {
  const s = defaultState(); run(s, Array(8).fill(true)); run(s, Array(8).fill(false)); assert.equal(s.grammar.g1.done, true); assert.equal(s.grammar.g1.best, 1);
  run(s, [true]); restartLesson(s, lesson); assert.equal(takeExercises(s, lesson, 1)[0].en, "Sentence 0");
});
test("KI-Übungen gehören erst nach dem Abschluss zur Wiederholung, höchstens 30", () => {
  const s = defaultState(); addExtraExercises(s, lesson, [{ type: "say", de: "x", en: "Extra" }]);
  assert.equal(takeExercises(s, lesson, Infinity).length, 8);
  s.grammar.g1 = { done: true, best: 1 }; assert.equal(takeExercises(s, lesson, Infinity).at(-1).en, "Extra");
  addExtraExercises(s, lesson, Array.from({ length: 40 }, (_, i) => ({ type: "say", de: "x", en: "E" + i }))); assert.equal(s.extraExercises.g1.length, 30);
});
test("KI-Übungen: nur vollständige bleiben", () => {
  const ok = cleanExercises([{ type: "say", de: "a", en: "b", instructionDe: "", from: "", questionEn: "", questionDe: "" }, { type: "say", de: "", en: "b" }, { type: "transform", instructionDe: "i", from: "f", en: "e" }, { type: "answer", questionEn: "q", questionDe: "", en: "e" }]);
  assert.deepEqual(ok, [{ type: "say", de: "a", en: "b" }, { type: "transform", instructionDe: "i", from: "f", en: "e" }]);
});
test("Übungen werden zu Übungsschritten", () => { const [{ d, ...item }] = toItems([{ type: "say", de: "a", en: "b" }]); assert.deepEqual(item, { type: "say", kind: "say", area: "grammar", de: "a", en: "b" }); assert.ok(d > 0); });
