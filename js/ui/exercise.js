// Ablauf aller Übungen: Aufgabe → sprechen → Rückmeldung → Weiter.
import { h, icon, setChildren } from "./dom.js";
import { lake } from "./lake.js";
import { finale } from "./finale.js";
import { enText, fit } from "./follow.js";
import { burst, buzz, focusMode } from "./motion.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { confirmDialog } from "./modal.js";
import { alignWords, bestMatch } from "../match.js";
import { solvedSentence } from "../clips.js";
import { review } from "../srs.js";
import { recordSpoken } from "../progress.js";
import { AREA_TITLES, LEVEL_NAMES, REVIEW_KINDS, hintFor, levelOf, recordOutcome, strictness } from "../level.js";
import { askDifficulty, stepBar, STEP_TEXT } from "./difficulty.js";
import { speak, stopSpeaking, rateFor, speechErrorMessage } from "../speech.js";
import { phraseById, wordById } from "../content.js";

// Neue Karte: erst nachsprechen, dann selbst sagen; ab „Sicher“ andersherum. Bekannte Karten: je nach Stufe abwechselnd.
export function itemsForCards(cardIds, newIds, ctx) {
  const fresh = new Set(newIds);
  let reviewIndex = 0;
  return cardIds.flatMap((id) => {
    const phrase = phraseById(id, ctx.state);
    const card = phrase ?? wordById(id, ctx.state);
    if (!card) return [];
    const base = { cardId: id, area: phrase ? "speak" : "vocab", en: card.en, alt: card.alt, de: card.de, example: phrase ? null : card.ex };
    if (fresh.has(id)) {
      const pair = [{ ...base, kind: "repeat" }, { ...base, kind: "say" }];
      // Was man noch nie gehört hat, sagt nichts über die Stufe aus.
      return levelOf(ctx.state, base.area) >= 4 ? [{ ...pair[1], unrated: true }, pair[0]] : pair;
    }
    const kinds = REVIEW_KINDS[base.area][levelOf(ctx.state, base.area)];
    const kind = kinds[reviewIndex++ % kinds.length];
    if (kind !== "sentence") return [{ ...base, kind }];
    const whole = card.ex && card.exDe && alignWords(card.ex, card.en).score === 1;
    return [whole ? { cardId: id, area: base.area, kind: "say", en: card.ex, de: card.exDe, word: card.en } : { ...base, kind: "say" }];
  });
}

// Freie Antworten zeigen, ob die Stufe passt. Nachsprechen und offene Fragen nicht.
const RATED = new Set(["say", "hear", "transform", "choice", "fill"]);

