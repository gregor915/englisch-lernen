// Einstufung: 16 kurze Aufgaben in vier Bereichen. Danach passt sich die App an.
import { h, icon, setChildren } from "./dom.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { buoy } from "./art.js";
import { lake } from "./lake.js";
import { fit, enText } from "./follow.js";
import { burst, buzz, focusMode } from "./motion.js";
import { confirmDialog } from "./modal.js";
import { focusSummary } from "./focus.js";
import { PLACEMENT } from "../../data/placement.js";
import { lessonById } from "../content.js";
import { bestMatch } from "../match.js";
import { recordSpoken } from "../progress.js";
import { speak, stopSpeaking, speechErrorMessage } from "../speech.js";
import { LEVEL_AREAS, LEVEL_NAMES, TASKS_PER_AREA, nextDifficulty, estimate, applyPlacement, recommend, nextLesson, levelOf } from "../level.js";
import { go } from "../router.js";

export const AREA_TITLES = { listen: "Hören", vocab: "Wörter", grammar: "Grammatik", speak: "Sprechen" };
const TASK_TEXT = { listen: "Was hast du gehört?", vocab: "Wie heißt das auf Englisch?", grammar: "Welches Wort passt?", speak: "Sag es auf Englisch" };
const MEANS = {
  listen: ["", "Kurze, langsame Sätze verstehst du am besten.", "Alltagssätze verstehst du schon gut.", "Du verstehst auch längere Sätze."],
  vocab: ["", "Wir bauen den Grundwortschatz auf.", "Die Grundwörter sitzen, jetzt kommt mehr dazu.", "Du kennst schon viele Wörter."],
  grammar: ["", "Wir fangen bei den Grundlagen an.", "Einfache Sätze kannst du, weiter geht es mit der Vergangenheit.", "Du kannst mit den Aufbau-Lektionen starten."],
  speak: ["", "Wir üben kurze Sätze, die du sofort brauchst.", "Einfache Sätze kommen dir gut über die Lippen.", "Du bildest schon ganze Sätze frei."],
};

const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function taskFor(area, difficulty, used) {
  const task = shuffle(PLACEMENT[area][difficulty]).find((t) => !used.has(t)) ?? PLACEMENT[area][difficulty][0];
  used.add(task);
  if (area !== "grammar") return task.options ? { ...task, options: shuffle(task.options), right: task.options[0] } : task;
  const ex = lessonById(task).exercises.find((e) => e.type === "choice");
  return { lesson: task, question: ex.question, options: ex.options, right: ex.options[ex.answer] };
}

export function renderPlacement(view, ctx) {
  ctx.setHeader("Einstufung", "#heute");
  setChildren(view, placementIntro({ onStart: () => runPlacement(view, ctx, { onDone: () => go("#heute") }), later: h("a", { class: "btn quiet big", href: "#heute" }, "Später") }));
}

export const placementIntro = ({ onStart, later }) => h("div", { class: "intro" },
  h("div", { class: "buoy-row", "aria-hidden": "true" }, buoy(true), buoy(true), buoy(false)),
  h("h2", { class: "display" }, "Wo stehst du gerade?"),
  h("p", {}, "16 kurze Aufgaben, etwa 4 Minuten. Danach übst du genau das, was zu dir passt."),
  h("p", { class: "muted" }, "Das ist keine Prüfung. Wenn du etwas nicht weißt, tippe einfach auf „Weiß ich nicht“."),
  h("button", { class: "btn primary big", type: "button", onClick: onStart }, "Einstufung starten"),
  later);

