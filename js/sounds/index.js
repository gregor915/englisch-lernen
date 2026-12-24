// Ausspracheprüfung: laden, messen, urteilen.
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
    worker.onerror = (e) => { for (const job of waiting.values()) job.reject(new Error(e.message || "worker")); waiting.clear(); worker.terminate(); worker = null; };
  }
  const id = ++last;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); worker.postMessage({ id, ...message }, transfer); });
}

let ready = null;
export function prepare(onProgress) {
  if (onProgress) watchers.add(onProgress);
  ready ??= ask({}).catch((err) => { ready = null; throw err; });
  return ready.finally(() => watchers.delete(onProgress));
}
export async function check(sound, item) {
  await prepare();
  return verdict(await ask({ sound, item: { phones: item.phones, checks: item.checks } }, [sound.buffer]), item);
}
