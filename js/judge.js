// Bewertet freie Antworten: nach dem Sinn, nicht nach dem Wortlaut.
import { covered, means } from "./ideas.js";
import { normalize } from "./match.js";

export const FREE = new Set(["react", "ask", "describe", "retell", "tell"]);
export const tellGoal = (step) => [0, 15, 20, 30, 45, 60][step];

// `memo` sammelt über mehrere Anläufe. Ergebnis: { ok, note, missing }
export function judge(item, alternatives, memo, step = 3) {
  if (item.kind === "retell") {
    const now = covered(alternatives, item.points.map((p) => p.spec));
    memo.points = item.points.map((_, i) => !!(memo.points?.[i] || now[i]));
    return { ok: memo.points.filter(Boolean).length >= item.need, missing: item.points.filter((_, i) => !memo.points[i]).map((p) => p.label) };
  }
  if (item.kind === "tell") {
    memo.words = (memo.words ?? 0) + normalize(alternatives[0] ?? "").length;
    return { ok: memo.words >= tellGoal(step), left: Math.max(0, tellGoal(step) - memo.words) };
  }
  if (item.kind === "describe" && alternatives.length && alternatives.every((a) => means(a, item.target))) return { ok: false, note: "Das ist schon das Wort selbst. Tu so, als wäre es dir entfallen." };
  return { ok: alternatives.some((a) => (item.specs ?? [item.spec]).some((s) => means(a, s)) && !(item.kind === "describe" && means(a, item.target))) };
}
