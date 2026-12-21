// Rückweg von der Claude-Seite: zeigt, was mitgekommen ist, und übernimmt es.
import { h, setChildren } from "./dom.js";
import { decodeParcel, applyParcel, isEmptyParcel } from "../bridge.js";
import { lessonById, topicById } from "../content.js";

const amount = (n, one, many) => n > 0 && `${n} ${n === 1 ? one : many}`;

export function renderParcel(view, ctx, [code]) {
  ctx.setHeader("Aus dem Gespräch", "#heute");
  const parcel = decodeParcel(code);
  if (!parcel || isEmptyParcel(parcel)) {
    setChildren(view, h("p", {}, "Hier ist nichts zum Übernehmen angekommen."), h("a", { class: "btn primary big", href: "#heute" }, "Weiter"));
    return;
  }
  const lessonId = Object.keys(parcel.exercises)[0];
  const topicId = parcel.phrases[0]?.topic;
  const target = lessonId ? `#grammatik/lektion/${lessonId}` : topicId ? `#sprechen/thema/${topicId}` : parcel.phrases.length ? "#sprechen/meine" : "#heute";
  const known = ctx.state.parcels.includes(parcel.id);
  const items = [...parcel.phrases, ...parcel.words];
  const exercises = Object.values(parcel.exercises).flat().length;
  setChildren(view,
    h("h2", { class: "display" }, known ? "Schon übernommen" : "Gut gemacht!"),
    h("ul", {}, [
      amount(parcel.spoken, "Satz gesprochen", "Sätze gesprochen"),
      amount(parcel.phrases.length, "Satz", "Sätze") && `${amount(parcel.phrases.length, "Satz", "Sätze")} ${topicId ? `zum Thema „${topicById(topicId).title}“` : "gemerkt"}`,
      amount(parcel.words.length, "Wort gemerkt", "Wörter gemerkt"),
      exercises > 0 && `${amount(exercises, "neue Übung", "neue Übungen")} zu „${lessonById(lessonId).title}“`,
    ].filter(Boolean).map((t) => h("li", {}, t))),
    items.length > 0 && h("ul", { class: "plain" }, items.map((p) => h("li", { class: "listen-row" }, h("span", { class: "nav-text" }, h("span", { class: "en" }, p.en), h("span", { class: "de small" }, p.de))))),
    h("a", { class: "btn primary big", href: target, onClick: (e) => {
      e.preventDefault();
      applyParcel(ctx.state, parcel, ctx.content, ctx.today());
      ctx.save();
      location.replace(target); // „Zurück“ soll nicht wieder hier landen
    } }, known ? "Weiter" : "Übernehmen"));
}
