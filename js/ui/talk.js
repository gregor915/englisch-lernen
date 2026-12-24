// Gespräch in der App: Die Figur spricht, das Mikrofon geht von selbst auf, und es zählt, ob man sein Ziel erreicht.
import { h, icon, setChildren } from "./dom.js";
import { callStage } from "./stage.js";
import { figure, wave, personaColor } from "./art.js";
import { enText } from "./follow.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { talkPath } from "./growth.js";
import { focusMode, buzz } from "./motion.js";
import { confirmDialog } from "./modal.js";
import { runExercises } from "./exercise.js";
import { startTalk } from "../dialogue.js";
import { recordTalk, sceneState, talkOf } from "../scenes.js";
import { recordSpoken } from "../progress.js";
import { levelOf } from "../level.js";
import { wantsSounds, warmUp } from "./pronounce.js";
import { speak, preload, stopSpeaking, abortListening, recognitionAvailable, rateFor, speechErrorMessage } from "../speech.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Vor dem Gespräch: worum es geht und drei Sätze, die helfen könnten. `extra` steht darunter (z. B. die Stufenwahl).
export function briefing(view, ctx, { scene, stage, onStart, extra = null }) {
  const persona = ctx.content.personas[scene.persona];
  const info = scene.stages ? scene.stages[stage - 1] : scene;
  const rate = rateFor(ctx.state.settings);
  document.body.dataset.area = "speak";
  setChildren(view, h("div", { class: "briefing" },
    h("section", { class: "ringing calm", style: `--person:${personaColor(persona.id)}` }, h("div", { class: "ringing-face", "data-hero": "1" }, figure(persona.id)), wave("w-front")),
    h("p", { class: "muted small place" }, `${scene.place}. ${persona.name}, ${persona.roleDe}`),
    h("h2", { class: "display" }, scene.title),
    h("p", { class: "goal" }, info.goal),
    info.keys && h("details", { class: "keys", open: levelOf(ctx.state, "speak") <= 3 }, h("summary", {}, "Drei Sätze, die du brauchen kannst"),
      h("ul", { class: "plain" }, info.keys.map(([en, de]) => h("li", { class: "listen-row" },
        h("button", { class: "icon-btn", type: "button", "aria-label": `Anhören: ${en}`, onClick: () => speak(en, { rate }) }, icon("speaker")),
        h("span", { class: "nav-text" }, enText(en), h("span", { class: "de small" }, de)))))),
    extra,
    h("button", { class: "btn primary big", type: "button", onClick: () => { stopSpeaking(); onStart(); } }, "Gespräch beginnen"),
    h("p", { class: "muted small" }, `${ctx.state.settings.autoMic === false ? "Tippe zum Antworten auf das Mikrofon." : "Nach jedem Satz geht das Mikrofon von selbst auf."} Antworte, wie du möchtest: Es zählt, ob man dich versteht.`)));
  window.scrollTo(0, 0);
}

