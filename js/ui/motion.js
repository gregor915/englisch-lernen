// Bewegung: Seitenwechsel, Wellenringe, Tropfen, hochzählende Zahlen. Wer weniger Bewegung eingestellt hat, bekommt keine.
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const TABS = ["heute", "sprechen", "vokabeln", "grammatik"];
const parts = (hash) => (String(hash ?? "").replace(/^#/, "") || "heute").split("/").filter(Boolean);
const depth = (p) => (TABS.includes(p[0]) ? 0 : 1) + p.length;

// Tiefer hinein nach rechts, zurück nach links, zwischen den Bereichen in Richtung der Leiste.
export function directionOf(from, to) {
  const a = parts(from), b = parts(to);
  if (b[0].startsWith("start-")) return "back"; // Übersicht der Claude-Seite
  const diff = depth(b) - depth(a);
  if (diff) return diff > 0 ? "forward" : "back";
  return TABS.indexOf(b[0]) < TABS.indexOf(a[0]) ? "back" : "forward";
}

const ART = ".motif, .portrait";
const linkTo = (hash) => (hash ? [...document.querySelectorAll("#view a[href]")].find((a) => a.getAttribute("href") === hash) : null);
const hero = () => document.querySelector("#view [data-hero]");

// Wo zuletzt getippt wurde: Von dort breitet sich die nächste Seite aus, und dort entsteht ein Wellenring.
document.addEventListener("pointerdown", (e) => {
  document.documentElement.style.setProperty("--tap-x", `${e.clientX}px`);
  document.documentElement.style.setProperty("--tap-y", `${e.clientY}px`);
  if (reduced() || !e.target.closest?.("a, button, summary")) return;
  const ring = document.createElement("i");
  ring.className = "tap-ring";
  ring.setAttribute("aria-hidden", "true");
  ring.style.left = `${e.clientX}px`;
  ring.style.top = `${e.clientY}px`;
  document.body.append(ring);
  ring.addEventListener("animationend", () => ring.remove());
}, { passive: true });

// Überschrift, deren Buchstaben nacheinander auftauchen.
export function setTitle(el, title, lively = false) {
  if (!lively || reduced()) { el.removeAttribute("aria-label"); el.textContent = title; return; }
  let i = 0;
  el.setAttribute("aria-label", title);
  el.replaceChildren(...title.split(" ").flatMap((word, n) => {
    const box = document.createElement("span");
    box.className = "word";
    for (const c of word) {
      const s = document.createElement("span");
      s.textContent = c;
      s.style.setProperty("--i", i++);
      box.append(s);
    }
    return n ? [" ", box] : [box];
  }));
}

// Wechselt die Ansicht: Die neue Seite breitet sich vom Finger aus, das angetippte Bild wandert mit.
export function changePage(render, from, to) {
  if (!document.startViewTransition || reduced() || document.visibilityState === "hidden") { render(); return; }
  const root = document.documentElement;
  root.dataset.nav = directionOf(from, to);
  const forward = root.dataset.nav === "forward";
  const old = forward ? linkTo(to)?.querySelector(ART) : hero();
  if (old) old.style.viewTransitionName = "hero";
  let fresh = null;
  const t = document.startViewTransition(() => {
    render();
    fresh = old && (forward ? hero() : linkTo(from)?.querySelector(ART));
    if (fresh) fresh.style.viewTransitionName = "hero";
  });
  t.ready.catch(() => {}); // abgebrochen, weil schon der nächste Wechsel läuft
  t.finished.finally(() => { if (fresh) fresh.style.viewTransitionName = ""; });
}

// Beim Üben zählt nur die Aufgabe: Kopf und Leiste treten zurück.
export const focusMode = (on) => { document.body.classList.toggle("focus", on); keepAwake(on); };

// Solange geübt wird, bleibt der Bildschirm an.
let lock = null, wanted = false;
async function keepAwake(on) {
  wanted = on;
  if (!on) { lock?.release().catch(() => {}); lock = null; return; }
  if (lock && !lock.released) return;
  try { const got = await navigator.wakeLock.request("screen"); if (wanted) lock = got; else got.release().catch(() => {}); } catch { /* geht auch ohne */ }
}
document.addEventListener("visibilitychange", () => { if (wanted && !document.hidden) keepAwake(true); });

const COLORS = ["#ffc531", "#ffffff", "#0d2127", "#ff7052", "#2bb3c0", "#ffffff", "#b49cff", "#0d2127"];

// Es spritzt: Tropfen und weiße Federflecken fliegen aus einem Element.
export function burst(el, count = 16) {
  if (reduced() || !el?.animate) return;
  const r = el.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "sparks";
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = `${r.left + r.width / 2}px`;
  layer.style.top = `${r.top + r.height / 2}px`;
  document.body.append(layer);
  const runs = Array.from({ length: count }, (_, i) => {
    const s = document.createElement("i");
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5, reach = 80 + Math.random() * 110, size = 7 + Math.random() * 9, square = i % 2, spin = Math.random() * 540 - 270;
    s.style.cssText = `width:${size * (square ? 1.4 : 1)}px;height:${size}px;border-radius:${square ? "3px" : "50%"};background:${COLORS[i % COLORS.length]}`;
    layer.append(s);
    const x = Math.cos(angle) * reach, y = Math.sin(angle) * reach - 50;
    return s.animate([
      { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
      { transform: `translate(${x}px,${y}px) scale(1) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x * 1.15}px,${y + 150}px) scale(.6) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.5,1)" }).finished;
  });
  Promise.allSettled(runs).then(() => layer.remove());
}

export const buzz = (ms = 18) => { try { navigator.vibrate?.(ms); } catch { /* nicht erlaubt */ } };

// Zahl, die von 0 hochzählt. Der Endwert steht von Anfang an im Text für Vorleseprogramme.
export function countUp(n) {
  const el = document.createElement("span");
  el.className = "num";
  el.textContent = String(n);
  if (reduced() || n < 2) return el;
  const start = performance.now(), time = Math.min(900, 300 + n * 20);
  const step = (now) => {
    const t = Math.min(1, (now - start) / time);
    el.textContent = String(Math.round(n * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return el;
}

// Die Statusleiste des Handys nimmt die Farbe der Seite an.
const SKY = { dawn: "#ffb48f", day: "#7fd8e4", dusk: "#a48cf5", night: "#0a2430" };
function tintStatusBar() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const scene = document.querySelector("#view > .surface, #view > .light-up > .surface");
  const css = getComputedStyle(document.body);
  const night = document.body.classList.contains("focus") && matchMedia("(prefers-color-scheme: dark)").matches;
  const color = scene ? SKY[Object.keys(SKY).find((k) => scene.classList.contains(k))] : css.getPropertyValue(night ? "--area-3" : "--area").trim();
  if (color && meta.content !== color) meta.content = color;
}
new MutationObserver(tintStatusBar).observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-area", "data-route"] });
new MutationObserver(tintStatusBar).observe(document.getElementById("view"), { childList: true });

// Hält die Bewegung an, bis das Bild wirklich zu sehen ist: Sonst ist sie beim Scrollen schon vorbei.
export function whenSeen(el, share = 0.35) {
  if (!el || !globalThis.IntersectionObserver || reduced()) return el;
  el.classList.add("wait");
  const watch = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { el.classList.remove("wait"); watch.disconnect(); } }, { threshold: share });
  watch.observe(el);
  return el;
}
