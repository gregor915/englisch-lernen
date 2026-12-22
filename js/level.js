// Schwierigkeit je Bereich in fünf Stufen: Einstufung, passende Auswahl neuer Inhalte, Mitwachsen beim Üben.
export const LEVEL_AREAS = ["listen", "vocab", "grammar", "speak"];
export const AREA_TITLES = { listen: "Hören", vocab: "Wörter", grammar: "Grammatik", speak: "Sprechen" };
export const STEPS = 5;
export const LEVEL_NAMES = ["", "Einstieg", "Basis", "Mittel", "Sicher", "Profi"];
export const TASKS_PER_AREA = 4;
const START = 2; // ohne Einstufung

const clamp = (n, max = STEPS) => Math.min(max, Math.max(1, n));

export const emptyLevel = () => ({ listen: START, vocab: START, grammar: START, speak: START, steps: STEPS, lessonsFrom: START, weak: [], date: "", recent: {} });
export const levelOf = (state, area) => state.level?.[area] || START;

// Inhalte gibt es in drei Mischungen: 1 Basis zuerst · 2 gemischt · 3 Aufbau zuerst.
const BAND = [1, 1, 1, 2, 3, 3];
export const bandOf = (state, area) => BAND[levelOf(state, area)];

// Früher gab es drei Stufen (0 = noch keine).
export const fromThreeSteps = (n) => [START, 2, 3, 4][n] ?? START;

/* ---------- Test ---------- */

// Treppe: richtig → schwerer, sonst leichter. Los geht es in der Mitte.
export function nextDifficulty(answers) {
  const last = answers.at(-1);
  return last ? clamp(last.difficulty + (last.ok ? 1 : -1), 3) : 2;
}

// Jede Antwort zeigt auf „etwas darüber“ oder „etwas darunter“; der Schnitt ergibt die Stufe.
// Im Zweifel die leichtere, und nach oben bleibt immer Luft: „Profi“ wird man beim Üben.
export function estimate(answers) {
  if (!answers.length) return 1;
  const mean = answers.reduce((n, a) => n + a.difficulty + (a.ok ? 0.5 : -0.5), 0) / answers.length;
  return mean < 1.25 ? 1 : mean < 2 ? 2 : mean <= 2.75 ? 3 : 4;
}

// Was sich nach der Einstufung ändert. Sprechen bleibt immer der Schwerpunkt.
export function recommend(level) {
  const size = (area, other) => (level[area] < level[other] ? 3 : level[area] > level[other] ? 1 : 2);
  return { focus: { speak: 3, vocab: size("vocab", "grammar"), grammar: size("grammar", "vocab") }, voiceRate: level.listen >= 4 ? "normal" : "slow" };
}

export function applyPlacement(state, { levels, weak = [] }, today) {
  state.level = { ...emptyLevel(), ...levels, lessonsFrom: levels.grammar, weak, date: today };
  const { focus, voiceRate } = recommend(levels);
  state.settings.focus = focus;
  state.settings.voiceRate = voiceRate;
}

/* ---------- Inhalte ---------- */

// Reihenfolge für Neues: Basis zuerst · gemischt · Aufbau zuerst. Eigenes (Stufe 0) kommt immer vorn.
export function sortForLevel(items, level) {
  const at = (n) => items.filter((x) => (x.level ?? 1) === n);
  const own = items.filter((x) => (x.level ?? 1) < 1 || (x.level ?? 1) > 2);
  const basis = at(1), aufbau = at(2);
  if (level >= 3) return [...own, ...aufbau, ...basis];
  if (level < 2) return [...own, ...basis, ...aufbau];
  const mixed = [];
  for (let i = 0; i < Math.max(basis.length, aufbau.length); i++) mixed.push(...[basis[i], aufbau[i]].filter(Boolean));
  return [...own, ...mixed];
}

const LESSON_START = { 2: "g07", 3: "g16" }; // je Mischung

// Wer sich beim Üben hocharbeitet, überspringt nichts: `lessonsFrom` ändern nur die Einstufung und die eigene Wahl.
// Nächste Lektion: erst Lücken aus der Einstufung, dann ab der passenden Stelle, zuletzt das Übersprungene.
export function nextLesson(state, lessons) {
  const open = lessons.filter((l) => !state.grammar[l.id]?.done);
  const gap = open.find((l) => state.level?.weak?.includes(l.id));
  const start = lessons.findIndex((l) => l.id === LESSON_START[BAND[state.level?.lessonsFrom ?? START]]);
  return gap ?? open.find((l) => lessons.indexOf(l) >= start) ?? open[0];
}

/* ---------- Aufgaben ---------- */

// Wie streng gesprochene Sätze gezählt werden: Anteil der Wörter, die stimmen müssen.
export const strictness = (area, step) => (area === "grammar" ? [0, 0.8, 0.9, 0.9, 0.9, 0.9] : [0, 0.7, 0.8, 0.8, 0.85, 0.9])[step];

// Wiederholen: welche Aufgaben sich abwechseln. say: selbst übersetzen · repeat: nachsprechen · hear: nur hören · sentence: Wort im ganzen Satz.
export const REVIEW_KINDS = {
  speak: [null, ["say", "repeat", "say", "hear"], ["say", "repeat", "say", "hear"], ["say", "hear", "say", "repeat"], ["say", "hear"], ["say", "hear"]],
  vocab: [null, ["say", "repeat"], ["say", "repeat"], ["say", "say", "sentence"], ["say", "sentence"], ["sentence"]],
};

// Starthilfe: von jedem Wort der erste Buchstabe.
export const hintFor = (en) => en.replace(/[\p{L}\d'’]+/gu, (w) => [...w].map((c, i) => (i === 0 || /['’]/.test(c) ? c : "_")).join(""));

/* ---------- Mitwachsen ---------- */

const NEED = [0, 8, 10, 12, 15]; // so viele gute Antworten hebt die Stufe, oben braucht es mehr
const WINDOW = NEED.map((n) => Math.ceil(n * 1.25)); // so viele Versuche zählen dafür
const LAST = 10, SLIPS = 6; // 6 von 10 daneben: eine Stufe leichter

export const growsAlong = (state) => state.settings.autoLevel !== false;

// Wie weit es bis zur nächsten Stufe ist; auf der obersten null.
export function growth(state, area) {
  const need = NEED[levelOf(state, area)];
  if (!need) return null;
  return { good: Math.min(need, (state.level.recent[area] ?? []).reduce((a, b) => a + b, 0)), need };
}

export function setLevel(state, area, step) {
  state.level[area] = clamp(step);
  state.level.recent[area] = [];
}

// Selbst gewählt: Bei der Grammatik geht es dann auch mit den passenden Lektionen weiter.
export function chooseLevel(state, area, step) {
  setLevel(state, area, step);
  if (area === "grammar") state.level.lessonsFrom = levelOf(state, area);
}

// Zählt freie Antworten. Klappt fast alles oder kaum etwas, ändert sich die Stufe um eins; sonst 0.
export function recordOutcome(state, area, ok) {
  if (!growsAlong(state)) return 0;
  const now = levelOf(state, area);
  const list = [...(state.level.recent[area] ?? []), ok ? 1 : 0].slice(-(WINDOW[now] || LAST));
  state.level.recent[area] = list;
  const goal = growth(state, area);
  const last = list.slice(-LAST);
  const step = goal && goal.good >= goal.need ? 1 : now > 1 && last.filter((x) => !x).length >= SLIPS ? -1 : 0;
  if (step) setLevel(state, area, now + step);
  return step;
}
