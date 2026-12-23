import { test } from "node:test";
import assert from "node:assert/strict";
import { chatSystemPrompt, chatMessages, generatePhrasesPrompt, coachPrompt, parseImprovements } from "../../js/ai-prompts.js";
import { PERSONAS } from "../../data/personas.js";

test("Rollenspiel im Prompt", () => assert.ok(chatSystemPrompt({ persona: PERSONAS.waitress, level: 2, scenario: { titleDe: "Im Diner", setupEn: "A diner in Ann Arbor", goalDe: "Bestellen" } }).includes("A diner in Ann Arbor")));
test("Nachschub-Prompt nennt Vorhandenes", () => assert.ok(generatePhrasesPrompt({ topic: { id: "call", title: "Videoanruf" }, level: 2, existing: ["Can you hear me?"] }).includes("Can you hear me?")));
test("Verlauf gekürzt", () => {
  const m = chatMessages(Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: "t" + i })), "neu");
  assert.equal(m.length, 13); assert.deepEqual(m.at(-1), { role: "user", content: "neu" }); assert.equal(m[0].role, "user");
});
test("Personas vollständig", () => assert.deepEqual(Object.keys(PERSONAS).filter((k) => !PERSONAS[k].sceneOnly).sort(), ["ben", "cashier", "doctor", "emily", "lily", "neighbor", "waitress"]));
test("Vorlage für den Sprachmodus: Regeln, Situationen, Ausgabeform für den Rückweg", () => {
  const p = coachPrompt({ level: 2, scenes: [{ title: "Umtausch" }] });
  for (const w of ["voice mode", "Umtausch", "complication", "stop", "English sentence = deutsche Übersetzung"]) assert.ok(p.includes(w), w);
  assert.ok(!/JSON|reply_de/.test(p));
});
test("Verbesserungen aus Claudes Antwort lesen", () => {
  const text = "You did well!\n1. **I'd like to return it.** = Ich möchte es zurückgeben.\n- \"Could you check again?\" = „Könnten Sie noch einmal nachsehen?“\nEnglish sentence = deutsche Übersetzung\nI'd like to return it. = Doppelt\nx = y";
  assert.deepEqual(parseImprovements(text), [{ en: "I'd like to return it.", de: "Ich möchte es zurückgeben." }, { en: "Could you check again?", de: "Könnten Sie noch einmal nachsehen?" }]);
  assert.deepEqual(parseImprovements(null), []);
});
