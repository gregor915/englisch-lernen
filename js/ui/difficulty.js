// Schwierigkeit: Stufen zeigen, selbst einstellen, nach dem Üben nachfragen.
import { h, icon, segmented, setChildren } from "./dom.js";
import { swimmingLou, wave } from "./art.js";
import { AREA_TITLES, LEVEL_AREAS, LEVEL_NAMES, STEPS, growsAlong, growth, chooseLevel, levelOf, nextLesson, setLevel } from "../level.js";

const ORDER = ["speak", "listen", "vocab", "grammar"];

// Was sich auf jeder Stufe ändert.
export const STEP_TEXT = {
  speak: ["", "Kurze Sätze. Von jedem Wort siehst du den ersten Buchstaben.", "Kurze Sätze. Erst nachsprechen, dann selbst sagen.",
    "Auch längere Sätze, und öfter aus dem Kopf.", "Längere Sätze zuerst. Du versuchst sie gleich selbst.", "Alles aus dem Kopf, und fast jedes Wort zählt."],
  listen: ["", "Langsam vorgelesen, mit der deutschen Übersetzung.", "Langsam vorgelesen, ohne Übersetzung.",
    "Sätze in normalem Tempo.", "Normales Tempo, und du siehst nicht, wie viele Wörter es sind.", "Normales Tempo, und einmal hören muss reichen."],
  vocab: ["", "Grundwörter. Du siehst den ersten Buchstaben.", "Grundwörter. Erst nachsprechen, dann selbst sagen.",
    "Auch seltenere Wörter, manchmal im ganzen Satz.", "Seltenere Wörter zuerst, oft im ganzen Satz.", "Beim Wiederholen sagst du immer den ganzen Satz."],
  grammar: ["", "Grundlagen, mit Starthilfe und nur zwei Wörtern zur Auswahl.", "Grundlagen, mit drei Wörtern zur Auswahl.",
    "Mal tippst du das Wort an, mal sagst du den ganzen Satz.", "Statt zu tippen sagst du immer den ganzen Satz.", "Fragen und Vorlagen hörst du nur noch."],
};

