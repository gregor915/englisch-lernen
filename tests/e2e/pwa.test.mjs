import { test } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./helpers.mjs";

test("Manifest und Symbole", async () => {
  const url = await startServer();
  const html = await (await fetch(url)).text();
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest">/);
  const m = await (await fetch(url + "manifest.webmanifest")).json();
  assert.equal(m.name, "Englisch sprechen"); assert.equal(m.short_name, "Englisch"); assert.equal(m.display, "standalone"); assert.equal(m.start_url, "./#heute"); assert.equal(m.lang, "de");
  assert.deepEqual(m.icons.map((i) => i.sizes), ["192x192", "512x512", "512x512"]); assert.equal(m.icons[2].purpose, "maskable");
  for (const i of m.icons) { const r = await fetch(url + i.src); assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "image/png"); }
});