// `onEnd(ergebnis)` bekommt das Ergebnis; ohne Angabe wird es als Situation gespeichert.
export function runTalk(view, ctx, { scene, stage = 1, onDone, onQuit, record = (talk) => recordTalk(ctx.state, scene, stage, talk, ctx.today()), summary: extraSummary }) {
  const { state } = ctx;
  const nodes = talkOf(scene, stage);
  const talk = startTalk(nodes, { play: sceneState(state, scene.id).plays?.[stage] ?? 0 });
  const total = nodes.size;
  const step = levelOf(state, "listen");
  // Was die Figur sagt: anfangs gleich zu lesen, später erst nach dem Hören, ab „Sicher“ nur auf Wunsch.
  const reading = step <= 2 ? "now" : step === 3 ? "after" : "ask";
  const rate = step <= 1 ? 0.75 : 1;
  let alive = true, helped = false, openedAt = 0, waited = null, shown = 0, stuck = 0;
  focusMode(true);
  warmUp(state);
  ctx.onLeave(() => { alive = false; focusMode(false); });

  const stages = new Map();
  const seat = h("div", { class: "seat" });
  let stageNow = null;
  const sit = (id) => {
    if (!stages.has(id)) stages.set(id, callStage(ctx.content.personas[id], { onLeave: ctx.onLeave, sub: ctx.content.personas[id].name }));
    const next = stages.get(id);
    if (next !== stageNow) { stageNow = next; setChildren(seat, next.el); }
    return next;
  };

  const bar = h("span", { style: "width:0%" });
  const caption = h("div", { class: "caption" });
  const task = h("p", { class: "talk-task" });
  const mine = h("p", { class: "mine", role: "status" });
  const helpBox = h("div", { class: "talk-help" });
  const typing = typeBox({ id: "talk-text", label: "Deine Antwort:", button: "Sagen", onSubmit: (text) => reply([text], true) });
  const mic = micButton({
    label: "Sprechen",
    onResult: (alts) => reply(alts),
    onListening: (on) => { stageNow?.set(on ? "listening" : "idle", on ? "Du bist dran" : undefined); mine.classList.toggle("live", on); },
    onPartial: (heard) => { waited ??= openedAt ? (performance.now() - openedAt) / 1000 : null; mine.textContent = `„${heard}“`; },
    onError: (code) => {
      if (!alive) return;
      mine.textContent = code === "no-speech" ? "Lass dir Zeit. Tippe auf das Mikrofon, wenn du so weit bist." : speechErrorMessage(code);
      openedAt = 0;
      if (code === "not-allowed" || code === "unsupported") typing.show();
    },
  });
  const tip = h("button", { class: "btn", type: "button", onClick: () => { if (talk.node.end) return; abortListening(); showHelp(); } }, icon("help"), "Hilfe");
  const again = h("button", { class: "btn", type: "button", onClick: () => { if (talk.node.end) return; abortListening(); sayThenListen(line); } }, icon("speaker"), "Nochmal");

  let line = null, spoken = 0; // `spoken` zählt mit: Nur wer zuletzt gesprochen hat, darf danach das Mikrofon öffnen.
  const sayThenListen = async (l) => { const mine = ++spoken; await say(l); if (mine === spoken) listenNow(); };
  const drawCaption = (show) => {
    const de = h("p", { class: "de small", hidden: true }, line.de);
    setChildren(caption, show
      ? [enText(line.en, "", "p"), h("button", { class: "link-btn", type: "button", onClick: () => { de.hidden = !de.hidden; } }, "Übersetzung"), de]
      : h("button", { class: "link-btn", type: "button", onClick: () => drawCaption(true) }, "Text zeigen"));
  };
  async function say(l) {
    line = l;
    const who = l.who ?? scene.persona;
    const s = sit(who);
    s.says(l.en);
    drawCaption(reading === "now");
    await speak(l.en, { rate, who });
    if (alive && line === l && reading === "after") drawCaption(true);
  }
  const listenNow = () => {
    if (!alive || talk.node.end || !typing.form.hidden) return;
    openedAt = performance.now(); waited = null;
    if (!recognitionAvailable()) typing.show();
    else if (state.settings.autoMic !== false) mic.start();
  };

  function showHelp() {
    helped = true; spoken++;
    stageNow?.set("idle", "Du bist dran");
    setChildren(helpBox, h("p", { class: "small" }, "Du könntest sagen:"), talk.node.help.map((x) => h("div", { class: "listen-row" },
      h("button", { class: "icon-btn", type: "button", "aria-label": `Anhören: ${x.en}`, onClick: () => { abortListening(); speak(x.en, { rate: rateFor(state.settings) }); } }, icon("speaker")),
      h("span", { class: "nav-text" }, enText(x.en), h("span", { class: "de small" }, x.de)))),
    h("button", { class: "link-btn", type: "button", onClick: () => { abortListening(); stopSpeaking(); talk.skip(); turn(); } }, "Weiter ohne Antwort"));
    tip.disabled = true;
    root.classList.add("helping");
    typing.toggle.hidden = true;
    helpBox.scrollIntoView({ block: "nearest" });
  }

  function reply(alternatives, typed = false) {
    if (!alive || talk.node.end) return;
    mine.textContent = `„${alternatives[0]}“`;
    if (!typed) { recordSpoken(state, ctx.today()); ctx.save(); }
    const res = talk.answer(alternatives, { helped, wait: typed ? null : waited });
    if (res.kind === "go") { buzz(); mine.classList.add("sent"); turn(); return; }
    if (res.kind === "again") { sayThenListen(res.line); return; }
    if (!helped) showHelp();
    else if (++stuck >= 1) mine.textContent = `„${alternatives[0]}“ – das kam nicht an. Lies einen Vorschlag laut vor oder geh weiter.`;
  }

  async function turn() {
    const node = talk.node;
    helped = false; stuck = 0;
    setChildren(helpBox);
    tip.disabled = false;
    root.classList.remove("helping");
    typing.toggle.hidden = !typing.form.hidden;
    task.textContent = "";
    bar.style.width = `${(shown++ / (total - 1)) * 100}%`;
    root.classList.toggle("ending", !!node.end);
    task.textContent = node.task;
    const mine = ++spoken;
    await say(node);
    if (!alive || talk.node !== node || mine !== spoken) return;
    if (node.end) { drawCaption(true); await wait(900); if (alive) review(); return; }
    listenNow();
  }

  const quit = async () => {
    abortListening(); stopSpeaking();
    if (await confirmDialog("Gespräch abbrechen? Es zählt dann nicht.", { ok: "Abbrechen", cancel: "Weiterreden" })) { alive = false; onQuit(); }
  };
  const root = h("div", { class: "talk" },
    h("div", { class: "ex-top" }, h("div", { class: "bar", role: "presentation" }, bar), h("button", { class: "icon-btn", type: "button", "aria-label": "Gespräch abbrechen", onClick: quit }, icon("close"))),
    seat,
    h("div", { class: "talk-body" }, caption, task),
    h("div", { class: "chat-controls lake" }, wave("w-back"), wave("w-front"),
      h("div", { class: "lake-body" }, mine, helpBox, typing.form, h("div", { class: "talk-bar" }, tip, mic, again), h("div", { class: "row centered" }, typing.toggle))));
  document.body.dataset.area = "speak";

  /* ---------- Danach ---------- */

  function review() {
    alive = false;
    abortListening();
    const r = record(talk);
    ctx.save();
    const alone = r.turns - r.helped;
    const spots = r.repair.map((id) => nodes.get(id));
    const lines = [...new Map(talk.turns.map((t) => nodes.get(t.node)?.help[0]).filter(Boolean).map((x) => [x.en, x])).values()].slice(0, 5);
    const next = () => { if (spots.length) repair(spots); else onDone(r); };
    setChildren(view, h("div", { class: "talk-result" },
      h("section", { class: "ringing calm", style: `--person:${personaColor(scene.persona)}` }, h("div", { class: "ringing-face" }, figure(scene.persona)), wave("w-front")),
      h("h2", { class: "display" }, r.reached ? "Ziel erreicht" : "Anders ausgegangen"),
      h("p", { class: "goal" }, scene.stages ? scene.stages[stage - 1].goal : scene.goal),
      talkPath(talk.turns),
      h("dl", { class: "facts" },
        h("div", {}, h("dt", {}, "Ohne Hilfe geantwortet"), h("dd", {}, `${alone} von ${r.turns}`)),
        r.wait !== null && h("div", {}, h("dt", {}, "So schnell hast du losgeredet"), h("dd", {}, `nach ${r.wait < 1 ? "unter 1 Sekunde" : `${Math.round(r.wait)} ${Math.round(r.wait) === 1 ? "Sekunde" : "Sekunden"}`}`))),
      extraSummary?.(r),
      r.unlocked && h("p", { class: "note" }, `Ab morgen wartet hier Stufe ${stage + 1}.`),
      !r.passed && r.passed !== undefined && h("p", { class: "note" }, "Mit höchstens einer Hilfe geht es zur nächsten Stufe. Beim zweiten Mal fällt es meistens leichter."),
      wantsSounds(state) && lines.length > 0 && h("button", { class: "btn big", type: "button", onClick: () => pronounce(lines, next) }, "Aussprache der Sätze üben"),
      h("button", { class: "btn primary big", type: "button", onClick: next }, spots.length ? (spots.length === 1 ? "Eine Stelle noch einmal" : "Zwei Stellen noch einmal") : "Weiter")));
    focusMode(false);
    window.scrollTo(0, 0);
  }

  // Die Antworten des Gesprächs nachsprechen, die App prüft jeden Laut.
  function pronounce(lines, next) {
    runExercises(view, lines.map((x) => ({ kind: "repeat", area: "speak", en: x.en, de: x.de })), { ctx, title: "", label: "Aussprache", showSummary: false, onQuit: next, onFinish: next });
  }

  // Erst selbst verbessern, dann die Lösung sehen. Morgen kommen die Sätze noch einmal dran.
  function repair(spots) {
    const items = spots.map((n) => ({ kind: "react", area: "speak", again: true, lead: `${ctx.content.personas[n.who ?? scene.persona].name} sagt:`, line: n.en, who: n.who ?? scene.persona, task: n.task, specs: n.ways.map((w) => w.spec), en: n.help[0].en, de: n.help[0].de }));
    runExercises(view, items, { ctx, title: "", label: "Noch einmal", showSummary: false, onQuit: () => onDone(null), onFinish: () => onDone(null) });
  }

  setChildren(view, root);
  window.scrollTo(0, 0);
  preload([...nodes.values()].flatMap((n) => [n, n.again].filter(Boolean).map((l) => ({ text: l.en, who: l.who ?? scene.persona }))));
  turn();
}
