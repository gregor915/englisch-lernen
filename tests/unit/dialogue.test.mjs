import { test } from "node:test";
import assert from "node:assert/strict";
import { means, covered } from "../../js/ideas.js";
import { parseTalk, startTalk, talkResult, checkTalk } from "../../js/dialogue.js";

test("versteht den Sinn, nicht nur einen Satz", () => {
  for (const t of ["I'd like my money back", "Can I get a refund, please?", "could i have the money back"]) assert.ok(means(t, "refund|money back"), t);
  assert.ok(!means("I want money", "refund|money back"));
  assert.ok(means("I paid with my credit card", "pay|paid|card")); assert.ok(means("It's closing soon", "close"));
  assert.ok(means("I bought it on Monday, but it's broken", "monday & broken")); assert.ok(!means("It's broken", "monday & broken"));
});
test("Ja und Nein werden nicht verwechselt", () => {
  assert.ok(means("Yes, please.", "#yes")); assert.ok(!means("I'm not sure", "#yes")); assert.ok(!means("No, thanks", "#yes")); assert.ok(means("No problem", "#yes"));
  assert.ok(means("I don't have one", "#no")); assert.ok(means("No, I haven't", "#no")); assert.ok(!means("Yes", "#no"));
  assert.ok(means("two days ago it started", "#words:5")); assert.ok(!means("two days", "#words:5")); assert.ok(means("I have pain", "pain & !not")); assert.ok(!means("", "#words:0"));
});
test("Kernpunkte aus mehreren Lesarten", () => assert.deepEqual(covered(["the bus is late", "the boss is late"], ["bus", "late", "tomorrow"]), [true, true, false]));

const TALK = `
@a Do you have the receipt? = Haben Sie den Bon?
? Sag, dass du keinen hast.
> #no -> b/c
> #yes -> win
* No, I don't have it. = Nein, ich habe ihn nicht.
* Yes, here it is. = Ja, hier ist er.
~ The receipt? = Den Bon?
@b Did you pay by card? = Haben Sie mit Karte bezahlt?
? Sag ja.
> #yes -> win
* Yes, I did. = Ja.
* Yes, with my card. = Ja, mit Karte.
~ Card or cash? = Karte oder bar?
@c Then I can't help you. = Dann kann ich nicht helfen.
? Bitte um den Chef.
> manager -> win
* Can I talk to the manager? = Kann ich mit der Leitung sprechen?
* The manager, please. = Die Leitung, bitte.
~ Sorry? = Wie bitte?
@win+ Here is your money. = Hier ist Ihr Geld.`;
test("Drehbuch: Verzweigung, Nachfrage, Hilfe, Ergebnis", () => {
  const nodes = parseTalk(TALK);
  assert.deepEqual(checkTalk(nodes), []);
  const t = startTalk(nodes);
  assert.equal(t.answer(["blue elephant"]).kind, "again"); assert.equal(t.answer(["blue elephant"]).kind, "help");
  assert.equal(t.answer(["no i have not"], { helped: true }).node.id, "b");
  assert.equal(t.answer(["yes by card"], { wait: 900 }).node.id, "win");
  assert.deepEqual(talkResult(t), { reached: true, helped: 1, turns: 2, wait: 900, repair: ["a"] });
  const second = startTalk(nodes, { play: 1 }); assert.equal(second.answer(["no"]).node.id, "c"); assert.equal(second.skip().id, "win");
  assert.equal(startTalk(nodes).answer([]).kind, "help");
});
test("Drehbuch-Prüfung findet Fehler", () => {
  assert.ok(checkTalk(parseTalk(TALK.replace("-> b/c", "-> b/x"))).some((p) => p.includes("Ziel fehlt")));
  assert.ok(checkTalk(parseTalk(TALK.replace("* The manager, please.", "* Hello there."))).some((p) => p.includes("nicht verstanden")));
});
