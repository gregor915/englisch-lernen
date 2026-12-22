// Tagesrunde: Schritte aus dem Plan nacheinander, dann der Abschluss.
import { h, setChildren } from "./dom.js";
import { buildRound } from "../plan.js";
import { itemsForCards, runExercises } from "./exercise.js";
import { takeExercises, recordExercise, toItems } from "../lessons.js";
import { lessonExplanation } from "./grammar.js";
import { showPartner } from "./partner.js";
import { missionCard } from "./mission.js";
import { motif } from "./art.js";
import { finale } from "./finale.js";
import { burst, buzz, focusMode } from "./motion.js";
import { weekScene, weekText } from "./week.js";
import { lessonById, roleplayById } from "../content.js";
import { markPracticed, spokenOn, suggestedLesson, markSuggested } from "../progress.js";
import { levelOf } from "../level.js";
import { askDifficulty } from "./difficulty.js";
import { go } from "../router.js";

const TITLE = "Heutige Runde";
const stepArt = (step) => (step.type === "grammar" ? "grammar" : step.type === "roleplay" ? "roleplay" : step.area === "vocab" ? "little-words" : "phrases");
export const stepName = (step, short = false) => (step.type === "grammar" ? "Grammatik" : step.type === "roleplay" ? (short ? "Gespräch" : "Ein kleines Gespräch") : step.area === "vocab" ? (short ? "Wörter" : "Vokabeln") : short ? "Sätze" : "Sätze sprechen");
const AREA = (step) => (step.type === "grammar" ? "grammar" : step.area === "vocab" ? "vocab" : "speak");
export const stepIcon = (step) => (step.type === "grammar" ? "layers" : step.type === "roleplay" ? "video" : step.area === "vocab" ? "book" : "chat");

export function startRound(view, ctx) {
  const { state } = ctx;
  const steps = buildRound({ state, content: ctx.content, today: ctx.today() });
  ctx.setHeader(TITLE, "#heute");
  const opts = { ctx, title: TITLE, showSummary: false, onQuit: () => go("#heute") };

  const practiced = new Set();

  const run = (index) => {
    if (index >= steps.length) { finish(); return; }
    const step = steps[index];
    const label = stepName(step);
    const next = (summary) => { for (const a of summary?.areas ?? []) practiced.add(a); intro(index + 1); };
    if (step.type === "items") {
      runExercises(view, itemsForCards(step.itemIds, step.newIds, ctx), { ...opts, label, onFinish: next });
    } else if (step.type === "grammar") {
      const lesson = lessonById(step.lessonId);
      const practice = () => runExercises(view, toItems(takeExercises(state, lesson, step.limit), levelOf(state, "grammar")), { ...opts, label, onStep: (correct) => recordExercise(state, lesson, correct, ctx.today()), onFinish: next });
      if (!step.withExplanation) { practice(); return; }
      setChildren(view, lessonExplanation(ctx, lesson), h("button", { class: "btn primary big", type: "button", onClick: practice }, "Üben"));
      window.scrollTo(0, 0);
    } else {
      const roleplay = roleplayById(step.roleplayId);
      showPartner(view, ctx, { roleplay, back: "#heute", after: h("button", { class: "btn big", type: "button", onClick: () => { ctx.setHeader(TITLE, "#heute"); next(); } }, "Runde abschließen") });
    }
  };

  // Kurze Verschnaufpause vor jedem weiteren Schritt.
  const intro = (index) => {
    if (index >= steps.length) { finish(); return; }
    focusMode(true);
    document.body.dataset.area = AREA(steps[index]);
    setChildren(view, h("div", { class: "summary pause" }, motif(stepArt(steps[index]), { plate: false }),
      h("div", { class: "path-dots", "aria-hidden": "true" }, steps.map((_, i) => h("i", { class: i < index ? "done" : i === index ? "now" : "" }))),
      h("p", { class: "muted" }, `Schritt ${index + 1} von ${steps.length}`),
      h("h2", { class: "display" }, stepName(steps[index])),
      h("button", { class: "btn primary big", type: "button", onClick: () => run(index) }, "Weiter")));
    window.scrollTo(0, 0);
  };

  const finish = () => {
    markPracticed(state, ctx.today());
    const n = spokenOn(state, ctx.today());
    const lesson = lessonById(suggestedLesson(state, ctx.today()));
    if (lesson) markSuggested(state, lesson.id, ctx.today());
    ctx.save();
    setChildren(view,
      h("div", { class: "light-up" }, weekScene(ctx, { mood: "happy" })),
      h("h2", { class: "display" }, "Geschafft!"),
      h("p", { class: "big-line" }, n ? `Heute hast du ${n} ${n === 1 ? "Satz" : "Sätze"} laut gesagt!` : "Schön, dass du heute geübt hast!"),
      h("p", {}, weekText(ctx)),
      askDifficulty(ctx, practiced),
      lesson && h("section", { class: "card" }, h("p", {}, "Beim Reden ist mir ein Thema öfter aufgefallen. Magst du es dir ansehen?"), h("a", { class: "btn", href: `#grammatik/lektion/${lesson.id}` }, lesson.title)),
      missionCard(ctx),
      h("a", { class: "btn primary big", href: "#heute" }, "Fertig"));
    window.scrollTo(0, 0);
    setTimeout(() => burst(view.querySelector(".buoy.today"), 26), 700); // wenn die Boje aufleuchtet
    buzz(30);
  };

  run(0);
}
