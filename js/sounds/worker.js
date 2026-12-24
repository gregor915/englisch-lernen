// Rechnet abseits der Anzeige, damit nichts ruckelt.
import * as ort from "../../lautmodell/ort.wasm.min.mjs";
import { createModel } from "./model.js";
import { measure } from "./judge.js";
import { readNet } from "./grade.js";
import { readLexicon, wordsOf } from "./words.js";
import { assess } from "./assess.js";
import { SIZES } from "./sizes.js";

const BASE = new URL("../../lautmodell/", import.meta.url).href;
const total = Object.values(SIZES).reduce((a, b) => a + b, 0);
let got = 0;

async function bytes(name) {
  const res = await fetch(BASE + name);
  if (!res.ok) throw new Error(name);
  let size = 0;
  const counted = res.body.pipeThrough(new TransformStream({ transform(chunk, out) { size += chunk.length; got += chunk.length; postMessage({ progress: got / total }); out.enqueue(chunk); } }));
  const plain = name.includes(".gz") ? counted.pipeThrough(new DecompressionStream("gzip")) : counted;
  const out = new Uint8Array(await new Response(plain).arrayBuffer());
  if (size !== SIZES[name]) throw new Error(`${name} unvollständig`);
  return out;
}

async function load() {
  got = 0;
  const [wasm, encoder, decoder, joiner, lexicon, net] = await Promise.all(Object.keys(SIZES).map(bytes));
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = BASE;
  ort.env.wasm.wasmBinary = wasm;
  return { model: await createModel(ort, { encoder, decoder, joiner }), lexicon: readLexicon(new TextDecoder().decode(lexicon)), net: readNet(net) };
}
let tools = null;

onmessage = async ({ data: { id, sound, item, text } }) => {
  try {
    const { model, net, lexicon } = await (tools ??= load());
    let result = true;
    if (sound && item) result = await measure(model, sound, item);
    else if (sound) { const words = wordsOf(lexicon, text); result = words && (await assess(model, net, sound, words)); } // null: ein Wort steht nicht im Wörterbuch
    postMessage({ id, result });
  } catch (err) { if (!sound) tools = null; postMessage({ id, error: String(err?.message ?? err) }); }
};
