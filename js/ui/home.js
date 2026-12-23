// „Heute“: oben der See, darunter der Tauchgang durch die heutige Runde.
import { h, icon, setChildren } from "./dom.js";
import { missionCard } from "./mission.js";
import { weekScene, weekText } from "./week.js";
import { motif, bubbles, fishes, seabed, buoy, swimmingLou } from "./art.js";
import { claudeLink } from "../bridge.js";
import { chatLevel } from "../progress.js";
import { buildRound } from "../plan.js";
import { phraseById, wordById, lessonById, sceneById } from "../content.js";
import { checkNotice } from "./scenes.js";
import { themeScene } from "../scenes.js";
import { skyStrip } from "./sky.js";
import { stepName, stepIcon } from "./round.js";
import { LEVEL_AREAS, LEVEL_NAMES, levelOf } from "../level.js";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Guten Morgen!";
  if (hour < 18) return "Guten Tag!";
  return "Guten Abend!";
}

// Ein kleiner Vorgeschmack auf jeden Schritt.
function taste(step, state) {
  if (step.type === "grammar") return { text: lessonById(step.lessonId).title };
  if (step.type === "talk") return { text: sceneById(step.sceneId).title };
  if (step.type === "form") return { text: step.items[0].word ?? step.items[0].task ?? step.items[0].title ?? step.items[0].de };
  if (!step.itemIds.length) return { text: step.repairs[0].de };
  const cards = step.itemIds.map((id) => phraseById(id, state) ?? wordById(id, state)).filter(Boolean);
  return step.area === "vocab" ? { en: true, text: cards.slice(0, 3).map((c) => c.en).join(", ") } : { en: true, text: cards[0]?.en };
}
const AREA = (step) => (step.type === "items" ? step.area : step.type === "form" ? "speak" : step.type);

export function renderHome(view, ctx) {
  const { state } = ctx;
  const doneToday = state.practiceDays.includes(ctx.today());
  ctx.setHeader(doneToday ? "Heute schon geübt" : greeting());
  const steps = buildRound({ state, content: ctx.content, today: ctx.today() });
  const theme = themeScene(state, ctx.content.scenes);
  const overall = LEVEL_NAMES[Math.round(LEVEL_AREAS.reduce((n, a) => n + levelOf(state, a), 0) / LEVEL_AREAS.length)];
  const tool = (href, art, title, attrs) => h("a", { class: "tool", href, ...attrs }, motif(art), h("strong", {}, title));
  setChildren(view,
    weekScene(ctx, { mood: doneToday ? "happy" : "idle" }),
    h("div", { class: "deep" }, bubbles(12), fishes("f1"), fishes("f2"),
      h("p", { class: "week-text" }, weekText(ctx)),
      h("a", { class: "start-round", href: "#runde" },
        h("span", { class: "nav-text" }, h("span", { class: "start-title" }, doneToday ? "Noch eine Runde" : "Heutige Runde"), h("span", { class: "start-sub" }, "Etwa 12 Minuten")),
        h("span", { class: "start-mic" }, icon("mic"))),
      h("div", { class: "under-start" }, h("a", { class: "level-link", href: "#runde/kurz" }, icon("chat"), h("span", {}, "Kurze Runde")), h("a", { class: "level-link", href: "#schwierigkeit" }, icon("gear"), h("span", {}, "Stufe: ", h("strong", {}, overall)))),
      !state.level.date && h("a", { class: "notice", href: "#einstufung" }, buoy(true),
        h("span", { class: "nav-text" }, h("strong", {}, "Finde dein Niveau"), h("span", { class: "small" }, "4 Minuten, dann beginnt die Runde auf deiner Stufe.")), icon("next")),
      checkNotice(ctx),
      h("section", { class: "dive" },
        h("div", { class: "diver", "aria-hidden": "true" }, swimmingLou({ cls: "diving" })),
        h("h2", {}, "Darum geht es heute"),
        h("a", { class: "theme-line", href: `#gespraeche/${theme.id}` }, "Thema der Woche: ", h("strong", {}, theme.title)),
        h("ol", { class: "dive-steps" }, steps.map((s) => {
          const t = taste(s, state);
          return h("li", { "data-step": AREA(s) }, h("i", {}, icon(stepIcon(s))), h("span", { class: "nav-text" }, h("span", { class: "small" }, stepName(s)), h("strong", {}, t.text)));
        }))),
      missionCard(ctx),
      skyStrip(ctx),
      h("div", { class: "tools" },
        tool("#anruf", "call", "Gleich Videoanruf"),
        tool(claudeLink("sagen", "", chatLevel(state)), "howto", "Wie sag ich\u00a0…?", { target: "_blank", rel: "noopener" }),
        tool("#fortschritt", "stats", "Mein Fortschritt")),
      seabed()));
}
