import { h, icon } from "./dom.js";
import { currentMission, completeMission } from "../progress.js";
import { speak, rateFor } from "../speech.js";
import { enText } from "./follow.js";
import { buzz } from "./motion.js";
import { bottle } from "./art.js";

// Karte „Satz für das nächste Gespräch“ – aktualisiert sich beim Abhaken selbst.
export function missionCard(ctx, { celebrate = false } = {}) {
  const current = currentMission(ctx.state, ctx.content.missions);
  if (!current) return null;
  const { mission, done } = current;
  const card = h("section", { class: `card mission${celebrate ? " celebrate" : ""}` },
    bottle(),
    h("h2", {}, "Satz für den nächsten Anruf"),
    h("p", { class: "mission-line" }, enText(mission.en, "big"),
      h("button", { class: "icon-btn inline", type: "button", "aria-label": "Satz anhören", onClick: () => speak(mission.en, { rate: rateFor(ctx.state.settings) }) }, icon("speaker"))),
    h("p", { class: "de" }, mission.de),
    h("p", { class: "muted small" }, mission.tipDe),
    done
      ? h("p", { class: "success", role: "status" }, icon("check"), "Gesagt")
      : h("button", { class: "btn", type: "button", onClick: () => { completeMission(ctx.state); ctx.save(); const next = missionCard(ctx, { celebrate: true }); card.replaceWith(next); buzz(); } }, "Habe ich gesagt"));
  return card;
}
