// Klangbild eines Tons: 80 Mel-Bänder alle 10 ms, wie das Lautmodell sie gelernt hat (Kaldi-Rechnung).
const RATE = 16000, SIZE = 400, STEP = 160, FFT = 512, BINS = 80, LOW = 20, HIGH = 7600;
const mel = (f) => 1127 * Math.log(1 + f / 700);

const WINDOW = Float64Array.from({ length: SIZE }, (_, i) => (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (SIZE - 1))) ** 0.85);
const BANDS = (() => {
  const lo = mel(LOW), step = (mel(HIGH) - lo) / (BINS + 1), out = [];
  for (let b = 0; b < BINS; b++) {
    const left = lo + b * step, mid = left + step, right = mid + step, weights = [];
    let first = -1;
    for (let i = 0; i < FFT / 2; i++) {
      const m = mel((i * RATE) / FFT);
      if (m <= left || m >= right) continue;
      if (first < 0) first = i;
      weights.push(m <= mid ? (m - left) / step : (right - m) / step);
    }
    out.push([first, weights]);
  }
  return out;
})();

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, half = len >> 1;
    for (let k = 0; k < half; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const x = re[i + half] * c - im[i + half] * s, y = re[i + half] * s + im[i + half] * c;
        re[i + half] = re[i] - x; im[i + half] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
}

// `samples`: 16 kHz, -1 bis 1. Ergebnis: { frames, data } mit frames × 80 Werten.
export function fbank(samples) {
  const n = samples.length, frames = Math.floor((n + STEP / 2) / STEP), data = new Float32Array(frames * BINS);
  const at = (i) => { while (i < 0 || i >= n) i = i < 0 ? -i - 1 : 2 * n - 1 - i; return samples[i]; };
  const x = new Float64Array(SIZE), re = new Float64Array(FFT), im = new Float64Array(FFT);
  for (let f = 0; f < frames; f++) {
    const start = STEP * f + STEP / 2 - SIZE / 2;
    let mean = 0;
    for (let i = 0; i < SIZE; i++) mean += x[i] = at(start + i);
    mean /= SIZE;
    for (let i = 0; i < SIZE; i++) x[i] -= mean;
    re.fill(0); im.fill(0);
    for (let i = SIZE - 1; i >= 0; i--) re[i] = (x[i] - 0.97 * x[Math.max(0, i - 1)]) * WINDOW[i];
    fft(re, im);
    for (let b = 0; b < BINS; b++) {
      const [first, weights] = BANDS[b];
      let sum = 0;
      for (let k = 0; k < weights.length; k++) sum += weights[k] * (re[first + k] ** 2 + im[first + k] ** 2);
      data[f * BINS + b] = Math.log(Math.max(sum, 1.1920929e-7));
    }
  }
  return { frames, data };
}
export { RATE, BINS };
