// Mitleuchten: Beim Vorlesen leuchtet Wort für Wort auf, und die Figur bewegt den Mund.
import { h } from "./dom.js";
import { voice } from "../speech.js";

// Englischer Satz aus einzelnen Wörtern, die aufleuchten können.
export function sentence(text) {
  return String(text).split(/\s+/).filter(Boolean).flatMap((w, i) => [i ? " " : null, h("span", { class: "w", style: `--i:${i}` }, w)]);
}
export const enText = (text, cls = "", tag = "span") => h(tag, { class: `en ${cls}`.trim(), "data-say": text }, sentence(text));

// Längere Wörter dauern länger, nach Satzzeichen kommt eine Pause.
export function wordEnds(words) {
  const weight = words.map((w) => 2 + w.replace(/[^\p{L}\d]/gu, "").length + (/[,.!?…]$/.test(w) ? 2.5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  let sum = 0;
  return weight.map((w) => (sum += w) / total);
}

// Schriftgröße für Sätze im Plakatformat: kurze Sätze groß, lange kleiner, und das längste Wort passt in die Zeile.
export function fit(text) {
  const n = text.length, longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const rem = n <= 12 ? 3.5 : n <= 22 ? 3 : n <= 34 ? 2.5 : n <= 52 ? 2.1 : n <= 80 ? 1.75 : 1.5;
  return `--fit:${rem}rem;--longest:${longest}`;
}

// Lou bewegt den Schnabel, solange eine Stimme zu hören ist.
const speakers = () => document.querySelectorAll(".lou[data-voice]");

let frame = 0;
function clear() {
  cancelAnimationFrame(frame);
  for (const el of document.querySelectorAll(".w.on")) el.classList.remove("on");
  document.body.classList.remove("speaking");
  for (const el of speakers()) if (el.dataset.mood === "talking") el.dataset.mood = el.dataset.base ?? "idle";
}

voice.addEventListener("start", ({ detail }) => {
  clear();
  document.body.classList.add("speaking");
  for (const el of speakers()) if (el.dataset.mood !== "happy") { el.dataset.base = el.dataset.mood; el.dataset.mood = "talking"; }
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
