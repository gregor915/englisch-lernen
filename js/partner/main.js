// Start der Claude-Seite. Sie läuft auf claude.ai und wird mit „npm run build:partner“ zu einer Datei gebündelt.
import { h, icon } from "../ui/dom.js";
import { CONTENT } from "../content.js";
import { parsePartnerHash, emptyParcel, isEmptyParcel, parcelLink, APP_URL } from "../bridge.js";
import { abortListening, stopSpeaking, useVoiceEngine } from "../speech.js";
import { claudeVoice } from "./claude-voice.js";
import { changePage, setTitle } from "../ui/motion.js";
import "../ui/follow.js";
import { openChat } from "./chat.js";
import { renderStart, renderHowTo, renderPhrases, renderExplain, renderExercises } from "./pages.js";

const view = document.getElementById("view");
const titleEl = document.getElementById("title");
const backEl = document.getElementById("back");
const parcelEl = document.getElementById("parcel");
backEl.append(icon("back"));

useVoiceEngine(claudeVoice);

let leaveHandlers = [];
let buttons = [];

const ctx = {
  content: CONTENT,
  parcel: emptyParcel(),
  onLeave: (fn) => leaveHandlers.push(fn),
  setHeader: (title) => { const top = document.body.dataset.route === "start"; setTitle(titleEl, title, top); document.body.dataset.depth = top ? "top" : "sub"; },
  // Nach jeder Änderung: alle Rückwege tragen das aktuelle Päckchen.
  changed() {
    const { phrases, words } = ctx.parcel;
    const n = phrases.length + words.length;
    const href = isEmptyParcel(ctx.parcel) ? APP_URL : parcelLink(ctx.parcel);
    for (const b of [...buttons, parcelEl, ...(document.body.dataset.route === "start" ? [backEl] : [])]) b.setAttribute("href", href);
    parcelEl.textContent = n ? `${n} gemerkt: in die App übernehmen` : "";
    parcelEl.hidden = !n;
  },
  backButton(label, cls = "btn primary big") {
    const link = h("a", { class: cls, target: "_blank", rel: "noopener", onClick: taken }, label);
    buttons.push(link);
    queueMicrotask(ctx.changed);
    return link;
  },
};

// Übernommen: mit einem frischen Päckchen weitermachen, damit nichts doppelt zählt.
function taken() {
  setTimeout(() => { Object.assign(ctx.parcel, emptyParcel()); parcelEl.hidden = true; }, 0);
}
parcelEl.addEventListener("click", taken);
backEl.addEventListener("click", () => { if (document.body.dataset.route === "start") taken(); });

const VIEWS = {
  start: renderStart, sagen: renderHowTo, saetze: renderPhrases, erklaeren: renderExplain, uebungen: renderExercises,
  rolle: (v, c, { id, level }) => openChat(v, c, { roleplayId: id, level }),
  plaudern: (v, c, { id, level }) => openChat(v, c, { personaId: id, level }),
};

function render() {
  const route = parsePartnerHash(location.hash);
  for (const fn of leaveHandlers) fn();
  leaveHandlers = [];
  buttons = [];
  abortListening();
  stopSpeaking();
  document.body.dataset.route = route.kind;
  document.body.dataset.area = { erklaeren: "grammar", uebungen: "grammar", start: "heute" }[route.kind] ?? "speak";
  // Der Pfeil oben links: aus einem Gespräch zur Übersicht, von der Übersicht zurück in die App.
  const top = route.kind === "start";
  backEl.hidden = false;
  backEl.setAttribute("aria-label", top ? "Zur App" : "Zur Übersicht");
  backEl.toggleAttribute("target", top); if (top) backEl.setAttribute("target", "_blank"); else backEl.setAttribute("href", "#start-l1");
  view.replaceChildren();
  VIEWS[route.kind](view, ctx, route);
  ctx.changed();
  window.scrollTo(0, 0);
}
let shown = location.hash;
window.addEventListener("hashchange", () => { const from = shown; shown = location.hash; changePage(render, from, shown); });
render();
