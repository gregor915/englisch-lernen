// Bündelt die Claude-Seite (js/partner) in eine einzige HTML-Datei: dist/partner.html
// Diese Datei wird als Artifact auf claude.ai veröffentlicht.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const at = (p) => path.join(root, p);
const noClips = { name: "ohne-aufnahmen", setup: (b) => b.onLoad({ filter: /data\/clips\.js$/ }, () => ({ contents: "export const CLIPS = new Set();" })) };

// claude.ai schaltet hell/dunkel über data-theme um, zusätzlich zur Einstellung des Geräts.
function themes(css) {
  const light = css.match(/:root \{([\s\S]*?)\n\}/)[1];
  const dark = css.match(/@media \(prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\n  \}/)[1];
  return `${css}\n:root[data-theme="light"] {${light.replace("color-scheme: light dark", "color-scheme: light")}\n}\n:root[data-theme="dark"] { color-scheme: dark;${dark}\n}\n`;
}

export async function buildPartner() {
  const js = await build({ entryPoints: [at("js/partner/main.js")], bundle: true, format: "iife", target: "es2022", charset: "utf8", write: false, plugins: [noClips], logLevel: "warning" });
  const css = await build({ stdin: { contents: themes(await readFile(at("css/app.css"), "utf8")), loader: "css", resolveDir: at("css") }, bundle: true, loader: { ".woff2": "dataurl" }, charset: "utf8", write: false, logLevel: "warning" });
  const page = await readFile(at("js/partner/page.html"), "utf8");
  const html = page
    .replace("/*CSS*/", () => css.outputFiles[0].text)
    .replace("/*JS*/", () => js.outputFiles[0].text.replaceAll("</script", "<\\/script"));
  await mkdir(at("dist"), { recursive: true });
  await writeFile(at("dist/partner.html"), html);
  return html.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`dist/partner.html gebaut (${Math.round((await buildPartner()) / 1024)} KB)`);
