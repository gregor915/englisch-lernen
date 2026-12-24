// Der Himmel: Jeder Satz ist ein Stern, jedes Thema ein Sternbild. Je sicherer ein Satz sitzt, desto heller leuchtet er.
import { FIGURES } from "../data/figures.js";
import { KNOWN_BOX } from "./srs.js";

// 0 noch dunkel · 1 schon geübt · 2 klappt · 3 sitzt
export const lightOf = (card) => (!card ? 0 : card.box >= KNOWN_BOX ? 3 : card.box >= 3 ? 2 : 1);
export const lights = (state, content) => Object.fromEntries(content.phrases.map((p) => [p.id, lightOf(state.cards[p.id])]));

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// Verteilt `n` Sterne auf eine Figur: erst die Ecken, dann immer in die längste Lücke.
export function layout(figure, n) {
  const segments = figure.flatMap((line, l) => line.slice(1).map((to, i) => ({ l, from: line[i], to, extra: 0 })));
  const corners = [];
  for (const p of figure.flat()) if (!corners.some((c) => same(c, p))) corners.push(p);
  for (let left = n - corners.length; left > 0; left--) {
    const gap = (s) => dist(s.from, s.to) / (s.extra + 1);
    segments.reduce((a, b) => (gap(b) > gap(a) + 0.001 ? b : a)).extra++;
  }
  const stars = [], links = [];
  const at = (p) => { const i = stars.findIndex((s) => same(s, p)); return i >= 0 ? i : stars.push(p) - 1; };
  for (const { from, to, extra } of segments) {
    let last = at(from);
    for (let k = 1; k <= extra + 1; k++) {
      const t = k / (extra + 1);
      const next = k > extra ? at(to) : stars.push([0, 1].map((d) => Math.round((from[d] + (to[d] - from[d]) * t) * 10) / 10)) - 1;
      links.push([last, next]);
      last = next;
    }
  }
  return { stars: stars.slice(0, n), links: links.filter(([a, b]) => a < n && b < n) };
}

export function constellation(topic, content, light) {
  const phrases = content.phrases.filter((p) => p.topic === topic.id);
  const { stars, links } = layout(FIGURES[topic.id] ?? FIGURES.praise, phrases.length);
  const list = phrases.map((p, i) => ({ id: p.id, x: stars[i][0], y: stars[i][1], light: light[p.id] ?? 0 }));
  return { id: topic.id, title: topic.title, stars: list, links, total: list.length, lit: list.filter((s) => s.light).length, bright: list.filter((s) => s.light === 3).length };
}

export const sky = (state, content) => { const now = lights(state, content); return content.topics.map((t) => constellation(t, content, now)); };

// Was seit `before` dazugekommen ist: neue und heller gewordene Sterne, dazu die Sternbilder, in denen am meisten passiert ist.
export function gained(before, state, content) {
  const now = lights(state, content);
  const up = content.phrases.filter((p) => now[p.id] > (before[p.id] ?? 0));
  const perTopic = {};
  for (const p of up) perTopic[p.topic] = (perTopic[p.topic] ?? 0) + 1;
  const topics = content.topics.filter((t) => perTopic[t.id]).sort((a, b) => perTopic[b.id] - perTopic[a.id]);
  return { fresh: up.filter((p) => !before[p.id]).length, brighter: up.filter((p) => before[p.id]).length, ids: new Set(up.map((p) => p.id)), figures: topics.map((t) => constellation(t, content, now)),
    whole: topics.map((t) => constellation(t, content, now)).filter((c) => c.lit === c.total && c.stars.some((s) => !before[s.id])) }; // heute vollständig geworden
}
