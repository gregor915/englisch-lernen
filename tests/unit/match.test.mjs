import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, bestMatch, alignWords, brokeOff, THRESHOLD } from "../../js/match.js";

test("Schwelle", () => assert.equal(THRESHOLD, 0.8));
test("Kurzformen und Satzzeichen", () => assert.deepEqual(normalize("I'm fine, thanks!"), ["i", "am", "fine", "thanks"]));
test("OK und let's", () => assert.deepEqual(normalize("OK, let's go"), ["okay", "let", "us", "go"]));
test("Ziffern werden Wörter", () => assert.deepEqual(normalize("I have 2 cookies"), ["i", "have", "two", "cookies"]));
test("Verneinungen", () => {
  assert.deepEqual(normalize("Don't do that."), ["do", "not", "do", "that"]);
  assert.deepEqual(normalize("  Can't   wait "), ["can", "not", "wait"]);
  assert.deepEqual(normalize("I cannot"), ["i", "can", "not"]);
});
test("typografischer Apostroph", () => assert.deepEqual(normalize("It’s cold"), ["it", "is", "cold"]));
test("ganz richtig", () => { const r = bestMatch(["i am so proud of you"], ["I'm so proud of you!"]); assert.equal(r.ok, true); assert.equal(r.score, 1); });
test("ein Wort fehlt → noch ok, Wort markiert", () => {
  const r = bestMatch(["i am proud of you"], ["I'm so proud of you!"]);
  assert.equal(r.ok, true); assert.ok(Math.abs(r.score - 5 / 6) < 1e-9);
  assert.deepEqual(r.words.map((w) => w.ok), [true, false, true, true, true]);
  assert.deepEqual(r.words.map((w) => w.text), ["I'm", "so", "proud", "of", "you!"]);
});
test("zu wenig", () => assert.equal(bestMatch(["proud"], ["I'm so proud of you!"]).ok, false));
test("beste Alternative der Erkennung", () => assert.equal(bestMatch(["yellow", "hello"], ["Hello!"]).heard, "hello"));
test("bestes Ziel aus Varianten", () => assert.equal(bestMatch(["do you want a sandwich"], ["Are you hungry?", "Do you want a sandwich?"]).target, "Do you want a sandwich?"));
test("kurzer Satz braucht alle Wörter", () => assert.equal(bestMatch(["see you"], ["See you later!"]).ok, false));
test("leere Erkennung", () => { const r = bestMatch([], ["Hi"]); assert.equal(r.ok, false); assert.equal(r.score, 0); assert.deepEqual(r.words, [{ text: "Hi", ok: false }]); });
test("alignWords direkt", () => assert.equal(alignWords("hello there", "Hello!").score, 1));
test("Bindestriche trennen Wörter", () => {
  assert.deepEqual(normalize("Let's play hide-and-seek!"), ["let", "us", "play", "hide", "and", "seek"]);
  assert.equal(bestMatch(["can i use the wi fi"], ["Can I use the Wi-Fi?"]).ok, true);
});
test("Erkennung schreibt Zahlen, Uhrzeiten und Beträge als Ziffern", () => {
  assert.equal(bestMatch(["it costs 50 cents"], ["It costs fifty cents."]).score, 1);
  assert.equal(bestMatch(["dinner is at 6:00"], ["Dinner is at six o'clock."]).score, 1);
  assert.equal(bestMatch(["that's $20"], ["That's twenty dollars."]).score, 1);
  assert.deepEqual(normalize("45"), ["forty", "five"]);
  assert.deepEqual(normalize("911"), ["911"]);
});
test("gleich klingende Wörter zählen", () => {
  assert.equal(bestMatch(["sun"], ["son"]).ok, true);
  assert.equal(bestMatch(["dear"], ["deer"]).ok, true);
  assert.equal(bestMatch(["grey"], ["gray"]).ok, true);
  assert.equal(bestMatch(["ship"], ["sheep"]).ok, false);
});
test("zusammen oder getrennt geschrieben zählt gleich", () => {
  assert.equal(bestMatch(["goodnight"], ["Good night!"]).score, 1);
  assert.equal(bestMatch(["play dough"], ["playdough"]).score, 1);
});
test("fehlende oder zusätzliche Verneinung ist nie richtig", () => {
  assert.equal(bestMatch(["i can hear you"], ["I can't hear you."]).ok, false);
  assert.equal(bestMatch(["i don't like cookies"], ["I like cookies."]).ok, false);
});
test("gesprochene Kurzformen gonna und wanna", () => assert.equal(bestMatch(["it's gonna rain"], ["It's going to rain."]).score, 1));
test("verkürztes „is“ zählt", () => {
  assert.equal(bestMatch(["dinner's ready"], ["Dinner is ready."]).score, 1);
  assert.equal(bestMatch(["dinner is ready"], ["Dinner's ready."]).score, 1);
  assert.equal(bestMatch(["this is lilies room"], ["This is Lily's room."]).ok, true);
});
test("Uhrzeiten, Ordnungszahlen, große Beträge", () => {
  assert.equal(bestMatch(["it's 6:30"], ["It's six thirty."]).score, 1);
  assert.equal(bestMatch(["the 4th of july is in summer"], ["The Fourth of July is in summer."]).score, 1);
  assert.equal(bestMatch(["it's $100"], ["It's a hundred dollars."]).score, 1);
});
test("ein vertauschtes Inhaltswort ist nicht richtig", () => {
  assert.equal(bestMatch(["i'll call you again on monday"], ["I'll call you again on Sunday."]).ok, false);
  assert.equal(bestMatch(["can i have some wine please"], ["Can I have some milk, please?"]).ok, false);
  assert.equal(bestMatch(["i'll call you on sunday"], ["I'll call you again on Sunday."]).ok, true); // nur ausgelassen
});
test("beim Nachsprechen langer Sätze darf die Erkennung sich einmal verhören", () => {
  const long = "She was wearing her new pink mittens and a very warm hat.";
  assert.equal(bestMatch(["she was wearing her new pink kittens and a very warm hat"], [long]).ok, false);
  assert.equal(bestMatch(["she was wearing her new pink kittens and a very warm hat"], [long], 0.8, { lenient: true }).ok, true);
  assert.equal(bestMatch(["bad job"], ["Good job!"], 0.8, { lenient: true }).ok, false);
});
test("Unfertige Sätze erkennen", () => {
  for (const [heard, target] of [["I would like", "I would like a cup of coffee."], ["where is", "Where is the grocery store?"]]) assert.equal(brokeOff(heard, target), true, heard);
  for (const [heard, target] of [["I would like a cup of coffee", "I would like a cup of coffee."], ["I would like a cup of", "I would like a cup of coffee."], ["something else entirely", "Where is the grocery store?"], ["the store", "Where is the grocery store?"]]) assert.equal(brokeOff(heard, target), false, heard);
  for (const heard of ["I can't come because", "I'd like to see my", "yes and", "It was very"]) assert.equal(brokeOff(heard), true, heard);
  for (const heard of ["that's what I'm looking for", "yes I am", "I'd love to", "no thank you", "call her", ""]) assert.equal(brokeOff(heard), false, heard);
});
