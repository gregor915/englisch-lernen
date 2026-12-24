// Gespräche in der App: Drehbuch lesen und Schritt für Schritt führen.
//
//   @name Satz der Figur = Übersetzung        (+ hinter dem Namen: Ziel erreicht, - : anders ausgegangen)
//   ? Was man jetzt tun soll
//   > Bedeutung -> name                        (ohne Pfeil: weiter mit dem nächsten Abschnitt, a/b: wechselt je Durchgang)
//   * Mögliche Antwort = Übersetzung
//   ~ Nachfrage, wenn nichts Passendes ankam = Übersetzung
import { means } from "./ideas.js";

// „[ben] “ davor: Eine andere Figur spricht.
const pair = (raw) => { const [, who, line] = /^(?:\[(\w+)\]\s+)?(.*)$/.exec(raw); const i = line.lastIndexOf(" = "); return { en: (i < 0 ? line : line.slice(0, i)).trim(), de: i < 0 ? "" : line.slice(i + 3).trim(), ...(who ? { who } : {}) }; };

export function parseTalk(text) {
  const nodes = new Map();
  let node = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const mark = line[0], rest = line.slice(1).trim();
    if (mark === "@") {
      const [, id, sign, said] = /^(\w+)([+-]?)\s+(.*)$/.exec(rest) ?? [];
      if (!id) throw new Error(`Drehbuch: ${line}`);
      if (nodes.has(id)) throw new Error(`Doppelt: ${id}`);
      const prev = node;
      node = { id, ...pair(said), end: sign ? (sign === "+" ? "reached" : "other") : null, task: "", ways: [], help: [], again: null };
      nodes.set(id, node);
      if (prev && !prev.end) prev.next = id;
    } else if (mark === "?") node.task = rest;
    else if (mark === ">") { const [spec, go] = rest.split("->").map((x) => x.trim()); node.ways.push({ spec, go: go ? go.split("/") : null }); }
    else if (mark === "*") node.help.push(pair(rest));
    else if (mark === "~") node.again = pair(rest);
    else throw new Error(`Drehbuch: ${line}`);
  }
  return nodes;
}

const MIN_WORDS = 1;

// Ein laufendes Gespräch. `play`: wie oft diese Fassung schon gespielt wurde, damit Wendungen wechseln.
export function startTalk(nodes, { play = 0 } = {}) {
  let node = nodes.values().next().value;
  let tries = 0;
  const turns = []; // je Antwort: { node, tries, helped, wait, said }
  const move = (way) => { const to = way?.go ?? [node.next]; node = nodes.get(to[play % to.length]); tries = 0; return node; };
  return {
    get node() { return node; },
    get turns() { return turns; },
    // Ergebnis: { kind: "go", node } · { kind: "again", line } · { kind: "help" }
    answer(alternatives, { helped = false, wait = null } = {}) {
      const said = alternatives.map((a) => String(a).trim()).filter(Boolean);
      const at = node;
      for (const a of said) {
        const way = at.ways.find((w) => means(a, w.spec));
        if (!way) continue;
        turns.push({ node: at.id, tries, helped, wait, said: a });
        return { kind: "go", node: move(way) };
      }
      tries++;
      if (tries === 1 && at.again && said.some((a) => a.split(/\s+/).length >= MIN_WORDS)) return { kind: "again", line: at.again };
      return { kind: "help" };
    },
    // Weiter ohne passende Antwort: Die Figur nimmt den ersten Vorschlag an.
    skip() {
      const at = node;
      turns.push({ node: at.id, tries: tries + 1, helped: true, wait: null, said: "" });
      return move(at.ways.find((w) => means(at.help[0].en, w.spec)));
    },
  };
}

// 1 = allein geschafft, 0.6 = erst nach einer Nachfrage, 0.4 = mit Vorschlag gesagt, 0 = übersprungen.
export const turnScore = (t) => (!t.said ? 0 : t.helped ? 0.4 : t.tries ? 0.6 : 1);

export function talkResult(talk) {
  const turns = talk.turns;
  const waits = turns.map((t) => t.wait).filter((w) => w !== null).sort((a, b) => a - b);
  return {
    reached: talk.node.end === "reached", helped: turns.filter((t) => t.helped).length, turns: turns.length,
    wait: waits.length ? waits[Math.floor((waits.length - 1) / 2)] : null,
    // Was noch einmal geübt wird: höchstens zwei Stellen, die schwersten zuerst.
    repair: turns.filter((t) => t.helped || t.tries).sort((a, b) => turnScore(a) - turnScore(b)).slice(0, 2).map((t) => t.node),
  };
}

// Prüft ein Drehbuch: Jeder Vorschlag muss verstanden werden, jeder Weg muss ankommen.
export function checkTalk(nodes) {
  const problems = [], reach = new Set(), queue = [nodes.keys().next().value];
  while (queue.length) {
    const id = queue.pop();
    if (reach.has(id)) continue;
    reach.add(id);
    const n = nodes.get(id);
    if (!n) { problems.push(`Ziel fehlt: ${id}`); continue; }
    if (!n.de) problems.push(`${id}: Übersetzung fehlt`);
    if (n.end) continue;
    if (!n.task) problems.push(`${id}: Aufgabe fehlt`);
    if (!n.ways.length) problems.push(`${id}: keine Antwort möglich`);
    if (n.help.length < 2) problems.push(`${id}: zwei Vorschläge nötig`);
    if (!n.again?.de) problems.push(`${id}: Nachfrage fehlt`);
    for (const x of n.help) { if (!x.de) problems.push(`${id}: „${x.en}“ ohne Übersetzung`); if (!n.ways.some((w) => means(x.en, w.spec))) problems.push(`${id}: „${x.en}“ wird nicht verstanden`); }
    for (const w of n.ways) queue.push(...(w.go ?? [n.next]));
  }
  for (const id of nodes.keys()) if (!reach.has(id)) problems.push(`${id}: nie erreicht`);
  if (![...reach].some((id) => nodes.get(id)?.end === "reached")) problems.push("Ziel nie erreicht");
  return problems;
}
