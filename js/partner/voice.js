// Eingabe auf der Claude-Seite: das eigene Mikrofon der Seite. Ist es gesperrt, steht da, wie es angeht; tippen geht immer.
import { h, icon, setChildren } from "../ui/dom.js";
import { micButton } from "../ui/mic.js";
import { typeBox } from "../ui/typing.js";
import { recognitionAvailable, speak, speechErrorMessage, stopSpeaking, voice } from "../speech.js";

const IN_APP = "In der Claude-App ist das Mikrofon für diese Seite gesperrt. Geh zurück zur Englisch-App, halte dort den Knopf zum Gespräch gedrückt und öffne es in Chrome. Bis dahin kannst du tippen.";
const inApp = () => !recognitionAvailable() || /; wv\)/.test(navigator.userAgent); // eingebettetes Fenster statt Chrome

export function voiceInput({ id, label, button, lang = "en-US", open = false, onText, onError, onListening, onPartial }) {
  const typing = typeBox({ id, label, button, open, canSubmit: () => !mic.dataset.busy, onSubmit: onText });
  const mic = micButton({
    lang, onListening, onPartial,
    onResult: (alternatives) => onText(alternatives[0]),
    onError: (code) => {
      if (code !== "not-allowed" && code !== "unsupported") { onError(speechErrorMessage(code)); return; }
      typing.show();
      mic.hidden = inApp(); // in Chrome bleibt der Knopf: Nach dem Erlauben geht es gleich weiter
      onError(inApp() ? IN_APP : speechErrorMessage(code));
    },
  });
  if (!recognitionAvailable()) { mic.hidden = true; typing.show(); queueMicrotask(() => onError(IN_APP)); }
  const busy = (on) => { mic.disabled = on; if (on) mic.dataset.busy = "1"; else delete mic.dataset.busy; };
  return { mic, form: typing.form, toggle: typing.toggle, busy };
}

export const RATE = 0.85;

// Lautsprecher am Satz. Solange er zu hören ist, stoppt derselbe Knopf.
export function sayButton(text, { who, label = `Anhören: ${text}` } = {}) {
  let playing = false;
  const btn = h("button", { class: "icon-btn", type: "button", "aria-label": label, onClick: () => (playing ? stopSpeaking() : speak(text, { rate: RATE, who })) }, icon("speaker"));
  const show = (on) => {
    if (on === playing) return;
    playing = on;
    btn.setAttribute("aria-label", on ? "Vorlesen stoppen" : label);
    setChildren(btn, icon(on ? "close" : "speaker"));
  };
  voice.addEventListener("start", ({ detail }) => show(detail.text === text));
  voice.addEventListener("end", () => show(false));
  return btn;
}
