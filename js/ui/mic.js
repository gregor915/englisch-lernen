import { h, icon } from "./dom.js";
import { listen, stopListening, stopSpeaking } from "../speech.js";

// Der große Mikrofon-Knopf. Ruft onResult(alternativen) oder onError(code).
export function micButton({ onResult, onError, onPartial, lang = "en-US", label = "Sprechen" }) {
  const text = h("span", { class: "mic-label" }, label);
  const btn = h("button", { type: "button", class: "mic", "aria-pressed": "false" }, h("span", { class: "mic-circle" }, icon("mic")), text);
  let listening = false;
  const show = (on) => {
    listening = on;
    btn.classList.toggle("listening", on);
    btn.setAttribute("aria-pressed", String(on));
    text.textContent = on ? "Ich höre zu …" : label;
  };
  btn.addEventListener("click", async () => {
    if (listening) { stopListening(); return; } // zweiter Tipp: fertig gesprochen
    stopSpeaking();
    show(true);
    try {
      const alternatives = await listen({ lang, onPartial });
      show(false);
      onResult?.(alternatives);
    } catch (err) {
      show(false);
      if (err.code !== "aborted") onError?.(err.code ?? "other");
    }
  });
  return btn;
}
