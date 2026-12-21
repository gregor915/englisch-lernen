import { test } from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY, defaultState, loadState, saveState, exportBackup, importBackup } from "../../js/storage.js";
import { createFakeStorage } from "../helpers/fake-storage.mjs";

test("Standardzustand", () => {
  const s = defaultState();
  assert.equal(STORAGE_KEY, "englisch-app.v1");
  assert.deepEqual(s.settings, { focus: { speak: 3, vocab: 2, grammar: 2 }, voiceRate: "slow", model: "claude-haiku-5-5", apiKey: "", weeklyGoal: 4, onboarded: false });
  assert.deepEqual(s.stats, { spokenTotal: 0, history: {} });
  assert.deepEqual(s.mission, { week: "", index: -1, done: false });
  for (const k of ["cards", "grammar", "mistakes", "suggested", "extraExercises", "stories", "pronunciation", "roleplays"]) assert.deepEqual(s[k], {}, k);
  for (const k of ["practiceDays", "custom", "customWords"]) assert.deepEqual(s[k], [], k);
});
test("leerer Speicher → Standard", () => assert.deepEqual(loadState(createFakeStorage()), defaultState()));
test("kaputtes JSON → Standard", () => { const s = createFakeStorage(); s.setItem(STORAGE_KEY, "{oops"); assert.deepEqual(loadState(s), defaultState()); });
test("fehlende Felder werden ergänzt", () => {
  const s = createFakeStorage(); s.setItem(STORAGE_KEY, JSON.stringify({ version: 1, settings: { weeklyGoal: 5 } }));
  const st = loadState(s);
  assert.equal(st.settings.weeklyGoal, 5); assert.deepEqual(st.settings.focus, { speak: 3, vocab: 2, grammar: 2 }); assert.deepEqual(st.cards, {});
});
test("speichern und laden", () => { const s = createFakeStorage(); const st = defaultState(); st.cards.x = { box: 2, due: "2026-12-22", streak: 1, seen: 2 }; saveState(st, s); assert.deepEqual(loadState(s), st); });
test("speichern wirft nie", () => assert.doesNotThrow(() => saveState(defaultState(), { setItem() { throw new Error("full"); } })));
test("laden ohne Speicher wirft nie", () => assert.deepEqual(loadState({ getItem() { throw new Error("blocked"); } }), defaultState()));
test("Sicherung ohne Schlüssel", () => { const st = defaultState(); st.settings.apiKey = "sk-ant-secret"; const t = exportBackup(st); assert.ok(t.startsWith("EA1:")); assert.ok(!t.includes("sk-ant-secret")); assert.equal(st.settings.apiKey, "sk-ant-secret"); });
test("Import behält eigenen Schlüssel", () => {
  const st = defaultState(); st.cards.p1 = { box: 3, due: "2026-12-25", streak: 3, seen: 3 };
  const cur = defaultState(); cur.settings.apiKey = "k2";
  const r = importBackup(exportBackup(st), cur);
  assert.deepEqual(r.cards, st.cards); assert.equal(r.settings.apiKey, "k2");
});
test("ungültige Sicherung", () => {
  assert.throws(() => importBackup("garbage", defaultState()), /invalid_backup/);
  assert.throws(() => importBackup("EA1:{kaputt", defaultState()), /invalid_backup/);
  assert.throws(() => importBackup("EA1:[1,2]", defaultState()), /invalid_backup/);
});
test("unsinnige Werte werden aussortiert", () => {
  const bad = { version: 1, settings: { focus: { speak: 7, vocab: -1, grammar: "x" }, weeklyGoal: 99, voiceRate: "turbo", model: "gpt" }, custom: [null, 5, { id: "c-1", en: "Hi", de: "Hallo" }, { id: "c-2" }], customWords: "x", practiceDays: [3, "2026-12-21", null, "gestern"], cards: { a: null, b: { box: 2, due: "2026-12-22" }, c: { box: "x", due: 5 } }, extraExercises: { g01: "x", g02: [null] } };
  const st = importBackup("EA1:" + JSON.stringify(bad), defaultState());
  assert.deepEqual(st.settings.focus, { speak: 3, vocab: 0, grammar: 2 }); assert.equal(st.settings.weeklyGoal, 7);
  assert.equal(st.settings.voiceRate, "slow"); assert.equal(st.settings.model, "claude-haiku-5-5");
  assert.deepEqual(st.custom.map((c) => c.id), ["c-1"]); assert.deepEqual(st.customWords, []); assert.deepEqual(st.practiceDays, ["2026-12-21"]);
  assert.deepEqual(Object.keys(st.cards), ["b"]); assert.deepEqual(st.extraExercises, { g02: [] });
});
test("alle Bereiche aus → Standard-Schwerpunkte", () => {
  const st = defaultState(); st.settings.focus = { speak: 0, vocab: 0, grammar: 0 };
  assert.deepEqual(importBackup(exportBackup(st), defaultState()).settings.focus, { speak: 3, vocab: 2, grammar: 2 });
});
