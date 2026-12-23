// Tagesrunde: Schritte aus dem Plan nacheinander, dann der Abschluss.
import { h, setChildren } from "./dom.js";
import { buildRound } from "../plan.js";
import { runExercises } from "./exercise.js";
import { itemsForCards } from "../items.js";
import { takeExercises, recordExercise, toItems } from "../lessons.js";
import { lessonExplanation } from "./grammar.js";
import { briefing, runTalk } from "./talk.js";
import { checkNotice } from "./scenes.js";
import { missionCard } from "./mission.js";
import { motif } from "./art.js";
import { burst, focusMode } from "./motion.js";
import { weekScene, weekText } from "./week.js";
import { lessonById, sceneById } from "../content.js";
import { markPracticed, spokenOn, suggestedLesson, markSuggested, weekProgress } from "../progress.js";
import { levelOf } from "../level.js";
import { FORMS, markForm } from "../coach.js";
import { settleRepair } from "../scenes.js";
import { askDifficulty } from "./difficulty.js";
import { skyGain } from "./sky.js";
import { areaGain, newMilestones, snapshot } from "./growth.js";
import { lights } from "../sky.js";
import { go } from "../router.js";

const TITLE = "Heutige Runde";
const ART = { grammar: "grammar", talk: "roleplay", form: "mine", vocab: "little-words", speak: "phrases" };
const kindOf = (step) => (step.type === "items" ? step.area : step.type);
export const stepName = (step) => ({ grammar: "Grammatik", talk: "Gespräch", vocab: "Wörter", speak: "Sätze", form: FORMS[step.form]?.title })[kindOf(step)];
const areaOf = (step) => ({ grammar: "grammar", vocab: "vocab" })[kindOf(step)] ?? "speak";
export const stepIcon = (step) => ({ grammar: "layers", talk: "video", vocab: "book", speak: "chat", form: "sparkle" })[kindOf(step)];

const repairItems = (state, repairs, today) => repairs.map((r) => ({ kind: "say", area: "speak", en: r.en, de: r.de, unrated: true, task: "Aus deinem letzten Gespräch", onDone: (ok) => settleRepair(state, r.en, ok, today) }));

export function startRound(view, ctx, [length]) {
  const { state } = ctx;
  const steps = buildRound({ state, content: ctx.content, today: ctx.today(), short: length === "kurz" });
  ctx.setHeader(TITLE, "#heute");
  const opts = { ctx, title: TITLE, showSummary: false, onQuit: () => go("#heute") };
  const practiced = new Set();
  const before = { ...snapshot(state, ctx.content), light: lights(state, ctx.content) };

  const run = (index) => {
    if (index >= steps.length) { finish(); return; }
    const step = steps[index];
    const label = stepName(step);
    const next = (summary) => { for (const a of summary?.areas ?? []) practiced.add(a); intro(index + 1); };
    if (step.type === "items") {
      runExercises(view, [...repairItems(state, step.repairs ?? [], ctx.today()), ...itemsForCards(step.itemIds, step.newIds, ctx)], { ...opts, label, onFinish: next });
    } else if (step.type === "form") {
      runExercises(view, step.items, { ...opts, label, onFinish: (s) => { markForm(state, step.form, step.items.map((x) => x.id), ctx.today()); ctx.save(); next(s); } });
    } else if (step.type === "grammar") {
      const lesson = lessonById(step.lessonId);
      const practice = () => runExercises(view, toItems(takeExercises(state, lesson, step.limit), levelOf(state, "grammar"), lesson.level), { ...opts, label, onStep: (correct) => recordExercise(state, lesson, correct, ctx.today()), onFinish: next });
      if (!step.withExplanation) { practice(); return; }
      setChildren(view, lessonExplanation(ctx, lesson), h("button", { class: "btn primary big", type: "button", onClick: practice }, "Üben"));
      window.scrollTo(0, 0);
    } else {
      const scene = sceneById(step.sceneId);
      focusMode(false);
      briefing(view, ctx, { scene, stage: step.stage, onStart: () => runTalk(view, ctx, { scene, stage: step.stage, onQuit: () => go("#heute"), onDone: () => { practiced.add("speak"); next(); } }) });
    }
  };

  // Kurze Verschnaufpause vor jedem weiteren Schritt. Vor dem Gespräch steht schon die Beschreibung.
  const intro = (index) => {
    if (index >= steps.length) { finish(); return; }
    const step = steps[index];
    if (step.type === "talk") { run(index); return; }
    focusMode(true);
    document.body.dataset.area = areaOf(step);
    setChildren(view, h("div", { class: "summary pause" }, motif(ART[kindOf(step)], { plate: false }),
      h("div", { class: "path-dots", "aria-hidden": "true" }, steps.map((_, i) => h("i", { class: i < index ? "done" : i === index ? "now" : "" }))),
      h("p", { class: "muted" }, `Schritt ${index + 1} von ${steps.length}${step.isNew ? ", neue Übung" : ""}`),
      h("h2", { class: "display" }, stepName(step)),
      step.type === "form" && h("p", { class: "why" }, FORMS[step.form].why),
      h("button", { class: "btn primary big", type: "button", onClick: () => run(index) }, "Weiter")));
    window.scrollTo(0, 0);
  };

  const finish = () => {
    const weekBefore = weekProgress(state, ctx.today());
    markPracticed(state, ctx.today());
    const week = weekProgress(state, ctx.today());
    const n = spokenOn(state, ctx.today());
    const lesson = lessonById(suggestedLesson(state, ctx.today()));
    if (lesson) markSuggested(state, lesson.id, ctx.today());
    ctx.save();
    setChildren(view,
      h("div", { class: "light-up" }, weekScene(ctx, { mood: "happy" })),
      h("h2", { class: "display" }, "Fertig für heute"),
      n > 0 && h("p", { class: "big-line" }, `${n} ${n === 1 ? "Satz" : "Sätze"} laut gesagt.`),
      h("p", {}, weekText(ctx)),
      skyGain(ctx, before.light),
      areaGain(ctx, before, practiced),
      newMilestones(ctx, before),
      askDifficulty(ctx, practiced),
      checkNotice(ctx),
      lesson && h("section", { class: "card" }, h("p", {}, "Beim Reden kam ein Thema öfter vor. Hier steht, wie es geht:"), h("a", { class: "btn", href: `#grammatik/lektion/${lesson.id}` }, lesson.title)),
      missionCard(ctx),
      h("a", { class: "btn primary big", href: "#heute" }, "Fertig"));
    window.scrollTo(0, 0);
    if (week.done >= week.goal && weekBefore.done < week.goal) setTimeout(() => burst(view.querySelector(".buoy.today"), 30), 700); // nur zum Wochenziel
  };

  run(0);
}
