// Bündelt das Anthropic-SDK in eine einzige Browser-Datei: vendor/anthropic.js
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
await build({
  entryPoints: [path.join(root, "tools/vendor-entry.mjs")],
  bundle: true,
  format: "esm",
  platform: "browser",
  minify: true,
  legalComments: "eof",
  outfile: path.join(root, "vendor/anthropic.js"),
});
console.log("vendor/anthropic.js gebaut");
