// Ablauf aller Übungen: Aufgabe → sprechen → Rückmeldung → Weiter.
import { h, icon, setChildren } from "./dom.js";
import { motif } from "./art.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { confirmDialog } from "./modal.js";
import { bestMatch, THRESHOLD } from "../match.js";
import { solvedSentence } from "../clips.js";
import { review } from "../srs.js";
import { recordSpoken } from "../progress.js";
import { speak, stopSpeaking, rateFor, speechErrorMessage } from "../speech.js";
import { checkAnswer } from "../ai.js";
import { phraseById, wordById } from "../content.js";

// Neue Karte: erst nachsprechen, dann selbst sagen. Bekannte Karten: abwechselnd.
export function itemsForCards(cardIds, newIds, ctx) {
  const fresh = new Set(newIds);
  let reviewIndex = 0;
  return cardIds.flatMap((id) => {
    const phrase = phraseById(id, ctx.state);
    const card = phrase ?? wordById(id, ctx.state);
    if (!card) return [];
    const base = { cardId: id, area: phrase ? "speak" : "vocab", en: card.en, alt: card.alt, de: card.de, example: phrase ? null : card.ex };
    if (fresh.has(id)) return [{ ...base, kind: "repeat" }, { ...base, kind: "say" }];
    return [{ ...base, kind: reviewIndex++ % 2 === 0 ? "say" : "repeat" }];
  });
}

const THRESHOLDS = { speak: THRESHOLD, vocab: THRESHOLD, grammar: 0.9 }; // Bei Grammatik kommt es auf jedes Wort an.

