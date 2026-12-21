import { h, icon } from "./dom.js";
import { confirmDialog } from "./modal.js";
import { removeCustom } from "../custom.js";
import { speak, rateFor } from "../speech.js";
import { enText } from "./follow.js";
import { motif } from "./art.js";

// Zeile in einer Auswahlliste (führt weiter). `share` (0–1) zeigt den Fortschritt als Linie.
export function navRow({ href, title, sub, status, done, art, share, now }) {
  return h("a", { class: "nav-row" + (now ? " now" : ""), href }, art,
    h("span", { class: "nav-text" }, h("strong", {}, title.replace(/ …/g, "\u00a0…")), sub && h("span", { class: "muted small" }, sub),
      share > 0 && h("span", { class: "share", "aria-hidden": "true" }, h("span", { style: `width:${share * 100}%` }))),
    status && h("span", { class: "nav-status" + (done ? " done" : "") }, done && icon("check"), status));
}

// Kopf einer Gruppe: Bild, was schon sitzt, und der Knopf zum Üben.
export const groupHead = ({ art, known, total, what }) => h("div", { class: "group-head" },
  h("div", { "data-hero": "1" }, motif(art)),
  h("div", { class: "nav-text" }, h("p", { class: "group-count" }, h("strong", {}, String(known)), ` von ${total}`),
    h("p", { class: "muted small" }, `${what} kannst du schon`),
    h("span", { class: "bar", "aria-hidden": "true" }, h("span", { style: `width:${(known / total) * 100}%` }))));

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
