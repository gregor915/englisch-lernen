import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, openPartner, calls, onboarded, readState } from "./helpers.mjs";

const mic = (page) => page.getByRole("button", { name: "Sprechen", exact: true });
const turn = (over = {}) => ({ reply: "Thank you, Grandma! It's a dog.", reply_de: "Danke, Oma! Es ist ein Hund.", better: "", better_de: "", tip_de: "", grammar_topic: "none", new_words: [], ...over });
const localHash = async (link) => new URL(await link.getAttribute("href")).hash;

test("Rollenspiel auf der Claude-Seite, Gemerktes landet in der App", async () => {
  const ai = [turn({ better: "I like your picture.", better_de: "Mir gefällt dein Bild.", tip_de: "Hier ohne „the“.", grammar_topic: "g11", new_words: [{ en: "paw", de: "Pfote" }] })];
  const { browser, page, url } = await openPartner({ speech: [["i like the your picture"]], ai, hash: "#rolle-call-r1-l1" });
  try {
    await page.getByText("Hi Grandma! Can you see me? Look at my drawing!").waitFor();
    await mic(page).click();
    await page.getByText("Thank you, Grandma! It's a dog.").waitFor();
    await page.getByText("So klingt es natürlicher").waitFor();
    await page.getByRole("button", { name: "Merken" }).click();
    await page.getByRole("button", { name: /paw/ }).click();
    await page.getByRole("button", { name: "Übersetzung" }).last().click();
    await page.getByText("Danke, Oma! Es ist ein Hund.").waitFor();
    const [call] = await calls(page);
    assert.match(call.input[0].content, /Situation: Lily is on a video call/); assert.match(call.input[0].content, /Look at my drawing/);
    assert.match(call.input.at(-1).content, /^i like the your picture/);
    await page.getByText("2 gemerkt: in die App übernehmen").waitFor();
    await page.getByRole("button", { name: "Gespräch beenden" }).click();
    const back = page.getByRole("link", { name: "Zurück zur App" });
    assert.match(await back.getAttribute("href"), /^https:\/\/gregor915\.github\.io\/englisch-lernen\/#merken\//);
    const hash = await localHash(back);
    // dasselbe Handy, nächster Tab: die App
    const app = await page.context().newPage();
    await app.addInitScript((s) => { if (!localStorage.getItem("englisch-app.v1")) localStorage.setItem("englisch-app.v1", JSON.stringify(s)); }, onboarded());
    await app.goto(url + hash);
    await app.getByText("1 Satz gesprochen").waitFor(); await app.getByText("I like your picture.").waitFor();
    await app.getByRole("link", { name: "Übernehmen" }).click();
    await app.waitForURL(/#sprechen\/meine$/); await app.getByText("I like your picture.").waitFor();
    const st = await readState(app);
    assert.equal(st.custom[0].de, "Mir gefällt dein Bild."); assert.equal(st.customWords[0].en, "paw");
    assert.equal(st.mistakes.g11, 1); assert.equal(st.stats.spokenTotal, 1);
    await app.goto(url + hash); await app.getByText("Schon übernommen").waitFor();
  } finally { await browser.close(); }
});

test("Rollenspiel endet nach sechs Beiträgen", async () => {
  const { browser, page } = await openPartner({ speech: Array(6).fill(["hello"]), ai: Array(6).fill(0).map((_, i) => turn({ reply: `Answer ${i + 1}` })), hash: "#rolle-food-r1-l2" });
  try {
    for (let i = 1; i <= 6; i++) { await mic(page).click(); await page.getByText(`Answer ${i}`).waitFor(); }
    await page.getByText("Fertig.", { exact: true }).waitFor();
    assert.equal(await mic(page).count(), 0);
    await page.getByRole("link", { name: "Noch ein Gespräch" }).click();
    await page.getByText("Mit wem möchtest du heute reden?").waitFor();
  } finally { await browser.close(); }
});

test("nicht angemeldet → Hinweis, Satz geht nicht verloren", async () => {
  const { browser, page } = await openPartner({ speech: [["hello lily"]], ai: null, hash: "#plaudern-lily-l1" });
  try {
    await mic(page).click();
    await page.getByText("melde dich mit deinem Claude-Konto an").waitFor();
    assert.equal(await mic(page).isEnabled(), true);
    await page.getByRole("button", { name: "Noch einmal senden" }).waitFor();
  } finally { await browser.close(); }
});

test("Limit des kostenlosen Kontos erreicht", async () => {
  const { browser, page } = await openPartner({ speech: [["hello"]], ai: [{ __error: { code: "rate_limited", reason: "usage_limit" } }], hash: "#plaudern-ben-l1" });
  try { await mic(page).click(); await page.getByText("In ein paar Stunden geht es weiter").waitFor(); }
  finally { await browser.close(); }
});

test("Mikrofon gesperrt → Hinweis, wie es angeht; der Knopf bleibt, tippen geht", async () => {
  const { browser, page } = await openPartner({ speech: [{ error: "not-allowed" }], ai: [turn()], hash: "#plaudern-lily-l1" });
  try {
    await mic(page).click();
    await page.getByText("Das Mikrofon ist noch gesperrt").waitFor();
    assert.equal(await mic(page).isVisible(), true);
    await page.getByLabel("Deine Antwort:").fill("What a nice picture"); await page.keyboard.press("Enter");
    await page.getByText("Thank you, Grandma! It's a dog.").waitFor();
  } finally { await browser.close(); }
});

test("Hilfe schlägt zwei Antworten vor", async () => {
  const { browser, page } = await openPartner({ ai: [{ options: [{ en: "That's great!", de: "Das ist toll!" }, { en: "Tell me more!", de: "Erzähl mir mehr!" }] }], hash: "#plaudern-lily-l1" });
  try {
    await page.getByRole("button", { name: "Hilfe" }).click();
    await page.getByText("That's great!").waitFor(); await page.getByText("Erzähl mir mehr!").waitFor();
  } finally { await browser.close(); }
});

test("Wie sag ich …? getippt und gemerkt", async () => {
  const { browser, page } = await openPartner({ ai: [{ en: "I'm proud of you.", kid_version: "You did a super job!", note_de: "" }], hash: "#sagen-l1" });
  try {
    await page.getByLabel("Was möchtest du sagen?").fill("Ich bin stolz auf dich"); await page.keyboard.press("Enter");
    await page.getByText("I'm proud of you.").waitFor(); await page.getByText("You did a super job!").waitFor();
    await page.getByRole("button", { name: "Merken" }).first().click();
    await page.getByRole("link", { name: "1 gemerkt: in die App übernehmen" }).waitFor();
  } finally { await browser.close(); }
});

test("neue Sätze und neue Übungen für die App", async () => {
  const { browser, page, url } = await openPartner({ hash: "#saetze-call-l1", ai: [
    { phrases: [{ en: "Look at the camera!", de: "Schau in die Kamera!" }] },
    { text_de: "Einfach gesagt: am, is, are.", examples: [{ en: "I am happy.", de: "Ich bin froh." }] },
    { exercises: [{ type: "say", de: "Ich bin müde heute.", en: "I'm tired today." }, { type: "transform", instructionDe: "x" }] }] });
  try {
    await page.getByRole("button", { name: "Neue Sätze ausdenken" }).click();
    await page.getByText("Look at the camera!").waitFor();
    const phrases = await localHash(page.getByRole("link", { name: "In die App übernehmen", exact: true }));
    await page.evaluate(() => { location.hash = "#erklaeren-g01-l1"; });
    await page.getByRole("button", { name: "Erklär es mir einfacher" }).click(); await page.getByText("Einfach gesagt: am, is, are.").waitFor();
    await page.evaluate(() => { location.hash = "#uebungen-g01-l1"; });
    await page.getByRole("button", { name: "Neue Übungen ausdenken" }).click(); await page.getByText("1 neue Übung ist fertig").waitFor(); // unvollständige verworfen
    const app = await page.context().newPage();
    await app.addInitScript((s) => { if (!localStorage.getItem("englisch-app.v1")) localStorage.setItem("englisch-app.v1", JSON.stringify(s)); }, onboarded());
    await app.goto(url + phrases); await app.getByText("1 Satz zum Thema „Videoanruf“").waitFor();
    await app.getByRole("link", { name: "Übernehmen" }).click(); await app.waitForURL(/#sprechen\/thema\/call$/); await app.getByText("Look at the camera!").waitFor();
  } finally { await browser.close(); }
});

test("Gleich Videoanruf: fünf Sätze, dann die Mission", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#anruf" });
  try {
    await page.getByText("1 / 5").waitFor();
    for (let i = 0; i < 5; i++) {
      const en = await page.locator("[data-target-en]").getAttribute("data-target-en");
      await page.evaluate((t) => window.__speechQueue.push([t]), en);
      await mic(page).click(); await page.getByText(/^(Richtig\.|Das kannst du schon\.)$/).waitFor(); await page.getByRole("button", { name: "Weiter" }).click();
    }
    await page.getByText("Aufgewärmt").waitFor(); await page.getByText("Satz für den nächsten Anruf").waitFor();
  } finally { await browser.close(); }
});

test("Mikrofon bleibt im langen Gespräch sichtbar", async () => {
  const { browser, page } = await openPartner({ speech: Array(5).fill(["hello"]), ai: Array(5).fill(0).map((_, i) => turn({ reply: `Answer ${i + 1}`, better: "Hello there, Lily!", tip_de: "Tipp" })), hash: "#plaudern-ben-l1" });
  try {
    for (let i = 1; i <= 5; i++) {
      await page.waitForTimeout(100);
      const ok = await page.evaluate(() => { const m = document.querySelector(".mic-circle").getBoundingClientRect(); return m.top >= 0 && m.bottom <= innerHeight; });
      assert.ok(ok, `vor Beitrag ${i}`);
      await mic(page).click(); await page.getByText(`Answer ${i}`).waitFor();
    }
    const last = await page.evaluate(() => { const b = [...document.querySelectorAll(".bubble.them")].at(-1).getBoundingClientRect(), c = document.querySelector(".chat-controls").getBoundingClientRect(); return b.bottom <= c.top + 1; });
    assert.ok(last, "letzte Antwort nicht verdeckt");
  } finally { await browser.close(); }
});

test("während die Figur überlegt, ist das Mikrofon aus", async () => {
  const { browser, page } = await openPartner({ speech: [["hello"]], ai: [turn({ __delay: 500, reply: "Hi there!" })], hash: "#plaudern-ben-l1" });
  try {
    await mic(page).click(); await page.getByText("Ben überlegt").waitFor();
    assert.equal(await mic(page).isDisabled(), true);
    await page.getByText("Hi there!").waitFor(); assert.equal(await mic(page).isEnabled(), true);
  } finally { await browser.close(); }
});

test("App: Rollenspiel öffnet die Claude-Seite, Sprachmodus als zweiter Weg", async () => {
  const { browser, page } = await openApp({ state: onboarded(), hash: "#chat/waitress/restaurant-r1" });
  try {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const start = page.getByRole("link", { name: "Mit Kim sprechen" });
    assert.match(await start.getAttribute("href"), /^https:\/\/claude\.ai\/.+#rolle-restaurant-r1-l1$/); assert.equal(await start.getAttribute("target"), "_blank");
    await page.getByText("Lieber reden wie am Telefon?").click();
    await page.getByRole("button", { name: "Text kopieren" }).click(); await page.getByText("Kopiert.").waitFor();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /English conversation partner/);
    await page.getByRole("button", { name: "Ist eingerichtet" }).click();
    await page.getByLabel("Liste von Claude").fill("Well done!\n- I'd like to return it. = Ich möchte es zurückgeben.\nThat was fun. = Das hat Spaß gemacht.");
    await page.getByRole("button", { name: "Übernehmen", exact: true }).click();
    await page.getByText("2 Sätze sind übernommen").waitFor();
    assert.deepEqual((await readState(page)).custom.map((c) => c.en), ["I'd like to return it.", "That was fun."]);
  } finally { await browser.close(); }
});

test("kein seitliches Scrollen auf der Claude-Seite bei 360 px", async () => {
  const { browser, page } = await openPartner({ viewport: { width: 360, height: 640 } });
  try {
    for (const hash of ["#start-l1", "#plaudern-lily-l1", "#sagen-l1", "#saetze-call-l1", "#uebungen-g01-l1"]) {
      await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(100);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360), hash);
    }
  } finally { await browser.close(); }
});

