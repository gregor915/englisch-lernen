// „Mein Fortschritt“: Wochenbalken, Zähler, Meilensteine.
import { h, setChildren } from "./dom.js";
import { lantern } from "./art.js";
import { weeklySpoken, areaCounts, milestones } from "../progress.js";

const weekLabel = (ago) => (ago === 0 ? "Diese Woche" : ago === 1 ? "Letzte Woche" : `Vor ${ago} Wochen`);

export function renderStats(view, ctx) {
  ctx.setHeader("Mein Fortschritt", "#heute");
  // Erst ab der ersten Woche mit gesprochenen Sätzen, sonst steht dort nur eine Reihe Nullen.
  const all = weeklySpoken(ctx.state, ctx.today(), 8);
  const first = all.findIndex((w) => w.count > 0);
  const weeks = first < 0 ? [] : all.slice(first);
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const c = areaCounts(ctx.state, ctx.content);
  const count = (label, known, total) => h("div", { class: "count-row" }, h("span", {}, label), h("strong", {}, `${known} von ${total}`),
    h("span", { class: "bar", "aria-hidden": "true" }, h("span", { style: `width:${(known / total) * 100}%` })));
  setChildren(view,
    h("section", {}, h("h2", {}, "Das kannst du schon"),
      count("Sätze", c.phrasesKnown, c.phrasesTotal), count("Wörter", c.wordsKnown, c.wordsTotal), count("Lektionen", c.grammarDone, c.grammarTotal),
      h("p", { class: "muted small" }, "Ein Satz oder Wort zählt, wenn du es an mehreren Tagen richtig gesagt hast.")),
    h("section", {}, h("h2", {}, "Gesprochene Sätze pro Woche"),
      !weeks.length && h("p", { class: "muted" }, "Sobald du deine ersten Sätze sprichst, wächst hier jede Woche ein Balken."),
      weeks.map((w, i) => h("div", { class: "week-bar" + (i === weeks.length - 1 ? " now" : "") },
        h("span", {}, weekLabel(weeks.length - 1 - i)), h("strong", {}, String(w.count)),
        h("span", { class: "track", "aria-hidden": "true" }, h("span", { style: `width:${(w.count / max) * 100}%` }))))),
    h("section", {}, h("h2", {}, "Meilensteine"),
      h("ul", { class: "plain" }, milestones(ctx.state, ctx.content).map((m) => h("li", { class: "milestone" + (m.reached ? " reached" : "") }, lantern(m.reached), m.titleDe, m.reached && h("span", { class: "sr" }, " – erreicht"))))));
}
