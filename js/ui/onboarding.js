import { h } from "./dom.js";
import { lakeScene, seasonOf } from "./art.js";
import { focusEditor } from "./focus.js";
import { micButton } from "./mic.js";
import { speechErrorMessage } from "../speech.js";
import { go } from "../router.js";

// Ersteinrichtung in vier kurzen Schritten.
export function renderOnboarding(view, ctx) {
  ctx.setHeader("Willkommen");
  let step = 0;
  const finish = () => { ctx.state.settings.onboarded = true; ctx.save(); go("#heute"); };
  const next = () => { step++; draw(); };

  const steps = [
    () => [
      h("div", { class: "scene-card" }, lakeScene({ season: seasonOf(new Date().getMonth() + 1), days: [true, true, true, false, false, false, false] })),
      h("h2", { class: "display" }, "Jeden Tag ein bisschen Englisch"),
      h("p", {}, "Hier übst du Englisch vor allem laut: Sätze für die Enkel, für die Familie und für den Alltag in Amerika."),
      h("p", {}, "Jeden Tag gibt es eine kurze Runde mit etwa 10 Minuten. Du entscheidest, was dir wichtig ist."),
      h("p", {}, "Für jeden Tag, an dem du übst, leuchtet eine Laterne am Steg."),
      h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
    ],
    () => [
      h("h2", {}, "Worauf möchtest du dich konzentrieren?"),
      h("p", { class: "muted" }, "Du kannst das später in den Einstellungen ändern."),
      focusEditor(ctx),
      h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
    ],
    () => {
      const input = h("input", { id: "onb-key", type: "password", autocomplete: "off", spellcheck: "false", placeholder: "sk-ant-…" });
      return [
        h("h2", {}, "Claude-Schlüssel für Gespräche"),
        h("p", {}, "Mit einem Schlüssel kannst du mit Lily, Ben, Emily und anderen frei sprechen. Die App merkt sich den Schlüssel nur auf diesem Handy."),
        h("label", { for: "onb-key" }, "Schlüssel"),
        input,
        h("div", { class: "row" },
          h("button", { class: "btn primary", type: "button", onClick: () => { ctx.state.settings.apiKey = input.value.trim(); ctx.save(); next(); } }, "Speichern"),
          h("button", { class: "btn", type: "button", onClick: next }, "Überspringen")),
        h("p", { class: "muted small" }, "Ohne Schlüssel funktioniert alles außer den Gesprächen mit der KI."),
      ];
    },
    () => {
      const result = h("p", { class: "feedback", role: "status" });
      const mic = micButton({
        onResult: (alts) => { result.className = "feedback ok"; result.textContent = `Super, das hat geklappt! Ich habe „${alts[0]}“ gehört.`; },
        onError: (code) => { result.className = "feedback info"; result.textContent = speechErrorMessage(code); },
      });
      return [
        h("h2", {}, "Kurzer Mikrofon-Test"),
        h("p", {}, "Tippe auf den roten Knopf und sag:"),
        h("p", { class: "en big center" }, "Hello!"),
        h("div", { class: "center" }, mic),
        result,
        h("button", { class: "btn primary big", type: "button", onClick: finish }, "Los geht's"),
      ];
    },
  ];

  const draw = () => {
    view.replaceChildren(
      h("div", { class: "steps", "aria-label": `Schritt ${step + 1} von ${steps.length}` },
        ...steps.map((_, i) => h("span", { class: "step" + (i <= step ? " on" : "") }))),
      ...steps[step](),
    );
  };
  draw();
}
