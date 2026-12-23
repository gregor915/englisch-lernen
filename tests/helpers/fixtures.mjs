// Kleinste gültige Inhalte für Logik-Tests.
export function fixtureContent() {
  const phrases = Array.from({ length: 12 }, (_, i) => ({
    id: "p" + (i + 1), topic: i < 6 ? "call" : "food", level: i === 5 ? 2 : 1,
    en: "Phrase number " + (i + 1), de: "Satz Nummer " + (i + 1),
  }));
  const words = Array.from({ length: 12 }, (_, i) => ({
    id: "w" + (i + 1), group: "family", level: 1, en: "word" + (i + 1), de: "Wort" + (i + 1),
    ex: "word" + (i + 1) + " here.", exDe: "Wort" + (i + 1) + " hier.",
  }));
  const lessons = Array.from({ length: 3 }, (_, i) => ({
    id: "g" + (i + 1), level: 1, title: "Lektion " + (i + 1), short: "kurz", explain: ["a", "b"],
    examples: [{ en: "I am.", de: "Ich bin." }], mistake: { wrong: "x", right: "y", noteDe: "z" },
    exercises: Array.from({ length: 8 }, (_, k) => ({ type: "say", de: "Satz " + k, en: "Sentence " + k })),
  }));
  return { scenes: [], checks: [], forms: [],
    topics: [{ id: "call", title: "Videoanruf", group: "enkel" }, { id: "food", title: "Essen & Trinken", group: "enkel" }],
    phrases, words, lessons,
    groups: [{ id: "family", title: "Familie" }],
    roleplays: [
      { id: "r1", topic: "call", persona: "lily", level: 1, titleDe: "t", setupEn: "s", goalDe: "g", opening: "Hi Grandma!" },
      { id: "r2", topic: "food", persona: "ben", level: 1, titleDe: "t", setupEn: "s", goalDe: "g", opening: "I'm hungry!" },
    ],
    missions: [1, 2, 3].map((n) => ({ en: "Mission " + n, de: "Mission " + n, tipDe: "Tipp" })),
    stories: [{ id: "s1", level: 1, titleEn: "The Cat", titleDe: "Die Katze", sentences: [{ en: "A cat.", de: "Eine Katze." }] }],
    pronunciation: [{ id: "u1", title: "th", explainDe: "x", items: [{ en: "think" }] }],
  };
}
