import { lakeScene, skyNow, swimmingLou } from "./art.js";
import { weekProgress } from "../progress.js";
import { weekDays } from "../dates.js";

export function weekText(ctx) {
  const { done, goal } = weekProgress(ctx.state, ctx.today());
  if (done >= goal) return "Wochenziel geschafft: Der Leuchtturm leuchtet!";
  if (!done) return `Übe heute, dann leuchtet die erste von ${goal} Bojen.`;
  return `${done} von ${goal} Bojen ${done === 1 ? "leuchtet" : "leuchten"}. Noch ${goal - done}, dann geht der Leuchtturm an.`;
}

// Der See: Jeder Übungstag lässt eine Boje leuchten, das Wochenziel den Leuchtturm.
export function weekScene(ctx, { mood } = {}) {
  const { done, goal, days } = weekProgress(ctx.state, ctx.today());
  return lakeScene({
    ...skyNow(), days, today: weekDays(ctx.today()).indexOf(ctx.today()), goalReached: done >= goal,
    swimmer: swimmingLou({ mood }), label: `Diese Woche: ${done} von ${goal} Tagen geübt`,
  });
}
