// Aussprache genau prüfen: kurze Wortgruppe sprechen, die App zeigt Laut für Laut, was gepasst hat.
import { h, icon, setChildren } from "./dom.js";
import { lake } from "./lake.js";
import { micButton } from "./mic.js";
import { finale } from "./finale.js";
import { fit } from "./follow.js";
import { buzz, focusMode } from "./motion.js";
import { confirmDialog } from "./modal.js";
import { speak, stopSpeaking, rateFor, speechErrorMessage, preload } from "../speech.js";
import { record, stopRecording, cancelRecording, recordingAvailable } from "../sounds/recorder.js";
import { check, prepare } from "../sounds/index.js";
import { inTime } from "./pronounce.js";
import { mixedSounds, settleSlips, soundsOf } from "../sounds/pick.js";
import { SOUND_HELP } from "../../data/sound-help.js";
import { recordSpoken } from "../progress.js";

export const canCheckSounds = recordingAvailable;

// Der Satz, in dem die geprüften Buchstaben eigene Felder sind
function marked(item, found) {
  const parts = [];
  let at = 0;
  item.checks.forEach((c, i) => {
    parts.push(item.en.slice(at, c.at), h("span", { class: `snd${found ? (found[i] ? " off" : " good") : ""}` }, item.en.slice(c.at, c.at + c.len)));
    at = c.at + c.len;
  });
  return [...parts, item.en.slice(at)];
}

