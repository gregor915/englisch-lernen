// Verbindung zwischen App und Claude-Seite: Adressen hin, „Päckchen“ mit Gemerktem zurück.
import { CONTENT, lessonById, roleplayById, topicById } from "./content.js";
import { addCustomPhrase, addCustomWord } from "./custom.js";
import { addExtraExercises, cleanExercises } from "./lessons.js";
import { recordMistake, recordSpoken } from "./progress.js";

export const APP_URL = "https://gregor915.github.io/englisch-lernen/";
export const CLAUDE_URL = "https://claude.ai/artifact/3yjnniVQBZTr8eqNnaNhyP";

const KNOWN = {
  rolle: (id) => !!roleplayById(id),
  plaudern: (id) => Object.hasOwn(CONTENT.personas, id) && !CONTENT.personas[id].sceneOnly,
  saetze: (id) => !!topicById(id),
  erklaeren: (id) => !!lessonById(id),
  uebungen: (id) => !!lessonById(id),
};

// claude.ai reicht nur einfache Namen (Buchstaben, Ziffern, Bindestrich) an die Seite weiter.
export const partnerHash = (kind, id, level = 1) => (id ? `#${kind}-${id}-l${level}` : `#${kind}-l${level}`);
export const claudeLink = (kind, id, level) => CLAUDE_URL + partnerHash(kind, id, level);

export function parsePartnerHash(hash) {
  const m = /^#?([a-z]+)(?:-(.+))?-l([1-4])$/.exec(String(hash ?? ""));
  if (!m) return { kind: "start", id: "", level: 1 };
  const [, kind, id = "", level] = m;
  if (kind === "sagen" && !id) return { kind, id, level: Number(level) };
  return KNOWN[kind]?.(id) ? { kind, id, level: Number(level) } : { kind: "start", id: "", level: Number(level) };
}

/* ---------- Päckchen ---------- */

export function emptyParcel(id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`) {
  return { id, phrases: [], words: [], mistakes: {}, exercises: {}, spoken: 0 };
}

export const isEmptyParcel = (p) => !p.phrases.length && !p.words.length && !p.spoken && !Object.keys(p.mistakes).length && !Object.keys(p.exercises).length;

export function encodeParcel(parcel) {
  const bytes = new TextEncoder().encode(JSON.stringify(parcel));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export const parcelLink = (parcel) => `${APP_URL}#merken/${encodeParcel(parcel)}`;

const list = (v) => (Array.isArray(v) ? v.slice(0, 60) : []);
const entries = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.entries(v) : []);
const text = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 300;
const count = (v, max) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.round(v)) : 0);

// Der Link kann von überall kommen: nur übernehmen, was genau passt.
export function decodeParcel(code) {
  let raw;
  try {
    const bin = atob(String(code).replaceAll("-", "+").replaceAll("_", "/"));
    raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch { return null; }
  if (!raw || typeof raw !== "object" || !text(raw.id)) return null;
  const parcel = emptyParcel(raw.id);
  parcel.phrases = list(raw.phrases).filter((p) => text(p?.en) && text(p?.de)).map(({ en, de, topic }) => ({ en, de, ...(topicById(topic) ? { topic } : {}) }));
  parcel.words = list(raw.words).filter((w) => text(w?.en) && text(w?.de)).map(({ en, de }) => ({ en, de }));
  for (const [id, n] of entries(raw.mistakes)) if (lessonById(id) && count(n, 20)) parcel.mistakes[id] = count(n, 20);
  for (const [id, v] of entries(raw.exercises)) { const ok = lessonById(id) ? cleanExercises(list(v)) : []; if (ok.length) parcel.exercises[id] = ok; }
  parcel.spoken = count(raw.spoken, 200);
  return parcel;
}

// Liefert false, wenn das Päckchen schon einmal übernommen wurde.
export function applyParcel(state, parcel, content, today) {
  if (state.parcels.includes(parcel.id)) return false;
  state.parcels = [...state.parcels, parcel.id].slice(-50);
  for (const p of parcel.phrases) addCustomPhrase(state, { ...p, source: "ai" }, content);
  for (const w of parcel.words) addCustomWord(state, w, content);
  for (const [id, n] of Object.entries(parcel.mistakes)) for (let i = 0; i < n; i++) recordMistake(state, id);
  for (const [id, ex] of Object.entries(parcel.exercises)) addExtraExercises(state, lessonById(id), ex);
  if (parcel.spoken) recordSpoken(state, today, parcel.spoken);
  return true;
}
