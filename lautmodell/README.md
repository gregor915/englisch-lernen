# Lautmodell für die Ausspracheprüfung

- `encoder.onnx`, `decoder.onnx`, `joiner.onnx`: icefall-kws-zipformer-zh-en-3M-2025-12-20 (chunk 16, int8) aus den Releases von
  [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/kws-models). Lizenz laut Modellkarte: Apache-2.0.
- `ort*`: [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) 1.31.1, MIT. `ort-wasm.gz.bin` ist die Datei `ort-wasm-simd-threaded.wasm`, mit gzip gepackt.
- `woerter.gz.bin`: Aussprachewörterbuch `en.phone` aus demselben Paket, gepackt mit `tools/sounds/words.py`.
- `noten.bin`: eigenes kleines Netz, das jeden Laut benotet. Trainiert in `tools/sounds/training/`, unter anderem mit
  [speechocean762](https://github.com/jimbozhang/speechocean762) (CC BY 4.0).

Alles läuft auf dem Gerät. Geladen wird der Ordner bei der ersten Sprechübung im Hintergrund (rund 11 MB, nicht im Datensparmodus).
