// Nimmt einen kurzen Satz vom Mikrofon auf und hört von selbst auf. Der Ton bleibt im Arbeitsspeicher und wird danach verworfen.
import { SpeechError } from "../speech.js";
import { endpointer } from "./endpoint.js";

let current = null;
export const recordingAvailable = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.AudioWorkletNode && globalThis.WebAssembly);

// `quiet`: so lange Stille beendet die Aufnahme, `max`: höchstens so viele Sekunden. `onReady`: Jetzt kommt wirklich Ton an.
// `onLevel`: wie laut es gerade ist (0–1), damit man sieht, dass etwas ankommt.
export async function record({ quiet, max, onReady, onLevel } = {}) {
  cancelRecording();
  if (!recordingAvailable()) throw new SpeechError("unsupported");
  let ended = null, stream, audio;
  const mine = (current = { stop: () => { ended ??= "end"; }, cancel: () => { ended = "aborted"; } });
  try {
    audio = new AudioContext({ sampleRate: 16000 }); // gleich beim Tippen, sonst bleibt der Ton stumm
    try { stream = await openMic(); }
    catch (err) { if (err instanceof SpeechError) throw err; throw new SpeechError(["NotAllowedError", "SecurityError", "NotFoundError"].includes(err?.name) ? "not-allowed" : "other"); }
    await inTime(Promise.all([audio.audioWorklet.addModule(new URL("./recorder-worklet.js", import.meta.url)), audio.resume()]));
    const ear = endpointer({ quiet, max }), node = new AudioWorkletNode(audio, "stuecke", { numberOfOutputs: 0 });
    let live = false;
    audio.createMediaStreamSource(stream).connect(node);
    await new Promise((resolve) => {
      const check = setInterval(() => { if (ended) resolve(); }, 60);
      const limit = setTimeout(() => { ended ??= "silence"; }, ((max ?? 5) + 10) * 1000); // falls das Mikrofon gar nichts liefert
      node.port.onmessage = ({ data }) => { if (!live) { live = true; onReady?.(); } const now = ear.push(data); onLevel?.(Math.min(1, ear.level() * 9)); if (now === "end" || now === "silence") ended ??= now; };
      const done = resolve; resolve = () => { clearInterval(check); clearTimeout(limit); done(); };
    });
    if (ended === "aborted") throw new SpeechError("aborted");
    const sound = ear.result();
    if (!sound) throw new SpeechError(ear.dead() ? "silent" : "no-speech");
    return sound;
  } finally {
    if (current === mine) current = null;
    stream?.getTracks().forEach((t) => t.stop());
    audio?.close().catch(() => {});
  }
}
// Hängt das Gerät, soll niemand vor „Moment …“ sitzen bleiben.
const inTime = (job, ms = 5000) => Promise.race([job, new Promise((_, reject) => { setTimeout(() => reject(new SpeechError("interrupted")), ms); })]);
async function openMic() {
  const asked = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  let late = false;
  asked.then((s) => { if (late) s.getTracks().forEach((t) => t.stop()); }, () => {}); // gleich hier, sonst gilt ein schnelles Nein als unbehandelt
  const allowed = await navigator.permissions?.query({ name: "microphone" }).then((p) => p.state === "granted", () => false);
  if (!allowed) return asked; // vielleicht fragt der Browser gerade noch
  return inTime(asked).catch((err) => { late = true; throw err; });
}
export const stopRecording = () => current?.stop();
export const cancelRecording = () => current?.cancel();
