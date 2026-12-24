// Rechnet abseits der Anzeige, damit nichts ruckelt.
import * as ort from "../../lautmodell/ort.wasm.min.mjs";
import { createModel } from "./model.js";
import { measure } from "./judge.js";

const BASE = new URL("../../lautmodell/", import.meta.url).href;
const SIZES = { "ort-wasm-simd-threaded.wasm": 14848852, "encoder.onnx": 4599656, "decoder.onnx": 759829, "joiner.onnx": 86629 };
const total = Object.values(SIZES).reduce((a, b) => a + b, 0);
let got = 0;

async function bytes(name) {
  const res = await fetch(BASE + name);
  if (!res.ok) throw new Error(name);
  const out = new Uint8Array(SIZES[name]), reader = res.body.getReader();
  let at = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out.set(value, at); at += value.length; got += value.length;
    postMessage({ progress: got / total });
  }
  if (at !== out.length) throw new Error(`${name} unvollständig`);
  return out;
}

async function load() {
  const [wasm, encoder, decoder, joiner] = await Promise.all(Object.keys(SIZES).map(bytes));
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = BASE;
  ort.env.wasm.wasmBinary = wasm;
  return createModel(ort, { encoder, decoder, joiner });
}
let model = null;

onmessage = async ({ data: { id, sound, item } }) => {
  try {
    const m = await (model ??= load());
    postMessage({ id, result: sound ? await measure(m, sound, item) : true });
  } catch (err) { if (!sound) { model = null; got = 0; } postMessage({ id, error: String(err?.message ?? err) }); }
};
