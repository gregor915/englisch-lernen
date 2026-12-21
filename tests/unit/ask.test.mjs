import { test } from "node:test";
import assert from "node:assert/strict";
import { askJSON, chatTurn, conform, AIError, aiErrorMessage } from "../../js/partner/ask.js";
import { chatSchema, chatSystemPrompt, GENERATE_PHRASES_SCHEMA, GENERATE_EXERCISES_SCHEMA, HOW_TO_SAY_SCHEMA, SUGGEST_SCHEMA, EXPLAIN_SCHEMA } from "../../js/ai-prompts.js";
import { PERSONAS } from "../../data/personas.js";

const claude = (json) => { globalThis.claude = { use: async (name) => (name === "sample" ? (json ? Object.assign(() => {}, { json }) : null) : null) }; };
const reject = (e) => async () => { throw e; };
const turnArgs = { persona: PERSONAS.lily, opening: "Hi Grandma!", level: 1, history: [], userText: "Hello Lily", lessons: [{ id: "g01", title: "am/is/are" }] };

test("Anfrage läuft über das Konto der Nutzerin, ohne Zwischenspeicher", async () => {
  const calls = [];
  claude(async (input, opts) => { calls.push({ input, opts }); return { reply: "Hi!", reply_de: "Hallo!", grammar_topic: "g01", new_words: [{ en: "paw", de: "Pfote" }, { en: 3 }] }; });
  const r = await chatTurn({ ...turnArgs, history: [{ role: "user", text: "a" }, { role: "assistant", text: "b" }] });
  assert.equal(r.reply, "Hi!"); assert.equal(r.better, ""); assert.deepEqual(r.new_words, [{ en: "paw", de: "Pfote" }]);
  const { input, opts } = calls[0];
  assert.equal(opts.cache, false); assert.equal(opts.model, "claude-haiku-5-5");
  assert.deepEqual(input.map((m) => m.role), ["user", "user", "assistant", "user"]);
  assert.match(input[0].content, /Lily/); assert.match(input[0].content, /"reply_de"/); assert.match(input.at(-1).content, /^Hello Lily/);
});
test("Antwort ohne JSON wird im Gespräch trotzdem gezeigt", async () => {
  claude(reject({ code: "invalid_json", text: "Hi Grandma! How are you?" }));
  assert.equal((await chatTurn(turnArgs)).reply, "Hi Grandma! How are you?");
  claude(reject({ code: "invalid_json", text: '{"reply": "Hi' }));
  await assert.rejects(chatTurn(turnArgs), (e) => e instanceof AIError && e.code === "unknown");
});
test("leere Antwort ist ein Fehler", async () => { claude(async () => ({ reply: " " })); await assert.rejects(chatTurn(turnArgs), (e) => e.code === "unknown"); });
test("nicht angemeldet", async () => {
  claude(null); await assert.rejects(chatTurn(turnArgs), (e) => e.code === "unavailable");
  delete globalThis.claude; await assert.rejects(chatTurn(turnArgs), (e) => e.code === "unavailable");
});
test("Fehler auf Deutsch, ohne Schlüssel und Guthaben", async () => {
  const codes = { not_granted: "not_granted", rate_limited: "rate_limited", session_expired: "session_expired", sampling_disabled: "unavailable", refused: "refused", upstream_error: "unknown", neu: "unknown" };
  for (const [from, to] of Object.entries(codes)) { claude(reject({ code: from })); await assert.rejects(askJSON({ messages: [{ role: "user", content: "x" }], schema: HOW_TO_SAY_SCHEMA }), (e) => e.code === to); assert.doesNotMatch(aiErrorMessage(to), /Schlüssel|Guthaben/); assert.ok(aiErrorMessage(to).length > 20); }
  claude(reject({ code: "rate_limited", reason: "usage_limit" })); await assert.rejects(chatTurn(turnArgs), (e) => e.code === "usage_limit");
});
test("Antworten in Form bringen", () => {
  const s = chatSchema(["g01"]);
  assert.equal(conform(s, { grammar_topic: "g99" }).grammar_topic, "none");
  assert.deepEqual(conform(SUGGEST_SCHEMA, null), { options: [] });
  assert.deepEqual(conform(SUGGEST_SCHEMA, { options: "x" }), { options: [] });
});
test("Chat-Schema enthält Lektionen", () => assert.deepEqual(chatSchema(["g01", "g02"]).properties.grammar_topic.enum, ["g01", "g02", "none"]));
test("alle Schemas sind vollständig", () => {
  for (const s of [GENERATE_PHRASES_SCHEMA, GENERATE_EXERCISES_SCHEMA, HOW_TO_SAY_SCHEMA, SUGGEST_SCHEMA, EXPLAIN_SCHEMA]) assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort());
});
test("Kinder-Prompt", () => { const p = chatSystemPrompt({ persona: PERSONAS.lily, level: 1 }); for (const w of ["Lily", "6", "Michigan", "Grandma"]) assert.ok(p.includes(w), w); });
test("Niveau im Prompt", () => assert.notEqual(chatSystemPrompt({ persona: PERSONAS.emily, level: 1 }), chatSystemPrompt({ persona: PERSONAS.emily, level: 3 })));
