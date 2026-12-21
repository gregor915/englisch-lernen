// Mitleuchten: Beim Vorlesen leuchtet Wort für Wort auf, und die Figur bewegt den Mund.
import { h } from "./dom.js";
import { voice } from "../speech.js";

// Englischer Satz aus einzelnen Wörtern, die aufleuchten können.
export function sentence(text) {
  return String(text).split(/\s+/).filter(Boolean).flatMap((w, i) => [i ? " " : null, h("span", { class: "w" }, w)]);
}
export const enText = (text, cls = "", tag = "span") => h(tag, { class: `en ${cls}`.trim(), "data-say": text }, sentence(text));

// Längere Wörter dauern länger, nach Satzzeichen kommt eine Pause.
export function wordEnds(words) {
  const weight = words.map((w) => 2 + w.replace(/[^\p{L}\d]/gu, "").length + (/[,.!?…]$/.test(w) ? 2.5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  let sum = 0;
  return weight.map((w) => (sum += w) / total);
}

let frame = 0;
function clear() {
  cancelAnimationFrame(frame);
  for (const el of document.querySelectorAll(".w.on")) el.classList.remove("on");
  document.body.classList.remove("speaking");
}

voice.addEventListener("start", ({ detail }) => {
  clear();
  document.body.classList.add("speaking");
  const lines = [...document.querySelectorAll("[data-say]")].filter((el) => el.dataset.say === detail.text).map((el) => [...el.querySelectorAll(".w")]);
  if (!lines.length) return;
  const ends = wordEnds(lines[0].map((w) => w.textContent));
  let shown = -1;
  const step = () => {
    const at = detail.progress();
    const i = ends.findIndex((end) => at < end);
    if (i !== shown) { shown = i; for (const line of lines) line.forEach((w, k) => w.classList.toggle("on", k === i)); }
    frame = requestAnimationFrame(step);
  };
  step();
});
voice.addEventListener("end", clear);
