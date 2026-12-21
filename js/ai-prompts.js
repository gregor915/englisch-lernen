// Prompts und JSON-Schemas für Claude. Rein, ohne SDK – gut testbar.

export const TEACHER_SYSTEM =
  "You are a warm, patient American English teacher for a German grandmother (about A2 level) " +
  "who wants to talk with her grandchildren (5 and 6 years old, living in Michigan), her daughter-in-law " +
  "and people in everyday situations. Use natural American English (Michigan). Write German like a friendly " +
  "native speaker and address her with \"du\". Never be harsh. Follow the requested JSON format exactly.";

const LEVEL_TEXT = {
  1: "Very simple: very short sentences (at most 8 words), only the most common words, mostly present tense, one idea at a time.",
  2: "Simple: short sentences (at most 12 words), everyday words, simple past and future are fine, ask small follow-up questions.",
  3: "Natural everyday American English at a relaxed pace with natural follow-up questions, but no rare words or idioms.",
};

const str = { type: "string" };
const obj = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const enDe = obj({ en: str, de: str });

export function chatSystemPrompt({ persona, scenario, opening, level = 1, lessons = [] }) {
  const lines = [
    `You are role-playing as ${persona.descriptionEn}`,
    "You are talking with a German grandmother who is learning American English (about A2 level). She talks to you by voice, so her messages come from speech recognition and may contain small recognition errors.",
  ];
  if (scenario) lines.push(`Situation: ${scenario.setupEn}`, `Her goal in this conversation (German): ${scenario.goalDe}`);
  if (opening) lines.push(`You already opened the conversation by saying: "${opening}"`);
  lines.push(
    "Stay in character at all times and speak American English.",
    `Language level of your replies: ${LEVEL_TEXT[level] ?? LEVEL_TEXT[1]}`,
  );
  if (persona.kind === "kid") {
    lines.push(`Talk like a real ${persona.name}: short, simple, enthusiastic sentences like a young child, and call her Grandma.`);
  }
  lines.push(
    "Fill the JSON fields like this:",
    "- reply: your next line in the conversation, in character, 1-2 short sentences; usually end with a question or something that invites her to keep talking.",
    "- reply_de: German translation of reply.",
    "- better: only if her last message had a real mistake (something a native speaker would find wrong or confusing), a corrected natural version of HER sentence; if she spoke German, the English version of what she meant; otherwise an empty string. Do not nitpick and ignore likely speech recognition errors.",
    "- better_de: German translation of better, or an empty string.",
    "- tip_de: one short friendly German sentence explaining the correction, or an empty string.",
    "- grammar_topic: the id of the grammar lesson that fits her mistake, or \"none\".",
    "- new_words: up to 2 useful words from your reply that she might not know, with German translation (may be empty).",
  );
  if (lessons.length) lines.push("Grammar lessons: " + lessons.map((l) => `${l.id} = ${l.title}`).join("; "));
  return lines.join("\n");
}

// Dieselbe Figur als Vorlage zum Einfügen in die Claude-App (Sprachmodus, ohne Schlüssel).
export function voicePrompt({ persona, scenario, opening, level = 1 }) {
  return [
    `Let's practice speaking English. Please role-play as ${persona.descriptionEn}`,
    "I am a German grandmother learning American English (about A2 level).",
    scenario ? `Situation: ${scenario.setupEn}` : "Let's just chat.",
    `Your language: ${LEVEL_TEXT[level] ?? LEVEL_TEXT[1]}`,
    "Say only one short turn at a time (1-2 sentences) and usually end with a question, then wait for my answer.",
    "If I make a real mistake, stay friendly and tell me the natural English sentence once, then go on. If I say something in German, tell me how to say it in English.",
    `Stay in character until I say \"stop\". Start now with: "${opening}"`,
  ].join("\n");
}

export function chatMessages(history, userText) {
  const recent = history.slice(-12).map((m) => ({ role: m.role, content: m.text }));
  while (recent.length && recent[0].role !== "user") recent.shift();
  return [...recent, { role: "user", content: userText }];
}

export function chatSchema(lessonIds) {
  return obj({
    reply: str, reply_de: str, better: str, better_de: str, tip_de: str,
    grammar_topic: { type: "string", enum: [...lessonIds, "none"] },
    new_words: { type: "array", items: enDe },
  });
}

