// Bereich „Grammatik“: Lektionen in fester Reihenfolge.
import { h, icon, setChildren } from "./dom.js";
import { listenRow, areaBand } from "./rows.js";
import { swimmingLou } from "./art.js";
import { runExercises } from "./exercise.js";
import { takeExercises, recordExercise, restartLesson, toItems } from "../lessons.js";
import { claudeButton } from "./partner.js";
import { lessonById } from "../content.js";
import { nextLesson, levelOf } from "../level.js";
import { go } from "../router.js";

export function renderGrammar(view, ctx, params) {
  const lesson = params[0] === "lektion" && lessonById(params[1]);
  if (lesson) renderLesson(view, ctx, lesson);
  else renderList(view, ctx);
}

function renderList(view, ctx) {
  ctx.setHeader("Grammatik");
  const { state, content } = ctx;
  const next = nextLesson(state, content.lessons);
  const done = content.lessons.filter((l) => state.grammar[l.id]?.done).length;
  setChildren(view,
    areaBand(done ? `${done} von ${content.lessons.length} Lektionen hast du geschafft.` : `${content.lessons.length} kurze Lektionen, eine nach der anderen.`, "thinking"),
    [[1, "Basis"], [2, "Aufbau"]].map(([level, title]) => [
    h("h2", {}, title),
    h("div", { class: "path" }, content.lessons.filter((l) => l.level === level).map((l) => {
      const done = !!state.grammar[l.id]?.done, now = l === next;
      return h("a", { class: `lesson${done ? " done" : ""}${now ? " now" : ""}`, href: `#grammatik/lektion/${l.id}` },
        h("span", { class: "stone" }, done ? icon("check") : String(content.lessons.indexOf(l) + 1), done && h("span", { class: "sr" }, "Geschafft")),
        h("span", { class: "nav-text" }, now && h("span", { class: "tag" }, "Als Nächstes"), h("strong", {}, l.title), h("span", { class: "muted small" }, l.short)),
        now && swimmingLou());
    }))]));
}

// Erklärung einer Lektion – auch in der Tagesrunde genutzt.
export function lessonExplanation(ctx, lesson) {
  return [
    h("h2", { class: "display" }, lesson.title),
    lesson.explain.map((t) => h("p", {}, t)),
    h("ul", { class: "plain" }, lesson.examples.map((e) => listenRow(ctx, e))),
    h("div", { class: "feedback almost mistake" },
      h("p", { class: "praise" }, "Typischer Fehler"),
      h("p", {}, h("s", { class: "muted" }, lesson.mistake.wrong)),
      h("p", { class: "en" }, lesson.mistake.right),
      h("p", { class: "small" }, lesson.mistake.noteDe)),
  ];
}

function renderLesson(view, ctx, lesson) {
  const back = "#grammatik";
  ctx.setHeader("Lektion", back);
  const progress = ctx.state.grammar[lesson.id];
  if (progress?.done) restartLesson(ctx.state, lesson);
  const started = !progress?.done && progress?.pos > 0;
  const practice = (items, opts = {}) => runExercises(view, items, { ctx, title: "Lektion", back, onFinish: () => go("#grammatik"), ...opts });

  const extra = ctx.state.extraExercises[lesson.id] ?? [];

  setChildren(view,
    lessonExplanation(ctx, lesson),
    h("button", { class: "btn primary big", type: "button", onClick: () => {
      const items = toItems(takeExercises(ctx.state, lesson, Infinity), levelOf(ctx.state, "grammar"));
      practice(items, { onStep: (correct) => recordExercise(ctx.state, lesson, correct, ctx.today()) });
    } }, started ? "Weiter üben" : "Üben"),
    extra.length > 0 && h("button", { class: "btn", type: "button", onClick: () => practice(toItems(extra, levelOf(ctx.state, "grammar"))) }, `Neue Übungen (${extra.length})`),
    h("div", { class: "row" },
      claudeButton(ctx, { kind: "erklaeren", id: lesson.id, label: "Einfacher erklären" }),
      claudeButton(ctx, { kind: "uebungen", id: lesson.id, label: "Mehr Übungen" })));
}
