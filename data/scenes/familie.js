// Schwierige Situationen in der Familie. Aufbau der Drehbücher: siehe js/dialogue.js. [ben] davor: Ben spricht.
export const FAMILIE = [
{
  id: "visit", group: "familie", persona: "emily", title: "Besuch planen", place: "Am Telefon mit Emily", topics: ["family", "phone"], words: ["time", "family"], lessons: ["g10", "g18"],
  stages: [
    { goal: "Verabrede deinen nächsten Besuch.",
      keys: [["I'd like to visit you.", "Ich möchte euch besuchen."], ["In April.", "Im April."], ["For two weeks.", "Für zwei Wochen."]],
      talk: `
@a Hi! It's so nice to hear from you! = Hallo! Schön, von dir zu hören!
? Sag, dass du sie gern besuchen möchtest.
> visit|come|see you|michigan|trip
* Hi Emily! I'd like to visit you. = Hallo Emily! Ich möchte euch besuchen.
* I want to come and see you. = Ich möchte euch besuchen kommen.
~ What's up? Are you planning a trip? = Was gibt's? Planst du eine Reise?
@b Oh, that would be great! When? = Oh, das wäre toll! Wann?
? Sag, wann.
> january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|winter|month|easter|christmas|week
* In April. = Im April.
* Maybe in the summer. = Vielleicht im Sommer.
~ Which month? = In welchem Monat?
@c Perfect. How long can you stay? = Perfekt. Wie lange kannst du bleiben?
? Sag, wie lange.
> week|day|month|two|three|long
* For two weeks. = Für zwei Wochen.
* Ten days. = Zehn Tage.
~ One week, two weeks? = Eine Woche, zwei Wochen?
@d The kids will be so happy! Can you call them tonight? = Die Kinder werden sich so freuen! Kannst du sie heute Abend anrufen?
? Sag zu.
> #yes|tonight|call|later|tomorrow
* Yes, of course. = Ja, natürlich.
* Sure, I'll call at six. = Klar, ich rufe um sechs an.
~ They'd love to hear it from you. = Sie würden es gern von dir hören.
@e+ Great! I can't wait to see you. = Super! Ich freue mich schon auf dich.` },
    { goal: "Plane den Besuch genauer: Datum, Abholung und Unterkunft.",
      keys: [["I'll arrive on Saturday.", "Ich komme am Samstag an."], ["Can you pick me up?", "Könnt ihr mich abholen?"], ["Do you need anything from Germany?", "Braucht ihr etwas aus Deutschland?"]],
      talk: `
@a So, did you book your flight? = Und, hast du deinen Flug gebucht?
? Ja. Sag, an welchem Tag du ankommst.
> saturday|sunday|monday|tuesday|wednesday|thursday|friday|april|arrive|booked|come
* Yes, I'll arrive on Saturday, April fifth. = Ja, ich komme am Samstag an, dem fünften April.
* Yes! I'm coming on a Friday. = Ja! Ich komme an einem Freitag.
~ What day do you get here? = An welchem Tag kommst du an?
@b Awesome! What time do you land in Detroit? = Toll! Wann landest du in Detroit?
? Nachmittags, gegen halb vier.
> three|four|afternoon|thirty|half|clock|evening
* At three thirty in the afternoon. = Um halb vier nachmittags.
* Around four o'clock. = Gegen vier Uhr.
~ In the morning or in the afternoon? = Vormittags oder nachmittags?
@c Okay. Do you want to take a taxi, or should we come and get you? = Okay. Möchtest du ein Taxi nehmen, oder sollen wir dich holen?
? Bitte darum, abgeholt zu werden.
> pick|get me|come|you|taxi|great|nice|#yes
* Can you pick me up, please? = Könnt ihr mich bitte abholen?
* It would be nice if you could come. = Es wäre schön, wenn ihr kommen könntet.
~ A taxi, or us? = Taxi oder wir?
@d Of course we will. You can sleep in the guest room, or in the kids' room with Lily. = Natürlich machen wir das. Du kannst im Gästezimmer schlafen oder bei Lily im Kinderzimmer.
? Entscheide dich.
> guest|lily|kids|room|own
* The guest room would be better for me. = Das Gästezimmer wäre besser für mich.
* With Lily, she'll love that! = Bei Lily, das wird ihr gefallen!
~ Which room would you like? = Welches Zimmer möchtest du?
@e Sounds good. Is there anything else we need to talk about? = Klingt gut. Müssen wir noch etwas besprechen?
? Frag, ob sie etwas aus Deutschland brauchen.
> need|bring|germany|want|chocolate|weather|clothes|warm|pack
* Do you need anything from Germany? = Braucht ihr etwas aus Deutschland?
* What should I bring for the kids? = Was soll ich den Kindern mitbringen?
~ Do you have any questions? = Hast du noch Fragen?
@f+ Oh yes, German chocolate, please! And bring a warm jacket, April is still cold here. = Oh ja, deutsche Schokolade, bitte! Und nimm eine warme Jacke mit, im April ist es hier noch kalt.` },
    { goal: "Die Termine passen nicht zusammen. Findet einen neuen Zeitraum.",
      keys: [["That doesn't work for me.", "Das passt bei mir nicht."], ["How about the week after?", "Wie wäre es mit der Woche danach?"], ["Let me check my calendar.", "Ich schaue in meinen Kalender."]],
      talk: `
@a Listen, I just looked at the calendar. The first week of April is our spring break, and we'll be in Florida. = Du, ich habe gerade in den Kalender gesehen. In der ersten Aprilwoche sind Ferien, da sind wir in Florida.
? Oh, genau dann wolltest du kommen. Sag das und schlag etwas vor.
> after|later|week|instead|change|april|other|different|wanted|then|before
* Oh, that's when I wanted to come. How about the week after? = Oh, genau da wollte ich kommen. Wie wäre es mit der Woche danach?
* Then I'll come later. Is the end of April okay? = Dann komme ich später. Ist Ende April in Ordnung?
~ Weren't you going to come that week? = Wolltest du nicht in der Woche kommen?
@b The week after is hard, because I have to work late every day. What about May? = Die Woche danach ist schwierig, weil ich jeden Tag lange arbeiten muss. Wie wäre es im Mai?
? Anfang Mai hast du einen Arzttermin. Sag, ab wann es geht.
> doctor|appointment|may|after|tenth|middle|end|second|work|begin
* I have a doctor's appointment on May sixth. After that it's fine. = Ich habe am sechsten Mai einen Arzttermin. Danach geht es.
* The beginning of May doesn't work for me, but the middle is okay. = Anfang Mai passt bei mir nicht, aber Mitte ist in Ordnung.
~ Would May work for you? = Würde Mai bei dir passen?
@c Okay, so from May tenth? Ben's birthday is on the fourteenth, by the way. = Okay, also ab dem zehnten Mai? Ben hat übrigens am vierzehnten Geburtstag.
? Wie schön! Sag, dass du dabei sein möchtest.
> birthday|great|there|miss|love|perfect|party|want|ben|#yes
* Oh, I'd love to be there for his birthday! = Oh, an seinem Geburtstag wäre ich so gern dabei!
* Perfect! Then I won't miss it. = Perfekt! Dann verpasse ich ihn nicht.
~ That would be perfect for the party, right? = Das wäre perfekt für die Feier, oder?
@d He'll be over the moon. But your flight is already booked, isn't it? = Er wird überglücklich sein. Aber dein Flug ist doch schon gebucht, oder?
? Ja. Sag, dass du ihn umbuchen willst und was das kostet.
> change|cost|euro|dollar|airline|call|pay|fifty|hundred|#yes|expensive
* Yes, but I can change it. It costs about eighty euros. = Ja, aber ich kann ihn umbuchen. Das kostet etwa achtzig Euro.
* I have to call the airline. I hope it's not too expensive. = Ich muss die Fluglinie anrufen. Hoffentlich wird es nicht zu teuer.
~ Can you still change it? = Kannst du ihn noch ändern?
@e Let us pay for that. We're the ones who changed the plan. = Lass uns das bezahlen. Wir haben ja den Plan geändert.
? Reagiere freundlich: Nimm an oder lehne ab.
> kind|thank|nice|need|#no|#yes|problem|worry|myself|sweet
* That's very kind, thank you. = Das ist sehr lieb, danke.
* You don't need to do that. It's no problem. = Das müsst ihr nicht. Es ist kein Problem.
~ Really, we'd like to pay. = Wirklich, wir möchten bezahlen.
@f+ Okay, then it's settled: May tenth. I'm writing it down right now! = Okay, dann steht es fest: zehnter Mai. Ich schreibe es gleich auf!` },
    { goal: "Beide Großelternseiten wollen an Weihnachten kommen. Finde mit Emily eine Lösung, die für alle passt.",
      keys: [["I understand that it's difficult.", "Ich verstehe, dass es schwierig ist."], ["I'd be a little sad, though.", "Ich wäre aber ein wenig traurig."], ["What if I came earlier?", "Was wäre, wenn ich früher käme?"]],
      talk: `
@a I need to talk to you about Christmas. It's a little complicated. = Ich muss mit dir über Weihnachten sprechen. Es ist etwas kompliziert.
? Zeig, dass du zuhörst, und frag, was los ist.
> what|happen|tell|wrong|matter|course|listen|okay|problem|sure
* Of course. What's the matter? = Natürlich. Was ist denn?
* Okay, tell me. What happened? = Okay, erzähl. Was ist passiert?
~ Do you have a minute? = Hast du kurz Zeit?
@b My parents want to come too, and we only have one guest room. = Meine Eltern möchten auch kommen, und wir haben nur ein Gästezimmer.
? Zeig Verständnis und sag ehrlich, wie es dir damit geht.
> understand|difficult|sad|looking forward|course|hard|disappointed|but|parents|happy
* I understand that it's difficult, but I'd be a little sad. = Ich verstehe, dass es schwierig ist, aber ich wäre ein wenig traurig.
* Of course your parents want to come. I was looking forward to it, though. = Natürlich möchten deine Eltern kommen. Ich hatte mich aber schon darauf gefreut.
~ I hope you're not upset. = Hoffentlich bist du nicht gekränkt.
@c I know, and I really want you here, too. Do you have any ideas? = Ich weiß, und ich möchte dich wirklich auch hier haben. Hast du eine Idee?
? Mach einen Vorschlag: im Hotel schlafen, früher kommen oder das Sofa nehmen.
> hotel|earlier|sofa|couch|airbnb|after|before|new year|later|sleep|come|neighbor
* What if I came a week earlier? = Was wäre, wenn ich eine Woche früher käme?
* I could stay at a hotel nearby. = Ich könnte in einem Hotel in der Nähe wohnen.
~ How could we do it, so it works for everybody? = Wie könnten wir es machen, damit es für alle passt?
@d That could work. But I don't want you to feel like a second choice. = Das könnte gehen. Aber ich möchte nicht, dass du dich wie die zweite Wahl fühlst.
? Beruhige sie, aber nenn einen Wunsch: Heiligabend möchtest du dabei sein.
> christmas eve|eve|together|worry|okay|wish|important|want|there|kids|one evening|feel
* Don't worry. But I'd really like to be there on Christmas Eve. = Mach dir keine Sorgen. Aber an Heiligabend wäre ich wirklich gern dabei.
* It's okay. It's only important to me that we have one evening together. = Schon gut. Mir ist nur wichtig, dass wir einen Abend zusammen haben.
~ Is there anything that's really important to you? = Gibt es etwas, das dir besonders wichtig ist?
@e That's a lovely idea. We could all have dinner together on Christmas Eve. My dad can be a bit loud, though. = Das ist eine schöne Idee. Wir könnten an Heiligabend alle zusammen essen. Mein Vater kann allerdings etwas laut sein.
? Nimm es mit Humor.
> loud|funny|problem|son|too|fine|laugh|fun|mind|like him|okay|earplugs|worry
* That's no problem. My son is loud, too! = Das ist kein Problem. Mein Sohn ist auch laut!
* I don't mind. It'll be fun. = Das macht mir nichts aus. Das wird lustig.
~ I hope that's okay with you. = Hoffentlich ist das okay für dich.
@f You're the best. So what exactly are we going to do? = Du bist die Beste. Also, was machen wir jetzt genau?
? Fass die Lösung zusammen.
> earlier|hotel|come|week|stay|sofa|before & christmas|dinner|eve|together|parents
* I come a week earlier, and on Christmas Eve we all have dinner together. = Ich komme eine Woche früher, und an Heiligabend essen wir alle zusammen.
* Your parents get the guest room, I stay at a hotel, and we have dinner together. = Deine Eltern bekommen das Gästezimmer, ich wohne im Hotel, und wir essen zusammen.
~ When are you coming, and what about Christmas Eve? = Wann kommst du, und was ist mit Heiligabend?
@g+ Perfect. Thank you for making this so easy. I was really nervous about it. = Perfekt. Danke, dass du es mir so leicht machst. Ich war deswegen richtig nervös.` },
    { goal: "Die Familie möchte, dass du für ein halbes Jahr kommst. Wäge ab, stell Bedingungen und sag ehrlich, was du brauchst.",
      keys: [["On the one hand, on the other hand.", "Einerseits, andererseits."], ["I'd need some time to myself.", "Ich bräuchte auch Zeit für mich."], ["Can I think about it?", "Kann ich darüber nachdenken?"]],
      talk: `
@a We've been thinking. What would you say to coming here for six months instead of three weeks? = Wir haben überlegt. Was würdest du sagen, wenn du sechs Monate statt drei Wochen kämst?
? Überrascht! Reagiere und nenn ein Für und ein Wider.
> surprise|wow|six|love|nice|long|but|miss|friends|garden|hand|idea|think|kids
* Wow, that's a surprise. On the one hand, I'd love that. On the other hand, six months is a long time. = Wow, das ist eine Überraschung. Einerseits fände ich das wunderbar. Andererseits sind sechs Monate lang.
* That's a lovely idea, but I'd miss my friends and my garden. = Das ist eine schöne Idee, aber mir würden meine Freunde und mein Garten fehlen.
~ I know it's a big question. What's your first thought? = Ich weiß, das ist eine große Frage. Was ist dein erster Gedanke?
@b That makes sense. To be honest, I'm going back to work full time, and we could really use some help with the kids. = Das verstehe ich. Ehrlich gesagt arbeite ich bald wieder voll, und wir könnten Hilfe mit den Kindern gut gebrauchen.
? Frag genauer nach, was sie sich vorstellen.
> how|what|hours|days|every|much|often|help|mean|exactly|imagine|many
* How many hours a day would that be? = Wie viele Stunden am Tag wären das?
* What exactly would you need help with? = Wobei genau bräuchtet ihr Hilfe?
~ Would you like to know what we have in mind? = Möchtest du wissen, was wir uns vorstellen?
@c Maybe picking them up from school and staying with them until I'm home, around six. Every day. = Vielleicht sie von der Schule abholen und bei ihnen bleiben, bis ich gegen sechs zu Hause bin. Jeden Tag.
? Jeden Tag ist dir zu viel. Sag das freundlich und mach einen Gegenvorschlag.
> every day|much|three|two|days|time|myself|week|tired|less|instead|free
* Every day is too much for me. I could do it three days a week. = Jeden Tag ist mir zu viel. Ich könnte es an drei Tagen in der Woche machen.
* I'd love to help, but I'd need some time to myself. = Ich helfe sehr gern, aber ich bräuchte auch Zeit für mich.
~ Would that be okay for you? Every afternoon? = Wäre das okay für dich? Jeden Nachmittag?
@d Three days would already help a lot. I'm just worried it gets boring for you here on the other days. = Drei Tage würden schon sehr helfen. Ich mache mir nur Sorgen, dass dir an den anderen Tagen langweilig wird.
? Erzähl, was du dann gern machen würdest.
> english|class|walk|library|garden|swim|friends|meet|cook|read|learn|neighbor|course|choir
* I'd like to take an English class and meet people my age. = Ich würde gern einen Englischkurs besuchen und Leute in meinem Alter kennenlernen.
* I could go for walks and work in the garden. = Ich könnte spazieren gehen und im Garten arbeiten.
~ What would you do on your free days? = Was würdest du an deinen freien Tagen machen?
@e I love that. Now, there's the visa. Normally you can only stay ninety days, so you'd have to apply for a longer one. = Das gefällt mir. Dann ist da noch das Visum. Normalerweise darfst du nur neunzig Tage bleiben, also müsstest du ein längeres beantragen.
? Das ist Aufwand. Frag, wer sich kümmert, oder schlag zweimal drei Monate vor.
> visa|who|apply|how long|two|twice|three months|difficult|help|instead|break|cost|paper
* That sounds difficult. Who could help me with the visa? = Das klingt schwierig. Wer könnte mir mit dem Visum helfen?
* What if I came for three months, went home, and came back later? = Was wäre, wenn ich drei Monate käme, nach Hause ginge und später wiederkäme?
~ Is the visa a problem for you? = Ist das Visum ein Problem für dich?
@f We'd find a lawyer, or we do it your way. And what about money? We'd pay for your flights and your insurance. = Wir würden uns einen Anwalt suchen oder es so machen, wie du sagst. Und das Geld? Wir würden deine Flüge und die Versicherung bezahlen.
? Bedank dich, und bitte trotzdem um Bedenkzeit.
> think|time|decide|week|talk|husband|friends|thank|sleep on|answer|let you know
* That's very generous. Can I think about it for a week? = Das ist sehr großzügig. Kann ich eine Woche darüber nachdenken?
* Thank you. I'd like to talk to my friends first, and then I'll let you know. = Danke. Ich möchte erst mit meinen Freunden sprechen, dann sage ich euch Bescheid.
~ So, what do you think? = Also, was meinst du?
@g Of course, take your time. If you had to decide right now, what would be the most important thing for you? = Natürlich, lass dir Zeit. Wenn du jetzt entscheiden müsstest, was wäre dir am wichtigsten?
? Sag, was dir am wichtigsten ist, und warum.
> important|because|time|kids|together|free|home|health|friends|family|own|room
* The most important thing is that I have my own room, because I need some quiet time. = Am wichtigsten ist, dass ich ein eigenes Zimmer habe, weil ich etwas Ruhe brauche.
* The time with the kids, because they grow up so fast. = Die Zeit mit den Kindern, weil sie so schnell groß werden.
~ What matters most to you? = Was zählt für dich am meisten?
@h+ Thank you for being so honest. Whatever you decide, we'll make it work. = Danke, dass du so ehrlich bist. Wie auch immer du dich entscheidest, wir bekommen das hin.` },
  ],
},
{
  id: "rules", group: "familie", persona: "emily", title: "Regeln für die Kinder", place: "Zu Hause bei Emily", topics: ["home", "bedtime", "food"], words: ["home", "food"], lessons: ["g06", "g19"],
  stages: [
    { goal: "Frag Emily, was die Kinder dürfen.",
      keys: [["Can they watch TV?", "Dürfen sie fernsehen?"], ["What time is bedtime?", "Wann ist Schlafenszeit?"], ["No problem.", "Kein Problem."]],
      talk: `
@a Thanks for watching the kids tonight! Do you have any questions? = Danke, dass du heute Abend auf die Kinder aufpasst! Hast du Fragen?
? Frag, wann die Kinder ins Bett müssen.
> bed|sleep|bedtime|time|when
* When do they go to bed? = Wann gehen sie ins Bett?
* What time is bedtime? = Wann ist Schlafenszeit?
~ About bedtime, maybe? = Vielleicht zur Schlafenszeit?
@b At eight o'clock. Anything else? = Um acht Uhr. Noch etwas?
? Frag, ob sie fernsehen dürfen.
> tv|television|watch|movie|ipad|sweets|candy|eat|snack|chocolate
* Can they watch TV? = Dürfen sie fernsehen?
* Can they have some chocolate? = Dürfen sie Schokolade haben?
~ TV, or snacks? = Fernsehen oder Süßes?
@c Sure, but only a little. And they need to brush their teeth. = Klar, aber nur ein bisschen. Und sie müssen Zähne putzen.
? Sag, dass das kein Problem ist.
> #yes|problem|okay|teeth|brush|will
* No problem. = Kein Problem.
* Okay, I'll tell them. = Okay, ich sage es ihnen.
~ Is that okay? = Ist das okay?
@d You're wonderful. We'll be back at eleven. = Du bist wunderbar. Wir sind um elf zurück.
? Wünsch ihnen einen schönen Abend.
> fun|nice|enjoy|good|have|evening|bye|great
* Have fun! = Viel Spaß!
* Have a nice evening. = Einen schönen Abend.
~ We're leaving now. = Wir gehen jetzt.
@e+ Thank you! Call us if you need anything. = Danke! Ruf an, wenn du etwas brauchst.` },
    { goal: "Kläre die Regeln für einen ganzen Tag und frag nach, wenn etwas unklar ist.",
      keys: [["Is Ben allowed to go outside alone?", "Darf Ben allein nach draußen?"], ["What do I do if he cries?", "Was mache ich, wenn er weint?"], ["Where can I find the medicine?", "Wo finde ich die Medizin?"]],
      talk: `
@a Okay, I'm off to work soon. Lunch is in the fridge, you just have to heat it up. = Okay, ich muss gleich zur Arbeit. Das Mittagessen ist im Kühlschrank, du musst es nur aufwärmen.
? Frag, was es ist oder wie lange es warm werden muss.
> what|how long|microwave|heat|oven|minutes|much|time
* How long do I have to heat it up? = Wie lange muss ich es aufwärmen?
* What is it? Do they like it? = Was ist es? Mögen sie es?
~ Do you know how to use the microwave? = Weißt du, wie die Mikrowelle geht?
@b It's pasta, two minutes in the microwave. Lily doesn't like the sauce, so keep it separate. = Es sind Nudeln, zwei Minuten in die Mikrowelle. Lily mag die Soße nicht, also gib sie getrennt.
? Wiederhole es kurz.
> sauce|separate|lily|two|minutes|without|okay
* Okay, no sauce for Lily. = Okay, keine Soße für Lily.
* Two minutes, and the sauce separate. = Zwei Minuten, und die Soße getrennt.
~ So, what about the sauce? = Also, was ist mit der Soße?
@c Exactly. After lunch they can play outside. = Genau. Nach dem Essen dürfen sie draußen spielen.
? Frag, ob sie allein hinausdürfen.
> alone|with|allowed|yard|street|where|go|watch|themselves
* Are they allowed to go outside alone? = Dürfen sie allein nach draußen?
* Do I have to go with them? = Muss ich mitgehen?
~ Do you want to know where they can play? = Möchtest du wissen, wo sie spielen dürfen?
@d In the backyard, yes. But not in the street, please. = Im Garten ja. Aber bitte nicht auf der Straße.
? Frag, was du tun sollst, wenn sich jemand wehtut.
> hurt|fall|falls|cry|cries|medicine|doctor|happen|call|sick|if|band
* What do I do if one of them gets hurt? = Was mache ich, wenn sich einer wehtut?
* Where can I find the medicine? = Wo finde ich die Medizin?
~ Is there anything you're worried about? = Machst du dir über etwas Sorgen?
@e Band-aids are in the bathroom, and you can always call me. = Pflaster sind im Badezimmer, und du kannst mich immer anrufen.
? Bedank dich und sag, dass ihr es schafft.
> thank|okay|fine|worry|good|we will|great
* Thank you. We'll be fine. = Danke. Wir schaffen das.
* Okay, don't worry. = Okay, mach dir keine Sorgen.
~ Are you okay with everything? = Ist alles klar für dich?
@f+ I know. They're so happy that you're here. = Ich weiß. Sie sind so froh, dass du da bist.` },
    { goal: "Die Kinder haben etwas gedurft, das Emily nicht wollte. Erkläre, wie es dazu kam.",
      keys: [["I didn't know that.", "Das wusste ich nicht."], ["They told me it was okay.", "Sie haben gesagt, es sei erlaubt."], ["It won't happen again.", "Das kommt nicht wieder vor."]],
      talk: `
@a Hi, we're back! Wait, why are the kids still awake? It's almost ten. = Hallo, wir sind zurück! Moment, warum sind die Kinder noch wach? Es ist fast zehn.
? Erkläre: Sie haben gesagt, am Freitag dürften sie länger aufbleiben.
> told|said|friday|weekend|longer|late|movie|sleep|tired|thought|allowed|sorry
* They told me they can stay up late on Fridays. = Sie haben mir gesagt, dass sie freitags länger aufbleiben dürfen.
* I'm sorry. I thought it was okay on the weekend. = Entschuldigung. Ich dachte, am Wochenende ist das in Ordnung.
~ What happened? Did they not want to sleep? = Was ist passiert? Wollten sie nicht schlafen?
@b Ha, nice try, kids! No, bedtime is always at eight. = Ha, netter Versuch, Kinder! Nein, Schlafenszeit ist immer um acht.
? Sag, dass du das nicht wusstest.
> know|sorry|next time|understand|did not|now|again|okay
* Oh, I didn't know that. I'm sorry. = Oh, das wusste ich nicht. Tut mir leid.
* Okay, next time I'll be stricter. = Okay, nächstes Mal bin ich strenger.
~ Didn't they tell you? = Haben sie dir das nicht gesagt?
@c It's not your fault. Did they at least eat a normal dinner? = Es ist nicht deine Schuld. Haben sie wenigstens normal zu Abend gegessen?
? Hm, es gab Pfannkuchen und danach Eis. Sag es ehrlich.
> pancake|ice cream|chocolate|sweet|well|honest|#yes|#no|ate|little
* Well, we had pancakes and ice cream. = Na ja, es gab Pfannkuchen und Eis.
* To be honest, they only ate dessert. = Ehrlich gesagt haben sie nur Nachtisch gegessen.
~ What did they eat? = Was haben sie gegessen?
@d Pancakes and ice cream? No wonder they can't sleep! = Pfannkuchen und Eis? Kein Wunder, dass sie nicht schlafen können!
? Sie lacht zum Glück. Entschuldige dich mit einem Augenzwinkern.
> grandma|grandmother|again|sorry|fun|once|happen|vegetables|tomorrow|special|laugh|exception
* I'm a grandma. It happens sometimes! = Ich bin eine Oma. Das kommt vor!
* It won't happen again. Tomorrow we'll eat vegetables. = Das kommt nicht wieder vor. Morgen essen wir Gemüse.
~ That's a lot of sugar before bed. = Das ist viel Zucker vor dem Schlafen.
@e All right, once in a while it's okay. But could you do me a favor next time? = Na gut, ab und zu ist es okay. Aber könntest du mir nächstes Mal einen Gefallen tun?
? Sag ja und frag, worum es geht.
> #yes|what|course|favor|tell
* Of course. What is it? = Natürlich. Was denn?
* Sure, just tell me. = Klar, sag einfach.
~ It's just a small thing. = Es ist nur eine Kleinigkeit.
@f+ If they say something is allowed, just text me first. They're very creative. = Wenn sie sagen, etwas sei erlaubt, schreib mir kurz vorher. Sie sind sehr einfallsreich.` },
    { goal: "Ihr seid beim Thema Tablet verschiedener Meinung. Sag deine Meinung, ohne zu verletzen, und findet einen Kompromiss.",
      keys: [["May I say something?", "Darf ich etwas sagen?"], ["It's your decision, of course.", "Das ist natürlich eure Entscheidung."], ["Could we find a compromise?", "Könnten wir einen Kompromiss finden?"]],
      talk: `
@a You look like something is on your mind. Is everything okay? = Du siehst aus, als ob dich etwas beschäftigt. Ist alles okay?
? Sprich vorsichtig an, dass die Kinder viel am Tablet sind.
> tablet|ipad|screen|tv|phone|kids|say something|hours|video|worried
* May I say something? The kids spend a lot of time on the tablet. = Darf ich etwas sagen? Die Kinder sind viel am Tablet.
* I'm a little worried about the screen time. = Ich mache mir ein wenig Sorgen wegen der Bildschirmzeit.
~ You can tell me anything. = Du kannst mir alles sagen.
@b Hmm. It's only an hour a day, and I need that hour to cook. = Hm. Es ist nur eine Stunde am Tag, und die brauche ich zum Kochen.
? Zeig Verständnis, bevor du mehr sagst.
> understand|know|course|hard|work|busy|lot|right|true|see
* I understand. You have a lot to do. = Ich verstehe. Du hast viel zu tun.
* I know it's hard with work and two kids. = Ich weiß, mit der Arbeit und zwei Kindern ist es schwer.
~ I can't cook and play at the same time, you know. = Ich kann nicht gleichzeitig kochen und spielen, weißt du.
@c Thanks. But it sounds like you think I'm doing something wrong. = Danke. Aber es klingt, als ob du meinst, ich mache etwas falsch.
? Stell klar, dass du das nicht so meinst.
> #no|mean|great mom|good mother|wonderful|criticize|not wrong|only|just|help|decision|like that
* No, that's not what I meant. You're a great mom. = Nein, so habe ich das nicht gemeint. Du bist eine tolle Mutter.
* Not at all. It's your decision. I just want to help. = Überhaupt nicht. Es ist eure Entscheidung. Ich möchte nur helfen.
~ Is that what you think? = Meinst du das?
@d Okay. So what would you suggest? = Okay. Und was würdest du vorschlagen?
? Schlag etwas Konkretes vor, das ihr sogar Arbeit abnimmt.
> i could|play|cook|read|help me|together|half|outside|walk|while|kitchen|me
* While I'm here, I could play with them when you cook. = Solange ich hier bin, könnte ich mit ihnen spielen, wenn du kochst.
* They could help me in the kitchen for half an hour. = Sie könnten mir eine halbe Stunde in der Küche helfen.
~ How should we do it, in your opinion? = Wie sollten wir es deiner Meinung nach machen?
@e That's sweet, but Ben screams when I take the tablet away. = Das ist lieb, aber Ben schreit, wenn ich ihm das Tablet wegnehme.
? Schlag einen Kompromiss vor.
> half|minutes|timer|clock|only|after|weekend|first|compromise|less|then|before|slowly
* Could we find a compromise? Twenty minutes, with a timer. = Könnten wir einen Kompromiss finden? Zwanzig Minuten, mit einem Wecker.
* Maybe half an hour first, and then he plays with me. = Vielleicht erst eine halbe Stunde, und dann spielt er mit mir.
~ He gets really angry. What would you do? = Er wird richtig wütend. Was würdest du tun?
@f Okay, let's try that this week. But if it doesn't work, we go back to the old way. Deal? = Okay, probieren wir das diese Woche. Aber wenn es nicht klappt, machen wir es wieder wie vorher. Abgemacht?
? Stimm zu und bedank dich für das offene Gespräch.
> deal|#yes|thank|listen|talk|try|open|fair
* Deal. Thank you for listening. = Abgemacht. Danke, dass du mir zugehört hast.
* That's fair. I'm glad we talked about it. = Das ist fair. Ich bin froh, dass wir darüber gesprochen haben.
~ One week, and then we'll see? = Eine Woche, und dann sehen wir weiter?
@g+ Me too. It's not easy to say something like that. I appreciate it. = Ich auch. So etwas anzusprechen ist nicht leicht. Das weiß ich zu schätzen.` },
    { goal: "Ben hat beim Spielen eine Scheibe zerbrochen, und die Eltern sind uneins. Vermittle und erzähle genau, was passiert ist.",
      keys: [["Let me explain what happened.", "Lass mich erklären, was passiert ist."], ["I should have watched him more closely.", "Ich hätte besser auf ihn aufpassen sollen."], ["How about this:", "Wie wäre es damit:"]],
      talk: `
@a I just got off the phone with the neighbor. She's furious. What on earth happened here this afternoon? = Ich habe gerade mit der Nachbarin telefoniert. Sie ist wütend. Was um Himmels willen ist hier heute Nachmittag passiert?
? Erzähl der Reihe nach: Ben spielte Ball, der Ball flog in ihr Fenster, dann hat er sich versteckt.
> ball|played|playing|threw|kicked & window|broke|broken|glass|hid|scared
* Let me explain. Ben was playing with his ball, and it broke her window. Then he hid. = Lass mich erklären. Ben spielte mit seinem Ball, und der hat ihr Fenster zerbrochen. Dann hat er sich versteckt.
* He kicked the ball too hard, and it went through the window. He was really scared. = Er hat den Ball zu fest geschossen, und er flog durchs Fenster. Er hatte große Angst.
~ She says her window is broken. How did that happen? = Sie sagt, ihr Fenster ist kaputt. Wie ist das passiert?
@b And where were you when it happened? = Und wo warst du, als es passierte?
? Sei ehrlich: Du warst kurz drinnen, weil Lily dich gerufen hatte.
> inside|house|kitchen|lily|called|minute|bathroom|should have|only|there
* I was inside for two minutes, because Lily called me. = Ich war zwei Minuten drinnen, weil Lily mich gerufen hatte.
* I was in the kitchen. I should have watched him more closely. = Ich war in der Küche. Ich hätte besser auf ihn aufpassen sollen.
~ Were you outside with him? = Warst du bei ihm draußen?
@c Okay, that can happen to anybody. But Ben told me Lily did it. = Okay, das kann jedem passieren. Aber Ben hat mir gesagt, dass es Lily war.
? Lily war bei dir. Stell das richtig, aber nimm Ben in Schutz.
> lily|with me|true|scared|afraid|not|lied|lie|honest|five|small|little|because
* That's not true. Lily was with me. I think Ben is just scared. = Das stimmt nicht. Lily war bei mir. Ich glaube, Ben hat einfach Angst.
* Lily didn't do it. He only said that because he's afraid of trouble. = Lily war es nicht. Er hat das nur gesagt, weil er Angst vor Ärger hat.
~ So was it Lily? = Also war es Lily?
@d My husband wants to take away his soccer ball for a month. I think that's too much. What do you think? = Mein Mann möchte ihm für einen Monat den Fußball wegnehmen. Ich finde das zu viel. Was meinst du?
? Du sitzt zwischen den Stühlen. Sag deine Meinung, ohne jemandem in den Rücken zu fallen.
> both|decide|decision|month|long|week|understand|apologize|instead|side|think|maybe
* I understand both of you. A month is quite long for a five-year-old. = Ich verstehe euch beide. Ein Monat ist ziemlich lang für einen Fünfjährigen.
* It's your decision, but I think he should apologize instead. = Es ist eure Entscheidung, aber ich finde, er sollte sich stattdessen entschuldigen.
~ Be honest, please. Is a month too long? = Sei bitte ehrlich. Ist ein Monat zu lang?
@e So what would he learn from? = Und woraus würde er lernen?
? Schlag etwas vor: Er entschuldigt sich, hilft der Nachbarin oder zahlt etwas vom Taschengeld.
> apologize|sorry|help|garden|draw|picture|card|pocket money|pay|letter|flowers|snow
* How about this: he says sorry himself and helps her in the garden. = Wie wäre es damit: Er entschuldigt sich selbst und hilft ihr im Garten.
* He could draw a card for her and pay a little with his pocket money. = Er könnte ihr eine Karte malen und ein bisschen von seinem Taschengeld bezahlen.
~ What could he do to make it right? = Wie könnte er es wiedergutmachen?
@f I like that. And the window? It's about three hundred dollars, and I'm not sure our insurance covers it. = Das gefällt mir. Und das Fenster? Es kostet etwa dreihundert Dollar, und ich weiß nicht, ob unsere Versicherung das übernimmt.
? Biete an, einen Teil zu übernehmen, oder frag nach der Versicherung.
> pay|half|part|insurance|share|ask|call|offer|help|money|check
* I'd like to pay half of it, because I was responsible. = Ich möchte die Hälfte bezahlen, weil ich verantwortlich war.
* Let's ask the insurance first. If they don't pay, we can share it. = Fragen wir erst die Versicherung. Wenn sie nicht zahlt, können wir es teilen.
~ That's a lot of money, isn't it? = Das ist viel Geld, oder?
@g That's kind of you. Will you come with me and Ben when we go over there? What should we say to her? = Das ist lieb von dir. Kommst du mit, wenn wir mit Ben hinübergehen? Was sollen wir ihr sagen?
? Sag, was ihr der Nachbarin sagen könntet.
> sorry|window|pay|apologize|ben|repair|fix|tell her|insurance|accident|help
* We tell her that we're very sorry and that we'll pay for the window. = Wir sagen ihr, dass es uns sehr leidtut und wir das Fenster bezahlen.
* First Ben says sorry, and then we explain that it was an accident. = Erst entschuldigt sich Ben, und dann erklären wir, dass es ein Unfall war.
~ How should we start? = Wie sollen wir anfangen?
@h+ That sounds right. Honestly, I'm glad you were here today. = Das klingt richtig. Ehrlich, ich bin froh, dass du heute da warst.` },
  ],
},
{
  id: "quarrel", group: "familie", persona: "lily", title: "Streit zwischen den Kindern", place: "Im Kinderzimmer", topics: ["comfort", "play"], words: ["toys", "feelings"], lessons: ["g06", "g25"],
  stages: [
    { goal: "Lily ist sauer auf Ben. Finde heraus, was los ist.",
      keys: [["What happened?", "Was ist passiert?"], ["You can share.", "Ihr könnt teilen."], ["Come here.", "Komm her."]],
      talk: `
@a Grandma! Ben is so mean! = Oma! Ben ist so gemein!
? Frag, was passiert ist.
> what|happen|why|tell|matter|wrong
* What happened? = Was ist passiert?
* Oh no. Why? = Oh nein. Warum?
~ He's mean! = Er ist gemein!
@b He took my doll! = Er hat meine Puppe genommen!
? Sag Ben, dass er sie zurückgeben soll.
> give|back|ben|doll|please
* Ben, please give it back. = Ben, gib sie bitte zurück.
* Give Lily her doll, please. = Gib Lily bitte ihre Puppe.
~ Tell him to give it back! = Sag ihm, er soll sie zurückgeben!
@c [ben] But I want to play, too! = Aber ich will auch spielen!
? Sag, dass sie zusammen spielen können.
> together|share|both|turn|play|too|with
* You can play together. = Ihr könnt zusammen spielen.
* You can share, okay? = Ihr könnt teilen, okay?
~ [ben] What can I play with? = Womit kann ich spielen?
@d Okay. Will you play with us, Grandma? = Okay. Spielst du mit uns, Oma?
? Sag ja.
> #yes|play|let us|love|come
* Yes, I'd love to! = Ja, sehr gern!
* Sure! Let's play. = Klar! Lass uns spielen.
~ Please, Grandma! = Bitte, Oma!
@e+ Yay! You can be the doctor. = Juhu! Du kannst die Ärztin sein.` },
    { goal: "Hör beide Kinder an und sorg dafür, dass sie sich vertragen.",
      keys: [["One at a time, please.", "Bitte einer nach dem anderen."], ["Say sorry to your sister.", "Entschuldige dich bei deiner Schwester."], ["That wasn't nice.", "Das war nicht nett."]],
      talk: `
@a He broke my tower! He did it on purpose! = Er hat meinen Turm kaputt gemacht! Mit Absicht!
? „On purpose“ heißt mit Absicht. Frag Ben, ob das stimmt.
> true|ben|did you|why|really|purpose|what happened
* Ben, is that true? = Ben, stimmt das?
* Ben, did you break the tower? = Ben, hast du den Turm kaputt gemacht?
~ Ask Ben! He did it! = Frag Ben! Er war es!
@b [ben] She said I'm a baby! = Sie hat gesagt, ich bin ein Baby!
? Beide reden durcheinander. Bitte sie, nacheinander zu reden.
> one at a time|first|then|wait|stop|quiet|slowly|please|both|turn|listen
* One at a time, please. = Bitte einer nach dem anderen.
* Stop. First Lily, then Ben. = Stopp. Erst Lily, dann Ben.
~ Yes, because you ARE a baby! = Ja, weil du ein Baby BIST!
@c I only said that because he took my blocks first. = Das habe ich nur gesagt, weil er zuerst meine Steine genommen hat.
? Sag, dass beide etwas falsch gemacht haben.
> both|nice|wrong|you|right|too|okay|not
* That wasn't nice. You were both wrong. = Das war nicht nett. Ihr hattet beide unrecht.
* You can't call him a baby, and he can't break your things. = Du darfst ihn nicht Baby nennen, und er darf deine Sachen nicht kaputt machen.
~ He started it! = Er hat angefangen!
@d [ben] So what should we do now? = Und was sollen wir jetzt machen?
? Sag, dass sie sich entschuldigen sollen.
> sorry|hug|apologize|friends|hands|build|together
* Say sorry to each other. = Entschuldigt euch beieinander.
* Say sorry, and then build it together. = Entschuldigt euch, und dann baut ihn zusammen auf.
~ [ben] Can I go now? = Kann ich jetzt gehen?
@e Okay. Sorry, Ben. Do you want to build a new tower with me? = Okay. Entschuldige, Ben. Willst du mit mir einen neuen Turm bauen?
? Lob die beiden.
> proud|good|great|nice|well done|better|lovely|see
* I'm so proud of you two. = Ich bin so stolz auf euch beide.
* That's much better. = Das ist viel besser.
~ Look, Grandma, we're friends again. = Schau, Oma, wir sind wieder Freunde.
@f+ [ben] It's going to be the biggest tower in the world! = Das wird der größte Turm der Welt!` },
    { goal: "Lily weint und will nicht reden. Finde behutsam heraus, was dahintersteckt.",
      keys: [["You can tell me everything.", "Du kannst mir alles erzählen."], ["That must have hurt.", "Das hat bestimmt wehgetan."], ["Do you want a hug?", "Möchtest du in den Arm?"]],
      talk: `
@a Go away. I don't want to talk. = Geh weg. Ich will nicht reden.
? Sag, dass du da bist, ohne zu drängen.
> okay|here|sit|wait|stay|talk later|want|need|tell|next to
* That's okay. I'll just sit here with you. = Das ist okay. Ich setze mich einfach zu dir.
* You don't have to talk. I'm here for you. = Du musst nicht reden. Ich bin für dich da.
~ I said I don't want to talk! = Ich habe gesagt, ich will nicht reden!
@b Nobody likes me. = Niemand mag mich.
? Widersprich liebevoll und frag, warum sie das denkt.
> i like|love you|why|not true|think|who|happen|say
* That's not true. I love you! Why do you think that? = Das stimmt nicht. Ich hab dich lieb! Warum denkst du das?
* I like you very much. What happened? = Ich mag dich sehr. Was ist passiert?
~ Not even Emma. = Nicht einmal Emma.
@c Emma has a birthday party, and she invited everybody but me. = Emma feiert Geburtstag und hat alle eingeladen außer mir.
? Zeig, dass du verstehst, wie weh das tut.
> sad|hurt|sorry|understand|terrible|awful|oh no|must|feel
* Oh no, that must have hurt. I'm so sorry. = Oh nein, das hat bestimmt wehgetan. Das tut mir so leid.
* I understand that you're sad. = Ich verstehe, dass du traurig bist.
~ Everybody but me! = Alle außer mir!
@d Yesterday I said her drawing was ugly. But I didn't mean it! = Gestern habe ich gesagt, dass ihr Bild hässlich ist. Aber ich habe es nicht so gemeint!
? Hilf ihr weiter: Was könnte sie tun?
> sorry|tell her|talk|say|draw|picture|card|write|apologize|call|explain|give
* Maybe you can tell her that you're sorry. = Vielleicht kannst du ihr sagen, dass es dir leidtut.
* You could draw a nice card for her. = Du könntest ihr eine schöne Karte malen.
~ What should I do? = Was soll ich machen?
@e What if she's still mad at me? = Und wenn sie immer noch böse auf mich ist?
? Mach ihr Mut.
> try|brave|friend|time|then|help|proud|still|maybe|worry|together|wait
* Then give her some time. You were brave to tell me. = Dann gib ihr etwas Zeit. Es war mutig, mir das zu sagen.
* Just try it. I'll help you. = Versuch es einfach. Ich helfe dir.
~ I'm scared, Grandma. = Ich habe Angst, Oma.
@f+ Okay. Can we make the card right now? With lots of glitter? = Okay. Können wir die Karte gleich machen? Mit ganz viel Glitzer?` },
    { goal: "Beide wollen dasselbe Geschenk zurückgeben und etwas anderes. Bring sie dazu, selbst eine Lösung zu finden.",
      keys: [["Let's think about it together.", "Lasst uns zusammen überlegen."], ["How would you feel?", "Wie würdest du dich fühlen?"], ["That's a fair solution.", "Das ist eine gerechte Lösung."]],
      talk: `
@a Grandma, it's not fair! Ben got a big robot, and I only got a book. = Oma, das ist nicht fair! Ben hat einen großen Roboter bekommen und ich nur ein Buch.
? Nimm sie ernst und frag nach, was genau sie stört.
> why|understand|disappointed|sad|book|like|what|wish|want|feel|see
* I see that you're disappointed. What did you wish for? = Ich sehe, dass du enttäuscht bist. Was hattest du dir gewünscht?
* Why don't you like the book? = Warum magst du das Buch nicht?
~ His present is much bigger! = Sein Geschenk ist viel größer!
@b I wanted a robot, too. Can't you just buy me one? = Ich wollte auch einen Roboter. Kannst du mir nicht einfach einen kaufen?
? Das machst du nicht. Erkläre freundlich, warum.
> #no|buy|because|everything|money|present|already|birthday|can not|always
* No, sweetie, I can't buy everything you want. = Nein, Schätzchen, ich kann nicht alles kaufen, was du möchtest.
* No, because the book was a present, too. = Nein, denn das Buch war auch ein Geschenk.
~ Please, please, please! = Bitte, bitte, bitte!
@c [ben] And she can't play with mine! She'll break it. = Und mit meinem darf sie nicht spielen! Sie macht ihn kaputt.
? Hilf Ben, sich in Lily hineinzuversetzen.
> feel|how would|imagine|if you|sad|careful|share|let her|sister|think
* Ben, how would you feel if you only got a book? = Ben, wie würdest du dich fühlen, wenn du nur ein Buch bekommen hättest?
* She'll be careful. Can you share it for a little while? = Sie passt auf. Kannst du ihn eine kleine Weile teilen?
~ [ben] It's MY robot! = Es ist MEIN Roboter!
@d [ben] Hmm. I would be sad. But only five minutes! = Hm. Ich wäre traurig. Aber nur fünf Minuten!
? Lob ihn und frag Lily, was sie im Gegenzug anbieten könnte.
> lily|nice|kind|great|offer|give|read|book|turn|what could|exchange
* That's very kind of you, Ben. Lily, what could you do for him? = Das ist sehr nett von dir, Ben. Lily, was könntest du für ihn tun?
* Great! Lily, maybe you could read your book to Ben? = Toll! Lily, vielleicht könntest du Ben dein Buch vorlesen?
~ [ben] What do I get for it? = Was bekomme ich dafür?
@e I could read him my book. It's about dinosaurs, actually. = Ich könnte ihm mein Buch vorlesen. Es geht eigentlich um Dinosaurier.
? Fass die Abmachung zusammen, damit beide sie verstehen.
> minutes|robot|first|then|read|book|both|turn|so & lily|ben|you|he|she
* So Lily plays with the robot first, and then she reads the book to Ben. = Also spielt Lily erst mit dem Roboter, und dann liest sie Ben das Buch vor.
* First you get the robot for five minutes, and after that you read to him. = Erst bekommst du fünf Minuten den Roboter, und danach liest du ihm vor.
~ So what's the plan, Grandma? = Also, was ist der Plan, Oma?
@f [ben] And what if she doesn't give it back? = Und wenn sie ihn nicht zurückgibt?
? Schlag einen Weg vor, wie es gerecht bleibt.
> timer|clock|watch|phone|i will|minutes|look|tell|promise|count
* I'll set a timer on my phone. = Ich stelle einen Wecker auf meinem Handy.
* She promises, and I'll watch the clock. = Sie verspricht es, und ich schaue auf die Uhr.
~ [ben] She always forgets! = Sie vergisst das immer!
@g+ Deal! Grandma, you should be the president. = Abgemacht! Oma, du solltest Präsidentin werden.` },
    { goal: "Lily gesteht dir etwas und bittet dich, es für dich zu behalten. Handle klug und bleib ihr Verbündeter.",
      keys: [["I'm glad you told me.", "Ich bin froh, dass du es mir gesagt hast."], ["I can't promise that.", "Das kann ich nicht versprechen."], ["We'll tell them together.", "Wir sagen es ihnen zusammen."]],
      talk: `
@a Grandma, can I tell you a secret? But you have to promise not to tell Mom. = Oma, darf ich dir ein Geheimnis erzählen? Aber du musst versprechen, es Mama nicht zu sagen.
? Sei ehrlich: Versprechen kannst du das nicht, aber zuhören.
> promise|depends|listen|tell me|first|help|always|can not|secret|safe|mom|trust
* I can't promise that, but I'll always help you. Tell me. = Das kann ich nicht versprechen, aber ich helfe dir immer. Erzähl.
* That depends. If it's something dangerous, I have to tell her. = Das kommt darauf an. Wenn es etwas Gefährliches ist, muss ich es ihr sagen.
~ Do you promise? = Versprichst du es?
@b Okay. There's a girl at school who takes my lunch money. = Okay. Da ist ein Mädchen in der Schule, das mir mein Essensgeld wegnimmt.
? Bleib ruhig und lob sie dafür, dass sie es dir sagt.
> glad|good|brave|told|thank|sorry|right|not your fault|proud
* I'm glad you told me. That was very brave. = Ich bin froh, dass du es mir gesagt hast. Das war sehr mutig.
* Thank you for telling me. It's not your fault. = Danke, dass du es mir sagst. Es ist nicht deine Schuld.
~ Are you mad at me? = Bist du böse auf mich?
@c She says if I tell anyone, nobody will play with me anymore. = Sie sagt, wenn ich es jemandem erzähle, spielt niemand mehr mit mir.
? Frag behutsam nach: seit wann, wie oft oder ob es jemand gesehen hat.
> how long|how often|when|who|anyone|teacher|seen|see|how many|since|other kids
* How long has this been going on? = Wie lange geht das schon?
* Did a teacher see it? = Hat es eine Lehrerin gesehen?
~ I don't know what to do. = Ich weiß nicht, was ich tun soll.
@d Since last week. My friend Mia saw it, but she's scared, too. = Seit letzter Woche. Meine Freundin Mia hat es gesehen, aber sie hat auch Angst.
? Erkläre, warum ihr es den Eltern sagen müsst.
> mom|dad|parents|teacher|tell|because|help|stop|adults|need|together
* We have to tell Mom and Dad, because they can help you. = Wir müssen es Mama und Papa sagen, weil sie dir helfen können.
* Your teacher needs to know it, so it stops. = Deine Lehrerin muss es wissen, damit es aufhört.
~ What are you going to do now? = Was machst du jetzt?
@e No! Then everybody will know, and it'll get worse! = Nein! Dann wissen es alle, und es wird schlimmer!
? Nimm ihre Angst ernst und schlag einen sanften Weg vor.
> understand|afraid|scared|together|with you|quietly|only|nobody|careful|slowly|first|worry|know
* I understand that you're afraid. We'll tell them together, just the three of us. = Ich verstehe, dass du Angst hast. Wir sagen es ihnen zusammen, nur wir drei.
* We'll do it quietly. The other kids won't know. = Wir machen es leise. Die anderen Kinder erfahren nichts.
~ I don't want everybody to know! = Ich will nicht, dass alle es wissen!
@f Will you do the talking? I don't know how to start. = Redest du? Ich weiß nicht, wie ich anfangen soll.
? Schlag vor, wie ihr anfangt, zum Beispiel einen ersten Satz.
> start|say|begin|first|sentence|then|you can|i will|help|mom
* I'll start, and you can say the rest. We say: Mom, something happened at school. = Ich fange an, und du kannst den Rest sagen. Wir sagen: Mama, in der Schule ist etwas passiert.
* You can begin with: Mom, I need your help. I'll sit next to you. = Du kannst anfangen mit: Mama, ich brauche deine Hilfe. Ich sitze neben dir.
~ What do I say first? = Was sage ich zuerst?
@g And what if I start crying? = Und wenn ich anfange zu weinen?
? Tröste sie und sag, wann ihr es macht.
> cry|okay|hug|normal|hand|tonight|after dinner|now|hold|there|today
* Crying is okay. I'll hold your hand. We'll do it after dinner. = Weinen ist okay. Ich halte deine Hand. Wir machen es nach dem Abendessen.
* Then we take a break, and I give you a big hug. = Dann machen wir eine Pause, und ich nehme dich ganz fest in den Arm.
~ I always cry, Grandma. = Ich weine immer, Oma.
@h+ Okay. I feel a little better now. Thank you, Grandma. = Okay. Jetzt geht es mir ein bisschen besser. Danke, Oma.` },
  ],
},
{
  id: "misunderstanding", group: "familie", persona: "emily", title: "Ein Missverständnis", place: "In der Küche mit Emily", topics: ["family", "smalltalk", "rescue"], words: ["family", "feelings"], lessons: ["g17", "g26"],
  stages: [
    { goal: "Du hast ein Wort nicht verstanden. Frag nach.",
      keys: [["What does that mean?", "Was heißt das?"], ["Can you say that again?", "Kannst du das noch mal sagen?"], ["Now I understand.", "Jetzt verstehe ich."]],
      talk: `
@a Could you hand me the spatula, please? = Kannst du mir bitte den Pfannenwender geben?
? Das Wort kennst du nicht. Frag nach.
> what|mean|spatula|again|sorry|understand|know
* Sorry, what is a spatula? = Entschuldigung, was ist ein spatula?
* I don't know that word. What does it mean? = Das Wort kenne ich nicht. Was heißt es?
~ The spatula. It's next to you. = Den Pfannenwender. Er liegt neben dir.
@b Oh, it's the thing you use to turn pancakes. = Ach, das ist das Ding, mit dem man Pfannkuchen wendet.
? Ah, verstanden! Gib ihn ihr.
> understand|here|this|okay|see|got it|one
* Ah, now I understand. Here you go. = Ah, jetzt verstehe ich. Bitte sehr.
* Okay, this one? = Okay, der hier?
~ The long flat thing. = Das lange flache Ding.
@c Yes, thank you! What's it called in German? = Ja, danke! Wie heißt das auf Deutsch?
? Sag es ihr.
> pfannenwender|german|it is|called|we say|#words:1
* It's called Pfannenwender. = Es heißt Pfannenwender.
* In German we say Pfannenwender. = Auf Deutsch sagen wir Pfannenwender.
~ I'd like to learn the German word. = Ich möchte das deutsche Wort lernen.
@d Pfannen-what? That's a long word! = Pfannen-was? Das ist ein langes Wort!
? Sag es langsam oder lach mit ihr.
> pfannen|wender|slowly|long|again|easy|difficult|funny|#yes
* Yes, German words are long! = Ja, deutsche Wörter sind lang!
* Slowly: Pfannen, wender. = Langsam: Pfannen, wender.
~ Can you say it again, slowly? = Kannst du es noch mal langsam sagen?
@e+ I'll practice it. You teach me German, and I teach you English! = Ich übe es. Du bringst mir Deutsch bei und ich dir Englisch!` },
    { goal: "Ihr habt euch bei einer Uhrzeit missverstanden. Kläre es.",
      keys: [["I thought you said six.", "Ich dachte, du hast sechs gesagt."], ["I must have misheard.", "Da habe ich mich wohl verhört."], ["Let me write it down.", "Ich schreibe es mir auf."]],
      talk: `
@a There you are! Didn't you want to pick up Ben at five? = Da bist du ja! Wolltest du Ben nicht um fünf abholen?
? Du hattest sechs verstanden. Sag das.
> thought|six|said|understood|misheard|sorry|told
* Oh no, I thought you said six! = Oh nein, ich dachte, du hast sechs gesagt!
* I'm sorry, I understood six. = Tut mir leid, ich hatte sechs verstanden.
~ His kindergarten closes at five. = Sein Kindergarten schließt um fünf.
@b No, I said five. They just called me. = Nein, ich habe fünf gesagt. Sie haben mich gerade angerufen.
? Entschuldige dich und frag, ob es Ben gut geht.
> okay|sorry|ben|alright|where|fine|crying|he
* I'm so sorry. Is Ben okay? = Es tut mir so leid. Geht es Ben gut?
* Where is he now? = Wo ist er jetzt?
~ He was the last one there. = Er war der Letzte dort.
@c He's fine. The teacher is reading him a story. = Es geht ihm gut. Die Erzieherin liest ihm eine Geschichte vor.
? Biete an, sofort loszufahren.
> go|now|drive|right away|pick|walk|leave|get him|minutes
* I'll go and get him right now. = Ich gehe ihn sofort holen.
* I can be there in ten minutes. = Ich kann in zehn Minuten da sein.
~ Somebody has to get him. = Jemand muss ihn holen.
@d Thank you. And don't worry, it happens to me, too. = Danke. Und mach dir keine Sorgen, mir passiert das auch.
? Schlag vor, wie ihr so etwas künftig vermeidet.
> write|text|message|paper|next time|repeat|calendar|note
* Next time I'll write it down. = Nächstes Mal schreibe ich es mir auf.
* Can you text me the time next time? = Kannst du mir die Zeit nächstes Mal schreiben?
~ Five and six sound different, but it was loud here. = Five und six klingen verschieden, aber hier war es laut.
@e+ Good idea, I'll text you. Now go, he's waiting for his grandma! = Gute Idee, ich schreibe dir. Jetzt geh, er wartet auf seine Oma!` },
    { goal: "Emily hat etwas, das du gesagt hast, falsch aufgefasst. Entschuldige dich und erkläre, was du meintest.",
      keys: [["I didn't mean it that way.", "So habe ich es nicht gemeint."], ["My English isn't perfect.", "Mein Englisch ist nicht perfekt."], ["What I wanted to say was that I like it.", "Ich wollte sagen, dass es mir gefällt."]],
      talk: `
@a Can I ask you something? Yesterday you said my cooking is "funny". That hurt a little. = Kann ich dich etwas fragen? Du hast gestern gesagt, mein Essen sei „komisch“. Das hat ein bisschen wehgetan.
? Oh nein! Sag, dass du es nicht so gemeint hast.
> mean|sorry|not|wrong|oh no|word|way|english
* Oh no, I didn't mean it that way! I'm so sorry. = Oh nein, so habe ich es nicht gemeint! Es tut mir so leid.
* I'm sorry. I used the wrong word. = Entschuldige. Ich habe das falsche Wort benutzt.
~ You said it at dinner. = Du hast es beim Abendessen gesagt.
@b So what did you mean? = Und was hast du gemeint?
? Du meintest: ungewohnt, aber sehr lecker.
> different|new|good|delicious|interesting|like|love|special|unusual|great
* I meant that it was new for me. I really liked it! = Ich meinte, dass es neu für mich war. Es hat mir wirklich geschmeckt!
* I wanted to say different, but delicious. = Ich wollte sagen: anders, aber köstlich.
~ Did you not like it? = Hat es dir nicht geschmeckt?
@c Oh! I thought you hated it. You didn't eat very much, either. = Oh! Ich dachte, du fandest es furchtbar. Du hast auch nicht viel gegessen.
? Erkläre, warum: Du hattest spät Kuchen gegessen.
> cake|full|hungry|lunch|late|ate|stomach|tired|before|afternoon
* I was still full, because we had cake in the afternoon. = Ich war noch satt, weil es nachmittags Kuchen gab.
* I wasn't hungry. It had nothing to do with your cooking. = Ich hatte keinen Hunger. Mit deinem Essen hatte es nichts zu tun.
~ There was so much left on your plate. = Auf deinem Teller war noch so viel übrig.
@d Oh, the cake with the kids, of course! Now I feel silly. = Ach, der Kuchen mit den Kindern, natürlich! Jetzt komme ich mir albern vor.
? Sag, dass es gut war, dass sie gefragt hat.
> glad|good|ask|told|not|silly|talk|thank|right|fine
* Don't feel silly. I'm glad you asked me. = Komm dir nicht albern vor. Ich bin froh, dass du gefragt hast.
* No, it's good that you told me. = Nein, es ist gut, dass du es mir gesagt hast.
~ I should have asked you right away. = Ich hätte dich gleich fragen sollen.
@e How about a deal: if something sounds strange, we just ask. = Wie wäre es mit einer Abmachung: Wenn etwas komisch klingt, fragen wir einfach.
? Stimm zu und bitte sie, dich zu verbessern.
> #yes|deal|correct|help|english|ask|tell|learn|mistake
* Deal. And please correct my English. = Abgemacht. Und bitte verbessere mein Englisch.
* Yes, that's a good idea. Please tell me when I say something wrong. = Ja, das ist eine gute Idee. Bitte sag mir, wenn ich etwas Falsches sage.
~ Does that sound good to you? = Klingt das gut für dich?
@f+ I will. And tonight I'll make it again, just for you! = Mache ich. Und heute Abend koche ich es noch einmal, nur für dich!` },
    { goal: "Du fühlst dich übergangen. Sprich es an, ohne Vorwürfe zu machen.",
      keys: [["I felt a little left out.", "Ich habe mich ein wenig ausgeschlossen gefühlt."], ["Maybe I misunderstood.", "Vielleicht habe ich es falsch verstanden."], ["Next time, please tell me earlier.", "Sag es mir nächstes Mal bitte früher."]],
      talk: `
@a You've been so quiet today. Did something happen? = Du bist heute so still. Ist etwas passiert?
? Sag, was dich beschäftigt: Alle waren im Zoo, und niemand hat dir vorher Bescheid gesagt.
> zoo|without me|told|nobody|left|trip|yesterday|sad|know|invited|asked
* Yesterday you all went to the zoo, and nobody told me. = Gestern wart ihr alle im Zoo, und niemand hat mir Bescheid gesagt.
* I was a little sad, because you went without me. = Ich war ein wenig traurig, weil ihr ohne mich gefahren seid.
~ Please tell me. I can see something's wrong. = Sag es mir bitte. Ich sehe doch, dass etwas ist.
@b Oh! But we thought you wanted to rest. You said you were tired. = Oh! Aber wir dachten, du wolltest dich ausruhen. Du hast gesagt, du bist müde.
? Stimmt, aber du hättest gern selbst entschieden. Sag das ruhig.
> true|right|tired|but|ask|asked|decide|wanted|liked|know|myself|choose
* That's true, but I'd have liked to decide myself. = Das stimmt, aber ich hätte gern selbst entschieden.
* I was tired in the morning, but you could have asked me. = Morgens war ich müde, aber ihr hättet mich fragen können.
~ Weren't you tired? = Warst du nicht müde?
@c You're right. We didn't want to put any pressure on you. How did that make you feel? = Du hast recht. Wir wollten dich nicht drängen. Wie hast du dich dabei gefühlt?
? Beschreib dein Gefühl, ohne Vorwurf.
> felt|feel|left out|alone|sad|lonely|disappointed|little|outside|important
* I felt a little left out. = Ich habe mich ein wenig ausgeschlossen gefühlt.
* I felt lonely in the house. = Ich habe mich allein im Haus gefühlt.
~ I'd like to understand it. = Ich möchte es verstehen.
@d I'm so sorry. That's the last thing we wanted. = Das tut mir so leid. Das war das Letzte, was wir wollten.
? Räum ein, dass du es auch hättest sagen können.
> i could|should have|said|also|told you|maybe|misunderstood|too|know|okay
* I know. I should have said something, too. = Ich weiß. Ich hätte auch etwas sagen sollen.
* It's okay. Maybe I misunderstood. = Schon gut. Vielleicht habe ich es falsch verstanden.
~ Can you forgive us? = Kannst du uns verzeihen?
@e So what should we do differently next time? = Und was sollen wir nächstes Mal anders machen?
? Sag klar, was du dir wünschst.
> ask|tell|earlier|before|plan|calendar|together|every|week|even if|text|evening
* Please just ask me, even if you think I'm tired. = Bitte fragt mich einfach, auch wenn ihr denkt, ich bin müde.
* We could make a plan together on Sunday evening. = Wir könnten am Sonntagabend zusammen planen.
~ What would help you? = Was würde dir helfen?
@f Of course. And I'd love to go to the zoo again, with you this time. Would you like that? = Natürlich. Und ich würde gern noch mal in den Zoo gehen, diesmal mit dir. Hättest du Lust?
? Freu dich, und schlag etwas dazu vor.
> #yes|love|saturday|weekend|picnic|bring|sandwiches|would|like|tomorrow|cake|kids
* I'd love to. I'll make sandwiches for everybody. = Sehr gern. Ich mache belegte Brote für alle.
* Yes! How about Saturday? = Ja! Wie wäre es am Samstag?
~ Just us and the kids. = Nur wir und die Kinder.
@g+ It's a date. Thank you for telling me. I'd rather know than guess. = Abgemacht. Danke, dass du es mir gesagt hast. Ich weiß es lieber, als zu raten.` },
    { goal: "Eine Nachricht von dir ist in der falschen Gruppe gelandet und hat Emilys Mutter gekränkt. Bring das in Ordnung.",
      keys: [["It was meant as a joke.", "Es war als Witz gemeint."], ["I'd like to apologize to her.", "Ich möchte mich bei ihr entschuldigen."], ["What do you suggest?", "Was schlägst du vor?"]],
      talk: `
@a Um, my mom just called me. She's pretty upset about your message in the family chat. = Äh, meine Mutter hat gerade angerufen. Sie ist ziemlich aufgebracht wegen deiner Nachricht in der Familiengruppe.
? Du weißt nicht, welche sie meint. Frag nach.
> which|what|message|write|wrote|mean|happen|why|chat
* Oh no. Which message do you mean? = Oh nein. Welche Nachricht meinst du?
* What did I write? = Was habe ich denn geschrieben?
~ The one from last night. = Die von gestern Abend.
@b You wrote: "Her cake was a disaster." And her cake was the only one there. = Du hast geschrieben: „Ihr Kuchen war eine Katastrophe.“ Und ihr Kuchen war der einzige dort.
? Du meintest aber deinen eigenen Kuchen. „Her“ war ein Fehler, du wolltest „my“ schreiben. Erkläre es.
> my|mine|own|wrong|mistake|mixed|word|meant|not her|phone|autocorrect
* Oh my! I meant my own cake. I wrote the wrong word. = Ach du meine Güte! Ich meinte meinen eigenen Kuchen. Ich habe das falsche Wort geschrieben.
* That was a mistake. I wanted to write "my cake", not "her cake". = Das war ein Fehler. Ich wollte „mein Kuchen“ schreiben, nicht „ihr Kuchen“.
~ Did you really not like her cake? = Hat dir ihr Kuchen wirklich nicht geschmeckt?
@c Your cake? But you didn't bring a cake. = Dein Kuchen? Aber du hast doch gar keinen Kuchen mitgebracht.
? Erkläre: Er ist dir verbrannt, darum hast du ihn zu Hause gelassen.
> burn|burned|burnt|black|oven|home|left|trash|threw|kitchen|bad
* I burned it, so I left it at home. That was the disaster! = Er ist mir verbrannt, also habe ich ihn zu Hause gelassen. Das war die Katastrophe!
* Because it was completely black. I threw it in the trash. = Weil er ganz schwarz war. Ich habe ihn in den Müll geworfen.
~ I'm confused. Which cake? = Ich bin verwirrt. Welcher Kuchen?
@d Oh my gosh, now it makes sense! But she's telling everybody that you insulted her. = Ach du liebe Zeit, jetzt ergibt es Sinn! Aber sie erzählt allen, dass du sie beleidigt hast.
? Du möchtest das selbst klären. Frag, wie du es am besten machst.
> call|talk|apologize|write|suggest|what|how|should|best|visit|explain|flowers
* I'd like to apologize to her. Should I call her, or write to her? = Ich möchte mich bei ihr entschuldigen. Soll ich sie anrufen oder ihr schreiben?
* That's terrible. What do you suggest? = Das ist schrecklich. Was schlägst du vor?
~ What do you want to do about it? = Was möchtest du deswegen tun?
@e Call her. She doesn't like texting anyway. But be careful, she can be a little stubborn. = Ruf sie an. Sie mag Nachrichten ohnehin nicht. Aber sei vorsichtig, sie kann etwas stur sein.
? Überleg laut, was du ihr sagen willst. Du kannst es gleich üben.
> sorry|mistake|my cake|english|meant|love|tell her|say|delicious|explain|first
* I'll tell her: I'm so sorry. I meant my own cake. Yours was delicious. = Ich sage ihr: Es tut mir so leid. Ich meinte meinen eigenen Kuchen. Deiner war köstlich.
* First I'll say sorry, and then I'll explain my mistake with the word. = Erst entschuldige ich mich, und dann erkläre ich meinen Fehler mit dem Wort.
~ What are you going to say to her? = Was wirst du ihr sagen?
@f That's perfect. And if she says, "Words can hurt, you know"? = Das ist perfekt. Und wenn sie sagt: „Worte können verletzen, weißt du“?
? Antworte so, dass sie sich ernst genommen fühlt.
> right|understand|know|sorry|true|feel|hurt|agree|careful|see
* You're right, and I understand that it hurt you. = Du hast recht, und ich verstehe, dass es dich verletzt hat.
* That's true. I'll be more careful next time. = Das stimmt. Ich bin nächstes Mal vorsichtiger.
~ "Words can hurt, you know." What do you say? = „Worte können verletzen.“ Was sagst du?
@g She'll melt, trust me. Should I tell the others in the chat, or do you want to do it? = Sie wird dahinschmelzen, glaub mir. Soll ich es den anderen in der Gruppe sagen, oder willst du?
? Entscheide und sag, was in der Gruppe stehen soll.
> i will|write|you|chat|burned|cake|photo|picture|mistake|everybody|group|please
* I'll write it myself, with a photo of my burned cake. = Ich schreibe es selbst, mit einem Foto von meinem verbrannten Kuchen.
* Could you do it, please? Tell them that my cake was the disaster. = Könntest du es bitte machen? Sag ihnen, dass mein Kuchen die Katastrophe war.
~ You or me? And what should it say? = Du oder ich? Und was soll drinstehen?
@h+ Ha! They're going to love that. You turned a disaster into a good story. = Ha! Das wird ihnen gefallen. Du hast aus einer Katastrophe eine gute Geschichte gemacht.` },
  ],
},
];
