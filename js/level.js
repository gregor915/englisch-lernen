// Niveau je Bereich: Einstufung, passende Auswahl neuer Inhalte, Nachregeln beim Üben.
export const LEVEL_AREAS = ["listen", "vocab", "grammar", "speak"];
export const LEVEL_NAMES = ["", "Basis", "Mittel", "Sicher"];
export const TASKS_PER_AREA = 4;

const clamp = (n) => Math.min(3, Math.max(1, n));

export const emptyLevel = () => ({ listen: 0, vocab: 0, grammar: 0, speak: 0, weak: [], date: "", recent: {} });
export const levelOf = (state, area) => state.level?.[area] || 0;

/* ---------- Test ---------- */

// Treppe: richtig → schwerer, sonst leichter. Los geht es in der Mitte.
export function nextDifficulty(answers) {
  const last = answers.at(-1);
  return last ? clamp(last.difficulty + (last.ok ? 1 : -1)) : 2;
}

// Jede Antwort zeigt auf „etwas darüber“ oder „etwas darunter“; der Schnitt ist das Niveau.
export function estimate(answers) {
  if (!answers.length) return 1;
  const sum = answers.reduce((n, a) => n + a.difficulty + (a.ok ? 0.5 : -0.5), 0);
  return clamp(Math.floor(sum / answers.length)); // im Zweifel die leichtere Stufe
}

// Was sich nach der Einstufung ändert. Sprechen bleibt immer der Schwerpunkt.
export function recommend(level) {
  const size = (area, other) => (level[area] < level[other] ? 3 : level[area] > level[other] ? 1 : 2);
  return { focus: { speak: 3, vocab: size("vocab", "grammar"), grammar: size("grammar", "vocab") }, voiceRate: level.listen >= 3 ? "normal" : "slow" };
}

export function applyPlacement(state, { levels, weak = [] }, today) {
  state.level = { ...emptyLevel(), ...levels, weak, date: today };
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

const LESSON_START = { 2: "g07", 3: "g16" };

// Nächste Lektion: erst Lücken aus der Einstufung, dann ab der passenden Stelle, zuletzt das Übersprungene.
export function nextLesson(state, lessons) {
  const open = lessons.filter((l) => !state.grammar[l.id]?.done);
  const gap = open.find((l) => state.level?.weak?.includes(l.id));
  const start = lessons.findIndex((l) => l.id === LESSON_START[levelOf(state, "grammar")]);
  return gap ?? open.find((l) => lessons.indexOf(l) >= start) ?? open[0];
}

/* ---------- Nachregeln ---------- */

const WINDOW = 20;

// Merkt sich die letzten freien Antworten. Klappt fast alles oder kaum etwas, ändert sich die Stufe um eins.
export function recordOutcome(state, area, ok) {
  const now = levelOf(state, area);
  if (!now) return 0;
  const list = [...(state.level.recent[area] ?? []), ok ? 1 : 0].slice(-WINDOW);
  state.level.recent[area] = list;
  if (list.length < WINDOW) return 0;
  const share = list.reduce((a, b) => a + b, 0) / WINDOW;
  const step = share >= 0.9 ? 1 : share <= 0.45 ? -1 : 0;
  const next = clamp(now + step);
  if (next === now) return 0;
  state.level[area] = next;
  state.level.recent[area] = [];
  return step;
}
