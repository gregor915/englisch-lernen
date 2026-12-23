import { test } from "node:test";
import assert from "node:assert/strict";
import { PLACEMENT } from "../../data/placement.js";
import { CONTENT, lessonById } from "../../js/content.js";
import { clipUrl } from "../../js/clips.js";
import { defaultState, importBackup } from "../../js/storage.js";
import { chatLevel } from "../../js/progress.js";
import { toItems } from "../../js/lessons.js";
import { buildRound } from "../../js/plan.js";
import { nextDifficulty, estimate, recommend, applyPlacement, sortForLevel, nextLesson, recordOutcome, growth, setLevel, chooseLevel, hintFor, strictness, skillOf, chance, noteWeek, stalled, LEVEL_AREAS, TASKS_PER_AREA } from "../../js/level.js";

const T = "2026-12-21";
// Jemand, der alles bis zur Schwierigkeit `can` schafft.
const run = (can) => { const a = []; while (a.length < TASKS_PER_AREA) { const difficulty = nextDifficulty(a); a.push({ difficulty, ok: difficulty <= can }); } return a; };

test("Treppe findet das Niveau", () => {
  assert.deepEqual([0, 1, 2, 3].map((can) => estimate(run(can))), [1, 2, 3, 4]); // „Profi“ wird man erst beim Üben
});
test("ein Ausrutscher wirft niemanden ganz zurück", () => {
  assert.equal(estimate([{ difficulty: 2, ok: true }, { difficulty: 3, ok: true }, { difficulty: 3, ok: false }, { difficulty: 2, ok: true }]), 3);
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
  assert.deepEqual(recommend({ listen: 4, vocab: 2, grammar: 2, speak: 2 }), { focus: { speak: 3, vocab: 2, grammar: 2 }, voiceRate: "normal" });
});
test("Neues: Basis, gemischt, Aufbau; Eigenes immer zuerst", () => {
  const items = [["a", 1], ["b", 1], ["c", 2], ["d", 2], ["x", 0]].map(([id, level]) => ({ id, level }));
  const ids = (l) => sortForLevel(items, l).map((x) => x.id).join("");
  assert.equal(ids(0), "xabcd"); assert.equal(ids(1), "xabcd"); assert.equal(ids(2), "xacbd"); assert.equal(ids(3), "xcdab");
});
test("Tagesrunde richtet sich nach der Einstufung", () => {
  const s = defaultState();
  applyPlacement(s, { levels: { listen: 4, vocab: 4, grammar: 3, speak: 4 }, weak: ["g03"] }, T);
  const steps = buildRound({ state: s, content: CONTENT, today: T });
  const level = (id) => [...CONTENT.phrases, ...CONTENT.words].find((x) => x.id === id).level;
  for (const step of steps.filter((x) => x.type === "items")) assert.ok(step.newIds.every((id) => level(id) === 2));
  assert.equal(steps.find((x) => x.type === "grammar").lessonId, "g03");
  s.grammar.g03 = { done: true };
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g07");
  for (const l of CONTENT.lessons.slice(6)) s.grammar[l.id] = { done: true };
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g01");
  assert.equal(chatLevel(s), 3);
});
test("ohne Einstufung bleibt alles wie bisher", () => {
  const s = defaultState();
  assert.equal(nextLesson(s, CONTENT.lessons).id, "g01"); assert.equal(chatLevel(s), 1); assert.equal(s.level.speak, 2);
});
// Antwortet wie jemand mit diesem wahren Können auf Aufgaben, die zum aktuellen Stand passen.
const learn = (s, area, ability, n, seed = 3) => {
  let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const moves = []; for (let i = 0; i < n; i++) { const d = skillOf(s, area); const m = recordOutcome(s, area, rnd() < chance(ability, d) ? 1 : 0, d); if (m) moves.push(m); } return moves;
};
test("Mitwachsen: findet das Können und bleibt dann ruhig", () => {
  for (const [start, ability] of [[2, 3.4], [4, 2.2], [2, 2.1], [1, 1.2]]) {
    const s = defaultState(); setLevel(s, "vocab", start); const moves = learn(s, "vocab", ability, 300);
    assert.ok(Math.abs(skillOf(s, "vocab") - ability) < 0.8, `${start}→${skillOf(s, "vocab")} statt ${ability}`);
    assert.ok(moves.length <= Math.abs(Math.round(ability) - start) + 2, `zu viele Wechsel: ${moves}`);
  }
});
test("Ein Ausrutscher ändert keine Stufe, Leichtes zu können hebt kaum", () => {
  const s = defaultState(); setLevel(s, "speak", 3); s.level.count.speak = 100;
  assert.equal(recordOutcome(s, "speak", 0), 0); assert.equal(s.level.speak, 3);
  const up = (d) => { const x = defaultState(); setLevel(x, "speak", 3); recordOutcome(x, "speak", 1, d); return skillOf(x, "speak") - 3; };
  assert.ok(up(4.5) > 3 * up(1.5)); assert.ok(up(1.5) > 0);
});
test("Stufen bleiben zwischen 1 und 5, der Weg zur nächsten zwischen 0 und 1", () => {
  const s = defaultState(); for (let i = 0; i < 200; i++) recordOutcome(s, "speak", 1, 5); assert.equal(s.level.speak, 5); assert.equal(growth(s, "speak"), null);
  for (let i = 0; i < 400; i++) { recordOutcome(s, "speak", 0, 1); const g = growth(s, "speak"); assert.ok(g === null || (g >= 0 && g <= 1)); } assert.equal(s.level.speak, 1);
});
test("Hocharbeiten überspringt keine Lektion, selbst wählen schon", () => {
  const s = defaultState(); s.grammar.g01 = { done: true };
  for (let i = 0; i < 40 && s.level.grammar < 3; i++) recordOutcome(s, "grammar", 1, 4);
  assert.equal(s.level.grammar, 3); assert.equal(nextLesson(s, CONTENT.lessons).id, "g02");
  chooseLevel(s, "grammar", 3); assert.equal(nextLesson(s, CONTENT.lessons).id, "g07");
  chooseLevel(s, "grammar", 1); assert.equal(nextLesson(s, CONTENT.lessons).id, "g02");
});
test("Stillstand: drei Wochen fleißig, kein Fortschritt", () => {
  const s = defaultState(); s.level.skill.speak = 2.1;
  for (let w = 0; w < 4; w++) { s.level.count.speak = w * 30; noteWeek(s, `2026-W0${w + 1}`); noteWeek(s, `2026-W0${w + 1}`); }
  assert.equal(s.level.trail.speak.length, 4); assert.equal(stalled(s, "speak"), true);
  s.level.trail.speak.at(-1).skill = 2.6; assert.equal(stalled(s, "speak"), false);
  s.level.trail.speak = s.level.trail.speak.map((x) => ({ ...x, skill: 2, n: 5 })); assert.equal(stalled(s, "speak"), false, "kaum geübt ist kein Stillstand");
});
test("Mitwachsen aus: Die Stufe bleibt, wie sie eingestellt ist", () => {
  const s = defaultState(); s.settings.autoLevel = false; setLevel(s, "grammar", 9); assert.equal(s.level.grammar, 5);
  setLevel(s, "grammar", 2);
  for (let i = 0; i < 40; i++) assert.equal(recordOutcome(s, "grammar", true), 0);
  assert.equal(s.level.grammar, 2);
});
test("Aufgaben werden mit der Stufe schwerer", () => {
  const list = [{ type: "choice", question: "We ___ in Michigan.", options: ["is", "am", "are"], answer: 2 }, { type: "transform", instructionDe: "x", from: "You are cold.", en: "Are you cold?" }];
  const at = (step) => toItems(list, step);
  assert.equal(at(1)[0].options.length, 2); assert.equal(at(1)[0].options[at(1)[0].answer], "are");
  assert.equal(at(2)[0].options.length, 3); assert.equal(at(3)[0].kind, "choice"); assert.equal(toItems([list[0], list[0]], 3)[1].kind, "fill");
  assert.equal(at(4)[0].kind, "fill"); assert.equal(at(4)[0].en, "We are in Michigan."); assert.ok(!at(4)[1].byEar); assert.ok(at(5)[1].byEar);
  for (const area of ["speak", "vocab", "grammar"]) for (let n = 2; n <= 5; n++) assert.ok(strictness(area, n) >= strictness(area, n - 1));
  assert.equal(hintFor("I'm so proud of you!"), "I'_ s_ p____ o_ y__!");
});
test("Die Figuren reden mit der Stufe anspruchsvoller", () => {
  const s = defaultState();
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => { setLevel(s, "speak", n); setLevel(s, "listen", n); return chatLevel(s); }), [1, 1, 2, 3, 4]);
});
test("alter Stand mit drei Stufen wird übernommen", () => {
  const old = (level) => importBackup("EA1:" + JSON.stringify({ version: 1, settings: {}, level })).level;
  const l = old({ listen: 1, vocab: 3, grammar: 2, speak: 0, weak: [], date: "2026-12-01", recent: { speak: [1] } });
  assert.deepEqual([l.listen, l.vocab, l.grammar, l.speak, l.date], [2, 4, 3, 2, "2026-12-01"]);
  assert.equal(old({ ...l, vocab: 5 }).vocab, 5);
});
test("kaputtes Niveau in der Sicherung", () => {
  const st = importBackup("EA1:" + JSON.stringify({ version: 1, settings: {}, level: { steps: 5, speak: 9, vocab: "x", weak: [1, "g02"], date: "neulich", recent: { speak: [1, 5], vocab: [1, 0] } } }));
  assert.equal(st.level.speak, 5); assert.equal(st.level.vocab, 2); assert.deepEqual(st.level.weak, ["g02"]); assert.equal(st.level.date, ""); assert.equal(st.level.recent, undefined);
  const s2 = importBackup("EA1:" + JSON.stringify({ version: 1, settings: {}, level: { steps: 5, speak: 3, skill: { speak: 3.4, vocab: 4.9, grammar: "x" }, trail: { speak: "x" } }, scenes: { a: 1, b: { passed: 2, plays: {} } }, repair: [1, { en: "a", de: "b" }], checks: [{ day: "x" }] }));
  assert.deepEqual(s2.level.skill, { speak: 3.4 }); assert.deepEqual(Object.keys(s2.scenes), ["b"]); assert.equal(s2.repair.length, 1); assert.equal(s2.checks.length, 0);
});
