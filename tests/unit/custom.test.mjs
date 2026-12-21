import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultState } from "../../js/storage.js";
import { addCustomPhrase, addCustomWord } from "../../js/custom.js";
import { fixtureContent } from "../helpers/fixtures.mjs";

test("eigener Satz, keine Duplikate", () => {
  const s = defaultState(); const c = fixtureContent();
  assert.equal(addCustomPhrase(s, { en: "Look at the camera!", de: "Schau in die Kamera!", topic: "call", source: "ai" }, c), true);
  assert.equal(addCustomPhrase(s, { en: "look at the camera", de: "x" }, c), false);
  assert.equal(addCustomPhrase(s, { en: c.phrases[0].en, de: "x" }, c), false);
  assert.equal(s.custom.length, 1); assert.equal(s.custom[0].topic, "call"); assert.equal(s.custom[0].source, "ai"); assert.ok(s.custom[0].id.startsWith("c-"));
});
test("eigene Sätze haben eindeutige Ids", () => {
  const s = defaultState(); addCustomPhrase(s, { en: "One", de: "Eins" }); addCustomPhrase(s, { en: "Two", de: "Zwei" });
  assert.notEqual(s.custom[0].id, s.custom[1].id); assert.equal(s.custom[1].source, "user");
});
test("eigenes Wort", () => {
  const s = defaultState(); assert.equal(addCustomWord(s, { en: "dog", de: "Hund" }), true); assert.equal(addCustomWord(s, { en: "Dog", de: "Hund" }), false);
  assert.equal(addCustomWord(s, { en: "word1", de: "x" }, fixtureContent()), false); assert.ok(s.customWords[0].id.startsWith("cw-"));
});
