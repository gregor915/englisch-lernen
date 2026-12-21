// Bereich „Sprechen“: Themen, eigene Sätze, Geschichten, Aussprache.
import { h, setChildren } from "./dom.js";
import { navRow, listenRow } from "./rows.js";
import { itemsForCards, runExercises } from "./exercise.js";
import { dueIds, unseenIds, isKnown } from "../srs.js";
import { chatLevel } from "../progress.js";
import { addCustomPhrase } from "../custom.js";
import { deleteCustom } from "./rows.js";
import { motif, portrait } from "./art.js";
import { generatePhrases, aiErrorMessage } from "../ai.js";
import { speak, stopSpeaking, rateFor } from "../speech.js";
import { topicById } from "../content.js";

const topicCards = (ctx, topicId) => [...ctx.content.phrases, ...ctx.state.custom].filter((p) => p.topic === topicId);
const knownIn = (ctx, cards) => cards.filter((c) => isKnown(ctx.state.cards[c.id])).length;

// Fälliges zuerst, dann Neues; sonst das, was am wenigsten sitzt.
export function pickPractice(ctx, cards, { review, fresh }) {
  const { state } = ctx;
  const ids = cards.map((c) => c.id);
  const due = dueIds(state.cards, ids, ctx.today()).slice(0, review);
  const newIds = unseenIds(state.cards, ids).slice(0, fresh);
  let first = due;
  if (!due.length && !newIds.length) first = [...ids].sort((a, b) => state.cards[a].box - state.cards[b].box).slice(0, review);
  return itemsForCards([...first, ...newIds], newIds, ctx);
}

export function renderSpeak(view, ctx, params) {
  const [section, id] = params;
  if (section === "thema" && topicById(id)) return renderTopic(view, ctx, topicById(id));
  if (section === "themen") return renderTopics(view, ctx);
  if (section === "rollenspiele") return renderRoleplays(view, ctx);
  if (section === "plaudern") return renderPersonas(view, ctx);
  if (section === "meine") return renderMine(view, ctx);
  if (section === "geschichten") return renderStories(view, ctx);
  if (section === "geschichte") { const s = ctx.content.stories.find((x) => x.id === id); if (s) return renderStory(view, ctx, s); }
  if (section === "aussprache") { const u = ctx.content.pronunciation.find((x) => x.id === id); return u ? renderUnit(view, ctx, u) : renderUnits(view, ctx); }
  return renderOverview(view, ctx);
}

function renderOverview(view, ctx) {
  ctx.setHeader("Sprechen");
  const { state, content } = ctx;
  const storiesDone = content.stories.filter((s) => state.stories[s.id]?.done).length;
  const unitsDone = content.pronunciation.filter((u) => state.pronunciation[u.id]?.done).length;
  const all = [...content.phrases, ...state.custom];
  const tile = (href, art, title, sub) => h("a", { class: "picture-tile", href }, motif(art), h("strong", {}, title), h("span", { class: "muted small" }, sub));
  setChildren(view, h("div", { class: "tiles" },
    tile("#sprechen/themen", "phrases", "Sätze nach Thema", `${knownIn(ctx, all)} von ${all.length} gelernt`),
    tile("#sprechen/plaudern", "chat", "Plaudern", "mit Lily, Ben und Emily"),
    tile("#sprechen/rollenspiele", "roleplay", "Rollenspiele", `${content.roleplays.length} Situationen`),
    tile("#sprechen/geschichten", "stories", "Geschichten zum Vorlesen", `${storiesDone} von ${content.stories.length} geübt`),
    tile("#sprechen/aussprache", "pronunciation", "Aussprache", `${unitsDone} von ${content.pronunciation.length} geübt`),
    tile("#sprechen/meine", "mine", "Meine Sätze", `${state.custom.length} gemerkt`)));
}

