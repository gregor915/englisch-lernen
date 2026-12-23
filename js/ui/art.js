// Gezeichnete Bilder der App als SVG: See, Wasser, Figuren, Motive. Nur eigene, feste Inhalte.
import { WORD_MOTIFS, SHARED } from "./motifs.js";
import { lou } from "./lou.js";
import { h } from "./dom.js";

export const svgEl = (markup, viewBox, label, cls, attrs = "") => {
  const box = document.createElement("div");
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} class="${cls}" ${attrs}>${markup}</svg>`;
  return box.firstElementChild;
};

let clipCount = 0; // eindeutige Ids für Ausschnitte

/* ---------- Wasser ---------- */

// Welle, die endlos nach links läuft: acht gleiche Bögen, verschoben um genau einen.
export function wave(cls = "") {
  const d = "M0 14" + "q30-16 60 0t60 0".repeat(8) + "V60H0z";
  return svgEl(`<path d="${d}"/>`, "0 0 960 60", null, `wave ${cls}`, 'preserveAspectRatio="none"');
}
export const bubbles = (n = 9) => h("div", { class: "bubbles", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) =>
  h("i", { style: `left:${(i * 37 + 9) % 97}%;--s:${6 + ((i * 7) % 5) * 4}px;--d:${7 + ((i * 5) % 6)}s;--w:-${(i * 2.3).toFixed(1)}s` })));

// Fischschwarm, der durchs Bild zieht.
export const fishes = (cls = "") => svgEl([[0, 12, 1], [34, 2, 0.8], [40, 26, 0.9], [74, 13, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M4 8q9-10 22-1l8-6v14l-8-6Q13 18 4 8z"/><circle cx="11" cy="7" r="1.500" fill="#0d2127"/></g>`).join(""), "0 0 108 44", null, `fishes ${cls}`);

// Seegrund: Pflanzen wiegen sich, dazwischen Petoskey-Steine, wie man sie am Ufer in Michigan findet.
const weed = (x, hgt, c, i) => `<path class="weed" style="--w:-${i * 0.7}s;transform-origin:${x}px 150px" d="M${x} 150q-14-${hgt * 0.3} 0-${hgt * 0.5}t0-${hgt * 0.5}q9 ${hgt * 0.25} 5 ${hgt * 0.5}t3 ${hgt * 0.5}z" fill="${c}"/>`;
const stone = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 14q-6-26 22-30 34-3 38 18 1 14-20 15h-24q-14 0-16-3z" fill="#7d9a99"/><g fill="none" stroke="#c9dad5" stroke-width="2"><path d="M-14-8l8-4 8 4v8l-8 4-8-4zM2-8l8-4 8 4v8l-8 4-8-4zM-6 4v8M10 4v8M-22-4l8-4M26-2l-8-6"/></g><g fill="#3d5b5c"><circle cx="-6" cy="-4" r="2"/><circle cx="10" cy="-4" r="2"/></g></g>`;
export const seabed = () => svgEl(`${[[24, 90, "#1f9d74"], [44, 60, "#157a5d"], [330, 110, "#1f9d74"], [352, 74, "#2bb48a"], [372, 92, "#157a5d"], [210, 54, "#157a5d"]].map(([x, y, c], i) => weed(x, y, c, i)).join("")}
  <path d="M0 132q60-22 130-8t140-4 130 4v40H0z" fill="#d8b878"/><path d="M0 146q90-14 200-4t200-2v24H0z" fill="#c39c58"/>${stone(96, 130, 0.9)}${stone(146, 140, 0.6)}${stone(286, 136, 0.75)}`, "0 0 400 160", null, "seabed");

/* ---------- Szene am See ---------- */

export function seasonOf(month) { // 1–12
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "fall";
}
// Wie draußen: Morgen, Tag, Abendrot, Nacht. Im Winter wird es früher dunkel.
const LIGHT = { winter: [7, 9, 16, 18], spring: [6, 8, 18, 20], summer: [5, 7, 20, 22], fall: [6, 8, 17, 19] };
export function phaseOf(hour, season) {
  const [dawn, day, dusk, night] = LIGHT[season];
  return hour < dawn || hour >= night ? "night" : hour < day ? "dawn" : hour < dusk ? "day" : "dusk";
}
export function skyNow(now = new Date()) {
  const season = seasonOf(now.getMonth() + 1);
  return { season, phase: phaseOf(now.getHours(), season) };
}

