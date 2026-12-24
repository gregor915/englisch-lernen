import { h, setChildren } from "./dom.js";
import { lakeScene, skyNow, swimmingLou, canoeScene } from "./art.js";
import { focusEditor } from "./focus.js";
import { claudeButton } from "./partner.js";
import { micButton } from "./mic.js";
import { lake } from "./lake.js";
import { placementIntro, runPlacement } from "./placement.js";
import { speechErrorMessage } from "../speech.js";
import { go } from "../router.js";

// Ersteinrichtung in fünf kurzen Schritten: kennenlernen, Mikrofon, Einstufung, Schwerpunkt, Claude.
export function renderOnboarding(view, ctx) {
  ctx.setHeader("Willkommen");
  let step = 0;
  const finish = () => { ctx.state.settings.onboarded = true; ctx.save(); go("#heute"); };
  const back = () => { step--; draw(); window.scrollTo(0, 0); };
  const next = () => { step++; draw(); window.scrollTo(0, 0); };

  const steps = [
    () => [
      h("div", { class: "scene-card" }, lakeScene({ ...skyNow(), days: [true, true, true, false, false, false, false], swimmer: swimmingLou() })),
      h("h2", { class: "display" }, "Hallo, ich bin Lou!"),
      h("p", {}, "Ich bin ein Eistaucher. Wir leben auf den Seen in Michigan und sind berühmt für unsere Stimme. Hier geht es um deine: Du übst Englisch vor allem laut, für die Enkel, für die Familie und für den Alltag in Amerika."),
      h("p", {}, "Eine Runde dauert etwa 12 Minuten, die kurze Runde etwa 5. Jede Woche gibt es ein Thema, und die Aufgaben wachsen mit dem, was du kannst."),
      h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"),
    ],
    () => {
      const result = h("p", { class: "feedback", role: "status" });
      const mic = micButton({
        onListening: (on) => sea.mood(on ? "listening" : "idle"),
        onResult: (alts) => { sea.mood("happy", 3000); result.className = "feedback ok"; result.textContent = `Das hat geklappt. Ich habe „${alts[0]}“ gehört.`; },
        onError: (code) => { result.className = "feedback info"; result.textContent = speechErrorMessage(code); },
      });
      const sea = lake({}, result, h("div", { class: "lake-acts" }, mic), h("button", { class: "btn primary big", type: "button", onClick: next }, "Weiter"));
      return [
        h("h2", {}, "Kurzer Mikrofon-Test"),
        h("p", {}, "Tippe auf den roten Knopf und sag:"),
        h("p", { class: "en poster" }, "Hello!"),
        sea.el,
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
      h("div", { class: "scene-card" }, canoeScene()),
      h("h2", {}, "Gespräche mit Claude"),
      h("p", {}, "In der App führst du Gespräche nach Drehbuch. Ganz frei redest du mit Claude. Dafür brauchst du ein Claude-Konto, ein kostenloses reicht."),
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
      h("div", { class: "step-body" }, steps[step](), step > 0 && h("button", { class: "btn quiet", type: "button", onClick: back }, "Zurück")),
    );
  };
  draw();
}
