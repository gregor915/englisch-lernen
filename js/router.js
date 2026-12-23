// Hash-Routen: #name/param1/param2
export const ROUTE_NAMES = ["heute", "sprechen", "vokabeln", "grammatik", "einstellungen", "start", "runde", "chat", "merken", "anruf", "fortschritt", "einstufung", "schwierigkeit", "gespraeche", "pruefung", "frei", "himmel"];

export function parseRoute(hash) {
  const parts = String(hash ?? "").replace(/^#/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const name = parts[0];
  if (!ROUTE_NAMES.includes(name)) return { name: "heute", params: [] };
  return { name, params: parts.slice(1) };
}

export function go(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = hash;
}
