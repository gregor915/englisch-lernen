import { test } from "node:test";
import assert from "node:assert/strict";
import { todayStr, addDays, daysBetween, isoWeekKey, weekDays, calendarLink } from "../../js/dates.js";

test("todayStr nutzt Ortszeit", () => assert.equal(todayStr(new Date(2026, 11, 21, 23, 30)), "2026-12-21"));
test("addDays über Jahreswechsel und Zeitumstellung", () => {
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
  assert.equal(addDays("2026-03-28", 2), "2026-03-30");
});
test("daysBetween", () => assert.equal(daysBetween("2026-12-21", "2027-01-04"), 14));
test("isoWeekKey", () => {
  assert.equal(isoWeekKey("2026-12-21"), "2026-W52");
  assert.equal(isoWeekKey("2027-01-01"), "2026-W53");
  assert.equal(isoWeekKey("2027-01-04"), "2027-W01");
});
test("weekDays Mo–So", () => {
  const w = weekDays("2026-12-23");
  assert.equal(w.length, 7); assert.equal(w[0], "2026-12-21"); assert.equal(w[6], "2026-12-27");
});
test("Erinnerung: beginnt am nächsten passenden Tag und wiederholt sich nach dem Wochenziel", () => {
  const q = new URL(calendarLink("2026-12-22", 3, "09:50")).searchParams; // Dienstag
  assert.equal(q.get("dates"), "20261223T095000/20261223T100500"); assert.equal(q.get("recur"), "RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR");
});
