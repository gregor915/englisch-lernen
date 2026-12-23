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
  const all = spokenTexts(CONTENT); assert.ok(all.length > 4500);
  assert.equal(new Set(all.map((x) => x.name)).size, all.length, "Namen eindeutig");
  assert.deepEqual(all.filter((x) => !clipUrl(x.text, x.voice)), []);
  for (const x of all) { const f = new URL("../../" + clipUrl(x.text, x.voice), import.meta.url); assert.ok(existsSync(f) && statSync(f).size > 800, x.text); }
  assert.equal(readdirSync(new URL("../../audio", import.meta.url)).filter((f) => f.endsWith(".mp3")).length, CLIPS.size, "keine verwaisten Dateien");
});
test("unbekannter Text → keine Aufnahme", () => assert.equal(clipUrl("Something Claude just made up."), null));
