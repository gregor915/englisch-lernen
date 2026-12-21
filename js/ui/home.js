import { h, icon, setChildren } from "./dom.js";
import { missionCard } from "./mission.js";
import { weekScene, weekText } from "./week.js";
import { motif, skyNow, lantern } from "./art.js";
import { claudeLink } from "../bridge.js";
import { chatLevel } from "../progress.js";
import { buildRound } from "../plan.js";
import { stepName, stepIcon } from "./round.js";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Guten Morgen!";
  if (hour < 18) return "Guten Tag!";
  return "Guten Abend!";
}

export function renderHome(view, ctx) {
  const { state } = ctx;
  const doneToday = state.practiceDays.includes(ctx.today());
  ctx.setHeader(doneToday ? "Für heute geschafft!" : greeting());
  document.body.classList.toggle("night", skyNow().phase === "night");
  const steps = buildRound({ state, content: ctx.content, today: ctx.today() });
  const tile = (href, art, title, attrs) => h("a", { class: "picture-tile", href, ...attrs }, motif(art), h("strong", {}, title));
  setChildren(view,
    h("div", { class: "scene-wrap" }, weekScene(ctx, { deep: true })),
    h("div", { class: "sheet" },
      h("p", { class: "week-text" }, weekText(ctx)),
      h("a", { class: "start-round", href: "#runde" },
        h("span", { class: "nav-text" },
          h("span", { class: "start-title" }, doneToday ? "Noch eine Runde" : "Heutige Runde"),
          h("span", { class: "start-sub" }, "Etwa 10 Minuten")),
        h("span", { class: "start-mic" }, icon("mic")),
        h("span", { class: "start-steps" }, steps.map((s) => h("span", {}, h("i", {}, icon(stepIcon(s))), stepName(s, true))))),
      !state.level.date && h("a", { class: "notice", href: "#einstufung" }, lantern(true),
        h("span", { class: "nav-text" }, h("strong", {}, "Finde dein Niveau"), h("span", { class: "muted small" }, "4 Minuten, danach passt die Runde genau zu dir.")), icon("next")),
      missionCard(ctx),
      h("div", { class: "tiles three" },
        tile("#anruf", "call", "Gleich Videoanruf"),
        tile(claudeLink("sagen", "", chatLevel(state, ctx.content)), "howto", "Wie sag ich\u00a0…?", { target: "_blank", rel: "noopener" }),
        tile("#fortschritt", "stats", "Mein Fortschritt"))));
}
