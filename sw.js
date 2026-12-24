// Erzeugt von tools/build-sw.mjs aus tools/sw-template.js – nicht von Hand ändern.
// Die App liegt vollständig im Zwischenspeicher: schneller Start, und sie öffnet auch ohne Netz.
const SHELL = "app-0c30f716336b", AUDIO = "audio-1", SOUNDS = "laute-1";
const FILES = ["css/app.css","data/clips.js","data/figures.js","data/forms.js","data/grammar.js","data/missions.js","data/personas.js","data/phrases.js","data/placement.js","data/pronunciation.js","data/roleplays.js","data/scenes/alltag.js","data/scenes/check.js","data/scenes/familie.js","data/scenes/unterwegs.js","data/sound-help.js","data/sound-limits.js","data/sounds.js","data/stories.js","data/topics.js","data/variations.js","data/vocab.js","fonts/parkinsans.woff2","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","js/ai-prompts.js","js/bridge.js","js/clips.js","js/coach.js","js/content.js","js/custom.js","js/dates.js","js/dialogue.js","js/ideas.js","js/items.js","js/judge.js","js/lessons.js","js/level.js","js/main.js","js/match.js","js/plan.js","js/progress.js","js/router.js","js/scenes.js","js/sky.js","js/sounds/assess.js","js/sounds/endpoint.js","js/sounds/fbank.js","js/sounds/grade.js","js/sounds/index.js","js/sounds/judge.js","js/sounds/model.js","js/sounds/pick.js","js/sounds/recorder-worklet.js","js/sounds/recorder.js","js/sounds/sizes.js","js/sounds/slips.js","js/sounds/words.js","js/sounds/worker.js","js/speech.js","js/srs.js","js/storage.js","js/ui/art.js","js/ui/callprep.js","js/ui/difficulty.js","js/ui/dom.js","js/ui/exercise.js","js/ui/finale.js","js/ui/focus.js","js/ui/follow.js","js/ui/free.js","js/ui/grammar.js","js/ui/growth.js","js/ui/home.js","js/ui/lake.js","js/ui/lou.js","js/ui/mic.js","js/ui/mission.js","js/ui/modal.js","js/ui/motifs.js","js/ui/motion.js","js/ui/onboarding.js","js/ui/parcel.js","js/ui/partner.js","js/ui/placement.js","js/ui/pronounce.js","js/ui/round.js","js/ui/rows.js","js/ui/scenes.js","js/ui/settings.js","js/ui/sky.js","js/ui/sounds.js","js/ui/speak.js","js/ui/stage.js","js/ui/stats.js","js/ui/tabbar.js","js/ui/talk.js","js/ui/typing.js","js/ui/vocab.js","js/ui/week.js","manifest.webmanifest"];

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
