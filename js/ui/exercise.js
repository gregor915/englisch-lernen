// Ablauf aller Übungen: Aufgabe → sprechen → Rückmeldung → Weiter.
import { h, icon, setChildren } from "./dom.js";
import { lake } from "./lake.js";
import { strength } from "./growth.js";
import { finale } from "./finale.js";
import { enText, fit } from "./follow.js";
import { buzz, focusMode } from "./motion.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { confirmDialog } from "./modal.js";
import { alignWords, bestMatch, brokeOff } from "../match.js";
import { solvedSentence, otherVoice } from "../clips.js";
import { review } from "../srs.js";
import { recordSpoken } from "../progress.js";
import { AREA_TITLES, LEVEL_NAMES, hintFor, levelOf, recordOutcome, strictness } from "../level.js";
import { FREE, judge, tellGoal } from "../judge.js";
import { comeBack } from "../items.js";
import { askDifficulty, stepBar, STEP_TEXT } from "./difficulty.js";
import { listen, recognitionAvailable, speak, stopListening, stopSpeaking, rateFor, speechErrorMessage, preload } from "../speech.js";
import { assessText, canAssess, inTime, marks, notes, ownMic, wantsSounds, warmUp } from "./pronounce.js";
import { cancelRecording } from "../sounds/recorder.js";
import { noteSlips } from "../sounds/pick.js";

// Diese Antworten zeigen, ob die Stufe passt. Nachsprechen und offene Fragen nicht.
const RATED = new Set(["say", "hear", "transform", "choice", "fill", "build", "react", "ask", "describe", "retell"]);
const HINTED = new Set(["say", "hear", "fill", "build", "react", "ask", "describe"]);
const TELL_MAX = 60000;

