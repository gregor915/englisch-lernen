import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { LESSONS } from "../../data/grammar.js";

const g01 = LESSONS[0];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

test("Lektionsliste mit Basis und Aufbau", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#grammatik" });
  try {
    await page.getByRole("heading", { name: "Aufbau" }).waitFor();
    assert.equal(await page.locator(".lesson").count(), 26);
    const first = page.locator(".lesson").first();
    assert.match(await first.innerText(), /to be – I am, you are/); assert.match(await first.innerText(), /Als Nächstes/);
  } finally { await browser.close(); }
});

test("Lektion üben und abschließen", async () => {
  const speech = g01.exercises.filter((e) => e.type !== "choice").map((e) => [e.en]);
  const { browser, page } = await openApp({ state: onboarded(), speech, hash: "#grammatik/lektion/g01" });
  try {
    await page.getByText("Typischer Fehler").waitFor();
    await page.getByRole("button", { name: "Üben", exact: true }).click();
    for (const e of g01.exercises) {
      if (e.type === "choice") await page.getByRole("button", { name: e.options[e.answer], exact: true }).click();
      else await page.getByRole("button", { name: "Sprechen", exact: true }).click();
      await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor();
      await page.getByRole("button", { name: "Weiter" }).click();
    }
    await page.getByText("12 von 12 gewusst").waitFor();
    await page.getByRole("button", { name: "Fertig" }).click();
    await page.getByText("Geschafft").first().waitFor();
    assert.deepEqual((await readState(page)).grammar.g01, { done: true, best: 1, last: today() });
    const rows = page.locator(".lesson");
    assert.match(await rows.nth(0).innerText(), /Geschafft/); assert.match(await rows.nth(1).innerText(), /Als Nächstes/);
  } finally { await browser.close(); }
});

test("falsche Auswahl zeigt die richtige Lösung", async () => {
  const s = onboarded();
  const { browser, page } = await openApp({ state: s, speech: g01.exercises.map((e) => [e.en ?? ""]), hash: "#grammatik/lektion/g01" });
  try {
    await page.getByRole("button", { name: "Üben", exact: true }).click();
    for (let i = 0; i < 10; i++) { await page.getByRole("button", { name: "Sprechen", exact: true }).click(); await page.getByRole("button", { name: "Weiter" }).click(); }
    await page.getByRole("button", { name: "am", exact: true }).click();
    await page.getByText("Nicht ganz. Richtig ist:").waitFor();
    await page.getByText("Ben is five years old.").waitFor();
  } finally { await browser.close(); }
});

test("Claude-Hilfe zur Lektion, mitgebrachte Übungen starten", async () => {
  const s = onboarded(); s.extraExercises.g01 = [{ type: "say", de: "Ich bin müde heute.", en: "I'm tired today." }];
  const { browser, page } = await openApp({ state: s, hash: "#grammatik/lektion/g01" });
  try {
    assert.match(await page.getByRole("link", { name: "Einfacher erklären" }).getAttribute("href"), /#erklaeren-g01-l1$/);
    assert.match(await page.getByRole("link", { name: "Mehr Übungen" }).getAttribute("href"), /#uebungen-g01-l1$/);
    await page.getByRole("button", { name: "Neue Übungen (1)" }).click();
    await page.getByText("Ich bin müde heute.").waitFor();
  } finally { await browser.close(); }
});

test("Lektion abgebrochen → geht dort weiter", async () => {
  const { browser, page } = await openApp({ state: onboarded(), speech: g01.exercises.slice(0, 3).map((e) => [e.en]), hash: "#grammatik/lektion/g01" });
  try {
    await page.getByRole("button", { name: "Üben", exact: true }).click();
    for (let i = 0; i < 3; i++) { await page.getByRole("button", { name: "Sprechen", exact: true }).click(); await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor(); await page.getByRole("button", { name: "Weiter", exact: true }).click(); }
    await page.getByRole("button", { name: "Übung beenden" }).click();
    await page.getByRole("button", { name: "Beenden", exact: true }).click();
    await page.getByRole("button", { name: "Weiter üben" }).click();
    await page.getByText(g01.exercises[3].de).waitFor(); await page.getByText("1 / 9").waitFor();
  } finally { await browser.close(); }
});
