// Nimmt einen kurzen Satz vom Mikrofon auf und hört von selbst auf. Der Ton bleibt im Arbeitsspeicher und wird danach verworfen.
import { SpeechError } from "../speech.js";
import { endpointer } from "./endpoint.js";

let current = null;
export const recordingAvailable = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.AudioWorkletNode && globalThis.WebAssembly);

// `quiet`: so lange Stille beendet die Aufnahme, `max`: höchstens so viele Sekunden. `onReady`: Jetzt kommt wirklich Ton an.
export async function record({ quiet, max, onReady } = {}) {
  cancelRecording();
  if (!recordingAvailable()) throw new SpeechError("unsupported");
  let ended = null, stream, audio;
  const mine = (current = { stop: () => { ended ??= "end"; }, cancel: () => { ended = "aborted"; } });
  try {
    audio = new AudioContext({ sampleRate: 16000 }); // gleich beim Tippen, sonst bleibt der Ton stumm
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); }
    catch (err) { throw new SpeechError(["NotAllowedError", "SecurityError", "NotFoundError"].includes(err?.name) ? "not-allowed" : "other"); }
    await audio.audioWorklet.addModule(new URL("./recorder-worklet.js", import.meta.url));
    await audio.resume();
    const ear = endpointer({ quiet, max }), node = new AudioWorkletNode(audio, "stuecke", { numberOfOutputs: 0 });
    let live = false;
    audio.createMediaStreamSource(stream).connect(node);
    await new Promise((resolve) => {
      const check = setInterval(() => { if (ended) resolve(); }, 60);
      const limit = setTimeout(() => { ended ??= "silence"; }, ((max ?? 5) + 10) * 1000); // falls das Mikrofon gar nichts liefert
      node.port.onmessage = ({ data }) => { if (!live) { live = true; onReady?.(); } const now = ear.push(data); if (now === "end" || now === "silence") ended ??= now; };
      const done = resolve; resolve = () => { clearInterval(check); clearTimeout(limit); done(); };
    });
    if (ended === "aborted") throw new SpeechError("aborted");
    const sound = ear.result();
    if (!sound) throw new SpeechError("no-speech");
    return sound;
  } finally {
    if (current === mine) current = null;
    stream?.getTracks().forEach((t) => t.stop());
    audio?.close().catch(() => {});
  }
}
export const stopRecording = () => current?.stop();
export const cancelRecording = () => current?.cancel();