const LAND = {
  winter: { far: "#cfe9ec", near: "#ffffff", tree: "#17705c", tree2: "#1f8a70", cap: "#ffffff" },
  spring: { far: "#a5dfa0", near: "#7fcf83", tree: "#1f9d74", tree2: "#ff9fb0" },
  summer: { far: "#74cf9b", near: "#3fb981", tree: "#12805f", tree2: "#1f9d74" },
  fall: { far: "#ffc773", near: "#ff9d4d", tree: "#e2512f", tree2: "#ffb92e" },
};
const pine = (x, y, s, c, cap) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v10h-6z" fill="#6b3f2a"/><path d="M0-58-20-24h9L-24 0h48L11-24h9z" fill="${c}"/>${cap ? `<path d="M0-58-10-41q5 5 10 0t10 0zM-14-17q7 6 14 0t14 0l-4-7h-20z" fill="${cap}"/>` : ""}</g>`;
const roundTree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3-20h6v30h-6z" fill="#6b3f2a"/><circle cy="-36" r="23" fill="${c}"/><path d="M-10-42a14 14 0 0 1 14-8" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
const cloud = (cls, w) => svgEl(`<path d="M22 44a15 15 0 0 1-2-30 22 22 0 0 1 42-4 17 17 0 0 1 24 12 12 12 0 0 1 2 22z" fill="#fff"/>`, "0 0 104 46", null, `cloud ${cls}`, `style="width:${w}px"`);

function shore(season, goalReached) {
  const p = LAND[season], tree = season === "winter" || season === "summer" ? pine : roundTree;
  return svgEl(`
    <path d="M0 74q70-44 160-20t240-22v90H0z" fill="${p.far}"/>
    <path d="M0 92q50-40 118-22 44 12 74 44H0z" fill="${p.near}"/>
    ${tree(22, 74, 0.8, p.tree, p.cap)}${tree(56, 66, 1.05, p.tree2, p.cap)}${tree(96, 72, 0.78, p.tree, p.cap)}${tree(128, 82, 0.55, p.tree2, p.cap)}
    <path d="M296 114q16-28 56-28t60 28z" fill="${p.near}"/>
    ${goalReached ? '<path class="beam" d="M350 6-60-70v150z" fill="#ffe27a"/>' : ""}
    <path d="M336 92l6-76h18l6 76z" fill="#fff"/><path d="M340.500 35h21l1.500 18h-24zM337.500 72h27l1.500 20h-30z" fill="#e3243b"/>
    <path d="M334 12h34v6h-34z" fill="#0d2127"/><path d="M342-6h18v18h-18z" fill="${goalReached ? "#ffc531" : "#e8f3f1"}" stroke="#0d2127" stroke-width="3"/><path d="M338-6q13-16 26 0z" fill="#e3243b"/>`, "0 -30 400 146", null, "shore");
}

// Boje: leuchtet, wenn etwas geschafft ist.
export const buoy = (lit, cls = "") => svgEl(`
  ${lit ? '<circle class="halo" cx="22" cy="11" r="11" fill="#ffe27a"/>' : ""}
  <path d="M13 18h18l5 24H8z" fill="${lit ? "#e3243b" : "#8fa9aa"}"/><path d="M11 28h22l2 7H9z" fill="#fff"/>
  <path d="M4 40h36q-3 12-18 12T4 40z" fill="#0d2127"/><path d="M19.500 13h5v6h-5z" fill="#0d2127"/><circle class="lamp" cx="22" cy="10" r="6.500" fill="${lit ? "#ffc531" : "#dfe9e7"}" stroke="#0d2127" stroke-width="2.600"/>`, "0 0 44 54", null, `buoy${lit ? " lit" : ""} ${cls}`);

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const SPOTS = [[8, 34], [20, 60], [34, 40], [47, 66], [58, 42], [70, 58], [86, 46], [92, 70], [14, 84], [40, 88]];

// Die Oberfläche des Sees: Himmel wie draußen, Ufer, Wasser. Davor schwimmt Lou oder ein Kanu.
export function lakeScene({ season = "winter", phase = "day", days = null, today = -1, goalReached = false, swimmer, label }) {
  const night = phase === "night";
  const spots = (cls, n) => h("div", { class: cls }, SPOTS.slice(0, n).map(([x, y], i) => h("i", { style: `left:${x}%;top:${y}%;--w:-${(i * 1.7).toFixed(1)}s` })));
  return h("div", { class: `surface ${phase} ${season}`, role: label ? "img" : null, "aria-label": label },
    h("div", { class: "orb" }), night && spots("stars", 10),
    !night && [cloud("c1", 92), cloud("c2", 58)],
    shore(season, goalReached),
    season === "winter" ? spots("snow", 10) : season === "fall" ? spots("leaves", 5) : null,
    wave("w-back"), swimmer, wave("w-front"),
    days && h("div", { class: "week", "aria-hidden": "true" }, DAYS.map((d, i) => h("span", { class: i === today ? "today" : "", style: `--i:${i}` }, buoy(!!days[i], i === today ? "today" : ""), d))));
}

