// Bereich „Vokabeln“: Wortgruppen mit Fortschritt.
import { h, icon, setChildren } from "./dom.js";
import { listenRow, deleteCustom, groupHead } from "./rows.js";
import { runExercises } from "./exercise.js";
import { pickPractice } from "./speak.js";
import { motif } from "./art.js";
import { isKnown } from "../srs.js";
import { levelOf } from "../level.js";

export function renderVocab(view, ctx, params) {
  const { content, state } = ctx;
  const mine = { id: "meine", title: "Meine Wörter" };
  const groups = state.customWords.length ? [mine, ...content.groups] : content.groups;
  const wordsOf = (group) => (group.id === "meine" ? state.customWords : content.words.filter((w) => w.group === group.id));
  const known = (words) => words.filter((w) => isKnown(state.cards[w.id])).length;

  const group = params[0] === "gruppe" && groups.find((g) => g.id === params[1]);
  if (!group) {
    ctx.setHeader("Vokabeln");
    setChildren(view, h("div", { class: "tiles three words" }, groups.map((g) => {
      const words = wordsOf(g);
      const k = known(words);
      return h("a", { class: "picture-tile", href: `#vokabeln/gruppe/${g.id}` }, motif(g.id), h("strong", {}, g.title),
        h("span", { class: "nav-status" + (k === words.length ? " done" : "") }, k === words.length && icon("check"), `${k} von ${words.length}`));
    })));
    return;
  }

  ctx.setHeader(group.title, "#vokabeln");
  const words = wordsOf(group);
  const list = (level, title) => {
    const part = words.filter((w) => (w.level ?? 1) === level);
    return part.length ? [group.id !== "meine" && h("h2", {}, title), h("ul", { class: "plain" }, part.map((w) => listenRow(ctx, { en: w.en, de: w.de, note: w.ex, known: isKnown(state.cards[w.id]), onDelete: group.id === "meine" && deleteCustom(ctx, w) })))] : null;
  };
  setChildren(view,
    groupHead({ art: group.id, known: known(words), total: words.length, what: "Wörter" }),
    h("button", { class: "btn primary big", type: "button", onClick: () => runExercises(view, pickPractice(ctx, words, { review: 10, fresh: 5 }), { ctx, title: group.title, back: "#vokabeln", onFinish: () => ctx.render() }) }, "Üben"),
    levelOf(state, "vocab") >= 3 ? [list(2, "Aufbau"), list(1, "Basis")] : [list(1, "Basis"), list(2, "Aufbau")]);
}
