import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, openPartner, onboarded } from "./helpers.mjs";

const practice = (page) => page.getByRole("button", { name: "Üben", exact: true }).click();
const mic = (page) => page.getByRole("button", { name: "Sprechen", exact: true });

test("Beim Vorlesen leuchtet ein Wort nach dem anderen, danach keins mehr", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/geschichte/s01" });
  try {
    await page.route("**/audio/*", (r) => r.abort()); // Handystimme
    await page.evaluate(() => { window.__speakMs = 1500; });
    await practice(page);
    await page.locator(".w.on", { hasText: "This" }).waitFor();
    await page.locator(".w.on", { hasText: "Muffin." }).waitFor();
    assert.equal(await page.locator(".w.on").count(), 1);
    await page.waitForFunction(() => !document.querySelector(".w.on") && !document.body.classList.contains("speaking"));
  } finally { await browser.close(); }
});

test("Beim Sprechen leuchten erkannte Wörter sofort auf", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/geschichte/s01" });
  try {
    await practice(page);
    await page.evaluate(() => { window.__speechHold = "this"; });
    await mic(page).click();
    await page.locator(".w.hit").first().waitFor();
    assert.deepEqual(await page.locator(".ex-task .w.hit").allInnerTexts(), ["This"]);
  } finally { await browser.close(); }
});

test("Beim Üben treten Kopf und Leiste zurück und kommen wieder", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/thema/call" });
  try {
    const tabs = page.getByRole("navigation", { name: "Bereiche" });
    await tabs.waitFor();
    await practice(page);
    await tabs.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /beenden/i }).click();
    await page.getByRole("button", { name: "Beenden", exact: true }).click();
    await tabs.waitFor();
  } finally { await browser.close(); }
});

test("Zurück-Taste mitten in der Übung zeigt die Leiste wieder", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#heute" });
  try {
    await page.getByRole("link", { name: /Heutige Runde/ }).click();
    await page.getByRole("navigation", { name: "Bereiche" }).waitFor({ state: "hidden" });
    await page.goBack();
    await page.getByRole("navigation", { name: "Bereiche" }).waitFor();
  } finally { await browser.close(); }
});

test("Gespräch: die Bühne zeigt, wer dran ist", async () => {
  const ai = [{ __delay: 700, reply: "Hello Grandma!", reply_de: "Hallo Oma!", better: "", better_de: "", tip_de: "", grammar_topic: "none", new_words: [] }];
  const { browser, page } = await openPartner({ hash: "#plaudern-lily-l1", speech: [["hello"]], ai });
  try {
    await page.evaluate(() => { window.__speakMs = 900; });
    await mic(page).click();
    await page.getByText("Lily überlegt").waitFor();
    await page.getByText("Lily spricht").waitFor();
    await page.locator(".stage-status", { hasText: "Du bist dran" }).waitFor();
  } finally { await browser.close(); }
});

test("Ohne Bewegung funktioniert alles genauso", async () => {
  const { browser, page } = await openApp({ state: onboarded(), calm: true, speech: [["hi sweetie"]], hash: "#sprechen" });
  try {
    await page.getByRole("link", { name: /Sätze nach Thema/ }).click();
    await page.waitForURL(/#sprechen\/saetze$|#sprechen\/.+/);
    await page.goto(page.url().replace(/#.*/, "#sprechen/thema/call"));
    await practice(page); await mic(page).click();
    await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor();
    assert.equal(await page.locator(".sparks").count(), 0);
    assert.equal(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect.getComputedTiming().duration > 50).length), 0);
  } finally { await browser.close(); }
});

for (const colorScheme of ["light", "dark"]) test(`kein seitliches Scrollen auf neuen Seiten, 360 px, ${colorScheme}`, async () => {
  const { browser, page } = await openApp({ state: onboarded(), viewport: { width: 360, height: 640 } });
  try {
    await page.emulateMedia({ colorScheme });
    const fits = async (where) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), where);
    for (const hash of ["#heute", "#sprechen", "#vokabeln", "#grammatik", "#fortschritt", "#einstellungen", "#chat/lily", "#schwierigkeit", "#einstufung", "#gespraeche", "#gespraeche/border", "#frei", "#pruefung", "#himmel"]) {
      await page.goto(page.url().replace(/#.*|$/, hash)); await page.waitForTimeout(120); await fits(hash);
    }
    await page.goto(page.url().replace(/#.*|$/, "#einstufung"));
    await page.getByRole("button", { name: "Einstufung starten" }).click();
    for (let n = 1; n <= 16; n++) { await page.getByText(`Aufgabe ${n} von 16`).waitFor(); await fits(`Aufgabe ${n}`); await page.getByRole("button", { name: "Weiß ich nicht" }).click(); }
    await page.getByRole("heading", { name: "Hier stehst du" }).waitFor(); await fits("Ergebnis");
  } finally { await browser.close(); }
});
