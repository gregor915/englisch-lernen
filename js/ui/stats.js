// „Mein Fortschritt“: Bullaugen, Federkleid, Wochenbalken, Meilensteine.
import { h, setChildren } from "./dom.js";
import { buoy, wave, swimmingLou } from "./art.js";
import { countUp } from "./motion.js";
import { checkNotice, checkTable } from "./scenes.js";
import { skyStrip } from "./sky.js";
import { courses } from "./growth.js";
import { weeklySpoken, areaCounts, milestones } from "../progress.js";
import { addDays, weekDays } from "../dates.js";

const WEEKS = 12;
const weekLabel = (ago) => (ago === 0 ? "Diese Woche" : ago === 1 ? "Letzte Woche" : `Vor ${ago} Wochen`);

// Zwölf Wochen als Lous Federkleid: jede Spalte eine Woche, jeder weiße Fleck ein Übungstag.
function feathers(ctx) {
  const today = ctx.today(), done = new Set(ctx.state.practiceDays);
  const weeks = Array.from({ length: WEEKS }, (_, i) => weekDays(addDays(today, -7 * (WEEKS - 1 - i))));
  const n = weeks.flat().filter((d) => done.has(d)).length;
  return h("section", { class: "panel ink" }, h("h2", {}, "Übungstage"),
    h("div", { class: "feathers", role: "img", "aria-label": `In den letzten ${WEEKS} Wochen an ${n} ${n === 1 ? "Tag" : "Tagen"} geübt` },
      weeks.map((days, w) => days.map((d) => h("i", { class: (done.has(d) ? "on" : "") + (d === today ? " today" : "") + (d > today ? " later" : ""), style: `--i:${w}` })))),
    h("p", { class: "small" }, n ? `${n} ${n === 1 ? "Tag" : "Tage"} in den letzten ${WEEKS} Wochen. Jede Spalte ist eine Woche.` : "Jeder Übungstag wird hier zu einem weißen Punkt."));
}

function checkPanel(ctx) {
  const table = checkTable(ctx.state), notice = checkNotice(ctx);
  return table || notice ? h("section", { class: "panel" }, h("h2", {}, "Prüfgespräche"), notice, table, table && h("p", { class: "muted small" }, "Jeden Monat eine Situation, die du noch nicht kennst. So siehst du, ob das Reden wirklich leichter wird.")) : null;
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
    skyStrip(ctx),
    h("section", { class: "panel" }, h("h2", {}, "Das kannst du schon"),
      h("div", { class: "counts" }, count("Sätze", c.phrasesKnown, c.phrasesTotal), count("Wörter", c.wordsKnown, c.wordsTotal), count("Lektionen", c.grammarDone, c.grammarTotal)),
      h("p", { class: "muted small" }, "Ein Satz oder Wort zählt, wenn du es auch nach zwei Wochen noch wusstest.")),
    checkPanel(ctx),
    feathers(ctx),
    h("section", { class: "panel" }, h("h2", {}, "Deine Entwicklung"), courses(ctx), h("a", { class: "btn", href: "#schwierigkeit" }, "Leichter oder schwerer")),
    h("section", { class: "panel" }, h("h2", {}, "Gesprochene Sätze pro Woche"),
      !weeks.length && h("p", { class: "muted" }, "Sobald du deine ersten Sätze sprichst, wächst hier jede Woche ein Balken."),
      weeks.map((w, i) => h("div", { class: "week-bar" + (i === weeks.length - 1 ? " now" : "") },
        h("span", {}, weekLabel(weeks.length - 1 - i)), h("strong", {}, String(w.count)),
        h("span", { class: "track", "aria-hidden": "true" }, h("span", { style: `width:${(w.count / max) * 100}%;--i:${i}` }))))),
    h("section", { class: "panel" }, h("h2", {}, "Meilensteine"),
      h("ul", { class: "steps-list" }, milestones(state, ctx.content).map((m) => h("li", { class: "milestone" + (m.reached ? " reached" : "") }, buoy(m.reached), m.titleDe, m.reached && h("span", { class: "sr" }, " – erreicht"))))));
}
