import { turnScore } from "../../js/dialogue.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTENT, SCENES } from "../../js/content.js";
import { VARIATIONS } from "../../data/variations.js";
import { FORMS as ALL } from "../../data/forms.js";
import { FORMS, chooseForm, difficultyOf, formItems, markForm, openForms, pickKind } from "../../js/coach.js";
import { itemsForCards, comeBack } from "../../js/items.js";
import { judge } from "../../js/judge.js";
import { covered, means } from "../../js/ideas.js";
import { startTalk, checkTalk } from "../../js/dialogue.js";
import { dueCheck, nextStage, openStages, pickTalk, recordTalk, rolloverTheme, settleRepair, talkOf } from "../../js/scenes.js";
import { defaultState } from "../../js/storage.js";
import { setLevel, levelOf } from "../../js/level.js";
import { addDays } from "../../js/dates.js";
import { PERSONAS, VOICES } from "../../data/personas.js";

const T = "2026-12-21";
const at = (step) => { const s = defaultState(); for (const a of ["speak", "listen", "vocab", "grammar"]) setLevel(s, a, step); return s; };

/* ---------- Inhalte ---------- */
test("Umbau-Sätze: zu jedem gibt es den bekannten Satz, und der neue ist wirklich neu", () => {
  const known = new Set(CONTENT.phrases.map((p) => p.en));
  for (const [from, v] of VARIATIONS) { assert.ok(known.has(from), from); assert.ok(!known.has(v.en) && v.en !== from && v.de, v.en); }
  assert.ok(VARIATIONS.size >= 200);
});
test("Freie Aufgaben: Der eigene Vorschlag wird verstanden, Nachrichten enthalten alle Punkte", () => {
  assert.equal(new Set(ALL.map((x) => x.id)).size, ALL.length);
  for (const f of ALL) {
    assert.ok(FORMS[f.form] && f.en && f.de, f.id);
    if (f.spec) assert.ok(means(f.en, f.spec), `${f.id}: ${f.en}`);
    if (f.target) assert.ok(!means(f.en, f.target), `${f.id} nennt das Wort`);
    if (f.points) { assert.ok(covered([f.text], f.points.map((p) => p.spec)).every(Boolean), f.id); assert.ok(covered([f.en], f.points.map((p) => p.spec)).filter(Boolean).length >= f.need, f.id); assert.ok(VOICES[f.who], f.who); }
  }
});
test("Alle Situationen: fünf Stufen, jeder Weg führt ans Ziel, jeder Vorschlag wird verstanden", () => {
  assert.equal(SCENES.length, 12);
  const has = (list, id) => list.some((x) => x.id === id);
  for (const s of SCENES) {
    assert.equal(s.stages.length, 5, s.id); assert.ok(PERSONAS[s.persona] && VOICES[s.persona], s.persona);
    for (const id of s.topics) assert.ok(has(CONTENT.topics, id), id); for (const id of s.words) assert.ok(has(CONTENT.groups, id), id); for (const id of s.lessons) assert.ok(has(CONTENT.lessons, id), id);
    s.stages.forEach((st, i) => { assert.deepEqual(checkTalk(talkOf(s, i + 1)), [], `${s.id} ${i + 1}`); assert.equal(st.keys.length, 3); assert.ok(st.goal); });
  }
  for (const c of CONTENT.checks) assert.deepEqual(checkTalk(talkOf(c)), [], c.id);
});
test("Ohne Antwort versteht niemand etwas, und Unsinn kommt nicht durch", () => {
  let through = 0, all = 0;
  for (const s of SCENES) for (let n = 1; n <= 5; n++) for (const node of talkOf(s, n).values()) { if (node.end) continue; all++; if (node.ways.some((w) => means("purple elephant", w.spec))) through++; assert.ok(!node.ways.some((w) => means("", w.spec))); }
  assert.ok(through / all < 0.02, `${through} von ${all}`);
});