/* ---------- Figuren ---------- */

// Augen blinzeln, der Mund bewegt sich beim Sprechen (siehe „alive“ und „talking“ im CSS).
const mouthOf = (y = 60, dark = "#7a1f2b") => `<path class="mouth" d="M39 ${y}q9 2.500 18 0-1 9-9 9t-9-9z" fill="${dark}"/><path class="mouth" d="M41 ${y + 0.7}q7 1.700 14 0l-.6 2.300q-6.500 1.300-12.800 0z" fill="#fff"/><g class="mouth-open"><path d="M38.500 ${y - 1}q9.500 2 19 0 0 14-9.500 14t-9.500-14z" fill="${dark}"/><path d="M42 ${y + 8}q6-4 12 0-2 4.500-6 4.500t-6-4.500z" fill="#ff8c7a"/></g>`;
const face = ({ skin, shade, brow = "#5a2f1c", glasses = "", mouth = mouthOf() }) => `
  <path d="M39 62h18v20q-9 9-18 0z" fill="${shade}"/><circle cx="26.500" cy="49" r="5" fill="${skin}"/><circle cx="69.500" cy="49" r="5" fill="${skin}"/>
  <path d="M27 42q0-21 21-21t21 21v8q0 22-21 22T27 50z" fill="${skin}"/>
  <circle cx="34.500" cy="57" r="4.600" fill="#ff7052" opacity=".45"/><circle cx="61.500" cy="57" r="4.600" fill="#ff7052" opacity=".45"/>
  <g class="eyes"><ellipse cx="39.500" cy="47.500" rx="3" ry="3.700" fill="#0d2127"/><ellipse cx="56.500" cy="47.500" rx="3" ry="3.700" fill="#0d2127"/><circle cx="40.600" cy="46" r="1.100" fill="#fff"/><circle cx="57.600" cy="46" r="1.100" fill="#fff"/></g>
  <path d="M35 39.500q4.500-3.500 9 0M52 39.500q4.500-3.500 9 0" stroke="${brow}" stroke-width="2.800" fill="none" stroke-linecap="round"/>
  <path d="M46.500 54q1.500 1.500 3 0" stroke="${shade}" stroke-width="2.400" fill="none" stroke-linecap="round"/>${mouth}${glasses}`;
const body = (c, extra = "") => `<path d="M6 110q0-34 42-34t42 34z" fill="${c}"/>${extra}`;
const stripes = (c) => `<g stroke="${c}" stroke-width="4.500" fill="none"><path d="M17 88q31-9 62 0M10 97q38-9 76 0M7 106q41-9 82 0"/></g>`;