function renderTopics(view, ctx) {
  ctx.setHeader("Sätze nach Thema", "#sprechen");
  setChildren(view, ctx.content.topicGroups.map((group) => [
    h("h2", {}, group.title),
    h("div", { class: "nav-list" }, ctx.content.topics.filter((t) => t.group === group.id).map((t) => {
      const cards = topicCards(ctx, t.id);
      const known = knownIn(ctx, cards);
      return navRow({ href: `#sprechen/thema/${t.id}`, title: t.title, status: `${known} von ${cards.length}`, done: known === cards.length });
    }))]));
}

function renderTopic(view, ctx, topic) {
  const back = "#sprechen/themen";
  ctx.setHeader(topic.title, back);
  const cards = topicCards(ctx, topic.id);
  const allKnown = cards.every((c) => isKnown(ctx.state.cards[c.id]));
  const status = h("p", { class: "note", role: "status" });
  let alive = true;
  ctx.onLeave(() => { alive = false; });
  const practice = () => { alive = false; runExercises(view, pickPractice(ctx, cards, { review: 8, fresh: 4 }), { ctx, title: topic.title, back, onFinish: () => ctx.render() }); };

  const more = h("button", { class: "btn", type: "button", onClick: async () => {
    more.disabled = true;
    status.textContent = "Ich überlege mir neue Sätze …";
    try {
      const level = chatLevel(ctx.state, ctx.content) >= 2 ? 2 : 1;
      const res = await generatePhrases(ctx.state.settings, { topic, level, existing: cards.map((c) => c.en) });
      const added = res.phrases.filter((p) => addCustomPhrase(ctx.state, { en: p.en, de: p.de, topic: topic.id, source: "ai" }, ctx.content)).length;
      ctx.save();
      if (!alive) return;
      renderTopic(view, ctx, topic);
      view.querySelector(".note").textContent = added ? `${added === 1 ? "1 neuer Satz" : `${added} neue Sätze`} dazu, unten in der Liste.` : "Diesmal war nichts Neues dabei. Versuch es noch einmal.";
    } catch (err) {
      more.disabled = false;
      status.textContent = aiErrorMessage(err.code);
    }
  } }, "Neue Sätze dazu");

  const list = (level, title) => {
    const part = cards.filter((c) => (c.level ?? 3) === level);
    return part.length ? [h("h2", {}, title), h("ul", { class: "plain" }, part.map((c) => listenRow(ctx, { en: c.en, de: c.de, known: isKnown(ctx.state.cards[c.id]) })))] : null;
  };
  setChildren(view,
    allKnown && h("p", { class: "feedback ok" }, "Du kannst alle Sätze! ", ctx.hasAI() ? "Möchtest du neue?" : ""),
    h("div", { class: "row" },
      h("button", { class: "btn primary grow", type: "button", onClick: practice }, "Üben"),
      ctx.hasAI() && more),
    status,
    list(1, "Basis"), list(2, "Aufbau"), list(3, "Von dir und der KI"));
}

function renderRoleplays(view, ctx) {
  ctx.setHeader("Rollenspiele", "#sprechen");
  const { content } = ctx;
  setChildren(view, LEVELS.map(([level, title]) => [
    h("h2", {}, title),
    h("div", { class: "nav-list" }, content.roleplays.filter((r) => r.level === level).map((r) =>
      navRow({ href: `#chat/${r.persona}/${r.id}`, title: r.titleDe, sub: r.goalDe, art: portrait(r.persona) })))]));
}

function renderPersonas(view, ctx) {
  ctx.setHeader("Plaudern", "#sprechen");
  setChildren(view, h("div", { class: "nav-list" }, Object.values(ctx.content.personas).map((p) =>
    navRow({ href: `#chat/${p.id}`, title: p.name, sub: p.roleDe, art: portrait(p.id) }))));
}

