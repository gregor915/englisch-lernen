// Bereich „Gespräche“: alle Situationen, ihre Stufen und das Prüfgespräch.
import { h, segmented, setChildren } from "./dom.js";
import { portrait } from "./art.js";
import { navRow } from "./rows.js";
import { briefing, runTalk } from "./talk.js";
import { claudeButton } from "./partner.js";
import { STEPS } from "../level.js";
import { SCENE_GROUPS, dueCheck, nextStage, openStages, recordTalk, sceneState, themeScene } from "../scenes.js";
import { sceneById } from "../content.js";
import { daysBetween } from "../dates.js";
import { go } from "../router.js";

const dots = (n) => h("span", { class: "stage-dots", role: "img", "aria-label": `${n} von ${STEPS} Stufen geschafft` }, Array.from({ length: STEPS }, (_, i) => h("i", { class: i < n ? "on" : "" })));

export function renderScenes(view, ctx, [id]) {
  const scene = sceneById(id);
  if (scene) { renderScene(view, ctx, scene); return; }
  const { state, content } = ctx;
  ctx.setHeader("Gespräche", "#sprechen");
  const theme = themeScene(state, content.scenes);
  setChildren(view,
    h("p", {}, "Zwölf Situationen, die nicht glatt laufen. Jede hat fünf Stufen, und mit jeder wird es verzwickter."),
    checkNotice(ctx),
    SCENE_GROUPS.map((g) => [h("h2", {}, g.title), h("div", { class: "nav-list" }, content.scenes.filter((s) => s.group === g.id).map((s) => {
      const row = navRow({ href: `#gespraeche/${s.id}`, title: s.title, sub: s.id === theme.id ? "Thema dieser Woche" : s.place, art: portrait(s.persona) });
      row.append(dots(sceneState(state, s.id).passed));
      return row;
    }))]));
}

function renderScene(view, ctx, scene) {
  const { state } = ctx;
  const open = openStages(state, scene.id);
  const draw = (stage) => {
    ctx.setHeader(scene.title, "#gespraeche");
    const isTheme = state.theme.scene === scene.id;
    const makeTheme = h("button", { class: "link-btn", type: "button", onClick: () => { state.theme.scene = scene.id; ctx.save(); draw(stage); } }, "Zum Thema dieser Woche machen");
    briefing(view, ctx, {
      scene, stage, onStart: () => runTalk(view, ctx, { scene, stage, onQuit: () => ctx.render(), onDone: () => after(view, ctx, scene) }),
      extra: h("div", { class: "stage-pick" },
        h("p", { class: "small" }, "Stufe"),
        segmented({ label: "Stufe", options: Array.from({ length: open }, (_, i) => ({ value: i + 1, label: String(i + 1) })), value: stage, onChange: draw }),
        isTheme ? h("p", { class: "muted small" }, "Das ist dein Thema dieser Woche.") : makeTheme),
    });
  };
  draw(Math.min(open, nextStage(state, scene.id, ctx.today())));
}

function after(view, ctx, scene) {
  ctx.setHeader(scene.title, "#gespraeche");
  setChildren(view, h("div", { class: "summary" },
    h("h2", { class: "display" }, "Und jetzt?"),
    h("p", {}, "Beim zweiten Mal kommen die Worte schneller. Oder du redest über dasselbe Thema ganz frei mit Claude."),
    h("div", { class: "stack" },
      h("button", { class: "btn primary big", type: "button", onClick: () => ctx.render() }, "Noch einmal"),
      h("a", { class: "btn big", href: `#frei/${scene.id}` }, "Frei mit Claude darüber reden"),
      h("a", { class: "btn quiet big", href: "#gespraeche" }, "Andere Situation"))));
  window.scrollTo(0, 0);
}

/* ---------- Prüfgespräch ---------- */

export function checkNotice(ctx) {
  if (!dueCheck(ctx.state, ctx.content.checks, ctx.today())) return null;
  return h("a", { class: "notice", href: "#pruefung" }, h("span", { class: "nav-text" }, h("strong", {}, "Prüfgespräch"), h("span", { class: "small" }, ctx.state.checks.length ? "Ein Monat ist um: Wie gut kommst du heute durch eine fremde Situation?" : "Eine unbekannte Situation, ohne Vorbereitung. In einem Monat siehst du den Unterschied.")));
}

const month = (day) => new Date(`${day}T12:00`).toLocaleDateString("de-DE", { day: "numeric", month: "long" });

export function renderCheck(view, ctx) {
  const { state, content } = ctx;
  ctx.setHeader("Prüfgespräch", "#heute");
  const scene = dueCheck(state, content.checks, ctx.today());
  if (!scene) {
    const last = state.checks.at(-1);
    setChildren(view, h("h2", { class: "display" }, "Noch nicht dran"), h("p", {}, last ? `Das letzte war am ${month(last.day)}. Vier Wochen Abstand machen den Vergleich ehrlich, also noch ${28 - daysBetween(last.day, ctx.today())} Tage.` : "Übe erst ein paar Tage, dann lohnt sich der Vergleich."), checkTable(state), h("a", { class: "btn primary big", href: "#heute" }, "Zurück"));
    return;
  }
  const before = state.checks.at(-1);
  briefing(view, ctx, { scene, stage: 1, extra: h("p", { class: "note" }, "Diese Situation kennst du noch nicht. Hilfe gibt es, wenn du feststeckst. Gespeichert wird nur, ob du ans Ziel kamst, wie oft du Hilfe brauchtest und wie schnell du losgeredet hast."),
    onStart: () => runTalk(view, ctx, {
      scene, onQuit: () => go("#heute"), onDone: () => go("#fortschritt"),
      record: (talk) => {
        const r = recordTalk(state, scene, 3, talk, ctx.today());
        state.checks = [...state.checks, { id: scene.id, day: ctx.today(), reached: r.reached, helped: r.helped, turns: r.turns, wait: r.wait }].slice(-24);
        return r;
      },
      summary: (r) => before && h("p", { class: "note" }, `Am ${month(before.day)}: ${before.turns - before.helped} von ${before.turns} ohne Hilfe${before.wait === null || r.wait === null ? "" : `, losgeredet nach ${Math.max(1, Math.round(before.wait))} s`}.`),
    }) });
}

// Verlauf für „Mein Fortschritt“
export function checkTable(state) {
  if (!state.checks.length) return null;
  return h("table", { class: "checks" }, h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Datum"), h("th", { scope: "col" }, "Ohne Hilfe"), h("th", { scope: "col" }, "Losgeredet nach"))),
    h("tbody", {}, state.checks.slice(-6).map((c) => h("tr", {}, h("td", {}, month(c.day)), h("td", {}, `${c.turns - c.helped} von ${c.turns}`), h("td", {}, c.wait === null ? "–" : `${Math.max(1, Math.round(c.wait))} s`)))));
}