const stepName = (step) => `Stufe ${step}, ${LEVEL_NAMES[step]}`;
const both = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} und ${names.at(-1)}` : names[0]);

// Fünf Becken, die sich nacheinander füllen. Das nächste zeigt, wie weit es noch ist.
export function stepBar(state, area) {
  const step = levelOf(state, area), g = growsAlong(state) ? growth(state, area) : null;
  return h("span", { class: "step-bar", role: "img", "aria-label": `Stufe ${step} von ${STEPS}, ${LEVEL_NAMES[step]}` },
    Array.from({ length: STEPS }, (_, i) => h("i", { style: `--i:${i};--fill:${i < step ? 100 : i === step && g ? (g.good / g.need) * 100 : 0}%` })));
}

// Kurzfassung für Einstellungen und Fortschritt.
export const stepRows = ({ state }) => ORDER.map((a) => h("div", { class: "level-row" }, h("strong", { class: "grow" }, AREA_TITLES[a]), h("span", { class: "muted small" }, LEVEL_NAMES[levelOf(state, a)]), stepBar(state, a)));

export function renderDifficulty(view, ctx) {
  ctx.setHeader("Schwierigkeit", "#heute");
  const { state } = ctx;
  const cards = ORDER.map((area) => {
    const el = h("section", { class: "step-card", "data-area": area });
    const name = AREA_TITLES[area];
    const line = h("p", { class: "step-name", role: "status" });
    const bar = h("div", { class: "step-hold" }), what = h("p", {}), next = h("p", { class: "small" }), lesson = h("p", { class: "small" });
    const button = (by, sign, label) => h("button", { class: "step-btn", type: "button", "aria-label": `${name} ${label}`, onClick: () => { change([area], by); } }, icon(sign));
    const less = button(-1, "minus", "leichter"), more = button(1, "plus", "schwerer");
    el.append(h("h2", {}, name), line, h("div", { class: "step-control" }, less, bar, more), what, lesson, next);
    const update = () => {
      const step = levelOf(state, area), g = growth(state, area);
      line.textContent = stepName(step);
      setChildren(bar, stepBar(state, area));
      less.disabled = step === 1; more.disabled = step === STEPS;
      what.textContent = STEP_TEXT[area][step];
      if (area === "grammar") lesson.textContent = `Nächste Lektion: ${nextLesson(state, ctx.content.lessons)?.title ?? "alle geschafft"}`;
      const left = g && g.need - g.good;
      next.textContent = !growsAlong(state) ? "" : g ? `Noch ${left} gute ${left === 1 ? "Antwort" : "Antworten"} bis Stufe ${step + 1}.` : "Höher geht es nicht. Stark!";
    };
    return { area, el, update };
  });
  const change = (areas, by) => {
    for (const a of areas) chooseLevel(state, a, levelOf(state, a) + by);
    state.level.date ||= ctx.today();
    ctx.save();
    for (const c of cards) if (areas.includes(c.area)) c.update();
    all();
  };
  const easier = h("button", { class: "btn", type: "button", onClick: () => change(LEVEL_AREAS, -1) }, icon("minus"), "Alles leichter");
  const harder = h("button", { class: "btn", type: "button", onClick: () => change(LEVEL_AREAS, 1) }, icon("plus"), "Alles schwerer");
  const all = () => {
    easier.disabled = LEVEL_AREAS.every((a) => levelOf(state, a) === 1);
    harder.disabled = LEVEL_AREAS.every((a) => levelOf(state, a) === STEPS);
  };
  const about = h("p", { class: "muted small" });
  const auto = h("button", { class: "switch", type: "button", role: "switch", onClick: () => { state.settings.autoLevel = !growsAlong(state); ctx.save(); draw(); } }, h("span", {}, "Wächst mit"), h("i", { "aria-hidden": "true" }));
  const draw = () => {
    auto.setAttribute("aria-checked", String(growsAlong(state)));
    about.textContent = growsAlong(state)
      ? "Klappt fast alles, geht es von allein eine Stufe höher. Klappt vieles nicht, geht es wieder eine runter."
      : "Die Stufen bleiben genau so, wie du sie einstellst.";
    for (const c of cards) c.update();
    all();
  };
  draw();
  setChildren(view,
    h("div", { class: "band" }, h("p", {}, "So schwer sind deine Aufgaben. Ändern kannst du es jederzeit."), wave("w-back"), swimmingLou({ mood: "thinking" }), wave("w-front")),
    h("section", { class: "panel" }, auto, about, h("div", { class: "all-steps" }, easier, harder)),
    h("div", { class: "step-cards" }, cards.map((c) => c.el)),
    h("p", { class: "muted small" }, "Du weißt nicht, wo du stehst? Die Einstufung dauert etwa 4 Minuten."),
    h("a", { class: "btn", href: "#einstufung" }, state.level.date ? "Einstufung wiederholen" : "Einstufung starten"));
}

// Nach dem Üben: War es zu leicht oder zu schwer? Wer sich umentscheidet, beginnt wieder beim Ausgangspunkt.
export function askDifficulty(ctx, areas) {
  const { state } = ctx;
  const list = ORDER.filter((a) => areas.has(a));
  if (!list.length) return null;
  const before = Object.fromEntries(list.map((a) => [a, { step: levelOf(state, a), recent: state.level.recent[a] ?? [] }]));
  const answer = h("p", { class: "ask-answer", role: "status" });
  const slot = h("div");
  const pick = (by) => {
    for (const a of list) {
      const { step, recent } = before[a];
      setLevel(state, a, step + by);
      if (levelOf(state, a) === step) state.level.recent[a] = recent;
    }
    ctx.save();
    const moved = list.filter((a) => levelOf(state, a) !== before[a].step);
    answer.textContent = !by ? "Prima, dann bleibt es so."
      : moved.length ? `Beim nächsten Mal wird es ${by > 0 ? "schwerer" : "leichter"}: ${both(moved.map((a) => `${AREA_TITLES[a]} auf Stufe ${levelOf(state, a)}`))}.`
      : by > 0 ? "Schwerer geht es hier nicht. Du bist schon ganz oben!" : "Leichter geht es hier nicht. Lass dir ruhig Zeit.";
    draw(by);
  };
  const draw = (value) => setChildren(slot, segmented({ label: "Wie schwer war das?", options: [{ value: -1, label: "Zu schwer" }, { value: 0, label: "Genau richtig" }, { value: 1, label: "Zu leicht" }], value, onChange: pick }));
  draw(null);
  return h("section", { class: "ask" }, h("h3", {}, "Wie schwer war das?"), slot, answer);
}
