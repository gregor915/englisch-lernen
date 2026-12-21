// Claude-Aufrufe direkt aus dem Browser. Der Schlüssel liegt nur auf dem Handy.
import { Anthropic, betaJSONSchemaOutputFormat } from "../vendor/anthropic.js";
import {
  TEACHER_SYSTEM, chatSystemPrompt, chatMessages, chatSchema, howToSayPrompt, HOW_TO_SAY_SCHEMA,
  checkAnswerPrompt, CHECK_SCHEMA, suggestRepliesPrompt, SUGGEST_SCHEMA, explainAgainPrompt, EXPLAIN_SCHEMA,
  generatePhrasesPrompt, GENERATE_PHRASES_SCHEMA, generateExercisesPrompt, GENERATE_EXERCISES_SCHEMA, TEST_SCHEMA,
} from "./ai-prompts.js";

export const MODEL_CHOICES = [
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 – günstig" },
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 – beste Qualität" },
];

export class AIError extends Error {
  constructor(code, cause) {
    super(code);
    this.name = "AIError";
    this.code = code;
    this.cause = cause;
  }
}

const MESSAGES = {
  no_key: "Für diese Funktion braucht die App einen Claude-Schlüssel. Du kannst ihn in den Einstellungen eintragen.",
  bad_key: "Der Claude-Schlüssel stimmt nicht. Bitte prüfe ihn in den Einstellungen.",
  bad_request: "Die KI hat die Anfrage abgelehnt – vielleicht ist das Guthaben aufgebraucht.",
  rate_limited: "Die KI ist gerade sehr beschäftigt. Versuch es in einer Minute noch einmal.",
  offline: "Keine Verbindung zum Internet. Bitte prüfe WLAN oder mobile Daten.",
  timeout: "Das hat zu lange gedauert. Vielleicht ist die Verbindung gerade schwach. Versuch es noch einmal.",
  refusal: "Darauf kann die KI leider nicht antworten. Versuch es mit einem anderen Satz.",
  unknown: "Da ist etwas schiefgegangen. Versuch es bitte noch einmal.",
};

export function aiErrorMessage(code) {
  return MESSAGES[code] ?? MESSAGES.unknown;
}

function mapError(err) {
  if (err instanceof AIError) return err;
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) return new AIError("bad_key", err);
  if (err instanceof Anthropic.RateLimitError) return new AIError("rate_limited", err);
  if (err instanceof Anthropic.APIConnectionTimeoutError) return new AIError("timeout", err);
  if (err instanceof Anthropic.APIConnectionError) return new AIError("offline", err);
  if (err instanceof Anthropic.BadRequestError) return new AIError("bad_request", err);
  return new AIError("unknown", err);
}

export async function askJSON({ apiKey, model, system, messages, schema, maxTokens = 2000, timeout = 25000, client }) {
  if (!apiKey) throw new AIError("no_key");
  const c = client ?? new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const request = {
    model,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort: "low", format: betaJSONSchemaOutputFormat(schema) },
  };
  if (model === "claude-opus-5-5") {
    request.betas = ["server-side-fallback-2026-07-01"];
    request.fallbacks = "default";
  }
  let response;
  try {
    response = await c.beta.messages.parse(request, { timeout, maxRetries: 0 });
  } catch (err) {
    throw mapError(err);
  }
  if (response.stop_reason === "refusal") throw new AIError("refusal");
  if (response.parsed_output == null) throw new AIError("unknown");
  return response.parsed_output;
}

const ask = (settings, prompt, schema, opts = {}) =>
  askJSON({ apiKey: settings.apiKey, model: settings.model, system: TEACHER_SYSTEM, messages: [{ role: "user", content: prompt }], schema, ...opts });

// Mehrere Sätze oder Übungen auf einmal brauchen mehr Platz und Zeit.
const LONG = { maxTokens: 8000, timeout: 60000 };

export function chatTurn(settings, { persona, scenario, opening, level = 1, history, userText, lessonIds = [], lessons = [] }, opts = {}) {
  return askJSON({
    apiKey: settings.apiKey, model: settings.model,
    system: chatSystemPrompt({ persona, scenario, opening, level, lessons }),
    messages: chatMessages(history, userText),
    schema: chatSchema(lessonIds.length ? lessonIds : lessons.map((l) => l.id)),
    client: opts.client,
  });
}

export const suggestReplies = (settings, args, opts) => ask(settings, suggestRepliesPrompt(args), SUGGEST_SCHEMA, opts);
export const howToSay = (settings, germanText, opts) => ask(settings, howToSayPrompt(germanText), HOW_TO_SAY_SCHEMA, opts);
export const checkAnswer = (settings, args, opts) => ask(settings, checkAnswerPrompt(args), CHECK_SCHEMA, opts);
export const explainAgain = (settings, lesson, opts) => ask(settings, explainAgainPrompt(lesson), EXPLAIN_SCHEMA, opts);
export const generatePhrases = (settings, args, opts) => ask(settings, generatePhrasesPrompt(args), GENERATE_PHRASES_SCHEMA, { ...LONG, ...opts });
export const generateExercises = (settings, args, opts) => ask(settings, generateExercisesPrompt(args), GENERATE_EXERCISES_SCHEMA, { ...LONG, ...opts });

export async function testKey(settings, opts = {}) {
  await ask(settings, 'This is a connection test. Answer with {"ok": true}.', TEST_SCHEMA, opts);
  return true;
}
