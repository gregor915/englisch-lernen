import { h, icon } from "./dom.js";
import { listen, stopListening, stopSpeaking } from "../speech.js";

// Der große Mikrofon-Knopf. Ruft onResult(alternativen) oder onError(code).
export function micButton({ onResult, onError, onPartial, onListening, lang = "en-US", label = "Sprechen" }) {
  const text = h("span", { class: "mic-label" }, label);
  const btn = h("button", { type: "button", class: "mic", "aria-pressed": "false" }, h("span", { class: "mic-circle" }, h("span", { class: "mic-ring", "aria-hidden": "true" }), icon("mic"), h("span", { class: "mic-wave", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(() => h("i")))), text);
  let listening = false;
  const show = (on) => {
    listening = on;
    btn.classList.toggle("listening", on);
    btn.setAttribute("aria-pressed", String(on));
    text.textContent = on ? "Ich höre zu …" : label;
    onListening?.(on);
  };
  // Jedes neu erkannte Wort lässt den Knopf kurz aufleuchten: „Ich habe dich gehört.“
  const pulse = () => btn.firstChild.animate?.([{ filter: "brightness(1.35)", scale: 1.12 }, { filter: "none", scale: 1 }], 380);
  btn.addEventListener("click", async () => {
    if (listening) { stopListening(); return; } // zweiter Tipp: fertig gesprochen
    stopSpeaking();
    show(true);
    try {
      const alternatives = await listen({ lang, onPartial: (heard) => { pulse(); onPartial?.(heard); } });
      show(false);
      onResult?.(alternatives);
    } catch (err) {
      show(false);
      if (err.code !== "aborted") onError?.(err.code ?? "other");
    }
  });
  return btn;
}
