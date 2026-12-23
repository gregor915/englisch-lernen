// Schwierige Situationen im Alltag. Aufbau der Drehbücher: siehe js/dialogue.js.
export const ALLTAG = [
{
  id: "return", group: "alltag", persona: "cashier", title: "Umtausch", place: "Im Laden", topics: ["shopping"], words: ["shopping", "clothes"], lessons: ["g08", "g07"],
  stages: [
    { goal: "Gib einen Pullover zurück. Den Kassenbon hast du dabei.",
      keys: [["I'd like to return this.", "Ich möchte das zurückgeben."], ["It's too small.", "Es ist zu klein."], ["Here's the receipt.", "Hier ist der Kassenbon."]],
      talk: `
@a Hi there! How can I help you? = Hallo! Wie kann ich Ihnen helfen?
? Sag, dass du etwas zurückgeben möchtest.
> return|bring back|give back|take back|exchange|refund|money back
* I'd like to return this sweater. = Ich möchte diesen Pullover zurückgeben.
* Can I return this, please? = Kann ich das bitte zurückgeben?
~ Do you want to return the sweater? = Möchten Sie den Pullover zurückgeben?
@b Sure. Is there something wrong with it? = Klar. Stimmt etwas nicht damit?
? Sag, was nicht passt.
> small|big|large|tight|size|fit|long|short|color|broken|hole|like
* It's too small. = Er ist zu klein.
* It doesn't fit me. = Er passt mir nicht.
~ What's the problem? The size? The color? = Was ist das Problem? Die Größe? Die Farbe?
@c Okay. Do you have the receipt? = Okay. Haben Sie den Kassenbon?
? Gib den Bon.
> #yes|here|receipt|got it
* Yes, here it is. = Ja, hier ist er.
* Here's the receipt. = Hier ist der Bon.
~ The receipt, the paper from the store? = Der Bon, der Zettel vom Laden?
@d Great. Would you like your money back or a bigger size? = Prima. Möchten Sie Ihr Geld zurück oder eine andere Größe?
? Entscheide dich.
> money|cash|refund|back|card -> money
> size|bigger|larger|other|another|new|exchange|different -> size
* My money back, please. = Mein Geld zurück, bitte.
* I'd like a bigger size, please. = Ich hätte gern eine andere Größe.
~ Your money, or a new sweater? = Ihr Geld oder einen neuen Pullover?
@money+ No problem. It'll be back on your card in a few days. = Kein Problem. In ein paar Tagen ist es wieder auf Ihrer Karte.
@size+ Sure, here's a large. Have a nice day! = Klar, hier ist er in Größe L. Einen schönen Tag noch!` },
    { goal: "Tausche eine Lampe um und beantworte die Rückfragen.",
      keys: [["I bought it last week.", "Ich habe sie letzte Woche gekauft."], ["It doesn't work.", "Sie funktioniert nicht."], ["Can I get a new one?", "Kann ich eine neue bekommen?"]],
      talk: `
@a Hi! What can I do for you today? = Hallo! Was kann ich heute für Sie tun?
? Sag, dass mit der Lampe etwas nicht stimmt.
> return|exchange|bring back|broken|work|problem|wrong|damaged|defective
* This lamp doesn't work. = Diese Lampe funktioniert nicht.
* I'd like to return this lamp. = Ich möchte diese Lampe zurückgeben.
~ Is there a problem with the lamp? = Gibt es ein Problem mit der Lampe?
@b Oh, I'm sorry about that. When did you buy it? = Oh, das tut mir leid. Wann haben Sie sie gekauft?
? Sag, wann du sie gekauft hast.
> yesterday|week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|ago|day|month|last|weekend
* I bought it last week. = Ich habe sie letzte Woche gekauft.
* Three days ago. = Vor drei Tagen.
~ Was it this week or last week? = War es diese oder letzte Woche?
@c And what exactly happens when you turn it on? = Und was genau passiert, wenn Sie sie einschalten?
? Beschreib, was passiert.
> nothing|not|dark|off|flicker|blink|on|stop|light|noise|smell
* Nothing happens. It stays dark. = Nichts passiert. Sie bleibt dunkel.
* It goes on, and then it stops. = Sie geht an, und dann geht sie aus.
~ Does the light go on at all? = Geht das Licht überhaupt an?
@d I see. Did you try a different light bulb? = Verstehe. Haben Sie es mit einer anderen Glühbirne versucht?
? Sag, was du versucht hast.
> #yes|tried|did|new|two|different|same -> e
> #no -> e
* Yes, I tried a new one, but it didn't help. = Ja, ich habe eine neue probiert, aber es half nicht.
* No, I didn't. = Nein, habe ich nicht.
~ Did you put in a new bulb? = Haben Sie eine neue Birne eingesetzt?
@e All right. Do you want a new lamp, or your money back? = In Ordnung. Möchten Sie eine neue Lampe oder Ihr Geld zurück?
? Entscheide dich.
> new|another|lamp|other|one|exchange -> new
> money|refund|back|cash|card -> money
* Can I get a new one, please? = Kann ich bitte eine neue bekommen?
* I'd like my money back. = Ich hätte gern mein Geld zurück.
~ A new lamp, or the money? = Eine neue Lampe oder das Geld?
@new+ Of course. Let's test it here before you go. = Natürlich. Wir probieren sie hier aus, bevor Sie gehen.
@money+ Sure. I just need your card for a second. = Klar. Ich brauche nur kurz Ihre Karte.` },
    { goal: "Du hast keinen Kassenbon mehr. Finde trotzdem eine Lösung.",
      keys: [["I lost the receipt.", "Ich habe den Bon verloren."], ["I paid by card.", "Ich habe mit Karte bezahlt."], ["Can you look it up?", "Können Sie das nachsehen?"]],
      talk: `
@a Hi! Are you returning something today? = Hallo! Möchten Sie heute etwas zurückgeben?
? Sag, was du zurückgeben möchtest und warum.
> toy|car|game|puzzle|this|it|something|one|return|broken|gift|present|#yes
* Yes, this toy car. It's broken. = Ja, dieses Spielzeugauto. Es ist kaputt.
* Yes, I'd like to return this game. = Ja, ich möchte dieses Spiel zurückgeben.
~ What would you like to return? = Was möchten Sie zurückgeben?
@b No problem. I just need the receipt. = Kein Problem. Ich brauche nur den Kassenbon.
? Erkläre, dass du ihn nicht mehr hast.
> #no|lost|lose|threw|find|forgot|gone|without|home|sorry
* I'm sorry, I lost the receipt. = Tut mir leid, ich habe den Bon verloren.
* I can't find it anymore. = Ich finde ihn nicht mehr.
~ You don't have the receipt with you? = Haben Sie den Bon nicht dabei?
@c Hmm. I can't take it back without a receipt. = Hm. Ohne Bon kann ich es nicht zurücknehmen.
? Widersprich höflich oder frag nach einer anderen Möglichkeit.
> card|paid|pay|look up|find|computer|system|check|but|other|way|manager|please|bought|here|anything
* But I paid by card. Can you look it up? = Aber ich habe mit Karte bezahlt. Können Sie das nachsehen?
* Is there another way? I bought it here. = Gibt es eine andere Möglichkeit? Ich habe es hier gekauft.
~ Without the receipt it's difficult. How did you pay? = Ohne Bon ist es schwierig. Wie haben Sie bezahlt?
@d If you paid by card, I can look for it. What day was it? = Wenn Sie mit Karte bezahlt haben, kann ich danach suchen. An welchem Tag war es?
? Nenn den Tag, so gut du kannst.
> monday|tuesday|wednesday|thursday|friday|saturday|sunday|yesterday|week|ago|day|think|remember|morning|afternoon|weekend
* I think it was on Saturday. = Ich glaube, es war am Samstag.
* It was about a week ago. = Es war vor etwa einer Woche.
~ Do you remember the day? The weekend, maybe? = Erinnern Sie sich an den Tag? Vielleicht am Wochenende?
@e Let me see. Is this the right one, for fifteen dollars? = Mal sehen. Ist es das hier, für fünfzehn Dollar?
? Prüf den Preis. Es waren zwölf Dollar.
> #no|twelve|less|cheaper|wrong|different|other
* No, it was twelve dollars. = Nein, es waren zwölf Dollar.
* I don't think so. It was cheaper. = Ich glaube nicht. Es war billiger.
~ Was it fifteen dollars? = Waren es fünfzehn Dollar?
@f Oh, here it is, twelve dollars. I can give you a new one or a gift card. = Ah, hier ist es, zwölf Dollar. Ich kann Ihnen ein neues geben oder einen Gutschein.
? Nimm eins davon oder frag nach dem Geld.
> money|refund|cash|back -> cash
> new|gift|card|one|same|exchange -> ok
* A new one is fine, thank you. = Ein neues ist in Ordnung, danke.
* Could I get my money back instead? = Könnte ich stattdessen mein Geld zurückbekommen?
~ A new toy, or a gift card? = Ein neues Spielzeug oder einen Gutschein?
@ok+ Great. Thanks for your patience! = Prima. Danke für Ihre Geduld!
@cash+ Since I found it in the system, yes. It goes back on your card. = Weil ich es im System gefunden habe, ja. Es geht zurück auf Ihre Karte.` },
    { goal: "Man bietet dir nur einen Gutschein an. Du fliegst aber am Freitag nach Hause und möchtest dein Geld.",
      keys: [["I'm only here until Friday.", "Ich bin nur bis Freitag hier."], ["Could I get my money back instead?", "Könnte ich stattdessen mein Geld zurückbekommen?"], ["Can I speak to the manager?", "Kann ich mit der Leitung sprechen?"]],
      talk: `
@a Hello. I heard you have a problem with a coffee maker? = Hallo. Sie haben ein Problem mit einer Kaffeemaschine?
? Erkläre das Problem genau.
> water|hot|coffee|leak|work|broken|turn|stop|noise|floor|cold
* Yes, the water doesn't get hot. = Ja, das Wasser wird nicht heiß.
* It leaks. There's water everywhere. = Sie tropft. Überall ist Wasser.
~ What's wrong with it? Is it broken? = Was stimmt nicht damit? Ist sie kaputt?
@b I see. Did you follow the instructions? = Verstehe. Haben Sie sich an die Anleitung gehalten?
? Sag, was du getan hast.
> #yes|read|followed|everything|twice|did|step|tried|exactly
* Yes, I read everything and tried it twice. = Ja, ich habe alles gelesen und es zweimal versucht.
* Yes, I followed every step. = Ja, ich habe jeden Schritt befolgt.
~ Did you read the little book in the box? = Haben Sie das kleine Heft in der Schachtel gelesen?
@c Okay. It's more than two weeks, so I can only give you store credit. = Okay. Es ist mehr als zwei Wochen her, also kann ich Ihnen nur einen Gutschein geben.
? Erkläre, warum dir ein Gutschein nicht hilft.
> friday|fly|flight|home|germany|leave|leaving|live|visit|visiting|only here|use|help me|come back|money|cash|refund
* That doesn't help me. I'm only here until Friday. = Das hilft mir nicht. Ich bin nur bis Freitag hier.
* I live in Germany. I can't use store credit. = Ich lebe in Deutschland. Ich kann keinen Gutschein nutzen.
~ With store credit you can buy something else here. Is that okay? = Mit dem Gutschein können Sie hier etwas anderes kaufen. Ist das okay?
@d I understand, but that's our policy. = Ich verstehe, aber das ist unsere Regel.
? Bleib freundlich, aber gib nicht auf.
> manager|boss|supervisor|someone else|exception|please|but|instead|could you|possible|ask|understand -> e/m
* I understand, but could you make an exception? = Ich verstehe, aber könnten Sie eine Ausnahme machen?
* Can I speak to the manager, please? = Kann ich bitte mit der Leitung sprechen?
~ I'm sorry, those are the rules. = Tut mir leid, das sind die Regeln.
@e Well, it is broken, that's true. How did you pay? = Na ja, sie ist kaputt, das stimmt. Wie haben Sie bezahlt?
? Sag, wie du bezahlt hast.
> card|cash|credit|visa|paid -> f
* I paid by card. = Ich habe mit Karte bezahlt.
* In cash. = Bar.
~ Cash or card? = Bar oder mit Karte?
@m I'm the manager today. Tell me, what would be a good solution for you? = Ich bin heute die Leitung. Sagen Sie mir, was wäre für Sie eine gute Lösung?
? Sag klar, was du möchtest.
> money|refund|cash|back|new -> f
* I'd like my money back, please. = Ich hätte gern mein Geld zurück.
* A refund would be great. = Eine Erstattung wäre toll.
~ What would you like us to do? = Was sollen wir tun?
@f All right. I can do a refund, but there's a ten dollar fee. = In Ordnung. Ich kann das Geld erstatten, aber es kostet zehn Dollar Gebühr.
? Stimmst du zu? Du darfst auch sagen, dass du das nicht fair findest.
> #no|fair|fee|why|broken|fault|pay|but -> nofee
> #yes|deal|agree -> fee
* That's not fair. It was broken. = Das ist nicht fair. Sie war kaputt.
* Okay, that's fine. = Okay, das ist in Ordnung.
~ You get your money back, minus ten dollars. Okay? = Sie bekommen Ihr Geld zurück, minus zehn Dollar. Okay?
@nofee+ You're right. No fee, then. Here's your refund. = Sie haben recht. Dann keine Gebühr. Hier ist Ihr Geld.
@fee+ Thank you for understanding. Have a safe flight home! = Danke für Ihr Verständnis. Guten Heimflug!` },
    { goal: "Eine Online-Bestellung kam falsch an, und die Zeit ist knapp. Erkläre alles und setz dich durch.",
      keys: [["I ordered two, but I only got one.", "Ich habe zwei bestellt, aber nur eins bekommen."], ["That's not what we agreed on.", "Das war so nicht vereinbart."], ["Just to make sure I understand.", "Nur damit ich es richtig verstehe."]],
      talk: `
@a Thanks for waiting. So, tell me from the beginning, what happened with your order? = Danke fürs Warten. Also, erzählen Sie mal von vorn, was ist mit Ihrer Bestellung passiert?
? Erzähl der Reihe nach: zwei Jacken bestellt, nur eine kam, und die ist falsch.
> ordered & one|wrong|only|blue|red|color|size|missing|small|two
* I ordered two jackets, but I only got one, and it's the wrong size. = Ich habe zwei Jacken bestellt, aber nur eine bekommen, und sie hat die falsche Größe.
* First I ordered two jackets. Then only one came, and the color was wrong. = Erst habe ich zwei Jacken bestellt. Dann kam nur eine, und die Farbe war falsch.
~ So you ordered something online. What was wrong with it? = Sie haben also online bestellt. Was war falsch?
@b Hmm, according to the system, both were delivered on Tuesday. = Hm, laut System wurden beide am Dienstag geliefert.
? Widersprich: Das stimmt nicht.
> #no|one|only|wrong|mistake|true|right|but|never|package|box|check
* That can't be right. There was only one jacket in the box. = Das kann nicht stimmen. Es war nur eine Jacke im Paket.
* No, I only got one package. = Nein, ich habe nur ein Paket bekommen.
~ The computer says you have both. Is that wrong? = Der Computer sagt, Sie haben beide. Ist das falsch?
@c Is it possible that a neighbor took the other package? = Kann es sein, dass ein Nachbar das andere Paket angenommen hat?
? Sag, was du schon geprüft hast.
> asked|ask|checked|neighbor|nobody|no one|#no|already|everyone|looked
* No, I already asked the neighbors. = Nein, ich habe die Nachbarn schon gefragt.
* I checked everywhere. Nobody has it. = Ich habe überall nachgesehen. Niemand hat es.
~ Did you ask the people next door? = Haben Sie die Leute nebenan gefragt?
@d Okay, I believe you. I can order the jackets again, but it'll take about ten days. = Okay, ich glaube Ihnen. Ich kann die Jacken neu bestellen, aber es dauert etwa zehn Tage.
? Das ist zu spät. Erkläre warum und schlag etwas anderes vor.
> late|long|birthday|friday|leave|leaving|fly|home|faster|sooner|here|store|instead|refund|money|express|week
* That's too late. We're leaving on Friday. Do you have them here in the store? = Das ist zu spät. Wir reisen am Freitag ab. Haben Sie sie hier im Laden?
* That's too long. Could you send them faster? = Das dauert zu lange. Könnten Sie sie schneller schicken?
~ Ten days. Is that okay for you? = Zehn Tage. Ist das für Sie in Ordnung?
@e We have one here in the right size, but it's twenty dollars more than online. = Wir haben hier eine in der richtigen Größe, aber sie kostet zwanzig Dollar mehr als online.
? Mach klar, dass der Fehler nicht bei dir liegt.
> mistake|fault|fair|same price|online price|your|should|why|already paid|agreed|pay
* It wasn't my mistake. I'd like the same price, please. = Es war nicht mein Fehler. Ich hätte gern denselben Preis.
* I don't think I should pay more. = Ich finde nicht, dass ich mehr zahlen sollte.
~ It's twenty dollars extra. Do you want it? = Es kostet zwanzig Dollar extra. Möchten Sie sie?
@f Fair enough, same price. For the second one, I can refund the money or ship it to Germany for free. = Einverstanden, derselbe Preis. Für die zweite kann ich das Geld erstatten oder sie kostenlos nach Deutschland schicken.
? Wähl eins davon und begründe kurz.
> refund|money|back -> g
> ship|send|germany|mail|deliver -> h
* Please refund the money. That's easier for me. = Bitte erstatten Sie das Geld. Das ist einfacher für mich.
* Please ship it to Germany, because it's a present. = Bitte schicken Sie sie nach Deutschland, weil sie ein Geschenk ist.
~ The money back, or the jacket by mail? = Das Geld zurück oder die Jacke per Post?
@g Okay. So you take one today, and you'll see the refund in five to seven days. Any questions? = Okay. Sie nehmen also heute eine mit, und die Erstattung kommt in fünf bis sieben Tagen. Noch Fragen?
? Wiederhole in eigenen Worten, was vereinbart ist.
> one|jacket & refund|money|day|week|today -> win
> refund|money & day|week|five|seven -> win
* So I take one jacket today, and the money comes back in about a week, right? = Ich nehme also heute eine Jacke mit, und das Geld kommt in etwa einer Woche zurück, richtig?
* Just to make sure, the refund takes five to seven days? = Nur zur Sicherheit, die Erstattung dauert fünf bis sieben Tage?
~ Can you repeat that for me, so we both have it right? = Können Sie das kurz wiederholen, damit wir es beide richtig haben?
@h Okay. So you take one today, and the other one arrives in Germany in two to three weeks. Any questions? = Okay. Sie nehmen also heute eine mit, und die andere kommt in zwei bis drei Wochen in Deutschland an. Noch Fragen?
? Wiederhole in eigenen Worten, was vereinbart ist.
> one|jacket & week|germany|other|second -> win
> week|germany & free|two|three|arrive|come -> win
* So I take one today, and the other jacket comes to Germany in two or three weeks, right? = Ich nehme also heute eine mit, und die andere Jacke kommt in zwei oder drei Wochen nach Deutschland, richtig?
* Just to make sure, shipping to Germany is free? = Nur zur Sicherheit, der Versand nach Deutschland ist kostenlos?
~ Can you repeat that for me, so we both have it right? = Können Sie das kurz wiederholen, damit wir es beide richtig haben?
@win+ Exactly. I'm sorry for the trouble, and thanks for being so clear. = Genau. Entschuldigen Sie die Umstände, und danke, dass Sie es so klar erklärt haben.` },
  ],
},
{
  id: "bill", group: "alltag", persona: "waitress", title: "Falsche Rechnung", place: "Im Restaurant", topics: ["restaurant"], words: ["food", "kitchen"], lessons: ["g11", "g22"],
  stages: [
    { goal: "Bezahle dein Essen.",
      keys: [["Can I have the check, please?", "Kann ich bitte zahlen?"], ["Everything was great.", "Alles war toll."], ["I'll pay by card.", "Ich zahle mit Karte."]],
      talk: `
@a How was everything? = Hat es geschmeckt?
? Sag, wie es war.
> good|great|delicious|nice|fine|loved|excellent|wonderful|perfect|okay|tasty|#yes
* It was delicious, thank you. = Es war köstlich, danke.
* Everything was great. = Alles war toll.
~ Did you like the food? = Hat Ihnen das Essen geschmeckt?
@b I'm glad to hear that. Would you like some dessert? = Das freut mich. Möchten Sie noch einen Nachtisch?
? Lehne ab und bitte um die Rechnung, oder bestell etwas.
> check|bill|pay|#no|full -> d
> #yes|cake|pie|ice cream|coffee|dessert -> c
* No, thank you. Just the check, please. = Nein, danke. Nur die Rechnung, bitte.
* Yes, a piece of apple pie, please. = Ja, ein Stück Apfelkuchen, bitte.
~ Dessert, or just the check? = Nachtisch oder nur die Rechnung?
@c Good choice. And after that, the check? = Gute Wahl. Und danach die Rechnung?
? Sag ja.
> #yes|check|bill
* Yes, please. = Ja, bitte.
* Yes, and then the check, please. = Ja, und dann die Rechnung, bitte.
~ Shall I bring the check with it? = Soll ich die Rechnung mitbringen?
@d Here you go. Cash or card? = Bitte sehr. Bar oder mit Karte?
? Sag, wie du bezahlst.
> card|cash|credit|visa
* I'll pay by card. = Ich zahle mit Karte.
* Cash, please. = Bar, bitte.
~ How would you like to pay? = Wie möchten Sie bezahlen?
@e+ Thank you so much. Have a great evening! = Vielen Dank. Einen schönen Abend noch!` },
    { goal: "Bestell mit einem Sonderwunsch, denn du verträgst keine Nüsse.",
      keys: [["I'm allergic to nuts.", "Ich bin gegen Nüsse allergisch."], ["Does it come with fries?", "Sind da Pommes dabei?"], ["Without onions, please.", "Ohne Zwiebeln, bitte."]],
      talk: `
@a Hi, I'm Kim. Are you ready to order? = Hallo, ich bin Kim. Möchten Sie bestellen?
? Bestell den Hähnchensalat.
> salad|chicken|have|take|order|like
* I'd like the chicken salad, please. = Ich hätte gern den Hähnchensalat.
* Can I have the salad, please? = Kann ich den Salat haben, bitte?
~ What would you like to eat? = Was möchten Sie essen?
@b Good choice. Any allergies I should know about? = Gute Wahl. Haben Sie Allergien, von denen ich wissen sollte?
? Sag, dass du keine Nüsse verträgst.
> nut|nuts|peanut|allergic|walnut
* Yes, I'm allergic to nuts. = Ja, ich bin gegen Nüsse allergisch.
* I can't eat nuts. = Ich darf keine Nüsse essen.
~ Is there anything you can't eat? = Gibt es etwas, das Sie nicht essen dürfen?
@c Good to know. The salad comes with walnuts, but we can leave them out. = Gut zu wissen. Im Salat sind Walnüsse, aber wir können sie weglassen.
? Bitte darum.
> #yes|leave|without|no nuts|out
* Yes, please leave them out. = Ja, bitte lassen Sie sie weg.
* That would be great. Without nuts, please. = Das wäre toll. Ohne Nüsse, bitte.
~ So no walnuts, right? = Also keine Walnüsse, richtig?
@d Got it. And what kind of dressing: ranch, Italian or honey mustard? = Alles klar. Und welches Dressing: Ranch, Italienisch oder Honig-Senf?
? Wähl eins oder frag, was darin ist.
> ranch|italian|honey|mustard -> e
> what|in it|recommend|nuts|which|know -> d2
* Italian, please. = Italienisch, bitte.
* What's in the ranch dressing? = Was ist im Ranch-Dressing?
~ Ranch, Italian or honey mustard? = Ranch, Italienisch oder Honig-Senf?
@d2 Ranch is creamy, with herbs and garlic. No nuts in any of them. = Ranch ist cremig, mit Kräutern und Knoblauch. In keinem sind Nüsse.
? Entscheide dich jetzt.
> ranch|italian|honey|mustard|that|try|one|#yes
* Then I'll try the ranch. = Dann probiere ich das Ranch.
* Honey mustard, please. = Honig-Senf, bitte.
~ Which one would you like? = Welches hätten Sie gern?
@e And to drink? = Und zu trinken?
? Bestell ein Getränk.
> water|tea|coffee|juice|lemonade|coke|beer|wine|soda|nothing
* Just water, please. = Nur Wasser, bitte.
* An iced tea without sugar, please. = Einen Eistee ohne Zucker, bitte.
~ Water, tea, a soda? = Wasser, Tee, eine Limo?
@f+ Perfect. One salad, no nuts. I'll be right back with your drink. = Prima. Ein Salat, keine Nüsse. Ihr Getränk kommt sofort.` },
    { goal: "Du bekommst das falsche Essen. Kläre das freundlich.",
      keys: [["This isn't what I ordered.", "Das habe ich nicht bestellt."], ["I ordered the soup.", "Ich habe die Suppe bestellt."], ["How long will it take?", "Wie lange dauert es?"]],
      talk: `
@a Here we go, one cheeseburger with fries. Enjoy! = Bitte sehr, ein Cheeseburger mit Pommes. Guten Appetit!
? Das ist falsch. Du hattest Suppe bestellt.
> soup|ordered|wrong|mistake|not what|not my|sorry|excuse
* Excuse me, this isn't what I ordered. = Entschuldigung, das habe ich nicht bestellt.
* I'm sorry, I ordered the soup. = Entschuldigung, ich habe die Suppe bestellt.
~ Is something wrong? = Stimmt etwas nicht?
@b Oh no, I'm so sorry! What did you order? = Oh nein, das tut mir so leid! Was hatten Sie bestellt?
? Sag es noch einmal genau.
> soup|tomato|chicken|bread|vegetable
* The tomato soup with bread. = Die Tomatensuppe mit Brot.
* I ordered the chicken soup. = Ich habe die Hühnersuppe bestellt.
~ Which dish was it? The soup? = Welches Gericht war es? Die Suppe?
@c Right, the soup. Bad news, though: we just ran out of it. = Stimmt, die Suppe. Leider gibt es schlechte Nachrichten: Die ist gerade ausgegangen.
? Frag nach einer Alternative oder nimm etwas anderes.
> else|other|recommend|instead|what|have|menu|salad|sandwich|then|take|burger|keep|okay
* What else can you recommend? = Was können Sie sonst empfehlen?
* Then I'll have a sandwich instead. = Dann nehme ich stattdessen ein Sandwich.
~ We don't have any soup left. Would you like something else? = Wir haben keine Suppe mehr. Möchten Sie etwas anderes?
@d The grilled cheese sandwich is really good, and it comes with a small salad. = Das Käsesandwich vom Grill ist richtig gut, und es gibt einen kleinen Salat dazu.
? Nimm es und frag, wie lange es dauert.
> long|take|wait|minutes|fast|#yes|sounds|have|good
* That sounds good. How long will it take? = Das klingt gut. Wie lange dauert es?
* Okay, I'll have that. Is it quick? = Okay, das nehme ich. Geht das schnell?
~ Would you like the grilled cheese? = Möchten Sie das Käsesandwich?
@e About ten minutes. Would you like something while you wait? It's on us. = Etwa zehn Minuten. Möchten Sie in der Zwischenzeit etwas? Das geht aufs Haus.
? „On us“ heißt: Es kostet nichts. Nimm etwas oder lehne ab.
> #yes|coffee|tea|water|drink|juice|bread|kind|nice|thank -> f
> #no -> f
* That's very kind. A coffee, please. = Das ist sehr nett. Einen Kaffee, bitte.
* No, thank you. I'm fine. = Nein, danke. Alles gut.
~ A free drink, maybe? = Vielleicht ein Getränk umsonst?
@f+ Thanks for being so patient. I'll bring everything as fast as I can. = Danke für Ihre Geduld. Ich bringe alles so schnell ich kann.` },
    { goal: "Auf der Rechnung stehen Dinge, die ihr nicht hattet. Lass sie berichtigen.",
      keys: [["I think there's a mistake.", "Ich glaube, da ist ein Fehler."], ["We only had two coffees.", "Wir hatten nur zwei Kaffee."], ["Is the tip included?", "Ist das Trinkgeld schon dabei?"]],
      talk: `
@a Here's your check. Take your time, no rush. = Hier ist Ihre Rechnung. Lassen Sie sich Zeit.
? Da stimmt etwas nicht. Sprich es an.
> mistake|wrong|right|error|problem|check|too much|look|question|sorry|excuse
* Excuse me, I think there's a mistake. = Entschuldigung, ich glaube, da ist ein Fehler.
* Could you check this again, please? = Könnten Sie das bitte noch einmal prüfen?
~ Is everything okay with the check? = Ist mit der Rechnung alles in Ordnung?
@b Oh, really? What seems to be wrong? = Oh, wirklich? Was stimmt denn nicht?
? Es stehen vier Kaffee darauf. Ihr hattet zwei.
> two|four|coffee|only|too many
* It says four coffees, but we only had two. = Da stehen vier Kaffee, aber wir hatten nur zwei.
* We didn't have four coffees. We had two. = Wir hatten nicht vier Kaffee. Wir hatten zwei.
~ Which part is wrong? The food or the drinks? = Was ist falsch? Das Essen oder die Getränke?
@c Hmm, but refills aren't free for the special coffee. = Hm, aber beim besonderen Kaffee ist Nachschenken nicht umsonst.
? Niemand hat euch das gesagt. Erkläre das höflich.
> know|told|said|nobody|no one|did not|menu|thought|say|normal|regular
* Nobody told us that. We thought it was free. = Das hat uns niemand gesagt. Wir dachten, es ist umsonst.
* I didn't know that. It's not on the menu. = Das wusste ich nicht. Es steht nicht in der Karte.
~ You had two refills, right? = Sie hatten zweimal nachgeschenkt bekommen, oder?
@d That's true, I should have told you. I'll take the coffees off. Anything else? = Das stimmt, das hätte ich Ihnen sagen sollen. Ich nehme die Kaffees herunter. Sonst noch etwas?
? Es steht auch ein Kuchen darauf, den ihr nicht hattet.
> cake|pie|dessert|have|order|eat|also
* Yes, we didn't order the cake. = Ja, den Kuchen haben wir nicht bestellt.
* There's also a cake. We didn't have any dessert. = Da steht auch ein Kuchen. Wir hatten keinen Nachtisch.
~ Is the rest correct? The cake, too? = Stimmt der Rest? Auch der Kuchen?
@e Oh my, that belongs to table six. I'm really embarrassed. = Ach je, der gehört zu Tisch sechs. Das ist mir wirklich peinlich.
? Nimm es ihr nicht übel.
> okay|worry|problem|happen|fine|mind|right|matter|good
* Don't worry, it can happen. = Machen Sie sich keine Sorgen, das kann passieren.
* That's okay, no problem. = Schon gut, kein Problem.
~ I'm so sorry about this. = Es tut mir so leid.
@f You're very kind. Here's the new check: thirty-two dollars. = Sie sind sehr nett. Hier ist die neue Rechnung: zweiunddreißig Dollar.
? Frag, ob das Trinkgeld schon dabei ist.
> tip|included|service|extra
* Is the tip included? = Ist das Trinkgeld schon dabei?
* Does that include the tip? = Ist darin das Trinkgeld enthalten?
~ Thirty-two dollars in total. Any questions? = Zweiunddreißig Dollar insgesamt. Noch Fragen?
@g No, it isn't. Most people leave about twenty percent. = Nein. Die meisten geben etwa zwanzig Prozent.
? Sag, wie viel du insgesamt zahlst.
> thirty|forty|make it|keep|change|percent|dollar|card|total
* Then make it thirty-eight, please. = Dann machen Sie achtunddreißig, bitte.
* Here's forty. Keep the change. = Hier sind vierzig. Stimmt so.
~ How much would you like to pay in total? = Wie viel möchten Sie insgesamt zahlen?
@h+ Thank you, that's very generous. Come back soon! = Danke, das ist sehr großzügig. Kommen Sie bald wieder!` },
    { goal: "Eine Feier für zehn Personen ist schiefgegangen: Der Tisch ist weg. Finde mit Kim eine gute Lösung.",
      keys: [["I made a reservation two weeks ago.", "Ich habe vor zwei Wochen reserviert."], ["What can you offer us?", "Was können Sie uns anbieten?"], ["That would work for us.", "Das würde für uns passen."]],
      talk: `
@a Good evening! Oh, I'm afraid we're completely full tonight. = Guten Abend! Oh, leider sind wir heute komplett voll.
? Du hast reserviert, für zehn Personen. Sag das.
> reservation|reserved|booked|table|called|ten
* But I made a reservation for ten people. = Aber ich habe für zehn Personen reserviert.
* That can't be. I booked a table two weeks ago. = Das kann nicht sein. Ich habe vor zwei Wochen einen Tisch reserviert.
~ Do you have a reservation? = Haben Sie reserviert?
@b I don't see anything under tonight. When did you call, and who did you speak to? = Für heute sehe ich nichts. Wann haben Sie angerufen, und mit wem haben Sie gesprochen?
? Antworte auf beide Fragen, so gut du kannst.
> week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|ago|man|woman|name|remember|lady|online
* I called two weeks ago. I spoke to a man, but I don't remember his name. = Ich habe vor zwei Wochen angerufen. Ich habe mit einem Mann gesprochen, aber ich weiß seinen Namen nicht mehr.
* It was on a Monday, and I talked to a young woman. = Es war an einem Montag, und ich habe mit einer jungen Frau gesprochen.
~ Do you remember when you called? = Wissen Sie noch, wann Sie angerufen haben?
@c Oh. He wrote it down for tomorrow. That's our mistake, but I really don't have a table for ten. = Oh. Er hat es für morgen eingetragen. Das ist unser Fehler, aber ich habe wirklich keinen Tisch für zehn.
? Mach deutlich, wie wichtig der Abend ist, und frag, was möglich ist.
> birthday|important|family|special|party|anniversary|offer|do|possible|solution|now|wait
* It's my son's birthday. What can you offer us? = Mein Sohn hat Geburtstag. Was können Sie uns anbieten?
* This is a very important evening for us. Is there anything you can do? = Das ist ein sehr wichtiger Abend für uns. Können Sie irgendetwas tun?
~ I'm really sorry. Would tomorrow work for you? = Es tut mir wirklich leid. Würde morgen gehen?
@d I could give you two tables of five, but one of them is outside. = Ich könnte Ihnen zwei Fünfertische geben, aber einer davon ist draußen.
? Sag, was dir daran nicht gefällt, und schlag etwas vor.
> cold|together|outside|inside|separate|wait|later|move|push|kids|children|prefer|rather
* We'd rather sit together. Could you move the tables? = Wir würden lieber zusammensitzen. Könnten Sie die Tische zusammenschieben?
* It's too cold outside for the kids. Could we wait for a table inside? = Draußen ist es für die Kinder zu kalt. Könnten wir auf einen Tisch drinnen warten?
~ Five people inside and five outside. Is that all right? = Fünf drinnen und fünf draußen. Geht das?
@e If you can wait forty minutes, I can put two tables together inside. = Wenn Sie vierzig Minuten warten können, stelle ich drinnen zwei Tische zusammen.
? Vierzig Minuten sind lang, die Kinder haben Hunger. Verhandle.
> hungry|kids|children|snack|drink|appetizer|something|long|faster|meanwhile|bring|free
* That's quite long, and the kids are hungry. Could we get some snacks while we wait? = Das ist ziemlich lang, und die Kinder haben Hunger. Könnten wir in der Zeit etwas Kleines bekommen?
* Okay, but could you bring us something to drink? = Okay, aber könnten Sie uns etwas zu trinken bringen?
~ Forty minutes. Can you wait that long? = Vierzig Minuten. Können Sie so lange warten?
@f Of course. Drinks and appetizers are on the house. Would you like to order the main dishes now, to save time? = Natürlich. Getränke und Vorspeisen gehen aufs Haus. Möchten Sie die Hauptgerichte jetzt schon bestellen, um Zeit zu sparen?
? Stimm zu und nenn einen Sonderwunsch: Jemand isst kein Fleisch.
> meat|vegetarian|vegan|fish|#yes|order|menu
* Good idea. One of us doesn't eat meat. = Gute Idee. Einer von uns isst kein Fleisch.
* Yes, please. Do you have something vegetarian? = Ja, bitte. Haben Sie etwas Vegetarisches?
~ Shall I bring the menus? Any special wishes? = Soll ich die Karten bringen? Haben Sie besondere Wünsche?
@g We have a great mushroom pasta. So, let me make sure I've got everything. Can you sum it up for me? = Wir haben eine tolle Pilzpasta. Ich will sichergehen, dass ich alles habe. Fassen Sie es kurz zusammen?
? Fass zusammen: Tisch drinnen in 40 Minuten, Snacks gratis, einmal ohne Fleisch.
> forty|minutes|inside|table|wait & snack|drink|free|vegetarian|meat|appetizer|pasta|house
* We wait forty minutes for a table inside, the drinks are free, and one meal is without meat. = Wir warten vierzig Minuten auf einen Tisch drinnen, die Getränke sind umsonst, und ein Essen ist ohne Fleisch.
* So a table inside in forty minutes, free snacks, and one vegetarian dish. = Also ein Tisch drinnen in vierzig Minuten, Snacks umsonst und ein vegetarisches Gericht.
~ What did we say about the table and the food? = Was haben wir zum Tisch und zum Essen gesagt?
@h+ Perfect. And there'll be a birthday cake from us, too. Thank you for giving us a second chance. = Perfekt. Und von uns gibt es auch einen Geburtstagskuchen. Danke für die zweite Chance.` },
  ],
},
{
  id: "doctor", group: "alltag", persona: "doctor", title: "Beim Arzt", place: "In der Praxis", topics: ["doctor"], words: ["body", "health"], lessons: ["g16", "g19"],
  stages: [
    { goal: "Sag, was dir fehlt.",
      keys: [["I have a cough.", "Ich habe Husten."], ["It started on Monday.", "Es hat am Montag angefangen."], ["Thank you, doctor.", "Danke."]],
      talk: `
@a Hello, I'm Dr. Patel. What brings you in today? = Guten Tag, ich bin Dr. Patel. Was führt Sie heute her?
? Du hast Husten. Sag es.
> cough|cold|throat|headache|fever|pain|hurt|sick|feel
* I have a bad cough. = Ich habe starken Husten.
* I don't feel well. I have a cough. = Mir geht es nicht gut. Ich habe Husten.
~ How do you feel? Do you have any pain? = Wie fühlen Sie sich? Haben Sie Schmerzen?
@b I'm sorry to hear that. How long have you had it? = Das tut mir leid. Wie lange haben Sie das schon?
? Sag, seit wann.
> day|week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|yesterday|since|for|ago
* For three days. = Seit drei Tagen.
* It started on Monday. = Es hat am Montag angefangen.
~ Since when? Two days, a week? = Seit wann? Zwei Tage, eine Woche?
@c Do you have a fever, too? = Haben Sie auch Fieber?
? Antworte.
> #yes|little|hot -> d
> #no|think|sure -> d
* Yes, a little. = Ja, ein bisschen.
* No, I don't think so. = Nein, ich glaube nicht.
~ Do you feel hot? = Ist Ihnen heiß?
@d Okay. Drink a lot of tea and get some rest. This syrup will help. = Okay. Trinken Sie viel Tee und ruhen Sie sich aus. Dieser Saft hilft.
? Bedanke dich.
> thank|thanks|okay|#yes|will
* Thank you, doctor. = Danke.
* Okay, I will. Thank you. = Okay, mache ich. Danke.
~ Is that okay for you? = Ist das in Ordnung für Sie?
@e+ You're welcome. Feel better soon! = Gern geschehen. Gute Besserung!` },
    { goal: "Beschreib deine Beschwerden genau, damit dir gezielt geholfen wird.",
      keys: [["It hurts when I walk.", "Es tut weh, wenn ich gehe."], ["I take pills for my blood pressure.", "Ich nehme Tabletten gegen Bluthochdruck."], ["How often should I take it?", "Wie oft soll ich es nehmen?"]],
      talk: `
@a Good morning. What seems to be the problem? = Guten Morgen. Was fehlt Ihnen denn?
? Dein Knie tut weh. Sag es.
> knee|leg|hurt|pain|walk
* My knee hurts. = Mein Knie tut weh.
* I have pain in my knee. = Ich habe Schmerzen im Knie.
~ Where does it hurt? = Wo tut es weh?
@b When does it hurt the most? = Wann tut es am meisten weh?
? Beschreib, wann.
> walk|stairs|night|morning|stand|sit|up|run|when|always|move|bend
* It hurts when I walk up the stairs. = Es tut weh, wenn ich die Treppe hochgehe.
* Mostly at night. = Meistens nachts.
~ When you walk, or when you sit? = Beim Gehen oder beim Sitzen?
@c Did you fall or bump into something? = Sind Sie gestürzt oder haben sich gestoßen?
? Erzähl kurz, was passiert ist. Du bist auf dem Eis ausgerutscht.
> ice|fell|fall|slip|snow|#yes -> d
> #no|know|remember -> d
* Yes, I slipped on the ice. = Ja, ich bin auf dem Eis ausgerutscht.
* I fell two days ago. = Ich bin vor zwei Tagen gestürzt.
~ Did something happen? A fall, maybe? = Ist etwas passiert? Vielleicht ein Sturz?
@d I see. Are you taking any medication? = Verstehe. Nehmen Sie Medikamente?
? Du nimmst Tabletten gegen Bluthochdruck.
> blood|pressure|pill|tablet|take|medicine|medication|#no
* Yes, I take pills for my blood pressure. = Ja, ich nehme Tabletten gegen Bluthochdruck.
* Only something for my blood pressure. = Nur etwas gegen den Blutdruck.
~ Do you take any pills every day? = Nehmen Sie jeden Tag Tabletten?
@e Good to know. I'll give you a cream for the knee. = Gut zu wissen. Ich gebe Ihnen eine Salbe für das Knie.
? Frag, wie oft du sie nehmen sollst.
> how often|often|how many|times|when|use|day
* How often should I use it? = Wie oft soll ich sie verwenden?
* How many times a day? = Wie oft am Tag?
~ Do you have any questions about the cream? = Haben Sie Fragen zu der Salbe?
@f Twice a day, in the morning and at night. And no long walks this week. = Zweimal am Tag, morgens und abends. Und diese Woche keine langen Spaziergänge.
? Wiederhole es kurz, damit alles klar ist.
> twice|two|morning|night|evening|okay|walk|thank
* So twice a day, morning and night. = Also zweimal am Tag, morgens und abends.
* Okay, two times a day and no long walks. = Okay, zweimal am Tag und keine langen Spaziergänge.
~ How often will you use it? = Wie oft werden Sie sie verwenden?
@g+ Exactly. Come back if it isn't better in a week. = Genau. Kommen Sie wieder, wenn es in einer Woche nicht besser ist.` },
    { goal: "Die Ärztin versteht dich falsch. Stell es richtig.",
      keys: [["That's not what I meant.", "So habe ich das nicht gemeint."], ["I mean the left side.", "Ich meine die linke Seite."], ["It gets worse at night.", "Nachts wird es schlimmer."]],
      talk: `
@a Hi. The nurse wrote down that you have stomach pain? = Hallo. Die Schwester hat notiert, dass Sie Bauchschmerzen haben?
? Das stimmt nicht. Es ist der Rücken.
> back|#no|not stomach|wrong|mean
* No, it's not my stomach. It's my back. = Nein, es ist nicht der Bauch. Es ist der Rücken.
* That's not right. I have back pain. = Das stimmt nicht. Ich habe Rückenschmerzen.
~ So your stomach hurts, right? = Ihr Bauch tut also weh, richtig?
@b Oh, thank you for telling me. Is it the upper back or the lower back? = Oh, danke, dass Sie es sagen. Ist es der obere oder der untere Rücken?
? Es ist unten, auf der linken Seite.
> lower|down|left|bottom|low
* The lower back, on the left side. = Der untere Rücken, auf der linken Seite.
* Down here, on the left. = Hier unten, links.
~ Up here or down here? = Hier oben oder hier unten?
@c And you've had this pain for a year? = Und diese Schmerzen haben Sie seit einem Jahr?
? Nein, erst seit einer Woche.
> week|#no|not a year|days
* No, only for a week. = Nein, erst seit einer Woche.
* Not a year, one week. = Kein Jahr, eine Woche.
~ A year is a long time! = Ein Jahr ist eine lange Zeit!
@d Ah, a week. Is it getting better or worse? = Ah, eine Woche. Wird es besser oder schlimmer?
? Beschreib es. Nachts ist es schlimmer.
> worse|better|night|same|evening|sleep|morning
* It gets worse at night. I can't sleep. = Nachts wird es schlimmer. Ich kann nicht schlafen.
* It's a little better in the morning. = Morgens ist es ein bisschen besser.
~ Is it the same all day? = Ist es den ganzen Tag gleich?
@e I'd like to give you ibuprofen. Is that okay? = Ich möchte Ihnen Ibuprofen geben. Ist das in Ordnung?
? Du verträgst es nicht, dein Magen macht Probleme.
> stomach|allergic|can not|not|other|something else|problem|sick
* I can't take that. It upsets my stomach. = Das kann ich nicht nehmen. Es schlägt mir auf den Magen.
* Not really. I had problems with it before. = Eher nicht. Ich hatte damit schon Probleme.
~ Have you taken ibuprofen before? = Haben Sie schon einmal Ibuprofen genommen?
@f Good that you said that. Then I'll give you something else, one pill before bed. Clear? = Gut, dass Sie das sagen. Dann gebe ich Ihnen etwas anderes, eine Tablette vor dem Schlafen. Alles klar?
? Bestätige es in eigenen Worten.
> one|bed|night|evening|before|pill
* Yes, one pill before I go to bed. = Ja, eine Tablette, bevor ich ins Bett gehe.
* Okay, one every evening. = Okay, jeden Abend eine.
~ How many pills, and when? = Wie viele Tabletten, und wann?
@g+ That's right. And thank you for correcting me. That really helps. = Richtig. Und danke, dass Sie mich korrigiert haben. Das hilft sehr.` },
    { goal: "Die Behandlung wirkt nicht. Erkläre, was du brauchst, und finde eine andere Lösung.",
      keys: [["The medicine isn't helping.", "Das Medikament hilft nicht."], ["Are there any side effects?", "Gibt es Nebenwirkungen?"], ["Is there another option?", "Gibt es eine andere Möglichkeit?"]],
      talk: `
@a Welcome back. How have you been since last week? = Willkommen zurück. Wie ging es Ihnen seit letzter Woche?
? Sag, dass das Mittel nicht hilft und was es auslöst.
> help|better|worse|dizzy|tired|sick|same|medicine|pill|still
* The medicine isn't helping, and it makes me dizzy. = Das Medikament hilft nicht, und mir wird davon schwindelig.
* Not better. I still have pain, and I'm always tired. = Nicht besser. Ich habe immer noch Schmerzen und bin immer müde.
~ Did the pills help? = Haben die Tabletten geholfen?
@b I'm sorry. Did you take them every day, with food? = Das tut mir leid. Haben Sie sie jeden Tag genommen, zum Essen?
? Sag ehrlich, wie du sie genommen hast.
> #yes|every|breakfast|dinner|food|meal|forgot|without|sometimes|once|#no
* Yes, every day after breakfast. = Ja, jeden Tag nach dem Frühstück.
* I forgot them twice, and I took them without food. = Ich habe sie zweimal vergessen und ohne Essen genommen.
~ When did you take them? = Wann haben Sie sie genommen?
@c We could double the dose. = Wir könnten die Dosis verdoppeln.
? Das möchtest du nicht. Sag warum und frag nach etwas anderem.
> #no|dizzy|rather|other|another|different|option|less|worried|instead|side
* I'd rather not. Is there another option? = Lieber nicht. Gibt es eine andere Möglichkeit?
* I'm worried about that, because I already feel dizzy. = Das macht mir Sorgen, weil mir jetzt schon schwindelig ist.
~ Two pills a day instead of one. What do you think? = Zwei Tabletten am Tag statt einer. Was meinen Sie?
@d I understand. We could try physical therapy, or a different medicine. = Ich verstehe. Wir könnten Krankengymnastik versuchen oder ein anderes Medikament.
? Entscheide dich und begründe.
> therapy|exercise -> t
> medicine|different|pill|other|second -> m
* I'd like to try the therapy, because I don't like pills. = Ich möchte die Krankengymnastik versuchen, weil ich Tabletten nicht mag.
* A different medicine would be better, because I'm only here for two weeks. = Ein anderes Medikament wäre besser, weil ich nur zwei Wochen hier bin.
~ Which one sounds better to you? = Was klingt für Sie besser?
@t Good choice. You'd need three appointments a week. Can you manage that? = Gute Wahl. Sie bräuchten drei Termine pro Woche. Schaffen Sie das?
? Das ist viel. Schlag weniger vor.
> two|once|twice|much|many|often|less|only|drive|car|#no|#yes -> f
* That's a lot. Would twice a week be enough? = Das ist viel. Würde zweimal pro Woche reichen?
* I don't have a car. Could we do it once a week? = Ich habe kein Auto. Ginge es einmal pro Woche?
~ Three times a week. Is that possible for you? = Dreimal pro Woche. Ist das für Sie möglich?
@m All right. This one is milder. Do you have any questions about it? = In Ordnung. Dieses ist milder. Haben Sie Fragen dazu?
? Frag nach Nebenwirkungen oder ob es sich mit deinen Tabletten verträgt.
> side effect|effects|blood pressure|together|other pills|dizzy|safe|alcohol|drive|with my -> f
* Are there any side effects? = Gibt es Nebenwirkungen?
* Can I take it with my blood pressure pills? = Kann ich es mit meinen Blutdrucktabletten nehmen?
~ Is there anything you want to know about the medicine? = Möchten Sie etwas über das Medikament wissen?
@f That should be fine. One more thing: does your insurance cover this in the U.S.? = Das sollte gehen. Noch etwas: Übernimmt Ihre Versicherung das in den USA?
? Du hast eine Reiseversicherung und brauchst eine Rechnung.
> insurance|travel|bill|receipt|invoice|paper|think|pay|#yes
* I have travel insurance. I need a bill for them. = Ich habe eine Reiseversicherung. Ich brauche eine Rechnung für sie.
* Yes, I think so. Could I get a receipt, please? = Ja, ich glaube schon. Könnte ich bitte einen Beleg bekommen?
~ Do you have travel insurance? = Haben Sie eine Reiseversicherung?
@g+ Of course, the front desk will print everything for you. I think this plan is much better for you. = Natürlich, am Empfang druckt man Ihnen alles aus. Ich glaube, dieser Weg ist viel besser für Sie.` },
    { goal: "In der Notaufnahme: Schildere alles der Reihe nach, stell Fragen und wiederhole die Anweisungen.",
      keys: [["It started all of a sudden.", "Es fing ganz plötzlich an."], ["Is it anything serious?", "Ist es etwas Ernstes?"], ["What should I do if it gets worse?", "Was soll ich tun, wenn es schlimmer wird?"]],
      talk: `
@a Hi, I'm Dr. Patel, I'm taking over for my colleague. Can you walk me through what happened tonight? = Hallo, ich bin Dr. Patel, ich übernehme für meinen Kollegen. Erzählen Sie mir der Reihe nach, was heute Abend passiert ist?
? Erzähl: Nach dem Essen wurde dir schlecht, dann kam der Ausschlag, jetzt juckt alles.
> dinner|ate|eat|food|then|after|first & sick|rash|itch|skin|red|swollen|breathe
* After dinner I felt sick, and then I got this rash. Now everything itches. = Nach dem Essen wurde mir schlecht, und dann bekam ich diesen Ausschlag. Jetzt juckt alles.
* First we ate dinner. Then my skin got red, and it started to itch. = Erst haben wir gegessen. Dann wurde meine Haut rot, und es fing an zu jucken.
~ What happened first, and what happened after that? = Was ist zuerst passiert und was danach?
@b What did you have for dinner? Anything you don't usually eat? = Was haben Sie gegessen? Etwas, das Sie sonst nicht essen?
? Es gab Garnelen, die du selten isst.
> shrimp|seafood|fish|shellfish|usually|never|first time|rarely
* We had shrimp. I don't usually eat that. = Wir hatten Garnelen. Die esse ich normalerweise nicht.
* Yes, seafood. It was the first time in years. = Ja, Meeresfrüchte. Das war das erste Mal seit Jahren.
~ Was there fish or seafood? = Gab es Fisch oder Meeresfrüchte?
@c Any trouble breathing, or swelling in your face or throat? = Haben Sie Probleme beim Atmen, oder ist Gesicht oder Hals geschwollen?
? Atmen geht gut, aber die Lippen fühlen sich dick an.
> lips|breathe|breathing|fine|swollen|mouth|face|thick
* I can breathe fine, but my lips feel swollen. = Ich kann gut atmen, aber meine Lippen fühlen sich geschwollen an.
* No trouble breathing, but my mouth feels strange. = Keine Probleme beim Atmen, aber mein Mund fühlt sich komisch an.
~ Can you breathe normally? How does your mouth feel? = Können Sie normal atmen? Wie fühlt sich Ihr Mund an?
@d Okay. This looks like an allergic reaction. I'd like to give you a shot and keep you here for four hours. = Okay. Das sieht nach einer allergischen Reaktion aus. Ich möchte Ihnen eine Spritze geben und Sie vier Stunden hierbehalten.
? Frag, ob es ernst ist oder warum so lange.
> serious|dangerous|why|long|four|necessary|worried|what kind|shot|home
* Is it serious? Why do I have to stay so long? = Ist es ernst? Warum muss ich so lange bleiben?
* Is that really necessary? What's in the shot? = Ist das wirklich nötig? Was ist in der Spritze?
~ Is there anything you'd like to ask first? = Möchten Sie vorher etwas fragen?
@e Good question. Sometimes it comes back after a few hours, so we want to be careful. Is there someone who can pick you up later? = Gute Frage. Manchmal kommt es nach ein paar Stunden wieder, darum sind wir vorsichtig. Kann Sie später jemand abholen?
? Dein Sohn kann kommen, muss aber erst angerufen werden.
> son|daughter|call|family|pick|phone|#yes
* My son can pick me up, but I have to call him first. = Mein Sohn kann mich abholen, aber ich muss ihn erst anrufen.
* Yes, my son. Could I use a phone? = Ja, mein Sohn. Könnte ich ein Telefon benutzen?
~ Is your family here? = Ist Ihre Familie hier?
@f Sure. At home, take one of these every six hours, no alcohol, and stay away from seafood. If your throat feels tight, call 911 right away. = Klar. Nehmen Sie zu Hause alle sechs Stunden eine davon, kein Alkohol, und meiden Sie Meeresfrüchte. Wenn es im Hals eng wird, rufen Sie sofort 911 an.
? Wiederhole die wichtigsten Punkte in eigenen Worten.
> six|hours|pill|one & alcohol|seafood|shrimp|throat|911|call|emergency
* One pill every six hours, no alcohol and no seafood. If my throat feels tight, I call 911. = Alle sechs Stunden eine Tablette, kein Alkohol und keine Meeresfrüchte. Wenn es im Hals eng wird, rufe ich 911 an.
* So I take one every six hours, and I don't eat any seafood. = Ich nehme also alle sechs Stunden eine und esse keine Meeresfrüchte.
~ Can you tell me what you're going to do at home? = Können Sie mir sagen, was Sie zu Hause tun werden?
@g Perfect. Is there anything else you're worried about? = Perfekt. Macht Ihnen noch etwas Sorgen?
? Dein Rückflug ist übermorgen. Frag, ob du fliegen darfst.
> fly|flight|plane|travel|home|germany
* I'm flying home the day after tomorrow. Is that safe? = Ich fliege übermorgen nach Hause. Ist das sicher?
* Can I still fly to Germany on Friday? = Kann ich am Freitag trotzdem nach Deutschland fliegen?
~ Do you have any plans in the next few days? = Haben Sie in den nächsten Tagen etwas vor?
@h+ If you feel fine tomorrow, you can fly. Keep the pills in your carry-on. You explained everything very clearly. = Wenn es Ihnen morgen gut geht, können Sie fliegen. Nehmen Sie die Tabletten ins Handgepäck. Sie haben alles sehr klar erklärt.` },
  ],
},
{
  id: "call", group: "alltag", persona: "reception", title: "Termin am Telefon", place: "Am Telefon", topics: ["phone", "doctor"], words: ["time", "health"], lessons: ["g14", "g18"],
  stages: [
    { goal: "Mach einen Termin beim Zahnarzt.",
      keys: [["I'd like to make an appointment.", "Ich möchte einen Termin machen."], ["Tuesday is fine.", "Dienstag passt."], ["What time?", "Um wie viel Uhr?"]],
      talk: `
@a Good morning, Lakeside Dental, this is Nicole. = Guten Morgen, Zahnarztpraxis Lakeside, hier ist Nicole.
? Sag, dass du einen Termin möchtest.
> appointment|see the dentist|tooth|teeth|come in|visit
* Hi, I'd like to make an appointment. = Hallo, ich möchte einen Termin machen.
* Hello, I need an appointment, please. = Guten Tag, ich brauche bitte einen Termin.
~ Would you like to make an appointment? = Möchten Sie einen Termin machen?
@b Sure. Is Tuesday okay for you? = Gern. Passt Ihnen Dienstag?
? Sag ja oder nenn einen anderen Tag.
> #yes|tuesday|monday|wednesday|thursday|friday
* Yes, Tuesday is fine. = Ja, Dienstag passt.
* Wednesday would be better. = Mittwoch wäre besser.
~ Which day is good for you? = Welcher Tag passt Ihnen?
@c Great. In the morning or in the afternoon? = Prima. Vormittags oder nachmittags?
? Entscheide dich.
> morning|afternoon|clock|noon|early|late|nine|ten|eleven|two|three
* In the morning, please. = Vormittags, bitte.
* The afternoon is better for me. = Nachmittags ist besser für mich.
~ Early or late in the day? = Früh oder spät am Tag?
@d Perfect. And your name, please? = Perfekt. Und Ihr Name, bitte?
? Sag deinen Namen. Hier reicht ein erfundener.
> name|is|i am|#words:1
* My name is Anna Schmidt. = Ich heiße Anna Schmidt.
* It's Schmidt, S C H M I D T. = Schmidt, S C H M I D T.
~ What's your name? = Wie heißen Sie?
@e+ Thank you. You're all set. See you then! = Danke. Alles erledigt. Bis dann!` },
    { goal: "Mach einen Termin und kläre Uhrzeit, Adresse und was du mitbringen sollst.",
      keys: [["Do you have anything earlier?", "Haben Sie etwas früher?"], ["Could you repeat that?", "Könnten Sie das wiederholen?"], ["What should I bring?", "Was soll ich mitbringen?"]],
      talk: `
@a Lakeside Dental, Nicole speaking. How can I help you? = Zahnarztpraxis Lakeside, Nicole am Apparat. Wie kann ich helfen?
? Du hast Zahnschmerzen und möchtest bald kommen.
> toothache|tooth|hurt|pain|appointment|soon|teeth
* I have a toothache. Can I come in soon? = Ich habe Zahnschmerzen. Kann ich bald kommen?
* My tooth hurts. I need an appointment. = Mein Zahn tut weh. Ich brauche einen Termin.
~ Do you need an appointment? What's the problem? = Brauchen Sie einen Termin? Was ist das Problem?
@b Oh dear. The next free appointment is on Friday at four. = Oje. Der nächste freie Termin ist am Freitag um vier.
? Frag, ob es früher geht.
> earlier|sooner|before|today|tomorrow|pain|long|other|#yes
* Do you have anything earlier? = Haben Sie etwas früher?
* That's a long time. Is there something tomorrow? = Das ist lang hin. Geht morgen etwas?
~ Friday at four. Would that work? = Freitag um vier. Würde das gehen?
@c Let me look. We could squeeze you in tomorrow at eight fifteen. = Ich schaue mal. Morgen um Viertel nach acht könnten wir Sie dazwischenschieben.
? Nimm den Termin an und wiederhole die Uhrzeit.
> eight|fifteen|quarter|tomorrow|#yes|take|good
* Tomorrow at eight fifteen, that's great. = Morgen um Viertel nach acht, das ist toll.
* Yes, I'll take it. Eight fifteen. = Ja, den nehme ich. Viertel nach acht.
~ Tomorrow morning, a quarter past eight. Is that okay? = Morgen früh, Viertel nach acht. Ist das okay?
@d Good. We're at 214 Maple Street, right across from the library. = Gut. Wir sind in der Maple Street 214, direkt gegenüber der Bücherei.
? Das ging schnell. Bitte sie, es zu wiederholen, oder wiederhole es selbst.
> repeat|again|slow|slowly|spell|maple|library|street|say
* Could you repeat that more slowly, please? = Könnten Sie das bitte langsamer wiederholen?
* Maple Street, across from the library, right? = Maple Street, gegenüber der Bücherei, richtig?
~ Did you get the address? = Haben Sie die Adresse verstanden?
@e 214 Maple Street. Any other questions? = Maple Street 214. Haben Sie noch Fragen?
? Frag, was du mitbringen sollst.
> bring|need|insurance|passport|paper|cost|pay|take with
* What should I bring? = Was soll ich mitbringen?
* Do I need my passport? = Brauche ich meinen Pass?
~ Do you want to know what to bring? = Möchten Sie wissen, was Sie mitbringen sollen?
@f+ Just an ID and your insurance card. Please come ten minutes early. See you tomorrow! = Nur einen Ausweis und Ihre Versicherungskarte. Bitte kommen Sie zehn Minuten früher. Bis morgen!` },
    { goal: "Verschiebe deinen Termin. Am Telefon wird einiges missverstanden.",
      keys: [["I need to change my appointment.", "Ich muss meinen Termin verschieben."], ["No, I said Thursday.", "Nein, ich sagte Donnerstag."], ["The line is bad.", "Die Verbindung ist schlecht."]],
      talk: `
@a Lakeside Dental, please hold. Okay, thanks for waiting. How can I help? = Zahnarztpraxis Lakeside, einen Moment bitte. So, danke fürs Warten. Wie kann ich helfen?
? Du musst deinen Termin am Mittwoch verschieben.
> change|move|reschedule|another|different|other|cancel|can not come|wednesday
* I need to change my appointment on Wednesday. = Ich muss meinen Termin am Mittwoch verschieben.
* I can't come on Wednesday. Can we move it? = Ich kann am Mittwoch nicht kommen. Können wir ihn verschieben?
~ Is it about an appointment? = Geht es um einen Termin?
@b You want to cancel it? = Sie möchten ihn absagen?
? Nein, nicht absagen, nur verschieben.
> #no|move|change|another|different|reschedule|other
* No, I don't want to cancel it. I want to move it. = Nein, ich möchte ihn nicht absagen. Ich möchte ihn verschieben.
* No, just change the day, please. = Nein, bitte nur den Tag ändern.
~ So I should cancel the appointment? = Ich soll den Termin also absagen?
@c Oh, I see. What day works for you? = Ach so. Welcher Tag passt Ihnen?
? Donnerstag ab elf Uhr.
> thursday|eleven
* Thursday after eleven would be good. = Donnerstag nach elf wäre gut.
* Can I come on Thursday? = Kann ich am Donnerstag kommen?
~ Which day is better for you? = Welcher Tag ist besser für Sie?
@d Tuesday at eleven. Got it. = Dienstag um elf. Notiert.
? Sie hat dich falsch verstanden. Berichtige es.
> thursday|#no|not tuesday|said
* No, not Tuesday. I said Thursday. = Nein, nicht Dienstag. Ich sagte Donnerstag.
* Sorry, I meant Thursday, with T H. = Entschuldigung, ich meinte Donnerstag.
~ Tuesday at eleven, right? = Dienstag um elf, richtig?
@e Oh, Thursday! The line isn't very good. I have eleven thirty or two o'clock. = Oh, Donnerstag! Die Verbindung ist nicht gut. Ich habe halb zwölf oder zwei Uhr.
? Wähl eine Uhrzeit.
> eleven|thirty|two|first|second|earlier|later
* Eleven thirty is perfect. = Halb zwölf ist perfekt.
* Two o'clock, please. = Zwei Uhr, bitte.
~ Eleven thirty, or two in the afternoon? = Halb zwölf oder zwei Uhr nachmittags?
@f Okay. Can you repeat the new appointment, so we don't mix it up again? = Okay. Können Sie den neuen Termin wiederholen, damit wir ihn nicht wieder verwechseln?
? Wiederhole Tag und Uhrzeit.
> thursday & eleven|thirty|two
* Thursday at eleven thirty. = Donnerstag um halb zwölf.
* It's on Thursday at two o'clock. = Es ist am Donnerstag um zwei Uhr.
~ Which day, and what time? = Welcher Tag und welche Uhrzeit?
@g+ Exactly. Thanks for your patience, and see you Thursday. = Genau. Danke für Ihre Geduld, bis Donnerstag.` },
    { goal: "Die Praxis verlangt Geld für einen verpassten Termin. Du hattest aber abgesagt.",
      keys: [["I canceled it on Monday.", "Ich habe am Montag abgesagt."], ["I left a message.", "Ich habe eine Nachricht hinterlassen."], ["I don't think that's fair.", "Das finde ich nicht fair."]],
      talk: `
@a Hello, this is Nicole from Lakeside Dental. You missed your appointment yesterday, and there's a fifty dollar fee. = Hallo, hier ist Nicole von der Praxis Lakeside. Sie haben Ihren Termin gestern verpasst, und dafür fallen fünfzig Dollar an.
? Das überrascht dich, du hattest abgesagt.
> canceled|cancel|called|message|before|mistake|understand|but
* But I canceled the appointment on Monday. = Aber ich habe den Termin am Montag abgesagt.
* There must be a mistake. I called you before. = Das muss ein Fehler sein. Ich hatte Sie vorher angerufen.
~ The appointment was yesterday at nine. You didn't come. = Der Termin war gestern um neun. Sie sind nicht gekommen.
@b Hmm, I don't see a cancellation here. Who did you talk to? = Hm, ich sehe hier keine Absage. Mit wem haben Sie gesprochen?
? Mit niemandem. Du hast auf den Anrufbeantworter gesprochen.
> message|machine|voicemail|nobody|no one|left|answered
* Nobody answered, so I left a message. = Es ging niemand dran, also habe ich eine Nachricht hinterlassen.
* I spoke on the answering machine. = Ich habe auf den Anrufbeantworter gesprochen.
~ Was it a man or a woman on the phone? = War es ein Mann oder eine Frau am Telefon?
@c I see. Do you remember what time that was? = Verstehe. Wissen Sie noch, wann das war?
? Montagabend, nach sechs. Da war die Praxis schon zu.
> monday|evening|six|seven|after|night|clock|closed
* On Monday evening, after six. You were already closed. = Am Montagabend, nach sechs. Sie hatten schon geschlossen.
* Around seven o'clock on Monday. = Am Montag gegen sieben Uhr.
~ In the morning or in the evening? = Morgens oder abends?
@d Well, our rule is that you have to cancel at least two days before. = Nun, bei uns muss man mindestens zwei Tage vorher absagen.
? Rechne vor: Montag bis Mittwoch sind zwei Tage. Oder sag, dass dir das niemand gesagt hat.
> two|days|monday|wednesday|told|know|fair|rule|nobody|but
* Monday to Wednesday is two days, so I was on time. = Von Montag bis Mittwoch sind es zwei Tage, also war ich rechtzeitig.
* Nobody told me about that rule. I don't think that's fair. = Diese Regel hat mir niemand gesagt. Das finde ich nicht fair.
~ You have to cancel two days before. Was that the case? = Man muss zwei Tage vorher absagen. War das so?
@e You have a point. But I can't delete the fee myself. = Da haben Sie recht. Aber ich kann die Gebühr nicht selbst löschen.
? Frag, wer das kann, und bitte um einen Rückruf.
> who|manager|boss|call|back|someone|dentist|ask|speak
* Who can do that? Could they call me back? = Wer kann das? Könnte mich jemand zurückrufen?
* Could you ask your manager, please? = Könnten Sie bitte Ihre Leitung fragen?
~ Only the office manager can do it. = Das kann nur die Praxisleitung.
@f Let me check the voicemail first. Oh, here you are, Monday, six twenty. I'm so sorry! = Ich höre erst den Anrufbeantworter ab. Oh, da sind Sie ja, Montag, zwanzig nach sechs. Das tut mir sehr leid!
? Sag, dass es in Ordnung ist, und frag, ob die Sache damit erledigt ist.
> fee|pay|okay|fine|so|then|settled|over|worry|confirm|email|problem
* That's okay. So I don't have to pay the fee? = Schon gut. Dann muss ich die Gebühr nicht zahlen?
* No problem. Could you confirm that by email? = Kein Problem. Könnten Sie das per E-Mail bestätigen?
~ I'm really sorry for the mistake. = Entschuldigen Sie bitte den Fehler.
@g+ Right, no fee, and I'll send you an email today. Thank you for staying so calm. = Richtig, keine Gebühr, und ich schicke Ihnen heute eine E-Mail. Danke, dass Sie so ruhig geblieben sind.` },
    { goal: "Hol am Telefon Hilfe, weil die Heizung ausgefallen ist. Es ist spät, und die Firma hat viel zu tun.",
      keys: [["The heating stopped working.", "Die Heizung ist ausgefallen."], ["There are two small children here.", "Hier sind zwei kleine Kinder."], ["How much will that cost?", "Wie viel wird das kosten?"]],
      talk: `
@a Comfort Heating, this is Nicole, you're speaking with the emergency line. What's going on? = Comfort Heating, Nicole am Notruftelefon. Was ist los?
? Beschreib das Problem und seit wann es besteht.
> heating|heat|heater|furnace|cold|warm
* The heating stopped working this afternoon, and the house is getting cold. = Die Heizung ist heute Nachmittag ausgefallen, und das Haus wird kalt.
* We have no heat since this morning. = Wir haben seit heute Morgen keine Heizung.
~ Is it about your heating? = Geht es um Ihre Heizung?
@b Have you checked whether the pilot light, uh, the little flame, is on? = Haben Sie nachgesehen, ob die Zündflamme, also die kleine Flamme, brennt?
? Sag, was du siehst: keine Flamme, aber eine rote Lampe blinkt.
> flame|red|light|blinking|flashing|off|#no|see
* There's no flame, but a red light is blinking. = Da ist keine Flamme, aber ein rotes Licht blinkt.
* I looked, but I can't see a flame. = Ich habe nachgesehen, aber ich sehe keine Flamme.
~ Can you see a small flame, or any lights? = Sehen Sie eine kleine Flamme oder irgendwelche Lichter?
@c Okay. I'm booked solid tonight. The earliest I can send someone is tomorrow at noon. = Okay. Heute Abend bin ich komplett ausgebucht. Frühestens morgen Mittag kann ich jemanden schicken.
? Das ist zu spät. Sag, warum es eilig ist.
> children|kids|cold|baby|freezing|tonight|night|wait|snow|sick|degrees|urgent|late
* We can't wait that long. There are two small children here, and it's freezing outside. = So lange können wir nicht warten. Hier sind zwei kleine Kinder, und draußen friert es.
* That's too late. It's only fifty degrees in the house. = Das ist zu spät. Im Haus sind es nur zehn Grad.
~ Tomorrow at noon. Can you wait until then? = Morgen Mittag. Können Sie so lange warten?
@d I hear you. There's one technician who could come around eleven tonight, but that's the emergency rate. = Ich verstehe Sie. Ein Techniker könnte heute gegen elf kommen, aber dann gilt der Notdienstpreis.
? Frag, was das kostet, bevor du zusagst.
> cost|much|price|pay|rate|expensive|charge
* How much will that cost? = Wie viel wird das kosten?
* What's the price for that? = Was ist der Preis dafür?
~ It's more expensive at night. Is that okay? = Nachts ist es teurer. Ist das okay?
@e It's a hundred and eighty just to come out, plus parts. = Hundertachtzig allein für die Anfahrt, plus Material.
? Das ist viel. Verhandle oder frag nach einem Festpreis.
> lot|much|expensive|less|cheaper|discount|include|total|maximum|limit|fixed|call|before
* That's a lot. Does that include the first hour of work? = Das ist viel. Ist darin die erste Arbeitsstunde enthalten?
* Could he call me before he uses expensive parts? = Könnte er mich anrufen, bevor er teure Teile einbaut?
~ A hundred and eighty dollars plus parts. Shall I send him? = Hundertachtzig Dollar plus Material. Soll ich ihn schicken?
@f Yes, the first hour is included, and he'll ask you before he does anything expensive. What's the address, and how does he find you? = Ja, die erste Stunde ist dabei, und er fragt Sie vor allem, was teuer wird. Wie ist die Adresse, und wie findet er Sie?
? Nenn eine Adresse und einen Hinweis: das blaue Haus neben der Kirche.
> street|road|avenue|drive|blue|house|church|next|number|corner
* It's 12 Oak Street, the blue house next to the church. = Oak Street 12, das blaue Haus neben der Kirche.
* 12 Oak Street. It's on the corner, a blue house. = Oak Street 12. Es steht an der Ecke, ein blaues Haus.
~ What's the street, and what does the house look like? = Welche Straße, und wie sieht das Haus aus?
@g Got it. Now, until he gets there, close all the doors, keep everybody in one room, and please don't use the gas oven for heat. = Hab ich. Bis er kommt: Türen zu, alle in ein Zimmer, und bitte nicht mit dem Gasofen heizen.
? Wiederhole, was ihr tun und lassen sollt.
> door|room|one room|close|together & oven|gas|not
* We close the doors, stay in one room, and we don't use the oven. = Wir machen die Türen zu, bleiben in einem Zimmer und benutzen den Ofen nicht.
* So everybody stays in one room, and no gas oven. = Also bleiben alle in einem Zimmer, und kein Gasofen.
~ What are you going to do until he comes? = Was machen Sie, bis er kommt?
@h+ Perfect. He'll call you when he's on his way. Hang in there! = Perfekt. Er ruft an, wenn er unterwegs ist. Halten Sie durch!` },
  ],
},
];
