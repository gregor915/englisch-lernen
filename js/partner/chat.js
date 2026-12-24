// Gespräch mit einer Figur (Claude): Rollenspiel oder freies Plaudern.
import { h, icon, setChildren } from "../ui/dom.js";
import { callStage } from "../ui/stage.js";
import { wave } from "../ui/art.js";
import { enText } from "../ui/follow.js";
import { burst, buzz } from "../ui/motion.js";
import { chatTurn, suggestReplies, aiErrorMessage } from "./ask.js";
import { voiceInput, sayButton, RATE } from "./voice.js";
import { speak, stopSpeaking, voice as voiceEvents } from "../speech.js";
import { lessonById, roleplayById } from "../content.js";

const ROLEPLAY_TURNS = 6;

export function openChat(view, ctx, { personaId, roleplayId, level = 1 }) {
  const { content, parcel } = ctx;
  const roleplay = roleplayById(roleplayId);
  const persona = content.personas[roleplay?.persona ?? personaId];
  const maxTurns = roleplay ? ROLEPLAY_TURNS : Infinity;
  ctx.setHeader(persona.name);

  const opening = roleplay?.opening ?? persona.greeting;
  const history = [];
  let turns = 0;
  let busy = false;
  let alive = true;
  let ended = false;
  ctx.onLeave(() => { alive = false; stopSpeaking(); });

  const stage = callStage(persona, { onLeave: ctx.onLeave, sub: persona.roleDe });
  const voice = { rate: RATE, who: persona.id };
  const log = h("div", { class: "chat", role: "log", "aria-label": "Gespräch" });
  const line = h("div", { class: "note", role: "status" });
  const inner = h("div", { class: "lake-body" });
  const controls = h("div", { class: "chat-controls lake" }, wave("w-back"), wave("w-front"), inner);
  const ghost = h("div", { class: "bubble me ghost", hidden: true, "aria-hidden": "true" }, h("p")); // was gerade gehört wird
  const add = (node) => { log.append(node); scrollDown(); return node; };
  const scrollDown = () => window.scrollTo(0, document.documentElement.scrollHeight);

  const theirs = (text, de) => {
    stage.says(text);
    const translation = de && h("p", { class: "de small", hidden: true }, de);
    return h("div", { class: "bubble them" },
      enText(text, "", "p"),
      h("div", { class: "row tight" },
        sayButton(text, { who: persona.id, label: "Anhören" }),
        de && h("button", { class: "link-btn", type: "button", onClick: () => { translation.hidden = !translation.hidden; } }, "Übersetzung")),
      translation);
  };
  // Knopf, der nach dem Merken seinen Zustand zeigt.
  const keep = (label, fn) => {
    const btn = h("button", { class: "btn small-btn", type: "button", onClick: () => { fn(); ctx.changed(); btn.disabled = true; btn.textContent = "Gemerkt"; } }, label);
    return btn;
  };

  async function send(text, isRetry = false) {
    if (busy || !alive) return;
    busy = true;
    voiceIn.busy(true);
    if (!isRetry) add(h("div", { class: "bubble me" }, h("p", {}, text)));
    line.textContent = "";
    stage.set("thinking", `${persona.name} überlegt …`);
    try {
      const res = await chatTurn({ persona, scenario: roleplay, opening, level, history, userText: text, lessons: content.lessons });
      if (!alive || ended) return;
      stage.set("idle", "Du bist dran");
      history.push({ role: "user", text }, { role: "assistant", text: res.reply });
      turns++;
      stage.el.classList.add("compact"); // mehr Platz für das Gespräch
      if (res.better?.trim()) {
        add(h("div", { class: "feedback almost" },
          h("p", {}, "So klingt es natürlicher: ", h("strong", {}, res.better)),
          res.tip_de && h("p", { class: "small" }, res.tip_de),
          res.better_de.trim() && keep("Merken", () => parcel.phrases.push({ en: res.better, de: res.better_de }))));
      }
      if (res.better?.trim() && lessonById(res.grammar_topic)) parcel.mistakes[res.grammar_topic] = (parcel.mistakes[res.grammar_topic] ?? 0) + 1;
      add(theirs(res.reply, res.reply_de));
      const words = (res.new_words ?? []).filter((w) => w.en && w.de);
      if (words.length) add(h("div", { class: "row tight" }, h("span", { class: "muted small" }, "Neue Wörter merken:"), words.map((w) => keep(`${w.en} – ${w.de}`, () => parcel.words.push({ en: w.en, de: w.de })))));
      ctx.changed();
      speak(res.reply, voice);
      if (turns >= maxTurns) end();
    } catch (err) {
      if (!alive || ended) return;
      stage.set("idle", persona.roleDe);
      setChildren(line, h("p", {}, aiErrorMessage(err.code)), h("button", { class: "btn", type: "button", onClick: () => send(text, true) }, "Noch einmal senden"));
    } finally {
      busy = false;
      voiceIn.busy(false);
    }
  }

  function end() {
    ended = true;
    stage.set("idle", "Tschüss, bis bald!");
    burst(stage.el.querySelector(".figure"), 30);
    buzz(30);
    quit.remove();
    setChildren(inner, h("div", { class: "feedback ok" }, h("p", { class: "praise" }, "Fertig."), h("p", {}, "Das war ein ganzes Gespräch auf Englisch.")),
      ctx.backButton("Zurück zur App"),
      h("a", { class: "btn quiet", href: "#start-l1" }, "Noch ein Gespräch"));
    scrollDown();
  }

  const mute = () => { if (alive) setChildren(line, h("p", {}, "Auf diesem Gerät fehlt eine englische Stimme. Du kannst mitlesen. "), h("a", { href: "#start-l1" }, "Unter „Klingt die Stimme schlecht?“ steht, wie du eine einrichtest.")); };
  voiceEvents.addEventListener("missing", mute);
  ctx.onLeave(() => voiceEvents.removeEventListener("missing", mute));

  const voiceIn = voiceInput({
    id: "chat-text", label: "Deine Antwort:", button: "Senden",
    onText: (text) => { if (!alive || busy) return; parcel.spoken++; send(text); },
    onListening: (on) => { ghost.hidden = true; if (on) stage.set("listening", `${persona.name} hört dir zu`); else if (!busy) stage.set("idle", "Du bist dran"); },
    onPartial: (heard) => { ghost.hidden = false; ghost.firstChild.textContent = heard; scrollDown(); },
    onError: (message) => { if (alive) line.textContent = message; },
  });
  const help = h("button", { class: "btn", type: "button", onClick: async () => {
    help.disabled = true;
    line.textContent = "Ich suche passende Antworten …";
    try {
      const res = await suggestReplies({ persona, scenario: roleplay, history: [{ role: "assistant", text: opening }, ...history] });
      if (!alive) return;
      setChildren(line, h("p", {}, "Du könntest zum Beispiel sagen:"), h("ul", { class: "plain" }, res.options.slice(0, 2).map((o) => h("li", { class: "listen-row" },
        sayButton(o.en),
        h("span", { class: "nav-text" }, h("span", { class: "en" }, o.en), h("span", { class: "de small" }, o.de))))));
    } catch (err) { if (alive) line.textContent = aiErrorMessage(err.code); }
    help.disabled = false;
  } }, icon("help"), "Hilfe");

  const quit = h("button", { class: "link-btn", type: "button", onClick: () => { if (turns) end(); else location.hash = "#start-l1"; } }, "Gespräch beenden");
  setChildren(inner, line, voiceIn.form, h("div", { class: "talk-bar" }, help, voiceIn.mic, voiceIn.toggle));
  setChildren(view,
    stage.el,
    h("p", { class: "muted center" }, roleplay ? `${roleplay.titleDe}: ${roleplay.goalDe}` : `${persona.name}, ${persona.roleDe}. Erzähl einfach drauflos.`, " ", quit),
    log, ghost, controls);
  add(theirs(opening));
  speak(opening, voice);
  window.scrollTo(0, 0);
}
