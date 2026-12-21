import { test } from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "../../data/grammar.js";

const TITLES = ["to be – I am, you are", "Gegenwart – I like, she likes", "Fragen & Verneinung mit do/does",
  "Fragewörter – what, where, when …", "Gerade jetzt – I'm cooking", "Bitten & Aufforderungen – Come here! Let's …",
  "can, could, would like", "Vergangenheit – What did you do?", "Unregelmäßige Verben", "Zukunft – going to & will",
  "a, an, the – some & any", "my, your, his, her …", "Vergleiche – bigger, the biggest", "in, on, at – Zeit & Ort", "Have you ever …?",
  "Present Perfect – for, since, already, yet", "Was gerade passierte – I was cooking when …", "Pläne – will, going to, I'm meeting …",
  "must, have to, should", "Wenn-Sätze – If it rains, …", "Wenn-Sätze 2 – If I were …, I would …", "much, many, a lot of, a few, a little",
  "Wie? – quickly, well, too & enough", "I like doing – I want to do", "Kurze Antworten & Nachfragen – Yes, I do. Really?",
  "Sätze verbinden – because, so, when, who"];
test("26 Lektionen in fester Reihenfolge", () => {
  assert.deepEqual(LESSONS.map((l) => l.id), Array.from({ length: 26 }, (_, i) => "g" + String(i + 1).padStart(2, "0")));
  assert.deepEqual(LESSONS.map((l) => l.title), TITLES);
  assert.deepEqual(LESSONS.map((l) => l.level), [...Array(15).fill(1), ...Array(11).fill(2)]);
});
test("Aufbau jeder Lektion", () => {
  for (const l of LESSONS) {
    assert.ok(l.short && l.explain.length >= 2 && l.explain.length <= 5, l.id);
    assert.ok(l.examples.length >= 3 && l.mistake.wrong && l.mistake.right && l.mistake.noteDe, l.id);
    for (const e of l.examples) assert.ok(e.en && e.de, l.id);
    assert.ok(l.exercises.length >= 10 && l.exercises.length <= 15, l.id);
    const spoken = l.exercises.filter((e) => e.type !== "choice").length; assert.ok(spoken / l.exercises.length >= 0.7, l.id);
    for (const e of l.exercises) assert.ok(["say", "transform", "answer", "choice"].includes(e.type), l.id);
    for (const e of l.exercises.filter((e) => e.type === "choice")) { assert.ok(e.question.includes("___"), l.id); assert.ok(e.answer >= 0 && e.answer < e.options.length, l.id); }
    for (const e of l.exercises.filter((e) => e.type !== "choice")) assert.ok(e.en && !/[äöüß]/i.test(e.en), l.id);
    for (const e of l.exercises.filter((e) => e.type === "say")) assert.ok(e.de, l.id);
    for (const e of l.exercises.filter((e) => e.type === "transform")) assert.ok(e.instructionDe && e.from, l.id);
    for (const e of l.exercises.filter((e) => e.type === "answer")) assert.ok(e.questionEn && e.questionDe, l.id);
  }
});
