// Spracherkennung (Web Speech API) und Vorlesen (Aufnahmen, sonst Handystimme).
import { clipUrl } from "./clips.js";
import { PERSONAS } from "../data/personas.js";

export class SpeechError extends Error {
  constructor(code) { super(code); this.name = "SpeechError"; this.code = code; }
}

// Meldet, wann eine Stimme zu hören ist: „start“ mit Text und Fortschritt (0–1), „end“ danach.
export const voice = new EventTarget();
const announce = (text, progress) => voice.dispatchEvent(new CustomEvent("start", { detail: { text, progress } }));
const silence = () => voice.dispatchEvent(new Event("end"));

const Recognition = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
let current = null;

export function recognitionAvailable() {
  return !!Recognition();
}

const ERROR_CODES = { "not-allowed": "not-allowed", "service-not-allowed": "not-allowed", "audio-capture": "not-allowed", "no-speech": "no-speech", network: "network", aborted: "interrupted" }; // „interrupted“: vom Browser abgebrochen, „aborted“: von uns

const MAX_LISTEN = 15000; // danach selbst beenden
const PATIENCE = 5000; // so lange wartet das Mikrofon nach einem halben Satz auf den Rest
const GRACE = 2500; // so lange darf die Erkennung zum Auswerten brauchen
const AFTER_SPEECH = 3000; // so lange nach dem letzten Wort muss sie von selbst fertig sein
const DEAD = 4000; // springt sie bis dahin nicht an, hängt sie

// `more(text)`: Klingt das Gehörte unfertig? Dann hört die App nach einer Denkpause noch einmal hin. Die Erkennung selbst
// hört auf Android schon nach kurzer Stille auf.
export async function listen({ lang = "en-US", onPartial, max = MAX_LISTEN, more, parts = 3 } = {}) {
  const until = Date.now() + max;
  let said = null, stopped = false, retried = false;
  const join = (alts) => (said ? alts.map((x) => joinText(said[0], x)) : alts);
  for (let part = 1; ; part++) {
    const left = said ? Math.min(PATIENCE, until - Date.now()) : max;
    try { said = join(await listenOnce({ lang, max: left, onPartial: onPartial && ((text) => onPartial(join([text])[0])), onStop: () => { stopped = true; } })); }
    catch (err) {
      if (err.code === "aborted") throw err;
      if (said) return said;
      if (err.code !== "interrupted" || retried || stopped) throw err;
      retried = true; part--; // war das Mikrofon noch belegt? Kurz warten und noch einmal
      await breather(() => { stopped = true; });
      if (stopped) throw new SpeechError("no-speech");
      continue;
    }
    if (stopped || part >= parts || until - Date.now() < 1500 || !more?.(said[0])) return said;
    onPartial?.(said[0]);
  }
}

// Kurze Pause, in der Beenden und Abbrechen weiter gelten
function breather(onStop) {
  return new Promise((resolve, reject) => {
    const wait = setTimeout(() => { if (current === gap) current = null; resolve(); }, 250);
    const end = (fn) => { clearTimeout(wait); if (current === gap) current = null; fn(); };
    const gap = { stop: () => { onStop(); end(resolve); }, abort: () => end(() => reject(new SpeechError("aborted"))) };
    current = gap;
  });
}

function listenOnce({ lang, onPartial, max, onStop }) {
  return new Promise((resolve, reject) => {
    const R = Recognition();
    if (!R) { reject(new SpeechError("unsupported")); return; }
    abortListening();
    const rec = new R();
    let segments = []; // Endergebnisse, je Abschnitt eine Liste von Alternativen
    let partial = "";
    let settled = false;
    let timer = null, dead = null, voiced = false;

    const finish = (fn) => { if (settled) return; settled = true; clearTimeout(timer); clearTimeout(dead); if (current === session) current = null; fn(); };
    const heard = () => {
      if (segments.length) {
        const rest = segments.slice(1).map((s) => s[0]);
        return segments[0].map((first) => rest.reduce(joinText, first));
      }
      return partial.trim() ? [partial.trim()] : null;
    };
    const conclude = () => { const alts = heard(); finish(() => (alts ? resolve(alts) : reject(new SpeechError(voiced ? "unclear" : "no-speech")))); };
    // Manche Geräte melden das Ende nie: nach kurzer Frist selbst abschließen.
    const stop = () => {
      if (settled) return;
      clearTimeout(timer);
      timer = setTimeout(() => { quiet(() => rec.abort()); conclude(); }, GRACE);
      quiet(() => rec.stop());
    };
    const abort = () => { finish(() => reject(new SpeechError("aborted"))); quiet(() => rec.abort()); };
    const session = { stop: () => { onStop(); stop(); }, abort };

    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    rec.onstart = rec.onaudiostart = () => clearTimeout(dead);
    rec.onspeechstart = () => { voiced = true; onPartial?.(""); };
    rec.onspeechend = () => { if (settled) return; clearTimeout(timer); timer = setTimeout(stop, AFTER_SPEECH); };
    rec.onresult = (event) => {
      const finals = [];
      for (const result of Array.from(event.results)) {
        const alts = Array.from(result, (r) => r.transcript.trim()).filter(Boolean);
        if (!alts.length) continue;
        if (result.isFinal) finals.push(alts);
        else { partial = alts[0]; onPartial?.(partial); }
      }
      if (finals.length) segments = finals;
    };
    rec.onerror = (event) => {
      if (heard()) { conclude(); return; } // was ankam, zählt
      if (event.error === "no-speech" && voiced) { conclude(); return; }
      finish(() => reject(new SpeechError(ERROR_CODES[event.error] ?? "other")));
    };
    rec.onend = conclude;
    current = session;
    timer = setTimeout(stop, max);
    // Nur wenn das Mikrofon schon erlaubt ist, sonst wartet vielleicht noch die Frage des Browsers.
    globalThis.navigator?.permissions?.query?.({ name: "microphone" }).then((p) => { if (p.state === "granted" && !settled) dead = setTimeout(() => { finish(() => reject(new SpeechError("interrupted"))); quiet(() => rec.abort()); }, DEAD); }, () => {});
    try { rec.start(); } catch { finish(() => reject(new SpeechError("other"))); }
  });
}

