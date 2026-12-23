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

// Serientermin für den Google-Kalender, verteilt auf die Woche.
const REMIND = { 3: "MO,WE,FR", 4: "MO,TU,TH,SA", 5: "MO,TU,WE,TH,FR", 6: "MO,TU,WE,TH,FR,SA", 7: "MO,TU,WE,TH,FR,SA,SU" };
export function calendarLink(today, daysPerWeek, time) {
  const days = REMIND[daysPerWeek] ?? REMIND[4];
  let first = addDays(today, 1);
  while (!days.split(",").includes(["SU", "MO", "TU", "WE", "TH", "FR", "SA"][new Date(`${first}T12:00`).getDay()])) first = addDays(first, 1);
  const day = first.replaceAll("-", ""), [hh, mm] = time.split(":");
  const end = `${String(Math.min(23, Number(hh) + (Number(mm) >= 45 ? 1 : 0))).padStart(2, "0")}${String((Number(mm) + 15) % 60).padStart(2, "0")}`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: "Englisch üben", details: "https://gregor915.github.io/englisch-lernen/", dates: `${day}T${hh}${mm}00/${day}T${end}00`, recur: `RRULE:FREQ=WEEKLY;BYDAY=${days}` });
  return `https://calendar.google.com/calendar/render?${q}`;
}
