// Ausspracheprüfung: laden, messen, urteilen. Rechnet im Hintergrund (worker.js).
import { verdict } from "./judge.js";

let worker = null, last = 0;
const waiting = new Map(), watchers = new Set();
function ask(message, transfer = []) {
  if (!worker) {
    worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      if ("progress" in data) { for (const fn of watchers) fn(data.progress); return; }
      const job = waiting.get(data.id); waiting.delete(data.id);
      if (data.error) job?.reject(new Error(data.error)); else job?.resolve(data.result);
    };
    worker.onerror = (e) => { for (const job of waiting.values()) job.reject(new Error(e.message || "worker")); waiting.clear(); worker.terminate(); worker = null; ready = null; loaded = false; };
  }
  const id = ++last;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); worker.postMessage({ id, ...message }, transfer); });
}

let ready = null, loaded = false;
export const soundsReady = () => loaded;
export function prepare(onProgress) {
  if (onProgress) watchers.add(onProgress);
  ready ??= ask({}).then(() => { loaded = true; }).catch((err) => { ready = null; throw err; });
  return ready.finally(() => watchers.delete(onProgress));
}
export async function check(sound, item) {
  await prepare();
  return verdict(await ask({ sound, item: { phones: item.phones, checks: item.checks } }, [sound.buffer]), item);
}
// Ganzer Satz, beliebiger Text → siehe assess.js; null, wenn ein Wort unbekannt ist
export async function assessText(sound, text) {
  await prepare();
  return ask({ sound, text }, [sound.buffer]);
}
