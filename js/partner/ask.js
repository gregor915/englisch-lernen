// Fragt Claude über das Konto der Person, die die Seite auf claude.ai geöffnet hat. Kein Schlüssel nötig.
import {
  TEACHER_SYSTEM, chatSystemPrompt, chatMessages, chatSchema, howToSayPrompt, HOW_TO_SAY_SCHEMA,
  suggestRepliesPrompt, SUGGEST_SCHEMA, explainAgainPrompt, EXPLAIN_SCHEMA,
  generatePhrasesPrompt, GENERATE_PHRASES_SCHEMA, generateExercisesPrompt, GENERATE_EXERCISES_SCHEMA,
} from "../ai-prompts.js";

export class AIError extends Error {
  constructor(code, cause) { super(code); this.name = "AIError"; this.code = code; this.cause = cause; }
}

const MESSAGES = {
  unavailable: "Claude ist hier gerade nicht erreichbar. Öffne die Seite in Chrome und melde dich mit deinem Claude-Konto an.",
  not_granted: "Diese Seite darf Claude noch nicht benutzen. Lade sie neu und tippe bei der Frage auf „Erlauben“.",
  session_expired: "Du bist bei Claude abgemeldet. Melde dich neu an und lade die Seite noch einmal.",
  usage_limit: "Für heute ist dein Claude-Konto ausgeschöpft. In ein paar Stunden geht es weiter. In der App kannst du so lange weiterüben.",
  rate_limited: "Das war gerade etwas viel auf einmal. Versuch es in einer Minute noch einmal.",
  refused: "Darauf kann Claude leider nicht antworten. Versuch es mit einem anderen Satz.",
  unknown: "Da ist etwas schiefgegangen. Versuch es bitte noch einmal.",
};
const CODES = { not_granted: "not_granted", session_expired: "session_expired", rate_limited: "rate_limited", refused: "refused", sampling_disabled: "unavailable", not_declared: "unavailable", capability_disabled: "unavailable", capability_removed: "unavailable" };

export const aiErrorMessage = (code) => MESSAGES[code] ?? MESSAGES.unknown;

// Beschreibt die gewünschte Antwort als Beispiel, z. B. {"en": "...", "de": "..."}.
function shape(schema) {
  if (schema.type === "object") return `{${Object.entries(schema.properties).map(([k, v]) => `"${k}": ${shape(v)}`).join(", ")}}`;
  if (schema.type === "array") return `[${shape(schema.items)}, ...]`;
  if (schema.enum) return schema.enum.map((v) => `"${v}"`).join(" | ");
  return '"..."';
}

// Bringt eine Antwort in die erwartete Form, damit kein Bildschirm an fehlenden Feldern scheitert.
export function conform(schema, value) {
  if (schema.type === "object") return Object.fromEntries(Object.entries(schema.properties).map(([k, v]) => [k, conform(v, value?.[k])]));
  if (schema.type === "array") {
    const complete = (x) => x && typeof x === "object" && ["en", "de"].every((k) => !(k in schema.items.properties) || typeof x[k] === "string" || schema.items.required.length > 2);
    return (Array.isArray(value) ? value : []).filter(complete).map((x) => conform(schema.items, x));
  }
  if (schema.enum) return schema.enum.includes(value) ? value : schema.enum.at(-1);
  return typeof value === "string" ? value : "";
}

export async function askJSON({ system = TEACHER_SYSTEM, messages, schema }) {
  const sample = await globalThis.claude?.use("sample");
  if (!sample) throw new AIError("unavailable");
  const rules = `${system}\n\nAlways answer with only one JSON object of exactly this shape, no other text:\n${shape(schema)}`;
  const last = messages.at(-1);
  const input = [{ role: "user", content: rules }, ...messages.slice(0, -1), { role: "user", content: `${last.content}\n\n(Answer with the JSON object only.)` }];
  let value;
  try {
    value = await sample.json(input, { model: "claude-haiku-5-5", modelTier: "default", effort: "low", cache: false });
  } catch (err) {
    const plain = err?.code === "invalid_json" ? err.text?.trim() : "";
    // Manchmal antwortet die Figur einfach in Worten. Das ist als Gesprächsbeitrag völlig in Ordnung.
    if (plain && schema.properties.reply && !/[{[]/.test(plain)) return conform(schema, { reply: plain, grammar_topic: "none" });
    throw new AIError(err?.reason === "usage_limit" ? "usage_limit" : CODES[err?.code] ?? "unknown", err);
  }
  return conform(schema, value);
}

const ask = (prompt, schema) => askJSON({ messages: [{ role: "user", content: prompt }], schema });
const need = (ok, result) => { if (!ok(result)) throw new AIError("unknown"); return result; };

export async function chatTurn({ persona, scenario, opening, level = 1, history, userText, lessons = [] }) {
  const result = await askJSON({
    system: chatSystemPrompt({ persona, scenario, opening, level, lessons }),
    messages: chatMessages(history, userText),
    schema: chatSchema(lessons.map((l) => l.id)),
  });
  return need((r) => r.reply.trim(), result);
}

export const suggestReplies = async (args) => need((r) => r.options.length, await ask(suggestRepliesPrompt(args), SUGGEST_SCHEMA));
export const howToSay = async (germanText) => need((r) => r.en.trim(), await ask(howToSayPrompt(germanText), HOW_TO_SAY_SCHEMA));
export const explainAgain = async (lesson) => need((r) => r.text_de.trim(), await ask(explainAgainPrompt(lesson), EXPLAIN_SCHEMA));
export const generatePhrases = async (args) => need((r) => r.phrases.length, await ask(generatePhrasesPrompt(args), GENERATE_PHRASES_SCHEMA));
export const generateExercises = async (args) => need((r) => r.exercises.length, await ask(generateExercisesPrompt(args), GENERATE_EXERCISES_SCHEMA));
