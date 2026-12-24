// Lautmodell: Wie gut passt ein Ton zu einer Lautfolge? Läuft ganz auf dem Gerät, der Ton verlässt es nie.
// Modell: icefall-kws-zipformer-zh-en-3M (k2-fsa), 5 MB.
import { fbank, RATE, BINS } from "./fbank.js";

const PHONES = "AA0 AA1 AA2 AE0 AE1 AE2 AH0 AH1 AH2 AO0 AO1 AO2 AW0 AW1 AW2 AY0 AY1 AY2 B CH D DH EH0 EH1 EH2 ER0 ER1 ER2 EY0 EY1 EY2 F G HH IH0 IH1 IH2 IY0 IY1 IY2 JH K L M N NG OW0 OW1 OW2 OY0 OY1 OY2 P R S SH T TH UH0 UH1 UH2 UW0 UW1 UW2 V W Y Z ZH".split(" ");
const ID = new Map(PHONES.map((p, i) => [p, i + 3]));
const LAST = PHONES.length + 2, DIM = 320;
const CONTEXT = 0.5; // so viel von der Erwartung „das wird schon ein echtes Wort sein“ wird herausgerechnet

const add = (a, b) => { const m = Math.max(a, b); return m === -Infinity ? m : m + Math.log1p(Math.exp(-Math.abs(a - b))); };

// `ort`: onnxruntime-web, `files`: { encoder, decoder, joiner } als Bytes oder Adresse
export async function createModel(ort, files) {
  const open = (f) => ort.InferenceSession.create(f, { executionProviders: ["wasm"] });
  const [encoder, decoder, joiner] = [await open(files.encoder), await open(files.decoder), await open(files.joiner)];
  const T = 45, HOP = 32;
  const states = encoder.inputMetadata.filter((m) => m.name !== "x").map((m) => {
    const dims = m.shape.map((d) => (typeof d === "number" ? d : 1)), size = dims.reduce((a, b) => a * b, 1);
    return [m.name, () => new ort.Tensor(m.type, m.type === "int64" ? new BigInt64Array(size) : new Float32Array(size), dims)];
  });

  // Ton (16 kHz) → eine Zeile mit 320 Werten je 40 ms
  async function listen(samples) {
    const padded = new Float32Array(samples.length + RATE * 1.1);
    padded.set(samples, RATE * 0.3);
    const { frames, data } = fbank(padded);
    let state = Object.fromEntries(states.map(([name, empty]) => [name, empty()]));
    const parts = [];
    for (let p = 0; p + T <= frames; p += HOP) {
      const out = await encoder.run({ x: new ort.Tensor("float32", data.slice(p * BINS, (p + T) * BINS), [1, T, BINS]), ...state });
      parts.push(out.encoder_out.data);
      state = Object.fromEntries(states.map(([name]) => [name, out[`new_${name}`]]));
    }
    const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) { all.set(p, at); at += p.length; }
    return all;
  }

  async function context(ids) {
    const y = [0, 0, ...ids], pairs = new BigInt64Array((ids.length + 1) * 2);
    for (let i = 0; i <= ids.length; i++) { pairs[2 * i] = BigInt(y[i]); pairs[2 * i + 1] = BigInt(y[i + 1]); }
    return (await decoder.run({ y: new ort.Tensor("int64", pairs, [ids.length + 1, 2]) })).decoder_out.data;
  }
  const join = async (enc, dec, n) => (await joiner.run({ encoder_out: new ort.Tensor("float32", enc, [n, DIM]), decoder_out: new ort.Tensor("float32", dec, [n, DIM]) })).logit;

  // log P(Laute | Ton), und wie sehr das Modell diese Folge auch ohne Ton erwartet
  async function fit(enc, phones) {
    const ids = phones.map((p) => ID.get(p)), U = ids.length + 1, frames = enc.length / DIM, dec = await context(ids);
    const e = new Float32Array(frames * U * DIM), d = new Float32Array(frames * U * DIM);
    for (let t = 0; t < frames; t++) for (let u = 0; u < U; u++) { e.set(enc.subarray(t * DIM, (t + 1) * DIM), (t * U + u) * DIM); d.set(dec.subarray(u * DIM, (u + 1) * DIM), (t * U + u) * DIM); }
    const { data, dims } = await join(e, d, frames * U), V = dims[1];
    let a = new Float64Array(U).fill(-Infinity);
    a[0] = 0;
    for (let t = 0; t < frames; t++) {
      const norm = [];
      for (let u = 0; u < U; u++) { let s = -Infinity; const o = (t * U + u) * V; for (let v = 0; v < V; v++) s = add(s, data[o + v]); norm.push(s); }
      const at = (u, v) => data[(t * U + u) * V + v] - norm[u];
      for (let u = 1; u < U; u++) a[u] = add(a[u], a[u - 1] + at(u - 1, ids[u - 1]));
      a = a.map((x, u) => x + at(u, 0));
    }
    const quiet = await join(new Float32Array(U * DIM), dec, U);
    let expected = 0;
    ids.forEach((id, u) => { let s = -Infinity; for (let v = 1; v <= LAST; v++) s = add(s, quiet.data[u * V + v]); expected += quiet.data[u * V + id] - s; });
    return { score: a[U - 1], expected };
  }

  // Um wie viel besser passt der richtige Laut als der falsche? Je höher, desto klarer.
  async function compare(enc, right, wrongs) {
    const ok = await fit(enc, right), out = [];
    for (const wrong of wrongs) { const w = await fit(enc, wrong); out.push(ok.score - w.score - CONTEXT * (ok.expected - w.expected)); }
    return { score: ok.score, margins: out };
  }

  // Was am ehesten gesagt wurde, frei erkannt
  async function hear(enc) {
    const said = [], hist = [0, 0], frames = enc.length / DIM;
    let total = 0;
    for (let t = 0; t < frames; t++) for (let k = 0; k < 4; k++) {
      const dec = (await decoder.run({ y: new ort.Tensor("int64", BigInt64Array.from(hist.slice(-2), BigInt), [1, 2]) })).decoder_out.data;
      const { data } = await join(enc.slice(t * DIM, (t + 1) * DIM), dec, 1);
      let best = 0, s = -Infinity;
      for (let v = 0; v < data.length; v++) { s = add(s, data[v]); if (v <= LAST && data[v] > data[best]) best = v; }
      if (k < 3 || best === 0) total += data[k === 3 ? 0 : best] - s;
      if (best < 3) break;
      hist.push(best); said.push(PHONES[best - 3]);
    }
    return { said, score: total };
  }
  return { listen, compare, hear };
}