const quiet = (fn) => { try { fn(); } catch { /* Erkennung war schon beendet */ } };

// Android wiederholt manchmal den bisherigen Text im nächsten Abschnitt.
function joinText(a, b) {
  const la = a.toLowerCase(), lb = b.toLowerCase();
  if (lb.startsWith(la)) return b;
  if (la.endsWith(lb)) return a;
  return `${a} ${b}`;
}

// Beenden und auswerten, was bisher gehört wurde.
export function stopListening() {
  current?.stop();
}

// Abbrechen und verwerfen.
export function abortListening() {
  current?.abort();
}

// Die beste Stimme des Geräts: erst die Sprache, dann das Land, dann der Klang.
const TINNY = /david|zira|mark|espeak|eloquence|speech\.synthesis\.voice|\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i; // Windows alt, Apple-Spaßstimmen
const quality = (v) => { const id = `${v.name ?? ""} ${v.voiceURI ?? ""}`; return TINNY.test(id) ? 0 : /natural|neural|premium|enhanced|siri/i.test(id) ? 3 : /google|samantha|ava|allison|evan|nathan|joelle|zoe/i.test(id) ? 2 : 1; };
const LIKE = { // Namen, an denen man die Stimme erkennt
  child: /\bana\b/i,
  male: /\b(male|guy|andrew|brian|christopher|eric|roger|steffan|davis|tony|evan|nathan|aaron|tom)\b/i,
  female: /\b(female|aria|jenny|michelle|emma|ava|samantha|allison|joelle|zoe|susan|google us english)\b/i,
};
export function bestVoice(voices, lang, like) {
  const code = (v) => (v.lang ?? "").replace("_", "-");
  const score = (v) => (code(v) === lang ? 10 : 0) + quality(v) + (quality(v) && LIKE[like]?.test(v.name ?? "") ? 4 : 0) - (like !== "child" && LIKE.child.test(v.name ?? "") ? 2 : 0);
  return voices.filter((v) => code(v).slice(0, 2) === lang.slice(0, 2)).sort((a, b) => score(b) - score(a))[0];
}

// Browser laden ihre Stimmen erst nach. Der erste Satz wartet kurz darauf, sonst spricht irgendeine.
let waited = false;
const deviceVoices = () => globalThis.speechSynthesis?.getVoices?.() ?? [];
deviceVoices();
async function voicesLoaded() {
  const synth = globalThis.speechSynthesis;
  if (waited || !synth?.addEventListener || deviceVoices().length) return;
  await new Promise((resolve) => { synth.addEventListener("voiceschanged", resolve, { once: true }); setTimeout(resolve, 1000); });
  waited = true;
}

// Auf der Claude-Seite: eine bessere Stimme als die des Handys. say() liefert false, wenn das Handy einspringen soll.
let engine = null;
export const useVoiceEngine = (e) => { engine = e; };

// Liest vor: feste Texte als Aufnahme, alles andere mit der Stimme des Handys.
// `who`: Figur mit eigener Aufnahme (siehe data/personas.js).
export function speak(text, { rate = 1, lang = "en-US", who } = {}) {
  if (!text) return Promise.resolve();
  abortListening(); // nie in das offene Mikrofon sprechen
  stopSpeaking();
  const url = lang === "en-US" && globalThis.Audio ? clipUrl(text, who) : null;
  const mine = ++turn;
  const device = () => synthesize(text, { rate, lang, like: PERSONAS[who]?.voice });
  const kidHere = () => PERSONAS[who]?.voice === "child" && LIKE.child.test(bestVoice(deviceVoices(), lang, "child")?.name ?? ""); // echte Kinderstimme geht vor
  const better = async () => { const ok = await engine.say(text, { rate, who, onStart: (progress) => { if (mine === turn) announce(text, progress); } }); if (!ok && mine === turn) await device(); };
  const spoken = url ? playClip(text, url, rate).catch(device) : engine && lang === "en-US" && !(kidHere() && !engine.off) ? better() : device();
  return spoken.finally(() => { if (mine === turn) silence(); });
}