function renderMine(view, ctx) {
  ctx.setHeader("Meine Sätze", "#sprechen");
  const cards = ctx.state.custom;
  if (!cards.length) {
    setChildren(view, h("p", {}, "Hier sammeln sich Sätze, die du dir merkst – aus Gesprächen und aus „Wie sag ich …?“."), h("a", { class: "btn", href: "#wie-sag-ich" }, "Wie sag ich …? öffnen"));
    return;
  }
  setChildren(view,
    h("button", { class: "btn primary big", type: "button", onClick: () => runExercises(view, pickPractice(ctx, cards, { review: 8, fresh: 4 }), { ctx, title: "Meine Sätze", back: "#sprechen", onFinish: () => ctx.render() }) }, "Üben"),
    h("ul", { class: "plain" }, cards.map((c) => listenRow(ctx, { en: c.en, de: c.de, known: isKnown(ctx.state.cards[c.id]), onDelete: deleteCustom(ctx, c) }))));
}

const LEVELS = [[1, "Basis"], [2, "Aufbau"]];

function renderStories(view, ctx) {
  ctx.setHeader("Geschichten", "#sprechen");
  setChildren(view, LEVELS.map(([level, title]) => [
    h("h2", {}, title),
    h("div", { class: "nav-list" }, ctx.content.stories.filter((s) => s.level === level).map((s) => {
      const done = !!ctx.state.stories[s.id]?.done;
      return navRow({ href: `#sprechen/geschichte/${s.id}`, title: s.titleEn, sub: s.titleDe, art: motif(s.id), status: done ? "Geübt" : null, done });
    }))]));
}

function renderStory(view, ctx, story) {
  const back = "#sprechen/geschichten";
  ctx.setHeader(story.titleDe, back);
  let reading = false;
  ctx.onLeave(() => { reading = false; });
  const lines = story.sentences.map((s) => h("li", {}, h("span", { class: "en" }, s.en), h("span", { class: "de small" }, s.de)));
  const readBtn = h("button", { class: "btn", type: "button", onClick: async () => {
    if (reading) { reading = false; stopSpeaking(); return; }
    reading = true;
    readBtn.textContent = "Anhalten";
    for (let i = 0; i < lines.length && reading; i++) {
      lines[i].classList.add("now");
      lines[i].scrollIntoView({ block: "nearest" });
      await speak(story.sentences[i].en, { rate: rateFor(ctx.state.settings) });
      lines[i].classList.remove("now");
    }
    reading = false;
    readBtn.textContent = "Ganze Geschichte anhören";
  } }, "Ganze Geschichte anhören");
  setChildren(view,
    h("div", { class: "cover" }, motif(story.id), h("h2", { class: "display" }, story.titleEn)),
    h("div", { class: "row" },
      h("button", { class: "btn primary grow", type: "button", onClick: () => {
        reading = false;
        runExercises(view, story.sentences.map((s) => ({ kind: "repeat", area: "speak", en: s.en, de: s.de })), { ctx, title: story.titleDe, back, onFinish: () => { ctx.state.stories[story.id] = { done: true }; ctx.save(); ctx.render(); } });
      } }, "Üben"),
      readBtn),
    h("ol", { class: "story" }, lines));
}

function renderUnits(view, ctx) {
  ctx.setHeader("Aussprache", "#sprechen");
  setChildren(view, h("div", { class: "nav-list" }, ctx.content.pronunciation.map((u) => {
    const done = !!ctx.state.pronunciation[u.id]?.done;
    return navRow({ href: `#sprechen/aussprache/${u.id}`, title: u.title, status: done ? "Geübt" : null, done });
  })));
}

function renderUnit(view, ctx, unit) {
  const back = "#sprechen/aussprache";
  ctx.setHeader("Aussprache", back);
  setChildren(view,
    h("h2", { class: "display" }, unit.title),
    h("p", {}, unit.explainDe),
    h("button", { class: "btn primary big", type: "button", onClick: () => runExercises(view, unit.items.map((i) => ({ kind: "repeat", area: "speak", en: i.en, note: i.note })), { ctx, title: "Aussprache", back, onFinish: () => { ctx.state.pronunciation[unit.id] = { done: true }; ctx.save(); ctx.render(); } }) }, "Üben"),
    h("ul", { class: "plain" }, unit.items.map((i) => listenRow(ctx, i))));
}
