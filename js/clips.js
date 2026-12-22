// Fertige Aufnahmen (audio/*.mp3) zu festen Texten finden.
import { CLIPS } from "../data/clips.js";

// cyrb53: kurzer, stabiler Name aus dem Text.
export function clipName(text) {
  const s = String(text).trim();
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).padStart(6, "0");
}

export function clipUrl(text) {
  const name = clipName(text);
  return CLIPS.has(name) ? `audio/${name}.mp3` : null;
}

// Satz einer Auswahl-Übung mit eingesetzter Lösung.
export function solvedSentence({ question, options, answer }) {
  const word = options[answer];
  return word.startsWith("(") ? question.replace("___ ", "") : question.replace("___", word);
}

// Alles, was die App vorlesen kann und vorher feststeht (für tools/make-audio).
export function spokenTexts(content) {
  const texts = [
    ...content.phrases.map((p) => p.en), ...content.missions.map((m) => m.en), ...content.words.flatMap((w) => [w.en, w.ex]),
    ...content.stories.flatMap((s) => s.sentences.map((x) => x.en)), ...content.pronunciation.flatMap((u) => u.items.map((x) => x.en)),
    ...content.lessons.flatMap((l) => [...l.examples.map((e) => e.en), ...l.exercises.flatMap((e) => (e.type === "choice" ? [solvedSentence(e)] : [e.en, e.from, e.questionEn]))]),
  ];
  return [...new Set(texts.filter(Boolean).map((t) => t.trim()))];
}
