// Ausspracheprüfung mit dem echten Lautmodell: Statt des Mikrofons kommt eine Aufnahme.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openApp, onboarded } from "./helpers.mjs";

const clip = (name) => readFileSync(new URL(`../fixtures/${name}.mp3`, import.meta.url)).toString("base64");
async function open(hash, clips, state = onboarded()) {
  const app = await openApp({ state, hash });
  await app.page.evaluate((clips) => {
    window.__mics = [];
    navigator.mediaDevices.getUserMedia = async (want) => {
      const next = clips.shift();
      if (next === "nein") throw new DOMException("", "NotAllowedError");
      const a = new AudioContext(), out = a.createMediaStreamDestination();
      if (next) { const s = a.createBufferSource(); s.buffer = await a.decodeAudioData(Uint8Array.from(atob(next), (c) => c.charCodeAt(0)).buffer); s.connect(out); s.start(a.currentTime + 0.4); }
      window.__mics.push({ want, track: out.stream.getTracks()[0] });
      return out.stream;
    };
  }, clips);
  return app;
}
const speakNow = (page) => page.getByRole("button", { name: "Sprechen" }).click();

test("„I sink“ zeigt den Fehler im th, „I think“ klingt richtig, das Mikrofon geht danach aus", async () => {
  const { browser, page } = await open("#sprechen/aussprache/u1", [clip("i-sink"), clip("i-think")]);
  try {
    await page.getByRole("link", { name: "Aussprache prüfen" }).click();
    await page.getByRole("button", { name: "Sprechen" }).waitFor({ timeout: 20000 });
    assert.equal(await page.locator(".tabbar").isVisible(), false);
    await speakNow(page);
    await page.getByText("Das th klang eher wie ein s.").waitFor({ timeout: 15000 });
    assert.equal(await page.locator(".snd.off").textContent(), "th");
    await speakNow(page);
    await page.getByText("Klingt richtig.").waitFor({ timeout: 15000 });
    assert.equal(await page.locator(".snd.good").textContent(), "th");
    const mics = await page.evaluate(() => window.__mics.map((m) => [m.want.audio.noiseSuppression, m.track.readyState]));
    assert.deepEqual(mics, [[false, "ended"], [false, "ended"]]);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("englisch-app.v1")).sounds); assert.deepEqual(saved, { "I think": true });
    await page.getByRole("button", { name: "Weiter" }).click();
    await page.getByText("oh ").first().waitFor();
  } finally { await browser.close(); }
});

test("Ein anderer Satz wird nicht bewertet; Mikrofon verboten → Hinweis und Weiter", async () => {
  const state = onboarded(); state.sounds = { "my car": false };
  const { browser, page } = await open("#sprechen/aussprache", [clip("i-think"), "nein"], state);
  try {
    await page.getByRole("link", { name: "Aussprache prüfen" }).click();
    await page.getByRole("button", { name: "Sprechen" }).waitFor({ timeout: 20000 });
    assert.equal(await page.locator(".snd-line").textContent(), "my car"); // was nicht geklappt hat, kommt zuerst
    await speakNow(page);
    await page.getByText("Das konnte ich nicht zuordnen").waitFor({ timeout: 15000 });
    assert.equal(await page.locator(".snd.off, .snd.good").count(), 0);
    await speakNow(page);
    await page.getByText("Das Mikrofon ist noch gesperrt").waitFor();
    assert.equal(await page.getByRole("button", { name: "Weiter" }).isVisible(), true);
  } finally { await browser.close(); }
});

test("Durch bis zum Ende; Verlassen mitten in der Aufnahme schaltet das Mikrofon aus", async () => {
  const { browser, page } = await open("#sprechen/laute/u7", [null, "nein", "nein", "nein", "nein", "nein"]);
  try {
    await page.getByRole("button", { name: "Sprechen" }).waitFor({ timeout: 20000 });
    await speakNow(page); await page.waitForFunction(() => window.__mics.length === 1);
    await page.evaluate(() => { location.hash = "#sprechen/aussprache/u7"; });
    await page.waitForFunction(() => window.__mics[0].track.readyState === "ended");
    await page.evaluate(() => { location.hash = "#sprechen/laute/u7"; });
    for (let i = 0; i < 4; i++) { await speakNow(page); await page.getByRole("button", { name: "Weiter" }).click(); }
    await page.getByText("Fertig für jetzt").waitFor();
    await page.getByRole("link", { name: "Fertig" }).click();
    await page.getByRole("link", { name: "Aussprache prüfen" }).waitFor();
  } finally { await browser.close(); }
});

test("Ohne Tonzugriff keine Prüfung, nur Nachsprechen", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#heute" });
  try {
    await page.evaluate(() => { delete window.AudioWorkletNode; location.hash = "#sprechen/aussprache/u1"; });
    await page.getByRole("button", { name: "Üben" }).waitFor().catch(() => {});
    assert.equal(await page.getByRole("link", { name: "Aussprache prüfen" }).count(), 0);
  } finally { await browser.close(); }
});
test("Einmal geladen, läuft die Prüfung auch ohne Netz", async () => {
  const { browser, page, url } = await openApp({ state: onboarded(), hash: "?sw" });
  try {
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.goto(`${url}?sw#sprechen/laute/u7`); await page.getByRole("button", { name: "Sprechen" }).waitFor({ timeout: 20000 });
    await page.context().setOffline(true); await page.reload();
    await page.getByRole("button", { name: "Sprechen" }).waitFor({ timeout: 20000 });
  } finally { await browser.close(); }
});
