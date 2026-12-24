import { test } from "node:test";
import assert from "node:assert/strict";
import { endpointer } from "../../js/sounds/endpoint.js";
import { verdict, wrongPhones, measure } from "../../js/sounds/judge.js";
import { mixedSounds } from "../../js/sounds/pick.js";
import { SOUNDS } from "../../data/sounds.js";
import { SOUND_HELP } from "../../data/sound-help.js";
import { PRON_UNITS } from "../../data/pronunciation.js";
import { clipUrl } from "../../js/clips.js";

const tone = (level) => Float32Array.from({ length: 1280 }, (_, i) => level * Math.sin(i / 3));
const run = (ear, ...parts) => { let out; for (const [n, level] of parts) for (let i = 0; i < n; i++) { out = ear.push(tone(level)); if (out === "end" || out === "silence") return out; } return out; };

test("Die Aufnahme endet nach dem Satz, nicht in einer kurzen Pause", () => {
  assert.equal(run(endpointer(), [10, 0.002], [8, 0.2], [5, 0.002]), "speech");
  assert.equal(run(endpointer(), [10, 0.002], [8, 0.2], [5, 0.002], [6, 0.2], [12, 0.002]), "end");
});
test("Sofort losgesprochen, leise gesprochen, lautes Zimmer", () => {
  assert.equal(run(endpointer(), [8, 0.2], [12, 0.002]), "end");
  assert.equal(run(endpointer(), [10, 0.0005], [8, 0.02], [12, 0.0005]), "end");
  assert.equal(run(endpointer(), [10, 0.02], [8, 0.3], [12, 0.02]), "end");
});
test("Ein Klick zählt nicht, Stille wird gemeldet, Dauerlärm hört auf", () => {
  const ear = endpointer();
  assert.equal(run(ear, [10, 0.002], [1, 0.3], [12, 0.002]), "wait");
  assert.equal(run(endpointer(), [100, 0.002]), "silence");
  assert.equal(run(endpointer(), [10, 0.002], [80, 0.2]), "end");
});
test("Das Ergebnis enthält nur das Gesagte, auf gleiche Lautstärke gebracht", () => {
  const ear = endpointer(); run(ear, [20, 0.002], [8, 0.05], [12, 0.002]); const out = ear.result();
  assert.ok(out.length >= 8 * 1280 && out.length <= 14 * 1280, out.length); assert.ok(Math.abs(Math.max(...out) - 0.5) < 0.01);
  assert.equal(endpointer().result(), null);
});

const item = { stray: 1, phones: ["AY1", "TH", "IH1"], checks: [{ phone: 1, alts: [{ kind: "th-s", say: ["S"], min: 2 }, { kind: "th-t", say: ["T"], min: 3 }] }] };
test("Urteil: richtig, der deutlichere Fehler, etwas ganz anderes", () => {
  assert.deepEqual(verdict({ stray: 0, margins: [[5, 5]] }, item), { other: false, found: [null] });
  assert.deepEqual(verdict({ stray: 0, margins: [[1, -4]] }, item), { other: false, found: ["th-t"] });
  assert.equal(verdict({ stray: 3, margins: [[5, 5]] }, item).other, true);
});
test("Falsche Lautfolgen: ersetzt, verlängert, weggelassen", () => {
  assert.deepEqual(wrongPhones(["A", "B", "C"], 1, ["X"]), ["A", "X", "C"]); assert.deepEqual(wrongPhones(["A", "B"], 1, ["B", "G"]), ["A", "B", "G"]); assert.deepEqual(wrongPhones(["A", "R"], 1, []), ["A"]);
});
test("Gemessen wird bei zwei Tempi, gemittelt", async () => {
  const seen = [], model = { listen: async (x) => { seen.push(x.length); return x.length; }, compare: async (enc) => ({ score: -3, margins: enc === 1000 ? [2, 8] : [4, 10] }), hear: async () => ({ score: 0 }) };
  assert.deepEqual(await measure(model, new Float32Array(1000), item), { stray: 1, margins: [[3, 9]] }); assert.ok(seen[1] > 1100 && seen[1] < 1140);
});

test("Alle Wortgruppen: Buchstaben, Laute, Hilfetexte und Aufnahme passen", () => {
  assert.ok(SOUNDS.length >= 45, SOUNDS.length);
  const units = new Set(PRON_UNITS.map((u) => u.id));
  for (const s of SOUNDS) {
    assert.ok(units.has(s.unit) && s.de && s.checks.length, s.en); assert.ok(clipUrl(s.en), `Aufnahme fehlt: ${s.en}`);
    let end = 0;
    for (const c of s.checks) { assert.ok(c.at >= end && c.at + c.len <= s.en.length, s.en); end = c.at + c.len; assert.ok(c.phone < s.phones.length); for (const a of c.alts) assert.ok(SOUND_HELP[a.kind] && Number.isFinite(a.min), a.kind); }
  }
  assert.equal(new Set(SOUNDS.map((s) => s.en)).size, SOUNDS.length);
});
test("Gemischte Runde: erst was nicht geklappt hat, dann Neues aus verschiedenen Einheiten", () => {
  const content = { sounds: ["a", "a", "a", "b", "b", "c"].map((unit, i) => ({ unit, en: `${unit}${i}` })) };
  assert.deepEqual(mixedSounds(content, {}, {}, 4).map((s) => s.unit), ["a", "b", "c", "a"]);
  assert.equal(mixedSounds(content, { a0: true, b4: false }, {}, 6)[0].en, "b4"); assert.equal(mixedSounds(content, { a0: true, b4: false }, {}, 6).at(-1).en, "a0");
});
// Ein Mikrofon, das leise anläuft, und ein Zimmer, das rauscht
const room = (level, seed = 1) => { let s = seed; return () => Float32Array.from({ length: 1280 }, () => { s = (s * 16807) % 2147483647; return level * (s / 1073741823 - 1) * 1.7; }); };
test("Leiser Anlauf und Rauschen: Das Ende wird trotzdem bald erkannt", () => {
  const ear = endpointer({ quiet: 1.2, max: 12 }), noise = room(0.02); let out, n = 0;
  for (const k of [0.002, 0.01, 0.1]) ear.push(noise().map((v) => v * k));
  for (let i = 0; i < 8; i++) ear.push(noise());
  for (let i = 0; i < 20; i++) ear.push(tone(i % 6 === 5 ? 0.03 : 0.2));
  while (n++ < 60 && (out = ear.push(noise())) !== "end"); assert.equal(out, "end"); assert.ok(n * 0.08 < 1.8, `${n * 0.08} s`); assert.ok(ear.result().length > 20 * 1280);
});
test("Kurzes Wort ist kein Klicken; nach einem Klicken bleibt volle Geduld", () => {
  assert.equal(run(endpointer(), [10, 0.002], [2, 0.2], [12, 0.002]), "end");
  const ear = endpointer(); run(ear, [60, 0.002], [1, 0.3], [12, 0.002]); assert.equal(run(ear, [20, 0.002]), "wait"); assert.equal(run(ear, [6, 0.2], [12, 0.002]), "end");
});
test("Undeutlicher Anfang: Ton geht trotzdem zur Auswertung; toter Eingang wird erkannt", () => {
  const ear = endpointer(); assert.equal(run(ear, [30, 0.0008], [10, 0.0035], [80, 0.0008]), "silence"); assert.ok(ear.result().length > 1280);
  const dead = endpointer(); run(dead, [90, 0]); assert.equal(dead.result(), null); assert.equal(dead.dead(), true);
});
