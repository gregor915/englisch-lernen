import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, withKey, readState } from "./helpers.mjs";

const practice = async (page) => page.getByRole("button", { name: "Üben", exact: true }).click();
const speakBtn = (page) => page.getByRole("button", { name: "Sprechen", exact: true });

test("Satz nachsprechen klappt", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["hi sweetie"]], hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    assert.equal(await page.locator("[data-target-en]").getAttribute("data-target-en"), "Hi, sweetie!");
    await speakBtn(page).click();
    await page.getByText("Super!").waitFor();
    await page.getByRole("button", { name: "Weiter" }).click();
    await page.getByText("Sag es auf Englisch").waitFor();
  } finally { await browser.close(); }
});

test("zweimal daneben → Lösung, Karte in Fach 1", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["banana"], ["banana"]], hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Fast!").waitFor();
    await speakBtn(page).click();
    await page.getByText("So heißt es:").waitFor();
    assert.ok(await page.getByRole("button", { name: "Weiter" }).isVisible());
    assert.equal((await readState(page)).cards["call-01"].box, 1);
  } finally { await browser.close(); }
});

test("Mikrofon verweigert → Tippen", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [{ error: "not-allowed" }], hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Das Mikrofon ist nicht erlaubt").waitFor();
    const firstEn = await page.locator("[data-target-en]").getAttribute("data-target-en");
    await page.getByLabel("Oder tippen:").fill(firstEn);
    await page.keyboard.press("Enter");
    await page.getByText("Super!").waitFor();
  } finally { await browser.close(); }
});

test("nichts gehört → Knopf wieder bereit", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [{ error: "no-speech" }], hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Ich habe nichts gehört").waitFor();
    assert.equal(await speakBtn(page).getAttribute("aria-pressed"), "false");
  } finally { await browser.close(); }
});

test("KI erkennt andere richtige Antwort", async () => {
  const s = withKey(); s.cards["call-01"] = { box: 2, due: "2020-01-01", streak: 1, seen: 2 };
  const { browser, page } = await openApp({ state: s, speech: [["hello my dear"]], ai: [{ correct: true, better: "Hi, sweetie!", tip_de: "" }], hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await page.getByText("Sag es auf Englisch").waitFor();
    await speakBtn(page).click();
    await page.getByText("Auch richtig!").waitFor();
    assert.equal((await readState(page)).cards["call-01"].box, 3);
  } finally { await browser.close(); }
});

test("Neue Sätze per KI", async () => {
  const { browser, page } = await openApp({ state: withKey(), ai: [{ phrases: [{ en: "Look at the camera!", de: "Schau in die Kamera!" }] }], hash: "#sprechen/thema/call" });
  try {
    await page.getByRole("button", { name: "Neue Sätze dazu" }).click();
    await page.getByText("Look at the camera!").waitFor();
    const st = await readState(page);
    assert.equal(st.custom[0].topic, "call"); assert.equal(st.custom[0].source, "ai");
  } finally { await browser.close(); }
});

test("Geschichte üben", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["this is muffin"]], hash: "#sprechen/geschichte/s01" });
  try {
    await page.getByRole("heading", { name: "Muffin the Cat" }).waitFor();
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Super!").waitFor();
  } finally { await browser.close(); }
});

test("Vokabeln üben", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["mom"]], hash: "#vokabeln/gruppe/family" });
  try {
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Super!").waitFor();
  } finally { await browser.close(); }
});

test("Übersicht Sprechen führt zu Themen, Geschichten, Aussprache", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen" });
  try {
    for (const [entry, inside] of [[/Sätze nach Thema/, /Videoanruf/], [/Geschichten zum Vorlesen/, /Muffin the Cat/], [/Aussprache/, /th – think, this/]]) {
      await page.getByRole("link", { name: entry }).click();
      await page.getByRole("link", { name: inside }).waitFor();
      await page.getByRole("link", { name: "Zurück" }).click();
    }
  } finally { await browser.close(); }
});

test("neue Karte zählt pro Durchgang nur einmal", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["mom"], ["mom"]], hash: "#vokabeln/gruppe/family" });
  try {
    await practice(page);
    for (let i = 0; i < 2; i++) { await speakBtn(page).click(); await page.getByText("Super!").waitFor(); await page.getByRole("button", { name: "Weiter" }).click(); }
    const card = (await readState(page)).cards["w-family-01"];
    assert.equal(card.box, 1); assert.equal(card.seen, 1);
  } finally { await browser.close(); }
});

