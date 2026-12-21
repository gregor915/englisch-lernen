// Erzeugt die App-Symbole: Lou auf dem Wasser.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const louSource = readFileSync(new URL("../js/ui/lou.js", import.meta.url), "utf8").replace("export function", "function");
mkdirSync("icons", { recursive: true });
const browser = await chromium.launch();
for (const [file, size, radius, zoom] of [["icon-192", 192, 0.24, 0.9], ["icon-512", 512, 0.24, 0.9], ["icon-maskable-512", 512, 0, 0.76]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>
    body { margin: 0; background: transparent; }
    main { position: relative; width: 100vw; height: 100vw; overflow: hidden; border-radius: ${radius * 100}vw; background: #ffc531; }
    .lou { position: absolute; width: ${238 * zoom}vw; left: ${50 - 189 * zoom}vw; top: ${50 - 54 * zoom}vw; }
    .lou-smile { opacity: 0; }
    .lou-all > :not(.lou-neck) { display: none; }
    svg.sea { position: absolute; inset: auto 0 0; width: 100%; }
  </style><main></main>`);
  await page.addScriptTag({ content: `${louSource}; const main = document.querySelector("main"); main.append(lou()); main.insertAdjacentHTML("beforeend", '<svg class="sea" viewBox="0 0 100 24"><path d="M0 7q12.500-8 25 0t25 0 25 0 25 0v22H0z" fill="#2bb3c0"/><path d="M0 14q12.500-7 25 0t25 0 25 0 25 0v14H0z" fill="#0b4450"/></svg>')` });
  await page.screenshot({ path: `icons/${file}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
