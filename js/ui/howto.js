// „Wie sag ich …?“ – Deutsch sagen oder tippen, einfaches Englisch bekommen.
import { h, icon, setChildren } from "./dom.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { noKeyHint } from "./chat.js";
import { runExercises } from "./exercise.js";
import { howToSay, aiErrorMessage } from "../ai.js";
import { addCustomPhrase } from "../custom.js";
import { speak, rateFor, speechErrorMessage } from "../speech.js";

export function renderHowTo(view, ctx) {
  const title = "Wie sag ich …?";
  ctx.setHeader(title, "#heute");
  if (!ctx.hasAI()) { setChildren(view, noKeyHint()); return; }
  const { state } = ctx;
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  const result = h("div", { role: "status" });

  const answer = (en, de, label) => {
    const save = h("button", { class: "btn", type: "button", onClick: () => { addCustomPhrase(state, { en, de }, ctx.content); ctx.save(); save.disabled = true; save.textContent = "Gemerkt"; } }, "Merken");
    return h("section", { class: "card" },
      label && h("p", { class: "muted small" }, label),
      h("p", { class: "en big" }, en),
      h("div", { class: "row" },
        h("button", { class: "btn", type: "button", onClick: () => speak(en, { rate: rateFor(state.settings) }) }, icon("speaker"), "Anhören"),
        h("button", { class: "btn", type: "button", onClick: () => runExercises(view, [{ kind: "repeat", area: "speak", en, de }], { ctx, title, onFinish: () => ctx.render() }) }, "Nachsprechen"),
        save));
  };

  async function ask(german) {
    setChildren(result, h("p", { class: "note" }, `„${german}“ – einen Moment …`));
    try {
      const res = await howToSay(state.settings, german);
      if (!alive) return;
      setChildren(result, h("p", { class: "de" }, `„${german}“`), answer(res.en, german),
        res.kid_version && res.kid_version !== res.en && answer(res.kid_version, german, "So kannst du es zu den Kindern sagen:"),
        res.note_de && h("p", { class: "muted" }, res.note_de));
      speak(res.en, { rate: rateFor(state.settings) });
    } catch (err) { if (alive) setChildren(result, h("p", { class: "feedback info" }, aiErrorMessage(err.code))); }
  }

  const typing = typeBox({ id: "howto-text", label: "Was möchtest du sagen?", button: "Fragen", open: true, onSubmit: ask });
  setChildren(view,
    h("p", {}, "Sag auf Deutsch, was du auf Englisch sagen möchtest."),
    h("div", { class: "center" }, micButton({ lang: "de-DE", onResult: (alts) => { if (alive) ask(alts[0]); }, onError: (code) => { if (alive) setChildren(result, h("p", { class: "feedback info" }, speechErrorMessage(code))); } })),
    typing.form, result);
}
