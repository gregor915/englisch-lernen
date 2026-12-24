import { test } from "node:test";
import assert from "node:assert/strict";
import { gained, layout, lightOf, lights, sky } from "../../js/sky.js";
import { FIGURES } from "../../data/figures.js";
import { CONTENT } from "../../js/content.js";

const state = (cards = {}) => ({ cards });

test("je sicherer ein Satz sitzt, desto heller", () => {
  assert.deepEqual([undefined, { box: 1 }, { box: 3 }, { box: 5 }, { box: 8 }].map(lightOf), [0, 1, 2, 3, 3]);
});

test("jedes Thema hat ein eigenes Sternbild, und jeder Satz seinen eigenen Platz", () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), CONTENT.topics.map((t) => t.id).sort());
  for (const c of sky(state(), CONTENT)) {
    assert.equal(c.stars.length, CONTENT.phrases.filter((p) => p.topic === c.id).length, c.id);
    assert.equal(new Set(c.stars.map((s) => `${s.x},${s.y}`)).size, c.stars.length, `${c.id}: Sterne übereinander`);
    const joined = new Set(c.links.flat()); assert.equal(joined.size, c.stars.length, `${c.id}: Stern ohne Linie`);
    for (const s of c.stars) assert.ok(s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100);
  }
});

test("übrige Sterne füllen die längsten Lücken", () => {
  const { stars, links } = layout([[[0, 0], [90, 0], [90, 10]]], 5);
  assert.deepEqual(stars, [[0, 0], [30, 0], [60, 0], [90, 0], [90, 10]]); assert.deepEqual(links, [[0, 1], [1, 2], [2, 3], [3, 4]]);
});

test("nach der Runde: neue und hellere Sterne, das bewegteste Bild zuerst; Vergessenes zählt nicht dagegen", () => {
  const [a, b] = CONTENT.phrases.filter((p) => p.topic === "call"), [c, d] = CONTENT.phrases.filter((p) => p.topic === "food");
  const s = state({ [a.id]: { box: 2 }, [d.id]: { box: 6 } });
  const before = lights(s, CONTENT);
  s.cards = { [a.id]: { box: 3 }, [b.id]: { box: 1 }, [c.id]: { box: 5 }, [d.id]: { box: 4 } };
  const g = gained(before, s, CONTENT);
  assert.equal(g.fresh, 2); assert.equal(g.brighter, 1); assert.deepEqual(g.figures.map((f) => f.id), ["call", "food"]);
  assert.equal(g.figures[0].lit, 2); assert.equal(g.figures[0].total, 22); assert.ok(!g.ids.has(d.id));
});

test("ein Sternbild wird genau in der Runde gefeiert, in der der letzte Stern dazukommt", () => {
  const ids = CONTENT.phrases.filter((p) => p.topic === "rescue").map((p) => p.id), s = state(Object.fromEntries(ids.slice(1).map((id) => [id, { box: 2 }])));
  const before = lights(s, CONTENT); s.cards[ids[0]] = { box: 1 };
  assert.deepEqual(gained(before, s, CONTENT).whole.map((c) => c.id), ["rescue"]);
  const later = lights(s, CONTENT); s.cards[ids[1]] = { box: 5 };
  assert.deepEqual(gained(later, s, CONTENT).whole, []);
});
