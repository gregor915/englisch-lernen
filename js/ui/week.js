import { lakeScene, seasonOf, isNight } from "./art.js";
import { weekProgress } from "../progress.js";
import { weekDays } from "../dates.js";

export function weekText(ctx) {
  const { done, goal } = weekProgress(ctx.state, ctx.today());
  return done >= goal ? `Wochenziel erreicht: ${done} von ${goal} Tagen!` : `${done} von ${goal} Tagen geschafft`;
}

// Der Steg am See: Jeder Übungstag lässt eine Laterne leuchten, das Wochenziel den Leuchtturm.
export function weekScene(ctx) {
  const now = new Date();
  const { done, goal, days } = weekProgress(ctx.state, ctx.today());
  return lakeScene({
    season: seasonOf(now.getMonth() + 1), night: isNight(now.getHours()),
    days, today: weekDays(ctx.today()).indexOf(ctx.today()), goalReached: done >= goal,
    label: `Diese Woche: ${done} von ${goal} Tagen geübt`,
  });
}
