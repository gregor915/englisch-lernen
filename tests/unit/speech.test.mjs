import { test } from "node:test";
import assert from "node:assert/strict";
import { abortListening, bestVoice, listen, speak, stopListening, useVoiceEngine, voice } from "../../js/speech.js";

const res = (text, isFinal = true) => { const r = text === null ? [{ transcript: "" }] : [{ transcript: text }]; r.isFinal = isFinal; return r; };
function fake(script) {
  const log = [];
  globalThis.SpeechRecognition = class { start() { log.push("start"); script(this, log); } stop() { log.push("stop"); this.onStop?.(); } abort() { log.push("abort"); } };
  return log;
}
test("leeres Endergebnis löscht kein gutes", async () => {
  fake((r) => setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("hi sweetie")] }); r.onresult({ resultIndex: 1, results: [res("hi sweetie"), res(null)] }); r.onend(); }));
  assert.deepEqual(await listen(), ["hi sweetie"]);
});
test("mehrere Endergebnisse werden zusammengesetzt, Wiederholungen nicht", async () => {
  fake((r) => setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("how are you")] }); r.onresult({ resultIndex: 1, results: [res("how are you"), res("today")] }); r.onend(); }));
  assert.equal((await listen())[0], "how are you today");
  fake((r) => setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("how are"), res("how are you")] }); r.onend(); }));
  assert.equal((await listen())[0], "how are you");
});
test("Erkennung, die nie endet, hängt nicht", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const log = fake(() => {}); const p = listen(); p.catch(() => {});
  t.mock.timers.tick(15000); t.mock.timers.tick(2500);
  await assert.rejects(p, (e) => e.code === "no-speech"); assert.deepEqual(log, ["start", "stop", "abort"]);
});
test("selbst beenden liefert, was gehört wurde", async () => {
  fake((r) => { r.onStop = () => r.onend(); r.onresult({ resultIndex: 0, results: [res("good job", false)] }); });
  const p = listen(); stopListening(); assert.deepEqual(await p, ["good job"]);
});
test("Vorlesen beendet das Zuhören", async () => {
  const log = fake(() => {}); globalThis.speechSynthesis = { cancel() {}, getVoices: () => [], speak: (u) => u.onend() }; globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const p = listen(); await speak("Hello"); await assert.rejects(p, (e) => e.code === "aborted"); assert.ok(log.includes("abort"));
});
test("Handystimme: nie Deutsch für Englisch, amerikanisch vor britisch, gute Stimmen vor blechernen", () => {
  const v = (name, lang) => ({ name, lang });
  const all = [v("Google Deutsch", "de-DE"), v("Microsoft David", "en-US"), v("Google UK English Female", "en-GB"), v("Google US English", "en-US"), v("Microsoft Aria Online (Natural)", "en-US")];
  assert.equal(bestVoice(all, "en-US").name, "Microsoft Aria Online (Natural)");
  assert.equal(bestVoice(all.slice(0, 4), "en-US").name, "Google US English");
  assert.equal(bestVoice(all.slice(0, 3), "en-US").name, "Microsoft David");
  assert.equal(bestVoice([v("x", "de_DE"), v("y", "en_US")], "en-US").name, "y");
  assert.equal(bestVoice(all.slice(0, 1), "en-US"), undefined);
  assert.equal(bestVoice([v("Albert", "en-US"), v("Eddy (Englisch (USA))", "en-US"), v("Anna", "de-DE"), v("Samantha", "en-US")], "en-US").name, "Samantha");
});
test("Mann, Frau und Kind bekommen passende Stimmen, wo es sie gibt", () => {
  const v = (name) => ({ name, lang: "en-US" }), all = ["Microsoft David", "Google US English", "Microsoft Ana Online (Natural)", "Microsoft Guy Online (Natural)", "Microsoft Aria Online (Natural)"].map(v);
  const pick = (like, list = all) => bestVoice(list, "en-US", like).name;
  assert.match(pick("child"), /Ana/); assert.match(pick("male"), /Guy/); assert.match(pick("female"), /Aria/); assert.doesNotMatch(pick(undefined), /Ana/);
  assert.equal(pick("male", all.slice(0, 2)), "Google US English", "lieber eine gute Stimme als eine blecherne passende");
});
test("Die Stimmen laden erst nach: der erste Satz wartet darauf", async () => {
  const said = []; let voices = []; const bus = new EventTarget();
  globalThis.speechSynthesis = { cancel() {}, getVoices: () => voices, speak: (u) => { said.push(u.voice?.name); u.onend(); }, addEventListener: (...a) => bus.addEventListener(...a) };
  setTimeout(() => { voices = [{ name: "Google US English", lang: "en-US" }]; bus.dispatchEvent(new Event("voiceschanged")); }, 20);
  await speak("Hello"); assert.deepEqual(said, ["Google US English"]);
});
test("Ohne englische Stimme liest keine deutsche den englischen Satz, es gibt einen Hinweis", async () => {
  const said = []; let missing = 0; voice.addEventListener("missing", () => missing++);
  globalThis.speechSynthesis = { cancel() {}, getVoices: () => [{ name: "Google Deutsch", lang: "de-DE" }], speak: (u) => { said.push(u.text); u.onend(); } };
  await speak("Hello"); assert.deepEqual([said, missing], [[], 1]);
});
test("Eine bessere Stimme geht vor, das Handy springt nur ein, wenn sie nicht kann", async () => {
  const said = []; globalThis.speechSynthesis = { cancel() {}, getVoices: () => [], speak: (u) => { said.push(u.text); u.onend(); } };
  let ok = true; const asked = []; useVoiceEngine({ say: async (text, { who }) => { asked.push([text, who]); return ok; }, stop() {} });
  await speak("I made this up.", { who: "lily" }); assert.deepEqual([asked, said], [[["I made this up.", "lily"]], []]);
  ok = false; await speak("Still here.", { who: "lily" }); assert.deepEqual(said, ["Still here."]);
  globalThis.speechSynthesis.getVoices = () => [{ name: "Microsoft Ana Online (Natural)", lang: "en-US" }, { name: "Microsoft Aria Online (Natural)", lang: "en-US" }];
  ok = true; asked.length = said.length = 0; await speak("Kid.", { who: "ben" }); await speak("Mom.", { who: "emily" });
  assert.deepEqual([said, asked], [["Kid."], [["Mom.", "emily"]]], "eine echte Kinderstimme geht vor");
  useVoiceEngine(null);
});
test("Denkpause: Bei halbem Satz hört die App weiter zu und setzt die Teile zusammen", async () => {
  const parts = ["I would like", "a cup of coffee"], partials = [];
  const log = fake((r) => setTimeout(() => { r.onresult({ resultIndex: 0, results: [res(parts.shift())] }); r.onend(); }));
  assert.deepEqual(await listen({ more: (t) => t.endsWith("like"), onPartial: (t) => partials.push(t) }), ["I would like a cup of coffee"]); assert.equal(log.filter((x) => x === "start").length, 2); assert.equal(partials[0], "I would like");
});
test("Denkpause: Kommt nichts mehr, zählt der erste Teil; ein Tipp beendet sofort; Abbrechen verwirft", async () => {
  let n = 0;
  fake((r) => setTimeout(() => { if (n++) { r.onerror({ error: "no-speech" }); r.onend(); } else { r.onresult({ resultIndex: 0, results: [res("I would like")] }); r.onend(); } }));
  assert.deepEqual(await listen({ more: () => true }), ["I would like"]);
  n = 0; fake((r) => { r.onStop = () => r.onend(); if (!n++) setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("I would like")] }); r.onend(); }); });
  const p = listen({ more: () => true }); setTimeout(stopListening, 30); assert.deepEqual(await p, ["I would like"]); assert.equal(n, 2);
  n = 0; fake((r) => { if (!n++) setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("I would like")] }); r.onend(); }); });
  const q = listen({ more: () => true }); setTimeout(abortListening, 30); await assert.rejects(q, (e) => e.code === "aborted");
});

