import { h, setChildren } from "./dom.js";
import { lakeScene, seasonOf, crowdScene } from "./art.js";
import { focusEditor } from "./focus.js";
import { claudeButton } from "./partner.js";
import { micButton } from "./mic.js";
import { placementIntro, runPlacement } from "./placement.js";
import { speechErrorMessage } from "../speech.js";
import { go } from "../router.js";

// Ersteinrichtung in fünf kurzen Schritten: kennenlernen, Mikrofon, Einstufung, Schwerpunkt, Claude.
export function renderOnboarding(view, ctx) {
  ctx.setHeader("Willkommen");
  let step = 0;
  const finish = () => { ctx.state.settings.onboarded = true; ctx.save(); go("#heute"); };
  const next = () => { step++; draw(); window.scrollTo(0, 0); };

  const steps = [
    () => [
      h("div", { class: "scene-card" }, lakeScene({ season: seasonOf(new Date().getMonth() + 1), days: [true, true, true, false, false, false, false] })),
      h("h2", { class: "display" }, "Jeden Tag ein bisschen Englisch"),
      h("p", {}, "Hier übst du Englisch vor allem laut: Sätze für die Enkel, für die Familie und für den Alltag in Amerika."),
      h("p", {}, "Jeden Tag gibt es eine kurze Runde mit etwa 10 Minuten. Du entscheidest, was dir wichtig ist."),
      h("p", {}, "Für jeden Tag, an dem du übst, geht eine Laterne am Steg an. Schaffst du dein Wochenziel, leuchtet auch der Leuchtturm."),
      h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
    ],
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
        h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
      ];
    },
    () => [placementIntro({
      onStart: () => runPlacement(view, ctx, { onDone: next }),
      later: h("button", { class: "btn quiet big", type: "button", onClick: next }, "Überspringen"),
    })],
    () => [
      h("h2", {}, "Worauf möchtest du dich konzentrieren?"),
      ctx.state.level.date && h("p", {}, "Das passt zu deiner Einstufung. Ändere es, wie du magst."),
      h("p", { class: "muted" }, "Du kannst das später in den Einstellungen ändern."),
      focusEditor(ctx),
      h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
    ],
    () => [
      h("div", { class: "scene-card" }, crowdScene()),
      h("h2", {}, "Gespräche mit Claude"),
      h("p", {}, "Mit Lily, Ben, Emily und anderen kannst du frei reden. Claude spielt die Figuren. Dafür brauchst du ein Claude-Konto, ein kostenloses reicht."),
      h("p", {}, "Melde dich am besten gleich einmal an. Danach kommst du hierher zurück."),
      claudeButton(ctx, { kind: "start", label: "Claude öffnen und anmelden", cls: "btn big" }),
      h("button", { class: "btn primary big", type: "button", onClick: finish }, "Los geht's"),
      h("p", { class: "muted small" }, "Alles andere in der App funktioniert auch ohne Konto."),
    ],
  ];

  const draw = () => {
    setChildren(view,
      h("div", { class: "steps", "aria-label": `Schritt ${step + 1} von ${steps.length}` },
        steps.map((_, i) => h("span", { class: "step" + (i <= step ? " on" : "") }))),
      h("div", { class: "step-body" }, steps[step]()),
    );
  };
  draw();
}
