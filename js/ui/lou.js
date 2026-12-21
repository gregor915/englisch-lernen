// Lou, der Eistaucher: die Figur der App. Eistaucher leben auf den Seen in Michigan und sind berühmt für ihre Stimme.
// Gelenke: Hals, Kopf, Schnabel, Lid, Flügel. Was sich wann bewegt, steht im CSS unter „Lou“.
const INK = "#0d2127", RED = "#e3243b", BILL = "#2b4d55";
let count = 0;

// mood: idle · talking · listening · thinking · happy · oops
export function lou({ mood = "idle", label = null, cls = "" } = {}) {
  const id = `lou-${count++}`;
  const box = document.createElement("div");
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="lou ${cls}" viewBox="0 0 240 190" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
  <defs>
    <pattern id="${id}-p" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)"><rect x="1" y="2" width="9" height="6.500" rx="1.800" fill="#fff"/><rect x="10" y="11" width="9" height="6.500" rx="1.800" fill="#fff"/><rect x="-8" y="11" width="9" height="6.500" rx="1.800" fill="#fff"/></pattern>
    <clipPath id="${id}-w"><path d="M150 118C138 92 84 90 24 124c10 26 56 34 92 28 22-4 36-16 34-34z"/></clipPath>
  </defs>
  <g class="lou-all">
    <g class="lou-far"><path d="M136 116C120 96 84 96 46 120c12 20 44 26 66 22 16-3 26-12 24-26z" fill="#1d3a42"/></g>
    <path d="M10 128C-5 118-3 104 4 97c11 12 30 12 60 3l24 34z" fill="${INK}"/>
    <path d="M6 122c30-26 84-40 128-30 44 6 72 20 72 46 0 28-46 38-102 38-52 0-88-18-98-54z" fill="#fff"/>
    <path d="M6 122c30-26 84-40 128-30 34 8 48 26 42 44-8 24-40 32-82 32-46 0-78-16-88-46z" fill="${INK}"/>
    <g class="lou-wing"><path d="M150 118C138 92 84 90 24 124c10 26 56 34 92 28 22-4 36-16 34-34z" fill="${INK}"/><g clip-path="url(#${id}-w)"><rect width="180" height="180" fill="url(#${id}-p)"/><path d="M20 124c10 26 60 34 96 24 20-6 32-14 34-30l6 60H10z" fill="${INK}" transform="translate(0 12)"/></g></g>
    <g class="lou-neck">
      <path d="M138 116c9-12 12-24 9-42-1-32 14-48 36-48 24 0 37 17 35 37-1 14-9 21-9 33 0 14 8 24 4 40-14 16-62 10-75-20z" fill="${INK}"/>
      <path d="M145 100q28 13 64-3l1 13q-32 13-67 2z" fill="#fff"/><path d="M152 101l-1.500 14M161.500 103.500l-1 14M171 104.500v14M180.500 104l.5 14M190 102.500l1.500 13M199 100l2 12.500" stroke="${INK}" stroke-width="3.200"/>
      <g class="lou-head">
        <path d="M147.500 70c0-29 14-44 35.500-44 24 0 37 17 35 37-1 8-4 14-7 19-8 14-32 18-48 14-11-4-15.500-14-15.500-26z" fill="${INK}"/>
        <g class="lou-jaw"><path d="M204 66l27-1q-9 14-29 10z" fill="#1d3a42"/></g>
        <path class="lou-bill" d="M206 47q22 2 32 19-16 4-34 2-3-11 2-21z" fill="${BILL}"/><circle cx="215" cy="56.500" r="1.700" fill="${INK}"/>
        <g class="lou-eye"><circle cx="187" cy="55" r="13.500" fill="${RED}"/><g class="lou-pupil"><circle cx="189" cy="55" r="8.800" fill="${INK}"/><circle cx="192.500" cy="51.500" r="3.200" fill="#fff"/><circle cx="186" cy="58.500" r="1.500" fill="#fff" opacity=".8"/></g></g>
        <path class="lou-smile" d="M174 60q13 -15 26 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>
  </g></svg>`;
  const svg = box.firstElementChild;
  svg.dataset.mood = mood;
  return svg;
}
