# Lautmodell für die Ausspracheprüfung

- `encoder.onnx`, `decoder.onnx`, `joiner.onnx`: icefall-kws-zipformer-zh-en-3M-2025-12-20 (chunk 16, int8) aus den Releases von
  [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/kws-models). Lizenz laut Modellkarte: Apache-2.0.
- `ort*`: [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) 1.31.1, MIT. `ort-wasm.gz.bin` ist die Datei `ort-wasm-simd-threaded.wasm`, mit gzip gepackt.

Alles läuft auf dem Gerät. Geladen wird der Ordner erst, wenn jemand die Prüfung zum ersten Mal öffnet.