const PEOPLE = {
  lily: { bg: "#ffc531", art: `<path d="M22 42q-18-2-17 18 1 12 9 15 9-4 10-16zM74 42q18-2 17 18-1 12-9 15-9-4-10-16z" fill="#7b3b1f"/>${body("#ff7052", '<g fill="#fff"><circle cx="24" cy="94" r="3"/><circle cx="38" cy="86" r="3"/><circle cx="58" cy="86" r="3"/><circle cx="72" cy="94" r="3"/><circle cx="48" cy="97" r="3"/></g>')}${face({ skin: "#ffd3b0", shade: "#f2b48c" })}<path d="M24 47Q20 15 48 15t24 32q-4-12-13-16-3 6-15 6-9 0-13-2-5 4-7 12z" fill="#7b3b1f"/><circle cx="22" cy="43" r="5.500" fill="#2bb3c0"/><circle cx="74" cy="43" r="5.500" fill="#2bb3c0"/>` },
  ben: { bg: "#6fd9aa", art: `${body("#fff", stripes("#0b6875"))}${face({ skin: "#ffd9b8", shade: "#f4bd93", brow: "#b06d1f" })}<path d="M24 46q-4-32 25-31 29 0 23 31-3-9-8-13-6 5-12 2-6 4-12 1-5 4-9 0-5 4-7 10z" fill="#ff9d2e"/><path d="M42 17q0-11 12-10-5 4-3 10z" fill="#ff9d2e"/>` },
  emily: { bg: "#9fe0e6", art: `<path d="M22 46q-2-32 26-32t26 32q1 24 9 36-10 7-35 7t-35-7q8-12 9-36z" fill="#c4491d"/>${body("#0b6875")}${face({ skin: "#ffd3b0", shade: "#f2b48c", brow: "#8f3010" })}<path d="M24 50q-4-34 24-35 28 1 24 35-3-15-15-20-8 11-33 20z" fill="#c4491d"/>` },
  waitress: { bg: "#ffb09c", art: `<circle cx="48" cy="11" r="11" fill="#1d1a22"/>${body("#e3243b", '<path d="M34 78h28l5 32H29z" fill="#fff"/>')}${face({ skin: "#eebc8d", shade: "#d79b69", brow: "#1d1a22" })}<path d="M24 48q-3-33 24-33t24 33q-6-16-24-16t-24 16z" fill="#1d1a22"/><path d="M25 38q23-13 46 0l1 6q-24-13-48 0z" fill="#e3243b"/>` },
  cashier: { bg: "#b49cff", art: `${body("#ffc531", '<path d="M38 80h20v30H38z" fill="#0d2127"/>')}${face({ skin: "#94593a", shade: "#764229", brow: "#1a100c", mouth: "" })}<path d="M25 44q-2-28 23-28t23 28q-4-11-9-13-14-4-28 0-5 2-9 13z" fill="#1a100c"/><path d="M26 50q1 23 22 23t22-23q-3 9-9 8-13-4-26 0-6 1-9-8z" fill="#1a100c"/>${mouthOf(60, "#3a0d10")}` },
  doctor: { bg: "#6fd9aa", art: `<path d="M22 48q-2-33 26-33t26 33q1 22-4 34H26q-5-12-4-34z" fill="#1d1a22"/>${body("#fff", '<path d="M38 79l10 16 10-16z" fill="#2bb3c0"/><path d="M31 82q-1 18 9 18M65 82q1 12-5 15" stroke="#0d2127" stroke-width="3" fill="none"/><circle cx="42" cy="100" r="3.600" fill="#0d2127"/>')}${face({ skin: "#cf9262", shade: "#ae7244", brow: "#1d1a22" })}<path d="M24 49q-2-33 24-33t24 33q-4-15-19-20-6 10-29 20z" fill="#1d1a22"/>` },
  neighbor: { bg: "#ffd873", art: `<g fill="#e4e8e6"><circle cx="24" cy="46" r="10"/><circle cx="72" cy="46" r="10"/><circle cx="25" cy="60" r="8"/><circle cx="71" cy="60" r="8"/></g>${body("#8a6bf0", '<path d="M36 78q12 10 24 0l3 5q-15 13-30 0z" fill="#fff"/>')}${face({ skin: "#ffd8bd", shade: "#f0b896", brow: "#a9b3b3", glasses: '<g fill="none" stroke="#e3243b" stroke-width="2.800"><circle cx="39.500" cy="48" r="8"/><circle cx="56.500" cy="48" r="8"/></g>' })}<path d="M8 33q40-12 80 0-3 8-40 8T8 33z" fill="#ffc531"/><path d="M26 32Q26 8 48 8t22 24q-22-7-44 0z" fill="#ffc531"/><path d="M26 27q22-6 44 0v6q-22-6-44 0z" fill="#e3243b"/>` },
  agent: { bg: "#ff9d86", art: `<path d="M23 44q-2-30 25-30t25 30q0 14-5 20H28q-5-6-5-20z" fill="#d9a441"/>${body("#0d2127", '<path d="M37 78l11 14 11-14z" fill="#fff"/><path d="M41 82q7 6 14 0l5 12-12 5-12-5z" fill="#2bb3c0"/>')}${face({ skin: "#ffd8bd", shade: "#f0b896", brow: "#a8761f" })}<path d="M25 46q-1-28 23-28t23 28q-6-15-17-17-12 9-29 17z" fill="#d9a441"/><path d="M34 17q14-9 28 0l-2 7q-12-6-24 0z" fill="#0d2127"/>` },
  hotel: { bg: "#ffd873", art: `${body("#7a2e3a", '<path d="M36 77l12 17 12-17z" fill="#fff"/><path d="M42 84l6 4 6-4v9l-6-4-6 4z" fill="#0d2127"/>')}${face({ skin: "#e9b88d", shade: "#cf9666", brow: "#33211a" })}<path d="M24 44q-1-30 24-30 27 0 24 30-2-7-6-12-8 4-22 1-12-1-14 3-4 3-6 8z" fill="#33211a"/>` },
  officer: { bg: "#a9c8f2", art: `${body("#1d3557", '<path d="M38 77l10 12 10-12z" fill="#13263f"/><path d="M62 90l7 2-1 8-6 4-6-4-1-8z" fill="#ffc531"/>')}${face({ skin: "#b57a4c", shade: "#965f35", brow: "#1a100c" })}<path d="M26 45q-1-10 2-15h40q3 5 2 15-3-6-5-9H31q-3 3-5 9z" fill="#1a100c"/><path d="M20 27q4-18 28-18t28 18q-8 6-28 6t-28-6z" fill="#13263f"/><path d="M27 29q21 8 42 0l2 6q-23 8-46 0z" fill="#0d2127"/><circle cx="48" cy="20" r="4.500" fill="#ffc531"/>` },
  reception: { bg: "#c9e88f", art: `<path d="M20 50q-4-36 28-36t28 36q1 14-4 22H24q-5-8-4-22z" fill="#2a1712"/>${body("#8264ec", '<path d="M36 77q12 12 24 0l3 4q-15 15-30 0z" fill="#fff"/>')}${face({ skin: "#7d4a2f", shade: "#5f3520", brow: "#1a100c" })}<path d="M24 50q-3-33 24-33t24 33q-3-17-12-21-12 4-24 0-9 4-12 21z" fill="#2a1712"/><path d="M71 44q4 14-10 19" stroke="#0d2127" stroke-width="3" fill="none"/><circle cx="60" cy="63" r="3.500" fill="#0d2127"/>` },
};
const person = (id) => PEOPLE[id] ?? PEOPLE.lily;
export const personaColor = (id) => person(id).bg;

