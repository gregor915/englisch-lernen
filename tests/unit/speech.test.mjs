import { test } from "node:test";
import assert from "node:assert/strict";
import { listen, speak, stopListening } from "../../js/speech.js";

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
