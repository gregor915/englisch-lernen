import { test } from "node:test";
import assert from "node:assert/strict";
import { chatSystemPrompt, chatMessages, generatePhrasesPrompt, voicePrompt } from "../../js/ai-prompts.js";
import { PERSONAS } from "../../data/personas.js";

test("Rollenspiel im Prompt", () => assert.ok(chatSystemPrompt({ persona: PERSONAS.waitress, level: 2, scenario: { titleDe: "Im Diner", setupEn: "A diner in Ann Arbor", goalDe: "Bestellen" } }).includes("A diner in Ann Arbor")));
test("Nachschub-Prompt nennt Vorhandenes", () => assert.ok(generatePhrasesPrompt({ topic: { id: "call", title: "Videoanruf" }, level: 2, existing: ["Can you hear me?"] }).includes("Can you hear me?")));
test("Verlauf gekürzt", () => {
  const m = chatMessages(Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: "t" + i })), "neu");
  assert.equal(m.length, 13); assert.deepEqual(m.at(-1), { role: "user", content: "neu" }); assert.equal(m[0].role, "user");
});
test("Personas vollständig", () => assert.deepEqual(Object.keys(PERSONAS).sort(), ["ben", "cashier", "doctor", "emily", "lily", "neighbor", "waitress"]));
test("Gesprächsvorlage für die kostenlose Claude-App", () => {
  const p = voicePrompt({ persona: PERSONAS.lily, scenario: { setupEn: "Lily is on a video call.", goalDe: "Begrüße Lily" }, opening: "Hi Grandma!", level: 1 });
  for (const w of ["Lily", "Michigan", "Grandma", "Lily is on a video call.", "Hi Grandma!"]) assert.ok(p.includes(w), w);
  assert.ok(!/JSON|reply_de|grammar_topic/.test(p)); assert.match(p, /one short/i);
});