export function portrait(id, label) {
  const p = person(id), clip = `c-${id}-${clipCount++}`;
  return svgEl(`<clipPath id="${clip}"><circle cx="48" cy="48" r="48"/></clipPath><g clip-path="url(#${clip})"><rect width="96" height="96" fill="${p.bg}"/><g class="alive">${p.art}</g></g>`, "0 0 96 96", label, "portrait");
}
// Dieselbe Figur ohne Rahmen, für die Bühne und das Kanu.
export const figure = (id) => svgEl(`<g class="alive">${person(id).art}</g>`, "0 -4 96 108", null, "figure");

// Alle zusammen im Kanu.
export function canoe(ids = ["lily", "ben", "emily", "neighbor"]) {
  return svgEl(`${ids.map((id, i) => `<g transform="translate(${26 + i * 60} ${id === "lily" || id === "ben" ? 14 : 2}) scale(.78)"><g class="alive" style="--w:-${i * 1.3}s">${person(id).art}</g></g>`).join("")}
    <path d="M4 58q20 16 146 16t146-16q0 46-34 50H38Q4 104 4 58z" fill="#e3243b"/><path d="M4 58q20 16 146 16t146-16q0 8-1 13-22 14-145 14T5 71z" fill="#ff7052"/><path d="M60 92h180" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 12"/>`, "0 -8 300 118", null, "canoe");
}
export const canoeScene = () => lakeScene({ ...skyNow(), swimmer: h("div", { class: "swimmer wide" }, canoe()) });

/* ---------- Kleine Motive ---------- */

