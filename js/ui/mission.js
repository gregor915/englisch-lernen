import { h, icon } from "./dom.js";
import { currentMission, completeMission } from "../progress.js";
import { speak, rateFor } from "../speech.js";
import { enText } from "./follow.js";
import { burst, buzz } from "./motion.js";
import { bottle } from "./art.js";

// Karte „Mission der Woche“ – aktualisiert sich beim Abhaken selbst.
export function missionCard(ctx, { celebrate = false } = {}) {
  const current = currentMission(ctx.state, ctx.content.missions);
  if (!current) return null;
  const { mission, done } = current;
  const card = h("section", { class: `card mission${celebrate ? " celebrate" : ""}` },
    bottle(),
    h("h2", {}, "Mission der Woche"),
    h("p", { class: "mission-line" }, enText(mission.en, "big"),
      h("button", { class: "icon-btn inline", type: "button", "aria-label": "Mission anhören", onClick: () => speak(mission.en, { rate: rateFor(ctx.state.settings) }) }, icon("speaker"))),
    h("p", { class: "de" }, mission.de),
    h("p", { class: "muted small" }, mission.tipDe),
    done
      ? h("p", { class: "success", role: "status" }, icon("check"), "Geschafft diese Woche")
      : h("button", { class: "btn", type: "button", onClick: () => { completeMission(ctx.state); ctx.save(); const next = missionCard(ctx, { celebrate: true }); card.replaceWith(next); burst(next.querySelector(".success")); buzz(); } }, "Hab ich gesagt!"));
  return card;
}
