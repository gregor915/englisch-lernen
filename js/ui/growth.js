// Zuwachs sichtbar machen: Weg zur nächsten Stufe, Verlauf über Monate, Festigkeit eines Satzes, neue Meilensteine.
import { h } from "./dom.js";
import { whenSeen } from "./motion.js";
import { buoy, svgEl } from "./art.js";
import { AREA_TITLES, LEVEL_AREAS, LEVEL_NAMES, STEPS, growsAlong, growth, levelOf, skillOf } from "../level.js";
import { KNOWN_BOX } from "../srs.js";
import { milestones } from "../progress.js";
import { daysBetween } from "../dates.js";

const ORDER = ["speak", "listen", "vocab", "grammar"];

export const snapshot = (state, content) => ({
  areas: Object.fromEntries(LEVEL_AREAS.map((a) => [a, { step: levelOf(state, a), part: growth(state, a) ?? 1 }])),
  reached: new Set(milestones(state, content).filter((m) => m.reached).map((m) => m.id)),
});

// Für jeden Bereich, der heute dran war: das Stück Weg, das dazugekommen ist. Rückschritte stehen da, ohne Kommentar.
export function areaGain({ state }, before, practiced) {
  if (!growsAlong(state)) return null;
  const list = ORDER.filter((a) => practiced.has(a));
  if (!list.length) return null;
  return whenSeen(h("section", { class: "gain" }, list.map((a, i) => {
    const was = before.areas[a], step = levelOf(state, a), part = growth(state, a) ?? 1, up = step > was.step;
    const from = up ? 0 : was.step === step ? Math.min(was.part, part) : part;
    return h("div", { class: `gain-row${up ? " up" : ""}`, "data-area": a, style: `--n:${i}` },
      h("strong", {}, AREA_TITLES[a]),
      h("span", { class: "small" }, up ? `Jetzt Stufe ${step}, ${LEVEL_NAMES[step]}` : step === STEPS ? "Höchste Stufe" : `Noch ${Math.max(1, Math.round((1 - part) * 100))} % bis „${LEVEL_NAMES[step + 1]}“`),
      h("span", { class: "gain-track", "aria-hidden": "true" }, h("i", { class: "had", style: `width:${from * 100}%` }), h("i", { class: "new", style: `left:${from * 100}%;width:${(part - from) * 100}%` })));
  })), 0.6);
}

export function newMilestones({ state, content }, before) {
  const list = milestones(state, content).filter((m) => m.reached && !before.reached.has(m.id));
  return list.length ? whenSeen(h("section", { class: "reached-now" }, list.map((m) => h("div", {}, buoy(true), h("p", {}, h("span", { class: "small" }, "Meilenstein"), h("strong", {}, m.titleDe))))), 0.6) : null;
}

const again = (days) => (days <= 1 ? "Kommt morgen wieder." : days < 14 ? `Kommt in ${days} Tagen wieder.` : days < 60 ? `Kommt in ${Math.round(days / 7)} Wochen wieder.` : `Kommt in ${Math.round(days / 30)} Monaten wieder.`);
// Fünf Punkte: So fest sitzt der Satz, und so lange hat er jetzt Ruhe.
export function strength(card, before, today) {
  const now = Math.min(card.box, KNOWN_BOX), was = Math.min(before?.box ?? 0, KNOWN_BOX);
  return h("p", { class: "strength small" },
    h("span", { class: "pips", role: "img", "aria-label": `Sitzt zu ${now} von ${KNOWN_BOX}` }, Array.from({ length: KNOWN_BOX }, (_, i) => h("i", { class: i < was ? "on" : i < now ? "on new" : "", style: `--i:${i - was}` }))),
    again(daysBetween(today, card.due)));
}

// Verlauf je Bereich: eine Linie über den fünf Stufen, eine Woche je Punkt.
export function courses({ state }) {
  const rows = ORDER.map((a) => ({ a, points: [...(state.level.trail[a] ?? []).map((t) => t.skill), skillOf(state, a)] }));
  if (rows.every((r) => r.points.length < 3)) return h("p", { class: "muted small" }, "Ab der zweiten Woche siehst du hier, wie sich jeder Bereich entwickelt.");
  const W = 300, H = 84, y = (v) => H - 6 - ((Math.min(5, Math.max(1, v)) - 1) / 4) * (H - 12);
  return h("div", { class: "courses" }, rows.map(({ a, points }, n) => {
    const x = (i) => 4 + (i / Math.max(1, points.length - 1)) * (W - 14), diff = points.at(-1) - points[0];
    const d = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    const weeks = points.length - 1;
    const says = Math.abs(diff) < 0.15 ? "gleich geblieben" : `${diff > 0 ? "+" : "−"}${Math.abs(diff).toFixed(1).replace(".", ",")} Stufen`;
    return whenSeen(h("div", { class: "course", "data-area": a, style: `--n:${n}` },
      h("strong", {}, AREA_TITLES[a]), h("span", { class: "muted small" }, `${LEVEL_NAMES[levelOf(state, a)]}, in ${weeks} ${weeks === 1 ? "Woche" : "Wochen"} ${says}`),
      svgEl(`${[1, 2, 3, 4, 5].map((v) => `<path class="grid" d="M4 ${y(v)}H${W - 10}"/>`).join("")}<path class="line" pathLength="1" d="${d}"/><circle class="end" cx="${x(points.length - 1)}" cy="${y(points.at(-1))}" r="6"/>`, `0 0 ${W} ${H}`, `${AREA_TITLES[a]}: ${says}`)));
  }));
}

// Das Gespräch als Weg: voller Punkt = allein geantwortet, Ring = mit Hilfe.
export const talkPath = (turns) => h("div", { class: "talk-path", "aria-hidden": "true" }, turns.map((t, i) => h("i", { class: t.helped ? "" : "on", style: `--i:${i}` })));
