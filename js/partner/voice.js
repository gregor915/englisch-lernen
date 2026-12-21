// Eingabe auf der Claude-Seite: Mikrofon, wo es erlaubt ist, sonst die Tastatur mit ihrem eigenen Mikrofon.
import { micButton } from "../ui/mic.js";
import { typeBox } from "../ui/typing.js";
import { recognitionAvailable, speechErrorMessage } from "../speech.js";

const KEYBOARD = "Tippe in das Feld und dann auf das kleine Mikrofon deiner Tastatur. So kannst du auch hier sprechen.";
let blocked = false; // gilt, bis die Seite neu geladen wird

export function voiceInput({ id, label, button, lang = "en-US", open = false, onText, onError, onListening, onPartial }) {
  const typing = typeBox({ id, label, button, open, canSubmit: () => !mic.dataset.busy, onSubmit: onText });
  const useKeyboard = () => { blocked = true; mic.hidden = true; typing.show(); };
  const mic = micButton({
    lang, onListening, onPartial,
    onResult: (alternatives) => onText(alternatives[0]),
    onError: (code) => {
      if (code !== "not-allowed" && code !== "unsupported") { onError(speechErrorMessage(code)); return; }
      useKeyboard();
      onError(KEYBOARD);
    },
  });
  if (blocked || !recognitionAvailable()) { useKeyboard(); queueMicrotask(() => onError(KEYBOARD)); }
  const busy = (on) => { mic.disabled = on; if (on) mic.dataset.busy = "1"; else delete mic.dataset.busy; };
  return { mic, form: typing.form, toggle: typing.toggle, busy };
}
