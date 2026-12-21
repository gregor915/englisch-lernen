import { h, icon } from "./dom.js";
import { confirmDialog } from "./modal.js";
import { removeCustom } from "../custom.js";
import { speak, rateFor } from "../speech.js";
import { enText } from "./follow.js";
import { motif, motifColor, wave, swimmingLou } from "./art.js";

const noBreak = (title) => title.replace(/ …/g, "\u00a0…");

// Zeile in einer Auswahlliste (führt weiter).
export function navRow({ href, title, sub, status, done, art, now }) {
  return h("a", { class: "nav-row" + (now ? " now" : ""), href }, art,
    h("span", { class: "nav-text" }, h("strong", {}, noBreak(title)), sub && h("span", { class: "muted small" }, sub)),
    status && h("span", { class: "nav-status" + (done ? " done" : "") }, done && icon("check"), status));
}

// Kachel, die sich mit Wasser füllt: Der Pegel zeigt, wie viel schon sitzt.
export function pictureTile({ href, art, title, known, total, index = 0 }) {
  const full = known === total;
  return h("a", { class: "picture-tile" + (full ? " full" : ""), href, style: `--tile:${motifColor(art)};--level:${(known / total) * 100}%;--i:${index}` },
    h("span", { class: "level", "aria-hidden": "true" }, wave()),
    motif(art, { plate: false }),
    h("strong", {}, noBreak(title)),
    h("span", { class: "nav-status" + (full ? " done" : "") }, full && icon("check"), `${known} von ${total}`));
}

// Farbiger Kopf einer Übersicht: Überschrift, eine Zeile dazu, und Lou schwimmt am Rand.
export const areaBand = (text, mood) => h("div", { class: "band" }, h("p", {}, text), wave("w-back"), swimmingLou({ mood }), wave("w-front"));

// Kopf einer Gruppe: Bild, was schon sitzt.
export const groupHead = ({ art, known, total, what }) => h("div", { class: "band group-head" },
  h("div", { class: "hero", "data-hero": "1" }, motif(art)),
  h("div", { class: "nav-text" }, h("p", { class: "group-count" }, h("strong", {}, String(known)), ` von ${total}`),
    h("p", { class: "small" }, `${what} kannst du schon`),
    h("span", { class: "bar", "aria-hidden": "true" }, h("span", { style: `width:${(known / total) * 100}%` }))),
  wave("w-front"));

// Zeile mit englischem Satz oder Wort zum Anhören.
export function listenRow(ctx, { en, de, note, known, onDelete }) {
  return h("li", { class: "listen-row" },
    h("button", { class: "icon-btn", type: "button", "aria-label": `Anhören: ${en}`, onClick: () => speak(en, { rate: rateFor(ctx.state.settings) }) }, icon("speaker")),
    h("span", { class: "nav-text" }, enText(en), de && h("span", { class: "de small" }, de), note && h("span", { class: "muted small" }, note)),
    known && h("span", { class: "nav-status done", title: "Kann ich" }, icon("check"), h("span", { class: "sr" }, "Kann ich")),
    onDelete && h("button", { class: "icon-btn faint", type: "button", "aria-label": `Löschen: ${en}`, onClick: onDelete }, icon("trash")));
}

// Gemerktes wieder löschen, zum Beispiel falsch Verstandenes.
export const deleteCustom = (ctx, card) => async () => {
  if (!(await confirmDialog(`„${card.en}“ löschen?`, { ok: "Löschen" }))) return;
  removeCustom(ctx.state, card.id);
  ctx.save();
  ctx.render();
};