export function runExercises(view, list, { ctx, title, label = title, back = "#heute", showSummary = true, onFinish, onStep, onQuit = () => ctx.render() }) {
  const { state } = ctx;
  const items = [...list]; // wächst, wenn etwas noch einmal drankommt
  const rate = rateFor(state.settings);
  const summary = { total: 0, correct: 0, spoken: 0, areas: new Set() };
  // Jede Karte wird pro Durchgang nur einmal gewertet, ausgehend vom Stand davor.
  const session = new Map();
  let alive = true;
  let shownWidth = 0;
  let wasRight = false;
  focusMode(true);
  warmUp(state);
  ctx.onLeave(() => { alive = false; cancelRecording(); focusMode(false); });
  if (title) ctx.setHeader(title, back);

  const gradeCard = (id, correct, quick) => {
    if (!id) return;
    const s = session.get(id) ?? { base: state.cards[id], ok: true };
    s.ok = s.ok && correct;
    session.set(id, s);
    state.cards[id] = review(s.base, s.ok, ctx.today(), { quick });
  };

  const leave = async () => {
    if (await confirmDialog("Übung beenden? Was du bis hier gemacht hast, bleibt gespeichert.", { ok: "Beenden", cancel: "Weiter üben" })) { stopSpeaking(); onQuit(); }
  };

  function finish() {
    ctx.save();
    if (!showSummary) { onFinish?.(summary); return; }
    view.replaceChildren(finale("Fertig für jetzt",
      summary.total > 0 && h("p", { class: "big-line" }, `${summary.correct} von ${summary.total} gewusst`),
      askDifficulty(ctx, summary.areas),
      h("button", { class: "btn primary big", type: "button", onClick: () => onFinish?.(summary) }, "Fertig")));
  }

  function show(index) {
    if (index >= items.length) { finish(); return; }
    const item = items[index];
    const free = FREE.has(item.kind);
    const targets = [item.en, ...(item.alt ?? [])].filter(Boolean);
    const levelArea = item.kind === "hear" || item.kind === "retell" ? "listen" : item.area; // worauf die Antwort hinweist
    const step = levelOf(state, levelArea);
    const byEar = item.kind === "hear" || item.kind === "retell" || item.byEar;
    const memo = {};
    let attempts = 0;
    let done = false;
    let helped = false; // mit Hilfe zählt es nur halb
    // Steht der Satz fest, prüft die App die Aussprache selbst: beim Nachsprechen sofort, sonst nach der Lösung.
    let deaf = false, busy = false, misses = 0;
    const sounded = item.en && item.kind !== "tell";
    const bySound = () => sounded && !deaf && (done || item.kind === "repeat") && canAssess(state);

    const feedback = h("div", { class: "feedback", role: "status" });
    const heardLine = h("p", { class: "heard", "aria-hidden": "true" });
    const nextBtn = h("button", { class: "btn primary big next", type: "button", hidden: true, onClick: () => { stopSpeaking(); cancelRecording(); show(index + 1); } }, "Weiter");
    // Beim Hören gehört das Tempo zur Stufe, und ab „Mittel“ sprechen verschiedene Stimmen.
    const who = item.who ?? (item.kind === "hear" && item.cardId && step >= 3 ? otherVoice(item.en) : undefined);
    const say = (text, r = byEar ? (step <= 2 ? 0.75 : 1) : rate) => speak(text, { rate: r, who: byEar && !done ? who : undefined });
    const wrong = item.kind === "fill" ? item.options.filter((_, i) => i !== item.answer).map((word) => solvedSentence({ ...item, options: [word], answer: 0 })) : [];

    const setFeedback = (kind, ...children) => { feedback.className = `feedback ${kind}`; setChildren(feedback, ...children); if (kind === "almost") sea.mood("oops", 1100); requestAnimationFrame(() => sea.el.scrollIntoView({ block: "nearest" })); };
    const complete = (correct) => {
      done = true;
      const first = correct && attempts === 0;
      const counts = !item.again && !(item.fresh && !correct) && item.kind !== "repeat" && item.kind !== "tell"; // Neues nicht zu kennen ist kein Fehler
      if (counts) { summary.total++; if (correct) summary.correct++; }
      const cardBefore = session.get(item.cardId)?.base ?? state.cards[item.cardId];
      if (!item.again) { gradeCard(item.cardId, correct, item.fresh && first && !helped); onStep?.(correct); item.onDone?.(first && !helped); }
      if (!correct) comeBack(items, index, item);
      const rated = RATED.has(item.kind) && !item.again && !item.unrated && levelArea;
      if (rated) summary.areas.add(levelArea);
      const moved = rated ? recordOutcome(state, levelArea, first && !helped ? 1 : correct ? 0.5 : 0, item.d) : 0;
      if (correct) { sea.mood("happy", 2200); buzz(); }
      if (correct && item.cardId && !item.again) feedback.append(strength(state.cards[item.cardId], cardBefore, ctx.today()));
      if (moved) {
        const now = levelOf(state, levelArea);
        feedback.append(h("div", { class: `level-up${moved > 0 ? "" : " down"}` },
          h("strong", {}, moved > 0 ? `${AREA_TITLES[levelArea]}: jetzt Stufe ${now}, ${LEVEL_NAMES[now]}` : `${AREA_TITLES[levelArea]} wird wieder etwas leichter.`), stepBar(state, levelArea),
          h("span", { class: "small" }, STEP_TEXT[levelArea][now])));
      }
      root.classList.add("done");
      sea.flood(correct ? "good" : "learn");
      wasRight = correct;
      ctx.save();
      help.hidden = true;
      hintBtn?.remove(); hint.remove();
      typing.form.hidden = true;
      nextBtn.hidden = false;
      if (correct && sounded && mic && item.kind !== "repeat" && canAssess(state)) feedback.append(h("p", { class: "small invite" }, "Sprich den Satz nach, dann prüfe ich deine Aussprache."));
    };
    const wordsView = (words) => h("p", { class: "en words" }, words.flatMap((w) => [h("span", { class: w.ok ? "" : "miss" }, w.text), " "]));
    const model = (cls = "") => [enText(item.en, cls, "p"), item.de && !["say", "build"].includes(item.kind) && h("p", { class: "small" }, item.de)];

    const reveal = () => {
      complete(false); // zuerst, damit die Lehrstimme vorspricht
      feedback.prepend(...[h("p", {}, item.fresh ? "Das ist neu. So heißt es:" : free ? "Zum Beispiel so:" : "So heißt es:"), ...model("big"), h("p", { class: "small" }, "Sprich es einmal nach oder geh weiter.")].filter(Boolean));
      feedback.className = "feedback almost";
      if (item.en) say(item.en);
      requestAnimationFrame(() => sea.el.scrollIntoView({ block: "nearest" }));
    };

    // Freie Antwort: Der Sinn zählt.
    function handleFree(alternatives) {
      const r = judge(item, alternatives, memo, step);
      const said = h("p", {}, `„${alternatives[0]}“`);
      if (item.kind === "tell") {
        drawTell();
        setFeedback("info", said, h("p", { class: "small" }, r.ok ? "Das reicht für heute. Du kannst weitererzählen oder aufhören." : "Erzähl weiter, wenn dir noch etwas einfällt."));
        if (r.ok && !done) complete(true);
        return;
      }
      if (r.ok) {
        setFeedback("ok", h("p", { class: "praise" }, item.kind === "retell" ? "Das Wichtigste ist dabei." : "Verstanden."), said, h("p", { class: "small" }, "So ginge es auch:"), ...model());
        if (item.kind === "retell") drawPoints(true);
        complete(true);
        return;
      }
      attempts++;
      if (item.kind === "retell") drawPoints(attempts >= 2);
      if (attempts >= (item.kind === "retell" ? 3 : 2)) { if (item.kind === "retell") drawPoints(true); reveal(); return; }
      setFeedback("almost", h("p", { class: "praise" }, item.kind === "retell" ? "Da fehlt noch etwas." : "Das kam noch nicht an."), said,
        h("p", { class: "small" }, r.note ?? (item.kind === "retell" ? "Hör noch einmal hin und ergänze, was fehlt." : "Versuch es mit anderen Worten.")));
      if (!r.note && item.kind !== "retell") showHint();
    }

    function handle(alternatives, typed = false) {
      if (!alive) return;
      heardLine.textContent = "";
      if (!typed) { recordSpoken(state, ctx.today()); summary.spoken++; ctx.save(); }
      if (free && !(done && item.en && item.kind !== "tell")) { handleFree(alternatives); return; }
      const imitate = done || item.kind === "repeat" || item.kind === "hear";
      const threshold = item.kind === "answer" ? 0.6 : imitate ? Math.min(0.8, strictness(item.area, levelOf(state, item.area))) : strictness(item.area, step);
      const result = bestMatch(alternatives, [...targets, ...wrong], threshold, { lenient: imitate });
      if (wrong.includes(result.target)) result.ok = false;
      // Beim Wort im ganzen Satz zählt das Wort, der Rest darf etwas anders klingen.
      if (item.word && !result.ok) result.ok = alternatives.some((a) => alignWords(a, item.word).score === 1 && alignWords(a, item.en).score >= 0.6);

      if (done) { // freiwilliges Nachsprechen danach
        setFeedback(result.ok ? "ok" : "almost", h("p", {}, result.ok ? "So ist es gut zu verstehen." : "Noch nicht ganz. Hör noch einmal hin:"), wordsView(result.words));
        return;
      }
      if (result.ok) {
        setFeedback("ok", h("p", { class: "praise" }, item.fresh && !attempts && !helped ? "Das kannst du schon." : "Richtig."), wordsView(result.words));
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
      if (attempts >= 2 || item.fresh) { reveal(); return; }
      if (imitate) {
        setFeedback("almost", h("p", { class: "praise" }, "Fast. Hör noch einmal."), wordsView(result.words));
        say(item.en);
      } else {
        setFeedback("almost", h("p", { class: "praise" }, "Noch nicht ganz."), h("p", {}, `Ich habe gehört: „${alternatives[0]}“`));
        showHint();
      }
    }

    async function handleSound(sound) {
      if (!alive || busy) return;
      busy = true; mic.disabled = true;
      setFeedback("info", h("p", {}, "Ich höre genau hin …"));
      let failed = false;
      const res = await inTime(assessText(sound, item.en)).catch(() => { failed = true; return null; });
      busy = false; mic.disabled = false;
      if (!alive || !root.isConnected) return;
      misses = 0;
      if (failed) { deaf = true; setFeedback("info", h("p", {}, "Das Auswerten hat nicht geklappt. Sprich noch einmal, dann höre ich auf die Wörter.")); return; }
      if (!res) { deaf = true; setFeedback("info", h("p", {}, "Diesen Satz kann ich nicht Laut für Laut prüfen. Sprich ihn noch einmal, dann höre ich auf die Wörter.")); return; }
      recordSpoken(state, ctx.today()); summary.spoken++;
      const again = h("button", { class: "btn", type: "button", onClick: () => { cancelRecording(); say(item.en); } }, icon("speaker"), "Vergleichen");
      if (res.other) {
        if (!done) attempts++;
        ctx.save();
        if (!done && attempts >= 3) { reveal(); return; }
        setFeedback("almost", h("p", { class: "praise" }, "Das habe ich nicht verstanden."), h("p", { class: "small" }, "Sprich den ganzen Satz, nah am Handy und in Ruhe."), h("div", { class: "row" }, again));
        return;
      }
      noteSlips(state, res.words);
      const clean = res.words.every((w) => w.state === "ok"), view = h("p", { class: "en words" }, marks(item.en, res.words));
      const praise = h("p", { class: "praise" }, clean ? "Klingt richtig." : res.understood ? "Gut zu verstehen." : "Fast.");
      setFeedback(res.understood ? "ok" : "almost", praise, view, notes(res), clean ? null : h("div", { class: "row" }, again));
      ctx.save();
      if (done) { if (clean) { buzz(); sea.mood("happy", 1600); } return; }
      if (res.understood) { complete(true); return; }
      if (++attempts >= 3) reveal(); else say(item.en);
    }

    const typing = typeBox({ id: "type-answer", label: "Oder tippen:", onSubmit: (text) => handle([text], true) });

    // Tipp: beim Hören die Übersetzung, sonst die Anfangsbuchstaben.
    const hint = h("p", { class: `hint${item.kind === "hear" ? "" : " en"}`, role: "status" });
    const hintText = item.kind === "hear" ? item.de : item.en && hintFor(item.en);
    const hintBtn = !hintText || !HINTED.has(item.kind) ? null : h("button", { class: "btn", type: "button", onClick: () => { helped = true; showHint(); } }, icon("bulb"), "Tipp");
    function showHint() { hint.textContent = hintText || ""; hintBtn?.remove(); }

    const giveUp = item.kind === "tell" ? "Für heute reicht es" : item.fresh ? "Kenne ich nicht" : "Weiß ich nicht";
    const unknown = item.kind !== "repeat" && item.kind !== "choice" && h("button", { class: "btn quiet", type: "button", onClick: () => { if (done) return; if (item.kind === "tell") complete(true); else reveal(); } }, giveUp);
    const help = h("div", { class: "row centered" }, unknown, typing.toggle);

    const mic = item.kind === "choice" ? null : micButton({
      ...(item.kind === "tell" ? { max: TELL_MAX, parts: 12, more: () => true } : { more: (text) => (free || !item.en ? brokeOff(text) : !bestMatch([text], [item.en, ...(item.alt ?? [])]).ok && brokeOff(text, item.en)) }),
      source: () => (bySound() ? ownMic(item.en) : { listen, stop: stopListening }),
      onResult: (got) => (got instanceof Float32Array ? handleSound(got) : handle(got)),
      onListening: (on) => { root.classList.toggle("listening", on); if (on) { light(""); sea.mood("listening"); } else sea.mood("idle"); },
      onPartial: light,
      onError: (code) => {
        if (!alive) return;
        light("");
        if (bySound() && code !== "not-allowed" && ++misses >= 2 && recognitionAvailable()) deaf = true; // zweimal nichts: das andere Ohr probieren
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

    // Der Satz steht groß da, Antippen spricht noch einmal.
    const says = (text) => { const p = enText(text, "big", "p"); p.addEventListener("click", () => say(text)); return p; };

    const listenButtons = (text, ...more) => h("div", { class: "row" },
      h("button", { class: "btn", type: "button", onClick: () => { if (item.kind === "hear" && step >= 5) helped = true; say(text); } }, icon("speaker"), byEar ? "Nochmal" : "Anhören"),
      h("button", { class: "btn", type: "button", onClick: () => { if (byEar) helped = true; say(text, 0.5); } }, icon("slow"), "Langsam"), more);

    // Nur hören: Die Wörter liegen verdeckt da und tauchen auf, sobald sie gesagt sind. Ab „Sicher“ sieht man nicht einmal, wie viele es sind.
    const veiled = (text) => h("div", { class: `veiled${step >= 4 || item.kind === "retell" ? " deep-veil" : ""}`, "aria-hidden": "true" }, enText(text, "big", "p"));

    const choiceButtons = () => {
      const buttons = item.options.map((opt, i) => h("button", { class: "btn option", type: "button", onClick: () => {
        if (done) return;
        const correct = i === item.answer;
        buttons.forEach((b) => { b.disabled = true; });
        buttons[item.answer].classList.add("right");
        const plain = solvedSentence(item);
        setFeedback(correct ? "ok" : "almost", h("p", { class: "praise" }, correct ? "Richtig." : "Nicht ganz. Richtig ist:"), h("p", { class: "en" }, plain));
        say(plain);
        complete(correct);
      } }, opt));
      return h("div", { class: "options" }, buttons);
    };

    // Weitersagen: welche Punkte schon vorkamen. Erzählen: wie viel schon zusammengekommen ist.
    const points = h("ul", { class: "points" }), told = h("p", { class: "told", role: "status" });
    const drawPoints = (names) => {
      const hit = item.points.map((_, i) => !!memo.points?.[i]), n = hit.filter(Boolean).length;
      setChildren(points, h("li", { class: "sum" }, n || names ? `${n} von ${hit.length} Punkten gesagt` : `${hit.length} Punkte sind wichtig`),
        item.points.map((p, i) => (names || hit[i]) && h("li", { class: hit[i] ? "ok" : "" }, hit[i] && icon("check"), p.label)));
    };
    const drawTell = () => { told.textContent = memo.words ? `${memo.words} Wörter bisher, Ziel ${tellGoal(step)}` : `Ziel: etwa ${tellGoal(step)} Wörter, auch in mehreren Anläufen`; };
    if (item.points) drawPoints(false);
    drawTell();

    const scene = (text, note) => [h("p", { class: "task" }, text), item.line && h("div", { class: "quote" }, says(item.line)), h("p", { class: "big prompt" }, note ?? item.task), hint, h("div", { class: "row" }, item.line && h("button", { class: "btn", type: "button", onClick: () => speak(item.line, { rate, who: item.who }) }, icon("speaker"), "Anhören"), step > 1 && hintBtn)];
    const task = {
      repeat: () => [h("p", { class: "task" }, "Hör zu und sprich nach"), says(item.en), item.de && h("p", { class: "de" }, item.de),
        item.note && h("p", { class: "muted small" }, item.note), item.example && h("p", { class: "muted small" }, `Zum Beispiel: ${item.example}`), listenButtons(item.en)],
      say: () => [h("p", { class: "task" }, item.task ?? (item.fresh ? "Neu. Weißt du es vielleicht schon?" : item.word ? "Sag den ganzen Satz auf Englisch" : "Sag es auf Englisch")), h("p", { class: "big prompt" }, item.de), hint, step > 1 && h("div", { class: "row" }, hintBtn)],
      hear: () => [h("p", { class: "task" }, "Hör genau hin und sprich nach"), veiled(item.en), hint, listenButtons(item.en, step > 1 && hintBtn)],
      build: () => [h("p", { class: "task" }, "Das kennst du:"), h("p", { class: "en known" }, item.from), h("p", { class: "task" }, "Sag jetzt:"), h("p", { class: "big prompt" }, item.de), hint, step > 1 && h("div", { class: "row" }, hintBtn)],
      react: () => scene(item.lead ?? "Was sagst du?"),
      ask: () => scene("Wie fragst du?"),
      describe: () => scene("Erklär das Wort auf Englisch, ohne es zu nennen", item.word),
      retell: () => [h("p", { class: "task" }, "Hör zu und sag in deinen Worten, worum es geht"), h("p", { class: "big prompt" }, item.title), veiled(item.text), points, listenButtons(item.text)],
      tell: () => [h("p", { class: "task" }, "Erzähl auf Englisch"), says(item.en), h("p", { class: "de" }, item.de), step <= 4 && h("ul", { class: "starters en" }, item.starters.map((s) => h("li", {}, s))), told],
      fill: () => [h("p", { class: "task" }, "Sag den ganzen Satz mit dem passenden Wort"), h("p", { class: "en big" }, item.question), h("p", { class: "word-choice en" }, item.options.map((o) => h("span", {}, o)), hintBtn), hint],
      transform: () => [h("p", { class: "task" }, item.instructionDe), byEar ? veiled(item.from) : says(item.from), hint, listenButtons(item.from)],
      answer: () => [h("p", { class: "task" }, "Beantworte die Frage auf Englisch"), byEar ? veiled(item.questionEn) : says(item.questionEn), !byEar && h("p", { class: "de" }, item.questionDe), listenButtons(item.questionEn)],
      choice: () => [h("p", { class: "task" }, "Welches Wort passt?"), h("p", { class: "en big" }, item.question), choiceButtons()],
    }[item.kind]();

    if (step === 1 && HINTED.has(item.kind) && !item.fresh) showHint(); // auf der ersten Stufe steht die Hilfe gleich da

    const width = Math.max(shownWidth, (index / items.length) * 100); // läuft nie zurück, auch wenn etwas dazukommt
    const fill = h("span", { style: `width:${shownWidth}%` });
    shownWidth = width;
    document.body.dataset.area = item.area ?? "speak";
    const sea = lake({ drain: wasRight, onLou: () => { if (item.en && (done || item.kind === "repeat" || item.kind === "hear")) say(item.en); } },
      mic && heardLine, feedback, h("div", { class: "lake-acts" }, mic, nextBtn), mic && help, mic && typing.form);
    wasRight = false;
    const poster = { repeat: item.en, transform: item.from, answer: item.questionEn, choice: item.question, hear: item.en, fill: item.question, react: item.task, ask: item.task, describe: item.word, retell: item.title, tell: item.en }[item.kind] ?? item.de;
    const root = h("div", { class: `ex kind-${item.kind}` },
      h("div", { class: "ex-top" },
        h("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": items.length, "aria-valuenow": index, "aria-label": "Fortschritt" }, fill),
        h("span", { class: "count" }, `${index + 1} / ${items.length}`),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Übung beenden", onClick: leave }, icon("close"))),
      (item.label ?? label) && h("p", { class: "ex-label" }, item.label ?? label),
      h("section", { class: "ex-task", "data-target-en": item.en ?? "", style: fit(poster) }, task),
      sea.el);
    setChildren(view, root);
    requestAnimationFrame(() => { fill.style.width = `${width}%`; });
    window.scrollTo(0, 0);
    if (item.kind === "repeat" || item.kind === "hear" || item.kind === "tell") say(item.en);
    if (item.kind === "retell") say(item.text);
    if (item.kind === "transform" && byEar) say(item.from);
    if (item.kind === "answer") say(item.questionEn);
  }

  preload(items.map((x) => ({ text: x.en })));
  show(0);
}
