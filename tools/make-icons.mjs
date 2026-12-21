// Erzeugt die App-Symbole: der Leuchtturm vom See vor einer leuchtenden Sprechblase.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const svg = ({ radius, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <rect width="512" height="512" rx="${radius}" fill="#1f5f8b"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path d="M256 62c116 0 196 74 196 172s-80 172-196 172c-22 0-43-3-62-8l-92 52 22-90C84 328 60 284 60 234 60 136 140 62 256 62z" fill="#ffd766"/>
    <path d="M196 396l18-206h84l18 206z" fill="#c8323c"/><path d="M206 280h100l5 58H201z" fill="#fff6ea"/>
    <path d="M190 176h132v24H190z" fill="#1b2a35"/><path d="M216 122h80v54h-80z" fill="#fff6ea" stroke="#1b2a35" stroke-width="14"/>
    <path d="M200 122q56-66 112 0z" fill="#a32630"/>
    <path d="M168 390h176a14 14 0 0 1 14 14v16H154v-16a14 14 0 0 1 14-14z" fill="#1b2a35"/>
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
