// Gesprächspartner: startet das Gespräch auf der Claude-Seite (eigenes Claude-Konto, kein Schlüssel).
import { h, setChildren } from "./dom.js";
import { figure, wave, personaColor } from "./art.js";
import { voicePrompt } from "../ai-prompts.js";
import { chatLevel } from "../progress.js";
import { roleplayById } from "../content.js";
import { claudeLink } from "../bridge.js";

// Link zur Claude-Seite im passenden Sprachniveau. Öffnet einen eigenen Tab, die App bleibt offen.
export function claudeButton(ctx, { kind, id, label, cls = "btn", onClick }) {
  return h("a", { class: cls, href: claudeLink(kind, id, chatLevel(ctx.state, ctx.content)), target: "_blank", rel: "noopener", onClick }, label);
}

function voiceMode(ctx, persona, roleplay) {
  const status = h("p", { class: "note", role: "status" });
  const copy = h("button", { class: "btn", type: "button", onClick: async () => {
    const text = voicePrompt({ persona, scenario: roleplay, opening: roleplay?.opening ?? persona.greeting, level: chatLevel(ctx.state, ctx.content) });
    try { await navigator.clipboard.writeText(text); status.textContent = "Kopiert. Jetzt Claude öffnen, einfügen und absenden."; }
    catch { status.textContent = "Das Kopieren hat nicht geklappt. Versuch es noch einmal."; }
  } }, "Gespräch kopieren");
  return h("details", {}, h("summary", {}, "Lieber reden wie am Telefon?"),
    h("ol", {}, h("li", {}, "Gespräch kopieren."), h("li", {}, "Claude öffnen, den Text einfügen und absenden."), h("li", {}, "Dort den Sprachmodus starten und losreden.")),
    h("div", { class: "row" }, copy, h("a", { class: "btn", href: "https://claude.ai/new", target: "_blank", rel: "noopener" }, "Claude öffnen")),
    status);
}

export function renderPartner(view, ctx, [personaId, roleplayId]) {
  const roleplay = roleplayById(roleplayId);
  showPartner(view, ctx, { personaId, roleplay, back: roleplay ? "#sprechen/rollenspiele" : "#sprechen/plaudern" });
}

// `after`: Knopf, mit dem es danach weitergeht (in der Tagesrunde).
export function showPartner(view, ctx, { personaId, roleplay, back, after }) {
  const { state, content } = ctx;
  const persona = content.personas[roleplay?.persona ?? personaId] ?? content.personas.lily;
  ctx.setHeader(persona.name, back);
  document.body.style.setProperty("--area", personaColor(persona.id));
  ctx.onLeave(() => document.body.style.removeProperty("--area"));
  setChildren(view,
    h("section", { class: "ringing", style: `--person:${personaColor(persona.id)}` },
      h("div", { class: "ringing-face", "data-hero": "1" }, figure(persona.id)),
      wave("w-front")),
    h("h2", { class: "display" }, roleplay?.titleDe ?? `Plaudern mit ${persona.name}`),
    h("p", {}, roleplay?.goalDe ?? `${persona.name}, ${persona.roleDe}. Erzähl einfach drauflos.`),
    claudeButton(ctx, {
      kind: roleplay ? "rolle" : "plaudern", id: roleplay?.id ?? persona.id, label: `Mit ${persona.name} sprechen`, cls: "btn primary big",
      onClick: () => { if (roleplay) { state.roleplays[roleplay.id] = ctx.today(); ctx.save(); } },
    }),
    h("p", { class: "muted small" }, "Das Gespräch öffnet sich bei Claude. Beim ersten Mal meldest du dich dort mit deinem kostenlosen Claude-Konto an und tippst auf „Erlauben“. Danach geht es immer direkt los."),
    after,
    voiceMode(ctx, persona, roleplay));
}
