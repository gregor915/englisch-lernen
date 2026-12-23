// „Frei reden“: Claudes Sprachmodus als Gesprächspartner, und was dort verbessert wurde, kommt zurück in die App.
import { h, icon, setChildren } from "./dom.js";
import { areaBand } from "./rows.js";
import { enText } from "./follow.js";
import { coachPrompt, parseImprovements } from "../ai-prompts.js";
import { addCustomPhrase } from "../custom.js";
import { chatLevel } from "../progress.js";
import { speak, rateFor } from "../speech.js";
import { nextStage, themeScene } from "../scenes.js";
import { sceneById } from "../content.js";

const CLAUDE = "https://claude.ai/";
const OPEN_TOPICS = [
  ["Einfach plaudern", "Let's just chat. Ask me about my day.", "Lass uns einfach plaudern. Frag mich nach meinem Tag."],
  ["Meine Meinung sagen", "Let's discuss something. Pick a topic and disagree with me politely.", "Lass uns diskutieren. Such ein Thema aus und widersprich mir höflich."],
  ["Etwas erzählen", "I'd like to tell you a story. Please ask me questions about it.", "Ich möchte dir etwas erzählen. Bitte stell mir Fragen dazu."],
];

export function renderFree(view, ctx, [sceneId]) {
  ctx.setHeader("Frei reden", "#sprechen");
  const { state, content } = ctx;
  const scene = sceneById(sceneId) ?? themeScene(state, content.scenes);
  const rate = rateFor(state.settings);
  const opener = (en, de) => h("li", { class: "listen-row" },
    h("button", { class: "icon-btn", type: "button", "aria-label": `Anhören: ${en}`, onClick: () => speak(en, { rate }) }, icon("speaker")),
    h("span", { class: "nav-text" }, enText(en), h("span", { class: "de small" }, de)));
  const openClaude = (label, cls = "btn primary big") => h("a", { class: cls, href: CLAUDE, target: "_blank", rel: "noopener" }, label);

  /* ---------- Einmal einrichten ---------- */
  const status = h("p", { class: "note", role: "status" });
  const setup = () => h("section", { class: "panel" },
    h("h2", {}, "Einmal einrichten"),
    h("ol", {},
      h("li", {}, "Text kopieren. Er erklärt Claude, wie ihr zusammen übt."),
      h("li", {}, "Claude öffnen, einen neuen Chat beginnen, den Text einfügen und absenden."),
      h("li", {}, "Den Chat behalten. Du redest immer in diesem einen Chat, dann kennt Claude dich.")),
    h("div", { class: "row" },
      h("button", { class: "btn", type: "button", onClick: async () => {
        try { await navigator.clipboard.writeText(coachPrompt({ level: chatLevel(state), scenes: content.scenes })); status.textContent = "Kopiert. Jetzt Claude öffnen und einfügen."; }
        catch { status.textContent = "Das Kopieren hat nicht geklappt. Versuch es noch einmal."; }
      } }, "Text kopieren"),
      openClaude("Claude öffnen", "btn")),
    status,
    !state.settings.freeReady && h("button", { class: "btn primary big", type: "button", onClick: () => { state.settings.freeReady = true; ctx.save(); draw(); } }, "Ist eingerichtet"));

  /* ---------- Reden ---------- */
  const talk = () => h("section", { class: "panel" },
    h("h2", {}, "So geht’s los"),
    h("p", {}, "Öffne deinen Chat, starte den Sprachmodus und sag, was du üben möchtest. Zum Beispiel:"),
    h("ul", { class: "plain" },
      opener(`Let's practice: ${sceneEn(scene)}. Surprise me with a problem.`, `Lass uns üben: ${scene.title}. Überrasch mich mit einem Problem. (Stufe ${nextStage(state, scene.id, ctx.today())})`),
      OPEN_TOPICS.map(([, en, de]) => opener(en, de))),
    openClaude("Claude öffnen"),
    h("p", { class: "muted small" }, "Du kannst Claude jederzeit unterbrechen, um eine Wiederholung bitten oder „Slower, please“ sagen. Das kostenlose Konto hat ein Limit, das sich nach ein paar Stunden wieder füllt."));

  /* ---------- Zurück in die App ---------- */
  const back = () => {
    const out = h("div", { role: "status" });
    const area = h("textarea", { id: "better", rows: 4, placeholder: "I'd like to return it. = Ich möchte es zurückgeben." });
    const read = () => {
      const list = parseImprovements(area.value);
      if (!list.length) { setChildren(out, h("p", { class: "note" }, "Darin habe ich keine Sätze der Form „Englisch = Deutsch“ gefunden. Bitte Claude: „Please give me the list in the format English = German.“")); return; }
      const added = list.filter((p) => addCustomPhrase(state, { ...p, source: "ai" }, content)).length;
      ctx.save();
      area.value = "";
      setChildren(out, h("p", { class: "note" }, added ? `${added} ${added === 1 ? "Satz ist" : "Sätze sind"} übernommen. Sie kommen ab der nächsten Runde dran.` : "Diese Sätze hast du schon."),
        h("ul", { class: "plain" }, list.map((p) => opener(p.en, p.de))));
    };
    const paste = h("button", { class: "btn", type: "button", onClick: async () => { try { area.value = await navigator.clipboard.readText(); read(); } catch { area.focus(); } } }, "Einfügen und übernehmen");
    return h("section", { class: "panel" },
      h("h2", {}, "Verbesserungen mitnehmen"),
      h("p", {}, "Sag am Ende „stop“. Claude schreibt dir dann auf, was du besser sagen könntest. Kopier die Antwort und füg sie hier ein, dann übst du genau diese Sätze."),
      h("label", { for: "better" }, "Liste von Claude"), area,
      h("div", { class: "row" }, paste, h("button", { class: "btn quiet", type: "button", onClick: read }, "Übernehmen")), out);
  };

  const draw = () => setChildren(view,
    areaBand("Hier gibt es kein Drehbuch. Claude spielt mit, unterbricht dich, fragt nach und bringt Überraschungen.", "talking"),
    state.settings.freeReady ? [talk(), back(), h("details", {}, h("summary", {}, "Einrichtung noch einmal zeigen"), setup())] : [setup(), talk()]);
  draw();
}

const sceneEn = (scene) => ({ return: "returning something at a store", bill: "a wrong bill at a restaurant", doctor: "a visit to the doctor", call: "changing an appointment on the phone", flight: "a canceled flight", luggage: "lost luggage", hotel: "problems at a hotel", border: "passport control", visit: "planning a visit with my family", rules: "talking about rules for the grandkids", quarrel: "two kids who are fighting", misunderstanding: "clearing up a misunderstanding" })[scene.id];
