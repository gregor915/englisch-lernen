// Bereich „Sprechen“: Themen, eigene Sätze, Geschichten, Aussprache.
import { h, setChildren } from "./dom.js";
import { navRow, listenRow, groupHead, pictureTile, areaBand } from "./rows.js";
import { enText } from "./follow.js";
import { sortForLevel, bandOf } from "../level.js";
import { runExercises } from "./exercise.js";
import { itemsForCards } from "../items.js";
import { dueIds, unseenIds, isKnown } from "../srs.js";
import { deleteCustom } from "./rows.js";
import { motif, portrait, figure, wave, canoeScene } from "./art.js";
import { claudeButton } from "./partner.js";
import { speak, stopSpeaking, rateFor } from "../speech.js";
import { topicById } from "../content.js";
import { renderSounds, canCheckSounds } from "./sounds.js";
import { ENOUGH, soundsOf } from "../sounds/pick.js";

const topicCards = (ctx, topicId) => [...ctx.content.phrases, ...ctx.state.custom].filter((p) => p.topic === topicId);
const knownIn = (ctx, cards) => cards.filter((c) => isKnown(ctx.state.cards[c.id])).length;

// Fälliges zuerst, dann Neues; sonst das, was am wenigsten sitzt.
export function pickPractice(ctx, cards, { review, fresh }) {
  const { state } = ctx;
  const ids = cards.map((c) => c.id);
  const due = dueIds(state.cards, ids, ctx.today()).slice(0, review);
  const area = cards[0]?.group ? "vocab" : "speak";
  const newIds = unseenIds(state.cards, sortForLevel(cards, bandOf(state, area)).map((c) => c.id)).slice(0, fresh);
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
  if (section === "laute") return renderSounds(view, ctx, ctx.content.pronunciation.find((x) => x.id === id));
  return renderOverview(view, ctx);
}

function renderOverview(view, ctx) {
  ctx.setHeader("Sprechen");
  const { state, content } = ctx;
  const storiesDone = content.stories.filter((s) => state.stories[s.id]?.done).length;
  const unitsDone = content.pronunciation.filter((u) => state.pronunciation[u.id]?.done).length;
  const all = [...content.phrases, ...state.custom];
  const total = state.stats.spokenTotal;
  const slab = (href, tone, title, sub, art) => h("a", { class: "slab", href, "data-tone": tone }, h("span", { class: "nav-text" }, h("strong", {}, title), h("span", {}, sub)), art);
  setChildren(view,
    areaBand(total ? `${total} ${total === 1 ? "Satz" : "Sätze"} hast du schon laut gesagt.` : "Such dir etwas aus.", "idle"),
    h("div", { class: "slabs" },
      slab("#gespraeche", "ink", "Gespräche", "Zwölf Situationen, die nicht glatt laufen", h("span", { class: "crowd", "aria-hidden": "true" }, ["cashier", "emily", "officer", "reception"].map((id, i) => h("i", { style: `--i:${i}` }, figure(id))))),
      slab("#sprechen/themen", "lilac", "Sätze nach Thema", `${knownIn(ctx, all)} von ${all.length} gelernt`, motif("phrases", { plate: false })),
      slab("#frei", "coral", "Frei reden", "Ohne Drehbuch, mit Claude am Mikrofon", motif("call", { plate: false })),
      slab("#sprechen/rollenspiele", "sun", "Rollenspiele", `${content.roleplays.length} Situationen`, motif("roleplay", { plate: false })),
      slab("#sprechen/plaudern", "sky", "Plaudern im Chat", "Mit Lily, Ben, Emily und anderen, zum Mitlesen", motif("howto", { plate: false })),
      slab("#sprechen/geschichten", "mint", "Geschichten zum Vorlesen", `${storiesDone} von ${content.stories.length} geübt`, motif("stories", { plate: false })),
      slab("#sprechen/aussprache", "sky", "Aussprache", `${unitsDone} von ${content.pronunciation.length} geübt`, motif("pronunciation", { plate: false })),
      slab("#sprechen/meine", "white", "Meine Sätze", `${state.custom.length} gemerkt`, motif("mine", { plate: false }))));
}

function renderTopics(view, ctx) {
  ctx.setHeader("Sätze nach Thema", "#sprechen");
  setChildren(view, ctx.content.topicGroups.map((group) => [
    h("h2", {}, group.title),
    h("div", { class: "tiles" }, ctx.content.topics.filter((t) => t.group === group.id).map((t, index) => {
      const cards = topicCards(ctx, t.id);
      return pictureTile({ href: `#sprechen/thema/${t.id}`, title: t.title, art: t.id, known: knownIn(ctx, cards), total: cards.length, index });
    }))]));
}

