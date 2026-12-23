// Prüfgespräche: einmal im Monat eine unbekannte Situation, ohne Vorbereitung und ohne Vorschläge.
export const CHECKS = [
{ id: "check-phone", persona: "cashier", title: "Handy vergessen", place: "Im Café", goal: "Du hast dein Handy im Café liegen lassen. Bekomm es zurück.",
  talk: `
@a Hi, what can I get for you? = Hallo, was darf es sein?
? Sag, dass du dein Handy hier vergessen hast.
> phone|forgot|left|lost|cell
* I think I left my phone here. = Ich glaube, ich habe mein Handy hier vergessen.
* Did you find a phone? = Haben Sie ein Handy gefunden?
~ Would you like to order something? = Möchten Sie etwas bestellen?
@b Oh, we found two today. What does yours look like? = Oh, wir haben heute zwei gefunden. Wie sieht Ihres aus?
? Beschreib es.
> black|white|blue|red|case|old|small|big|picture|photo|green|silver|pink|cover|screen
* It's black, and it has a blue case. = Es ist schwarz und hat eine blaue Hülle.
* There's a photo of my grandkids on it. = Es ist ein Foto von meinen Enkeln darauf.
~ What color is it? = Welche Farbe hat es?
@c And where were you sitting? = Und wo haben Sie gesessen?
? Sag, wo du gesessen hast.
> window|door|table|corner|back|front|next to|outside|there|near
* At the table next to the window. = Am Tisch am Fenster.
* Over there, near the door. = Dort drüben, bei der Tür.
~ At which table? = An welchem Tisch?
@d Hmm, that could be the one. But my colleague already gave a phone to a man who said it was his. = Hm, das könnte es sein. Aber mein Kollege hat schon einem Mann ein Handy gegeben, der sagte, es sei seins.
? Reagiere und frag nach.
> when|who|which|what|look|other|see|man|oh no|show|mine|sure
* Oh no. When was that? = Oh nein. Wann war das?
* Can I see the other phone, please? = Kann ich das andere Handy bitte sehen?
~ So I'm not sure it's still here. = Ich weiß also nicht, ob es noch hier ist.
@e Let me get the other one. Here. How can you prove that it's yours? = Ich hole das andere. Hier. Wie können Sie zeigen, dass es Ihnen gehört?
? Überleg, wie du es beweisen kannst.
> code|password|unlock|open|call|number|photo|picture|fingerprint|pin
* I can unlock it. I know the code. = Ich kann es entsperren. Ich kenne den Code.
* You can call my number. = Sie können meine Nummer anrufen.
~ I can't give it to just anybody. = Ich kann es nicht einfach jedem geben.
@f+ Great, that's it. Take good care of it! = Prima, das ist es. Passen Sie gut darauf auf!` },
{ id: "check-package", persona: "neighbor", title: "Paket beim Nachbarn", place: "An der Haustür", goal: "Hol ein Paket ab, das bei Linda gelandet ist, und hilf ihr bei etwas.",
  talk: `
@a Oh, hello! What brings you over here? = Oh, hallo! Was führt Sie herüber?
? Frag nach dem Paket.
> package|parcel|box|delivery|mail
* Hi! Do you have a package for us? = Hallo! Haben Sie ein Paket für uns?
* The mailman left a box here, I think. = Der Postbote hat hier ein Paket abgegeben, glaube ich.
~ Can I help you with something? = Kann ich Ihnen helfen?
@b Yes, it came this morning. It's quite heavy, though. Are you going to carry it by yourself? = Ja, es kam heute Morgen. Es ist aber ziemlich schwer. Wollen Sie es allein tragen?
? Sag, wie du es machst.
> son|later|help|car|together|try|#no|#yes|come|strong|carry|okay
* No, my son will get it later. = Nein, mein Sohn holt es später.
* I'll try. Maybe you can help me? = Ich versuche es. Vielleicht können Sie mir helfen?
~ It's really heavy. = Es ist wirklich schwer.
@c Good idea. By the way, we're going away next week, and I'm looking for someone to water my plants. = Gute Idee. Übrigens verreisen wir nächste Woche, und ich suche jemanden, der meine Pflanzen gießt.
? Biete deine Hilfe an oder frag, wie oft.
> i can|help|water|often|how|love|plants|do it|when|many
* I can do that. How often do they need water? = Das kann ich machen. Wie oft brauchen sie Wasser?
* I'd love to help you. = Ich helfe Ihnen gern.
~ Do you know somebody who could do it? = Kennen Sie jemanden, der das könnte?
@d Oh, would you? Twice a week is enough, but the big one in the hallway doesn't need any. = Oh, würden Sie das tun? Zweimal pro Woche reicht, aber die große im Flur braucht nichts.
? Wiederhole es zur Sicherheit.
> twice|two|week|hallway|big|not
* Twice a week, but not the big one. = Zweimal pro Woche, aber nicht die große.
* So the plant in the hallway doesn't need water. = Also braucht die Pflanze im Flur kein Wasser.
~ How often, and which one doesn't need water? = Wie oft, und welche braucht kein Wasser?
@e Exactly. When could you come over to get the key? = Genau. Wann könnten Sie den Schlüssel holen kommen?
? Schlag eine Zeit vor.
> tomorrow|today|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|clock|now
* Tomorrow afternoon, if that's okay. = Morgen Nachmittag, wenn das passt.
* I can take it now. = Ich kann ihn jetzt mitnehmen.
~ Tomorrow, maybe? = Vielleicht morgen?
@f+ Perfect. You're a wonderful neighbor! = Perfekt. Sie sind eine wunderbare Nachbarin!` },
{ id: "check-taxi", persona: "hotel", title: "Falsch abgebogen", place: "Im Taxi", goal: "Der Fahrer fährt in die falsche Richtung. Klär das und komm pünktlich an.",
  talk: `
@a So, we're almost at the airport. = So, wir sind fast am Flughafen.
? Du wolltest zum Bahnhof. Sag das.
> station|train|not|airport|wrong|wanted
* Excuse me, I don't want to go to the airport. I need the train station. = Entschuldigung, ich will nicht zum Flughafen. Ich muss zum Bahnhof.
* That's wrong. I said the train station. = Das ist falsch. Ich sagte Bahnhof.
~ The airport is right there. = Der Flughafen ist gleich dort.
@b The train station? You told me the airport, didn't you? = Zum Bahnhof? Sie haben doch Flughafen gesagt, oder?
? Bleib freundlich und stell es richtig.
> #no|said|misunderstanding|station|sorry|mistake|think|told
* No, I said the station. It was a misunderstanding. = Nein, ich habe Bahnhof gesagt. Es war ein Missverständnis.
* I'm sorry, but I'm sure I said station. = Es tut mir leid, aber ich habe sicher Bahnhof gesagt.
~ I heard "airport". = Ich habe „airport“ verstanden.
@c Okay, no problem. When does your train leave? = Okay, kein Problem. Wann fährt Ihr Zug?
? In vierzig Minuten. Sag es und frag, ob ihr es schafft.
> forty|minutes|clock|time|half|make it|soon|enough|at
* In forty minutes. Can we make it? = In vierzig Minuten. Schaffen wir das?
* At five thirty. Is that enough time? = Um halb sechs. Reicht die Zeit?
~ Do we have to hurry? = Müssen wir uns beeilen?
@d It'll be close. There's a faster way, but it costs a toll of six dollars. = Es wird knapp. Es gibt einen schnelleren Weg, aber der kostet sechs Dollar Maut.
? Entscheide, und sprich an, wer das bezahlt.
> pay|you|who|fair|okay|fast|take|mistake|share|half|#yes
* Please take the faster way. But I don't think I should pay for that. = Bitte nehmen Sie den schnelleren Weg. Aber ich finde nicht, dass ich das zahlen sollte.
* Okay, but who pays for it? = Okay, aber wer bezahlt das?
~ Fast and six dollars, or slow and free? = Schnell für sechs Dollar oder langsam und umsonst?
@e Fair enough, I'll pay the toll. And the ride itself? = Einverstanden, ich zahle die Maut. Und die Fahrt selbst?
? Schlag einen fairen Preis vor.
> normal|price|half|dollars|only|from|hotel|pay|twenty|thirty|fair|direct
* I'll pay the normal price from the hotel to the station. = Ich zahle den normalen Preis vom Hotel zum Bahnhof.
* Let's say twenty dollars. = Sagen wir zwanzig Dollar.
~ What do you think is fair? = Was finden Sie fair?
@f+ Deal. Here we are, and you still have ten minutes. Have a good trip! = Abgemacht. Da sind wir, und Sie haben noch zehn Minuten. Gute Reise!` },
{ id: "check-school", persona: "reception", title: "Anruf aus der Schule", place: "Am Telefon", goal: "Die Schule ruft an, weil Lily Bauchweh hat. Regle, was zu tun ist.",
  talk: `
@a Hello, this is Nicole from Lakeside Elementary. Is this Lily's mother? = Hallo, hier ist Nicole von der Grundschule Lakeside. Spreche ich mit Lilys Mutter?
? Nein, du bist die Oma. Sag das.
> grandmother|grandma|#no|not|work|mother
* No, I'm her grandmother. = Nein, ich bin ihre Oma.
* Her mother is at work. I'm her grandma. = Ihre Mutter ist bei der Arbeit. Ich bin die Oma.
~ Who am I speaking with? = Mit wem spreche ich?
@b Okay. Lily has a stomachache, and she'd like to go home. = Okay. Lily hat Bauchschmerzen und möchte nach Hause.
? Frag, wie schlimm es ist.
> bad|how|fever|serious|since|okay|sick|long|crying|she
* Oh no. How bad is it? = Oh nein. Wie schlimm ist es?
* Does she have a fever? = Hat sie Fieber?
~ She's lying down right now. = Sie liegt gerade.
@c She doesn't have a fever, but she's very pale. Could somebody pick her up? = Sie hat kein Fieber, ist aber sehr blass. Könnte sie jemand abholen?
? Du kommst selbst, hast aber kein Auto. Sag, wie lange du brauchst.
> i can|come|walk|minutes|bus|car|taxi|pick|will
* I'll come, but I don't have a car. I need about twenty minutes. = Ich komme, aber ich habe kein Auto. Ich brauche etwa zwanzig Minuten.
* Yes, I can walk there. = Ja, ich kann zu Fuß kommen.
~ Can you come, or should I call her father? = Können Sie kommen, oder soll ich ihren Vater anrufen?
@d There's one problem: you're not on the list of people who can pick her up. = Es gibt ein Problem: Sie stehen nicht auf der Liste der Personen, die sie abholen dürfen.
? Such eine Lösung.
> call|mother|mom|emily|son|father|email|passport|permission|write|text|id
* Can you call her mother? She can give you permission. = Können Sie ihre Mutter anrufen? Sie kann es erlauben.
* I'll ask my son to send you an email. = Ich bitte meinen Sohn, Ihnen eine E-Mail zu schicken.
~ I can't just let her go with you. = Ich darf sie nicht einfach mitgeben.
@e That works. Please bring an ID, and come to the side entrance, because the main door is locked after nine. = Das geht. Bitte bringen Sie einen Ausweis mit und kommen Sie zum Seiteneingang, denn die Haupttür ist nach neun zu.
? Wiederhole die zwei wichtigen Dinge.
> id|passport|side|entrance|door
* Okay, I'll bring my passport and use the side entrance. = Okay, ich bringe meinen Pass mit und nehme den Seiteneingang.
* So the side door, and I need an ID. = Also die Seitentür, und ich brauche einen Ausweis.
~ What do you need to bring, and which door is open? = Was müssen Sie mitbringen, und welche Tür ist offen?
@f+ Exactly. I'll tell Lily that you're on your way. She'll be happy. = Genau. Ich sage Lily, dass Sie unterwegs sind. Sie wird sich freuen.` },
];
