// Gemalte Bilder der App als SVG: Seeszene, Porträts, kleine Motive. Nur eigene, feste Inhalte.
import { WORD_MOTIFS, SHARED } from "./motifs.js";

const svgEl = (markup, viewBox, label, cls) => {
  const box = document.createElement("div");
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} class="${cls}">${markup}</svg>`;
  return box.firstElementChild;
};

let clipCount = 0; // eindeutige Ids für Ausschnitte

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
const GLOW = { dawn: ["#d3e4f3", "#ffd2b8"], dusk: ["#a9b9e2", "#ffb48a"] };

const LAND = {
  winter: { sky: "#bcdcec", glow: "#e6f2f6", dune: "#f4f8f9", dune2: "#dfeaf0", tree: "#2d6656", tree2: "#3f7d69", cap: "#ffffff", lake: "#3f87ad", wave: "#7db4cf" },
  spring: { sky: "#a9dbea", glow: "#fbe9d7", dune: "#a7cb83", dune2: "#8abb70", tree: "#3b8a5f", tree2: "#f0a9b8", cap: null, lake: "#2f8bb5", wave: "#79bfd8" },
  summer: { sky: "#8fd0ea", glow: "#fff0c2", dune: "#eed9a4", dune2: "#7db66b", tree: "#2c7a55", tree2: "#3f9566", cap: null, lake: "#1f7fae", wave: "#69b8d8" },
  fall: { sky: "#b9d6df", glow: "#fde2b8", dune: "#d9b777", dune2: "#c08a45", tree: "#c9542f", tree2: "#e39a35", cap: null, lake: "#2f7596", wave: "#74a9c0" },
};
const NIGHT = {
  winter: { sky: "#16304a", glow: "#27506f", dune: "#a9c3d4", dune2: "#7f9fb6", tree: "#173f3b", tree2: "#1f5049", cap: "#dbe8f0", lake: "#173f5c", wave: "#35688a" },
  spring: { sky: "#182f4d", glow: "#3a5478", dune: "#47704f", dune2: "#375d47", tree: "#1d4a3c", tree2: "#8a5a70", cap: null, lake: "#164262", wave: "#356a8c" },
  summer: { sky: "#1a3353", glow: "#46608a", dune: "#7d7a63", dune2: "#345c47", tree: "#184437", tree2: "#215544", cap: null, lake: "#154465", wave: "#34708f" },
  fall: { sky: "#1c2f4b", glow: "#4b5576", dune: "#76633f", dune2: "#5f4a33", tree: "#6b3226", tree2: "#7d5326", cap: null, lake: "#173d59", wave: "#37637f" },
};

const pine = (x, y, s, c, cap) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0h4v8h-4z" fill="#5d4332"/><path d="M0-42-13-20h6L-16-6h8L-18 4h36L8-6h8L7-20h6z" fill="${c}"/>${cap ? `<path d="M0-42-7-30q3 3 7 0t7 0zM-13-7q6 4 12 0t13 0l-4-6q-8 5-16 0z" fill="${cap}"/>` : ""}</g>`;
const leafTree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2-8h4V8h-4z" fill="#5d4332"/><path d="M0-40c12 0 18 9 16 17 6 5 3 17-8 17H-9c-11 0-14-11-8-17-2-9 5-17 17-17z" fill="${c}"/></g>`;
const cloud = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-8 0-11-10-3-13 0-10 14-13 18-5 7-5 16 0 14 8 8 1 7 10 0 10z" fill="${c}"/>`;

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export function lakeScene({ season = "winter", phase = "day", days = [], today = -1, goalReached = false, people = null, deep = false, label }) {
  const night = phase === "night";
  const p = (night ? NIGHT : LAND)[season];
  const id = `s-${clipCount++}`;
  const tree = season === "winter" || season === "summer" ? pine : leafTree;
  const stars = [[22, 104], [58, 122], [128, 102], [166, 118], [204, 106], [240, 124], [284, 104], [378, 112], [150, 130]];
  const sky = night
    ? stars.map(([x, y], i) => `<circle class="star" style="animation-delay:-${i * 0.7}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 2}" fill="#fdf3cf"/>`).join("") + `<path d="M84 78a20 20 0 1 0 17 27 16 16 0 0 1-17-27z" fill="#fbeebf"/>`
    : `<circle class="sun" cx="86" cy="${phase === "day" ? 98 : 112}" r="22" fill="${season === "winter" ? "#fff6d8" : "#ffd766"}"/>` + `<g class="drift">${cloud(150, 92, 1, "#ffffff")}</g><g class="drift slow">${cloud(222, 118, 0.7, "#ffffff")}</g>`;
  const flakes = season === "winter" ? [[30, 130], [70, 150], [118, 128], [168, 146], [212, 78], [256, 134], [300, 112], [36, 84], [272, 84], [382, 134], [140, 160]].map(([x, y], i) => `<circle class="flake" style="animation-delay:-${(i * 1.9).toFixed(1)}s;animation-duration:${7 + (i % 4) * 1.5}s" cx="${x}" cy="${104 + (y % 5) * 5}" r="${1.4 + (i % 3) * 0.5}" fill="#fff" opacity=".9"/>`).join("") : "";
  const extra = {
    winter: `<g transform="translate(47.5 182) scale(.92)"><circle cy="6" r="13" fill="#fff"/><circle cy="-12" r="9" fill="#fff"/><path d="M-1-12l10 2-10 2z" fill="#e8792f"/><circle cx="-3" cy="-15" r="1.3" fill="#23323d"/><circle cx="3" cy="-15" r="1.3" fill="#23323d"/><path d="M-9-6h18v4H-9z" fill="#c8323c"/><path d="M6-4h4v11H6z" fill="#c8323c"/></g>`,
    spring: [[30, 182], [44, 188], [62, 180], [84, 188], [98, 182]].map(([x, y], i) => `<path d="M${x} ${y}v8" stroke="#3b8a5f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.6" fill="${["#e9546b", "#ffd766", "#fff"][i % 3]}"/>`).join(""),
    summer: `<g transform="translate(219 176)"><g class="bob"><path d="M-22 0h44l-8 10h-28z" fill="#c8323c"/><path d="M-1-42v40h3v-40z" fill="#6b4a35"/><path d="M4-40 26-6H4z" fill="#fff"/><path d="M-3-34-18-6h15z" fill="#ffe9b0"/></g></g>`,
    fall: `<g transform="translate(47.5 190) scale(.9)"><ellipse rx="15" ry="11" fill="#e27b2c"/><ellipse rx="7" ry="11" fill="#ef9445"/><path d="M-2-10q0-7 5-8l1 3q-3 1-2 5z" fill="#4d6b3a"/></g>` + [[130, 120], [176, 150], [240, 132], [108, 150]].map(([x, y]) => `<path d="M${x} ${y}q6-6 10 0q-5 6-10 0z" fill="#e39a35"/>`).join(""),
  }[season];
  const beam = goalReached ? `<path class="beam" d="M352 104 200 74v44zM352 104l60-18v36z" fill="#ffe9a3" opacity="${night ? 0.45 : 0.6}"/>` : "";
  const lantern = (i) => {
    const x = 26 + i * 43, on = !!days[i];
    return `<g transform="translate(${x} 222)">
      ${on ? `<circle class="glow${i === today ? " today" : ""}" cy="-36" r="19" fill="#ffd766" opacity="${night ? 0.35 : 0.4}"/>` : ""}
      <path d="M-1.7-28h3.4V4h-3.4z" fill="#3a2b22"/>
      <path d="M-8-46h16l-2.5 18h-11z" fill="${on ? "#ffcf3f" : night ? "#51677a" : "#dfe6e6"}" stroke="#3a2b22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-9-46 0-53l9 7z" fill="#3a2b22"/>
      <text y="25" text-anchor="middle" font-size="13" font-weight="${i === today ? 700 : 400}" fill="#fff"${i === today ? ' text-decoration="underline"' : ""}>${DAYS[i]}</text></g>`;
  };
  // Figuren schauen über den Steg, dann ohne Laternen und Jahreszeiten-Deko.
  const crowd = people && people.map((id, i) => `<g transform="translate(${8 + i * (318 / people.length)} 134) scale(.86)"><g class="alive" style="--wait:-${i * 1.3}s">${PORTRAITS[id].art}</g></g>`).join("");
  return svgEl(`
    <rect width="400" height="260" fill="${p.sky}"/>
    <path d="M0 132q100-26 200-8t200-6v60H0z" fill="${p.glow}"/>
    ${GLOW[phase] ? `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${GLOW[phase][0]}"/><stop offset="1" stop-color="${GLOW[phase][1]}"/></linearGradient></defs><rect width="400" height="164" fill="url(#${id})"/>` : ""}
    ${sky}
    <path d="M0 150q34-34 78-26 40 6 74 30l20 14H0z" fill="${p.dune}"/>
    ${tree(28, 138, 0.9, p.tree, p.cap)}${tree(56, 134, 1.15, p.tree2, p.cap)}${tree(92, 142, 0.95, p.tree, p.cap)}${tree(122, 152, 0.72, p.tree2, p.cap)}
    <path d="M0 160h400v100H0z" fill="${p.lake}"/>
    <g class="waves" fill="none" stroke="${p.wave}" stroke-width="2.4" stroke-linecap="round"><path d="M176 172q8-5 16 0t16 0M262 182q8-5 16 0t16 0M210 194q8-5 16 0t16 0M150 190q6-4 12 0"/></g>
    <path d="M0 164q60-10 122 8 26 10 8 20-60 16-130 12z" fill="${p.dune2}"/>
    ${people ? "" : extra}
    ${beam}
    <g>
      <path d="M336 210l5-88h22l5 88z" fill="#c8323c"/><path d="M338.600 166h26.800l1.400 22h-29.600z" fill="#fff6ea"/>
      <path d="M334 118h36v6h-36z" fill="#23323d"/><path d="M342 98h20v20h-20z" fill="${goalReached ? "#ffd766" : night ? "#8fa3b0" : "#fff6ea"}" stroke="#23323d" stroke-width="2.400"/>
      <path d="M338 98q14-16 28 0z" fill="#a32630"/><path d="M349 196h6v14h-6z" fill="#23323d"/><circle cx="352" cy="140" r="3.600" fill="#23323d"/>
    </g>
    ${flakes}
    ${crowd ?? ""}
    <path d="M0 214h400v12H0z" fill="${night ? "#6b4c39" : "#a8744c"}"/><path d="M0 226h400v70H0z" fill="${night ? "#4b3528" : "#8a5b39"}"/>
    ${p.cap ? `<path d="M0 211q50-5 100 0t100 0 100 0 100 0v5H0z" fill="${p.cap}"/>` : `<path d="M0 214h400v3H0z" fill="#fff" opacity=".22"/>`}
    ${people ? "" : DAYS.map((_, i) => lantern(i)).join("")}`, people ? `0 22 400 ${deep ? 236 : 212}` : `0 0 400 ${deep ? 288 : 260}`, label, "scene");
}

/* ---------- Porträts ---------- */

// Augen blinzeln, der Mund bewegt sich beim Sprechen (siehe „alive“ und „speaking“ im CSS).
const mouthOf = (d, color = "#a5453f") => `<path class="mouth" d="${d}" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path class="mouth-open" d="M38.500 61.500q9.500 2.500 19 0-1 12-9.500 12t-9.500-12z" fill="#7d2f2c"/>`;
const face = ({ skin, cheek, brow = "#5a3a28", glasses = "", mouth = "M38 63q10 9 20 0" }) => `
  <path d="M41 66h14v14H41z" fill="${skin}"/><ellipse cx="48" cy="50" rx="19" ry="22" fill="${skin}"/>
  <circle cx="35" cy="58" r="4" fill="${cheek}"/><circle cx="61" cy="58" r="4" fill="${cheek}"/>
  <g class="eyes"><circle cx="41" cy="49" r="2.4" fill="#23323d"/><circle cx="55" cy="49" r="2.4" fill="#23323d"/></g>
  <path d="M36.500 42.500q4-3 8 0M51.500 42.500q4-3 8 0" stroke="${brow}" stroke-width="1.800" fill="none" stroke-linecap="round"/>
  ${mouth ? mouthOf(mouth) : ""}${glasses}`;
const body = (c, extra = "") => `<path d="M14 100q2-24 34-24t34 24z" fill="${c}"/>${extra}`;

const PORTRAITS = {
  lily: { bg: "#ffd98a", art: `<path d="M20 44q-12 6-8 26 8 4 12-4zM76 44q12 6 8 26-8 4-12-4z" fill="#7a4a2b"/>${body("#e9546b")}${face({ skin: "#f7cfae", cheek: "#f2a08c", mouth: "M39 61q9 11 18 0z" })}<path d="M28 50q-2-28 20-28t20 28q-6-14-20-15-14 1-20 15z" fill="#7a4a2b"/><circle cx="22" cy="45" r="4.500" fill="#c8323c"/><circle cx="74" cy="45" r="4.500" fill="#c8323c"/>` },
  ben: { bg: "#bfe3c4", art: `${body("#2f8f63", `<path d="M40 90l4-6 4 6 4-6 4 6z" fill="#bfe3c4"/>`)}${face({ skin: "#f9d6b6", cheek: "#f2a08c", brow: "#a87433", mouth: "M38 61q10 10 20 0" })}<path d="M28 46q-1-24 20-24 22 0 20 25-3-9-8-11-3 4-8 3-10-1-15-2-6 2-9 9z" fill="#d99a45"/><path d="M44 23q2-8 9-7-3 3-2 7z" fill="#d99a45"/>` },
  emily: { bg: "#c9def0", art: `<path d="M26 46q-2-28 22-28t22 28q2 22 6 34H20q5-12 6-34z" fill="#a4502c"/>${body("#1f5f8b")}${face({ skin: "#f7cfae", cheek: "#ee9d8b" })}<path d="M29 50q-2-26 19-28 21 2 19 28-3-14-13-17-6 7-25 17z" fill="#a4502c"/>` },
  waitress: { bg: "#f7c9c4", art: `<circle cx="48" cy="17" r="9" fill="#33241f"/>${body("#c8323c", `<path d="M36 78h24l4 22H32z" fill="#fff"/>`)}${face({ skin: "#e9b98d", cheek: "#db8d72", brow: "#33241f" })}<path d="M28 48q-1-26 20-26t20 26q-8-13-20-13t-20 13z" fill="#33241f"/>` },
  cashier: { bg: "#d8d3ee", art: `${body("#e0a02a", `<path d="M40 78h16v22H40z" fill="#23323d"/>`)}${face({ skin: "#8f5d3e", cheek: "#a5694a", brow: "#1f1512", mouth: "" })}<path d="M29 46q-1-22 19-22t19 22q-4-9-19-10-15 1-19 10z" fill="#1f1512"/><path d="M30 56q3 18 18 18t18-18q-4 6-10 4-8-3-16 0-6 2-10-4z" fill="#1f1512"/>${mouthOf("M41 65q7 5 14 0", "#e8b3a0")}` },
  doctor: { bg: "#c4e6e2", art: `<path d="M27 48q-2-28 21-28t21 28q1 16-3 26H30q-4-10-3-26z" fill="#1d1a22"/>${body("#ffffff", `<path d="M40 78l8 12 8-12z" fill="#4aa3a0"/><path d="M34 80q0 14 8 14M62 80q0 9-5 12" stroke="#23323d" stroke-width="2.200" fill="none"/><circle cx="44" cy="94" r="3" fill="#23323d"/>`)}${face({ skin: "#c48a5e", cheek: "#b87350", brow: "#1d1a22" })}<path d="M29 48q0-26 19-26t19 26q-5-12-19-15-14 3-19 15z" fill="#1d1a22"/>` },
  neighbor: { bg: "#e4e8b8", art: `<g fill="#d9dde0"><circle cx="28" cy="46" r="9"/><circle cx="68" cy="46" r="9"/><circle cx="29" cy="58" r="7"/><circle cx="67" cy="58" r="7"/></g>${body("#8a6fb0")}${face({ skin: "#f7d3b8", cheek: "#f0a08f", brow: "#9aa3a8", glasses: `<g fill="none" stroke="#23323d" stroke-width="1.800"><circle cx="41" cy="49" r="6.500"/><circle cx="55" cy="49" r="6.500"/></g>` })}<path d="M14 34q34-9 68 0-4 6-34 6T14 34z" fill="#e8c066"/><path d="M28 33q0-20 20-20t20 20q-20-5-40 0z" fill="#e8c066"/><path d="M28 32q20-5 40 0v4q-20-5-40 0z" fill="#3b8a5f"/>` },
};

export const personaColor = (id) => (PORTRAITS[id] ?? PORTRAITS.lily).bg;

export function portrait(id, label) {
  const p = PORTRAITS[id] ?? PORTRAITS.lily;
  const clip = `c-${id}-${clipCount++}`;
  return svgEl(`<clipPath id="${clip}"><circle cx="48" cy="48" r="48"/></clipPath><g clip-path="url(#${clip})"><rect width="96" height="96" fill="${p.bg}"/><g class="alive">${p.art}</g></g>`, "0 0 96 96", label, "portrait");
}

/* ---------- Kleine Motive ---------- */

const small = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${PORTRAITS[id].art}</g>`;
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
  call: ["#cfe6f3", `<rect x="24" y="6" width="48" height="84" rx="9" fill="#23323d"/><rect x="28" y="14" width="40" height="64" rx="3" fill="#ffd98a"/><g transform="translate(28 34) scale(.417)">${PORTRAITS.lily.art}</g><path d="M28 74h40v4H28z" fill="#ffd98a"/><circle cx="48" cy="84" r="3" fill="#5d7180"/>`],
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

export function motif(id) {
  const [color, art] = MOTIFS[id] ?? MOTIFS[SHARED[id]];
  const clip = `m-${id}-${clipCount++}`;
  return svgEl(`<clipPath id="${clip}"><rect width="96" height="96" rx="16"/></clipPath><g clip-path="url(#${clip})"><rect width="96" height="96" fill="${color}"/>${art}</g>`, "0 0 96 96", null, "motif");
}

// Laterne vom Steg: leuchtet, wenn etwas geschafft ist.
export const lantern = (lit) => svgEl(`
  ${lit ? `<circle cx="22" cy="22" r="20" fill="#ffd766" opacity=".4"/>` : ""}
  <path class="glass" d="M11 14h22l-3.500 21h-15z"/>
  <path class="frame" d="M9 14 22 5l13 9zM14 35h16v3.500H14z"/>`, "0 0 44 44", null, `lantern${lit ? " lit" : ""}`);

// Alle Gesprächspartner auf dem Steg, für die Startseite der Gespräche.
export function crowdScene({ deep } = {}) {
  return lakeScene({ ...skyNow(), deep, people: ["lily", "ben", "emily", "neighbor"] });
}
