// Notennetz: Wie richtig klingt ein Laut (0–2, wie Fachleute ihn bewerten würden)? Trainiert in tools/sounds/training/.
import { FAMILIES, bare } from "./model.js";

const G = FAMILIES.length, INDEX = new Map(FAMILIES.map((f, i) => [f, i])), DIM = 320;

// Datei: Kopf als JSON-Zeile { scale, nets: [[rein, mitte], …] }, dann alle Gewichte als Float32
export function readNet(bytes) {
  const cut = bytes.indexOf(10), head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, cut))), w = new Float32Array(bytes.slice(cut + 1).buffer);
  let at = 0;
  const take = (n) => w.subarray(at, (at += n));
  return { ...head, nets: head.nets.map(([n, h]) => ({ n, h, w1: take(n * h), b1: take(h), w2: take(h), b2: take(1)[0] })) };
}

function inputs(cues, phones, scale, leads) {
  const ids = phones.map((p) => INDEX.get(bare(p)));
  return cues.map((row, i) => {
    const me = ids[i], x = new Float32Array(8 + 5 * G + 3 * DIM + 2);
    let a = -99, b = -99;
    for (let g = 0; g < G; g++) if (g !== me) { a = Math.max(a, row[g]); b = Math.max(b, row[G + g]); }
    x.set([(row[me] - a) / 4, row[me] / 4, (row[G + me] - b) / 4, row[G + me] / 4, row[2 * G] / 4, row[2 * G + 1] / 4, row[2 * G + 2] / 8, row[2 * G + 3] / 8]);
    x[8 + me] = 1;
    if (i) x[8 + G + ids[i - 1]] = 1;
    if (i + 1 < ids.length) x[8 + 2 * G + ids[i + 1]] = 1;
    for (let g = 0; g < 2 * G; g++) x[8 + 3 * G + g] = row[g] / 4;
    for (let k = 0; k < 3 * DIM; k++) x[8 + 5 * G + k] = row[2 * G + 4 + k] * scale;
    if (leads[i] !== null) { x[x.length - 2] = 1; x[x.length - 1] = leads[i] / 4; }
    return x;
  });
}

// `leads`: Vorsprung vor dem typischen Fehler je Laut (−9 … 9), null wo es keinen gibt
// → je Laut { grade: 0–2, heard: der Laut, der dort am ehesten zu hören war }
export function grade(net, cues, phones, leads) {
  return inputs(cues, phones, net.scale, leads).map((x, i) => {
    let sum = 0;
    for (const { n, h, w1, b1, w2, b2 } of net.nets) {
      let out = b2;
      for (let k = 0; k < h; k++) { let s = b1[k]; for (let j = 0; j < n; j++) s += w1[j * h + k] * x[j]; if (s > 0) out += s * w2[k]; }
      sum += out;
    }
    const me = INDEX.get(bare(phones[i]));
    let best = me === 0 ? 1 : 0;
    for (let g = 0; g < G; g++) if (g !== me && cues[i][g] > cues[i][best]) best = g;
    return { grade: Math.max(0, Math.min(2, sum / net.nets.length)), heard: FAMILIES[best], lead: cues[i][best] - cues[i][me] };
  });
}