export function howToSayPrompt(germanText) {
  return [
    "She wants to say this in English (German, may come from speech recognition):",
    `"${germanText}"`,
    "Give the most natural, simple American English way to say it (en).",
    "If it is something she would say to a 5-6 year old child and a more child-friendly version exists, put it in kid_version, otherwise an empty string.",
    "note_de: one short German hint (e.g. about a tricky word), or an empty string.",
  ].join("\n");
}
export const HOW_TO_SAY_SCHEMA = obj({ en: str, kid_version: str, note_de: str });

export function checkAnswerPrompt({ de, questionEn, instructionDe, from, expected, heard }) {
  let task = `She was asked to say this German sentence in English: "${de}"`;
  if (questionEn) task = `She was asked this question and should answer it freely in English: "${questionEn}". Any sensible answer in correct English counts as correct; the expected answers are only samples.`;
  else if (instructionDe) task = `Exercise instruction (German): "${instructionDe}" Starting sentence: "${from}"`;
  return [
    task,
    `Expected answers: ${expected.map((e) => `"${e}"`).join(", ")}`,
    `Speech recognition heard: "${heard}"`,
    "Is her answer correct and natural for this task? Be generous with likely speech recognition errors (small words, homophones), but not with a wrong meaning.",
    "correct: true or false. better: the most natural version if hers could be improved, otherwise an empty string. tip_de: a short friendly German tip if it is not correct, otherwise an empty string.",
  ].join("\n");
}
export const CHECK_SCHEMA = obj({ correct: { type: "boolean" }, better: str, tip_de: str });

export function suggestRepliesPrompt({ persona, scenario, history }) {
  const talk = history.slice(-8).map((m) => `${m.role === "user" ? "Grandmother" : persona.name}: ${m.text}`).join("\n");
  return [
    `Conversation with ${persona.descriptionEn}`,
    scenario ? `Situation: ${scenario.setupEn}` : "",
    talk || "(The conversation has just started.)",
    "Suggest exactly 2 short, simple things she could say next (A2 level, American English), each with a German translation.",
  ].filter(Boolean).join("\n");
}
export const SUGGEST_SCHEMA = obj({ options: { type: "array", items: enDe } });

export function explainAgainPrompt(lesson) {
  return [
    `Grammar lesson: ${lesson.title}`,
    `Current explanation (German): ${lesson.explain.join(" ")}`,
    "Explain this again in a different, very simple way in German (at most 5 short sentences, no grammar jargon, address her with du).",
    "Add 3 new example sentences from family life or everyday situations, each with German translation.",
  ].join("\n");
}
export const EXPLAIN_SCHEMA = obj({ text_de: str, examples: { type: "array", items: enDe } });

export function generatePhrasesPrompt({ topic, level, existing }) {
  return [
    `Write 8 new, useful American English sentences for the topic "${topic.title}" (topic id: ${topic.id}).`,
    level >= 2
      ? "Level: a bit longer (at most 12 words) and natural, as people really talk."
      : "Level: short (at most 7 words) and simple.",
    "Each sentence needs a natural German translation, as a German grandmother would say it.",
    "Do not repeat or closely paraphrase any of these existing sentences:",
    ...existing.slice(-80).map((e) => `- ${e}`),
  ].join("\n");
}
export const GENERATE_PHRASES_SCHEMA = obj({ phrases: { type: "array", items: enDe } });

export function generateExercisesPrompt({ lesson, count }) {
  return [
    `Create ${count} new speaking exercises for this grammar lesson: ${lesson.title} (${lesson.short}).`,
    `Examples from the lesson: ${lesson.examples.map((e) => e.en).join(" | ")}`,
    "Exercise types (mix them):",
    "- say: German sentence in de, English answer in en.",
    "- transform: German instruction in instructionDe (e.g. \"Sag es in der Vergangenheit:\"), English sentence in from, English result in en.",
    "- answer: English question in questionEn, its German translation in questionDe, a short sample answer in en.",
    "Use family life and everyday situations, American English, A2-B1 level. Set unused fields to an empty string.",
  ].join("\n");
}
export const GENERATE_EXERCISES_SCHEMA = obj({
  exercises: {
    type: "array",
    items: obj({ type: { type: "string", enum: ["say", "transform", "answer"] }, de: str, en: str, instructionDe: str, from: str, questionEn: str, questionDe: str }),
  },
});

export const TEST_SCHEMA = obj({ ok: { type: "boolean" } });
