// Schreibt sw.js: Liste aller Dateien der App und ein Stempel aus ihrem Inhalt. Vor jedem Hochladen: npm run build:sw
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const walk = (dir) => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

export function serviceWorker() {
  const files = ["index.html", "manifest.webmanifest", ...["css", "data", "fonts", "icons", "js"].flatMap(walk)].filter((f) => !f.startsWith("js/partner/") && !f.endsWith(".txt") && !f.endsWith(".md")).sort();
  const hash = createHash("sha256");
  for (const f of files) hash.update(f).update(readFileSync(path.join(ROOT, f)));
  const source = readFileSync(path.join(ROOT, "tools/sw-template.js"), "utf8");
  return source.replace("__VERSION__", hash.digest("hex").slice(0, 12)).replace("__FILES__", JSON.stringify(files));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(path.join(ROOT, "sw.js"), serviceWorker()); console.log("sw.js geschrieben"); }
