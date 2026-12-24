import { defaultState } from "../../js/storage.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exportBackup } from "../../js/storage.js";
import { openApp, onboarded, readState } from "./helpers.mjs";

test("Ersteinrichtung führt zu Heute", async () => {
  const { browser, page } = await openApp({ speech: [["hello"]] });
  try {
    await page.waitForURL(/#start$/);
    await page.getByRole("button", { name: "Weiter" }).click();
    await page.getByRole("button", { name: "Sprechen" }).click();
    await page.getByText(/^Das hat geklappt\./).waitFor();
    await page.getByRole("button", { name: "Weiter" }).click();
    await page.getByRole("button", { name: "Überspringen" }).click();
    await page.getByRole("button", { name: "Weiter" }).click();
    await page.getByRole("link", { name: "Claude öffnen und anmelden" }).waitFor();
    await page.getByRole("button", { name: "Los geht's" }).click();
    await page.waitForURL(/#heute$/);
    await page.getByRole("link", { name: /Heutige Runde/ }).waitFor();
    assert.equal((await readState(page)).settings.onboarded, true);
  } finally { await browser.close(); }
});

test("Leiste mit vier Bereichen", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    const tabs = page.getByRole("navigation", { name: "Bereiche" }).getByRole("link");
    assert.deepEqual(await tabs.allInnerTexts(), ["Heute", "Sprechen", "Vokabeln", "Grammatik"]);
    await tabs.nth(3).click(); await page.waitForURL(/#grammatik$/);
    await page.waitForFunction(() => document.querySelector('#tabs a[aria-current="page"]')?.textContent === "Grammatik");
    assert.equal(await page.locator('#tabs a[aria-current="page"]').count(), 1);
  } finally { await browser.close(); }
});

test("Schwerpunkt bleibt gespeichert, einer bleibt an", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstellungen" });
  try {
    const vocab = page.getByRole("group", { name: "Vokabeln" });
    await vocab.getByRole("button", { name: "viel" }).click();
    await page.reload();
    assert.equal(await page.getByRole("group", { name: "Vokabeln" }).getByRole("button", { name: "viel" }).getAttribute("aria-pressed"), "true");
    for (const area of ["Sprechen", "Vokabeln", "Grammatik"]) await page.getByRole("group", { name: area }).getByRole("button", { name: "aus" }).click();
    await page.getByText("Mindestens ein Bereich bleibt an.").waitFor();
    const f = (await readState(page)).settings.focus;
    assert.ok(f.speak + f.vocab + f.grammar > 0);
  } finally { await browser.close(); }
});

test("kein seitliches Scrollen bei 360 px", async () => {
  const { browser, page } = await openApp({ state: onboarded(), viewport: { width: 360, height: 740 } });
  try {
    for (const hash of ["#heute", "#einstellungen"]) {
      await page.evaluate((h) => { location.hash = h; }, hash);
      await page.waitForTimeout(100);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360), hash);
    }
  } finally { await browser.close(); }
});

test("Sicherung als Datei, ohne alten Schlüssel", async () => {
  const s = onboarded(); s.settings.apiKey = "sk-ant-test";
  const { browser, page } = await openApp({ state: s, hash: "#einstellungen" });
  try {
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Sicherung speichern" }).click()]);
    assert.match(download.suggestedFilename(), /^englisch-sicherung-\d{4}-\d{2}-\d{2}\.txt$/);
    const text = readFileSync(await download.path(), "utf8");
    assert.ok(text.startsWith("EA1:")); assert.ok(!text.includes("sk-ant-test"));
  } finally { await browser.close(); }
});

test("kaputte Sicherung", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstellungen" });
  try {
    await page.getByRole("button", { name: "Sicherung einspielen" }).click();
    await page.getByText("Oder als Text einfügen").click();
    await page.getByLabel("Sicherung hier einfügen").fill("xyz");
    await page.getByRole("button", { name: "Einspielen", exact: true }).click();
    await page.getByText("Diese Sicherung konnte ich nicht lesen.").waitFor();
  } finally { await browser.close(); }
});

