// Test-Helfer: statischer Server, Pixel-7-Browser, Fake-Spracherkennung, Fake-Claude.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { defaultState } from "../../js/storage.js";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".svg": "image/svg+xml" };

let server = null;
let baseUrl = "";
export async function startServer() {
  if (server) return baseUrl;
  server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    let file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
    try {
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end("not found"); }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  baseUrl = `http://127.0.0.1:${server.address().port}/`;
  server.unref();
  return baseUrl;
}

export function onboarded() { const s = defaultState(); s.settings.onboarded = true; return s; }
export function withKey() { const s = onboarded(); s.settings.apiKey = "sk-test"; return s; }

// Wird vor jedem Seitenstart im Browser ausgeführt.
function installMocks() {
  window.__speechQueue = window.__speechQueue ?? [];
  window.__spoken = [];
  class FakeRecognition {
    constructor() { this.lang = "en-US"; this.onresult = null; this.onerror = null; this.onend = null; }
    start() {
      setTimeout(() => {
        if (window.__speechHold) return; // Nutzerin spricht noch
        const next = window.__speechQueue.shift();
        if (next && !Array.isArray(next)) { this.onerror?.({ error: next.error }); this.onend?.(); return; }
        if (!next) { this.onerror?.({ error: "no-speech" }); this.onend?.(); return; }
        const result = next.map((t) => ({ transcript: t, confidence: 0.9 }));
        result.isFinal = true;
        this.onresult?.({ resultIndex: 0, results: [result] });
        this.onend?.();
      }, 30);
    }
    stop() { this.onend?.(); } abort() { window.__aborted = (window.__aborted ?? 0) + 1; this.onend?.(); }
  }
  window.SpeechRecognition = FakeRecognition;
  window.webkitSpeechRecognition = FakeRecognition;
  const fakeSynth = {
    speaking: false,
    getVoices: () => [],
    cancel() {},
    speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onend?.(), 10); },
  };
  Object.defineProperty(window, "speechSynthesis", { value: fakeSynth, configurable: true });
}

export async function openApp({ state, speech = [], ai = [], hash = "", viewport } = {}) {
  const url = await startServer();
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices["Pixel 7"], ...(viewport ? { viewport } : {}) });
  await context.addInitScript(installMocks);
  await context.addInitScript(({ speech }) => { window.__speechQueue = speech; }, { speech });
  if (state) await context.addInitScript(({ s }) => { if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("englisch-app.v1", JSON.stringify(s)); sessionStorage.setItem("__seeded", "1"); } }, { s: state });
  const queue = Array.isArray(ai) ? [...ai] : ai;
  const calls = [];
  await context.route("https://api.anthropic.com/**", async (route) => {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST, OPTIONS" };
    if (route.request().method() === "OPTIONS") { await route.fulfill({ status: 204, headers: cors }); return; }
    calls.push(JSON.parse(route.request().postData() ?? "{}"));
    if (!Array.isArray(queue)) {
      await route.fulfill({ status: queue.status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }) });
      return;
    }
    const obj = queue.shift() ?? {};
    if (obj.__delay) { await new Promise((r) => setTimeout(r, obj.__delay)); delete obj.__delay; }
    await route.fulfill({
      status: 200, headers: { ...cors, "content-type": "application/json" },
      body: JSON.stringify({ id: "msg_test", type: "message", role: "assistant", model: "claude-haiku-5-5", content: [{ type: "text", text: JSON.stringify(obj) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }),
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.error("PAGE ERROR:", e.message));
  await page.goto(url + (hash ? hash : ""));
  return { browser, page, calls };
}

export async function readState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("englisch-app.v1")));
}
