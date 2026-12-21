// Erzeugt die App-Symbole: weiße Sprechblase mit kirschrotem Mikrofon auf Seeblau.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const svg = ({ radius, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <rect width="512" height="512" rx="${radius}" fill="#1f5f8b"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path d="M116 92h280a44 44 0 0 1 44 44v196a44 44 0 0 1-44 44H236l-84 66v-66h-36a44 44 0 0 1-44-44V136a44 44 0 0 1 44-44z" fill="#fff"/>
    <g fill="none" stroke="#c8323c" stroke-width="22" stroke-linecap="round">
      <rect x="226" y="130" width="60" height="112" rx="30" fill="#c8323c" stroke="none"/>
      <path d="M190 212a66 66 0 0 0 132 0M256 280v46M220 330h72"/>
    </g>
  </g></svg>`;

mkdirSync("icons", { recursive: true });
const browser = await chromium.launch();
for (const [file, size, opts] of [["icon-192", 192, { radius: 96, scale: 0.95 }], ["icon-512", 512, { radius: 96, scale: 0.95 }], ["icon-maskable-512", 512, { radius: 0, scale: 0.72 }]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:transparent">${svg(opts)}</body>`);
  await page.screenshot({ path: `icons/${file}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
