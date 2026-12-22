import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, readState } from "./helpers.mjs";
import { PHRASES } from "../../data/phrases.js";
import { WORDS } from "../../data/vocab.js";
import { LESSONS } from "../../data/grammar.js";

const call = PHRASES.filter((p) => p.topic === "call");
const button = (page, name) => page.getByRole("button", { name, exact: true });
const practice = (page) => button(page, "Üben").click();
const next = (page) => button(page, "Weiter").click();

// Stand mit gleicher Stufe überall; die genannten Karten sind heute dran.
function at(step, due = [], recent = {}) {
  const s = onboarded();
  Object.assign(s.level, { listen: step, vocab: step, grammar: step, speak: step, recent });
  for (const c of due) s.cards[c.id] = { box: 2, due: "2020-01-01", streak: 1, seen: 2 };
  return s;
}
async function answer(page, text) {
  const en = text ?? await page.locator("[data-target-en]").getAttribute("data-target-en");
  await page.evaluate((t) => window.__speechQueue.push([t]), en);
  await button(page, "Sprechen").click();
}
const right = async (page) => { await answer(page); await page.getByText("Super!").waitFor(); };

test("Schwierigkeit selbst einstellen: je Bereich, alles zusammen, und sie bleibt gespeichert", async () => {
  const { browser, page } = await openApp({ state: onboarded() });
  try {
    await page.getByRole("link", { name: /Schwierigkeit: Basis/ }).click();
    await button(page, "Wörter schwerer").click();
    await page.getByText("Stufe 3, Mittel").waitFor();
    await button(page, "Alles leichter").click();
    await page.reload();
    const l = (await readState(page)).level;
    assert.deepEqual([l.speak, l.listen, l.vocab, l.grammar], [1, 1, 2, 1]);
    assert.ok(await button(page, "Sprechen leichter").isDisabled()); assert.ok(await button(page, "Wörter leichter").isEnabled());
    const auto = page.getByRole("switch", { name: "Wächst mit" });
    assert.equal(await auto.getAttribute("aria-checked"), "true");
    await auto.click(); await page.getByText("Die Stufen bleiben genau so").waitFor();
    assert.equal((await readState(page)).settings.autoLevel, false);
  } finally { await browser.close(); }
});

test("Klappt fast alles, geht es beim Üben eine Stufe höher", async () => {
  const { browser, page } = await openApp({ state: at(2, call, { speak: Array(9).fill(1) }), hash: "#sprechen/thema/call" });
  try {
    await practice(page); await right(page);
    await page.getByText("Sprechen: Stufe 3, Mittel!").waitFor();
    assert.equal((await readState(page)).level.speak, 3);
  } finally { await browser.close(); }
});

test("Ein Tipp hilft, zählt aber nicht für die nächste Stufe", async () => {
  const { browser, page } = await openApp({ state: at(2, call, { speak: Array(9).fill(1) }), hash: "#sprechen/thema/call" });
  try {
    await practice(page); await button(page, "Tipp").click();
    await page.getByText("H_, s______!").waitFor();
    await right(page);
    assert.equal((await readState(page)).level.speak, 2);
    await next(page); await right(page); // Nachsprechen kommt ohne Tipp aus
    await button(page, "Weiter").waitFor();
  } finally { await browser.close(); }
});

test("Stufe 1 zeigt die Anfangsbuchstaben gleich an", async () => {
  const { browser, page } = await openApp({ state: at(1, call), hash: "#sprechen/thema/call" });
  try { await practice(page); await page.getByText("H_, s______!").waitFor(); assert.equal(await button(page, "Tipp").count(), 0); }
  finally { await browser.close(); }
});

test("Nur hören: Wörter liegen verdeckt und tauchen danach auf, die Antwort zählt fürs Hören", async () => {
  const { browser, page } = await openApp({ state: at(3, call), hash: "#sprechen/thema/call" });
  const color = () => page.locator(".veiled .w").first().evaluate((el) => getComputedStyle(el).color);
  try {
    await practice(page); await right(page); await next(page);
    await page.getByText("Hör genau hin und sprich nach").waitFor();
    assert.equal(await color(), "rgba(0, 0, 0, 0)");
    await right(page);
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".veiled .w")).color === "rgb(13, 33, 39)");
    assert.deepEqual((await readState(page)).level.recent.listen, [1]);
  } finally { await browser.close(); }
});

test("Profi: Vokabeln im ganzen Satz, das Wort zählt", async () => {
  const dad = WORDS.find((w) => w.en === "dad");
  const { browser, page } = await openApp({ state: at(5, [dad]), hash: "#vokabeln/gruppe/family" });
  try {
    await practice(page); await page.getByText(dad.exDe).waitFor();
    await answer(page, "where is your father"); await page.getByText("Fast!").waitFor();
    await answer(page, "where's the dad"); await page.getByText("Super!").waitFor();
  } finally { await browser.close(); }
});

test("Grammatik ab „Sicher“: Lücke laut sagen, das falsche Wort zählt nicht", async () => {
  const g01 = LESSONS[0]; const s = at(4); s.grammar.g01 = { done: false, best: 0, pos: 10, right: 10 };
  const { browser, page } = await openApp({ state: s, hash: "#grammatik/lektion/g01" });
  try {
    await button(page, "Weiter üben").click();
    await page.getByText(g01.exercises[10].question).waitFor();
    await answer(page, "Ben are five years old"); await page.getByText("Fast!").waitFor();
    await answer(page, "Ben is five years old"); await page.getByText("Super!").waitFor();
  } finally { await browser.close(); }
});

test("Nach dem Üben: zu leicht oder zu schwer, umentscheiden geht", async () => {
  const { browser, page } = await openApp({ state: at(3, call.slice(0, 1)), hash: "#sprechen/thema/call" });
  const level = async () => (await readState(page)).level.speak;
  try {
    await practice(page);
    while (await page.locator("[data-target-en]").count()) { await right(page); await next(page); }
    await button(page, "Zu leicht").click(); await page.getByText("Beim nächsten Mal wird es schwerer").waitFor(); assert.equal(await level(), 4);
    await button(page, "Zu schwer").click(); await page.getByText("Beim nächsten Mal wird es leichter").waitFor(); assert.equal(await level(), 2);
    await button(page, "Genau richtig").click(); await page.getByText("Prima, dann bleibt es so.").waitFor(); assert.equal(await level(), 3);
  } finally { await browser.close(); }
});