const small = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${PEOPLE[id].art}</g>`;
const MOTIFS = {
  ...WORD_MOTIFS,
  family: ["#c9def0", small("emily", 22, -4, 0.62) + small("neighbor", 44, 6, 0.6) + small("lily", -4, 34, 0.62) + small("ben", 34, 38, 0.6)],
  grammar: ["#1f3f5c", `<circle cx="48" cy="50" r="34" fill="#ffd766" opacity=".3"/><path d="M45 74h6v22h-6z" fill="#3a2b22"/><path d="M28 32h40l-7 42H35z" fill="#ffcf3f" stroke="#3a2b22" stroke-width="4" stroke-linejoin="round"/><path d="M24 32 48 14l24 18z" fill="#3a2b22"/><path d="M48 44q9 10 6 17-6 7-12 0-3-7 6-17z" fill="#fff6d8"/>`],
  // Bereich „Sprechen“
  phrases: ["#cfe6f3", `<path d="M14 22h44a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H34L20 70V58h-6a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill="#1f5f8b"/><path d="M16 34h38M16 46h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M48 44h34a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-4v10L66 76H48a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8z" fill="#ffcf5c"/><path d="M52 60h26" stroke="#7a4a12" stroke-width="5" stroke-linecap="round"/>`],
  roleplay: ["#f9d2cc", `<path d="M20 40h42v26a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14z" fill="#fff"/><path d="M62 46h7a9 9 0 0 1 0 18h-7" fill="none" stroke="#fff" stroke-width="7"/><path d="M20 48h42v8H20z" fill="#c8323c"/><path d="M32 32q-6-7 0-14M46 32q-6-7 0-14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="44" cy="84" rx="34" ry="5" fill="#e6aaa2"/>`],
  chat: ["#ffe2a1", small("lily", -8, 14, 0.82) + small("ben", 32, 22, 0.78)],
  stories: ["#d5cdee", `<path d="M48 30Q30 18 8 24v50q22-6 40 6 18-12 40-6V24q-22-6-40 6z" fill="#fff"/><path d="M48 30v50" stroke="#b6a9dd" stroke-width="3"/><path d="M27 36a13 13 0 1 0 12 17 11 11 0 0 1-12-17z" fill="#ffcf5c"/><circle cx="66" cy="42" r="2.500" fill="#6b56a8"/><circle cx="76" cy="54" r="2" fill="#6b56a8"/><path d="M58 70q12-14 26-4v4q-12-4-26 4z" fill="#3b8a5f"/>`],
  pronunciation: ["#f7c5cf", `<path d="M10 48q18-26 30-18 8 5 16 0 12-8 30 18-14 28-38 28T10 48z" fill="#c8323c"/><path d="M20 49q28-14 56 0-10 16-28 16T20 49z" fill="#6d1620"/><path d="M27 47q21-10 42 0l-3 5q-18-7-36 0z" fill="#fff"/><path d="M35 62q13-10 26 0-13 6-26 0z" fill="#f08a96"/>`],
  mine: ["#cdebd3", `<rect x="22" y="14" width="54" height="68" rx="6" fill="#2e7d5b"/><rect x="30" y="14" width="46" height="68" rx="4" fill="#fff"/><path d="M53 58q-16-10-16-19 0-7 7-7 6 0 9 6 3-6 9-6 7 0 7 7 0 9-16 19z" fill="#c8323c"/><path d="M40 70h26" stroke="#b9cfc2" stroke-width="4" stroke-linecap="round"/>`],
  // Startseite
  call: ["#cfe6f3", `<rect x="24" y="6" width="48" height="84" rx="9" fill="#23323d"/><rect x="28" y="14" width="40" height="64" rx="3" fill="#ffd98a"/><g transform="translate(28 34) scale(.417)">${PEOPLE.lily.art}</g><path d="M28 74h40v4H28z" fill="#ffd98a"/><circle cx="48" cy="84" r="3" fill="#5d7180"/>`],
  howto: ["#ffe2a1", `<path d="M18 16h60a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H46L30 82V68H18a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8z" fill="#fff"/><path d="M39 34q1-9 10-9 9 1 9 9 0 5-6 8-3 2-3 6" fill="none" stroke="#1f5f8b" stroke-width="6" stroke-linecap="round"/><circle cx="49" cy="57" r="3.800" fill="#1f5f8b"/>`],
  stats: ["#cdebd3", `<path d="M0 74q24-8 48 0t48 0v22H0z" fill="#2f8bb5"/><path d="M36 78l4-46h16l4 46z" fill="#c8323c"/><path d="M38 52h20l1 12H37z" fill="#fff6ea"/><path d="M34 28h28v5H34z" fill="#23323d"/><path d="M40 14h16v14H40z" fill="#ffd766" stroke="#23323d" stroke-width="2.200"/><path d="M37 14q11-13 22 0z" fill="#a32630"/><path d="M37 21 4 12v18zM59 21l33-9v18z" fill="#ffe08a"/>`],
  // Geschichten
  s01: ["#ffe2a1", `<path d="M24 78q-4-30 24-32 28 2 24 32z" fill="#8d9aa5"/><path d="M28 28l4-16 12 9h8l12-9 4 16q2 24-20 24T28 28z" fill="#a4b0ba"/><circle cx="41" cy="33" r="2.600" fill="#23323d"/><circle cx="55" cy="33" r="2.600" fill="#23323d"/><path d="M48 38l-3 3h6z" fill="#e9546b"/><path d="M72 74q16-4 10-20" stroke="#8d9aa5" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="20" cy="72" r="9" fill="#c8323c"/>`],
  s02: ["#cdebd3", `<path d="M20 78V56q0-18 18-18h4V24q0-10 12-10h16q10 0 10 9t-10 9H58v20q10 0 14 10 8-2 14-12 2 20-14 24v4H60V68H42v10z" fill="#3b9a68"/><circle cx="62" cy="22" r="2.600" fill="#23323d"/><path d="M40 34l-8 2 4-8zM36 42l-9 0 6-7zM28 50l-9-3 8-5z" fill="#ffcf5c"/>`],
  s03: ["#bfdff0", `<circle cx="48" cy="62" r="22" fill="#fff"/><circle cx="48" cy="32" r="15" fill="#fff"/><path d="M36 20h24v-4H54V6H42v10h-6z" fill="#23323d"/><circle cx="43" cy="30" r="2" fill="#23323d"/><circle cx="53" cy="30" r="2" fill="#23323d"/><path d="M48 34l13 3-13 2z" fill="#e8792f"/><path d="M34 43h28v6H34z" fill="#c8323c"/><circle cx="48" cy="60" r="2" fill="#23323d"/><circle cx="48" cy="70" r="2" fill="#23323d"/>`],
  s04: ["#a9d8ea", `<path d="M0 66q12-7 24 0t24 0 24 0 24 0v30H0z" fill="#2f8bb5"/><path d="M22 54q22 8 30-6-4-22 13-22 15 0 15 13 0 8-6 11 4 20-22 20-26 0-30-16z" fill="#ffd34d"/><path d="M79 36l12 4-12 5z" fill="#e8792f"/><circle cx="68" cy="36" r="2.600" fill="#23323d"/><path d="M36 56q12 8 22-2" stroke="#e0a92a" stroke-width="3" fill="none" stroke-linecap="round"/>`],
  s05: ["#f9d2cc", `<rect x="14" y="18" width="62" height="60" rx="3" fill="#fff" transform="rotate(-5 45 48)"/><circle cx="32" cy="36" r="8" fill="#ffcf5c"/><path d="M46 66V50l11-9 11 9v16z" fill="#c8323c"/><path d="M22 68h46" stroke="#3b8a5f" stroke-width="5" stroke-linecap="round"/><path d="M70 82l16-34 7 3-16 34-8 5z" fill="#1f5f8b"/>`],
  s06: ["#2c4a6b", `<path d="M66 12a15 15 0 1 0 14 20 12 12 0 0 1-14-20z" fill="#ffe08a"/><circle cx="30" cy="34" r="8" fill="#8a5b39"/><circle cx="60" cy="34" r="8" fill="#8a5b39"/><circle cx="45" cy="48" r="23" fill="#a06d45"/><ellipse cx="45" cy="56" rx="11" ry="8" fill="#e3c19c"/><path d="M41 52h8l-4 5z" fill="#23323d"/><path d="M31 45q4 4 8 0M51 45q4 4 8 0" stroke="#23323d" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M6 80q42-16 84 0v16H6z" fill="#fff"/>`],
  s07: ["#bfe3f0", `<path d="M48 12q22 0 22 24 0 20-22 28-22-8-22-28 0-24 22-24z" fill="#c8323c"/><path d="M36 24q4-7 11-7" stroke="#f3a0a0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M48 64l-4 5h8zM48 69q-8 8 0 14t-2 10" fill="#c8323c" stroke="#7a4a2b" stroke-width="2"/>`],
  s08: ["#dcebf4", `<path d="M30 40q0-24 18-24t18 24l1 6q12-10 15-2 2 6-13 20l-3 6H31z" fill="#ee7f9b"/><path d="M28 68h40v14H28z" fill="#fff" stroke="#d0dbe2" stroke-width="2"/><path d="M34 50l6-5 6 5 6-5 6 5" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="24" r="3" fill="#fff"/><circle cx="80" cy="20" r="3" fill="#fff"/>`],
  s09: ["#fbd9a5", `<path d="M10 66q0-6 6-6h64q6 0 6 6l-10 14H20z" fill="#8a5b39"/><path d="M14 60q6-26 34-26t34 26z" fill="#e8893a"/><path d="M30 58l10-20M48 58V35M66 58L56 38" stroke="#c56a22" stroke-width="4"/><path d="M36 28q-5-6 0-12M52 26q-5-6 0-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`],
  s10: ["#e6d6b2", `<path d="M66 80q24-8 20-36-4-22-22-16 12 10 2 24z" fill="#b9582c"/><path d="M34 80q-4-24 14-30 22 4 20 30z" fill="#cf6f3a"/><circle cx="40" cy="38" r="14" fill="#cf6f3a"/><path d="M42 26l4-12 7 12z" fill="#cf6f3a"/><circle cx="36" cy="36" r="2.600" fill="#23323d"/><circle cx="26" cy="41" r="2.400" fill="#23323d"/><path d="M22 62q8-10 16 0-2 12-8 12t-8-12z" fill="#8a5b39"/><path d="M20 62q10-8 20 0z" fill="#5d4332"/>`],
  s11: ["#ffe2a1", `<circle cx="70" cy="24" r="12" fill="#f5a63b"/><path d="M0 50h96v46H0z" fill="#2f8bb5"/><path d="M0 72q40-14 96 0v24H0z" fill="#eed9a4"/><path d="M24 78V56h8v-8h8v8h10v-8h8v8h8v22z" fill="#d9b163"/><path d="M45 48V34l12 5-12 5" fill="#c8323c" stroke="#7a4a2b" stroke-width="2"/>`],
  s12: ["#cdebd3", `<path d="M12 58h72v10a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10z" fill="#e0a45a"/><path d="M12 58q0-16 36-16t36 16z" fill="#f4d08d"/><g fill="#c8323c"><path d="M26 52q6-8 12 0zM42 49q6-8 12 0zM58 52q6-8 12 0z"/></g><path d="M48 32q-11-2-10-12 4-6 10-2 6-4 10 2 1 10-10 12z" fill="#c8323c"/><path d="M48 18q0-7 5-9" stroke="#5d4332" stroke-width="2.600" fill="none"/>`],
};

