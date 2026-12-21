import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRoute, ROUTE_NAMES } from "../../js/router.js";

test("Routen", () => {
  assert.deepEqual(parseRoute(""), { name: "heute", params: [] });
  assert.deepEqual(parseRoute("#sprechen/thema/call"), { name: "sprechen", params: ["thema", "call"] });
  assert.deepEqual(parseRoute("#unbekannt"), { name: "heute", params: [] });
  assert.deepEqual(parseRoute("#chat/lily/call-r1"), { name: "chat", params: ["lily", "call-r1"] });
  for (const n of ["heute", "sprechen", "vokabeln", "grammatik", "einstellungen", "start", "runde", "chat", "wie-sag-ich", "anruf", "fortschritt"]) assert.ok(ROUTE_NAMES.includes(n), n);
});
