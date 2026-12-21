// Gespräch mit einer Figur (Claude): Rollenspiel oder freies Plaudern.
import { h, icon, setChildren } from "./dom.js";
import { micButton } from "./mic.js";
import { typeBox } from "./typing.js";
import { portrait } from "./art.js";
import { chatTurn, suggestReplies, aiErrorMessage } from "../ai.js";
import { voicePrompt } from "../ai-prompts.js";
import { chatLevel, recordSpoken, recordMistake } from "../progress.js";
import { addCustomPhrase, addCustomWord } from "../custom.js";
import { speak, stopSpeaking, rateFor, speechErrorMessage } from "../speech.js";
import { roleplayById } from "../content.js";
import { go } from "../router.js";

// Ohne Schlüssel: dieselbe Situation kostenlos im Sprachmodus der Claude-App.
function freeRoute(ctx, persona, roleplay) {
  const status = h("p", { class: "note", role: "status" });
  const copy = h("button", { class: "btn primary", type: "button", onClick: async () => {
    const text = voicePrompt({ persona, scenario: roleplay, opening: roleplay?.opening ?? persona.greeting, level: chatLevel(ctx.state, ctx.content) });
    try { await navigator.clipboard.writeText(text); status.textContent = "Kopiert. Jetzt Claude öffnen, einfügen und absenden."; }
    catch { status.textContent = "Das Kopieren hat nicht geklappt. Versuch es noch einmal."; }
  } }, "Gespräch kopieren");
  return [
    h("div", { class: "cover" }, portrait(persona.id), h("h2", {}, roleplay?.titleDe ?? `Plaudern mit ${persona.name}`)),
    roleplay && h("p", { class: "center" }, roleplay.goalDe),
    h("h2", {}, "Kostenlos in der Claude-App"),
    h("ol", {}, h("li", {}, "Gespräch kopieren."), h("li", {}, "Claude öffnen und den Text einfügen. Du brauchst dafür ein kostenloses Konto."), h("li", {}, "Dort den Sprachmodus starten und losreden.")),
    h("div", { class: "row" }, copy, h("a", { class: "btn", href: "https://claude.ai/new", target: "_blank", rel: "noopener" }, "Claude öffnen")),
    status,
    h("h2", {}, "Oder direkt hier"),
    h("p", {}, "Mit einem Claude-Schlüssel sprichst du ohne Umweg in dieser App. Er kostet wenig Geld pro Gespräch. ", h("a", { href: "#einstellungen" }, "Zu den Einstellungen")),
  ];
}

export function noKeyHint() {
  return h("div", { class: "feedback info" },
    h("p", {}, "Dafür braucht die App einen Claude-Schlüssel."),
    h("p", {}, h("a", { href: "#einstellungen" }, "Zu den Einstellungen")));
}

export function renderChat(view, ctx, [personaId, roleplayId]) {
  const persona = ctx.content.personas[personaId] ?? ctx.content.personas.lily;
  const roleplay = roleplayById(roleplayId);
  const back = roleplay ? "#sprechen/rollenspiele" : "#sprechen/plaudern";
  openChat(view, ctx, { personaId: persona.id, roleplayId: roleplay?.id, maxTurns: roleplay ? 6 : Infinity, back, onFinish: () => go(back) });
}

