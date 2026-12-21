import { test } from "node:test";
import assert from "node:assert/strict";
import { TOPICS } from "../../data/topics.js";
import { PHRASES } from "../../data/phrases.js";
import { ROLEPLAYS } from "../../data/roleplays.js";
import { MISSIONS } from "../../data/missions.js";
import { PERSONAS } from "../../data/personas.js";
import { normalize } from "../../js/match.js";
import { BRITISH } from "../helpers/british.mjs";

test("Themen", () => {
  assert.deepEqual(TOPICS.map((t) => t.id), ["call", "praise", "play", "food", "bedtime", "comfort", "day", "holidays",
    "smalltalk", "family", "home", "shopping", "restaurant", "directions", "travel", "doctor", "phone", "rescue"]);
  assert.equal(TOPICS[0].title, "Videoanruf"); assert.equal(TOPICS.at(-1).title, "Rettungssätze");
  for (const t of TOPICS) assert.ok(["enkel", "erwachsene", "alltag", "rettung"].includes(t.group), t.id);
});
test("Sätze", () => {
  assert.ok(PHRASES.length >= 380, "Anzahl " + PHRASES.length); assert.ok(PHRASES.filter((p) => p.level === 2).length >= 180);
  assert.ok(PHRASES.every((p) => p.level === 1 || p.level === 2));
  const ids = new Set(PHRASES.map((p) => p.id)); assert.equal(ids.size, PHRASES.length);
  const texts = new Set(PHRASES.map((p) => normalize(p.en).join(" "))); assert.equal(texts.size, PHRASES.length, "doppelte Sätze");
  for (const t of TOPICS) assert.ok(PHRASES.filter((p) => p.topic === t.id).length >= (t.id === "rescue" ? 12 : 20), t.id);
  for (const p of PHRASES) {
    assert.ok(p.id.startsWith(p.topic + "-"), p.id); assert.ok(p.en && p.de, p.id);
    assert.ok(!/[äöüß]/i.test(p.en), p.id); assert.ok(normalize(p.en).length >= 1, p.id);
    for (const w of normalize(p.en)) assert.ok(!BRITISH.includes(w), p.id + " " + w);
    if (p.alt) assert.ok(Array.isArray(p.alt) && p.alt.every((a) => typeof a === "string" && a), p.id);
  }
  assert.ok(PHRASES.filter((p) => p.callPrep).length >= 8);
});
test("Rollenspiele", () => {
  for (const t of TOPICS.filter((t) => t.id !== "rescue")) for (const lv of [1, 2]) assert.ok(ROLEPLAYS.some((r) => r.topic === t.id && r.level === lv), t.id + lv);
  assert.equal(new Set(ROLEPLAYS.map((r) => r.id)).size, ROLEPLAYS.length);
  for (const r of ROLEPLAYS) { assert.ok(PERSONAS[r.persona], r.id); assert.ok(r.titleDe && r.setupEn && r.goalDe && r.opening, r.id); assert.ok(!/[äöüß]/i.test(r.opening + r.setupEn), r.id); }
});
test("Missionen", () => { assert.ok(MISSIONS.length >= 26); for (const m of MISSIONS) assert.ok(m.en && m.de && m.tipDe); });
