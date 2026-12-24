// Test-Helfer: statischer Server, Pixel-7-Browser, Fake-Spracherkennung, Fake-Claude-Konto.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { defaultState } from "../../js/storage.js";
import { buildPartner } from "../../tools/build-partner.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".wasm": "application/wasm" };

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

// Die Aussprachepr00fcfung in den 00dcbungen ist hier aus, sonst wechselt mitten im Test das Ohr. Eigene Tests: pronounce.test.mjs
export function onboarded({ sounds = false } = {}) { const s = defaultState(); s.settings.onboarded = true; s.settings.sounds = sounds; return s; }

// Wird vor jedem Seitenstart im Browser ausgeführt.
function installMocks() {
  window.__speechQueue = window.__speechQueue ?? [];
  window.__spoken = [];
  class FakeRecognition {
    constructor() { this.lang = "en-US"; this.onresult = null; this.onerror = null; this.onend = null; }
    start() {
      setTimeout(() => {
        if (window.__speechHold) { // Nutzerin spricht noch, erste Wörter kommen schon an
          if (typeof window.__speechHold === "string") this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: window.__speechHold, confidence: 0.5 }], { isFinal: false })] });
          return;
        }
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
    speak(u) { window.__spoken.push(u.text); u.onstart?.(); setTimeout(() => u.onend?.(), window.__speakMs ?? 10); },
  };
  Object.defineProperty(window, "speechSynthesis", { value: fakeSynth, configurable: true });
}

async function openPage({ state, speech, viewport, path, init, arg, calm }) {
  const url = await startServer();
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices["Pixel 7"], ...(viewport ? { viewport } : {}), ...(calm ? { reducedMotion: "reduce" } : {}) });
  await context.addInitScript(installMocks);
  await context.addInitScript(({ speech }) => { window.__speechQueue = speech; }, { speech });
  if (state) await context.addInitScript(({ s }) => { if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("englisch-app.v1", JSON.stringify(s)); sessionStorage.setItem("__seeded", "1"); } }, { s: state });
  if (init) await context.addInitScript(init, arg);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.error("PAGE ERROR:", e.message));
  await page.goto(url + path);
  return { browser, page, url };
}

export const openApp = ({ state, speech = [], hash = "", viewport, calm } = {}) => openPage({ state, speech, viewport, calm, path: hash });

// Die Claude-Seite, wie sie auf claude.ai läuft. `ai`: Antworten der Reihe nach, { __error } für Fehler; null = nicht angemeldet.
let built = null;
// `tts`: Claude-Stimme, wie nur das Konto der Seite sie bekommt; Zeichenkette = Fehlercode.
export async function openPartner({ hash = "", speech = [], ai = [], viewport, tts = null, noMic = false } = {}) {
  await (built ??= buildPartner());
  return openPage({ speech, viewport, path: `dist/partner.html${hash}`, arg: { ai, tts, noMic }, init: ({ ai, tts, noMic }) => {
    if (noMic) { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; }
    window.__calls = [];
    const json = async (input, options) => {
      window.__calls.push({ input, options });
      const next = ai.shift() ?? {};
      if (next.__delay) { await new Promise((r) => setTimeout(r, next.__delay)); delete next.__delay; }
      if (next.__error) throw next.__error;
      return next;
    };
    window.__tts = [];
    const claudeVoice = { active: () => false, stop: async () => { window.__tts.push("stop"); }, onPosition: () => () => {}, speak: async (text, o) => { window.__tts.push({ text, ...o }); if (typeof tts === "string") throw { code: tts }; } };
    window.claude = { use: async (name) => (name === "tts" && tts ? claudeVoice : name === "sample" && ai ? Object.assign(() => {}, { json }) : null) };
  } });
}
export const calls = (page) => page.evaluate(() => window.__calls);

export async function readState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("englisch-app.v1")));
}