export function openChat(view, ctx, { personaId, roleplayId, maxTurns = Infinity, back = "#sprechen", onFinish }) {
  const { state, content } = ctx;
  const persona = content.personas[personaId];
  const roleplay = roleplayById(roleplayId);
  ctx.setHeader(persona.name, back);
  if (!ctx.hasAI()) { setChildren(view, freeRoute(ctx, persona, roleplay)); return; }

  const opening = roleplay?.opening ?? persona.greeting;
  const history = [];
  let turns = 0;
  let busy = false;
  let alive = true;
  let ended = false;
  const leave = () => { alive = false; stopSpeaking(); onFinish?.(); };
  ctx.onLeave(() => { alive = false; });

  const voice = { rate: rateFor(state.settings), pitch: persona.pitch };
  const log = h("div", { class: "chat", role: "log", "aria-label": "Gespräch" });
  const line = h("div", { class: "note", role: "status" });
  const controls = h("div", { class: "chat-controls" });
  const add = (node) => { log.append(node); scrollDown(); return node; };
  const scrollDown = () => window.scrollTo(0, document.documentElement.scrollHeight);

  const theirs = (text, de) => {
    const translation = de && h("p", { class: "de small", hidden: true }, de);
    return h("div", { class: "them-row" }, portrait(persona.id), h("div", { class: "bubble them" },
      h("p", {}, text),
      h("div", { class: "row tight" },
        h("button", { class: "icon-btn", type: "button", "aria-label": "Anhören", onClick: () => speak(text, voice) }, icon("speaker")),
        de && h("button", { class: "link-btn", type: "button", onClick: () => { translation.hidden = !translation.hidden; } }, "Übersetzung")),
      translation));
  };
  // Knopf, der nach dem Merken seinen Zustand zeigt.
  const keep = (label, fn) => {
    const btn = h("button", { class: "btn small-btn", type: "button", onClick: () => { fn(); ctx.save(); btn.disabled = true; btn.textContent = "Gemerkt"; } }, label);
    return btn;
  };

  async function send(text, isRetry = false) {
    if (busy || !alive) return;
    busy = true;
    mic.disabled = true;
    if (!isRetry) add(h("div", { class: "bubble me" }, h("p", {}, text)));
    line.textContent = `${persona.name} überlegt …`;
    try {
      const res = await chatTurn(state.settings, {
        persona, scenario: roleplay, opening, level: chatLevel(state, content), history, userText: text,
        lessonIds: content.lessons.map((l) => l.id), lessons: content.lessons,
      });
      if (!alive || ended) return;
      line.textContent = "";
      if (roleplay) state.roleplays[roleplay.id] = ctx.today();
      history.push({ role: "user", text }, { role: "assistant", text: res.reply });
      turns++;
      if (res.better?.trim()) {
        add(h("div", { class: "feedback almost" },
          h("p", {}, "So klingt es natürlicher: ", h("strong", {}, res.better)),
          res.tip_de && h("p", { class: "small" }, res.tip_de),
          keep("Merken", () => addCustomPhrase(state, { en: res.better, de: res.better_de }, content))));
      }
      if (res.grammar_topic && res.grammar_topic !== "none") recordMistake(state, res.grammar_topic);
      add(theirs(res.reply, res.reply_de));
      const words = (res.new_words ?? []).filter((w) => w.en && w.de);
      if (words.length) add(h("div", { class: "row tight" }, h("span", { class: "muted small" }, "Neue Wörter merken:"), words.map((w) => keep(`${w.en} – ${w.de}`, () => addCustomWord(state, w, content)))));
      ctx.save();
      speak(res.reply, voice);
      if (turns >= maxTurns) end();
    } catch (err) {
      if (!alive || ended) return;
      setChildren(line, h("p", {}, aiErrorMessage(err.code)), h("button", { class: "btn", type: "button", onClick: () => send(text, true) }, "Noch einmal senden"));
    } finally {
      busy = false;
      mic.disabled = false;
    }
  }

  function end() {
    ended = true;
    quit.remove();
    setChildren(controls, h("div", { class: "feedback ok" }, h("p", { class: "praise" }, "Gut gemacht!"), h("p", {}, "Das war ein ganzes Gespräch auf Englisch.")),
      h("button", { class: "btn primary big", type: "button", onClick: leave }, "Fertig"));
    scrollDown();
  }

  const mic = micButton({
    onResult: (alts) => { if (!alive || busy) return; recordSpoken(state, ctx.today()); ctx.save(); send(alts[0]); },
    onError: (code) => { if (!alive) return; line.textContent = speechErrorMessage(code); if (code === "not-allowed" || code === "unsupported") typing.show(); },
  });
  const typing = typeBox({ id: "chat-text", label: "Deine Antwort tippen:", button: "Senden", canSubmit: () => !busy, onSubmit: (text) => send(text) });
  const help = h("button", { class: "btn", type: "button", onClick: async () => {
    help.disabled = true;
    line.textContent = "Ich suche passende Antworten …";
    try {
      const res = await suggestReplies(state.settings, { persona, scenario: roleplay, history: [{ role: "assistant", text: opening }, ...history] });
      if (!alive) return;
      setChildren(line, h("p", {}, "Du könntest zum Beispiel sagen:"), h("ul", { class: "plain" }, res.options.slice(0, 2).map((o) => h("li", { class: "listen-row" },
        h("button", { class: "icon-btn", type: "button", "aria-label": `Anhören: ${o.en}`, onClick: () => speak(o.en, { rate: voice.rate }) }, icon("speaker")),
        h("span", { class: "nav-text" }, h("span", { class: "en" }, o.en), h("span", { class: "de small" }, o.de))))));
    } catch (err) { if (alive) line.textContent = aiErrorMessage(err.code); }
    help.disabled = false;
  } }, icon("help"), "Hilfe");

  const quit = h("button", { class: "link-btn", type: "button", onClick: () => (turns > 0 ? end() : leave()) }, "Gespräch beenden");
  setChildren(controls, line, typing.form, h("div", { class: "talk-bar" }, help, mic, typing.toggle));
  setChildren(view,
    h("div", { class: "cover" }, portrait(persona.id)),
    h("p", { class: "muted center" }, roleplay ? `${roleplay.titleDe}: ${roleplay.goalDe}` : `${persona.name}, ${persona.roleDe}. Erzähl einfach drauflos.`, " ", quit),
    log, controls);
  add(theirs(opening));
  speak(opening, voice);
  window.scrollTo(0, 0);
}