/* ---------- Übungsformen ---------- */
test("Form der Wiederholung: Neues leicht, Sicheres schwerer", () => {
  assert.ok(difficultyOf({ kind: "repeat", en: "a b c" }) < difficultyOf({ kind: "say", en: "a b c" }));
  assert.ok(difficultyOf({ kind: "say", en: "a b c", box: 5 }) < difficultyOf({ kind: "say", en: "a b c", box: 1 }));
  const card = CONTENT.phrases.find((p) => VARIATIONS.has(p.en) && p.level === 1);
  const kinds = (step, box) => { const s = at(step); s.cards[card.id] = { box, due: T }; const used = {}; return new Set(Array.from({ length: 8 }, () => pickKind(s, card, "speak", used).kind)); };
  assert.ok(!kinds(2, 6).has("build")); assert.ok(kinds(4, 6).has("build")); assert.ok(kinds(2, 2).size > 1, "wechselt ab");
});
test("Mit der Zeit und dem Können kommen neue Formen dazu", () => {
  assert.deepEqual(openForms(at(1)), []);
  assert.deepEqual(openForms(at(2)), ["build", "react", "ask"]);
  assert.ok(openForms(at(3)).includes("retell")); assert.ok(openForms(at(4)).includes("tell"));
  const s = at(2); s.practiceDays = Array.from({ length: 16 }, (_, i) => addDays(T, i)); assert.ok(openForms(s).includes("describe"), "nach einem Monat auch ohne neue Stufe");
});
test("Jede Form kommt dran, nie zweimal hintereinander dieselbe, und Aufgaben wiederholen sich spät", () => {
  const s = at(4); for (const p of CONTENT.phrases.slice(0, 60)) s.cards[p.id] = { box: 2, due: T };
  const seen = []; const ids = [];
  for (let i = 0; i < 24; i++) { const c = chooseForm(s, CONTENT); if (seen.length) assert.notEqual(c.form, seen.at(-1)); assert.equal(c.isNew, !seen.includes(c.form)); const items = formItems(s, CONTENT, c.form); assert.equal(items.length, FORMS[c.form].n); seen.push(c.form); ids.push(...items.map((x) => x.id)); markForm(s, c.form, items.map((x) => x.id), addDays(T, i)); }
  assert.deepEqual(new Set(seen), new Set(Object.keys(FORMS))); assert.equal(new Set(ids).size, ids.length, "in 24 Runden nichts doppelt");
});
test("Neues wird erst ausprobiert, nur ganz am Anfang vorgesprochen", () => {
  const id = CONTENT.phrases[0].id;
  assert.deepEqual(itemsForCards([id], [id], { state: at(3) }).map((x) => [x.kind, x.fresh]), [["say", true]]);
  assert.deepEqual(itemsForCards([id], [id], { state: at(1) }).map((x) => x.kind), ["repeat", "say"]);
});
test("Nicht Gewusstes kommt im selben Durchgang noch einmal, aber nur einmal", () => {
  const list = Array.from({ length: 6 }, (_, i) => ({ cardId: `p${i}`, kind: "hear", en: "x" }));
  comeBack(list, 0, list[0]); assert.equal(list.length, 7); assert.equal(list[4].cardId, "p0"); assert.equal(list[4].again, true); assert.equal(list[4].kind, "say");
  comeBack(list, 4, list[4]); assert.equal(list.length, 7);
});

/* ---------- Freie Antworten ---------- */
test("Umschreiben: Das Wort selbst zählt nicht", () => {
  const item = { ...ALL.find((x) => x.word === "Regenschirm"), kind: "describe" };
  assert.equal(judge(item, ["umbrella"], {}).ok, false); assert.ok(judge(item, ["umbrella"], {}).note);
  assert.equal(judge(item, ["you need it when it's raining"], {}).ok, true); assert.equal(judge(item, ["it's nice"], {}).ok, false);
});
test("Weitersagen: Punkte sammeln sich über mehrere Anläufe", () => {
  const item = { ...ALL.find((x) => x.id === "tell-dentist"), kind: "retell" }, memo = {};
  const a = judge(item, ["the dentist is sick"], memo); assert.equal(a.ok, false); assert.equal(a.missing.length, 2);
  assert.equal(judge(item, ["I should call back"], memo).ok, true);
});
test("Erzählen: Es zählt nur, wie viel zusammenkommt", () => {
  const memo = {}; assert.equal(judge({ kind: "tell" }, ["one two three"], memo, 1).left, 12); assert.equal(judge({ kind: "tell" }, [Array(13).fill("word").join(" ")], memo, 1).ok, true);
});

