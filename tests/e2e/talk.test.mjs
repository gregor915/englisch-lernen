import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { CONTENT, SCENES } from "../../js/content.js";
import { FORMS } from "../../data/forms.js";
import { talkOf } from "../../js/scenes.js";

const button = (page, name) => page.getByRole("button", { name, exact: true });
// Die Antworten für ein ganzes Gespräch, in der Reihenfolge des Drehbuchs.
const script = (scene, stage) => { const out = []; for (const n of talkOf(scene, stage).values()) if (!n.end) out.push([n.help[0].en]); return out; };

test("Ganzes Gespräch: Das Mikrofon geht von selbst auf, am Ende steht das Ergebnis", async () => {
  const scene = SCENES[0];
  const { browser, page } = await openApp({ state: onboarded(), speech: script(scene, 1), hash: `#gespraeche/${scene.id}` });
  try {
    await page.route("**/audio/*", (r) => r.abort());
    await button(page, "Gespräch beginnen").click();
    await page.getByRole("heading", { name: "Ziel erreicht" }).waitFor({ timeout: 20000 });
    const n = script(scene, 1).length;
    await page.getByText(`${n} von ${n}`).waitFor(); await page.getByText("Ab morgen wartet hier Stufe 2.").waitFor();
    const s = await readState(page);
    assert.equal(s.scenes[scene.id].passed, 1); assert.equal(s.stats.spokenTotal, n); assert.deepEqual(s.repair, []);
    await button(page, "Weiter").click(); await button(page, "Noch einmal").waitFor();
    assert.equal(await page.getByRole("link", { name: "Frei mit Claude darüber reden" }).getAttribute("href"), `#frei/${scene.id}`);
  } finally { await browser.close(); }
});

test("Nicht verstanden: erst fragt die Figur nach, dann gibt es Vorschläge, danach wird die Stelle geübt", async () => {
  const scene = SCENES[0], lines = script(scene, 1), first = [...talkOf(scene, 1).values()][0];
  const { browser, page } = await openApp({ state: onboarded(), speech: [["purple elephant"], ["purple elephant"], ...lines], hash: `#gespraeche/${scene.id}` });
  try {
    await page.route("**/audio/*", (r) => r.abort());
    await button(page, "Gespräch beginnen").click();
    await page.getByText("Du könntest sagen:").waitFor();
    assert.ok((await page.evaluate(() => window.__spoken)).includes(first.again.en));
    await button(page, "Sprechen").click();
    await button(page, "Eine Stelle noch einmal").waitFor({ timeout: 20000 });
    assert.equal((await readState(page)).repair[0].en, first.help[0].en);
    await button(page, "Eine Stelle noch einmal").click();
    await page.getByText("Mike sagt:").waitFor();
    await page.evaluate((t) => window.__speechQueue.push([t]), first.help[1].en);
    await button(page, "Sprechen").click(); await page.getByText("Verstanden.").waitFor();
  } finally { await browser.close(); }
});

test("Tippen statt sprechen, Hilfe und Weiter ohne Antwort", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#gespraeche/hotel" });
  const nodes = [...talkOf(SCENES.find((s) => s.id === "hotel"), 1).values()];
  try {
    await page.route("**/audio/*", (r) => r.abort());
    await button(page, "Gespräch beginnen").click();
    await page.getByText("Lass dir Zeit.").waitFor(); // nichts gesagt: kein Fehler
    await button(page, "Hilfe").click(); await page.getByText(nodes[0].help[0].en).waitFor();
    await button(page, "Weiter ohne Antwort").click(); await page.getByText(nodes[1].task).waitFor();
    await button(page, "Lieber tippen").click(); await page.getByLabel("Deine Antwort:").fill(nodes[1].help[0].en); await button(page, "Sagen").click();
    await page.getByText(nodes[2].task).waitFor();
    await button(page, "Gespräch abbrechen").click(); await button(page, "Abbrechen").click();
    await button(page, "Gespräch beginnen").waitFor();
    assert.deepEqual((await readState(page)).scenes, {});
  } finally { await browser.close(); }
});

test("Ab „Sicher“ steht der Text nur auf Wunsch da", async () => {
  const s = onboarded(); Object.assign(s.level, { listen: 4, speak: 4 });
  const { browser, page } = await openApp({ state: s, hash: "#gespraeche/border" });
  try {
    await button(page, "Gespräch beginnen").click();
    await button(page, "Text zeigen").waitFor(); assert.equal(await page.locator(".caption .en").count(), 0);
    await button(page, "Text zeigen").click(); assert.equal(await page.locator(".caption .en").count(), 1);
  } finally { await browser.close(); }
});

test("Streit der Kinder: Beide Figuren kommen zu Wort", async () => {
  const scene = SCENES.find((s) => s.id === "quarrel");
  const { browser, page } = await openApp({ state: onboarded(), speech: script(scene, 1), hash: "#gespraeche/quarrel" });
  try {
    await page.route("**/audio/*", (r) => r.abort()); await page.evaluate(() => { window.__speakMs = 700; });
    await button(page, "Gespräch beginnen").click();
    await page.locator(".stage-status", { hasText: "Lily spricht" }).waitFor(); await page.locator(".stage-status", { hasText: "Ben spricht" }).waitFor();
  } finally { await browser.close(); }
});

