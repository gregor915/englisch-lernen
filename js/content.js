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
import { ALLTAG } from "../data/scenes/alltag.js";
import { UNTERWEGS } from "../data/scenes/unterwegs.js";
import { FAMILIE } from "../data/scenes/familie.js";
import { CHECKS } from "../data/scenes/check.js";
import { FORMS } from "../data/forms.js";
import { SOUNDS } from "../data/sounds.js";

// Abwechselnd aus jeder Gruppe: So wechselt das Thema jede Woche die Umgebung.
export const SCENES = ALLTAG.flatMap((s, i) => [s, FAMILIE[i], UNTERWEGS[i]]);

export const CONTENT = {
  topics: TOPICS, topicGroups: TOPIC_GROUPS, phrases: PHRASES, roleplays: ROLEPLAYS, missions: MISSIONS,
  groups: VOCAB_GROUPS, words: WORDS, lessons: LESSONS, personas: PERSONAS, stories: STORIES, pronunciation: PRON_UNITS,
  scenes: SCENES, checks: CHECKS, forms: FORMS, sounds: SOUNDS,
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
export const sceneById = (id) => SCENES.find((s) => s.id === id);
