// Ausspracheprüfung zum Einbauen: eigenes Mikrofon, markierter Satz, Hinweise. Benutzt in allen Sprechübungen.
import { h } from "./dom.js";
import { record, stopRecording, recordingAvailable } from "../sounds/recorder.js";
import { assessText, prepare, soundsReady } from "../sounds/index.js";
import { SOUND_HELP } from "../../data/sound-help.js";

export const wantsSounds = (state) => state.settings.sounds !== false && recordingAvailable();
// Lädt im Hintergrund. Bis es so weit ist, hört die Spracherkennung des Browsers zu.
export function warmUp(state) { if (wantsSounds(state) && !navigator.connection?.saveData) prepare().catch(() => {}); }
export const canAssess = (state) => wantsSounds(state) && soundsReady();
// Für ganze Sätze: längere Denkpausen erlaubt als bei kurzen Wortgruppen.
export function ownMic(text) {
  const words = text.split(/\s+/).length;
  return { slowStart: true, stop: stopRecording, listen: ({ onReady, onLevel } = {}) => record({ onReady, onLevel, quiet: words > 4 ? 1.2 : 0.8, max: 4 + words * 1.1 }) };
}
export { assessText };
// Hängt das Auswerten, geht es trotzdem weiter.
export const inTime = (job, ms = 20000) => Promise.race([job, new Promise((_, reject) => { setTimeout(() => reject(new Error("zu langsam")), ms); })]);

// Der Satz, Wort für Wort: grün, einzelne Buchstaben markiert, oder nicht angekommen.
export function marks(text, words) {
  const parts = [];
  let at = 0;
  for (const w of words) {
    parts.push(text.slice(at, w.at));
    at = w.at + w.text.length;
    const inner = [];
    let k = 0;
    for (const o of w.off) if (o.letters && o.letters[0] >= k) { inner.push(w.text.slice(k, o.letters[0]), h("span", { class: "snd off" }, w.text.slice(...o.letters))); k = o.letters[1]; }
    inner.push(w.text.slice(k));
    parts.push(h("span", { class: `say-${w.state}` }, inner));
  }
  return [...parts, text.slice(at)];
}

// Höchstens zwei Hinweise auf einmal, die deutlichsten zuerst.
export function notes(res) {
  const lost = res.words.filter((w) => w.state === "miss").map((w) => clean(w.text));
  const out = [];
  if (lost.length) out.push(h("p", {}, "Nicht angekommen: ", h("strong", { class: "en" }, lost.join(", "))));
  const seen = new Set();
  const offs = res.words.flatMap((w) => w.off.map((o) => ({ ...o, word: clean(w.text), spelled: o.letters ? w.text.slice(...o.letters) : "" }))).sort((a, b) => !a.kind - !b.kind || a.grade - b.grade);
  for (const o of offs) {
    const id = o.kind ?? o.word;
    if (seen.has(id) || seen.size + lost.length >= 2) continue;
    seen.add(id);
    const [what, how] = o.kind ? SOUND_HELP[o.kind] : [o.spelled ? `Das „${o.spelled}“ war noch undeutlich.` : "Ein Laut war noch undeutlich.", "Hör noch einmal genau auf diese Stelle."];
    out.push(h("p", {}, h("strong", { class: "en" }, o.word), ": ", what), h("p", { class: "small" }, how));
  }
  if (!out.length && res.pauses.length) out.push(h("p", { class: "small" }, "Vor ", h("strong", { class: "en" }, clean(res.pauses[0])), " war eine Pause. Versuch es einmal in einem Zug."));
  return out;
}
const clean = (w) => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
