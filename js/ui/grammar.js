// Bereich „Grammatik“: Lektionen in fester Reihenfolge.
import { h, setChildren } from "./dom.js";
import { navRow, listenRow } from "./rows.js";
import { runExercises } from "./exercise.js";
import { takeExercises, recordExercise, restartLesson, addExtraExercises, cleanExercises, toItems } from "../lessons.js";
import { explainAgain, generateExercises, aiErrorMessage } from "../ai.js";
import { lessonById } from "../content.js";
import { go } from "../router.js";

export function renderGrammar(view, ctx, params) {
  const lesson = params[0] === "lektion" && lessonById(params[1]);
  if (lesson) renderLesson(view, ctx, lesson);
  else renderList(view, ctx);
}

function renderList(view, ctx) {
  ctx.setHeader("Grammatik");
  const { state, content } = ctx;
  const next = content.lessons.find((l) => !state.grammar[l.id]?.done);
  setChildren(view, [[1, "Basis"], [2, "Aufbau"]].map(([level, title]) => [
    h("h2", {}, title),
    h("div", { class: "nav-list" }, content.lessons.filter((l) => l.level === level).map((l) => {
      const done = !!state.grammar[l.id]?.done;
      return navRow({ href: `#grammatik/lektion/${l.id}`, title: l.title, sub: l.short, status: done ? "Geschafft" : l === next ? "Als Nächstes" : null, done });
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
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  const status = h("p", { class: "note", role: "status" });
  const extra = h("div");

  const progress = ctx.state.grammar[lesson.id];
  if (progress?.done) restartLesson(ctx.state, lesson);
  const started = !progress?.done && progress?.pos > 0;
  const practice = (items, opts = {}) => { alive = false; runExercises(view, items, { ctx, title: "Lektion", back, onFinish: () => go("#grammatik"), ...opts }); };

  const withAI = async (btn, waiting, fn) => {
    btn.disabled = true;
    status.textContent = waiting;
    try { const text = await fn(); if (alive) status.textContent = text; }
    catch (err) { status.textContent = aiErrorMessage(err.code); }
    btn.disabled = false;
  };
  const explainBtn = h("button", { class: "btn", type: "button", onClick: () => withAI(explainBtn, "Ich überlege …", async () => {
    const res = await explainAgain(ctx.state.settings, lesson);
    setChildren(extra, h("div", { class: "feedback info" }, h("p", {}, res.text_de)), h("ul", { class: "plain" }, res.examples.map((e) => listenRow(ctx, e))));
    return "";
  }) }, "Erklär mir das nochmal anders");
  const moreBtn = h("button", { class: "btn", type: "button", onClick: () => withAI(moreBtn, "Ich denke mir neue Übungen aus …", async () => {
    const res = await generateExercises(ctx.state.settings, { lesson, count: 10 });
    const fresh = cleanExercises(res.exercises);
    addExtraExercises(ctx.state, lesson, fresh);
    ctx.save();
    if (alive && fresh.length) setChildren(extra, h("button", { class: "btn primary big", type: "button", onClick: () => practice(toItems(fresh)) }, "Neue Übungen starten"));
    return fresh.length ? (fresh.length === 1 ? "1 neue Übung ist fertig." : `${fresh.length} neue Übungen sind fertig.`) : "Diesmal war nichts Brauchbares dabei. Versuch es noch einmal.";
  }) }, "Mehr Übungen");

  setChildren(view,
    lessonExplanation(ctx, lesson),
    h("button", { class: "btn primary big", type: "button", onClick: () => {
      const items = toItems(takeExercises(ctx.state, lesson, Infinity));
      practice(items, { onStep: (correct) => recordExercise(ctx.state, lesson, correct, ctx.today()) });
    } }, started ? "Weiter üben" : "Üben"),
    ctx.hasAI() && h("div", { class: "row" }, explainBtn, moreBtn),
    status, extra);
}
