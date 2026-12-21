// Bewegung: Seitenwechsel, Lichtfunken, hochzählende Zahlen. Wer weniger Bewegung eingestellt hat, bekommt keine.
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

// Wechselt die Ansicht. Das angetippte Bild wächst dabei in die neue Seite hinein (und beim Zurückgehen wieder in seine Kachel).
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
export const focusMode = (on) => document.body.classList.toggle("focus", on);

const COLORS = ["#ffcf3f", "#ffe9a3", "#ffd766", "#fff6d8"];

// Lichtfunken steigen aus einem Element auf.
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
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5, reach = 60 + Math.random() * 80, size = 6 + Math.random() * 8;
    s.style.cssText = `width:${size}px;height:${size}px;background:${COLORS[i % COLORS.length]}`;
    layer.append(s);
    const x = Math.cos(angle) * reach, y = Math.sin(angle) * reach;
    return s.animate([
      { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
      { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x * 1.15}px,${y - 50}px) scale(0)`, opacity: 0 },
    ], { duration: 750 + Math.random() * 350, easing: "cubic-bezier(.16,.84,.44,1)" }).finished;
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