function renderTopic(view, ctx, topic) {
  const back = "#sprechen/themen";
  ctx.setHeader(topic.title, back);
  const cards = topicCards(ctx, topic.id);
  const allKnown = cards.every((c) => isKnown(ctx.state.cards[c.id]));
  const practice = () => runExercises(view, pickPractice(ctx, cards, { review: 8, fresh: 4 }), { ctx, title: topic.title, back, onFinish: () => ctx.render() });

  const list = (level, title) => {
    const part = cards.filter((c) => (c.level ?? 3) === level);
    return part.length ? [h("h2", {}, title), h("ul", { class: "plain" }, part.map((c) => listenRow(ctx, { en: c.en, de: c.de, known: isKnown(ctx.state.cards[c.id]) })))] : null;
  };
  setChildren(view,
    groupHead({ art: topic.id, known: knownIn(ctx, cards), total: cards.length, what: "Sätze" }),
    allKnown && h("p", { class: "feedback ok" }, "Alle Sätze sitzen. Möchtest du neue?"),
    h("div", { class: "row" },
      h("button", { class: "btn primary grow", type: "button", onClick: practice }, "Üben"),
      claudeButton(ctx, { kind: "saetze", id: topic.id, label: "Neue Sätze dazu" })),
    bandOf(ctx.state, "speak") >= 3 ? [list(2, "Aufbau"), list(1, "Basis")] : [list(1, "Basis"), list(2, "Aufbau")], list(3, "Von dir und der KI"));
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
  setChildren(view, h("div", { class: "scene-card" }, canoeScene()), h("div", { class: "nav-list" }, Object.values(ctx.content.personas).filter((p) => !p.sceneOnly).map((p) =>
    navRow({ href: `#chat/${p.id}`, title: p.name, sub: p.roleDe, art: portrait(p.id) }))));
}

function renderMine(view, ctx) {
  ctx.setHeader("Meine Sätze", "#sprechen");
  const cards = ctx.state.custom;
  if (!cards.length) {
    setChildren(view, h("div", { class: "cover empty" }, motif("mine"), h("h2", {}, "Dein eigenes Satzbuch"),
      h("p", {}, "Fällt dir im Alltag ein Satz ein, den du auf Englisch sagen möchtest? Frag danach und merk ihn dir. Dann übst du ihn hier."),
      claudeButton(ctx, { kind: "sagen", label: "Wie sag ich …?", cls: "btn primary" })));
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
  const lines = story.sentences.map((s) => h("li", {}, enText(s.en), h("span", { class: "de small" }, s.de)));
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
    h("div", { class: "band group-head" }, h("div", { class: "hero", "data-hero": "1" }, motif(story.id)), h("div", { class: "nav-text" }, h("h2", { class: "en display" }, story.titleEn)), wave("w-front")),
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
  const { state, content } = ctx, right = content.sounds.filter((s) => state.sounds?.[s.en]).length;
  setChildren(view, canCheckSounds() && h("section", { class: "panel" }, h("h2", {}, "Genau hinhören"),
    h("p", {}, "Sprich kurze Wortgruppen. Die App erkennt einzelne Laute und zeigt dir, welcher noch nicht passt."),
    right > 0 && h("p", { class: "muted small" }, `${right} von ${content.sounds.length} klingen schon richtig.`),
    h("a", { class: "btn primary big", href: "#sprechen/laute" }, "Aussprache prüfen")),
  h("div", { class: "nav-list" }, content.pronunciation.map((u) => {
    const done = !!ctx.state.pronunciation[u.id]?.done;
    return navRow({ href: `#sprechen/aussprache/${u.id}`, title: u.title, status: done ? "Geübt" : null, done });
  })));
}

function renderUnit(view, ctx, unit) {
  const back = "#sprechen/aussprache";
  ctx.setHeader("Aussprache", back);
  const checked = canCheckSounds() && soundsOf(ctx.content, unit.id).length >= ENOUGH;
  setChildren(view,
    h("h2", { class: "display" }, unit.title),
    h("p", {}, unit.explainDe),
    checked && h("a", { class: "btn primary big", href: `#sprechen/laute/${unit.id}` }, "Aussprache prüfen"),
    h("button", { class: checked ? "btn big" : "btn primary big", type: "button", onClick: () => runExercises(view, unit.items.map((i) => ({ kind: "repeat", area: "speak", en: i.en, note: i.note })), { ctx, title: "Aussprache", back, onFinish: () => { ctx.state.pronunciation[unit.id] = { done: true }; ctx.save(); ctx.render(); } }) }, "Üben"),
    h("ul", { class: "plain" }, unit.items.map((i) => listenRow(ctx, i))));
}