export function runPlacement(view, ctx, { onDone }) {
  const { state } = ctx;
  const answers = Object.fromEntries(LEVEL_AREAS.map((a) => [a, []]));
  const weak = [];
  const used = new Set();
  let alive = true;
  const areaBefore = document.body.dataset.area;
  focusMode(true);
  ctx.onLeave(() => { alive = false; focusMode(false); });

  const leave = async () => {
    if (await confirmDialog("Einstufung beenden? Du kannst sie jederzeit neu starten.", { ok: "Beenden", cancel: "Weitermachen" })) { stopSpeaking(); focusMode(false); onDone(); }
  };

  function show() {
    const area = LEVEL_AREAS.find((a) => answers[a].length < TASKS_PER_AREA);
    if (!area) { finish(); return; }
    const difficulty = nextDifficulty(answers[area]);
    const task = taskFor(area, difficulty, used);
    const number = LEVEL_AREAS.reduce((n, a) => n + answers[a].length, 0) + 1;
    let settled = false;
    const settle = (ok, el) => {
      if (settled || !alive) return;
      settled = true;
      answers[area].push({ difficulty, ok });
      if (!ok && task.lesson) weak.push(task.lesson);
      stopSpeaking();
      buzz(10);
      el?.classList.add("picked");
      root.classList.add("leaving");
      sea.mood("listening");
      setTimeout(() => { if (alive) show(); }, 340);
    };

    const options = task.options && h("div", { class: "options" }, task.options.map((opt) => {
      const b = h("button", { class: `btn option${area === "listen" ? "" : " en"}`, type: "button", onClick: () => settle(opt === task.right, b) }, opt);
      return b;
    }));

    const dock = [];
    let extra = null;
    const body = {
      listen: () => {
        const play = () => speak(task.en, { rate: 1 });
        return [h("button", { class: "listen-big", type: "button", "aria-label": "Noch einmal anhören", onClick: play }, icon("speaker")), options];
      },
      vocab: () => [h("p", { class: "big prompt" }, task.de), options],
      grammar: () => [enText(task.question, "big", "p"), options],
      speak: () => {
        const note = h("p", { class: "note", role: "status" });
        const heard = h("p", { class: "heard", "aria-hidden": "true" });
        let tries = 0;
        const check = (alternatives, typed) => {
          if (!alive || settled) return;
          heard.textContent = `„${alternatives[0]}“`;
          if (!typed) { recordSpoken(state, ctx.today()); ctx.save(); }
          const ok = bestMatch(alternatives, [task.en, ...task.alt], 0.75, { lenient: true }).ok;
          if (ok || ++tries >= 2) settle(ok); else note.textContent = "Sag es ruhig noch einmal.";
        };
        const typing = typeBox({ id: "placement-answer", label: "Oder tippen:", onSubmit: (text) => check([text], true) });
        const mic = micButton({ onListening: (on) => sea.mood(on ? "listening" : "idle"), onResult: (alts) => check(alts), onPartial: (t) => { heard.textContent = `„${t}“`; },
          onError: (code) => { note.textContent = speechErrorMessage(code); if (code === "not-allowed" || code === "unsupported") typing.show(); } });
        dock.push(heard, note, h("div", { class: "lake-acts" }, mic), typing.form);
        extra = typing.toggle;
        return [h("p", { class: "big prompt" }, task.de)];
      },
    }[area]();

    document.body.dataset.area = { listen: "done", vocab: "vocab", grammar: "grammar", speak: "speak" }[area];
    const sea = lake({}, dock, h("div", { class: "row centered" }, extra, h("button", { class: "btn quiet", type: "button", onClick: () => settle(false) }, "Weiß ich nicht")));
    const root = h("div", { class: "ex placement" },
      h("div", { class: "ex-top" },
        h("div", { class: "quarters", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "1", "aria-valuemax": "16", "aria-valuenow": number },
          LEVEL_AREAS.map((a) => h("span", {}, h("i", { style: `width:${(answers[a].length / TASKS_PER_AREA) * 100}%` })))),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Einstufung beenden", onClick: leave }, icon("close"))),
      h("p", { class: "ex-label" }, `${AREA_TITLES[area]}, Aufgabe ${number} von 16`),
      h("section", { class: "ex-task", "data-task": area, style: fit(area === "grammar" ? task.question : task.de ?? "") }, h("p", { class: "task" }, TASK_TEXT[area]), body),
      sea.el);
    setChildren(view, root);
    window.scrollTo(0, 0);
    if (area === "listen") speak(task.en, { rate: 1 });
  }

  function finish() {
    const levels = Object.fromEntries(LEVEL_AREAS.map((a) => [a, estimate(answers[a])]));
    // Lücken: falsch beantwortete Lektionen, die eigentlich schon zum Niveau gehören.
    const easy = new Set([1, 2, 3].filter((d) => d < levels.grammar).flatMap((d) => PLACEMENT.grammar[d]));
    applyPlacement(state, { levels, weak: weak.filter((id) => easy.has(id)) }, ctx.today());
    ctx.save();
    document.body.dataset.area = areaBefore;
    setChildren(view, placementResult(ctx), h("button", { class: "btn primary big", type: "button", onClick: () => { focusMode(false); onDone(); } }, "So möchte ich üben"));
    window.scrollTo(0, 0);
    burst(view.querySelector("h2"), 24);
  }

  show();
}

function placementResult({ state, content }) {
  const { voiceRate } = recommend(state.level);
  const lesson = nextLesson(state, content.lessons);
  return h("div", { class: "result" },
    h("h2", { class: "display" }, "Hier stehst du"),
    h("ul", { class: "plain levels" }, LEVEL_AREAS.map((area, i) => {
      const level = levelOf(state, area);
      return h("li", { class: "level-row", style: `--i:${i}` },
        h("span", { class: "nav-text" }, h("strong", {}, AREA_TITLES[area]), h("span", { class: "muted small" }, MEANS[area][level])),
        h("span", { class: "level-lights", role: "img", "aria-label": `Stufe ${LEVEL_NAMES[level]}` }, [1, 2, 3].map((n) => buoy(n <= level))));
    })),
    h("h2", {}, "So geht es weiter"),
    h("ul", { class: "ticks" },
      h("li", {}, icon("check"), `Deine Runde: ${focusSummary(state.settings.focus)}`),
      lesson && h("li", {}, icon("check"), `Nächste Lektion: ${lesson.title}`),
      h("li", {}, icon("check"), voiceRate === "normal" ? "Sätze werden in normalem Tempo vorgelesen" : "Sätze werden langsam und deutlich vorgelesen")),
    h("p", { class: "muted small" }, "Die Stufen wachsen beim Üben mit. In den Einstellungen kannst du sie auch selbst ändern."));
}
