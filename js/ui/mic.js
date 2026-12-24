import { h, icon } from "./dom.js";
import { listen, stopListening, stopSpeaking } from "../speech.js";
import { brokeOff } from "../match.js";

// Der große Mikrofon-Knopf. Ruft onResult(alternativen) oder onError(code).
export function micButton({ onResult, onError, onPartial, onListening, lang = "en-US", label = "Sprechen", max, parts, more = lang === "en-US" ? (text) => brokeOff(text) : undefined, source = { listen, stop: stopListening } }) {
  const text = h("span", { class: "mic-label" }, label);
  const btn = h("button", { type: "button", class: "mic", "aria-pressed": "false" }, h("span", { class: "mic-circle" }, h("span", { class: "mic-ring", "aria-hidden": "true" }), icon("mic"), h("span", { class: "mic-wave", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(() => h("i")))), text);
  let listening = false, using = null;
  const pick = () => (typeof source === "function" ? source() : source); // welches Ohr gerade zuhört
  const show = (on) => {
    listening = on;
    btn.classList.toggle("listening", on);
    btn.classList.toggle("metered", on && !!using?.slowStart); // eigenes Mikrofon: Die Balken zeigen, was wirklich ankommt
    btn.setAttribute("aria-pressed", String(on));
    text.textContent = on ? "Ich höre zu …" : label;
    onListening?.(on);
  };
  const loud = (level) => btn.style.setProperty("--loud", level.toFixed(2)); // der Ring wächst mit der Stimme
  // Jedes neu erkannte Wort lässt den Knopf kurz aufleuchten: „Ich habe dich gehört.“
  const pulse = () => btn.firstChild.animate?.([{ filter: "brightness(1.35)", scale: 1.12 }, { filter: "none", scale: 1 }], 380);
  // Auch wenn dieselbe Meldung schon dasteht, sieht man: Es ist etwas passiert.
  const shake = () => btn.firstChild.animate?.([0, -9, 8, -5, 0].map((x) => ({ translate: `${x}px 0` })), 420);
  const start = async () => {
    if (listening) return;
    stopSpeaking();
    using = pick();
    // Erst „Ich höre zu“, wenn wirklich Ton ankommt. Sonst fehlt der Anfang des Satzes.
    if (using.slowStart) { listening = true; btn.classList.add("opening"); text.textContent = "Moment …"; } else show(true);
    const onReady = () => { btn.classList.remove("opening"); if (listening) show(true); };
    try {
      const alternatives = await using.listen({ lang, max, parts, more, onReady, onLevel: loud, onPartial: (heard) => { pulse(); if (heard) onPartial?.(heard); } });
      btn.classList.remove("opening");
      show(false);
      await onResult?.(alternatives);
    } catch (err) {
      btn.classList.remove("opening");
      if (listening) show(false);
      if (!err.code) console.error(err);
      if (err.code !== "aborted") { shake(); onError?.(err.code ?? "other"); } // nie still aufhören
    } finally { loud(0); }
  };
  btn.addEventListener("click", () => (listening ? using?.stop() : start())); // zweiter Tipp: fertig gesprochen
  btn.start = start; // im Gespräch geht das Mikrofon von selbst auf
  return btn;
}
