// Datumswerte als "YYYY-MM-DD" in Ortszeit. Nie toISOString() verwenden.

const pad = (n) => String(n).padStart(2, "0");

function parse(day) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12); // Mittag: sicher gegen Zeitumstellung
}

function format(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayStr(d = new Date()) {
  return format(d);
}

export function addDays(day, n) {
  const date = parse(day);
  date.setDate(date.getDate() + n);
  return format(date);
}

export function daysBetween(a, b) {
  const [ya, ma, da] = a.split("-").map(Number);
  const [yb, mb, db] = b.split("-").map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

// ISO-Woche: Montag–Sonntag, Woche 1 enthält den ersten Donnerstag des Jahres.
export function isoWeekKey(day) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = (date.getUTCDay() + 6) % 7; // 0 = Montag
  date.setUTCDate(date.getUTCDate() - weekday + 3); // Donnerstag dieser Woche
  const year = date.getUTCFullYear();
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Weekday = (jan4.getUTCDay() + 6) % 7;
  const week = 1 + Math.round(((date - jan4) / 86400000 - 3 + jan4Weekday) / 7);
  return `${year}-W${pad(week)}`;
}

export function weekDays(day) {
  const weekday = (parse(day).getDay() + 6) % 7;
  const monday = addDays(day, -weekday);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
