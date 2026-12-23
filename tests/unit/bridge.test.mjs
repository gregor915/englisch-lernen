import { test } from "node:test";
import assert from "node:assert/strict";
import { partnerHash, parsePartnerHash, claudeLink, encodeParcel, decodeParcel, parcelLink, applyParcel, emptyParcel, isEmptyParcel } from "../../js/bridge.js";
import { CONTENT } from "../../js/content.js";
import { defaultState } from "../../js/storage.js";

const T = "2026-12-21";

test("Adresse hin und zurück, für alle Inhalte", () => {
  const all = [
    ...CONTENT.roleplays.map((r) => ["rolle", r.id]), ...Object.keys(CONTENT.personas).filter((id) => !CONTENT.personas[id].sceneOnly).map((id) => ["plaudern", id]),
    ...CONTENT.topics.map((t) => ["saetze", t.id]), ...CONTENT.lessons.flatMap((l) => [["erklaeren", l.id], ["uebungen", l.id]]), ["sagen", ""],
  ];
  for (const [kind, id] of all) {
    const hash = partnerHash(kind, id, 2);
    assert.match(hash, /^#[A-Za-z0-9-]+$/); // claude.ai reicht nur einfache Namen weiter
    assert.deepEqual(parsePartnerHash(hash), { kind, id, level: 2 });
  }
});
test("unbekannte Adresse → Startseite", () => {
  for (const h of ["", "#", "#quatsch", "#rolle-gibtsnicht-l1", "#plaudern-lily"]) assert.equal(parsePartnerHash(h).kind, "start", h);
});
test("Link zur Claude-Seite", () => assert.match(claudeLink("plaudern", "lily", 1), /^https:\/\/claude\.ai\/.+#plaudern-lily-l1$/));

const parcel = () => ({ ...emptyParcel("abc"), phrases: [{ en: "I’m proud of you – really.", de: "Ich bin stolz auf dich, schön!" }], words: [{ en: "paw", de: "Pfote" }], mistakes: { g11: 2 }, spoken: 4 });
test("Päckchen hin und zurück, mit Umlauten", () => {
  const code = encodeParcel(parcel());
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeParcel(code), parcel());
  assert.ok(parcelLink(parcel()).endsWith(`#merken/${code}`));
});
test("kaputte oder fremde Päckchen", () => {
  assert.equal(decodeParcel("%%%"), null); assert.equal(decodeParcel(""), null);
  const evil = Buffer.from(JSON.stringify({ id: "x", phrases: [{ en: 5 }, { en: "ok", de: "gut" }, null, { en: "x".repeat(900), de: "y" }], words: "no", mistakes: { g01: "viele", quatsch: 3, g02: 1e9 }, spoken: 1e9, exercises: { g01: [{ type: "say" }], zz: [{ type: "say", de: "a", en: "b" }] } })).toString("base64url");
  const p = decodeParcel(evil);
  assert.deepEqual(p.phrases, [{ en: "ok", de: "gut" }]); assert.deepEqual(p.words, []);
  assert.deepEqual(Object.keys(p.mistakes), ["g02"]); assert.ok(p.mistakes.g02 <= 20); assert.ok(p.spoken <= 200); assert.deepEqual(p.exercises, {});
});
test("Päckchen übernehmen, aber nur einmal", () => {
  const s = defaultState();
  assert.equal(applyParcel(s, parcel(), CONTENT, T), true);
  assert.equal(s.custom[0].de, "Ich bin stolz auf dich, schön!"); assert.equal(s.customWords[0].en, "paw");
  assert.equal(s.mistakes.g11, 2); assert.equal(s.stats.spokenTotal, 4);
  assert.equal(applyParcel(s, parcel(), CONTENT, T), false);
  assert.equal(s.stats.spokenTotal, 4); assert.equal(s.custom.length, 1);
});
test("neue Sätze behalten ihr Thema, Übungen ihre Lektion", () => {
  const s = defaultState();
  const p = { ...emptyParcel("n"), phrases: [{ en: "Look at the camera!", de: "Schau in die Kamera!", topic: "call" }], exercises: { g01: [{ type: "say", de: "Ich bin müde.", en: "I'm tired." }] } };
  applyParcel(s, decodeParcel(encodeParcel(p)), CONTENT, T);
  assert.equal(s.custom[0].topic, "call"); assert.equal(s.extraExercises.g01.length, 1);
});
test("leeres Päckchen", () => { assert.ok(isEmptyParcel(emptyParcel())); assert.ok(!isEmptyParcel(parcel())); assert.notEqual(emptyParcel().id, emptyParcel().id); });
