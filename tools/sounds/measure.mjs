// Misst alle Teststimmen mit genau dem Code der App.  node measure.mjs items.json WAVS ZIEL.json TEIL TEILE
import * as ort from "../../lautmodell/ort.wasm.min.mjs";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { gunzipSync } from "node:zlib";
import { createModel } from "../../js/sounds/model.js";
import { measure } from "../../js/sounds/judge.js";

const [items, dir, out, part, parts] = [JSON.parse(readFileSync(process.argv[2])), process.argv[3], process.argv[4], +process.argv[5], +process.argv[6]];
const VOICES = [2, 16, 4, 11, 9, 14, 1, 18];
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmBinary = gunzipSync(readFileSync(new URL("../../lautmodell/ort-wasm.gz.bin", import.meta.url)));
const file = (n) => new Uint8Array(readFileSync(new URL(`../../lautmodell/${n}.onnx`, import.meta.url)));
const model = await createModel(ort, { encoder: file("encoder"), decoder: file("decoder"), joiner: file("joiner") });

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd());
// Wie im Wohnzimmer: Raumhall und Rauschen (18 dB)
function room(x) {
  const y = new Float32Array(x.length), taps = Array.from({ length: 60 }, (_, i) => [Math.floor(40 + rnd() * 2600), 0.05 * gauss() * Math.exp(-i / 25)]);
  let power = 0, brown = 0;
  for (let i = 0; i < x.length; i++) { let v = x[i]; for (const [d, g] of taps) if (i >= d) v += g * x[i - d]; y[i] = v; power += v * v; }
  const noise = Float32Array.from(y, () => (brown = 0.9 * brown + gauss())), np = noise.reduce((s, v) => s + v * v, 0), g = Math.sqrt(power / np) * 10 ** (-18 / 20);
  return y.map((v, i) => (v + noise[i] * g) * 0.6);
}
const wav = (f) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", f, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], { maxBuffer: 1e8 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

const rows = [];
let n = 0;
for (const [i, item] of items.entries()) for (const v of VOICES) for (const said of ["ok", ...item.checks.flatMap((c, k) => c.alts.map((a) => `${k}-${a.kind}`))]) {
  const f = `${dir}/${i}_${said}_${v}.wav`;
  if (n++ % parts !== part || !existsSync(f)) continue;
  seed = 1 + n;
  const x = wav(f);
  for (const s of said === "ok" ? [x, room(x)] : [n % 2 ? x : room(x)]) rows.push({ i, v, said, ...(await measure(model, s, item)) });
  if (said === "ok" && v === 2) rows.push({ i, v, said: "anderes", ...(await measure(model, x, items[(i + 7) % items.length])) });
}
writeFileSync(out, JSON.stringify(rows));
console.log("fertig", rows.length);
