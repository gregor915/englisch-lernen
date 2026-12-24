import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { PHRASES } from "../../data/phrases.js";
import { LESSONS } from "../../data/grammar.js";

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const mic = (page) => page.getByRole("button", { name: "Sprechen", exact: true });
const next = (page) => page.getByRole("button", { name: "Weiter", exact: true });
const sayIt = async (page) => { const en = await page.locator("[data-target-en]").getAttribute("data-target-en"); await page.evaluate((t) => window.__speechQueue.push([t]), en); await mic(page).click(); };
const wholeRound = async (page) => { await page.locator(".ex").waitFor(); for (let i = 0; i < 14 && !(await page.getByText("Fertig für heute").count()); i++) { if (await page.locator("[data-target-en]").count()) { await sayIt(page); await next(page).waitFor(); } await next(page).click(); await page.waitForTimeout(40); } };
const focus = (s, speak, vocab, grammar) => { s.settings.focus = { speak, vocab, grammar }; return s; };

test("Runde nur Sprechen", async () => {
  const { browser, page } = await openApp({ state: focus(onboarded(), 1, 0, 0) });
  try {
    await page.getByRole("link", { name: /Heutige Runde/ }).click();
    await wholeRound(page);
    await page.getByText(/^\d+ Sätze laut gesagt\.$/).waitFor();
    await page.getByRole("link", { name: "Fertig" }).click();
    await page.getByText("1 von 4 Übungstagen diese Woche.").waitFor();
    await page.getByText("Heute schon geübt").waitFor();
  } finally { await browser.close(); }
});

test("Runde mit Grammatik: Erklärung, dann ein Häppchen", async () => {
  const speech = LESSONS[0].exercises.slice(0, 3).map((e) => [e.en]);
  const { browser, page } = await openApp({ state: focus(onboarded(), 0, 0, 1), speech, hash: "#runde" });
  try {
    await page.getByRole("heading", { name: LESSONS[0].title }).waitFor();
    await page.getByRole("button", { name: "Üben", exact: true }).click();
    for (let i = 0; i < 3; i++) { await mic(page).click(); await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor(); await next(page).click(); }
    await page.getByText("3 Sätze laut gesagt.").waitFor();
    assert.deepEqual((await readState(page)).grammar.g01, { done: false, best: 0, pos: 3, right: 3, last: today() });
  } finally { await browser.close(); }
});

test("Zwischenkarte vor dem zweiten Schritt, neue Übungsform wird erklärt, am Ende das Gespräch", async () => {
  const s = focus(onboarded(), 2, 0, 0);
  for (const p of PHRASES) s.cards[p.id] = { box: 0, due: "2099-01-01", streak: 6, seen: 6 };
  const { browser, page } = await openApp({ state: s, hash: "#runde" });
  const all = async () => { while (await page.locator("[data-target-en]").count()) {
    const en = await page.locator("[data-target-en]").getAttribute("data-target-en");
    await page.evaluate((t) => window.__speechQueue.push([t]), en);
    await mic(page).click(); await next(page).click(); await page.waitForTimeout(30);
  } };
  try {
    await all();
    await page.getByText("Schritt 2 von 3, neue Übung").waitFor(); await page.getByText("Viele Antworten passen.").waitFor(); await next(page).click();
    await page.getByText("Was sagst du?").waitFor(); await all();
    await page.getByRole("heading", { name: "Umtausch" }).last().waitFor();
    assert.equal((await readState(page)).forms.last, "react");
    await page.getByRole("button", { name: "Gespräch beginnen" }).waitFor();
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
  const { browser, page } = await openApp({ state: s, hash: "#runde" });
  try {
    await wholeRound(page);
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

test("Satz für den nächsten Anruf abhaken", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    await page.getByRole("button", { name: "Habe ich gesagt" }).click();
    await page.getByText("Gesagt", { exact: true }).waitFor();
    assert.equal((await readState(page)).mission.done, true);
  } finally { await browser.close(); }
});

test("Nach der Runde: neue Sterne, der Weg zur nächsten Stufe, ein Meilenstein; der Himmel zeigt sie auch später", async () => {
  const s = focus(onboarded(), 1, 0, 0); s.level.count = { speak: 40 }; s.stats.spokenTotal = 49; s.practiceDays = ["2026-01-01"];
  s.forms.last = "react";
  const { browser, page } = await openApp({ state: s, hash: "#runde" });
  try {
    await wholeRound(page);
    await page.locator(".sky-gain").getByText("2 neue Sterne").waitFor();
    assert.equal(await page.locator(".sky-gain .star.fresh").count(), 2);
    await page.locator(".gain-row[data-area=speak]").getByText(/^Noch \d+ % bis „Mittel“$/).waitFor();
    await page.locator(".reached-now").getByText("50 Sätze laut gesagt").waitFor();
    await page.locator(".sky-gain").click();
    await page.locator(".sky-count", { hasText: "2 Sterne" }).waitFor();
    assert.equal(await page.locator(".sky-spot").count(), 18);
    await page.getByRole("link", { name: /Einkaufen/ }).click(); await page.waitForURL(/#sprechen\/thema\/shopping$/);
  } finally { await browser.close(); }
});

test("Sterne gehen erst auf, wenn man sie sieht", async () => {
  const s = onboarded(); for (const p of PHRASES) s.cards[p.id] = { box: 6, due: "2099-01-01", streak: 3, seen: 3 };
  const { browser, page } = await openApp({ state: s, hash: "#himmel" });
  try {
    const spot = page.getByRole("link", { name: /Rettungssätze/ }), size = () => spot.locator(".star").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    await page.waitForTimeout(900); assert.equal(await size(), 0);
    await spot.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200); assert.equal(await size(), 1);
  } finally { await browser.close(); }
});
