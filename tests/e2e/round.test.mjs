import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { PHRASES } from "../../data/phrases.js";
import { LESSONS } from "../../data/grammar.js";

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const mic = (page) => page.getByRole("button", { name: "Sprechen", exact: true });
const next = (page) => page.getByRole("button", { name: "Weiter", exact: true });
const focus = (s, speak, vocab, grammar) => { s.settings.focus = { speak, vocab, grammar }; return s; };

test("kurze Runde nur Sprechen ohne KI", async () => {
  const [a, b] = PHRASES.slice(0, 2).map((p) => p.en.toLowerCase());
  const { browser, page } = await openApp({ state: focus(onboarded(), 1, 0, 0), speech: [[a], [a], [b], [b]] });
  try {
    await page.getByRole("link", { name: /Heutige Runde/ }).click();
    for (let i = 0; i < 4; i++) { await mic(page).click(); await page.getByText("Super!").waitFor(); await next(page).click(); }
    await page.getByText("Heute hast du 4 Sätze laut gesagt!").waitFor();
    await page.getByRole("link", { name: "Fertig" }).click();
    await page.getByText("1 von 4 Laternen leuchtet. Noch 3").waitFor();
    await page.getByText("Für heute geschafft").waitFor();
  } finally { await browser.close(); }
});

test("Runde mit Grammatik: Erklärung, dann ein Häppchen", async () => {
  const speech = LESSONS[0].exercises.slice(0, 3).map((e) => [e.en]);
  const { browser, page } = await openApp({ state: focus(onboarded(), 0, 0, 1), speech, hash: "#runde" });
  try {
    await page.getByRole("heading", { name: LESSONS[0].title }).waitFor();
    await page.getByRole("button", { name: "Üben", exact: true }).click();
    for (let i = 0; i < 3; i++) { await mic(page).click(); await page.getByText("Super!").waitFor(); await next(page).click(); }
    await page.getByText("Heute hast du 3 Sätze laut gesagt!").waitFor();
    assert.deepEqual((await readState(page)).grammar.g01, { done: false, best: 0, pos: 3, right: 3, last: today() });
  } finally { await browser.close(); }
});

test("Zwischenkarte vor dem zweiten Schritt, Gespräch am Ende freiwillig", async () => {
  const s = focus(onboarded(), 2, 0, 0);
  for (const p of PHRASES) s.cards[p.id] = { box: 6, due: "2099-01-01", streak: 6, seen: 6 };
  const { browser, page } = await openApp({ state: s, hash: "#runde" });
  try {
    for (let i = 0; i < 7; i++) {
      const en = await page.locator("[data-target-en]").getAttribute("data-target-en");
      await page.evaluate((t) => window.__speechQueue.push([t]), en);
      await mic(page).click(); await page.getByText("Super!").waitFor(); await next(page).click();
    }
    await page.getByText("Schritt 2 von 2").waitFor(); await next(page).click();
    assert.match(await page.getByRole("link", { name: /^Mit .+ sprechen$/ }).getAttribute("href"), /#rolle-[a-z]+-r\d-l3$/);
    await page.getByRole("button", { name: "Runde abschließen" }).click();
    await page.getByText("Heute hast du 7 Sätze laut gesagt!").waitFor();
  } finally { await browser.close(); }
});

test("Abbrechen führt zu Heute und fängt die Runde nicht neu an", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#runde" });
  try {
    await page.getByRole("button", { name: "Übung beenden" }).click();
    await page.getByRole("button", { name: "Beenden", exact: true }).click();
    await page.waitForURL(/#heute$/);
  } finally { await browser.close(); }
});

test("Lektionsvorschlag nach der Runde", async () => {
  const s = focus(onboarded(), 1, 0, 0); s.mistakes = { g08: 3 };
  const [a, b] = PHRASES.slice(0, 2).map((p) => p.en);
  const { browser, page } = await openApp({ state: s, speech: [[a], [a], [b], [b]], hash: "#runde" });
  try {
    for (let i = 0; i < 4; i++) { await mic(page).click(); await page.getByText("Super!").waitFor(); await next(page).click(); }
    await page.getByRole("link", { name: /Vergangenheit – What did you do/ }).waitFor();
    assert.ok((await readState(page)).suggested.g08);
  } finally { await browser.close(); }
});

test("Mein Fortschritt", async () => {
  const s = onboarded(); s.stats.spokenTotal = 120;
  const today = new Date(); const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  s.stats.history = { [key]: 42 };
  const { browser, page } = await openApp({ state: s, hash: "#heute" });
  try {
    await page.getByRole("link", { name: /Mein Fortschritt/ }).click();
    await page.getByRole("heading", { name: "Meilensteine" }).waitFor();
    assert.match(await page.locator(".week-bar").last().innerText(), /Diese Woche\s+42/);
    assert.equal(await page.locator(".milestone.reached", { hasText: "100 Sätze laut gesagt" }).count(), 1);
    assert.equal(await page.locator(".milestone.reached", { hasText: "500 Sätze laut gesagt" }).count(), 0);
  } finally { await browser.close(); }
});

test("Mein Fortschritt am ersten Tag: keine Reihe aus Nullen", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#fortschritt" });
  try {
    await page.getByText("Sobald du deine ersten Sätze sprichst").waitFor();
    assert.equal(await page.locator(".week-bar").count(), 0);
  } finally { await browser.close(); }
});

test("Mission abhaken", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    await page.getByRole("button", { name: "Hab ich gesagt!" }).click();
    await page.getByText("Geschafft diese Woche").waitFor();
    assert.equal((await readState(page)).mission.done, true);
  } finally { await browser.close(); }
});
