// „Gleich Videoanruf“: fünf Sätze zum Aufwärmen.
import { h, setChildren } from "./dom.js";
import { runExercises } from "./exercise.js";
import { motif } from "./art.js";
import { missionCard } from "./mission.js";
import { daysBetween } from "../dates.js";
import { go } from "../router.js";

const COUNT = 5;

export function renderCallPrep(view, ctx) {
  const pool = ctx.content.phrases.filter((p) => p.callPrep);
  const start = daysBetween("2026-01-01", ctx.today()) * COUNT % pool.length;
  const picked = Array.from({ length: COUNT }, (_, i) => pool[(start + i) % pool.length]);
  runExercises(view, picked.map((p) => ({ kind: "repeat", area: "speak", cardId: p.id, en: p.en, alt: p.alt, de: p.de })), {
    ctx, title: "Gleich Videoanruf", showSummary: false, onQuit: () => go("#heute"),
    onFinish: () => setChildren(view,
      h("div", { class: "cover" }, motif("call"), h("h2", { class: "display" }, "Du bist bereit!")),
      h("p", {}, "Viel Spaß beim Anruf. Vielleicht passt ja auch deine Mission:"),
      missionCard(ctx),
      h("a", { class: "btn primary big", href: "#heute" }, "Fertig")),
  });
}
