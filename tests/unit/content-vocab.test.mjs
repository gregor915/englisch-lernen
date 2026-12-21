import { test } from "node:test";
import assert from "node:assert/strict";
import { VOCAB_GROUPS, WORDS } from "../../data/vocab.js";
import { PHRASES } from "../../data/phrases.js";
import { normalize } from "../../js/match.js";
import { BRITISH } from "../helpers/british.mjs";

test("Vokabeln", () => {
  assert.ok(VOCAB_GROUPS.length >= 20); assert.ok(WORDS.length >= 680, "Anzahl " + WORDS.length);
  assert.ok(WORDS.filter((w) => w.level === 2).length >= 300);
  assert.ok(WORDS.every((w) => w.level === 1 || w.level === 2));
  assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length);
  assert.equal(new Set(WORDS.map((w) => normalize(w.en).join(" "))).size, WORDS.length, "doppelte Wörter");
  for (const g of VOCAB_GROUPS) assert.ok(WORDS.filter((w) => w.group === g.id).length >= 20, g.id);
  for (const w of WORDS) {
    assert.ok(VOCAB_GROUPS.some((g) => g.id === w.group), w.id); assert.ok(w.en && w.de && w.ex && w.exDe, w.id);
    assert.ok(w.id.startsWith("w-" + w.group + "-"), w.id);
    assert.ok(!/[äöüß]/i.test(w.en + w.ex), w.id);
    assert.ok(w.ex.toLowerCase().includes(w.en.toLowerCase().split(" ")[0].slice(0, 4)), w.id + " " + w.ex);
    for (const x of normalize(w.en + " " + w.ex)) assert.ok(!BRITISH.includes(x), w.id + " " + x);
  }
});

test("Sätze und Wörter haben keine gemeinsamen Ids", () => {
  const phraseIds = new Set(PHRASES.map((p) => p.id));
  assert.deepEqual(WORDS.filter((w) => phraseIds.has(w.id)).map((w) => w.id), []);
});
