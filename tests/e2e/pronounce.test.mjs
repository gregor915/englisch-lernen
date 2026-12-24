// Aussprache in den Übungen, mit dem echten Lautmodell: Statt des Mikrofons kommen Aufnahmen der App.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { clipUrl } from "../../js/clips.js";

const file = (path) => readFileSync(new URL(`../../${path}`, import.meta.url)).toString("base64");
const says = (text) => file(clipUrl(text));
async function open(hash, { mic = [], speech = [], state = onboarded({ sounds: true }), ready = true } = {}) {
  const app = await openApp({ state, hash, speech });
  await app.page.evaluate((mic) => {
    window.__mics = []; window.__clips = mic;
    navigator.mediaDevices.getUserMedia = async () => {
      const next = mic.shift(), a = new AudioContext(), out = a.createMediaStreamDestination();
      if (next) { const s = a.createBufferSource(); s.buffer = await a.decodeAudioData(Uint8Array.from(atob(next), (c) => c.charCodeAt(0)).buffer); s.connect(out); s.start(a.currentTime + 0.4); }
      window.__mics.push(out.stream.getTracks()[0]);
      return out.stream;
    };
  }, mic);
  await app.page.getByRole("button", { name: "Üben" }).click();
  if (ready) await app.page.evaluate(async () => (await import("./js/sounds/index.js")).prepare());
  return app;
}
const speakNow = (page) => page.getByRole("button", { name: "Sprechen" }).click();
const target = (page) => page.locator("[data-target-en]").getAttribute("data-target-en");

test("Nachsprechen: anderer Satz wird erkannt, der richtige löst die Aufgabe, der Ton geht aus", async () => {
  const { browser, page } = await open("#sprechen/geschichte/s01", { mic: [says("How are you?"), says("This is Muffin.")] });
  try {
    assert.equal(await target(page), "This is Muffin.");
    await speakNow(page); await page.getByText("Das habe ich nicht verstanden.").waitFor({ timeout: 15000 });
    await speakNow(page); await page.getByText("Klingt richtig.").waitFor({ timeout: 15000 });
    assert.equal(await page.locator(".feedback .say-ok").count(), 3);
    assert.ok(await page.getByRole("button", { name: "Weiter" }).isVisible());
    assert.deepEqual(await page.evaluate(() => window.__mics.map((t) => t.readyState)), ["ended", "ended"]);
  } finally { await browser.close(); }
});

test("„I sink“ in einem Satz: das Wort zählt als angekommen, das th ist markiert und wird gemerkt", async () => {
  const { browser, page } = await open("#sprechen/geschichte/s01", { mic: [file("tests/fixtures/i-sink.mp3")] });
  try {
    const got = await page.evaluate(async (b64) => {
      const a = new OfflineAudioContext(1, 16000 * 3, 16000), s = a.createBufferSource();
      s.buffer = await a.decodeAudioData(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer); s.connect(a.destination); s.start();
      const { assessText } = await import("./js/sounds/index.js");
      return assessText((await a.startRendering()).getChannelData(0).slice(), "I think");
    }, file("tests/fixtures/i-sink.mp3"));
    assert.deepEqual(got.words.map((w) => w.state), ["ok", "off"]); assert.deepEqual(got.words[1].off.map((o) => o.kind), ["th-s"]); assert.equal(got.understood, true);
  } finally { await browser.close(); }
});

test("Nach der Lösung: der Satz wird nachgesprochen und Laut für Laut geprüft", async () => {
  const { browser, page } = await open("#sprechen/thema/call", { ready: true });
  try {
    const en = await target(page);
    await page.evaluate(([en, b64]) => { window.__speechQueue.push([en]); window.__clips.push(b64); }, [en, says(en)]);
    await speakNow(page); await page.getByText("dann prüfe ich deine Aussprache").waitFor();
    await speakNow(page); await page.getByText("Klingt richtig.").waitFor({ timeout: 15000 });
    assert.equal((await page.locator(".feedback .words").textContent()).trim(), en);
    assert.ok(await page.getByRole("button", { name: "Weiter" }).isVisible());
  } finally { await browser.close(); }
});

test("Ausgeschaltet: Die Übung hört wie bisher über die Spracherkennung", async () => {
  const { browser, page } = await open("#sprechen/geschichte/s01", { state: onboarded(), speech: [["this is muffin"]], ready: false });
  try {
    await speakNow(page); await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor();
    assert.equal(await page.evaluate(() => window.__mics.length), 0);
    await page.evaluate(() => { location.hash = "#einstellungen"; });
    await page.getByRole("switch", { name: "Aussprache in den Übungen mitprüfen" }).click();
    assert.equal((await readState(page)).settings.sounds, true);
  } finally { await browser.close(); }
});

test("Verlassen mitten in der Aufnahme schaltet das Mikrofon aus", async () => {
  const { browser, page } = await open("#sprechen/geschichte/s01", { mic: [null] });
  try {
    await speakNow(page); await page.getByText("Ich höre zu …").waitFor();
    await page.evaluate(() => { location.hash = "#heute"; });
    await page.waitForFunction(() => window.__mics[0].readyState === "ended");
  } finally { await browser.close(); }
});
