import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { PLACEMENT } from "../../data/placement.js";
import { LESSONS } from "../../data/grammar.js";

const TASKS = Object.values(PLACEMENT).flatMap((byLevel) => Object.values(byLevel).flat());
const start = (page) => page.getByRole("button", { name: "Einstufung starten" }).click();
const at = (page, n) => page.getByText(`Aufgabe ${n} von 16`).waitFor();
const unknown = (page) => page.getByRole("button", { name: "Weiß ich nicht" }).click();

// Sucht zur sichtbaren Aufgabe die richtige Antwort heraus.
async function answerRight(page) {
  const area = await page.locator("[data-area]").getAttribute("data-area");
  if (area === "speak") {
    const de = await page.locator(".prompt").innerText();
    const task = TASKS.find((t) => t.de === de && !t.options);
    await page.evaluate((en) => window.__speechQueue.push([en]), task.en);
    await page.getByRole("button", { name: "Sprechen", exact: true }).click();
    return;
  }
  const shown = await page.locator(".option").allInnerTexts();
  const same = (options) => options.length === shown.length && options.every((o) => shown.includes(o));
  let right;
  if (area === "grammar") {
    const question = await page.locator(".ex-task .en.big").innerText();
    const ex = LESSONS.flatMap((l) => l.exercises).find((e) => e.type === "choice" && e.question === question && same(e.options));
    right = ex.options[ex.answer];
  } else right = TASKS.find((t) => t.options && same(t.options)).options[0];
  await page.getByRole("button", { name: right, exact: true }).click();
}

test("Einstufung ohne Vorkenntnisse: alles beginnt bei Basis", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    await page.getByRole("link", { name: /Finde dein Niveau/ }).click();
    await start(page);
    for (let n = 1; n <= 16; n++) { await at(page, n); await unknown(page); }
    await page.getByRole("heading", { name: "Hier stehst du" }).waitFor();
    assert.equal(await page.getByRole("img", { name: "Stufe Basis" }).count(), 4);
    await page.getByRole("button", { name: "So möchte ich üben" }).click();
    await page.waitForURL(/#heute$/);
    await page.getByRole("link", { name: /Heutige Runde/ }).waitFor();
    assert.equal(await page.getByText("Finde dein Niveau").count(), 0);
    const s = await readState(page);
    assert.deepEqual([s.level.listen, s.level.vocab, s.level.grammar, s.level.speak], [1, 1, 1, 1]);
    assert.ok(s.level.date); assert.equal(s.settings.voiceRate, "slow");
  } finally { await browser.close(); }
});

test("Einstufung alles richtig: Sicher, normales Tempo, Aufbau-Lektionen", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstufung" });
  try {
    await start(page);
    for (let n = 1; n <= 16; n++) { await at(page, n); await answerRight(page); }
    await page.getByRole("heading", { name: "Hier stehst du" }).waitFor();
    assert.equal(await page.getByRole("img", { name: "Stufe Sicher" }).count(), 4);
    const s = await readState(page);
    assert.equal(s.settings.voiceRate, "normal"); assert.equal(s.stats.spokenTotal, 4);
    await page.getByText(`Nächste Lektion: ${LESSONS.find((l) => l.id === "g16").title}`).waitFor();
  } finally { await browser.close(); }
});

test("Einstufung abbrechen ändert nichts", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstufung" });
  try {
    await start(page); await at(page, 1); await unknown(page); await at(page, 2);
    await page.getByRole("button", { name: "Einstufung beenden" }).click();
    await page.getByRole("button", { name: "Beenden", exact: true }).click();
    await page.waitForURL(/#heute$/);
    assert.equal((await readState(page)).level.date, "");
    await page.getByRole("link", { name: /Finde dein Niveau/ }).waitFor();
  } finally { await browser.close(); }
});

test("Niveau lässt sich in den Einstellungen ändern", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#einstellungen" });
  try {
    const group = page.getByRole("group", { name: "Niveau Wörter" });
    await group.getByRole("button", { name: "Sicher" }).click();
    await page.reload();
    assert.equal(await page.getByRole("group", { name: "Niveau Wörter" }).getByRole("button", { name: "Sicher" }).getAttribute("aria-pressed"), "true");
    assert.equal((await readState(page)).level.vocab, 3);
  } finally { await browser.close(); }
});
