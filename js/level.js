// Schwierigkeit je Bereich in fünf Stufen: Einstufung, passende Auswahl neuer Inhalte, Mitwachsen beim Üben.
export const LEVEL_AREAS = ["listen", "vocab", "grammar", "speak"];
export const AREA_TITLES = { listen: "Hören", vocab: "Wörter", grammar: "Grammatik", speak: "Sprechen" };
export const STEPS = 5;
export const LEVEL_NAMES = ["", "Einstieg", "Basis", "Mittel", "Sicher", "Profi"];
export const TASKS_PER_AREA = 4;
const START = 2; // ohne Einstufung

const clamp = (n, max = STEPS) => Math.min(max, Math.max(1, n));

export const emptyLevel = () => ({ listen: START, vocab: START, grammar: START, speak: START, steps: STEPS, lessonsFrom: START, weak: [], date: "", skill: {}, count: {}, trail: {} });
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

// Starthilfe: von jedem Wort der erste Buchstabe.
export const hintFor = (en) => en.replace(/[\p{L}\d'’]+/gu, (w) => [...w].map((c, i) => (i === 0 || /['’]/.test(c) ? c : "_")).join(""));

/* ---------- Können ---------- */

// Unter den Stufen liegt ein feiner Wert (1 bis 5), der sich mit jeder Antwort ein kleines Stück bewegt.
// Passt die Aufgabe genau zum Können, klappt sie in acht von zehn Fällen.
export const TARGET = 0.8;
const EVEN = Math.log(TARGET / (1 - TARGET)), SLOPE = 1.1;
export const chance = (skill, difficulty) => 1 / (1 + Math.exp(-(EVEN + SLOPE * (skill - difficulty))));

export const skillOf = (state, area) => state.level?.skill?.[area] ?? levelOf(state, area);
export const growsAlong = (state) => state.settings.autoLevel !== false;

const SWITCH = 0.7; // erst wenn das Können so weit von der Stufe weg ist, wechselt sie – kein Hin und Her

// Wie weit es bis zur nächsten Stufe ist, 0 bis 1; auf der obersten null.
export function growth(state, area) {
  const step = levelOf(state, area);
  return step >= STEPS ? null : Math.min(1, Math.max(0, skillOf(state, area) - step + 1 - SWITCH));
}

export function setLevel(state, area, step) {
  state.level[area] = clamp(step);
  state.level.skill[area] = state.level[area];
}

// Selbst gewählt: Bei der Grammatik geht es dann auch mit den passenden Lektionen weiter.
export function chooseLevel(state, area, step) {
  setLevel(state, area, step);
  if (area === "grammar") state.level.lessonsFrom = levelOf(state, area);
}

// `score`: 1 gleich geschafft, 0.5 mit Tipp, 0 nicht. Leichtes zu können hebt kaum, Schweres zu können deutlich.
// Gibt zurück, ob sich die Stufe geändert hat: 1, -1 oder 0.
export function recordOutcome(state, area, score, difficulty = skillOf(state, area)) {
  if (!growsAlong(state)) return 0;
  const n = (state.level.count[area] = (state.level.count[area] ?? 0) + 1);
  const pace = Math.max(0.09, 0.4 / (1 + n / 8)); // am Anfang schneller, damit die Stufe bald passt
  const skill = Math.min(STEPS + 0.4, Math.max(0.6, skillOf(state, area) + pace * (Number(score) - chance(skillOf(state, area), difficulty))));
  state.level.skill[area] = skill;
  const now = levelOf(state, area);
  const next = skill >= now + SWITCH ? now + 1 : skill <= now - SWITCH ? now - 1 : now;
  if (clamp(next) === now) return 0;
  state.level[area] = next;
  return Math.sign(next - now);
}

/* ---------- Stillstand ---------- */

const TRAIL = 60; // so viele Wochen werden gemerkt, gut ein Jahr

// Einmal je Woche festhalten, wo sie steht.
export function noteWeek(state, week) {
  for (const area of LEVEL_AREAS) {
    const trail = state.level.trail[area] ?? [];
    if (trail.at(-1)?.week !== week) state.level.trail[area] = [...trail, { week, skill: Math.round(skillOf(state, area) * 100) / 100, n: state.level.count[area] ?? 0 }].slice(-TRAIL);
  }
}

// Drei Wochen fleißig geübt und trotzdem kaum weiter? Dann braucht es andere Übungen, nicht mehr davon.
export function stalled(state, area) {
  const trail = state.level.trail[area] ?? [];
  if (!growsAlong(state) || trail.length < 4) return false;
  const [from, to] = [trail.at(-4), trail.at(-1)];
  return to.n - from.n >= 40 && to.skill - from.skill < 0.12 && to.skill < STEPS;
}
