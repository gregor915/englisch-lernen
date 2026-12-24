// Reicht den Ton vom Mikrofon in kleinen Stücken weiter.
registerProcessor("stuecke", class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(1280); this.n = 0; }
  process([input]) {
    const x = input[0];
    if (x) for (const v of x) { this.buf[this.n++] = v; if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice()); this.n = 0; } }
    return true;
  }
});
