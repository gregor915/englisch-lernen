// Der Wasserrand unter jeder Aufgabe: Lou schwimmt darauf, darunter liegen Mikrofon, Rückmeldung und „Weiter“.
import { h } from "./dom.js";
import { lou } from "./lou.js";
import { wave } from "./art.js";

export function lake({ drain = false, onLou } = {}, ...body) {
  const bird = lou();
  bird.dataset.voice = "1";
  if (onLou) bird.addEventListener("click", onLou);
  const el = h("div", { class: `lake${drain ? " drain" : ""}` },
    wave("w-back"), h("div", { class: "swimmer" }, bird), wave("w-front"),
    h("div", { class: "flood", "aria-hidden": "true" }, wave()),
    h("div", { class: "lake-body" }, body));
  let timer;
  const mood = (m, ms) => {
    clearTimeout(timer);
    bird.dataset.mood = m;
    if (ms) timer = setTimeout(() => { bird.dataset.mood = "idle"; }, ms);
  };
  // Der Pegel steigt in der Farbe des Ergebnisses.
  const flood = (kind) => { el.classList.remove("drain"); el.classList.add(kind); };
  return { el, bird, mood, flood };
}
