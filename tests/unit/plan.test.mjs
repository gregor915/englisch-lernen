import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRound, FOCUS_LABELS, AREA_SIZES } from "../../js/plan.js";
import { defaultState } from "../../js/storage.js";
import { fixtureContent } from "../helpers/fixtures.mjs";
import { CONTENT } from "../../js/content.js";
import { review } from "../../js/srs.js";
import { addDays, daysBetween } from "../../js/dates.js";

const T = "2026-12-21";
const base = () => defaultState();
test("Stufen und Größen", () => {
  assert.deepEqual(FOCUS_LABELS, ["aus", "wenig", "mittel", "viel"]);
  assert.deepEqual(AREA_SIZES.grammar, [null, 3, 5, 9]);
  assert.deepEqual(AREA_SIZES.speak[3], { review: 8, new: 4 });
});
test("frische Runde mit Standard-Schwerpunkt", () => {
  const steps = buildRound({ state: base(), content: fixtureContent(), today: T });
  assert.deepEqual(steps.map((s) => s.type), ["items", "items", "grammar"]);
  assert.equal(steps[0].area, "speak"); assert.equal(steps[1].area, "vocab");
  assert.deepEqual(steps[0].itemIds, ["p1", "p2", "p3", "p4"]); assert.deepEqual(steps[0].newIds, ["p1", "p2", "p3", "p4"]);
  assert.deepEqual(steps[1].itemIds, ["w1", "w2", "w3", "w4"]);
  assert.deepEqual(steps[2], { type: "grammar", lessonId: "g1", limit: 5, withExplanation: true });
});
test("erst Basis, dann Aufbau", () => {
  const s = base(); for (let i = 1; i <= 5; i++) s.cards["p" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T })[0].newIds, ["p7", "p8", "p9", "p10"]);
});
test("nur Grammatik", () => {
  const s = base(); s.settings.focus = { speak: 0, vocab: 0, grammar: 3 };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T }), [{ type: "grammar", lessonId: "g1", limit: 9, withExplanation: true }]);
});
test("Fälliges vor Neuem", () => {
  const s = base(); s.cards.p7 = { box: 2, due: "2026-12-20", streak: 1, seen: 2 };
  const st = buildRound({ state: s, content: fixtureContent(), today: T })[0];
  assert.equal(st.itemIds[0], "p7"); assert.deepEqual(st.newIds, ["p1", "p2", "p3", "p4"]);
});
test("nichts fällig, nichts neu → auffüllen", () => {
  const s = base(); s.settings.focus = { speak: 3, vocab: 0, grammar: 0 };
  for (let i = 1; i <= 12; i++) s.cards["p" + i] = { box: i <= 2 ? 1 : 4, due: "2027-01-10", streak: 1, seen: 1 };
  const st = buildRound({ state: s, content: fixtureContent(), today: T })[0];
  assert.equal(st.itemIds.length, 8); assert.deepEqual(st.itemIds.slice(0, 2), ["p1", "p2"]); assert.deepEqual(st.newIds, []);
});
test("alle Lektionen fertig → meiste Fehler", () => {
  const s = base(); s.grammar = { g1: { done: true, best: 1 }, g2: { done: true, best: 1 }, g3: { done: true, best: 1 } }; s.mistakes = { g2: 4 };
  const g = buildRound({ state: s, content: fixtureContent(), today: T }).find((x) => x.type === "grammar");
  assert.equal(g.lessonId, "g2"); assert.equal(g.withExplanation, false);
});
test("eigene Sätze und Wörter zählen mit", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 1, grammar: 0 };
  for (let i = 1; i <= 12; i++) { s.cards["p" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 }; s.cards["w" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 }; }
  s.custom = [{ id: "c-1", en: "Hi", de: "Hallo" }]; s.customWords = [{ id: "cw-1", en: "dog", de: "Hund" }];
  const steps = buildRound({ state: s, content: fixtureContent(), today: T });
  assert.deepEqual(steps[0].newIds, ["c-1"]); assert.deepEqual(steps[1].newIds, ["cw-1"]);
});
test("Schwieriges zuerst, dann nach Fälligkeit", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 0, grammar: 0 };
  s.cards = { p1: { box: 5, due: "2026-11-01" }, p2: { box: 1, due: "2026-12-20" }, p3: { box: 1, due: "2026-12-10" } };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T })[0].itemIds.slice(0, 3), ["p3", "p2", "p1"]);
});
test("viel Rückstand → weniger Neues, aber nie gar nichts", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 0, grammar: 0 }; // 4 Wiederholungen pro Runde
  for (let i = 1; i <= 9; i++) s.cards["p" + i] = { box: 2, due: "2026-12-01" };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T })[0].newIds.length, 2);
});
test("eigene Sätze kommen vor neuen Inhalten", () => {
  const s = base(); s.custom = [{ id: "c-1", en: "Hi", de: "Hallo" }];
  assert.equal(buildRound({ state: s, content: fixtureContent(), today: T })[0].newIds[0], "c-1");
});
test("alle Lektionen fertig → die am längsten nicht geübte", () => {
  const s = base(); s.grammar = { g1: { done: true, best: 1, last: "2026-12-20" }, g2: { done: true, best: 1, last: "2026-12-01" }, g3: { done: true, best: 1, last: "2026-12-10" } };
  assert.equal(buildRound({ state: s, content: fixtureContent(), today: T }).find((x) => x.type === "grammar").lessonId, "g2");
});
test("Thema der Woche: passende Sätze und Wörter zuerst, am Ende das Gespräch", () => {
  const s = base(); s.theme = { week: "x", scene: "bill" };
  const steps = buildRound({ state: s, content: CONTENT, today: T });
  assert.ok(steps[0].newIds.every((id) => CONTENT.phrases.find((p) => p.id === id).topic === "restaurant"));
  assert.deepEqual(steps.at(-1), { type: "talk", sceneId: "bill", stage: 1, isNew: true });
  assert.equal(steps.find((x) => x.type === "form").form, "react");
});
test("kurze Runde: Wiederholen und Gespräch, nichts Neues", () => {
  const s = base(); for (const p of CONTENT.phrases.slice(0, 12)) s.cards[p.id] = { box: 1, due: T, streak: 1, seen: 1 };
  const steps = buildRound({ state: s, content: CONTENT, today: T, short: true });
  assert.deepEqual(steps.map((x) => x.type), ["items", "talk"]); assert.equal(steps[0].itemIds.length, 6); assert.deepEqual(steps[0].newIds, []);
});
test("Sätze aus dem letzten Gespräch kommen am nächsten Tag dran, nicht am selben", () => {
  const s = base(); s.repair = [{ en: "a", de: "b", day: T, tries: 0 }];
  assert.deepEqual(buildRound({ state: s, content: CONTENT, today: T })[0].repairs, []);
  assert.equal(buildRound({ state: s, content: CONTENT, today: addDays(T, 1) })[0].repairs.length, 1);
});
test("Wiederholungsplan hält sechs Monate durch", () => {
  // 85 % richtig, die Hälfte des Neuen gleich gewusst, tägliche Runde mit echten Inhalten
  const content = { ...CONTENT, lessons: [], scenes: [] };
  const s = base(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let day = T, worst = 0; const missedOn = {};
  for (let d = 0; d < 180; d++, day = addDays(day, 1)) {
    for (const step of buildRound({ state: s, content, today: day })) for (const id of step.itemIds ?? []) {
      if (missedOn[id]) { if (d > 30) worst = Math.max(worst, daysBetween(missedOn[id], day)); delete missedOn[id]; }
      const ok = rnd() < 0.85; s.cards[id] = review(s.cards[id], ok, day, { quick: rnd() < 0.5 }); if (!ok) missedOn[id] = day;
    }
  }
  const seen = Object.keys(s.cards).length, due = Object.values(s.cards).filter((c) => c.due <= day).length;
  assert.ok(worst <= 5, `Vergessenes kommt nach höchstens 5 Tagen wieder, war ${worst}`);
  assert.ok(due <= 90, `Rückstand ${due}`); assert.ok(seen >= 500, `gesehen ${seen}`);
});
