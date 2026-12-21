import { h, icon, setChildren } from "./dom.js";
import { missionCard } from "./mission.js";
import { weekScene, weekText } from "./week.js";
import { focusSummary } from "./focus.js";
import { motif, isNight } from "./art.js";
import { claudeLink } from "../bridge.js";
import { chatLevel } from "../progress.js";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Guten Morgen!";
  if (hour < 18) return "Schön, dass du da bist!";
  return "Guten Abend!";
}

export function renderHome(view, ctx) {
  const { state } = ctx;
  const doneToday = state.practiceDays.includes(ctx.today());
  ctx.setHeader(doneToday ? "Für heute geschafft!" : greeting());
  document.body.classList.toggle("night", isNight(new Date().getHours()));
  const tile = (href, art, title, attrs) => h("a", { class: "picture-tile", href, ...attrs }, motif(art), h("strong", {}, title));
  setChildren(view,
    h("div", { class: "scene-wrap" }, weekScene(ctx)),
    h("p", { class: "week-text" }, weekText(ctx)),
    h("a", { class: "start-round", href: "#runde" },
      h("span", { class: "nav-text" },
        h("span", { class: "start-title" }, doneToday ? "Noch eine Runde" : "Heutige Runde"),
        h("span", { class: "start-sub" }, `${focusSummary(state.settings.focus)}, etwa 10 Minuten`)),
      h("span", { class: "start-mic" }, icon("mic"))),
    missionCard(ctx),
    h("div", { class: "tiles three" },
      tile("#anruf", "call", "Gleich Videoanruf"),
      tile(claudeLink("sagen", "", chatLevel(state, ctx.content)), "howto", "Wie sag ich\u00a0…?", { target: "_blank", rel: "noopener" }),
      tile("#fortschritt", "stats", "Mein Fortschritt")));
}
