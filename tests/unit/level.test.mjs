import { test } from "node:test";
import assert from "node:assert/strict";
import { PLACEMENT } from "../../data/placement.js";
import { CONTENT, lessonById } from "../../js/content.js";
import { clipUrl } from "../../js/clips.js";
import { defaultState, importBackup } from "../../js/storage.js";
import { chatLevel } from "../../js/progress.js";
import { buildRound } from "../../js/plan.js";
import { nextDifficulty, estimate, recommend, applyPlacement, sortForLevel, nextLesson, recordOutcome, LEVEL_AREAS, TASKS_PER_AREA } from "../../js/level.js";

const T = "2026-12-21";
// Jemand, der alles bis zur Schwierigkeit `can` schafft.
const run = (can) => { const a = []; while (a.length < TASKS_PER_AREA) { const difficulty = nextDifficulty(a); a.push({ difficulty, ok: difficulty <= can }); } return a; };

test("Treppe findet das Niveau", () => {
  assert.equal(estimate(run(0)), 1); assert.equal(estimate(run(1)), 1); assert.equal(estimate(run(2)), 2); assert.equal(estimate(run(3)), 3);
});
test("ein Ausrutscher wirft niemanden ganz zurück", () => {
  assert.equal(estimate([{ difficulty: 2, ok: true }, { difficulty: 3, ok: true }, { difficulty: 3, ok: false }, { difficulty: 2, ok: true }]), 2);
});
test("genug Aufgaben je Schwierigkeit, Antworten eindeutig, Hören mit Aufnahme", () => {
  assert.deepEqual(Object.keys(PLACEMENT).sort(), [...LEVEL_AREAS].sort());
  for (const [area, bank] of Object.entries(PLACEMENT)) for (const d of [1, 2, 3]) {
    assert.ok(bank[d].length >= TASKS_PER_AREA, `${area} ${d}`);
    for (const t of bank[d]) {
      if (area === "grammar") { assert.ok(lessonById(t).exercises.some((e) => e.type === "choice"), t); continue; }
      if (t.options) assert.equal(new Set(t.options).size, t.options.length);
      if (area === "listen") { assert.ok(clipUrl(t.en), t.en); assert.equal(CONTENT.phrases.find((p) => p.en === t.en)?.de, t.options[0], t.en); }
    }
  }
});
test("Empfehlung: Schwächeres bekommt mehr Zeit, Tempo folgt dem Hören", () => {
  assert.deepEqual(recommend({ listen: 1, vocab: 3, grammar: 1, speak: 2 }), { focus: { speak: 3, vocab: 1, grammar: 3 }, voiceRate: "slow" });
  assert.deepEqual(recommend({ listen: 3, vocab: 2, grammar: 2, speak: 2 }), { focus: { speak: 3, vocab: 2, grammar: 2 }, voiceRate: "normal" });
});
test("Neues: Basis, gemischt, Aufbau; Eigenes immer zuerst", () => {
  const items = [["a", 1], ["b", 1], ["c", 2], ["d", 2], ["x", 0]].map(([id, level]) => ({ id, level }));
  const ids = (l) => sortForLevel(items, l).map((x) => x.id).join("");
  assert.equal(ids(0), "xabcd"); assert.equal(ids(1), "xabcd"); assert.equal(ids(2), "xacbd"); assert.equal(ids(3), "xcdab");
});
test("Tagesrunde richtet sich nach der Einstufung", () => {
  const s = defaultState();
  applyPlacement(s, { levels: { listen: 3, vocab: 3, grammar: 2, speak: 3 }, weak: ["g03"] }, T);
  const steps = buildRound({ state: s, content: CONTENT, today: T });
  const level = (id) => [...CONTENT.phrases, ...CONTENT.words].find((x) => x.id === id).level;
  for (const step of steps.filter((x) => x.type === "items")) assert.ok(step.newIds.every((id) => level(id) === 2));
  assert.equal(steps.find((x) => x.type === "grammar").lessonId, "g03");
  s.grammar.g03 = { done: true };
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g07");
  for (const l of CONTENT.lessons.slice(6)) s.grammar[l.id] = { done: true };
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g01");
  assert.equal(chatLevel(s, CONTENT), 3);
});
test("ohne Einstufung bleibt alles wie bisher", () => {
  const s = defaultState();
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g01"); assert.equal(chatLevel(s, CONTENT), 1); assert.equal(recordOutcome(s, "speak", true), 0);
});
test("Nachregeln: 20 gute Antworten heben, viele Fehler senken", () => {
  const s = defaultState(); s.level.vocab = 2;
  const steps = Array.from({ length: 20 }, (_, i) => recordOutcome(s, "vocab", i !== 3));
  assert.equal(steps.at(-1), 1); assert.equal(s.level.vocab, 3); assert.deepEqual(s.level.recent.vocab, []);
  for (let i = 0; i < 20; i++) recordOutcome(s, "vocab", i % 3 === 0);
  assert.equal(s.level.vocab, 2);
});
test("kaputtes Niveau in der Sicherung", () => {
  const st = importBackup("EA1:" + JSON.stringify({ version: 1, settings: {}, level: { speak: 9, vocab: "x", weak: [1, "g02"], date: "neulich", recent: { speak: [1, 5], vocab: [1, 0] } } }));
  assert.equal(st.level.speak, 3); assert.equal(st.level.vocab, 0); assert.deepEqual(st.level.weak, ["g02"]); assert.equal(st.level.date, ""); assert.deepEqual(st.level.recent, { vocab: [1, 0] });
});
