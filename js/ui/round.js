// Tagesrunde: Schritte aus dem Plan nacheinander, dann der Abschluss.
import { h, setChildren } from "./dom.js";
import { buildRound } from "../plan.js";
import { itemsForCards, runExercises } from "./exercise.js";
import { takeExercises, recordExercise, toItems } from "../lessons.js";
import { lessonExplanation } from "./grammar.js";
import { showPartner } from "./partner.js";
import { missionCard } from "./mission.js";
import { motif } from "./art.js";
import { weekScene, weekText } from "./week.js";
import { lessonById, roleplayById } from "../content.js";
import { markPracticed, spokenOn, suggestedLesson, markSuggested } from "../progress.js";
import { go } from "../router.js";

const TITLE = "Heutige Runde";
const stepArt = (step) => (step.type === "grammar" ? "grammar" : step.type === "roleplay" ? "roleplay" : step.area === "vocab" ? "little-words" : "phrases");
const stepName = (step) => (step.type === "grammar" ? "Grammatik" : step.type === "roleplay" ? "Ein kleines Gespräch" : step.area === "vocab" ? "Vokabeln" : "Sätze sprechen");

export function startRound(view, ctx) {
  const { state } = ctx;
  const steps = buildRound({ state, content: ctx.content, today: ctx.today() });
  ctx.setHeader(TITLE, "#heute");
  const opts = { ctx, title: TITLE, showSummary: false, onQuit: () => go("#heute") };

  const run = (index) => {
    if (index >= steps.length) { finish(); return; }
    const step = steps[index];
    const next = () => intro(index + 1);
    if (step.type === "items") {
      runExercises(view, itemsForCards(step.itemIds, step.newIds, ctx), { ...opts, onFinish: next });
    } else if (step.type === "grammar") {
      const lesson = lessonById(step.lessonId);
      const practice = () => runExercises(view, toItems(takeExercises(state, lesson, step.limit)), { ...opts, onStep: (correct) => recordExercise(state, lesson, correct, ctx.today()), onFinish: next });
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
    setChildren(view, h("div", { class: "summary center" }, motif(stepArt(steps[index])),
      h("p", { class: "muted" }, `Schritt ${index + 1} von ${steps.length}`),
      h("h2", { class: "display" }, stepName(steps[index])),
      h("button", { class: "btn primary big", type: "button", onClick: () => run(index) }, "Weiter")));
  };

  const finish = () => {
    markPracticed(state, ctx.today());
    const n = spokenOn(state, ctx.today());
    const lesson = lessonById(suggestedLesson(state, ctx.today()));
    if (lesson) markSuggested(state, lesson.id, ctx.today());
    ctx.save();
    setChildren(view,
      h("div", { class: "light-up" }, weekScene(ctx)),
      h("h2", { class: "display" }, "Geschafft!"),
      h("p", { class: "big-line" }, n ? `Heute hast du ${n} ${n === 1 ? "Satz" : "Sätze"} laut gesagt!` : "Schön, dass du heute geübt hast!"),
      h("p", {}, weekText(ctx)),
      lesson && h("section", { class: "card" }, h("p", {}, "Beim Reden ist mir ein Thema öfter aufgefallen. Magst du es dir ansehen?"), h("a", { class: "btn", href: `#grammatik/lektion/${lesson.id}` }, lesson.title)),
      missionCard(ctx),
      h("a", { class: "btn primary big", href: "#heute" }, "Fertig"));
    window.scrollTo(0, 0);
  };

  run(0);
}
