// Die kleinen Seiten neben dem Gespräch: Übersicht, „Wie sag ich …?“, neue Sätze, einfachere Erklärung, neue Übungen.
import { h, icon, setChildren } from "../ui/dom.js";
import { portrait, canoeScene } from "../ui/art.js";
import { navRow } from "../ui/rows.js";
import { enText } from "../ui/follow.js";
import { voiceInput, sayButton, RATE } from "./voice.js";
import { howToSay, explainAgain, generatePhrases, generateExercises, aiErrorMessage } from "./ask.js";
import { cleanExercises } from "../lessons.js";
import { speak } from "../speech.js";
import { lessonById, topicById } from "../content.js";
import { partnerHash } from "../bridge.js";

const listen = (en) => sayButton(en);
const row = ({ en, de }) => h("li", { class: "listen-row" }, listen(en), h("span", { class: "nav-text" }, enText(en), h("span", { class: "de small" }, de)));

export function renderStart(view, ctx, { level }) {
  ctx.setHeader("Sprich mit Claude");
  setChildren(view,
    canoeScene(),
    h("div", { class: "deep" }, h("h2", {}, "Mit wem möchtest du heute reden?"),
    h("div", { class: "nav-list" }, Object.values(ctx.content.personas).filter((p) => !p.sceneOnly).map((p) => navRow({ href: partnerHash("plaudern", p.id, level), title: p.name, sub: p.roleDe, art: portrait(p.id) }))),
    h("a", { class: "btn big", href: partnerHash("sagen", "", level) }, "Wie sag ich …?"),
    ctx.backButton("Zurück zur App", "btn big"),
    h("details", {}, h("summary", {}, "Klingt die Stimme schlecht?"),
      h("p", {}, "Hier spricht meistens die Stimme deines Handys. So stellst du eine gute ein:"),
      h("ol", {},
        h("li", {}, "Handy-Einstellungen öffnen und nach „Text-in-Sprache“ suchen (auch „Sprachausgabe“)."),
        h("li", {}, "Als Modul „Google“ auswählen, nicht das des Herstellers."),
        h("li", {}, "Bei den Sprachdaten „Englisch (USA)“ herunterladen und eine Stimme aussuchen."),
        h("li", {}, "Diese Seite neu laden.")),
      h("p", {}, "Am natürlichsten klingt Claude im Sprachmodus: in der App unter „Sprechen“, „Frei reden“.")),
    h("p", { class: "muted small" }, "Die Gespräche laufen über dein eigenes Claude-Konto. Ein kostenloses reicht. Alle Rollenspiele findest du in der App.")));
}

export function renderHowTo(view, ctx) {
  ctx.setHeader("Wie sag ich …?");
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  const result = h("div", { role: "status" });
  const answer = (en, de, label) => {
    const save = h("button", { class: "btn", type: "button", onClick: () => { ctx.parcel.phrases.push({ en, de }); ctx.changed(); save.disabled = true; save.textContent = "Gemerkt"; } }, "Merken");
    return h("section", { class: "card" },
      label && h("p", { class: "muted small" }, label),
      enText(en, "big", "p"),
      h("div", { class: "row" }, h("button", { class: "btn", type: "button", onClick: () => speak(en, { rate: RATE }) }, icon("speaker"), "Anhören"), save));
  };
  async function ask(german) {
    input.busy(true);
    setChildren(result, h("p", { class: "note" }, `„${german}“ – einen Moment …`));
    try {
      const res = await howToSay(german);
      if (!alive) return;
      setChildren(result, h("p", { class: "de" }, `„${german}“`), answer(res.en, german),
        res.kid_version && res.kid_version !== res.en && answer(res.kid_version, german, "So kannst du es zu den Kindern sagen:"),
        res.note_de && h("p", { class: "muted" }, res.note_de));
      speak(res.en, { rate: RATE });
    } catch (err) { if (alive) setChildren(result, h("p", { class: "feedback info" }, aiErrorMessage(err.code))); }
    finally { input.busy(false); }
  }
  const input = voiceInput({ id: "howto-text", label: "Was möchtest du sagen?", button: "Fragen", lang: "de-DE", open: true, onText: ask,
    onError: (message) => setChildren(result, h("p", { class: "feedback info" }, message)) });
  setChildren(view, h("p", {}, "Sag auf Deutsch, was du auf Englisch sagen möchtest."), h("div", { class: "center" }, input.mic), input.form, result);
}

// Gemeinsamer Ablauf: ein Knopf, kurz warten, Ergebnis zeigen.
function maker(view, ctx, { title, intro, button, waiting, make }) {
  ctx.setHeader(title);
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  const status = h("p", { class: "note", role: "status" });
  const result = h("div");
  const btn = h("button", { class: "btn primary big", type: "button", onClick: async () => {
    btn.disabled = true;
    status.textContent = waiting;
    try {
      const nodes = await make();
      if (!alive) return;
      status.textContent = "";
      btn.hidden = true;
      setChildren(result, nodes);
      ctx.changed();
    } catch (err) { if (alive) status.textContent = aiErrorMessage(err.code); }
    btn.disabled = false;
  } }, button);
  setChildren(view, intro, btn, status, result);
}

export function renderPhrases(view, ctx, { id, level }) {
  const topic = topicById(id);
  maker(view, ctx, {
    title: topic.title, button: "Neue Sätze ausdenken", waiting: "Ich überlege mir neue Sätze …",
    intro: h("p", {}, `Claude denkt sich acht neue Sätze zum Thema „${topic.title}“ aus. Danach nimmst du sie in die App mit und übst sie dort.`),
    make: async () => {
      const { phrases } = await generatePhrases({ topic, level: level >= 2 ? 2 : 1, existing: ctx.content.phrases.filter((p) => p.topic === id).map((p) => p.en) });
      ctx.parcel.phrases.push(...phrases.map(({ en, de }) => ({ en, de, topic: id })));
      return [h("ul", { class: "plain" }, phrases.map(row)), ctx.backButton("In die App übernehmen")];
    },
  });
}

export function renderExplain(view, ctx, { id }) {
  const lesson = lessonById(id);
  maker(view, ctx, {
    title: "Grammatik", button: "Erklär es mir einfacher", waiting: "Ich überlege …",
    intro: [h("h2", { class: "display" }, lesson.title), h("p", {}, "Claude erklärt dir das Thema noch einmal mit anderen Worten.")],
    make: async () => {
      const res = await explainAgain(lesson);
      return [h("div", { class: "feedback info" }, h("p", {}, res.text_de)), h("ul", { class: "plain" }, res.examples.map(row)), ctx.backButton("Zurück zur App")];
    },
  });
}

export function renderExercises(view, ctx, { id }) {
  const lesson = lessonById(id);
  maker(view, ctx, {
    title: "Grammatik", button: "Neue Übungen ausdenken", waiting: "Ich denke mir neue Übungen aus …",
    intro: [h("h2", { class: "display" }, lesson.title), h("p", {}, "Claude denkt sich zehn neue Übungen aus. Danach nimmst du sie in die App mit und übst sie dort.")],
    make: async () => {
      const fresh = cleanExercises((await generateExercises({ lesson, count: 10 })).exercises);
      if (!fresh.length) throw Object.assign(new Error("leer"), { code: "unknown" });
      ctx.parcel.exercises[id] = fresh;
      return [h("p", { class: "feedback ok" }, fresh.length === 1 ? "1 neue Übung ist fertig." : `${fresh.length} neue Übungen sind fertig.`), ctx.backButton("In die App übernehmen")];
    },
  });
}
