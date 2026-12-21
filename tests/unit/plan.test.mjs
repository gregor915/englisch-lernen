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
  assert.deepEqual(AREA_SIZES.grammar, [null, 3, 6, Infinity]);
  assert.deepEqual(AREA_SIZES.speak[3], { review: 10, new: 4 });
});
test("frische Runde mit Standard-Schwerpunkt", () => {
  const steps = buildRound({ state: base(), content: fixtureContent(), today: T, hasAI: true });
  assert.deepEqual(steps.map((s) => s.type), ["items", "items", "grammar", "roleplay"]);
  assert.equal(steps[0].area, "speak"); assert.equal(steps[1].area, "vocab");
  assert.deepEqual(steps[0].itemIds, ["p1", "p2", "p3", "p4"]); assert.deepEqual(steps[0].newIds, ["p1", "p2", "p3", "p4"]);
  assert.deepEqual(steps[1].itemIds, ["w1", "w2", "w3", "w4", "w5"]);
  assert.deepEqual(steps[2], { type: "grammar", lessonId: "g1", limit: 6, withExplanation: true });
  assert.equal(steps[3].roleplayId, "r1");
});
test("erst Basis, dann Aufbau", () => {
  const s = base(); for (let i = 1; i <= 5; i++) s.cards["p" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0].newIds, ["p7", "p8", "p9", "p10"]);
});
test("ohne KI kein Rollenspiel", () => assert.ok(!buildRound({ state: base(), content: fixtureContent(), today: T, hasAI: false }).some((s) => s.type === "roleplay")));
test("nur Grammatik", () => {
  const s = base(); s.settings.focus = { speak: 0, vocab: 0, grammar: 3 };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: true }), [{ type: "grammar", lessonId: "g1", limit: Infinity, withExplanation: true }]);
});
test("Fälliges vor Neuem", () => {
  const s = base(); s.cards.p7 = { box: 2, due: "2026-12-20", streak: 1, seen: 2 };
  const st = buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0];
  assert.equal(st.itemIds[0], "p7"); assert.deepEqual(st.newIds, ["p1", "p2", "p3", "p4"]);
});
test("nichts fällig, nichts neu → auffüllen", () => {
  const s = base(); s.settings.focus = { speak: 3, vocab: 0, grammar: 0 };
  for (let i = 1; i <= 12; i++) s.cards["p" + i] = { box: i <= 2 ? 1 : 4, due: "2027-01-10", streak: 1, seen: 1 };
  const st = buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0];
  assert.equal(st.itemIds.length, 10); assert.deepEqual(st.itemIds.slice(0, 2), ["p1", "p2"]); assert.deepEqual(st.newIds, []);
});
test("alle Lektionen fertig → meiste Fehler", () => {
  const s = base(); s.grammar = { g1: { done: true, best: 1 }, g2: { done: true, best: 1 }, g3: { done: true, best: 1 } }; s.mistakes = { g2: 4 };
  const g = buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false }).find((x) => x.type === "grammar");
  assert.equal(g.lessonId, "g2"); assert.equal(g.withExplanation, false);
});
test("eigene Sätze und Wörter zählen mit", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 1, grammar: 0 };
  for (let i = 1; i <= 12; i++) { s.cards["p" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 }; s.cards["w" + i] = { box: 4, due: "2027-01-10", streak: 1, seen: 1 }; }
  s.custom = [{ id: "c-1", en: "Hi", de: "Hallo" }]; s.customWords = [{ id: "cw-1", en: "dog", de: "Hund" }];
  const steps = buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false });
  assert.deepEqual(steps[0].newIds, ["c-1"]); assert.deepEqual(steps[1].newIds, ["cw-1"]);
});
test("Schwieriges zuerst, dann nach Fälligkeit", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 0, grammar: 0 };
  s.cards = { p1: { box: 5, due: "2026-11-01" }, p2: { box: 1, due: "2026-12-20" }, p3: { box: 1, due: "2026-12-10" } };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0].itemIds.slice(0, 3), ["p3", "p2", "p1"]);
});
test("viel Rückstand → nichts Neues", () => {
  const s = base(); s.settings.focus = { speak: 1, vocab: 0, grammar: 0 }; // 4 Wiederholungen pro Runde
  for (let i = 1; i <= 9; i++) s.cards["p" + i] = { box: 2, due: "2026-12-01" };
  assert.deepEqual(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0].newIds, []);
});
test("eigene Sätze kommen vor neuen Inhalten", () => {
  const s = base(); s.custom = [{ id: "c-1", en: "Hi", de: "Hallo" }];
  assert.equal(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false })[0].newIds[0], "c-1");
});
test("alle Lektionen fertig → die am längsten nicht geübte", () => {
  const s = base(); s.grammar = { g1: { done: true, best: 1, last: "2026-12-20" }, g2: { done: true, best: 1, last: "2026-12-01" }, g3: { done: true, best: 1, last: "2026-12-10" } };
  assert.equal(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: false }).find((x) => x.type === "grammar").lessonId, "g2");
});
test("Rollenspiele wechseln sich ab", () => {
  const s = base(); s.roleplays = { r1: "2026-12-20" };
  assert.equal(buildRound({ state: s, content: fixtureContent(), today: T, hasAI: true }).at(-1).roleplayId, "r2");
});
test("Wiederholungsplan hält sechs Monate durch", () => {
  // 85 % richtig, tägliche Runde mit echten Inhalten
  const content = { ...CONTENT, lessons: [], roleplays: [] };
  const s = base(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let day = T, worst = 0; const missedOn = {};
  for (let d = 0; d < 180; d++, day = addDays(day, 1)) {
    for (const step of buildRound({ state: s, content, today: day, hasAI: false })) for (const id of step.itemIds) {
      if (missedOn[id]) { if (d > 30) worst = Math.max(worst, daysBetween(missedOn[id], day)); delete missedOn[id]; }
      const ok = rnd() < 0.85; s.cards[id] = review(s.cards[id], ok, day); if (!ok) missedOn[id] = day;
    }
  }
  const seen = Object.keys(s.cards).length, due = Object.values(s.cards).filter((c) => c.due <= day).length;
  assert.ok(worst <= 5, `Vergessenes kommt nach höchstens 5 Tagen wieder, war ${worst}`);
  assert.ok(due <= 70, `Rückstand ${due}`); assert.ok(seen >= 360, `gesehen ${seen}`);
});
