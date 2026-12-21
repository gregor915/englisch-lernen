import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync, readdirSync } from "node:fs";
import { clipName, clipUrl, spokenTexts } from "../../js/clips.js";
import { CLIPS } from "../../data/clips.js";
import { CONTENT } from "../../js/content.js";

test("Name hängt nur vom Text ab", () => {
  assert.equal(clipName("Hi, sweetie!"), clipName(" Hi, sweetie! ")); assert.notEqual(clipName("think"), clipName("sink")); assert.match(clipName("x"), /^[0-9a-z]{6,11}$/);
});
test("jeder feste englische Text hat eine Aufnahme", () => {
  const texts = spokenTexts(CONTENT); assert.ok(texts.length > 1600);
  assert.equal(new Set(texts.map(clipName)).size, texts.length, "Namen eindeutig");
  assert.deepEqual(texts.filter((t) => !clipUrl(t)), []);
  for (const t of texts) { const f = new URL("../../" + clipUrl(t), import.meta.url); assert.ok(existsSync(f) && statSync(f).size > 800, t); }
  assert.equal(readdirSync(new URL("../../audio", import.meta.url)).filter((f) => f.endsWith(".mp3")).length, CLIPS.size, "keine verwaisten Dateien");
});
test("unbekannter Text → keine Aufnahme", () => assert.equal(clipUrl("Something Claude just made up."), null));
