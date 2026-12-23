import { lakeScene, skyNow, swimmingLou } from "./art.js";
import { weekProgress } from "../progress.js";
import { weekDays } from "../dates.js";

export function weekText(ctx) {
  const { done, goal } = weekProgress(ctx.state, ctx.today());
  if (done >= goal) return `Wochenziel erreicht: ${done} von ${goal} Tagen.`;
  if (!done) return `Diese Woche noch kein Übungstag, Ziel sind ${goal}.`;
  return `${done} von ${goal} Übungstagen diese Woche.`;
}

// Der See: Jeder Übungstag lässt eine Boje leuchten, das Wochenziel den Leuchtturm.
export function weekScene(ctx, { mood } = {}) {
  const { done, goal, days } = weekProgress(ctx.state, ctx.today());
  return lakeScene({
    ...skyNow(), days, today: weekDays(ctx.today()).indexOf(ctx.today()), goalReached: done >= goal,
    swimmer: swimmingLou({ mood }), label: `Diese Woche: ${done} von ${goal} Tagen geübt`,
  });
}
