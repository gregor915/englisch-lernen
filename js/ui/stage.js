// Bühne wie beim Videoanruf: eine Figur, groß, mit Mimik. Zeigt immer, wer gerade dran ist.
import { h } from "./dom.js";
import { figure, wave, personaColor } from "./art.js";
import { voice } from "../speech.js";

export function callStage(persona, { onLeave, sub }) {
  const status = h("p", { class: "stage-status", role: "status" }, sub);
  const el = h("section", { class: "stage", "data-hero": "1", "data-mood": "idle", style: `--person:${personaColor(persona.id)}` },
    h("div", { class: "stage-light", "aria-hidden": "true" }),
    figure(persona.id),
    wave("w-front"),
    h("div", { class: "dots", "aria-hidden": "true" }, h("i"), h("i"), h("i")),
    status);
  let base = "idle";
  const show = (mood, text) => { el.dataset.mood = mood; if (text !== undefined) status.textContent = text; };
  const set = (mood, text) => { base = mood; show(mood, text); };
  const lines = new Set(); // nur was die Figur selbst sagt, bewegt ihren Mund
  const start = ({ detail }) => lines.has(detail.text) && show("talking", `${persona.name} spricht`);
  const end = () => { if (el.dataset.mood === "talking") show(base, base === "idle" ? "Du bist dran" : status.textContent); };
  voice.addEventListener("start", start);
  voice.addEventListener("end", end);
  onLeave(() => { voice.removeEventListener("start", start); voice.removeEventListener("end", end); });
  return { el, set, says: (text) => lines.add(text) };
}