test("Prüfgespräch: gespeichert wird nur das Ergebnis, danach vier Wochen Pause", async () => {
  const s = onboarded(); s.practiceDays = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05", "2026-01-06"];
  s.checks = [{ id: "check-phone", day: "2026-01-06", reached: true, helped: 3, turns: 5, wait: 6 }];
  const { browser, page } = await openApp({ state: s, speech: script(CONTENT.checks[1]), hash: "#heute" });
  try {
    await page.route("**/audio/*", (r) => r.abort());
    await page.getByRole("link", { name: /Prüfgespräch/ }).click();
    await button(page, "Gespräch beginnen").click();
    await page.getByText("Am 6. Januar: 2 von 5 ohne Hilfe").waitFor({ timeout: 20000 });
    const last = (await readState(page)).checks.at(-1);
    assert.deepEqual(Object.keys(last).sort(), ["day", "helped", "id", "reached", "turns", "wait"]); assert.equal(last.helped, 0);
    await button(page, "Weiter").click(); await page.getByRole("heading", { name: "Prüfgespräche" }).waitFor(); assert.equal(await page.locator(".checks tbody tr").count(), 2);
    await page.evaluate(() => { location.hash = "#pruefung"; }); await page.getByText("Noch nicht dran").waitFor();
  } finally { await browser.close(); }
});

// Jede freie Form einmal in einer echten Runde.
for (const form of ["describe", "retell", "tell", "ask"]) test(`Übungsform „${form}“ in der Runde`, async () => {
  const s = onboarded(); Object.assign(s.level, { speak: 4, listen: 3 }); s.settings.focus = { speak: 1, vocab: 0, grammar: 0 };
  s.forms.used = Object.fromEntries(["build", "react", "ask", "retell", "describe", "tell"].filter((f) => f !== form).map((f, i) => [f, i + 1])); s.forms.last = "build";
  const { browser, page } = await openApp({ state: s, hash: "#runde" });
  try {
    await page.route("**/audio/*", (r) => r.abort());
    for (let i = 0; i < 30 && !(await page.getByText("Schritt 2 von 2").count()); i++) {
      if (await button(page, "Weiter").isVisible()) await button(page, "Weiter").click(); else await button(page, "Kenne ich nicht").or(button(page, "Weiß ich nicht")).click();
    }
    await button(page, "Weiter").click();
    await page.locator(`.kind-${form}`).waitFor();
    const en = await page.locator("[data-target-en]").getAttribute("data-target-en");
    const item = FORMS.find((x) => x.form === form && x.en === en);
    if (form === "describe") { await page.evaluate((t) => window.__speechQueue.push([t]), item.target); await button(page, "Sprechen").click(); await page.getByText("Das ist schon das Wort selbst.").waitFor(); }
    if (form === "retell") { await page.evaluate(() => window.__speechQueue.push(["I don't know"])); await button(page, "Sprechen").click(); await page.getByText("Da fehlt noch etwas.").waitFor(); }
    await page.evaluate((t) => window.__speechQueue.push([t]), form === "tell" ? Array(50).fill("word").join(" ") : en); await button(page, "Sprechen").click();
    await page.getByText(form === "tell" ? "Das reicht für heute." : form === "retell" ? "Das Wichtigste ist dabei." : "Verstanden.").waitFor();
    assert.ok(await button(page, "Weiter").isVisible());
  } finally { await browser.close(); }
});

test("Nochmal oder Hilfe, während die Figur spricht: Das Mikrofon geht nicht dazwischen auf", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#gespraeche/flight" });
  try {
    await page.route("**/audio/*", (r) => r.abort()); await page.evaluate(() => { window.__speakMs = 1200; });
    await button(page, "Gespräch beginnen").click(); await page.waitForTimeout(500);
    await button(page, "Nochmal").click();
    await page.waitForTimeout(900); // das erste Vorlesen wäre jetzt zu Ende, das zweite läuft noch
    assert.equal(await page.locator(".talk-task").innerText() !== "", true); assert.equal(await page.getByText("Lass dir Zeit.").count(), 0);
    await button(page, "Hilfe").click(); await page.waitForTimeout(1500);
    assert.equal(await page.getByText("Lass dir Zeit.").count(), 0, "wer die Vorschläge liest, startet das Mikrofon selbst");
  } finally { await browser.close(); }
});

test("Am letzten Satz führt jeder Tipp zur Auswertung, nie in eine Sackgasse", async () => {
  const scene = SCENES[0];
  const { browser, page } = await openApp({ state: onboarded(), speech: script(scene, 1), hash: `#gespraeche/${scene.id}` });
  try {
    await page.route("**/audio/*", (r) => r.abort()); await page.evaluate(() => { window.__speakMs = 250; });
    await button(page, "Gespräch beginnen").click();
    await page.locator(".talk.ending").waitFor({ timeout: 20000 });
    await page.evaluate(() => { for (const b of document.querySelectorAll(".talk-bar .btn")) b.click(); });
    await page.getByRole("heading", { name: "Ziel erreicht" }).waitFor({ timeout: 5000 });
  } finally { await browser.close(); }
});
