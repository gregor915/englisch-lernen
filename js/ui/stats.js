// „Mein Fortschritt“: Bullaugen, Federkleid, Wochenbalken, Meilensteine.
import { h, setChildren } from "./dom.js";
import { buoy, wave, swimmingLou } from "./art.js";
import { countUp } from "./motion.js";
import { AREA_TITLES } from "./placement.js";
import { weeklySpoken, areaCounts, milestones } from "../progress.js";
import { addDays, weekDays } from "../dates.js";
import { LEVEL_AREAS, LEVEL_NAMES, levelOf } from "../level.js";

const WEEKS = 12;
const weekLabel = (ago) => (ago === 0 ? "Diese Woche" : ago === 1 ? "Letzte Woche" : `Vor ${ago} Wochen`);

// Zwölf Wochen als Lous Federkleid: jede Spalte eine Woche, jeder weiße Fleck ein Übungstag.
function feathers(ctx) {
  const today = ctx.today(), done = new Set(ctx.state.practiceDays);
  const weeks = Array.from({ length: WEEKS }, (_, i) => weekDays(addDays(today, -7 * (WEEKS - 1 - i))));
  const n = weeks.flat().filter((d) => done.has(d)).length;
  return h("section", { class: "panel ink" }, h("h2", {}, "Dein Federkleid"),
    h("div", { class: "feathers", role: "img", "aria-label": `In den letzten ${WEEKS} Wochen an ${n} ${n === 1 ? "Tag" : "Tagen"} geübt` },
      weeks.map((days, w) => days.map((d) => h("i", { class: (done.has(d) ? "on" : "") + (d === today ? " today" : "") + (d > today ? " later" : ""), style: `--i:${w}` })))),
    h("p", { class: "small" }, n ? `${n} ${n === 1 ? "Tag" : "Tage"} in den letzten ${WEEKS} Wochen. Jeder ist ein weißer Fleck in Lous Federn.` : "Jeder Tag, an dem du übst, wird hier zu einem weißen Fleck in Lous Federn."));
}

export function renderStats(view, ctx) {
  ctx.setHeader("Mein Fortschritt", "#heute");
  const { state } = ctx;
  // Erst ab der ersten Woche mit gesprochenen Sätzen, sonst steht dort nur eine Reihe Nullen.
  const all = weeklySpoken(state, ctx.today(), 8);
  const first = all.findIndex((w) => w.count > 0);
  const weeks = first < 0 ? [] : all.slice(first);
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const c = areaCounts(state, ctx.content);
  const count = (label, known, total) => h("div", { class: "count" }, h("div", { class: "porthole", style: `--level:${(known / total) * 100}%` }, h("span", { class: "level", "aria-hidden": "true" }, wave()), h("strong", {}, countUp(known))), h("span", {}, label), h("span", { class: "muted small" }, `von ${total}`));
  const total = state.stats.spokenTotal;
  setChildren(view,
    h("div", { class: "band" }, h("p", { class: "huge" }, countUp(total)), h("p", {}, `${total === 1 ? "Satz" : "Sätze"} laut gesagt`), wave("w-back"), swimmingLou({ mood: total ? "happy" : "idle" }), wave("w-front")),
    h("section", { class: "panel" }, h("h2", {}, "Das kannst du schon"),
      h("div", { class: "counts" }, count("Sätze", c.phrasesKnown, c.phrasesTotal), count("Wörter", c.wordsKnown, c.wordsTotal), count("Lektionen", c.grammarDone, c.grammarTotal)),
      h("p", { class: "muted small" }, "Ein Satz oder Wort zählt, wenn du es an mehreren Tagen richtig gesagt hast.")),
    feathers(ctx),
    h("section", { class: "panel" }, h("h2", {}, "Dein Niveau"),
      state.level.date
        ? LEVEL_AREAS.map((a) => h("div", { class: "level-row" }, h("strong", { class: "grow" }, AREA_TITLES[a]), h("span", { class: "level-lights", role: "img", "aria-label": `Stufe ${LEVEL_NAMES[levelOf(state, a)]}` }, [1, 2, 3].map((n) => buoy(n <= levelOf(state, a))))))
        : h("p", { class: "muted" }, "Mach die Einstufung, dann siehst du hier, wo du stehst."),
      h("a", { class: "btn", href: "#einstufung" }, state.level.date ? "Einstufung wiederholen" : "Einstufung starten")),
    h("section", { class: "panel" }, h("h2", {}, "Gesprochene Sätze pro Woche"),
      !weeks.length && h("p", { class: "muted" }, "Sobald du deine ersten Sätze sprichst, wächst hier jede Woche ein Balken."),
      weeks.map((w, i) => h("div", { class: "week-bar" + (i === weeks.length - 1 ? " now" : "") },
        h("span", {}, weekLabel(weeks.length - 1 - i)), h("strong", {}, String(w.count)),
        h("span", { class: "track", "aria-hidden": "true" }, h("span", { style: `width:${(w.count / max) * 100}%;--i:${i}` }))))),
    h("section", { class: "panel" }, h("h2", {}, "Meilensteine"),
      h("ul", { class: "steps-list" }, milestones(state, ctx.content).map((m) => h("li", { class: "milestone" + (m.reached ? " reached" : "") }, buoy(m.reached), m.titleDe, m.reached && h("span", { class: "sr" }, " – erreicht"))))));
}
