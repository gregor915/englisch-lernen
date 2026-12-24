import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readLexicon, wordsOf } from "../../js/sounds/words.js";
import { judgeWords, slip } from "../../js/sounds/assess.js";
import { slipsFor } from "../../js/sounds/slips.js";
import { noteSlips, settleSlips, mixedSounds } from "../../js/sounds/pick.js";
import { SOUND_HELP } from "../../data/sound-help.js";
import { SIZES } from "../../js/sounds/sizes.js";
import { CONTENT } from "../../js/content.js";
import { spokenTexts } from "../../js/clips.js";

const file = (n) => readFileSync(new URL(`../../lautmodell/${n}`, import.meta.url));
const lex = readLexicon(gunzipSync(file("woerter.gz.bin")).toString());
const letters = (text) => wordsOf(lex, text).map((w) => w.phones.map((p, i) => (w.spell[i] ? w.text.slice(...w.spell[i]) : "-")).join("|"));

test("Zu jedem Laut die passenden Buchstaben", () => {
  assert.deepEqual(letters("I think Where's the birthday?"), ["I", "th|i|n|k", "Wh|e|re|s", "th|e", "b|ir|th|d|ay"]);
  assert.deepEqual(letters("weather daughter knife"), ["w|ea|th|er", "d|augh|t|er", "kn|i|fe"]);
});
test("Zahlen, Besitz und unbekannte Wörter", () => {
  assert.equal(wordsOf(lex, "I have 2 cats.").length, 4); assert.equal(wordsOf(lex, "Lily's mom")[0].phones.at(-1), "Z"); assert.equal(wordsOf(lex, "a Pfannenwender"), null); assert.equal(wordsOf(lex, "Yes – please!").length, 2);
});
test("Fast alle festen Texte der App lassen sich prüfen", () => {
  const texts = [...new Set(spokenTexts(CONTENT).map((x) => x.text))], without = texts.filter((t) => !wordsOf(lex, t));
  assert.ok(without.length <= 15, without.join(" / "));
});
test("Typische Fehler je Stelle", () => {
  assert.deepEqual(slipsFor(["TH", "IH1", "NG", "K"], 0, true, false), [["S"], ["T"]]); assert.deepEqual(slipsFor(["B", "EH1", "D"], 2, false, true), [["T"]]);
  assert.deepEqual(slipsFor(["K", "AA1", "R"], 2, false, true), [[], ["AH0"]]); assert.deepEqual(slipsFor(["R", "EH1", "D"], 0, true, false), []);
});
test("Jeder benannte Fehler hat einen Hilfetext", () => {
  const at = { first: false, last: false };
  const kinds = [slip("TH", ["S"], "", at), slip("TH", null, "F", at), slip("DH", ["D"], "", at), slip("W", ["V"], "", at), slip("V", ["F"], "", { last: true }), slip("ER0", ["AH0"], "", at), slip("R", [], "", at), slip("IH1", ["IY1"], "", at), slip("IY1", ["IH1"], "", at), slip("UH1", ["UW1"], "", at),
    slip("AE1", ["EH1"], "", at), slip("JH", ["CH"], "", at), slip("D", ["T"], "", { last: true }), slip("S", ["SH"], "", { first: true }), slip("S", ["Z"], "", { first: true }), slip("Z", ["T", "S"], "", { first: true }), slip("NG", ["NG", "K"], "", { last: true })];
  assert.deepEqual(kinds, ["th-s", "th-f", "th-d", "w-v", "ende-hart", "r-weg", "r-weg", "i-lang", "i-kurz", "u-lang", "a-e", "j-tsch", "ende-hart", "s-sch", "s-z", "z-ts", "ng-k"]);
  for (const k of kinds) assert.ok(SOUND_HELP[k], k); assert.equal(slip("K", null, "G", at), null);
});

const words = wordsOf(lex, "I think so");
const marks = (list) => list.map(([grade, slip = null, heard = "AA"]) => ({ grade, slip, heard, lead: slip ? -2 : 9 }));
const at = [5, 12, 15, 18, 20, 26, 30];
test("Satz: alles gut, ein Laut daneben, ein Wort fehlt, ganz etwas anderes, Pause", () => {
  const good = judgeWords(words, marks(Array(7).fill([1.9])), at); assert.ok(good.understood && good.words.every((w) => w.state === "ok") && !good.pauses.length);
  const sink = judgeWords(words, marks([[1.9], [0.2, ["S"]], [1.9], [1.9], [1.9], [1.9], [1.9]]), at);
  assert.equal(sink.understood, true); assert.equal(sink.words[1].state, "off"); assert.deepEqual(sink.words[1].off.map((o) => [o.kind, o.letters]), [["th-s", [0, 2]]]);
  const gone = judgeWords(words, marks([[1.9], [0.1], [0.1], [0.1], [0.1], [1.9], [1.9]]), at); assert.equal(gone.words[1].state, "miss"); assert.equal(gone.understood, false); assert.equal(gone.other, false);
  assert.equal(judgeWords(words, marks(Array(7).fill([0.1])), at).other, true);
  assert.deepEqual(judgeWords(words, marks(Array(7).fill([1.9])), [5, 12, 15, 18, 20, 60, 64]).pauses, ["so"]);
});
test("Fehler merken: danach kommt die passende Übung früher dran", () => {
  const state = {}, off = [{ off: [{ kind: "w-v" }, { kind: null }] }]; noteSlips(state, off); noteSlips(state, off); assert.deepEqual(state.slips, { "w-v": 2 });
  const s = (en, kind) => ({ en, unit: kind, checks: [{ alts: [{ kind }] }] }), content = { sounds: [s("a", "th-s"), s("b", "w-v")] };
  assert.equal(mixedSounds(content, {}, state.slips)[0].en, "b"); settleSlips(state, ["w-v"]); assert.equal(mixedSounds(content, {}, state.slips)[0].en, "a");
});
test("Größen der Modelldateien stimmen", () => { for (const [n, size] of Object.entries(SIZES)) assert.equal(file(n).length, size, n); });
