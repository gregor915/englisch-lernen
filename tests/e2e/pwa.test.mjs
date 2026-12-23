import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, onboarded, startServer } from "./helpers.mjs";

test("Manifest und Symbole", async () => {
  const url = await startServer();
  const html = await (await fetch(url)).text();
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest">/);
  const m = await (await fetch(url + "manifest.webmanifest")).json();
  assert.equal(m.name, "Englisch sprechen"); assert.equal(m.short_name, "Englisch"); assert.equal(m.display, "standalone"); assert.equal(m.start_url, "./#heute"); assert.equal(m.lang, "de");
  assert.deepEqual(m.icons.map((i) => i.sizes), ["192x192", "512x512", "512x512"]); assert.equal(m.icons[2].purpose, "maskable");
  for (const i of m.icons) { const r = await fetch(url + i.src); assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "image/png"); }
});

test("sw.js ist auf dem Stand der Dateien (sonst: npm run build:sw)", async () => {
  const { serviceWorker } = await import("../../tools/build-sw.mjs"); const { readFile } = await import("node:fs/promises");
  assert.equal(await readFile(new URL("../../sw.js", import.meta.url), "utf8"), serviceWorker());
});
test("Einmal geöffnet, startet die App auch ohne Netz", async () => {
  const { browser, page, url } = await openApp({ state: onboarded(), hash: "?sw" });
  try {
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.context().setOffline(true); await page.goto(`${url}?sw#gespraeche`); await page.reload();
    await page.getByRole("heading", { name: "Unterwegs" }).waitFor();
  } finally { await browser.close(); }
});