// Holt Aufnahmen vorab, eine nach der anderen, damit beim Reden keine Pause entsteht.
export async function preload(lines) {
  for (const { text, who } of lines) {
    const url = text && clipUrl(text, who);
    if (url) try { await (await fetch(url, { priority: "low" })).arrayBuffer(); } catch { return; }
  }
}

let clip = null;
let turn = 0; // nur die letzte Stimme meldet ihr Ende

function playClip(text, url, rate) {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    clip = { audio, resolve };
    audio.preservesPitch = true;
    audio.playbackRate = rate >= 1 ? 1 : rate >= 0.7 ? 0.85 : 0.65; // die Aufnahmen sind schon deutlich gesprochen
    audio.onplaying = () => { if (clip?.audio === audio) announce(text, () => (audio.duration ? audio.currentTime / audio.duration : 0)); };
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error("clip"));
    // „AbortError“ heißt: absichtlich gestoppt – dann nicht noch einmal vorlesen.
    audio.play().catch((err) => (err?.name === "AbortError" ? resolve() : reject(err)));
  });
}

async function synthesize(text, { rate, lang, like }) {
  const mine = stops;
  await voicesLoaded();
  if (mine !== stops) return; // inzwischen gestoppt
  const voices = deviceVoices(), chosen = bestVoice(voices, lang, like);
  if (voices.length && !chosen) { voice.dispatchEvent(new Event("missing")); return; } // sonst läse eine deutsche Stimme Englisch vor
  await new Promise((resolve) => {
    const synth = globalThis.speechSynthesis;
    if (!synth) { resolve(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    if (like === "child" && !LIKE.child.test(chosen?.name ?? "")) u.pitch = 1.15; // nur leicht: stärker verstellt klingt jede Stimme blechern
    if (chosen) u.voice = chosen;
    const fallback = setTimeout(resolve, 2000 + text.length * 120);
    // Handystimmen melden selten jedes Wort, darum wird die Dauer geschätzt.
    const length = 350 + (text.length * 62) / rate;
    u.onstart = () => { const t0 = performance.now(); announce(text, () => Math.min(0.999, (performance.now() - t0) / length)); };
    u.onend = u.onerror = () => { clearTimeout(fallback); resolve(); };
    synth.speak(u);
  });
}

let stops = 0;
export function stopSpeaking() {
  stops++;
  engine?.stop();
  if (clip) { const { audio, resolve } = clip; clip = null; audio.onerror = null; audio.pause(); resolve(); }
  globalThis.speechSynthesis?.cancel?.();
  silence();
}

export const rateFor = (settings) => (settings.voiceRate === "normal" ? 1 : 0.75);

const MESSAGES = {
  unsupported: "Dieses Gerät kann hier keine Sprache erkennen. Öffne die App bitte in Chrome – du kannst die Antwort auch tippen.",
  "not-allowed": "Das Mikrofon ist noch gesperrt. Tippe oben links neben der Adresse auf das kleine Zeichen und schalte es ein. Tippen geht auch.",
  "not-allowed-installed": "Das Mikrofon ist noch gesperrt. Halte das Symbol der App auf dem Startbildschirm gedrückt, tippe auf „App-Info“, dann „Berechtigungen“, und erlaube das Mikrofon. Tippen geht auch.",
  "no-speech": "Ich habe nichts gehört. Tippe nochmal auf Sprechen.",
  network: "Für die Spracherkennung braucht das Handy Internet. Bitte prüfe die Verbindung.",
  unclear: "Ich habe dich gehört, aber keine Wörter erkannt. Sprich etwas lauter und näher am Mikrofon.",
  silent: "Vom Mikrofon kommt kein Ton. Ist es stumm, oder benutzt es gerade eine andere App?",
  interrupted: "Das Mikrofon ist kurz abgebrochen. Tippe nochmal auf Sprechen.",
  aborted: "Das Zuhören wurde abgebrochen. Tippe nochmal auf Sprechen.",
  other: "Das hat nicht geklappt. Tippe nochmal auf Sprechen.",
};

export function speechErrorMessage(code) {
  if (code === "not-allowed" && globalThis.matchMedia?.("(display-mode: standalone)").matches) return MESSAGES["not-allowed-installed"];
  return MESSAGES[code] ?? MESSAGES.other;
}
