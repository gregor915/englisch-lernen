// Start der App: Zustand laden, Routen rendern.
import { loadState, saveState, STORAGE_KEY } from "./storage.js";
import { isoWeekKey, todayStr } from "./dates.js";
import { noteWeek } from "./level.js";
import { rolloverTheme } from "./scenes.js";
import { parseRoute } from "./router.js";
import { rolloverMission } from "./progress.js";
import { abortListening, stopSpeaking } from "./speech.js";
import { CONTENT } from "./content.js";
import { icon } from "./ui/dom.js";
import { renderTabbar } from "./ui/tabbar.js";
import { renderHome } from "./ui/home.js";
import { renderOnboarding } from "./ui/onboarding.js";
import { renderSettings } from "./ui/settings.js";
import { renderSpeak } from "./ui/speak.js";
import { renderVocab } from "./ui/vocab.js";
import { renderGrammar } from "./ui/grammar.js";
import { renderPartner } from "./ui/partner.js";
import { renderParcel } from "./ui/parcel.js";
import { renderCallPrep } from "./ui/callprep.js";
import { startRound } from "./ui/round.js";
import { renderSky } from "./ui/sky.js";
import { renderStats } from "./ui/stats.js";
import { renderPlacement } from "./ui/placement.js";
import { renderDifficulty } from "./ui/difficulty.js";
import { renderScenes, renderCheck } from "./ui/scenes.js";
import { renderFree } from "./ui/free.js";
import { changePage, setTitle } from "./ui/motion.js";
import "./ui/follow.js";

const state = loadState();
const view = document.getElementById("view");
const titleEl = document.getElementById("title");
const backEl = document.getElementById("back");
const settingsEl = document.getElementById("settings-link");
backEl.append(icon("back"));
settingsEl.append(icon("gear"));

let leaveHandlers = [];

// Die App kann in zwei Tabs offen sein (Rückweg von der Claude-Seite). Darum vor dem Weiterarbeiten nachsehen,
// ob ein anderer Tab etwas gespeichert hat, statt es zu überschreiben.
let lastSaved = null;
const stored = () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } };
function save() {
  saveState(state);
  lastSaved = stored();
}
function adopt(next) {
  // Dasselbe settings-Objekt behalten, damit offene Ansichten nicht auf alte Werte zeigen.
  const settings = Object.assign(state.settings, next.settings);
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, next, { settings });
}
function pull() {
  const now = stored();
  if (!now || now === lastSaved) return false;
  adopt(loadState());
  lastSaved = now;
  return true;
}

const ctx = {
  state,
  content: CONTENT,
  save,
  today: () => todayStr(),
  render: () => render(),
  onLeave: (fn) => leaveHandlers.push(fn),
  setHeader(title, backHash = null) {
    setTitle(titleEl, title, !backHash);
    document.body.dataset.depth = backHash ? "sub" : "top";
    document.title = title === "Englisch sprechen" ? title : `${title} – Englisch sprechen`;
    backEl.hidden = !backHash;
    if (backHash) backEl.setAttribute("href", backHash);
  },
  replaceState(next) {
    adopt(next);
    startDay();
    save();
  },
};

const VIEWS = {
  heute: renderHome,
  start: renderOnboarding,
  einstellungen: renderSettings,
  sprechen: renderSpeak,
  vokabeln: renderVocab,
  grammatik: renderGrammar,
  runde: startRound,
  chat: renderPartner,
  merken: renderParcel,
  anruf: renderCallPrep,
  fortschritt: renderStats,
  himmel: renderSky,
  einstufung: renderPlacement,
  schwierigkeit: renderDifficulty,
  gespraeche: renderScenes,
  pruefung: renderCheck,
  frei: renderFree,
};

// Jeder Bereich hat seine Farbe.
const AREA_OF_ROUTE = { sprechen: "speak", gespraeche: "speak", pruefung: "speak", frei: "speak", chat: "speak", anruf: "speak", vokabeln: "vocab", grammatik: "grammar", fortschritt: "done", himmel: "done", merken: "done", einstufung: "done", schwierigkeit: "done" };

function render() {
  const route = parseRoute(location.hash);
  if (!state.settings.onboarded && route.name !== "start") { location.replace("#start"); return; }
  startDay();
  save();
  document.body.dataset.route = route.name;
  document.body.dataset.area = AREA_OF_ROUTE[route.name] ?? "heute";
  for (const fn of leaveHandlers) { try { fn(); } catch { /* weiter */ } }
  leaveHandlers = [];
  abortListening();
  stopSpeaking();
  settingsEl.hidden = route.name === "start" || route.name === "einstellungen";
  renderTabbar(document.getElementById("tabs"), route.name);
  view.replaceChildren();
  VIEWS[route.name](view, ctx, route.params);
  window.scrollTo(0, 0);
}

// Jede Seite beginnt oben, auch nach dem Neuladen.
history.scrollRestoration = "manual";

// Neue Woche → neues Thema, neuer Satz. Die App kann tagelang offen bleiben, darum nicht nur beim Start.
let day = null;
function startDay() {
  day = todayStr();
  rolloverMission(state, CONTENT.missions.length, day);
  rolloverTheme(state, CONTENT.scenes, day);
  noteWeek(state, isoWeekKey(day));
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") refresh();
});
window.addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) refresh(); });
function refresh() {
  const changed = pull();
  if ((changed || day !== todayStr()) && parseRoute(location.hash).name === "heute") render();
}
let shown = location.hash;
window.addEventListener("hashchange", () => {
  const from = shown;
  shown = location.hash;
  changePage(render, from, shown);
});
render();

// Offline und schneller Start. Kommt beim Öffnen eine neue Fassung an, wird sie gleich gezeigt, solange noch nichts läuft.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.search === "?sw")) {
  const known = !!navigator.serviceWorker.controller, opened = Date.now();
  navigator.serviceWorker.register("sw.js").catch(() => { /* geht auch ohne */ });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (known && Date.now() - opened < 15000 && parseRoute(location.hash).name === "heute") location.reload();
  });
}
