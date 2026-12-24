import { test } from "node:test";
import assert from "node:assert/strict";
import { STORIES } from "../../data/stories.js";
import { PRON_UNITS } from "../../data/pronunciation.js";

test("Geschichten", () => {
  assert.ok(STORIES.length >= 12); assert.equal(new Set(STORIES.map((s) => s.id)).size, STORIES.length);
  for (const s of STORIES) {
    assert.ok(s.titleEn && s.titleDe && (s.level === 1 || s.level === 2), s.id);
    assert.ok(s.sentences.length >= 8 && s.sentences.length <= 14, s.id);
    for (const x of s.sentences) assert.ok(x.en && x.de && !/[äöüß]/i.test(x.en), s.id);
  }
});
test("Aussprache", () => {
  assert.deepEqual(PRON_UNITS.map((u) => u.id), ["u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8", "u9"]);
  assert.deepEqual(PRON_UNITS.map((u) => u.title), ["th – think, this", "w und v – wine, vine", "Das amerikanische r",
    "-ed am Ende – played, wanted, walked", "Harte Endungen – bed, bet", "Kurz und lang – ship, sheep", "s und z – price, prize", "Betonung im Satz", "a, j, st und ng – man, job, stone"]);
  for (const u of PRON_UNITS) { assert.ok(u.explainDe && u.items.length >= 10, u.id); for (const i of u.items) assert.ok(i.en && !/[äöüß]/i.test(i.en), u.id); }
});
