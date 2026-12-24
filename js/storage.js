// Zustand der App auf dem Handy (localStorage). Wirft nie; kaputte Daten → Standard.
import { emptyLevel, fromThreeSteps, LEVEL_AREAS, STEPS } from "./level.js";

export const STORAGE_KEY = "englisch-app.v1";
const BACKUP_PREFIX = "EA1:";

export function defaultState() {
  return {
    version: 1,
    settings: {
      focus: { speak: 3, vocab: 2, grammar: 2 },
      voiceRate: "slow",
      weeklyGoal: 4,
      autoLevel: true,
      sounds: true, // Aussprache in den Übungen mitprüfen
      autoMic: true, // im Gespräch geht das Mikrofon von selbst auf
      onboarded: false,
      freeReady: false, // Chat für den Sprachmodus eingerichtet
    },
    cards: {},
    practiceDays: [],
    grammar: {},
    custom: [],
    customWords: [],
    mistakes: {},
    suggested: {},
    mission: { week: "", index: -1, done: false },
    stats: { spokenTotal: 0, history: {} },
    extraExercises: {},
    stories: {},
    pronunciation: {},
    sounds: {}, // Ausspracheprüfung: Wortgruppe → zuletzt richtig?
    slips: {}, // Laute, die in ganzen Sätzen noch nicht passen: Fehler → wie oft zuletzt
    roleplays: {},
    parcels: [],
    level: emptyLevel(),
    scenes: {}, // Situation → { passed, plays: { Stufe: Anzahl }, last }
    theme: { week: "", scene: "", talks: 0 },
    repair: [], // Sätze aus Gesprächen, die beim nächsten Mal noch einmal drankommen
    forms: { last: "", seen: {}, used: {} },
    checks: [], // Prüfgespräche: { id, day, reached, helped, turns, wait }
  };
}

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Standardwerte als Gerüst; gespeicherte Werte gewinnen, solange der Typ passt.
function merge(base, saved) {
  if (!isPlainObject(saved)) return base;
  const out = { ...base };
  for (const [key, value] of Object.entries(saved)) {
    if (!(key in base)) { out[key] = value; continue; }
    const b = base[key];
    if (isPlainObject(b)) {
      // Leere Standard-Objekte (z. B. cards) sind Sammlungen: ganz übernehmen.
      out[key] = Object.keys(b).length === 0 ? (isPlainObject(value) ? value : b) : merge(b, value);
    } else if (Array.isArray(b)) {
      out[key] = Array.isArray(value) ? value : b;
    } else {
      out[key] = typeof value === typeof b ? value : b;
    }
  }
  return out;
}

const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isEntry = (v) => isPlainObject(v) && ["id", "en", "de"].every((k) => typeof v[k] === "string");
const pick = (obj, test) => Object.fromEntries(Object.entries(obj).filter(([, v]) => test(v)));
const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(v)));

// Ältere Stände: aus drei Stufen werden fünf.
function upgrade(saved) {
  if (!isPlainObject(saved?.level) || saved.level.steps === STEPS) return saved;
  const steps = Object.fromEntries(LEVEL_AREAS.map((a) => [a, fromThreeSteps(clamp(saved.level[a], 0, 3))]));
  return { ...saved, level: { ...saved.level, ...steps, steps: STEPS, lessonsFrom: steps.grammar } };
}

// Unsinnige Einzelwerte aussortieren, damit kein Bildschirm daran hängen bleibt.
function sanitize(state) {
  const base = defaultState().settings;
  const s = state.settings;
  for (const area of Object.keys(base.focus)) s.focus[area] = Number.isFinite(s.focus[area]) ? clamp(s.focus[area], 0, 3) : base.focus[area];
  if (!Object.keys(base.focus).some((area) => s.focus[area] > 0)) s.focus = base.focus;
  s.weeklyGoal = Number.isFinite(s.weeklyGoal) ? clamp(s.weeklyGoal, 3, 7) : base.weeklyGoal;
  if (!["slow", "normal"].includes(s.voiceRate)) s.voiceRate = base.voiceRate;
  delete s.apiKey; delete s.model; // aus älteren Fassungen
  const level = state.level;
  for (const area of LEVEL_AREAS) level[area] = Number.isFinite(level[area]) ? clamp(level[area], 1, STEPS) : emptyLevel()[area];
  level.lessonsFrom = Number.isFinite(level.lessonsFrom) ? clamp(level.lessonsFrom, 1, STEPS) : emptyLevel().lessonsFrom;
  level.weak = level.weak.filter((id) => typeof id === "string");
  delete level.recent; // aus älteren Fassungen
  level.skill = pick(level.skill, (v) => Number.isFinite(v) && v >= 0.5 && v <= STEPS + 0.5);
  for (const area of LEVEL_AREAS) if (Math.abs((level.skill[area] ?? level[area]) - level[area]) > 1) delete level.skill[area];
  level.count = pick(level.count, (v) => Number.isFinite(v) && v >= 0);
  level.trail = pick(level.trail, (v) => Array.isArray(v) && v.every((x) => isPlainObject(x) && Number.isFinite(x.skill) && Number.isFinite(x.n)));
  state.scenes = pick(state.scenes, (v) => isPlainObject(v) && Number.isFinite(v.passed) && isPlainObject(v.plays));
  state.repair = state.repair.filter((r) => isPlainObject(r) && typeof r.en === "string" && typeof r.de === "string");
  state.checks = state.checks.filter((c) => isPlainObject(c) && isDay(c.day));
  if (!isDay(level.date)) level.date = "";
  state.parcels = state.parcels.filter((id) => typeof id === "string");
  state.custom = state.custom.filter(isEntry);
  state.customWords = state.customWords.filter(isEntry);
  state.practiceDays = state.practiceDays.filter(isDay);
  state.cards = pick(state.cards, (c) => isPlainObject(c) && Number.isFinite(c.box) && isDay(c.due));
  state.grammar = pick(state.grammar, isPlainObject);
  state.stats.history = Object.fromEntries(Object.entries(state.stats.history).filter(([day, n]) => isDay(day) && Number.isFinite(n)));
  state.extraExercises = Object.fromEntries(Object.entries(state.extraExercises).filter(([, v]) => Array.isArray(v)).map(([id, v]) => [id, v.filter((e) => isPlainObject(e) && typeof e.en === "string")]));
  return state;
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return sanitize(merge(defaultState(), upgrade(JSON.parse(raw))));
  } catch {
    return defaultState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Speicher voll oder gesperrt: still weitermachen.
  }
}

export function exportBackup(state) {
  return BACKUP_PREFIX + JSON.stringify(state);
}

export function importBackup(text) {
  const t = String(text ?? "").trim();
  if (!t.startsWith(BACKUP_PREFIX)) throw new Error("invalid_backup");
  let parsed;
  try {
    parsed = JSON.parse(t.slice(BACKUP_PREFIX.length));
  } catch {
    throw new Error("invalid_backup");
  }
  if (!isPlainObject(parsed) || !isPlainObject(parsed.settings)) throw new Error("invalid_backup");
  return sanitize(merge(defaultState(), upgrade(parsed)));
}
