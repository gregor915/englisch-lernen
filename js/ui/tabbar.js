import { h, icon, clear } from "./dom.js";

const TABS = [
  { id: "heute", label: "Heute", icon: "home" },
  { id: "sprechen", label: "Sprechen", icon: "chat" },
  { id: "vokabeln", label: "Vokabeln", icon: "book" },
  { id: "grammatik", label: "Grammatik", icon: "layers" },
];

const TAB_OF_ROUTE = { heute: "heute", runde: "heute", anruf: "heute", merken: "heute", fortschritt: "heute", einstufung: "heute", sprechen: "sprechen", chat: "sprechen", vokabeln: "vokabeln", grammatik: "grammatik" };

export function renderTabbar(nav, routeName) {
  clear(nav);
  const active = TAB_OF_ROUTE[routeName];
  nav.hidden = routeName === "start";
  for (const tab of TABS) {
    nav.append(h("a", { href: "#" + tab.id, "aria-current": tab.id === active ? "page" : null }, icon(tab.icon), h("span", {}, tab.label)));
  }
}