// Eine Farbwelt für alle Motive: ältere Zeichnungen werden beim Zeichnen umgefärbt.
const RECOLOR = Object.fromEntries(Object.entries({
  "#a5e6ea": "#cfe6f3 #bfdff0 #a9d8ea #bfe3f0 #dcebf4 #c4e6e2 #c9def0", "#a4ecc9": "#cdebd3 #bfe3c4", "#ffd873": "#ffe2a1 #fff0cf #fbd9a5 #e6d6b2",
  "#ffb09c": "#f9d2cc #f7c5cf", "#cdbdff": "#d5cdee", "#0d2127": "#23323d", "#e3243b": "#c8323c", "#b3172b": "#9f2630 #a32630", "#0b6875": "#1f5f8b", "#084e59": "#184d72",
  "#2bb3c0": "#2f8bb5 #3f87ad", "#8fdde4": "#79bfd8 #bcdcec", "#ffc531": "#ffcf5c #ffd766 #ffcf3f #ffd34d", "#1f9d74": "#3b8a5f #3b9a68 #2e7d5b", "#7fcf83": "#8abb70", "#a5623a": "#8a5b39", "#8a6bf0": "#8a6fb0 #6b56a8",
}).flatMap(([to, from]) => from.split(" ").map((f) => [f, to])));
const recolor = (t) => t.replace(/#[0-9a-f]{6}/g, (c) => RECOLOR[c] ?? c);

export const motifColor = (id) => recolor((MOTIFS[id] ?? MOTIFS[SHARED[id]])[0]);
// Mit Grund (`plate`) steht ein Motiv für sich, ohne liegt es direkt auf einer farbigen Kachel.
export function motif(id, { plate = true } = {}) {
  const [color, art] = MOTIFS[id] ?? MOTIFS[SHARED[id]];
  const clip = `m-${id}-${clipCount++}`;
  return svgEl(`<clipPath id="${clip}"><rect width="96" height="96" rx="${plate ? 26 : 0}"/></clipPath><g clip-path="url(#${clip})">${plate ? `<rect width="96" height="96" fill="${recolor(color)}"/>` : ""}${recolor(art)}</g>`, "0 0 96 96", null, "motif");
}

// Flaschenpost für die Mission der Woche.
export const bottle = () => svgEl(`<path d="M30 6h20v18q14 8 14 26v48q0 12-12 12H28q-12 0-12-12V50q0-18 14-26z" fill="#8fdde4" opacity=".55"/><path d="M30 6h20v18q14 8 14 26v48q0 12-12 12H28q-12 0-12-12V50q0-18 14-26z" fill="none" stroke="#0d2127" stroke-width="4"/><path d="M31 0h18v10H31z" fill="#a5623a" stroke="#0d2127" stroke-width="3"/><path d="M27 52h26v44H27z" fill="#fff"/><path d="M32 62h16M32 71h16M32 80h10" stroke="#0d2127" stroke-width="3" stroke-linecap="round"/><path d="M24 56v28" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, "0 -2 80 114", null, "bottle");

// Lou auf dem Wasser, bereit für Kopfbereiche und Szenen.
export const swimmingLou = (opts) => h("div", { class: "swimmer" }, lou(opts));