test("Von der Übersicht der Claude-Seite führt ein Knopf zurück in die App", async () => {
  const { browser, page } = await openPartner({ hash: "#start-l1" });
  try {
    assert.equal(await page.getByRole("link", { name: "Zurück zur App" }).getAttribute("href"), "https://gregor915.github.io/englisch-lernen/");
    assert.equal(await page.getByRole("link", { name: "Zur App", exact: true }).getAttribute("href"), "https://gregor915.github.io/englisch-lernen/");
    await page.getByRole("link", { name: /Lily/ }).click();
    await page.getByRole("link", { name: "Zur Übersicht" }).click(); await page.getByText("Mit wem möchtest du heute reden?").waitFor();
  } finally { await browser.close(); }
});

test("Claude-Seite: spricht mit der Claude-Stimme, wo es sie gibt, sonst mit dem Handy", async () => {
  const run = async (tts) => {
    const { browser, page } = await openPartner({ hash: "#plaudern-lily-l1", tts });
    try { await page.getByText("Guess what I did today!").waitFor(); await page.waitForTimeout(400); return await page.evaluate(() => ({ tts: window.__tts.filter((x) => x.text), phone: window.__spoken })); } finally { await browser.close(); }
  };
  const good = await run(true);
  assert.equal(good.tts.length, 1); assert.equal(good.tts[0].language, "en-US"); assert.ok(good.tts[0].voice); assert.deepEqual(good.phone, []);
  assert.equal((await run("unavailable")).phone.length, 1);
  assert.deepEqual((await run("not_granted")).phone, [], "wer das Vorlesen abgeschaltet hat, hört nichts");
  assert.equal((await run(null)).phone.length, 1);
});
test("In der Claude-App gesperrt → Weg zu Chrome steht da, tippen geht", async () => {
  const { browser, page } = await openPartner({ ai: [turn()], hash: "#plaudern-lily-l1", noMic: true });
  try { await page.getByText("öffne es in Chrome").waitFor(); assert.equal(await mic(page).isVisible(), false); await page.getByLabel("Deine Antwort:").waitFor(); }
  finally { await browser.close(); }
});
