import { h, icon } from "./dom.js";

const TABS = [
  { id: "heute", label: "Heute", icon: "home" },
  { id: "sprechen", label: "Sprechen", icon: "chat" },
  { id: "vokabeln", label: "Vokabeln", icon: "book" },
  { id: "grammatik", label: "Grammatik", icon: "layers" },
];

const TAB_OF_ROUTE = { heute: "heute", runde: "heute", anruf: "heute", merken: "heute", fortschritt: "heute", himmel: "heute", einstufung: "heute", sprechen: "sprechen", chat: "sprechen", vokabeln: "vokabeln", grammatik: "grammatik" };

export function renderTabbar(nav, routeName) {
  // Die Leiste bleibt stehen, nur der farbige Fleck gleitet zum nächsten Bereich.
  if (!nav.childElementCount) for (const tab of TABS) nav.append(h("a", { href: "#" + tab.id }, icon(tab.icon), h("span", {}, tab.label)));
  const active = TABS.findIndex((tab) => tab.id === TAB_OF_ROUTE[routeName]);
  nav.hidden = routeName === "start";
  nav.classList.toggle("none", active < 0);
  nav.style.setProperty("--tab", Math.max(0, active));
  [...nav.children].forEach((a, i) => (i === active ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
}
