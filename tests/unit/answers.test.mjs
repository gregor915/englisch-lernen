import { test } from "node:test";
import assert from "node:assert/strict";
import { ANSWERS } from "../helpers/answers.mjs";
import { SCENES } from "../../js/content.js";
import { talkOf } from "../../js/scenes.js";
import { means } from "../../js/ideas.js";

test("einfache und fehlerhafte Antworten werden in allen Situationen verstanden", () => {
  const missed = [];
  for (const scene of SCENES) for (const stage of [1, 2, 3]) {
    const nodes = talkOf(scene, stage), said = ANSWERS[scene.id + stage];
    for (const n of nodes.values()) if (!n.end) {
      assert.ok(said?.[n.id]?.length, `${scene.id}${stage}${n.id} fehlt`);
      for (const a of said[n.id]) if (!n.ways.some((w) => means(a, w.spec))) missed.push(`${scene.id}${stage}${n.id}: ${a}`);
    }
  }
  assert.deepEqual(missed, []);
});

test("Unsinn und Sätze aus einem anderen Gespräch kommen nicht einfach durch", () => {
  let through = 0, all = 0;
  for (const scene of SCENES) for (const stage of [1, 2, 3]) for (const n of talkOf(scene, stage).values()) if (!n.end) for (const a of ["purple elephant", "I play the guitar", "she runs very fast"]) { all++; if (n.ways.some((w) => means(a, w.spec))) through++; }
  assert.ok(through / all < 0.05, `${through} von ${all}`);
});
