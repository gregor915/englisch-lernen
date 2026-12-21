// Start der App: Zustand laden, Routen rendern.
import { loadState, saveState } from "./storage.js";
import { todayStr } from "./dates.js";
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
import { renderChat } from "./ui/chat.js";
import { renderHowTo } from "./ui/howto.js";
import { renderCallPrep } from "./ui/callprep.js";
import { startRound } from "./ui/round.js";
import { renderStats } from "./ui/stats.js";

const state = loadState();
const view = document.getElementById("view");
const titleEl = document.getElementById("title");
const backEl = document.getElementById("back");
const settingsEl = document.getElementById("settings-link");
backEl.append(icon("back"));
settingsEl.append(icon("gear"));

let leaveHandlers = [];

const ctx = {
  state,
  content: CONTENT,
  save: () => saveState(state),
  hasAI: () => !!state.settings.apiKey,
  today: () => todayStr(),
  render: () => render(),
  onLeave: (fn) => leaveHandlers.push(fn),
  setHeader(title, backHash = null) {
    titleEl.textContent = title;
    document.title = title === "Englisch sprechen" ? title : `${title} – Englisch sprechen`;
    backEl.hidden = !backHash;
    if (backHash) backEl.setAttribute("href", backHash);
  },
  replaceState(next) {
    // Dasselbe settings-Objekt behalten, damit offene Ansichten nicht auf alte Werte zeigen.
    const settings = Object.assign(state.settings, next.settings);
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next, { settings });
    startDay();
    saveState(state);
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
  chat: renderChat,
  "wie-sag-ich": renderHowTo,
  anruf: renderCallPrep,
  fortschritt: renderStats,
};

function render() {
  const route = parseRoute(location.hash);
  if (!state.settings.onboarded && route.name !== "start") { location.replace("#start"); return; }
  startDay();
  saveState(state);
  document.body.dataset.route = route.name;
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

// Neue Woche → neue Mission. Die App kann tagelang offen bleiben, darum nicht nur beim Start.
let day = null;
function startDay() {
  day = todayStr();
  rolloverMission(state, CONTENT.missions.length, day);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" || day === todayStr()) return;
  if (parseRoute(location.hash).name === "heute") render();
});
window.addEventListener("hashchange", render);
render();
