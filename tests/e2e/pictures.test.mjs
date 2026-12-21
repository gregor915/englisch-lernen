// Jede Wortgruppe und jedes Satzthema hat ein Bild; geschaffte Lektionen lassen ihre Laterne leuchten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded } from "./helpers.mjs";
import { CONTENT } from "../../js/content.js";

test("Bilder für alle Wortgruppen und Themen", async () => {
  const s = onboarded(); s.customWords = [{ id: "w1", en: "sled", de: "Schlitten" }];
  const { browser, page } = await openApp({ state: s, hash: "#vokabeln" });
  try {
    await page.getByRole("link", { name: /Meine Wörter/ }).waitFor();
    assert.equal(await page.locator(".picture-tile .motif").count(), CONTENT.groups.length + 1);
    await page.goto(page.url().replace(/#.*/, "#sprechen/themen"));
    await page.getByRole("link", { name: /Rettungssätze/ }).waitFor();
    assert.equal(await page.locator(".nav-row .motif").count(), CONTENT.topics.length);
  } finally { await browser.close(); }
});

test("Geschaffte Lektion: Laterne leuchtet", async () => {
  const s = onboarded(); s.grammar[CONTENT.lessons[0].id] = { done: true, pos: 0 };
  const { browser, page } = await openApp({ state: s, hash: "#grammatik" });
  try {
    await page.locator(".nav-row").first().waitFor();
    assert.equal(await page.locator(".lantern.lit").count(), 1);
    assert.match(await page.locator(".nav-row.now").innerText(), /Als Nächstes/);
  } finally { await browser.close(); }
});
