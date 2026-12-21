import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, withKey, readState } from "./helpers.mjs";

const mic = (page) => page.getByRole("button", { name: "Sprechen", exact: true });
const turn = (over = {}) => ({ reply: "Thank you, Grandma! It's a dog.", reply_de: "Danke, Oma! Es ist ein Hund.", better: "", better_de: "", tip_de: "", grammar_topic: "none", new_words: [], ...over });

test("Rollenspiel: Antwort, Verbesserung merken, neues Wort", async () => {
  const ai = [turn({ better: "I like your picture.", better_de: "Mir gefällt dein Bild.", tip_de: "Hier ohne „the“.", grammar_topic: "g11", new_words: [{ en: "paw", de: "Pfote" }] })];
  const { browser, page, calls } = await openApp({ state: withKey(), speech: [["i like the your picture"]], ai, hash: "#chat/lily/call-r1" });
  try {
    await page.getByText("Hi Grandma! Can you see me? Look at my drawing!").waitFor();
    await mic(page).click();
    await page.getByText("Thank you, Grandma! It's a dog.").waitFor();
    await page.getByText("So klingt es natürlicher").waitFor();
    await page.getByRole("button", { name: "Merken" }).click();
    await page.getByRole("button", { name: /paw/ }).click();
    await page.getByRole("button", { name: "Übersetzung" }).last().click();
    await page.getByText("Danke, Oma! Es ist ein Hund.").waitFor();
    const st = await readState(page);
    assert.equal(st.custom[0].en, "I like your picture."); assert.equal(st.customWords[0].en, "paw");
    assert.equal(st.mistakes.g11, 1); assert.equal(st.stats.spokenTotal, 1);
    assert.match(calls[0].system, /Situation: Lily is on a video call/);
    assert.equal(calls[0].messages.at(-1).content, "i like the your picture");
    assert.match(JSON.stringify(calls[0].system), /Look at my drawing/); // die KI kennt ihre eigene Eröffnung
  } finally { await browser.close(); }
});

test("Rollenspiel endet nach sechs Beiträgen", async () => {
  const { browser, page } = await openApp({ state: withKey(), speech: Array(6).fill(["hello"]), ai: Array(6).fill(0).map((_, i) => turn({ reply: `Answer ${i + 1}` })), hash: "#chat/ben/food-r1" });
  try {
    for (let i = 1; i <= 6; i++) { await mic(page).click(); await page.getByText(`Answer ${i}`).waitFor(); }
    await page.getByText("Gut gemacht!").waitFor();
    assert.equal(await mic(page).count(), 0);
    await page.getByRole("button", { name: "Fertig" }).click();
    await page.waitForURL(/#sprechen\/rollenspiele$/);
  } finally { await browser.close(); }
});

test("ohne Schlüssel Hinweis", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#chat/lily" });
  try { await page.getByText("Mit einem Claude-Schlüssel").waitFor(); await page.getByRole("link", { name: "Zu den Einstellungen" }).waitFor(); }
  finally { await browser.close(); }
});

test("falscher Schlüssel → freundlicher Hinweis, Satz geht nicht verloren", async () => {
  const { browser, page } = await openApp({ state: withKey(), speech: [["hello lily"]], ai: { status: 401 }, hash: "#chat/lily" });
  try {
    await mic(page).click();
    await page.getByText("Der Claude-Schlüssel stimmt nicht").waitFor();
    assert.equal(await mic(page).isEnabled(), true);
    await page.getByRole("button", { name: "Noch einmal senden" }).waitFor();
  } finally { await browser.close(); }
});

test("Hilfe schlägt zwei Antworten vor", async () => {
  const { browser, page } = await openApp({ state: withKey(), ai: [{ options: [{ en: "That's great!", de: "Das ist toll!" }, { en: "Tell me more!", de: "Erzähl mir mehr!" }] }], hash: "#chat/lily" });
  try {
    await page.getByRole("button", { name: "Hilfe" }).click();
    await page.getByText("That's great!").waitFor(); await page.getByText("Erzähl mir mehr!").waitFor();
  } finally { await browser.close(); }
});

test("Wie sag ich …? getippt und gemerkt", async () => {
  const { browser, page } = await openApp({ state: withKey(), ai: [{ en: "I'm proud of you.", kid_version: "You did a super job!", note_de: "" }], hash: "#wie-sag-ich" });
  try {
    await page.getByLabel("Was möchtest du sagen?").fill("Ich bin stolz auf dich"); await page.keyboard.press("Enter");
    await page.getByText("I'm proud of you.").waitFor(); await page.getByText("You did a super job!").waitFor();
    await page.getByRole("button", { name: "Merken" }).first().click();
    const st = await readState(page); assert.equal(st.custom[0].en, "I'm proud of you."); assert.equal(st.custom[0].de, "Ich bin stolz auf dich");
  } finally { await browser.close(); }
});

test("Gleich Videoanruf: fünf Sätze, dann die Mission", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#anruf" });
  try {
    await page.getByText("1 / 5").waitFor();
    for (let i = 0; i < 5; i++) {
      const en = await page.locator("[data-target-en]").getAttribute("data-target-en");
      await page.evaluate((t) => window.__speechQueue.push([t]), en);
      await mic(page).click(); await page.getByText("Super!").waitFor(); await page.getByRole("button", { name: "Weiter" }).click();
    }
    await page.getByText("Du bist bereit!").waitFor(); await page.getByText("Mission der Woche").waitFor();
  } finally { await browser.close(); }
});

test("Mikrofon bleibt im langen Gespräch sichtbar", async () => {
  const { browser, page } = await openApp({ state: withKey(), speech: Array(5).fill(["hello"]), ai: Array(5).fill(0).map((_, i) => turn({ reply: `Answer ${i + 1}`, better: "Hello there, Lily!", tip_de: "Tipp" })), hash: "#chat/ben" });
  try {
    for (let i = 1; i <= 5; i++) {
      await page.waitForTimeout(100);
      const ok = await page.evaluate(() => { const m = document.querySelector(".mic-circle").getBoundingClientRect(), t = document.getElementById("tabs").getBoundingClientRect(); return m.top >= 0 && m.bottom <= t.top; });
      assert.ok(ok, `vor Beitrag ${i}`);
      await mic(page).click(); await page.getByText(`Answer ${i}`).waitFor();
    }
    const last = await page.evaluate(() => { const b = [...document.querySelectorAll(".bubble.them")].at(-1).getBoundingClientRect(), c = document.querySelector(".chat-controls").getBoundingClientRect(); return b.bottom <= c.top + 1; });
    assert.ok(last, "letzte Antwort nicht verdeckt");
  } finally { await browser.close(); }
});

test("während die Figur überlegt, ist das Mikrofon aus", async () => {
  const { browser, page } = await openApp({ state: withKey(), speech: [["hello"]], ai: [turn({ __delay: 500, reply: "Hi there!" })], hash: "#chat/ben" });
  try {
    await mic(page).click(); await page.getByText("Ben überlegt").waitFor();
    assert.equal(await mic(page).isDisabled(), true);
    await page.getByText("Hi there!").waitFor(); assert.equal(await mic(page).isEnabled(), true);
  } finally { await browser.close(); }
});

test("ohne Schlüssel: Gespräch kostenlos in der Claude-App", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#chat/waitress/restaurant-r1" });
  try {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Gespräch kopieren" }).click();
    await page.getByText("Kopiert.").waitFor();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Kim, a friendly waitress/);
    assert.equal(await page.getByRole("link", { name: "Claude öffnen" }).getAttribute("href"), "https://claude.ai/new");
  } finally { await browser.close(); }
});
