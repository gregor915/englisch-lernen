import { test } from "node:test";
import assert from "node:assert/strict";
import { review, isKnown, dueIds, unseenIds, INTERVALS, KNOWN_BOX } from "../../js/srs.js";

const T = "2026-12-21";
test("Konstanten", () => { assert.deepEqual(INTERVALS, [0, 1, 2, 4, 7, 14, 30, 60, 120]); assert.equal(KNOWN_BOX, 3); });
test("erste richtige Antwort", () => assert.deepEqual(review(undefined, true, T), { box: 1, due: "2026-12-22", streak: 1, seen: 1 }));
test("steigt ein Fach", () => assert.deepEqual(review({ box: 2, due: T, streak: 2, seen: 3 }, true, T), { box: 3, due: "2026-12-25", streak: 3, seen: 4 }));
test("bleibt im letzten Fach", () => assert.equal(review({ box: 8, due: T, streak: 9, seen: 9 }, true, T).due, "2027-04-20"));
test("falsch → Fach 1, morgen", () => assert.deepEqual(review({ box: 4, due: T, streak: 3, seen: 5 }, false, T), { box: 1, due: "2026-12-22", streak: 0, seen: 6 }));
test("isKnown ab Fach 3", () => { assert.equal(isKnown({ box: 3 }), true); assert.equal(isKnown({ box: 2 }), false); assert.equal(isKnown(undefined), false); });
test("dueIds sortiert nach Fälligkeit", () => {
  const cards = { a: { due: "2026-12-20" }, b: { due: "2026-12-22" }, c: { due: "2026-12-19" } };
  assert.deepEqual(dueIds(cards, ["a", "b", "c", "d"], T), ["c", "a"]);
});
test("unseenIds", () => assert.deepEqual(unseenIds({ a: {} }, ["a", "b"]), ["b"]));
test("noch nicht fällig: richtig zählt nicht als Aufstieg", () => {
  const card = { box: 1, due: "2026-12-22", streak: 1, seen: 1 };
  assert.deepEqual(review(card, true, T), { ...card, seen: 2 });
  assert.equal(review(card, false, T).box, 1);
});
