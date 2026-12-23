import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded } from "./helpers.mjs";
import { WORDS } from "../../data/vocab.js";

const flooded = (page) => page.locator(".lake").evaluate((el) => el.classList.contains("good"));
const start = async (page) => page.getByRole("button", { name: "Üben", exact: true }).click();
const speak = (page) => page.getByRole("button", { name: "Sprechen", exact: true });

test("richtig gesagt: Lou freut sich, der See wird grün und läuft danach wieder ab", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["hi sweetie"]], hash: "#sprechen/thema/call" });
  try {
    await start(page);
    assert.equal(await flooded(page), false);
    await speak(page).click();
    await page.locator('.lake [data-mood="happy"]').waitFor();
    assert.equal(await flooded(page), true);
    await page.getByRole("button", { name: "Weiter", exact: true }).click();
    await page.getByText("Neu. Weißt du es vielleicht schon?").waitFor();
    assert.equal(await flooded(page), false);
  } finally { await browser.close(); }
});

test("daneben: Lou stutzt, der See bleibt blau", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: [["banana"]], hash: "#sprechen/geschichte/s01" });
  try {
    await start(page);
    await speak(page).click();
    await page.locator('.lake [data-mood="oops"]').waitFor();
    assert.equal(await flooded(page), false);
  } finally { await browser.close(); }
});

test("Kacheln füllen sich mit den gekonnten Wörtern", async () => {
  const state = onboarded();
  const words = WORDS.filter((w) => w.group === "food");
  for (const w of words) state.cards[w.id] = { box: 5, due: "2099-01-01", seen: 3 };
  const { browser, page } = await openApp({ state, hash: "#vokabeln" });
  try {
    await page.getByRole("link", { name: /^Essen/ }).locator("xpath=self::*[contains(@class,'full')]").waitFor();
    assert.equal(await page.locator(".picture-tile.full").count(), 1);
    const empty = await page.getByRole("link", { name: /^Körper/ }).evaluate((el) => el.style.getPropertyValue("--level"));
    assert.equal(empty, "0%");
  } finally { await browser.close(); }
});
