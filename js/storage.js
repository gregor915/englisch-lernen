// Zustand der App auf dem Handy (localStorage). Wirft nie; kaputte Daten → Standard.

export const STORAGE_KEY = "englisch-app.v1";
const BACKUP_PREFIX = "EA1:";
const MODELS = ["claude-haiku-5-5", "claude-opus-5-5"];

export function defaultState() {
  return {
    version: 1,
    settings: {
      focus: { speak: 3, vocab: 2, grammar: 2 },
      voiceRate: "slow",
      model: "claude-haiku-5-5",
      apiKey: "",
      weeklyGoal: 4,
      onboarded: false,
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
    roleplays: {},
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

// Unsinnige Einzelwerte aussortieren, damit kein Bildschirm daran hängen bleibt.
function sanitize(state) {
  const base = defaultState().settings;
  const s = state.settings;
  for (const area of Object.keys(base.focus)) s.focus[area] = Number.isFinite(s.focus[area]) ? clamp(s.focus[area], 0, 3) : base.focus[area];
  if (!Object.keys(base.focus).some((area) => s.focus[area] > 0)) s.focus = base.focus;
  s.weeklyGoal = Number.isFinite(s.weeklyGoal) ? clamp(s.weeklyGoal, 3, 7) : base.weeklyGoal;
  if (!["slow", "normal"].includes(s.voiceRate)) s.voiceRate = base.voiceRate;
  if (!MODELS.includes(s.model)) s.model = base.model;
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
    return sanitize(merge(defaultState(), JSON.parse(raw)));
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
  const copy = JSON.parse(JSON.stringify(state));
  if (copy.settings) copy.settings.apiKey = "";
  return BACKUP_PREFIX + JSON.stringify(copy);
}

export function importBackup(text, current) {
  const t = String(text ?? "").trim();
  if (!t.startsWith(BACKUP_PREFIX)) throw new Error("invalid_backup");
  let parsed;
  try {
    parsed = JSON.parse(t.slice(BACKUP_PREFIX.length));
  } catch {
    throw new Error("invalid_backup");
  }
  if (!isPlainObject(parsed) || !isPlainObject(parsed.settings)) throw new Error("invalid_backup");
  const state = sanitize(merge(defaultState(), parsed));
  state.settings.apiKey = current?.settings?.apiKey ?? "";
  return state;
}