test("neues Handy: Sicherung einspielen", async () => {
  const old = onboarded(); old.settings.weeklyGoal = 6; old.stats.spokenTotal = 77;
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstellungen" });
  try {
    await page.getByRole("button", { name: "Sicherung einspielen" }).click();
    await page.getByLabel("Datei auswählen").setInputFiles({ name: "s.txt", mimeType: "text/plain", buffer: Buffer.from(exportBackup(old)) });
    await page.getByText("Sicherung eingespielt.").waitFor();
    assert.equal(await page.getByRole("group", { name: "Tage pro Woche" }).getByRole("button", { name: "6" }).getAttribute("aria-pressed"), "true");
    assert.equal((await readState(page)).stats.spokenTotal, 77);
  } finally { await browser.close(); }
});

test("über Nacht offen: neuer Tag, neue Mission", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    const before = await page.locator(".mission .en").innerText();
    await page.clock.install(); await page.clock.setFixedTime(new Date(Date.now() + 7 * 864e5));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction((b) => document.querySelector(".mission .en").innerText !== b, before);
  } finally { await browser.close(); }
});

test("nach dem Zurücksetzen gibt es wieder eine Mission; Dialog schließt bei Zurück", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#heute" });
  try {
    await page.getByRole("link", { name: "Einstellungen" }).click();
    await page.getByRole("button", { name: "Alles zurücksetzen" }).click();
    await page.goBack(); await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.getByRole("link", { name: "Einstellungen" }).click();
    await page.getByRole("button", { name: "Alles zurücksetzen" }).click(); await page.getByRole("button", { name: "Alles löschen" }).click();
    await page.getByRole("link", { name: "Zurück" }).click();
    await page.getByText("Satz für den nächsten Anruf").waitFor();
  } finally { await browser.close(); }
});

test("App in zwei Tabs: nichts wird überschrieben", async () => {
  const { browser, page, url } = await openApp({ state: onboarded(), hash: "#heute" });
  try {
    const other = await page.context().newPage(); await other.addInitScript(() => sessionStorage.setItem("__seeded", "1")); await other.goto(url + "#einstellungen");
    await other.getByRole("group", { name: "Tage pro Woche" }).getByRole("button", { name: "6" }).click();
    await page.getByText("Ziel diese Woche: 6 Übungstage.").waitFor();
    await page.getByRole("link", { name: "Einstellungen" }).click(); await page.getByRole("group", { name: "Sprechtempo" }).getByRole("button", { name: "normal" }).click();
    const s = (await readState(page)).settings; assert.equal(s.weeklyGoal, 6); assert.equal(s.voiceRate, "normal");
  } finally { await browser.close(); }
});

test("Ersteinrichtung: Ab dem zweiten Schritt geht es auch zurück", async () => {
  const { browser, page } = await openApp({ state: defaultState() });
  const button = (name) => page.getByRole("button", { name, exact: true });
  try {
    await button("Weiter").waitFor(); assert.equal(await button("Zurück").count(), 0);
    await button("Weiter").click(); await page.getByLabel("Schritt 2 von 5").waitFor();
    await button("Zurück").click(); await page.getByLabel("Schritt 1 von 5").waitFor();
  } finally { await browser.close(); }
});

test("Im Prüfgespräch gibt es immer einen Ausgang", async () => {
  const s = onboarded(); s.practiceDays = Array.from({ length: 25 }, (_, i) => `2026-01-${String(i + 1).padStart(2, "0")}`);
  const { browser, page } = await openApp({ state: s, hash: "#pruefung" });
  try {
    await page.getByRole("button", { name: /beginnen|starten/i }).click();
    await page.getByRole("button", { name: "Gespräch abbrechen" }).click();
    await page.getByRole("button", { name: "Abbrechen", exact: true }).click();
    await page.getByRole("button", { name: "Gespräch abbrechen" }).waitFor({ state: "detached" });
  } finally { await browser.close(); }
});