export function runExercises(view, items, { ctx, title, label = title, back = "#heute", showSummary = true, onFinish, onStep, onQuit = () => ctx.render() }) {
  const { state } = ctx;
  const rate = rateFor(state.settings);
  const summary = { total: items.length, correct: 0, spoken: 0, areas: new Set() };
  // Jede Karte wird pro Durchgang nur einmal gewertet, ausgehend vom Stand davor.
  const session = new Map();
  let alive = true;
  let inARow = 0;
  let shownWidth = 0;
  let wasRight = false;
  focusMode(true);
  ctx.onLeave(() => { alive = false; focusMode(false); });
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
    view.replaceChildren(finale("Geschafft!",
      h("p", { class: "big-line" }, `${summary.correct} von ${summary.total} richtig`),
      askDifficulty(ctx, summary.areas),
      h("button", { class: "btn primary big", type: "button", onClick: () => onFinish?.(summary) }, "Fertig")));
    burst(view.querySelector(".lou"), 30);
  }

  function show(index) {
    if (index >= items.length) { finish(); return; }
    const item = items[index];
    const targets = [item.en, ...(item.alt ?? [])].filter(Boolean);
    const levelArea = item.kind === "hear" ? "listen" : item.area; // worauf die Antwort hinweist
    const step = levelOf(state, levelArea);
    const byEar = item.kind === "hear" || item.byEar;
    let attempts = 0;
    let done = false;
    let helped = false; // mit Hilfe zählt es nicht für die nächste Stufe

    const feedback = h("div", { class: "feedback", role: "status" });
    const heardLine = h("p", { class: "heard", "aria-hidden": "true" });
    const nextBtn = h("button", { class: "btn primary big next", type: "button", hidden: true, onClick: () => { stopSpeaking(); show(index + 1); } }, "Weiter");
    // Beim Hören gehört das Tempo zur Stufe.
    const say = (text, r = byEar ? (step <= 2 ? 0.75 : 1) : rate) => speak(text, { rate: r });
    const wrong = item.kind === "fill" ? item.options.filter((_, i) => i !== item.answer).map((word) => solvedSentence({ ...item, options: [word], answer: 0 })) : [];

    const setFeedback = (kind, ...children) => { feedback.className = `feedback ${kind}`; setChildren(feedback, ...children); if (kind === "almost") sea.mood("oops", 1100); requestAnimationFrame(() => sea.el.scrollIntoView({ block: "nearest" })); };
    const complete = (correct) => {
      done = true;
      if (correct) summary.correct++;
      gradeCard(item.cardId, correct);
      onStep?.(correct);
      inARow = correct ? inARow + 1 : 0;
      const first = correct && attempts === 0;
      const rated = RATED.has(item.kind) && !item.unrated && levelArea;
      if (rated) summary.areas.add(levelArea);
      const moved = rated && !(first && helped) ? recordOutcome(state, levelArea, first) : 0;
      if (correct) { sea.mood("happy", 2200); burst(sea.bird, 20); buzz(); }
      if (moved) {
        const now = levelOf(state, levelArea);
        feedback.append(h("div", { class: `level-up${moved > 0 ? "" : " down"}` },
          h("strong", {}, moved > 0 ? `${AREA_TITLES[levelArea]}: Stufe ${now}, ${LEVEL_NAMES[now]}!` : `${AREA_TITLES[levelArea]} wird wieder etwas leichter.`), stepBar(state, levelArea),
          h("span", { class: "small" }, STEP_TEXT[levelArea][now])));
        if (moved > 0) setTimeout(() => burst(feedback.querySelector(".step-bar"), 26), 500);
      } else if (correct && inARow >= 3) feedback.append(h("p", { class: "streak" }, `${inARow} hintereinander!`));
      root.classList.add("done");
      sea.flood(correct ? "good" : "learn");
      wasRight = correct;
      ctx.save();
      help.hidden = true;
      hintBtn?.remove(); hint.remove();
      typing.form.hidden = true;
      nextBtn.hidden = false;
    };
    const wordsView = (words) => h("p", { class: "en words" }, words.flatMap((w) => [h("span", { class: w.ok ? "" : "miss" }, w.text), " "]));

    const reveal = () => {
      setFeedback("almost", h("p", {}, "So heißt es:"), enText(item.en, "big", "p"), h("p", { class: "small" }, "Sprich es noch einmal nach – oder geh weiter."));
      say(item.en);
      complete(false);
    };

    function handle(alternatives, typed = false) {
      if (!alive) return;
      heardLine.textContent = "";
      if (!typed) { recordSpoken(state, ctx.today()); summary.spoken++; ctx.save(); }
      const imitate = item.kind === "repeat" || item.kind === "hear";
      const threshold = item.kind === "answer" ? 0.6 : imitate ? Math.min(0.8, strictness(item.area, levelOf(state, item.area))) : strictness(item.area, step);
      const result = bestMatch(alternatives, [...targets, ...wrong], threshold, { lenient: imitate });
      if (wrong.includes(result.target)) result.ok = false;
      // Beim Wort im ganzen Satz zählt das Wort, der Rest darf etwas anders klingen.
      if (item.word && !result.ok) result.ok = alternatives.some((a) => alignWords(a, item.word).score === 1 && alignWords(a, item.en).score >= 0.6);

      if (done) { // freiwilliges Nachsprechen danach
        setFeedback(result.ok ? "ok" : "almost", h("p", {}, result.ok ? "Genau so!" : "Schon besser. Hör nochmal hin:"), wordsView(result.words));
        return;
      }
      if (result.ok) {
        setFeedback("ok", h("p", { class: "praise" }, "Super!"), wordsView(result.words));
        complete(true);
        return;
      }
      if (item.kind === "answer") { // eine freie Antwort kann hier niemand bewerten
        setFeedback("info", h("p", {}, `Ich habe gehört: „${alternatives[0]}“`), h("p", {}, "Eine mögliche Antwort ist: ", h("strong", {}, item.en)));
        say(item.en);
        complete(true);
        return;
      }
      attempts++;
      if (attempts >= 2) { reveal(); return; }
      if (imitate) {
        setFeedback("almost", h("p", { class: "praise" }, "Fast! Hör nochmal."), wordsView(result.words));
        say(item.en);
      } else {
        setFeedback("almost", h("p", { class: "praise" }, "Fast! Versuch es noch einmal."), h("p", {}, `Ich habe gehört: „${alternatives[0]}“`));
        showHint();
      }
    }

    const typing = typeBox({ id: "type-answer", label: "Oder tippen:", onSubmit: (text) => handle([text], true) });

    // Tipp: beim Hören die Übersetzung, sonst die Anfangsbuchstaben.
    const hint = h("p", { class: `hint${item.kind === "hear" ? "" : " en"}`, role: "status" });
    const hintText = item.kind === "hear" ? item.de : item.en && hintFor(item.en);
    const hintBtn = !hintText || !["say", "hear", "fill"].includes(item.kind) ? null : h("button", { class: "btn", type: "button", onClick: () => { helped = true; showHint(); } }, icon("bulb"), "Tipp");
    function showHint() { hint.textContent = hintText || ""; hintBtn?.remove(); }

    const unknown = ["say", "hear", "fill", "transform", "answer"].includes(item.kind) && h("button", { class: "btn quiet", type: "button", onClick: () => { if (!done) reveal(); } }, "Weiß ich nicht");
    const help = h("div", { class: "row centered" }, unknown, typing.toggle);

    const mic = item.kind === "choice" ? null : micButton({
      onResult: (alts) => handle(alts),
      onListening: (on) => { root.classList.toggle("listening", on); if (on) { light(""); sea.mood("listening"); } else sea.mood("idle"); },
      onPartial: light,
      onError: (code) => {
        if (!alive) return;
        light("");
        setFeedback("info", h("p", {}, speechErrorMessage(code)));
        if (code === "not-allowed" || code === "unsupported") typing.show();
      },
    });

    // Während sie spricht: beim Nachsprechen leuchten die getroffenen Wörter auf, sonst steht da, was ankommt.
    function light(heard) {
      if (!["repeat", "hear"].includes(item.kind) || step >= 4 && byEar) { heardLine.textContent = heard ? `„${heard}“` : ""; return; }
      const hits = heard ? alignWords(heard, item.en).words : [];
      root.querySelectorAll(".ex-task .big .w").forEach((w, i) => w.classList.toggle("hit", !!hits[i]?.ok));
    }

    // Lou sagt es vor. Der Satz steht groß wie auf einem Plakat, Antippen spricht noch einmal.
    const says = (text) => { const p = enText(text, "big", "p"); p.addEventListener("click", () => say(text)); return p; };

    const listenButtons = (text, ...more) => h("div", { class: "row" },
      h("button", { class: "btn", type: "button", onClick: () => { if (byEar && step >= 5) helped = true; say(text); } }, icon("speaker"), byEar ? "Nochmal" : "Anhören"),
      h("button", { class: "btn", type: "button", onClick: () => { if (byEar) helped = true; say(text, 0.5); } }, icon("slow"), "Langsam"), more);

    // Nur hören: Die Wörter liegen verdeckt da und tauchen auf, sobald sie gesagt sind. Ab „Sicher“ sieht man nicht einmal, wie viele es sind.
    const veiled = (text) => h("div", { class: `veiled${step >= 4 ? " deep-veil" : ""}`, "aria-hidden": "true" }, enText(text, "big", "p"));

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
      repeat: () => [h("p", { class: "task" }, "Hör zu und sprich nach"), says(item.en), item.de && h("p", { class: "de" }, item.de),
        item.note && h("p", { class: "muted small" }, item.note), item.example && h("p", { class: "muted small" }, `Zum Beispiel: ${item.example}`), listenButtons(item.en)],
      say: () => [h("p", { class: "task" }, item.word ? "Sag den ganzen Satz auf Englisch" : "Sag es auf Englisch"), h("p", { class: "big prompt" }, item.de), hint, step > 1 && h("div", { class: "row" }, hintBtn)],
      hear: () => [h("p", { class: "task" }, "Hör genau hin und sprich nach"), veiled(item.en), hint, listenButtons(item.en, step > 1 && hintBtn)],
      fill: () => [h("p", { class: "task" }, "Sag den ganzen Satz mit dem passenden Wort"), h("p", { class: "en big" }, item.question), h("p", { class: "word-choice en" }, item.options.map((o) => h("span", {}, o)), hintBtn), hint],
      transform: () => [h("p", { class: "task" }, item.instructionDe), byEar ? veiled(item.from) : says(item.from), hint, listenButtons(item.from)],
      answer: () => [h("p", { class: "task" }, "Beantworte die Frage auf Englisch"), byEar ? veiled(item.questionEn) : says(item.questionEn), !byEar && h("p", { class: "de" }, item.questionDe), listenButtons(item.questionEn)],
      choice: () => [h("p", { class: "task" }, "Welches Wort passt?"), h("p", { class: "en big" }, item.question), choiceButtons()],
    }[item.kind]();

    if (step === 1 && hintText) showHint(); // auf der ersten Stufe steht die Hilfe gleich da

    const width = (index / items.length) * 100;
    const fill = h("span", { style: `width:${shownWidth}%` });
    shownWidth = width;
    document.body.dataset.area = item.area ?? "speak";
    const sea = lake({ drain: wasRight, onLou: () => { if (done || item.kind === "repeat" || item.kind === "hear") say(item.en); } },
      mic && heardLine, feedback, h("div", { class: "lake-acts" }, mic, nextBtn), mic && help, mic && typing.form);
    wasRight = false;
    const root = h("div", { class: `ex kind-${item.kind}` },
      h("div", { class: "ex-top" },
        h("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": items.length, "aria-valuenow": index, "aria-label": "Fortschritt" }, fill),
        h("span", { class: "count" }, `${index + 1} / ${items.length}`),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Übung beenden", onClick: leave }, icon("close"))),
      label && h("p", { class: "ex-label" }, label),
      h("section", { class: "ex-task", "data-target-en": item.en ?? "", style: fit({ repeat: item.en, transform: item.from, answer: item.questionEn, choice: item.question, hear: item.en, fill: item.question }[item.kind] ?? item.de) }, task),
      sea.el);
    setChildren(view, root);
    requestAnimationFrame(() => { fill.style.width = `${width}%`; });
    window.scrollTo(0, 0);
    if (item.kind === "repeat") say(item.en);
    if (item.kind === "hear") say(item.en);
    if (item.kind === "transform" && byEar) say(item.from);
    if (item.kind === "answer") say(item.questionEn);
  }

  show(0);
}
