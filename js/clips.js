// Fertige Aufnahmen (audio/*.mp3) zu festen Texten finden.
import { CLIPS } from "../data/clips.js";
import { VARIATIONS } from "../data/variations.js";
import { parseTalk } from "./dialogue.js";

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

// Jede Figur hat ihre eigene Stimme, ohne Angabe spricht die Lehrstimme.
const named = (text, voice) => clipName(voice ? `${voice}:${String(text).trim()}` : text);

export function clipUrl(text, voice) {
  const name = named(text, voice);
  return CLIPS.has(name) ? `audio/${name}.mp3` : null;
}

// Satz einer Auswahl-Übung mit eingesetzter Lösung.
export function solvedSentence({ question, options, answer }) {
  const word = options[answer];
  return word.startsWith("(") ? question.replace("___ ", "") : question.replace("___", word);
}

// Zum Hören üben: derselbe Satz von wechselnden Stimmen, damit man nicht nur eine versteht.
const OTHERS = ["emily", "cashier", "neighbor", "hotel", "agent", "officer"];
export const otherVoice = (text) => OTHERS[parseInt(clipName(text).slice(-4), 36) % OTHERS.length];

// Alles, was die App vorlesen kann und vorher feststeht (für tools/audio): [{ name, text, voice }]
export function spokenTexts(content) {
  const plain = [
    ...content.phrases.map((p) => p.en), ...content.missions.map((m) => m.en), ...content.words.flatMap((w) => [w.en, w.ex]),
    ...content.stories.flatMap((s) => s.sentences.map((x) => x.en)), ...content.pronunciation.flatMap((u) => u.items.map((x) => x.en)),
    ...content.lessons.flatMap((l) => [...l.examples.map((e) => e.en), ...l.exercises.flatMap((e) => (e.type === "choice" ? [solvedSentence(e)] : [e.en, e.from, e.questionEn]))]),
    ...[...VARIATIONS.values()].map((v) => v.en), ...content.forms.map((f) => f.en), ...content.sounds.map((s) => s.en),
  ].map((text) => ({ text }));
  const talks = [...content.scenes.flatMap((s) => s.stages.map((x) => ({ persona: s.persona, keys: x.keys, talk: x.talk }))), ...content.checks.map((c) => ({ ...c, keys: [] }))];
  const played = talks.flatMap(({ persona, keys, talk }) => [
    ...keys.map(([text]) => ({ text })),
    ...[...parseTalk(talk).values()].flatMap((n) => [{ text: n.en, voice: n.who ?? persona }, ...(n.again ? [{ text: n.again.en, voice: n.again.who ?? persona }] : []), ...n.help.map((x) => ({ text: x.en }))]),
  ]);
  const heard = [...content.phrases.map((p) => ({ text: p.en, voice: otherVoice(p.en) })), ...content.forms.filter((f) => f.text).map((f) => ({ text: f.text, voice: f.who }))];
  const all = new Map();
  for (const { text, voice } of [...plain, ...played, ...heard]) if (text) all.set(named(text, voice), { name: named(text, voice), text: text.trim(), ...(voice ? { voice } : {}) });
  return [...all.values()];
}