/* ---------- Situationen ---------- */
const play = (s, scene, stage, help, day) => { const t = startTalk(talkOf(scene, stage)); let n = 0; while (!t.node.end) t.answer([t.node.help[0].en], { helped: n++ < help, wait: 2 }); return recordTalk(s, scene, stage, t, day); };
test("Nächste Stufe: mit höchstens einer Hilfe, und erst an einem anderen Tag", () => {
  const s = at(2), scene = SCENES[0];
  assert.equal(nextStage(s, scene.id, T), 1);
  let r = play(s, scene, 1, 2, T); assert.equal(r.passed, false); assert.equal(nextStage(s, scene.id, T), 1);
  r = play(s, scene, 1, 1, T); assert.ok(r.passed && r.unlocked && r.reached); assert.equal(r.wait, 2); assert.equal(nextStage(s, scene.id, T), 1); assert.equal(nextStage(s, scene.id, addDays(T, 1)), 2);
  assert.equal(openStages(s, scene.id), 2); assert.equal(nextStage(at(5), scene.id, T), 4);
});
test("Schwierige Stellen: zwei je Gespräch, gekonnt verschwinden sie, sonst dreimal", () => {
  const s = at(3); play(s, SCENES[0], 2, 4, T); assert.equal(s.repair.length, 2);
  const [a, b] = s.repair.map((r) => r.en); settleRepair(s, a, true, T); assert.equal(s.repair.length, 1);
  for (let i = 0; i < 3; i++) settleRepair(s, b, false, addDays(T, i)); assert.equal(s.repair.length, 0);
});
test("Thema wechselt jede Woche und die Gruppe mit; dazwischen kommen ältere Situationen", () => {
  const s = at(3); let day = "2026-12-21"; const themes = [], scenes = [];
  for (let w = 0; w < 12; w++) { rolloverTheme(s, SCENES, day); themes.push(SCENES.find((x) => x.id === s.theme.scene)); for (const d of [0, 2, 4, 6]) { const p = pickTalk(s, SCENES, addDays(day, d)); scenes.push(p.sceneId); play(s, SCENES.find((x) => x.id === p.sceneId), p.stage, 0, addDays(day, d)); } day = addDays(day, 7); }
  for (let i = 1; i < 12; i++) assert.notEqual(themes[i].group, themes[i - 1].group);
  assert.equal(new Set(themes).size, 12);
  assert.ok(scenes.slice(4).every((id, i) => id !== scenes[i + 3]), "ab der zweiten Woche nie zweimal dieselbe hintereinander");
  assert.ok(levelOf(s, "speak") >= 4);
});
test("Prüfgespräch: nach den ersten Tagen, dann alle vier Wochen eine andere", () => {
  const s = at(2); assert.equal(dueCheck(s, CONTENT.checks, T), null);
  s.practiceDays = ["1", "2", "3", "4", "5", "6"]; assert.equal(dueCheck(s, CONTENT.checks, T).id, CONTENT.checks[0].id);
  s.checks = [{ day: T }]; assert.equal(dueCheck(s, CONTENT.checks, addDays(T, 27)), null); assert.equal(dueCheck(s, CONTENT.checks, addDays(T, 28)).id, CONTENT.checks[1].id);
});

test("Vorschlag benutzt und richtig gesagt zählt fast halb, übersprungen zählt nichts", () => {
  assert.equal(turnScore({ helped: true, tries: 1, said: "I'd like a refund." }), 0.4);
  assert.equal(turnScore({ helped: true, tries: 2, said: "" }), 0);
  assert.equal(turnScore({ helped: false, tries: 0, said: "Yes, please." }), 1);
});