export function runExercises(view, items, { ctx, title, back = "#heute", showSummary = true, onFinish, onStep, onQuit = () => ctx.render() }) {
  const { state } = ctx;
  const rate = rateFor(state.settings);
  const summary = { total: items.length, correct: 0, spoken: 0 };
  // Jede Karte wird pro Durchgang nur einmal gewertet, ausgehend vom Stand davor.
  const session = new Map();
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  if (title) ctx.setHeader(title, back);

  const gradeCard = (id, correct) => {
    if (!id) return;
    const s = session.get(id) ?? { base: state.cards[id], ok: true };
    s.ok = s.ok && correct;
    session.set(id, s);
    state.cards[id] = review(s.base, s.ok, ctx.today());
  };

  const leave = async () => {
    if (await confirmDialog("Übung beenden? Was du geschafft hast, bleibt gespeichert.", { ok: "Beenden", cancel: "Weiter üben" })) { stopSpeaking(); onQuit(); }
  };

  function finish() {
    ctx.save();
    if (!showSummary) { onFinish?.(summary); return; }
    view.replaceChildren(h("div", { class: "summary center" },
      motif("stats"),
      h("h2", { class: "display" }, "Geschafft!"),
      h("p", {}, `${summary.correct} von ${summary.total} richtig`),
      h("button", { class: "btn primary big", type: "button", onClick: () => onFinish?.(summary) }, "Fertig")));
  }

  function show(index) {
    if (index >= items.length) { finish(); return; }
    const item = items[index];
    const targets = [item.en, ...(item.alt ?? [])].filter(Boolean);
    let attempts = 0;
    let done = false;
    let checking = false;

    const feedback = h("div", { class: "feedback", role: "status" });
    const nextBtn = h("button", { class: "btn primary big next", type: "button", hidden: true, onClick: () => { stopSpeaking(); show(index + 1); } }, "Weiter");
    const say = (text, r = rate) => speak(text, { rate: r });

    const setFeedback = (kind, ...children) => { feedback.className = `feedback ${kind}`; setChildren(feedback, ...children); requestAnimationFrame(() => (nextBtn.hidden ? feedback : nextBtn).scrollIntoView({ block: "nearest" })); };
    const complete = (correct) => {
      done = true;
      if (correct) summary.correct++;
      gradeCard(item.cardId, correct);
      onStep?.(correct);
      ctx.save();
      help.hidden = true;
      typing.form.hidden = true;
      nextBtn.hidden = false;
    };
    const wordsView = (words) => h("p", { class: "en words" }, words.flatMap((w) => [h("span", { class: w.ok ? "" : "miss" }, w.text), " "]));

    const reveal = () => {
      setFeedback("almost", h("p", {}, "So heißt es:"), h("p", { class: "en big" }, item.en), h("p", { class: "small" }, "Sprich es noch einmal nach – oder geh weiter."));
      say(item.en);
      complete(false);
    };

    async function handle(alternatives, typed = false) {
      if (checking || !alive) return;
      if (!typed) { recordSpoken(state, ctx.today()); summary.spoken++; ctx.save(); }
      const threshold = item.kind === "answer" ? 0.6 : THRESHOLDS[item.area] ?? THRESHOLD;
      const result = bestMatch(alternatives, targets, threshold, { lenient: item.kind === "repeat" });

      if (done) { // freiwilliges Nachsprechen danach
        setFeedback(result.ok ? "ok" : "almost", h("p", {}, result.ok ? "Genau so!" : "Schon besser. Hör nochmal hin:"), wordsView(result.words));
        return;
      }
      if (result.ok) {
        setFeedback("ok", h("p", { class: "praise" }, "Super!"), wordsView(result.words));
        complete(true);
        return;
      }
      let tip = "";
      if (item.kind !== "repeat") {
        let judged = null;
        if (ctx.hasAI()) {
          checking = true;
          mic.disabled = true;
          setFeedback("info", h("p", {}, "Einen Moment, ich prüfe das …"));
          try {
            judged = await checkAnswer(state.settings, { de: item.de, questionEn: item.questionEn, instructionDe: item.instructionDe, from: item.from, expected: targets, heard: alternatives[0] });
          } catch { judged = null; } // KI nicht erreichbar: normal weiter
          checking = false;
          mic.disabled = false;
          if (!alive) return;
        }
        if (judged?.correct) {
          setFeedback("ok", h("p", { class: "praise" }, "Auch richtig!"), judged.better ? h("p", {}, "Noch natürlicher: ", h("strong", {}, judged.better)) : null);
          complete(true);
          return;
        }
        tip = judged?.tip_de ?? "";
        if (!judged && item.kind === "answer") { // freie Antwort, die ohne KI niemand bewerten kann
          setFeedback("info", h("p", {}, `Ich habe gehört: „${alternatives[0]}“`), h("p", {}, "Eine mögliche Antwort ist: ", h("strong", {}, item.en)));
          say(item.en);
          complete(true);
          return;
        }
      }
      attempts++;
      if (attempts >= 2) { reveal(); return; }
      if (item.kind === "repeat") {
        setFeedback("almost", h("p", { class: "praise" }, "Fast! Hör nochmal."), wordsView(result.words));
        say(item.en);
      } else {
        setFeedback("almost", h("p", { class: "praise" }, "Fast! Versuch es noch einmal."), h("p", {}, `Ich habe gehört: „${alternatives[0]}“`), tip ? h("p", {}, tip) : null);
      }
    }

    const typing = typeBox({ id: "type-answer", label: "Oder tippen:", onSubmit: (text) => handle([text], true) });

    const unknown = ["say", "transform", "answer"].includes(item.kind) && h("button", { class: "btn quiet", type: "button", onClick: () => { if (!checking && !done) reveal(); } }, "Weiß ich nicht");
    const help = h("div", { class: "row centered" }, unknown, typing.toggle);

    const mic = item.kind === "choice" ? null : micButton({
      onResult: (alts) => handle(alts),
      onError: (code) => {
        if (!alive) return;
        setFeedback("info", h("p", {}, speechErrorMessage(code)));
        if (code === "not-allowed" || code === "unsupported") typing.show();
      },
    });

    const listenButtons = (text) => h("div", { class: "row centered" },
      h("button", { class: "btn", type: "button", onClick: () => say(text) }, icon("speaker"), "Anhören"),
      h("button", { class: "btn", type: "button", onClick: () => say(text, 0.5) }, icon("slow"), "Langsam"));

    const choiceButtons = () => {
      const buttons = item.options.map((opt, i) => h("button", { class: "btn option", type: "button", onClick: () => {
        if (done) return;
        const correct = i === item.answer;
        buttons.forEach((b) => { b.disabled = true; });
        buttons[item.answer].classList.add("right");
        const plain = solvedSentence(item);
        setFeedback(correct ? "ok" : "almost", h("p", { class: "praise" }, correct ? "Super!" : "Nicht ganz. Richtig ist:"), h("p", { class: "en" }, plain));
        say(plain);
        complete(correct);
      } }, opt));
      return h("div", { class: "options" }, buttons);
    };

    const task = {
      repeat: () => [h("p", { class: "task" }, "Hör zu und sprich nach"), h("p", { class: "en big" }, item.en), item.de && h("p", { class: "de" }, item.de),
        item.note && h("p", { class: "muted small" }, item.note), item.example && h("p", { class: "muted small" }, `Zum Beispiel: ${item.example}`), listenButtons(item.en)],
      say: () => [h("p", { class: "task" }, "Sag es auf Englisch"), h("p", { class: "big prompt" }, item.de)],
      transform: () => [h("p", { class: "task" }, item.instructionDe), h("p", { class: "en big" }, item.from), listenButtons(item.from)],
      answer: () => [h("p", { class: "task" }, "Beantworte die Frage auf Englisch"), h("p", { class: "en big" }, item.questionEn), h("p", { class: "de" }, item.questionDe), listenButtons(item.questionEn)],
      choice: () => [h("p", { class: "task" }, "Welches Wort passt?"), h("p", { class: "en big" }, item.question), choiceButtons()],
    }[item.kind]();

    setChildren(view,
      h("div", { class: "ex-top" },
        h("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": items.length, "aria-valuenow": index, "aria-label": "Fortschritt" }, h("span", { style: `width:${(index / items.length) * 100}%` })),
        h("span", { class: "count" }, `${index + 1} / ${items.length}`),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Übung beenden", onClick: leave }, icon("close"))),
      h("section", { class: "ex-task", "data-target-en": item.en ?? "" }, task),
      mic && h("div", { class: "center" }, mic),
      feedback,
      nextBtn,
      mic && help,
      mic && typing.form,
    );
    window.scrollTo(0, 0);
    if (item.kind === "repeat") say(item.en);
    if (item.kind === "answer") say(item.questionEn);
  }

  show(0);
}