export function renderSounds(view, ctx, unit) {
  const back = unit ? `#sprechen/aussprache/${unit.id}` : "#sprechen/aussprache", { state, content } = ctx;
  const results = (state.sounds ??= {});
  const items = unit ? soundsOf(content, unit.id) : mixedSounds(content, results, state.slips);
  ctx.setHeader("Aussprache", back);
  if (!recordingAvailable()) { setChildren(view, h("p", { class: "note" }, "Dieser Browser kann den Ton nicht auswerten. Öffne die App bitte in Chrome."), h("a", { class: "btn", href: back }, "Zurück")); return; }

  let alive = true;
  ctx.onLeave(() => { alive = false; cancelRecording(); focusMode(false); });
  const rate = rateFor(state.settings);
  let good = 0;

  /* ---------- Einmal laden ---------- */
  const bar = h("span", { style: "width:0%" }), line = h("p", { role: "status" }, "Einen Moment, die Ausspracheprüfung wird geladen.");
  const load = async () => {
    setChildren(view, h("section", { class: "panel" }, h("h2", {}, "Ausspracheprüfung"), line, h("div", { class: "bar", role: "presentation" }, bar),
      h("p", { class: "muted small" }, "Beim ersten Mal sind das rund 11 MB, danach startet sie sofort. Was du sagst, wird nur auf diesem Gerät ausgewertet und nicht gespeichert.")));
    try { await prepare((p) => { bar.style.width = `${Math.round(p * 100)}%`; }); }
    catch {
      if (alive) setChildren(view, h("p", { class: "note" }, "Das Laden hat nicht geklappt. Bitte prüfe die Verbindung."), h("div", { class: "row" }, h("button", { class: "btn primary", type: "button", onClick: load }, "Noch einmal"), h("a", { class: "btn", href: back }, "Zurück")));
      return;
    }
    if (!alive) return;
    focusMode(true);
    preload(items.map((x) => ({ text: x.en })));
    show(0);
  };

  /* ---------- Eine Wortgruppe ---------- */
  function show(index) {
    if (index >= items.length) { finish(); return; }
    const item = items[index];
    let first = true, busy = false;
    const sentence = h("p", { class: "en big snd-line", "data-say": item.en, onClick: () => say() }, marked(item));
    const feedback = h("div", { class: "feedback", role: "status" });
    const say = () => { cancelRecording(); return speak(item.en, { rate }); };
    const next = h("button", { class: "btn primary big next", type: "button", hidden: true, onClick: () => { stopSpeaking(); cancelRecording(); show(index + 1); } }, "Weiter");
    const tell = (kind, ...children) => { feedback.className = `feedback ${kind}`; setChildren(feedback, ...children); };
    const mic = micButton({
      label: "Sprechen", source: { listen: record, stop: stopRecording, slowStart: true },
      onListening: (on) => { if (on) tell(""); },
      onError: (code) => { if (alive) { tell("info", h("p", {}, speechErrorMessage(code).replace(" Tippen geht auch.", ""))); if (code === "not-allowed" || code === "unsupported") next.hidden = false; } },
      onResult: async (sound) => {
        if (busy || !alive) return;
        busy = true; mic.disabled = true;
        tell("info", h("p", {}, "Ich höre genau hin …"));
        let res;
        try { res = await inTime(check(sound, item)); } catch { res = null; }
        if (!alive || !sentence.isConnected) return;
        busy = false; mic.disabled = false;
        if (!res) { tell("info", h("p", {}, "Das Auswerten hat nicht geklappt. Versuch es noch einmal.")); next.hidden = false; return; }
        if (res.other) { setChildren(sentence, marked(item)); tell("info", h("p", {}, "Das konnte ich nicht zuordnen. Sprich nah am Handy und nur diese Worte."), h("button", { class: "btn", type: "button", onClick: say }, icon("speaker"), "Anhören")); next.hidden = false; return; }
        recordSpoken(state, ctx.today());
        const off = res.found.filter(Boolean), ok = !off.length;
        setChildren(sentence, marked(item, res.found));
        if (first && ok) good++;
        first = false;
        results[item.en] = ok;
        if (ok) settleSlips(state, item.checks.flatMap((c) => c.alts.map((a) => a.kind)));
        ctx.save();
        if (ok) { buzz(); sea.mood("happy", 1600); tell("ok", h("p", { class: "praise" }, "Klingt richtig.")); }
        else tell("almost", off.map((k) => [h("p", {}, h("strong", {}, SOUND_HELP[k][0])), h("p", { class: "small" }, SOUND_HELP[k][1])]),
          h("div", { class: "row" }, h("button", { class: "btn", type: "button", onClick: say }, icon("speaker"), "Vergleichen")));
        next.hidden = false;
        next.scrollIntoView({ block: "nearest" });
      },
    });
    const sea = lake({ onLou: say }, feedback, h("div", { class: "lake-acts" }, mic, next));
    setChildren(view, h("div", { class: "ex sounds kind-repeat" },
      h("div", { class: "ex-top" }, h("div", { class: "bar", role: "presentation" }, h("span", { style: `width:${(index / items.length) * 100}%` })), h("span", { class: "count" }, `${index + 1} / ${items.length}`),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Übung beenden", onClick: async () => { if (await confirmDialog("Übung beenden? Was du bis hier gemacht hast, bleibt gespeichert.", { ok: "Beenden", cancel: "Weiter üben" })) location.hash = back; } }, icon("close"))),
      h("section", { class: "ex-task", "data-target-en": item.en, style: fit(item.en) }, h("p", { class: "task" }, "Hör zu und sprich nach"), sentence, h("p", { class: "de" }, item.de),
        h("div", { class: "row" }, h("button", { class: "btn", type: "button", onClick: say }, icon("speaker"), "Anhören"))),
      sea.el));
    document.body.dataset.area = "speak";
    window.scrollTo(0, 0);
    say();
  }

  function finish() {
    focusMode(false);
    ctx.save();
    const open = items.filter((x) => results[x.en] === false);
    setChildren(view, finale("Fertig für jetzt",
      h("p", { class: "big-line" }, `${good} von ${items.length} beim ersten Mal richtig`),
      open.length > 0 && h("p", {}, "Daran lohnt es sich dranzubleiben: ", h("strong", { class: "en" }, open.map((x) => x.en).join(", "))),
      h("p", { class: "muted small" }, "Die Prüfung achtet auf typische Stolperstellen. Sie kann sich auch einmal irren."),
      h("a", { class: "btn primary big", href: back }, "Fertig")));
  }
  load();
}
