import { test } from "node:test";
import assert from "node:assert/strict";
import { Anthropic } from "../../vendor/anthropic.js";
import { askJSON, AIError, aiErrorMessage, MODEL_CHOICES, chatTurn, testKey } from "../../js/ai.js";
import { chatSchema, chatSystemPrompt, chatMessages, CHECK_SCHEMA, generatePhrasesPrompt, GENERATE_PHRASES_SCHEMA,
  GENERATE_EXERCISES_SCHEMA, HOW_TO_SAY_SCHEMA, SUGGEST_SCHEMA, EXPLAIN_SCHEMA } from "../../js/ai-prompts.js";
import { PERSONAS } from "../../data/personas.js";

const okReply = { stop_reason: "end_turn", parsed_output: { correct: true, better: "", tip_de: "" } };
const fake = (calls, reply = okReply) => ({ beta: { messages: { parse: async (req) => { calls.push(req); return reply; } } } });
const throwing = (err) => ({ beta: { messages: { parse: async () => { throw err; } } } });
const args = { apiKey: "k", model: "claude-haiku-5-5", system: "s", messages: [{ role: "user", content: "x" }], schema: CHECK_SCHEMA };

test("Modellauswahl", () => assert.deepEqual(MODEL_CHOICES.map((m) => m.id), ["claude-haiku-5-5", "claude-opus-5-5"]));
test("ohne Schlüssel kein Aufruf", async () => {
  const calls = [];
  await assert.rejects(askJSON({ ...args, apiKey: "", client: fake(calls) }), (e) => e instanceof AIError && e.code === "no_key");
  assert.equal(calls.length, 0);
});
test("Haiku-Anfrage", async () => {
  const calls = []; const r = await askJSON({ ...args, client: fake(calls) });
  assert.equal(r.correct, true); assert.equal(calls[0].model, "claude-haiku-5-5"); assert.equal(calls[0].output_config.effort, "low");
  assert.ok(calls[0].output_config.format); assert.equal(calls[0].max_tokens, 2000); assert.equal(calls[0].system, "s");
  assert.ok(!("fallbacks" in calls[0])); assert.ok(!("betas" in calls[0]));
});
test("Opus mit Fallback", async () => {
  const calls = []; await askJSON({ ...args, model: "claude-opus-5-5", client: fake(calls) });
  assert.equal(calls[0].fallbacks, "default"); assert.ok(calls[0].betas.includes("server-side-fallback-2026-07-01"));
});
test("Ablehnung", async () => assert.rejects(askJSON({ ...args, client: fake([], { stop_reason: "refusal", parsed_output: null }) }), (e) => e.code === "refusal"));
test("unlesbare Antwort", async () => assert.rejects(askJSON({ ...args, client: fake([], { stop_reason: "end_turn", parsed_output: null }) }), (e) => e.code === "unknown"));
test("Fehlerabbildung", async () => {
  const h = new Headers();
  const cases = [
    [new Anthropic.AuthenticationError(401, {}, "x", h), "bad_key"],
    [new Anthropic.PermissionDeniedError(403, {}, "x", h), "bad_key"],
    [new Anthropic.RateLimitError(429, {}, "x", h), "rate_limited"],
    [new Anthropic.APIConnectionError({ message: "x" }), "offline"],
    [new Anthropic.BadRequestError(400, {}, "x", h), "bad_request"],
    [new Error("boom"), "unknown"],
  ];
  for (const [err, code] of cases) await assert.rejects(askJSON({ ...args, client: throwing(err) }), (e) => e.code === code);
});
test("Fehlertexte auf Deutsch", () => {
  for (const c of ["no_key", "bad_key", "bad_request", "rate_limited", "offline", "refusal", "unknown"]) assert.ok(aiErrorMessage(c).length > 10, c);
  assert.match(aiErrorMessage("bad_request"), /Guthaben/);
});
test("Chat-Schema enthält Lektionen", () => {
  const s = chatSchema(["g01", "g02"]);
  assert.deepEqual(s.properties.grammar_topic.enum, ["g01", "g02", "none"]);
  assert.equal(s.additionalProperties, false);
  assert.deepEqual([...s.required].sort(), ["better", "better_de", "grammar_topic", "new_words", "reply", "reply_de", "tip_de"]);
});
test("alle Schemas sind strikt", () => {
  for (const s of [CHECK_SCHEMA, GENERATE_PHRASES_SCHEMA, GENERATE_EXERCISES_SCHEMA, HOW_TO_SAY_SCHEMA, SUGGEST_SCHEMA, EXPLAIN_SCHEMA]) {
    assert.equal(s.type, "object"); assert.equal(s.additionalProperties, false); assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort());
  }
});
test("Kinder-Prompt", () => { const p = chatSystemPrompt({ persona: PERSONAS.lily, level: 1 }); for (const w of ["Lily", "6", "Michigan", "Grandma"]) assert.ok(p.includes(w), w); });
test("Niveau im Prompt", () => assert.notEqual(chatSystemPrompt({ persona: PERSONAS.emily, level: 1 }), chatSystemPrompt({ persona: PERSONAS.emily, level: 3 })));
test("Rollenspiel im Prompt", () => assert.ok(chatSystemPrompt({ persona: PERSONAS.waitress, level: 2, scenario: { titleDe: "Im Diner", setupEn: "A diner in Ann Arbor", goalDe: "Bestellen" } }).includes("A diner in Ann Arbor")));
test("Nachschub-Prompt nennt Vorhandenes", () => assert.ok(generatePhrasesPrompt({ topic: { id: "call", title: "Videoanruf" }, level: 2, existing: ["Can you hear me?"] }).includes("Can you hear me?")));
test("Verlauf gekürzt", () => {
  const m = chatMessages(Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: "t" + i })), "neu");
  assert.equal(m.length, 13); assert.deepEqual(m.at(-1), { role: "user", content: "neu" }); assert.equal(m[0].role, "user");
});
test("Personas vollständig", () => assert.deepEqual(Object.keys(PERSONAS).sort(), ["ben", "cashier", "doctor", "emily", "lily", "neighbor", "waitress"]));
test("chatTurn nutzt Einstellungen", async () => {
  const calls = []; const reply = { stop_reason: "end_turn", parsed_output: { reply: "Hi!", reply_de: "Hallo!", better: "", better_de: "", tip_de: "", grammar_topic: "none", new_words: [] } };
  const r = await chatTurn({ apiKey: "k", model: "claude-haiku-5-5" }, { persona: PERSONAS.ben, level: 1, history: [], userText: "Hello Ben", lessonIds: ["g01"] }, { client: fake(calls, reply) });
  assert.equal(r.reply, "Hi!"); assert.equal(calls[0].messages.at(-1).content, "Hello Ben");
});
test("testKey", async () => assert.equal(await testKey({ apiKey: "k", model: "claude-haiku-5-5" }, { client: fake([], { stop_reason: "end_turn", parsed_output: { ok: true } }) }), true));
test("Antwortprüfung kennt die Aufgabe", async () => {
  const { checkAnswerPrompt } = await import("../../js/ai-prompts.js");
  const q = checkAnswerPrompt({ questionEn: "Do you have any pets?", expected: ["Yes, I have a cat."], heard: "I have two dogs" });
  assert.ok(q.includes("Do you have any pets?") && /any sensible answer/i.test(q));
  const t = checkAnswerPrompt({ instructionDe: "Sag es verneint:", from: "I'm hungry.", expected: ["I'm not hungry."], heard: "x" });
  assert.ok(t.includes("Sag es verneint:") && t.includes("I'm hungry."));
});
test("Anfragen haben ein Zeitlimit", async () => {
  let options; const client = { beta: { messages: { parse: async (_r, o) => { options = o; return okReply; } } } };
  await askJSON({ ...args, client }); assert.deepEqual(options, { timeout: 25000, maxRetries: 0 });
  await assert.rejects(askJSON({ ...args, client: throwing(new Anthropic.APIConnectionTimeoutError({ message: "x" })) }), (e) => e.code === "timeout");
  assert.match(aiErrorMessage("timeout"), /zu lange/);
});
test("Nachschub bekommt mehr Platz und Zeit", async () => {
  const { generateExercises } = await import("../../js/ai.js"); const { LESSONS } = await import("../../data/grammar.js");
  let req, options; const client = { beta: { messages: { parse: async (r, o) => { req = r; options = o; return { stop_reason: "end_turn", parsed_output: { exercises: [] } }; } } } };
  await generateExercises({ apiKey: "k", model: "claude-haiku-5-5" }, { lesson: LESSONS[0], count: 10 }, { client });
  assert.equal(req.max_tokens, 8000); assert.equal(options.timeout, 60000);
});
test("Gesprächsvorlage für die kostenlose Claude-App", async () => {
  const { voicePrompt } = await import("../../js/ai-prompts.js");
  const p = voicePrompt({ persona: PERSONAS.lily, scenario: { setupEn: "Lily is on a video call.", goalDe: "Begrüße Lily" }, opening: "Hi Grandma!", level: 1 });
  for (const w of ["Lily", "Michigan", "Grandma", "Lily is on a video call.", "Hi Grandma!"]) assert.ok(p.includes(w), w);
  assert.ok(!/JSON|reply_de|grammar_topic/.test(p)); assert.match(p, /one short/i);
});
