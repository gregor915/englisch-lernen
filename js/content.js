// Alle Lerninhalte an einem Ort.
import { TOPICS, TOPIC_GROUPS } from "../data/topics.js";
import { PHRASES } from "../data/phrases.js";
import { ROLEPLAYS } from "../data/roleplays.js";
import { MISSIONS } from "../data/missions.js";
import { VOCAB_GROUPS, WORDS } from "../data/vocab.js";
import { LESSONS } from "../data/grammar.js";
import { PERSONAS } from "../data/personas.js";
import { STORIES } from "../data/stories.js";
import { PRON_UNITS } from "../data/pronunciation.js";

export const CONTENT = {
  topics: TOPICS, topicGroups: TOPIC_GROUPS, phrases: PHRASES, roleplays: ROLEPLAYS, missions: MISSIONS,
  groups: VOCAB_GROUPS, words: WORDS, lessons: LESSONS, personas: PERSONAS, stories: STORIES, pronunciation: PRON_UNITS,
};

const index = (list) => new Map(list.map((x) => [x.id, x]));
const phraseMap = index(PHRASES);
const wordMap = index(WORDS);
const lessonMap = index(LESSONS);

export const phraseById = (id, state) => phraseMap.get(id) ?? state?.custom.find((p) => p.id === id);
export const wordById = (id, state) => wordMap.get(id) ?? state?.customWords.find((w) => w.id === id);
export const lessonById = (id) => lessonMap.get(id);
export const topicById = (id) => TOPICS.find((t) => t.id === id);
export const roleplayById = (id) => ROLEPLAYS.find((r) => r.id === id);