test("Bricht der Browser in der Denkpause ab, bleibt das schon Gesagte erhalten", async () => {
  let n = 0;
  fake((r) => setTimeout(() => { if (n++) { r.onerror({ error: "aborted" }); r.onend(); return; } r.onresult({ resultIndex: 0, results: [res("I would like to")] }); r.onend(); }));
  assert.deepEqual(await listen({ more: () => true }), ["I would like to"]);
});
test("Bricht der Browser sofort ab, hört die App noch einmal hin und meldet es sonst", async () => {
  let n = 0;
  fake((r) => setTimeout(() => { if (n++) { r.onresult({ resultIndex: 0, results: [res("hello")] }); r.onend(); return; } r.onerror({ error: "aborted" }); r.onend(); }));
  assert.deepEqual(await listen(), ["hello"]); assert.equal(n, 2);
  const log = fake((r) => setTimeout(() => { r.onerror({ error: "aborted" }); r.onend(); }));
  await assert.rejects(listen(), (e) => e.code === "interrupted"); assert.equal(log.filter((x) => x === "start").length, 2);
});
test("Abbrechen in der kurzen Pause vor dem zweiten Versuch gilt", async () => {
  const log = fake((r) => setTimeout(() => { r.onerror({ error: "aborted" }); r.onend(); }));
  const p = listen(); setTimeout(abortListening, 60); await assert.rejects(p, (e) => e.code === "aborted"); assert.equal(log.filter((x) => x === "start").length, 1);
});
test("Stimme gehört, aber keine Wörter: eigene Meldung; Fehler nach Gesagtem verwirft nichts", async () => {
  fake((r) => setTimeout(() => { r.onspeechstart(); r.onend(); }));
  await assert.rejects(listen(), (e) => e.code === "unclear");
  fake((r) => setTimeout(() => { r.onresult({ resultIndex: 0, results: [res("good morning", false)] }); r.onerror({ error: "network" }); r.onend(); }));
  assert.deepEqual(await listen(), ["good morning"]);
});
