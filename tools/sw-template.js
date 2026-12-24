// Erzeugt von tools/build-sw.mjs aus tools/sw-template.js – nicht von Hand ändern.
// Die App liegt vollständig im Zwischenspeicher: schneller Start, und sie öffnet auch ohne Netz.
const SHELL = "app-__VERSION__", AUDIO = "audio-1", SOUNDS = "laute-1";
const FILES = __FILES__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== AUDIO && k !== SOUNDS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/audio/")) { e.respondWith(keep(AUDIO, url.href)); return; }
  if (url.pathname.includes("/lautmodell/")) { e.respondWith(keep(SOUNDS, url.href)); return; } // neue Dateien dort: Nummer oben erhöhen
  const wanted = e.request.mode === "navigate" ? new URL("index.html", self.registration.scope).href : e.request;
  e.respondWith(caches.open(SHELL).then((c) => c.match(wanted, { ignoreSearch: true })).then((hit) => hit ?? fetch(e.request)));
});
// Aufnahmen und Lautmodell bleiben nach dem ersten Laden auf dem Handy.
async function keep(name, href) {
  const cache = await caches.open(name);
  const hit = await cache.match(href);
  if (hit) return hit;
  const res = await fetch(href);
  if (res.status === 200) await cache.put(href, res.clone());
  return res;
}
