// „Dein Himmel“: Sternbilder zeichnen, Seite, Streifen auf „Heute“ und der Zuwachs nach der Runde.
import { h, setChildren } from "./dom.js";
import { svgEl, swimmingLou, wave } from "./art.js";
import { countUp, whenSeen } from "./motion.js";
import { gained, sky } from "../sky.js";

const SIZE = [0, 2, 2.7, 3.4];
const stars = (n) => `${n} ${n === 1 ? "Stern" : "Sterne"}`;

// `fresh`: Sterne, die gerade erst dazugekommen oder heller geworden sind; sie gehen nacheinander auf.
export function figure(c, { fresh = new Set(), cls = "" } = {}) {
  let k = 0;
  const lit = (i) => c.stars[i].light > 0;
  const lines = c.links.map(([a, b]) => { const p = c.stars[a], q = c.stars[b]; return `<path d="M${p.x} ${p.y} ${q.x} ${q.y}" pathLength="1" class="${lit(a) && lit(b) ? "on" : ""}" style="--i:${Math.max(a, b)}"/>`; }).join("");
  const dots = c.stars.map((s, i) => {
    const isNew = fresh.has(s.id), r = SIZE[s.light];
    if (!s.light) return `<circle cx="${s.x}" cy="${s.y}" r="1.1" class="dark"/>`;
    return `<g transform="translate(${s.x} ${s.y})"><g class="star l${s.light}${isNew ? " fresh" : ""}" style="--i:${isNew ? k++ : i}">${isNew ? '<circle r="4" class="ring"/>' : ""}${s.light === 3 ? '<circle r="5.6" class="glow"/>' : ""}<path d="M0-${r * 1.9}Q${r * 0.35}-${r * 0.35} ${r * 1.9} 0 ${r * 0.35} ${r * 0.35} 0 ${r * 1.9}-${r * 0.35} ${r * 0.35}-${r * 1.9} 0-${r * 0.35}-${r * 0.35} 0-${r * 1.9}z"/></g></g>`;
  }).join("");
  return svgEl(lines + dots, "-9 -9 118 118", null, `figure-stars ${cls}`);
}

const summary = (list) => ({ lit: list.reduce((n, c) => n + c.lit, 0), bright: list.reduce((n, c) => n + c.bright, 0) });

export function renderSky(view, ctx) {
  ctx.setHeader("Dein Himmel", "#fortschritt");
  const list = sky(ctx.state, ctx.content), { lit, bright } = summary(list);
  setChildren(view, h("div", { class: "night sky-page" },
    h("p", { class: "sky-count" }, countUp(lit), h("span", {}, lit === 1 ? " Stern" : " Sterne")),
    h("p", {}, "Jeder Stern ist ein Satz. Je sicherer er sitzt, desto heller leuchtet er. Jedes Sternbild ist ein Thema."),
    bright > 0 && h("p", { class: "small" }, `${bright} ${bright === 1 ? "leuchtet" : "leuchten"} schon ganz hell.`),
    h("div", { class: "sky-map" }, list.map((c) => whenSeen(h("a", { class: `sky-spot${c.lit === c.total ? " whole" : ""}`, href: `#sprechen/thema/${c.id}` },
      figure(c), h("strong", {}, c.title), h("span", { class: "small" }, `${c.lit} von ${c.total}`))))),
    h("div", { class: "sky-lake", "aria-hidden": "true" }, wave("w-back"), swimmingLou({ mood: "idle" }), wave("w-front"))));
}

// Der Weg dorthin: drei Sternbilder, das vollste zuerst.
export function skyStrip(ctx) {
  const list = sky(ctx.state, ctx.content), { lit } = summary(list);
  const best = [...list].sort((a, b) => b.lit - a.lit).slice(0, 3);
  return h("a", { class: "night sky-strip", href: "#himmel" },
    h("div", { class: "strip-row", "aria-hidden": "true" }, best.map((c) => figure(c))),
    h("strong", {}, "Dein Himmel"),
    h("span", { class: "small" }, lit ? `${stars(lit)}. Am meisten leuchtet „${best[0].title}“.` : "Für jeden Satz, den du übst, geht hier ein Stern auf."));
}

// Nach der Runde: was heute aufgegangen ist.
export function skyGain(ctx, before) {
  const g = gained(before, ctx.state, ctx.content);
  if (!g.ids.size) return null;
  const shown = [...g.whole, ...g.figures.filter((c) => !g.whole.some((w) => w.id === c.id))].slice(0, 2), done = (c) => g.whole.some((w) => w.id === c.id);
  const parts = [g.fresh && `${g.fresh} ${g.fresh === 1 ? "neuer Stern" : "neue Sterne"}`, g.brighter && `${g.brighter} ${g.brighter === 1 ? "leuchtet" : "leuchten"} heller`].filter(Boolean);
  return whenSeen(h("a", { class: "night sky-gain", href: "#himmel" },
    h("div", { class: "strip-row" }, shown.map((c) => h("div", { class: `sky-spot${done(c) ? " whole just" : ""}` }, figure(c, { fresh: g.ids }), h("strong", {}, c.title), h("span", { class: "small" }, `${c.lit} von ${c.total}`)))),
    h("p", { class: "big-line" }, parts.join(", ")),
    g.whole.map((c) => h("p", { class: "whole-line" }, `Das Sternbild „${c.title}“ ist vollständig.`))), 0.6);
}