test("KI-Fehler beim Prüfen hält die Übung nicht auf", async () => {
  const s = withKey(); s.cards["call-01"] = { box: 2, due: "2020-01-01", streak: 1, seen: 2 };
  const { browser, page } = await openApp({ state: s, speech: [["hello my dear"]], ai: { status: 401 }, hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await speakBtn(page).click();
    await page.getByText("Fast! Versuch es noch einmal.").waitFor();
  } finally { await browser.close(); }
});

test("Weiß ich nicht zeigt die Lösung", async () => {
  const s = onboarded(); s.cards["call-01"] = { box: 5, due: "2020-01-01", streak: 1, seen: 2 };
  const { browser, page } = await openApp({ state: s, hash: "#sprechen/thema/call" });
  try {
    await practice(page);
    await page.getByRole("button", { name: "Weiß ich nicht" }).click();
    await page.getByText("So heißt es:").waitFor(); await page.getByText("Hi, sweetie!").waitFor();
    assert.equal((await readState(page)).cards["call-01"].box, 2);
  } finally { await browser.close(); }
});

test("zweiter Tipp auf das Mikrofon beendet das Zuhören", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/thema/call" });
  try {
    await practice(page); await page.evaluate(() => { window.__speechHold = true; });
    await speakBtn(page).click(); await page.getByRole("button", { name: "Ich höre zu …" }).click();
    await speakBtn(page).waitFor();
  } finally { await browser.close(); }
});

test("Anhören beendet das Zuhören ohne Fehlermeldung", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/thema/call" });
  try {
    await practice(page); await page.evaluate(() => { window.__speechHold = true; });
    await speakBtn(page).click(); await page.getByRole("button", { name: "Anhören" }).click();
    await speakBtn(page).waitFor(); assert.equal(await page.locator(".feedback").innerText(), "");
  } finally { await browser.close(); }
});

test("neue Sätze kommen an, ohne die laufende Übung zu stören", async () => {
  const { browser, page } = await openApp({ state: withKey(), ai: [{ __delay: 600, phrases: [{ en: "Look at the camera!", de: "Schau in die Kamera!" }] }], hash: "#sprechen/thema/call" });
  try {
    await page.getByRole("button", { name: "Neue Sätze dazu" }).click(); await practice(page);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("englisch-app.v1")).custom.length === 1);
    assert.ok(await speakBtn(page).isVisible());
  } finally { await browser.close(); }
});

test("Rückmeldung und Weiter sind auf kleinen Handys sichtbar", async () => {
  const { browser, page } = await openApp({ state: onboarded(), viewport: { width: 360, height: 640 }, speech: [["x"], ["y"]], hash: "#sprechen/geschichte/s09" });
  const visible = (sel) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(), t = document.getElementById("tabs").getBoundingClientRect(), h = document.getElementById("top").getBoundingClientRect(); return r.bottom <= t.top + 1 && r.bottom > h.bottom + 40; }, sel);
  try {
    await practice(page); await speakBtn(page).click(); await page.getByText("Fast!").waitFor(); await page.waitForTimeout(350);
    assert.ok(await visible(".feedback"), "Rückmeldung");
    await speakBtn(page).click(); await page.getByText("So heißt es:").waitFor(); await page.waitForTimeout(350);
    assert.ok(await visible(".next"), "Weiter");
  } finally { await browser.close(); }
});

test("gemerkten Satz löschen", async () => {
  const s = onboarded(); s.custom = [{ id: "c-1", en: "Wrong thing", de: "Falsch" }]; s.cards["c-1"] = { box: 1, due: "2026-01-01", streak: 0, seen: 1 };
  const { browser, page } = await openApp({ state: s, hash: "#sprechen/meine" });
  try {
    await page.getByRole("button", { name: "Löschen: Wrong thing" }).click(); await page.getByRole("button", { name: "Löschen", exact: true }).click();
    await page.getByText("Hier sammeln sich Sätze").waitFor();
    const st = await readState(page); assert.deepEqual(st.custom, []); assert.equal(st.cards["c-1"], undefined);
  } finally { await browser.close(); }
});

test("feste Sätze kommen als Aufnahme, neue als Handystimme", async () => {
  const s = onboarded(); s.custom = [{ id: "c-1", en: "A brand new sentence", de: "Neu" }];
  const { browser, page } = await openApp({ state: s, hash: "#sprechen/thema/call" });
  try {
    const clip = page.waitForRequest(/\/audio\/[0-9a-z]+\.mp3$/);
    await page.getByRole("button", { name: "Anhören: Hi, sweetie!" }).click(); await clip;
    assert.deepEqual(await page.evaluate(() => window.__spoken), []);
    await page.evaluate(() => { location.hash = "#sprechen/meine"; });
    await page.getByRole("button", { name: "Anhören: A brand new sentence" }).click();
    assert.deepEqual(await page.evaluate(() => window.__spoken), ["A brand new sentence"]);
  } finally { await browser.close(); }
});

test("Aufnahme nicht erreichbar → Handystimme", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#sprechen/thema/call" });
  try {
    await page.route("**/audio/*.mp3", (r) => r.abort());
    await page.getByRole("button", { name: "Anhören: Hi, sweetie!" }).click();
    await page.waitForFunction(() => window.__spoken.includes("Hi, sweetie!"));
  } finally { await browser.close(); }
});
