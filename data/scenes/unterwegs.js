// Schwierige Situationen unterwegs. Aufbau der Drehbücher: siehe js/dialogue.js.
export const UNTERWEGS = [
{
  id: "flight", group: "unterwegs", persona: "agent", title: "Flug verpasst", place: "Am Flughafen", topics: ["travel"], words: ["travel", "time"], lessons: ["g08", "g10"],
  stages: [
    { goal: "Check für deinen Flug ein.",
      keys: [["I'm flying to Frankfurt.", "Ich fliege nach Frankfurt."], ["One suitcase, please.", "Einen Koffer, bitte."], ["A window seat, please.", "Einen Fensterplatz, bitte."]],
      talk: `
@a Hello! Where are you flying today? = Guten Tag! Wohin fliegen Sie heute?
? Sag, wohin du fliegst.
> frankfurt|germany|munich|berlin|home|hamburg
* I'm flying to Frankfurt. = Ich fliege nach Frankfurt.
* To Germany, to Munich. = Nach Deutschland, nach München.
~ What city are you flying to? = In welche Stadt fliegen Sie?
@b May I see your passport, please? = Darf ich bitte Ihren Pass sehen?
? Gib ihn ihr.
> #yes|here|passport
* Here you go. = Bitte sehr.
* Yes, here's my passport. = Ja, hier ist mein Pass.
~ Your passport, please? = Ihren Pass, bitte?
@c Thank you. Any bags to check? = Danke. Möchten Sie Gepäck aufgeben?
? Sag, wie viele Koffer du aufgibst.
> one|two|suitcase|bag|#no|#yes
* Yes, one suitcase. = Ja, einen Koffer.
* No, just this small bag. = Nein, nur diese kleine Tasche.
~ Do you have a suitcase? = Haben Sie einen Koffer?
@d Window or aisle? = Fenster oder Gang?
? Wähl einen Platz.
> window|aisle|middle|care|matter
* A window seat, please. = Einen Fensterplatz, bitte.
* I'd like the aisle. = Ich möchte am Gang sitzen.
~ Do you want to sit by the window? = Möchten Sie am Fenster sitzen?
@e+ All set. You're at gate twelve. Have a good flight! = Alles fertig. Sie fliegen von Gate zwölf. Guten Flug!` },
    { goal: "Dein Flug hat Verspätung. Finde heraus, was das für deinen Anschluss bedeutet.",
      keys: [["How late is it?", "Wie viel Verspätung hat er?"], ["I have a connecting flight.", "Ich habe einen Anschlussflug."], ["Where do I have to go?", "Wohin muss ich gehen?"]],
      talk: `
@a Hi, can I help you with something? = Hallo, kann ich Ihnen helfen?
? Frag nach deinem Flug nach Chicago.
> chicago|flight|plane|late|delay|board|time
* Is the flight to Chicago late? = Hat der Flug nach Chicago Verspätung?
* What's happening with my flight to Chicago? = Was ist mit meinem Flug nach Chicago?
~ Is it about a flight? = Geht es um einen Flug?
@b Yes, I'm sorry. It's delayed because of the snow. = Ja, leider. Er verspätet sich wegen des Schnees.
? Frag, wie lange.
> how long|how late|how much|when|time|hours|minutes|leave
* How late is it? = Wie viel Verspätung hat er?
* When does it leave? = Wann fliegt er ab?
~ There's a lot of snow. Do you want to know the new time? = Es liegt viel Schnee. Möchten Sie die neue Zeit wissen?
@c About ninety minutes. Is Chicago your final stop? = Etwa neunzig Minuten. Ist Chicago Ihr Ziel?
? Nein, du fliegst von dort nach Frankfurt weiter.
> frankfurt|germany|connecting|connection|#no|another|next
* No, I have a connecting flight to Frankfurt. = Nein, ich habe einen Anschlussflug nach Frankfurt.
* No, I'm going to Germany from there. = Nein, ich fliege von dort nach Deutschland.
~ Are you flying on from Chicago? = Fliegen Sie von Chicago weiter?
@d What time does that one leave? = Wann geht der?
? Um sechs Uhr abends.
> six|evening|clock|eighteen|pm|p.m.
* At six in the evening. = Um sechs Uhr abends.
* It leaves at six. = Er geht um sechs.
~ Do you know the time? It's on your boarding pass. = Wissen Sie die Uhrzeit? Sie steht auf der Bordkarte.
@e Then you'll have forty minutes to change. That's tight, but it works. = Dann haben Sie vierzig Minuten zum Umsteigen. Das ist knapp, aber es geht.
? Frag, wohin du dann musst.
> where|which|gate|terminal|go|find|how|bag|luggage
* Where do I have to go in Chicago? = Wohin muss ich in Chicago?
* Which gate is it? = Welches Gate ist es?
~ Do you know the airport in Chicago? = Kennen Sie den Flughafen in Chicago?
@f+ Terminal one, gate C ten. Just follow the signs. Your bag goes straight to Frankfurt. = Terminal eins, Gate C zehn. Folgen Sie einfach den Schildern. Ihr Koffer geht direkt nach Frankfurt.` },
    { goal: "Du hast den Anschluss verpasst. Lass dich umbuchen.",
      keys: [["I missed my flight.", "Ich habe meinen Flug verpasst."], ["The first plane was late.", "Das erste Flugzeug hatte Verspätung."], ["When is the next flight?", "Wann geht der nächste Flug?"]],
      talk: `
@a Next, please. Hi, what can I do for you? = Der Nächste, bitte. Hallo, was kann ich für Sie tun?
? Erkläre, dass du deinen Flug nach Frankfurt verpasst hast.
> missed|miss|late|gone|left|frankfurt
* I missed my flight to Frankfurt. = Ich habe meinen Flug nach Frankfurt verpasst.
* My plane to Germany left without me. = Mein Flugzeug nach Deutschland ist ohne mich abgeflogen.
~ Did something happen with your flight? = Ist etwas mit Ihrem Flug passiert?
@b Oh no. Were you late getting to the airport? = Oh nein. Kamen Sie zu spät zum Flughafen?
? Nein. Das erste Flugzeug war verspätet.
> #no|first|plane|flight|late|delayed|detroit|snow
* No, my first plane was late. = Nein, mein erstes Flugzeug hatte Verspätung.
* No, the flight from Detroit was delayed. = Nein, der Flug aus Detroit war verspätet.
~ Why did you miss it? = Warum haben Sie ihn verpasst?
@c I see, then it's on us. Let me find you something new. = Verstehe, dann liegt es an uns. Ich suche Ihnen etwas Neues.
? Frag nach dem nächsten Flug.
> next|when|today|tonight|tomorrow|flight|other|soon
* When is the next flight? = Wann geht der nächste Flug?
* Is there another one tonight? = Gibt es heute Abend noch einen?
~ Would you like to fly as soon as possible? = Möchten Sie so bald wie möglich fliegen?
@d There's one tonight through London, or a direct one tomorrow at five. = Es gibt einen heute Abend über London oder einen direkten morgen um fünf.
? Wähl einen und sag warum.
> london|tonight -> l
> tomorrow|direct -> m
* Tomorrow, please. I'd like the direct flight. = Morgen, bitte. Ich möchte den Direktflug.
* Tonight, please. My family is waiting for me. = Heute Abend, bitte. Meine Familie wartet auf mich.
~ Tonight with a stop, or tomorrow without a stop? = Heute mit Zwischenstopp oder morgen ohne?
@l Okay. It leaves in fifty minutes from another terminal. Can you walk that far? = Okay. Er geht in fünfzig Minuten von einem anderen Terminal. Können Sie so weit laufen?
? Sag ja oder bitte um Hilfe.
> #yes|help|far|train|wheelchair|cart|think|walk -> e
> #no -> e
* Yes, but I need directions. = Ja, aber Sie müssen mir den Weg erklären.
* It's too far for me. Could somebody help me? = Das ist mir zu weit. Könnte mir jemand helfen?
~ It's about fifteen minutes on foot. = Es sind etwa fünfzehn Minuten zu Fuß.
@m Okay, tomorrow at five. You'll need a place to stay tonight. = Okay, morgen um fünf. Sie brauchen dann eine Unterkunft für heute.
? Frag, ob die Fluglinie das Hotel bezahlt.
> hotel|pay|cost|room|airline|free|stay|where -> e
* Does the airline pay for the hotel? = Zahlt die Fluglinie das Hotel?
* Do I have to pay for the hotel? = Muss ich das Hotel bezahlen?
~ Do you have a place to stay, or do you need a hotel? = Haben Sie eine Unterkunft, oder brauchen Sie ein Hotel?
@e Don't worry, we'll take care of that. And what about your suitcase? = Keine Sorge, darum kümmern wir uns. Und was ist mit Ihrem Koffer?
? Sag, dass du ihn aufgegeben hast und nicht weißt, wo er ist.
> checked|know|where|suitcase|bag|detroit|still
* I checked it in Detroit. Where is it now? = Ich habe ihn in Detroit aufgegeben. Wo ist er jetzt?
* I don't know where my suitcase is. = Ich weiß nicht, wo mein Koffer ist.
~ Do you have it with you? = Haben Sie ihn dabei?
@f+ It'll be on your new flight. Here are your new tickets. I'm sorry for the trouble. = Er kommt mit Ihrem neuen Flug. Hier sind Ihre neuen Tickets. Entschuldigen Sie die Umstände.` },
    { goal: "Die Umbuchung soll 200 Dollar kosten. Bestehe darauf, dass du nichts dafür kannst.",
      keys: [["It wasn't my fault.", "Es war nicht meine Schuld."], ["I have to be home by Sunday.", "Ich muss bis Sonntag zu Hause sein."], ["Could you put that in writing?", "Könnten Sie mir das schriftlich geben?"]],
      talk: `
@a I can put you on Saturday's flight, but there's a two hundred dollar change fee. = Ich kann Sie auf den Flug am Samstag buchen, aber das kostet zweihundert Dollar Umbuchung.
? Sag, warum du das nicht bezahlen möchtest.
> fault|delay|delayed|late|your|airline|first|plane|snow|fair|why|missed
* It wasn't my fault. Your first plane was two hours late. = Es war nicht meine Schuld. Ihr erstes Flugzeug hatte zwei Stunden Verspätung.
* Why should I pay? I missed it because of the delay. = Warum sollte ich zahlen? Ich habe ihn wegen der Verspätung verpasst.
~ It's two hundred dollars. How would you like to pay? = Das macht zweihundert Dollar. Wie möchten Sie zahlen?
@b The delay was because of the weather, and we don't control the weather. = Die Verspätung lag am Wetter, und das Wetter können wir nicht beeinflussen.
? Der Pilot sprach aber von einem technischen Problem. Sag das.
> pilot|technical|problem|engine|repair|said|told|announce|weather|other planes
* But the pilot said there was a technical problem. = Aber der Pilot hat gesagt, es gab ein technisches Problem.
* That's not what they told us on the plane. = Im Flugzeug hat man uns etwas anderes gesagt.
~ It snowed all morning, didn't it? = Es hat doch den ganzen Morgen geschneit, oder?
@c Did he? One moment. Hmm, you're right, there was a repair. So there's no fee. = Hat er? Einen Moment. Hm, Sie haben recht, es gab eine Reparatur. Dann entfällt die Gebühr.
? Bedank dich und sag, dass Samstag zu spät ist. Du musst am Samstag schon zu Hause sein.
> saturday|earlier|friday|before|home|late|tomorrow|today|sooner
* Thank you. But I have to be home on Saturday. Is there anything earlier? = Danke. Aber ich muss am Samstag zu Hause sein. Gibt es etwas Früheres?
* Great, thanks. Saturday is too late for me, though. = Prima, danke. Samstag ist mir aber zu spät.
~ So, Saturday at five. Does that work? = Also Samstag um fünf. Passt das?
@d Tomorrow is full. I could put you on standby, or book you with another airline through Paris. = Morgen ist voll. Ich könnte Sie auf die Warteliste setzen oder bei einer anderen Fluglinie über Paris buchen.
? Frag nach, was „standby“ bedeutet, oder entscheide dich.
> standby|mean|what|explain -> s
> paris|other airline|another -> p
* What does standby mean exactly? = Was bedeutet Standby genau?
* Through Paris, please. That sounds safer. = Über Paris, bitte. Das klingt sicherer.
~ Standby, or through Paris? = Standby oder über Paris?
@s You wait at the gate, and you only fly if somebody doesn't show up. = Sie warten am Gate und fliegen nur mit, wenn jemand nicht kommt.
? Das ist dir zu unsicher. Entscheide dich.
> paris|other|another|risky|sure|not|rather|safe -> p
* That's too risky for me. I'd rather fly through Paris. = Das ist mir zu unsicher. Ich fliege lieber über Paris.
* Then I'll take the flight through Paris. = Dann nehme ich den Flug über Paris.
~ So would you like to wait, or go through Paris? = Möchten Sie also warten oder über Paris fliegen?
@p Okay, through Paris, tomorrow at three. You land in Frankfurt on Friday morning. = Okay, über Paris, morgen um drei. Sie landen am Freitagmorgen in Frankfurt.
? Bitte um etwas Schriftliches, für den Fall, dass am Schalter jemand fragt.
> writing|written|print|paper|email|confirm|confirmation|letter|receipt|ticket
* Could you put that in writing, please? = Könnten Sie mir das bitte schriftlich geben?
* Can I get a confirmation on paper? = Kann ich eine Bestätigung auf Papier bekommen?
~ Is there anything else you need from me? = Brauchen Sie noch etwas von mir?
@q+ Of course. Here's your booking and a food voucher. I'm glad we worked it out. = Natürlich. Hier sind Ihre Buchung und ein Essensgutschein. Schön, dass wir es gelöst haben.` },
    { goal: "Alle Flüge sind gestrichen, du brauchst dringend Medikamente aus dem Koffer. Regle beides.",
      keys: [["My medicine is in my suitcase.", "Meine Medikamente sind in meinem Koffer."], ["What are my options?", "Welche Möglichkeiten habe ich?"], ["Who can I talk to about this?", "Mit wem kann ich darüber sprechen?"]],
      talk: `
@a Folks, I'm sorry, everything's canceled tonight. Okay, you're next. What's your situation? = Leute, es tut mir leid, heute Abend ist alles gestrichen. Gut, Sie sind dran. Wie ist Ihre Lage?
? Schildere kurz: Flug nach Frankfurt, gestrichen, du reist allein.
> frankfurt|germany|flight & canceled|alone|stuck|home|tonight|now|know
* I was on the flight to Frankfurt, and it was canceled. I'm traveling alone. = Ich war auf dem Flug nach Frankfurt gebucht, und er wurde gestrichen. Ich reise allein.
* My flight to Germany was canceled, and I don't know what to do now. = Mein Flug nach Deutschland wurde gestrichen, und ich weiß jetzt nicht weiter.
~ Which flight were you on? = Für welchen Flug waren Sie gebucht?
@b Okay. The next seat I have is on Sunday, and hotels around here are filling up fast. = Okay. Der nächste freie Platz ist am Sonntag, und die Hotels hier sind bald voll.
? Sag, was dir im Moment am wichtigsten ist: deine Medikamente im Koffer.
> medicine|medication|pills|suitcase|bag|heart|blood
* First I need my suitcase, because my heart medicine is in it. = Zuerst brauche ich meinen Koffer, denn darin sind meine Herzmedikamente.
* My medicine is in my suitcase, and I need it tonight. = Meine Medikamente sind im Koffer, und ich brauche sie heute Abend.
~ Do you want to book a hotel first, or is there something more urgent? = Möchten Sie erst ein Hotel buchen, oder ist etwas anderes dringender?
@c Normally we can't get bags back once they're checked. It could take hours. = Normalerweise kommen wir an aufgegebenes Gepäck nicht mehr heran. Es könnte Stunden dauern.
? Mach klar, dass du nicht warten kannst, und frag nach einem anderen Weg.
> wait|hours|urgent|important|need|option|other|pharmacy|doctor|else|who|tonight|dangerous
* I can't wait that long. It's important for my health. What are my options? = So lange kann ich nicht warten. Es ist wichtig für meine Gesundheit. Welche Möglichkeiten habe ich?
* I need it by nine tonight. Is there a pharmacy here? = Ich brauche sie heute bis neun. Gibt es hier eine Apotheke?
~ It may take three or four hours. Would that be okay? = Es kann drei oder vier Stunden dauern. Wäre das in Ordnung?
@d There's a pharmacy in terminal two, but they'll want a prescription. = In Terminal zwei ist eine Apotheke, aber die wollen ein Rezept.
? Du hast nur ein Foto der Packung und die Nummer deines Arztes. Schlag etwas vor.
> photo|picture|box|package|doctor|call|number|phone|name|show
* I have a photo of the box. Could they call my doctor? = Ich habe ein Foto von der Packung. Könnten sie meinen Arzt anrufen?
* I don't have one, but I can show them a picture. = Ich habe keins, aber ich kann ein Bild zeigen.
~ Do you have a prescription with you? = Haben Sie ein Rezept dabei?
@e That might work. I'll call them now so they know you're coming. About the hotel: we have a voucher, but you'd have to share a shuttle and check out at six in the morning. = Das könnte klappen. Ich rufe dort an, damit sie Bescheid wissen. Zum Hotel: Es gibt einen Gutschein, aber Sie müssten sich einen Bus teilen und morgens um sechs auschecken.
? Sechs Uhr ist sehr früh, wenn dein Flug erst Sonntag geht. Hak nach.
> six|early|sunday|saturday|stay|night|two|longer|why|until|friday|days
* Why so early? My flight isn't until Sunday. Can I stay two nights? = Warum so früh? Mein Flug geht erst am Sonntag. Kann ich zwei Nächte bleiben?
* Six is very early. I need a room until Sunday. = Sechs ist sehr früh. Ich brauche ein Zimmer bis Sonntag.
~ Check-out is at six. Any problem with that? = Auschecken ist um sechs. Ist das ein Problem?
@f You're right, that makes no sense. I'll change it to two nights. Is there anybody we should let know? = Sie haben recht, das ergibt keinen Sinn. Ich ändere es auf zwei Nächte. Sollen wir jemandem Bescheid geben?
? Dein Sohn wohnt drei Stunden entfernt. Überleg laut, ob du lieber zu ihm fährst.
> son|family|drive|hours|call|stay with|pick|maybe|could|daughter
* My son lives three hours away. Maybe he could pick me up instead. = Mein Sohn wohnt drei Stunden entfernt. Vielleicht könnte er mich stattdessen abholen.
* I'd like to call my family first. Then I'll decide. = Ich möchte erst meine Familie anrufen. Dann entscheide ich mich.
~ Do you have family in the area? = Haben Sie Familie in der Gegend?
@g Good idea, but not in this snow, please. So, what's your plan now? Tell me step by step. = Gute Idee, aber bitte nicht bei diesem Schnee. Also, wie ist jetzt Ihr Plan? Sagen Sie es mir Schritt für Schritt.
? Nenn die Schritte: Apotheke, Bus zum Hotel, Sonntag zurück zum Flughafen.
> pharmacy|medicine & hotel|shuttle|bus|room|sunday
* First I go to the pharmacy, then I take the shuttle to the hotel, and on Sunday I fly home. = Erst gehe ich zur Apotheke, dann nehme ich den Bus zum Hotel, und am Sonntag fliege ich nach Hause.
* I get my medicine first. After that I go to the hotel. = Ich hole zuerst meine Medikamente. Danach fahre ich ins Hotel.
~ What will you do first, and what comes after that? = Was machen Sie zuerst und was danach?
@h+ That's it. Here's my direct number in case anything goes wrong. You handled that really well. = Genau so. Hier ist meine Durchwahl, falls etwas schiefgeht. Das haben Sie wirklich gut gelöst.` },
  ],
},
{
  id: "luggage", group: "unterwegs", persona: "agent", title: "Koffer verschwunden", place: "An der Gepäckausgabe", topics: ["travel"], words: ["travel", "clothes", "colors-numbers"], lessons: ["g12", "g14"],
  stages: [
    { goal: "Melde, dass dein Koffer nicht da ist.",
      keys: [["My suitcase isn't here.", "Mein Koffer ist nicht da."], ["It's big and blue.", "Er ist groß und blau."], ["This is my phone number.", "Das ist meine Telefonnummer."]],
      talk: `
@a Hi, do you need help? = Hallo, brauchen Sie Hilfe?
? Sag, dass dein Koffer nicht da ist.
> suitcase|bag|luggage|find|here|lost|missing
* My suitcase isn't here. = Mein Koffer ist nicht da.
* I can't find my bag. = Ich finde meine Tasche nicht.
~ Are you missing a bag? = Fehlt Ihnen eine Tasche?
@b I'm sorry. What color is it? = Das tut mir leid. Welche Farbe hat er?
? Beschreib die Farbe.
> blue|red|black|green|gray|brown|white|yellow|dark|orange|silver
* It's blue. = Er ist blau.
* It's black with a red ribbon. = Er ist schwarz mit einem roten Band.
~ Is it black, blue, red? = Ist er schwarz, blau, rot?
@c And is it big or small? = Und ist er groß oder klein?
? Beschreib die Größe.
> big|small|large|medium|little
* It's big. = Er ist groß.
* It's quite small. = Er ist ziemlich klein.
~ What size is it? = Welche Größe hat er?
@d Okay. Where are you staying? = Okay. Wo wohnen Sie?
? Sag, wo du wohnst.
> son|daughter|family|hotel|house|street|friend|with
* With my son's family. = Bei der Familie meines Sohnes.
* I'm staying at a hotel. = Ich wohne in einem Hotel.
~ Are you staying at a hotel? = Wohnen Sie in einem Hotel?
@e+ Thank you. We'll bring it to you tomorrow. = Danke. Wir bringen ihn Ihnen morgen.` },
    { goal: "Beschreib deinen Koffer und den Inhalt genau.",
      keys: [["It has two wheels.", "Er hat zwei Rollen."], ["There's a name tag on it.", "Es ist ein Namensschild daran."], ["There are clothes inside.", "Es sind Kleider darin."]],
      talk: `
@a Hello. You're missing a bag, is that right? = Hallo. Ihnen fehlt Gepäck, stimmt das?
? Bestätige und sag, mit welchem Flug du kamst.
> flight|frankfurt|germany|#yes|suitcase|from
* Yes, my suitcase. I came from Frankfurt. = Ja, mein Koffer. Ich kam aus Frankfurt.
* Yes, I was on the flight from Germany. = Ja, ich war im Flugzeug aus Deutschland.
~ Which flight were you on? = Mit welchem Flug kamen Sie?
@b Can you describe the suitcase for me? = Können Sie mir den Koffer beschreiben?
? Beschreib Farbe, Größe oder was sonst auffällt.
> blue|red|black|green|gray|brown|big|small|large|wheels|old|new|hard|soft|tag|handle
* It's a big gray suitcase with four wheels. = Es ist ein großer grauer Koffer mit vier Rollen.
* It's red and quite old. = Er ist rot und ziemlich alt.
~ What does it look like? = Wie sieht er aus?
@c There are many like that. Is there anything special about it? = Davon gibt es viele. Ist etwas Besonderes daran?
? Nenn ein Merkmal, zum Beispiel ein Band oder ein Schild.
> tag|ribbon|sticker|name|handle|broken|yellow|scratch|flower|label|green
* There's a yellow ribbon on the handle. = Am Griff ist ein gelbes Band.
* It has a sticker of a sunflower. = Darauf ist ein Aufkleber mit einer Sonnenblume.
~ A sticker, a ribbon, a name tag? = Ein Aufkleber, ein Band, ein Namensschild?
@d That helps. What's inside? = Das hilft. Was ist darin?
? Nenn ein paar Dinge.
> clothes|shoes|presents|gifts|sweater|chocolate|books|jacket|toys|medicine|dress
* Clothes, shoes and presents for the kids. = Kleidung, Schuhe und Geschenke für die Kinder.
* My clothes and some German chocolate. = Meine Kleidung und deutsche Schokolade.
~ For example clothes, or gifts? = Zum Beispiel Kleidung oder Geschenke?
@e Good. I found it: it's still in Amsterdam. It'll arrive tomorrow evening. = Gut. Ich habe ihn gefunden: Er ist noch in Amsterdam. Er kommt morgen Abend an.
? Frag, ob man ihn dir bringt.
> bring|deliver|pick up|come back|get it|how|send|where
* Can you bring it to me? = Können Sie ihn mir bringen?
* Do I have to pick it up? = Muss ich ihn abholen?
~ Would you like us to deliver it? = Sollen wir ihn liefern?
@f+ We'll deliver it to your door. Here's your case number. = Wir liefern ihn an die Haustür. Hier ist Ihre Vorgangsnummer.` },
    { goal: "Jemand hat deinen Koffer verwechselt. Klär das auf.",
      keys: [["This one isn't mine.", "Der hier gehört mir nicht."], ["It looks the same, but it's different.", "Er sieht gleich aus, ist aber ein anderer."], ["Somebody took the wrong one.", "Jemand hat den falschen genommen."]],
      talk: `
@a Good news, here's your black suitcase! = Gute Nachrichten, hier ist Ihr schwarzer Koffer!
? Das ist nicht deiner. Sag es und woran du es merkst.
> #no|mine|not my|different|wrong|other|tag|name
* That's not mine. Mine has a red tag. = Das ist nicht meiner. Meiner hat ein rotes Schild.
* No, it looks the same, but it's the wrong one. = Nein, er sieht gleich aus, aber es ist der falsche.
~ It's black, just like you said. Is it yours? = Er ist schwarz, wie Sie gesagt haben. Ist es Ihrer?
@b Oh. But this was the last one on the belt. = Oh. Aber das war der letzte auf dem Band.
? Vermute, was passiert ist.
> somebody|someone|took|wrong|maybe|mistake|person|mixed|other
* Maybe somebody took mine by mistake. = Vielleicht hat jemand aus Versehen meinen genommen.
* I think someone has the wrong suitcase. = Ich glaube, jemand hat den falschen Koffer.
~ What do you think happened? = Was ist Ihrer Meinung nach passiert?
@c That makes sense. There's a name in this one: Mr. Miller. Did you talk to him on the plane? = Das ergibt Sinn. Hier steht ein Name: Mr. Miller. Haben Sie im Flugzeug mit ihm gesprochen?
? Ein älterer Herr saß neben dir. Erzähl davon.
> man|next to|sat|sitting|old|older|#yes|gentleman|maybe -> d
> #no -> d
* Yes, maybe. An older man was sitting next to me. = Ja, vielleicht. Neben mir saß ein älterer Herr.
* No, I don't know him. = Nein, ich kenne ihn nicht.
~ Do you know a Mr. Miller? = Kennen Sie einen Mr. Miller?
@d Let me call him. He's already on his way to Ann Arbor. He can bring it back in two hours. = Ich rufe ihn an. Er ist schon auf dem Weg nach Ann Arbor. Er kann ihn in zwei Stunden zurückbringen.
? So lange kannst du nicht warten, du wirst abgeholt. Schlag etwas anderes vor.
> wait|long|son|family|pick|deliver|send|bring|address|meet|home|house|drive
* I can't wait that long. Could you deliver it to my son's house? = So lange kann ich nicht warten. Könnten Sie ihn zum Haus meines Sohnes liefern?
* My son is picking me up. Can we meet Mr. Miller on the way? = Mein Sohn holt mich ab. Können wir Mr. Miller unterwegs treffen?
~ Two hours. Can you wait here? = Zwei Stunden. Können Sie hier warten?
@e Sure, we can deliver it tonight. Is there anything in it that you need right now? = Klar, wir können ihn heute Abend liefern. Ist etwas darin, das Sie sofort brauchen?
? Überleg und antworte.
> #no|medicine|pills|charger|jacket|coat|clothes|need|fine|okay|warm|glasses|toothbrush
* Only my phone charger, but that's okay. = Nur mein Ladegerät, aber das geht schon.
* Yes, my warm jacket. It's really cold here. = Ja, meine warme Jacke. Es ist hier wirklich kalt.
~ Medicine, or a warm coat? = Medikamente oder ein warmer Mantel?
@f+ All right. You'll have it tonight. Thanks for noticing it so quickly. = In Ordnung. Heute Abend haben Sie ihn. Gut, dass Sie es so schnell bemerkt haben.` },
    { goal: "Der Koffer ist seit vier Tagen weg. Verlange eine klare Auskunft und Geld für das Nötigste.",
      keys: [["You promised to call me.", "Sie hatten versprochen, mich anzurufen."], ["I had to buy new clothes.", "Ich musste neue Kleidung kaufen."], ["Will you pay for that?", "Übernehmen Sie das?"]],
      talk: `
@a Baggage service, Carol speaking. = Gepäckservice, Carol am Apparat.
? Sag, dass dein Koffer seit vier Tagen fehlt und niemand angerufen hat.
> four|days|called|call|nobody|promised|still|suitcase|bag|luggage
* My suitcase has been missing for four days, and nobody has called me. = Mein Koffer fehlt seit vier Tagen, und niemand hat mich angerufen.
* I'm still waiting for my bag. You promised to call me. = Ich warte immer noch auf meine Tasche. Sie wollten mich anrufen.
~ Is it about a missing bag? = Geht es um fehlendes Gepäck?
@b I'm sorry about that. It says here that it was delivered yesterday. = Das tut mir leid. Hier steht, dass er gestern geliefert wurde.
? Widersprich und frag, wo er abgegeben wurde.
> #no|where|address|not here|nobody|who|wrong|delivered|got|came
* That's not true. Where did they deliver it? = Das stimmt nicht. Wo wurde er abgegeben?
* No, I didn't get anything. Which address do you have? = Nein, ich habe nichts bekommen. Welche Adresse haben Sie?
~ Yesterday at three. Didn't you get it? = Gestern um drei. Haben Sie ihn nicht bekommen?
@c To 15 Park Lane. = In die Park Lane 15.
? Falsche Hausnummer: Du wohnst in Nummer 50. Berichtige das.
> fifty|five zero|wrong|number|not fifteen
* That's the wrong number. It's fifty, five zero. = Das ist die falsche Nummer. Es ist fünfzig, fünf null.
* No, we live at number fifty, not fifteen. = Nein, wir wohnen in Nummer fünfzig, nicht fünfzehn.
~ Fifteen, one five. Is that right? = Fünfzehn, eins fünf. Stimmt das?
@d Oh, I see. I'll send a driver there. In the meantime, did you have any expenses? = Oh, verstehe. Ich schicke einen Fahrer hin. Hatten Sie in der Zwischenzeit Ausgaben?
? „Expenses“ sind Ausgaben. Sag, was du kaufen musstest.
> buy|bought|clothes|shoes|coat|jacket|underwear|toothbrush|dollar|had to
* Yes, I had to buy new clothes and a warm coat. = Ja, ich musste neue Kleidung und einen warmen Mantel kaufen.
* I bought shoes and a jacket for a hundred dollars. = Ich habe Schuhe und eine Jacke für hundert Dollar gekauft.
~ Did you have to buy anything because of this? = Mussten Sie deswegen etwas kaufen?
@e We usually pay up to fifty dollars. = Wir zahlen normalerweise bis zu fünfzig Dollar.
? Das deckt deine Kosten nicht. Verhandle.
> hundred|more|enough|winter|cold|four days|all|everything|receipts|fair|coat|not
* That's not enough. It's winter, and I had nothing to wear for four days. = Das reicht nicht. Es ist Winter, und ich hatte vier Tage lang nichts anzuziehen.
* I spent a hundred and forty dollars, and I have all the receipts. = Ich habe hundertvierzig Dollar ausgegeben, und ich habe alle Belege.
~ Fifty dollars. Is that all right? = Fünfzig Dollar. Ist das in Ordnung?
@f If you send me the receipts, I can approve everything up to two hundred. = Wenn Sie mir die Belege schicken, kann ich alles bis zweihundert genehmigen.
? Frag, wohin du sie schicken sollst oder wie lange es dauert.
> where|email|address|send|how long|when|how
* Where should I send them? = Wohin soll ich sie schicken?
* How long will it take to get the money? = Wie lange dauert es, bis das Geld kommt?
~ Do you have any questions about that? = Haben Sie dazu Fragen?
@g+ I'll text you the address, and the money comes within ten days. The driver just called: he has your suitcase. = Ich schicke Ihnen die Adresse aufs Handy, und das Geld kommt binnen zehn Tagen. Der Fahrer hat gerade angerufen: Er hat Ihren Koffer.` },
    { goal: "Der Koffer kommt beschädigt an, etwas Wertvolles fehlt. Kläre Schaden, Beweise und Frist.",
      keys: [["The lock is broken.", "Das Schloss ist kaputt."], ["It was a present for my granddaughter.", "Es war ein Geschenk für meine Enkelin."], ["What's the next step?", "Was ist der nächste Schritt?"]],
      talk: `
@a Hi, I understand your bag arrived, but not in good shape. Tell me what you noticed. = Hallo, Ihr Koffer ist wohl angekommen, aber nicht in gutem Zustand. Erzählen Sie mir, was Ihnen aufgefallen ist.
? Beschreib: Schloss kaputt, eine Rolle ab, und eine Kamera fehlt.
> lock|wheel|broken|damaged|open|torn|crack & camera|missing|gone|stolen|wheel|lock
* The lock is broken, one wheel is missing, and my camera is gone. = Das Schloss ist kaputt, eine Rolle fehlt, und meine Kamera ist weg.
* When I opened it, my camera was missing, and the lock was broken. = Als ich ihn aufmachte, fehlte meine Kamera, und das Schloss war kaputt.
~ What exactly is damaged, and is anything missing? = Was genau ist beschädigt, und fehlt etwas?
@b Was the camera in the suitcase when you checked it? We recommend keeping valuables with you. = War die Kamera beim Aufgeben im Koffer? Wir raten, Wertsachen bei sich zu behalten.
? Erkläre, warum sie im Koffer war.
> hand|small|bag|full|had to|gate|present|granddaughter|wrapped|told|know|because|carry
* My small bag was full, and they made me check it at the gate. = Meine kleine Tasche war voll, und ich musste sie am Gate aufgeben.
* It was a wrapped present for my granddaughter. I didn't know that rule. = Es war ein eingepacktes Geschenk für meine Enkelin. Ich kannte diese Regel nicht.
~ Why wasn't the camera in your carry-on? = Warum war die Kamera nicht im Handgepäck?
@c I see. Can you prove what was inside? A photo, a receipt, anything like that? = Verstehe. Können Sie nachweisen, was darin war? Ein Foto, ein Beleg oder Ähnliches?
? Den Beleg hast du zu Hause in Deutschland. Schlag vor, wie es trotzdem geht.
> receipt|germany|home|husband|neighbor|daughter|send|email|photo|bank|online|find|scan
* The receipt is at home in Germany. My neighbor could send me a photo of it. = Der Beleg ist zu Hause in Deutschland. Meine Nachbarin könnte mir ein Foto davon schicken.
* I paid by card, so I can find it in my online banking. = Ich habe mit Karte bezahlt, also finde ich es in meinem Online-Banking.
~ Do you have any kind of proof? = Haben Sie irgendeinen Nachweis?
@d That works. There's one problem, though: damage has to be reported within twenty-four hours. = Das geht. Es gibt aber ein Problem: Schäden müssen innerhalb von vierundzwanzig Stunden gemeldet werden.
? Er kam erst gestern Abend spät an. Rechne es vor.
> yesterday|last night|evening|arrived|came|hours|still|only|time|morning|delivered
* It only arrived last night at ten, so it's still within twenty-four hours. = Er kam erst gestern Abend um zehn an, das ist also noch innerhalb von vierundzwanzig Stunden.
* But you delivered it yesterday evening. I called first thing this morning. = Aber Sie haben ihn gestern Abend geliefert. Ich habe gleich heute früh angerufen.
~ When did you get the suitcase back? = Wann haben Sie den Koffer zurückbekommen?
@e Then you're fine. We can repair the suitcase, or give you sixty dollars for a new one. = Dann passt es. Wir können den Koffer reparieren oder Ihnen sechzig Dollar für einen neuen geben.
? Entscheide und begründe. Du fliegst in drei Tagen zurück.
> money|sixty|dollars|new|buy|repair|fix|days|time|fly|because
* I'll take the money, because I'm flying home in three days. = Ich nehme das Geld, weil ich in drei Tagen nach Hause fliege.
* Can you repair it in three days? Otherwise I'd rather buy a new one. = Können Sie ihn in drei Tagen reparieren? Sonst kaufe ich lieber einen neuen.
~ Repair, or sixty dollars? = Reparatur oder sechzig Dollar?
@f Makes sense. For the camera, I need the proof by the end of the month, and then it goes to our claims department. = Das ist sinnvoll. Für die Kamera brauche ich den Nachweis bis Monatsende, dann geht es an unsere Schadensabteilung.
? Frag nach, wie es weitergeht und was passiert, wenn sie ablehnen.
> next|step|how long|happen|refuse|no|decide|who|when|contact|claim
* What's the next step, and how long does it usually take? = Was ist der nächste Schritt, und wie lange dauert es normalerweise?
* What happens if they say no? = Was passiert, wenn sie ablehnen?
~ Is everything clear so far? = Ist bis hierhin alles klar?
@g Usually three weeks. If they turn it down, you can appeal. Could you sum up what you need to do? = Normalerweise drei Wochen. Wenn sie ablehnen, können Sie Einspruch einlegen. Fassen Sie zusammen, was Sie tun müssen?
? Fass zusammen: Nachweis bis Monatsende schicken, dann etwa drei Wochen warten.
> proof|receipt|photo|send & month|three|weeks|wait|end
* I send you the receipt by the end of the month, and then I wait about three weeks. = Ich schicke Ihnen den Beleg bis Monatsende, und dann warte ich etwa drei Wochen.
* So I need the proof before the end of the month, and I'll hear from you in three weeks. = Ich brauche also den Nachweis vor Monatsende, und in drei Wochen höre ich von Ihnen.
~ What do you need to send me, and by when? = Was müssen Sie mir schicken, und bis wann?
@h+ Exactly right. I'll put all of that in an email, too. I hope your granddaughter gets her camera soon. = Ganz genau. Ich schreibe das alles auch in eine E-Mail. Hoffentlich bekommt Ihre Enkelin ihre Kamera bald.` },
  ],
},
{
  id: "hotel", group: "unterwegs", persona: "hotel", title: "Hotel falsch gebucht", place: "An der Rezeption", topics: ["travel"], words: ["travel", "home"], lessons: ["g07", "g22"],
  stages: [
    { goal: "Check im Hotel ein.",
      keys: [["I have a reservation.", "Ich habe reserviert."], ["For two nights.", "Für zwei Nächte."], ["When is breakfast?", "Wann gibt es Frühstück?"]],
      talk: `
@a Good evening, welcome! = Guten Abend, willkommen!
? Sag, dass du reserviert hast.
> reservation|booked|reserved|room|check in
* Hello, I have a reservation. = Guten Abend, ich habe reserviert.
* Hi, I booked a room. = Hallo, ich habe ein Zimmer gebucht.
~ Do you have a reservation? = Haben Sie reserviert?
@b Great. How many nights are you staying? = Prima. Wie viele Nächte bleiben Sie?
? Sag, wie lange du bleibst.
> one|two|three|four|night|until|week
* Two nights. = Zwei Nächte.
* Until Sunday. = Bis Sonntag.
~ One night, two nights? = Eine Nacht, zwei Nächte?
@c Here's your key, room 204. = Hier ist Ihr Schlüssel, Zimmer 204.
? Frag, wann es Frühstück gibt.
> breakfast|wifi|elevator|where|when|password|eat
* Thank you. When is breakfast? = Danke. Wann gibt es Frühstück?
* Where is the elevator? = Wo ist der Aufzug?
~ Do you have any questions? = Haben Sie Fragen?
@d Breakfast is from seven to ten, and the elevator is right there. = Frühstück gibt es von sieben bis zehn, und der Aufzug ist gleich dort.
? Bedank dich.
> thank|thanks|good night|great|okay
* Thank you very much. = Vielen Dank.
* Great, thanks. Good night! = Prima, danke. Gute Nacht!
~ Is there anything else? = Brauchen Sie noch etwas?
@e+ You're welcome. Enjoy your stay! = Gern geschehen. Einen schönen Aufenthalt!` },
    { goal: "Im Zimmer stimmt einiges nicht. Bitte um Hilfe.",
      keys: [["The heater doesn't work.", "Die Heizung funktioniert nicht."], ["Could I have more towels?", "Könnte ich mehr Handtücher haben?"], ["It's very noisy.", "Es ist sehr laut."]],
      talk: `
@a Front desk, this is Jason. How can I help? = Rezeption, hier ist Jason. Wie kann ich helfen?
? Die Heizung im Zimmer geht nicht. Sag es.
> heater|heating|cold|heat|work|warm|room
* The heater in my room doesn't work. = Die Heizung in meinem Zimmer funktioniert nicht.
* It's very cold in my room. = In meinem Zimmer ist es sehr kalt.
~ Is there a problem with your room? = Gibt es ein Problem mit Ihrem Zimmer?
@b Sorry about that. Which room are you in? = Das tut mir leid. In welchem Zimmer sind Sie?
? Du bist in Zimmer 204.
> two|four|204|zero
* I'm in room two oh four. = Ich bin in Zimmer 204.
* Room 204. = Zimmer 204.
~ What's your room number? = Wie ist Ihre Zimmernummer?
@c Did you press the button on the wall? = Haben Sie den Knopf an der Wand gedrückt?
? Sag, dass du es versucht hast und nichts passiert.
> #yes|nothing|tried|pressed|button|happens|#no|see|where
* Yes, but nothing happens. = Ja, aber es passiert nichts.
* I can't see a button. = Ich sehe keinen Knopf.
~ There's a white button next to the door. Did you try it? = Neben der Tür ist ein weißer Knopf. Haben Sie ihn versucht?
@d Okay, I'll send someone up in ten minutes. Do you need anything else? = Okay, ich schicke in zehn Minuten jemanden hoch. Brauchen Sie noch etwas?
? Bitte um etwas Zusätzliches, zum Beispiel Handtücher oder eine Decke.
> towel|blanket|pillow|water|soap|toilet paper|coffee|tea|#no
* Yes, could I have more towels, please? = Ja, könnte ich bitte mehr Handtücher haben?
* An extra blanket would be nice. = Eine zusätzliche Decke wäre schön.
~ Towels, a blanket? = Handtücher, eine Decke?
@e Of course. By the way, there's a wedding party downstairs until midnight. = Natürlich. Übrigens ist unten bis Mitternacht eine Hochzeitsfeier.
? Das wird laut. Frag nach einem ruhigeren Zimmer oder sag, dass es dir nichts ausmacht.
> loud|noisy|quiet|quieter|other room|another|sleep|mind|okay|fine|nice|problem
* Oh, is there a quieter room? = Oh, gibt es ein ruhigeres Zimmer?
* That's okay. I don't mind. = Das ist okay. Das macht mir nichts aus.
~ It could be a little loud. = Es könnte etwas laut werden.
@f+ I can move you to the fourth floor. It's warm and quiet up there. = Ich kann Sie in den vierten Stock umquartieren. Dort ist es warm und ruhig.` },
    { goal: "Deine Buchung ist nicht zu finden. Hilf beim Suchen und komm trotzdem zu einem Zimmer.",
      keys: [["I booked it online.", "Ich habe es online gebucht."], ["Could you check again?", "Könnten Sie noch einmal nachsehen?"], ["Here's the confirmation.", "Hier ist die Bestätigung."]],
      talk: `
@a Hmm, I can't find a reservation under that name. = Hm, unter diesem Namen finde ich keine Reservierung.
? Bitte ihn, noch einmal nachzusehen, oder buchstabiere.
> again|check|spell|look|booked|online|sure|other|last name|first name
* Could you check again, please? I booked it online. = Könnten Sie bitte noch einmal nachsehen? Ich habe online gebucht.
* Maybe you spelled it wrong. = Vielleicht haben Sie es falsch geschrieben.
~ Are you sure you booked with us? = Sind Sie sicher, dass Sie bei uns gebucht haben?
@b Do you have a confirmation number? = Haben Sie eine Bestätigungsnummer?
? Such im Handy und zeig sie ihm.
> phone|here|email|number|#yes|moment|look|show|find
* One moment, it's on my phone. Here it is. = Einen Moment, sie ist auf meinem Handy. Hier ist sie.
* Yes, I have an email. Look. = Ja, ich habe eine E-Mail. Sehen Sie.
~ It's a long number in the email. = Es ist eine lange Nummer in der E-Mail.
@c Ah, I see the problem. This is for our hotel in Detroit, not in Dearborn. = Ah, ich sehe das Problem. Das ist für unser Hotel in Detroit, nicht in Dearborn.
? Oh nein. Frag, wie weit das ist oder ob hier etwas frei ist.
> far|how|free|room|here|available|change|still|move|night|what now
* Oh no. Do you have a free room here? = Oh nein. Haben Sie hier ein Zimmer frei?
* How far is it from here? = Wie weit ist es von hier?
~ It's a different hotel, about twenty minutes away. = Es ist ein anderes Hotel, etwa zwanzig Minuten entfernt.
@d I have one room left, but it's a smoking room. = Ich habe noch ein Zimmer, aber es ist ein Raucherzimmer.
? Das möchtest du eigentlich nicht. Frag nach einer besseren Lösung.
> smoke|smoking|non|other|else|different|rather|another|like|sleep|clean|taxi
* I'd rather have a non-smoking room. Is there anything else? = Ich hätte lieber ein Nichtraucherzimmer. Gibt es noch etwas anderes?
* I don't like smoke. What else can we do? = Ich mag keinen Rauch. Was können wir sonst tun?
~ Would a smoking room be all right? = Wäre ein Raucherzimmer in Ordnung?
@e I could call Detroit and tell them you're coming late. There's a free shuttle at nine. = Ich könnte in Detroit anrufen und sagen, dass Sie später kommen. Um neun fährt ein kostenloser Bus.
? Nimm das Angebot an und frag etwas dazu, zum Beispiel wo der Bus abfährt.
> where|shuttle|bus|leave|stop|#yes|great|thank|long|call
* That would be great. Where does the shuttle leave? = Das wäre toll. Wo fährt der Bus ab?
* Yes, please call them. = Ja, bitte rufen Sie dort an.
~ Shall I call them for you? = Soll ich dort für Sie anrufen?
@f+ Right outside this door. Have a cup of coffee while you wait. = Gleich hier vor der Tür. Trinken Sie so lange einen Kaffee.` },
    { goal: "Das Zimmer ist nicht wie versprochen. Verlange ein anderes oder einen Preisnachlass.",
      keys: [["The website said something else.", "Auf der Webseite stand etwas anderes."], ["I'd like a discount.", "Ich möchte einen Nachlass."], ["That's not acceptable.", "Das ist nicht in Ordnung."]],
      talk: `
@a Good morning! Did you sleep well? = Guten Morgen! Haben Sie gut geschlafen?
? Nein. Das Zimmer liegt an der Straße, und der Aufzug war laut.
> #no|street|loud|noisy|noise|elevator|sleep|road|traffic|awake
* Not really. The street was very loud all night. = Nicht wirklich. Die Straße war die ganze Nacht sehr laut.
* No, I couldn't sleep because of the elevator. = Nein, ich konnte wegen des Aufzugs nicht schlafen.
~ Was everything okay with your room? = War mit Ihrem Zimmer alles in Ordnung?
@b I'm sorry to hear that. It's our cheapest room, so it faces the street. = Das tut mir leid. Es ist unser günstigstes Zimmer, darum liegt es zur Straße.
? Du hattest aber ein ruhiges Zimmer mit Seeblick gebucht und bezahlt.
> booked|paid|lake|view|quiet|website|said|ordered|promised|different
* But I booked a quiet room with a view of the lake. = Aber ich habe ein ruhiges Zimmer mit Seeblick gebucht.
* That's not what I paid for. The website said "lake view". = Dafür habe ich nicht bezahlt. Auf der Webseite stand „Seeblick“.
~ Which kind of room did you book? = Was für ein Zimmer hatten Sie gebucht?
@c You're right, it says lake view here. We gave you the wrong room. All the lake rooms are taken today, though. = Sie haben recht, hier steht Seeblick. Wir haben Ihnen das falsche Zimmer gegeben. Heute sind aber alle Zimmer zum See belegt.
? Sag, was du jetzt erwartest: einen Nachlass oder ein anderes Zimmer.
> discount|money|less|refund|back|price|cheaper|another|different|quiet|tomorrow|move|pay
* Then I'd like a discount for last night. = Dann möchte ich einen Nachlass für letzte Nacht.
* Then please give me another quiet room, and the lake room tomorrow. = Dann geben Sie mir bitte ein anderes ruhiges Zimmer und morgen das am See.
~ What can I do to make it right? = Wie kann ich das wiedergutmachen?
@d I can offer you free breakfast. = Ich kann Ihnen ein kostenloses Frühstück anbieten.
? Das Frühstück war ohnehin dabei. Lehne freundlich ab und bleib bei deinem Wunsch.
> already|included|breakfast|enough|but|rather|discount|money|still|kind|not
* That's kind, but breakfast is already included. I'd rather have a discount. = Das ist nett, aber das Frühstück ist schon dabei. Ein Nachlass wäre mir lieber.
* I don't think that's enough. = Ich finde nicht, dass das reicht.
~ Free breakfast for both days. How does that sound? = Kostenloses Frühstück an beiden Tagen. Wie klingt das?
@e Okay, how about thirty percent off the first night? = Okay, wie wäre es mit dreißig Prozent Nachlass auf die erste Nacht?
? Nimm an oder verlange etwas mehr.
> fifty|half|more -> more
> #yes|fair|thirty|agree|deal|good -> ok
* Could you make it fifty percent? I really didn't sleep. = Könnten Sie fünfzig Prozent daraus machen? Ich habe wirklich nicht geschlafen.
* Okay, that sounds fair. = Okay, das klingt fair.
~ Thirty percent off. Is that a deal? = Dreißig Prozent Nachlass. Sind wir uns einig?
@more All right, half price for the first night, and tomorrow you get the lake view. Is that okay? = In Ordnung, halber Preis für die erste Nacht, und morgen bekommen Sie den Seeblick. Ist das okay?
? Stimm zu und frag, wann du umziehen kannst.
> #yes|when|move|time|great|thank|perfect -> ok
* Yes, thank you. When can I move? = Ja, danke. Wann kann ich umziehen?
* That's great. What time tomorrow? = Das ist toll. Um wie viel Uhr morgen?
~ Half price, and a new room tomorrow. = Halber Preis und morgen ein neues Zimmer.
@ok+ Just come down at eleven, we'll carry your bags. And thank you for telling us. = Kommen Sie einfach um elf herunter, wir tragen Ihr Gepäck. Und danke, dass Sie es uns gesagt haben.` },
    { goal: "Beim Auschecken fehlen angeblich Sachen, und die Karte wurde doppelt belastet. Kläre beides.",
      keys: [["I was charged twice.", "Mir wurde zweimal etwas abgebucht."], ["I never touched the minibar.", "Ich habe die Minibar nie angerührt."], ["How do I know it worked?", "Woran sehe ich, dass es geklappt hat?"]],
      talk: `
@a Checking out? Let's see, that's two nights, plus forty-six dollars for the minibar. = Sie reisen ab? Mal sehen, zwei Nächte plus sechsundvierzig Dollar für die Minibar.
? Du hast nichts aus der Minibar genommen. Sag das deutlich.
> minibar|touch|touched|nothing|never|take|took|drink|use|used|open|mistake
* There must be a mistake. I never touched the minibar. = Das muss ein Fehler sein. Ich habe die Minibar nie angerührt.
* I didn't take anything from the minibar. = Ich habe nichts aus der Minibar genommen.
~ Two bottles of wine and some peanuts. Is that right? = Zwei Flaschen Wein und Erdnüsse. Stimmt das?
@b Our housekeeping says two bottles of wine are missing. Could a visitor have taken them? = Das Zimmerpersonal sagt, es fehlen zwei Flaschen Wein. Könnte ein Besucher sie genommen haben?
? Nein, niemand war da. Vermute, dass es schon vor dir so war.
> #no|nobody|alone|before|already|empty|guest|visitor|checked|arrived|last
* No, I was alone. Maybe they were already missing when I arrived. = Nein, ich war allein. Vielleicht fehlten sie schon, als ich ankam.
* Nobody visited me. Did anyone check it before I came? = Mich hat niemand besucht. Hat es jemand geprüft, bevor ich kam?
~ Was anybody else in your room? = War noch jemand in Ihrem Zimmer?
@c Fair point. You did change rooms, so that might be from the guest before you. I'll take it off. = Guter Hinweis. Sie haben ja das Zimmer gewechselt, das könnte vom Gast davor sein. Ich nehme es herunter.
? Bedank dich und sprich das zweite Problem an: Deine Karte wurde zweimal belastet.
> twice|two times|double|charged|card|bank|again|also
* Thank you. There's something else: my card was charged twice. = Danke. Da ist noch etwas: Meine Karte wurde zweimal belastet.
* Thanks. I also saw on my phone that you charged my card two times. = Danke. Ich habe auch auf dem Handy gesehen, dass Sie meine Karte zweimal belastet haben.
~ Is there anything else before you go? = Gibt es noch etwas, bevor Sie gehen?
@d Hmm. One of those is probably just a hold. It disappears by itself. = Hm. Eins davon ist wahrscheinlich nur eine Vormerkung. Die verschwindet von selbst.
? „A hold“ kennst du nicht. Frag nach.
> what|hold|mean|explain|understand|disappear|when|long
* Sorry, what do you mean by "a hold"? = Entschuldigung, was meinen Sie mit „hold“?
* I don't understand. When does it disappear? = Das verstehe ich nicht. Wann verschwindet sie?
~ It's a hold, not a real payment. Do you know what that is? = Es ist eine Vormerkung, keine echte Zahlung. Wissen Sie, was das ist?
@e The bank blocks the money for a few days, but we never actually take it. It should be gone by Wednesday. = Die Bank sperrt das Geld ein paar Tage, aber wir nehmen es nicht wirklich. Bis Mittwoch sollte es weg sein.
? Frag, was du tun sollst, wenn es am Mittwoch noch da ist.
> if|not|wednesday|still|then|call|who|happen|sure|know
* And what if it's still there on Wednesday? = Und wenn sie am Mittwoch noch da ist?
* Who can I call if it doesn't disappear? = Wen kann ich anrufen, wenn sie nicht verschwindet?
~ Usually that's no problem at all. Okay? = Normalerweise ist das gar kein Problem. Okay?
@f Then call me directly, here's my card. Would you like the bill by email or on paper? = Dann rufen Sie mich direkt an, hier ist meine Karte. Möchten Sie die Rechnung per E-Mail oder auf Papier?
? Du möchtest sie auf Papier und ohne Minibar. Prüfe sie, bevor du unterschreibst.
> paper|print|email|check|look|minibar|both|before|sign
* On paper, please. I'd like to check it before I sign. = Auf Papier, bitte. Ich möchte sie prüfen, bevor ich unterschreibe.
* Both, please, and without the minibar. = Beides, bitte, und ohne die Minibar.
~ Email or paper? = E-Mail oder Papier?
@g Here you go. Just so we're on the same page, what did we agree on? = Bitte sehr. Nur damit wir uns einig sind, was haben wir vereinbart?
? Fass zusammen: keine Minibar, die Vormerkung ist bis Mittwoch weg, sonst rufst du an.
> minibar|wine|bill & wednesday|hold|call|money|card
* I don't pay for the minibar, and the hold is gone by Wednesday. If not, I call you. = Ich zahle nicht für die Minibar, und die Vormerkung ist bis Mittwoch weg. Wenn nicht, rufe ich Sie an.
* No minibar, and if the money is still blocked on Wednesday, I'll call you. = Keine Minibar, und wenn das Geld am Mittwoch noch gesperrt ist, rufe ich Sie an.
~ What about the minibar, and what about your card? = Was ist mit der Minibar und was mit Ihrer Karte?
@h+ That's right. Safe travels, and I hope you'll give us another chance. = Richtig. Gute Reise, und ich hoffe, Sie geben uns noch eine Chance.` },
  ],
},
{
  id: "border", group: "unterwegs", persona: "officer", title: "Fragen bei der Einreise", place: "Am Flughafen in Detroit", topics: ["travel", "family"], words: ["travel", "family"], lessons: ["g10", "g18"],
  stages: [
    { goal: "Beantworte die einfachen Fragen des Beamten.",
      keys: [["I'm visiting my family.", "Ich besuche meine Familie."], ["For three weeks.", "Drei Wochen."], ["With my son.", "Bei meinem Sohn."]],
      talk: `
@a Good afternoon. Passport, please. = Guten Tag. Ihren Pass, bitte.
? Gib ihm den Pass.
> here|#yes|passport|good afternoon|hello
* Here you are. = Bitte sehr.
* Good afternoon. Here's my passport. = Guten Tag. Hier ist mein Pass.
~ Your passport? = Ihren Pass?
@b Why are you visiting the United States? = Warum besuchen Sie die USA?
? Du besuchst deine Familie.
> family|son|daughter|grandchildren|visit|vacation|holiday
* I'm visiting my family. = Ich besuche meine Familie.
* To see my grandchildren. = Um meine Enkel zu sehen.
~ Vacation, business, or family? = Urlaub, Arbeit oder Familie?
@c How long are you staying? = Wie lange bleiben Sie?
? Drei Wochen.
> week|day|until|month|three|two
* Three weeks. = Drei Wochen.
* Until January tenth. = Bis zum zehnten Januar.
~ How many days or weeks? = Wie viele Tage oder Wochen?
@d And where are you staying? = Und wo wohnen Sie?
? Bei deinem Sohn in Michigan.
> son|daughter|family|ann arbor|michigan|house|hotel
* With my son in Ann Arbor. = Bei meinem Sohn in Ann Arbor.
* At my son's house. = Im Haus meines Sohnes.
~ At a hotel, or with family? = Im Hotel oder bei der Familie?
@e+ Thank you. Welcome to the United States. = Danke. Willkommen in den USA.` },
    { goal: "Beantworte auch die Nachfragen zu Gepäck und Rückreise.",
      keys: [["I'm flying back on the tenth.", "Ich fliege am zehnten zurück."], ["Some chocolate and presents.", "Etwas Schokolade und Geschenke."], ["I'm retired.", "Ich bin in Rente."]],
      talk: `
@a Hello. What's the purpose of your trip? = Guten Tag. Was ist der Zweck Ihrer Reise?
? „Purpose“ heißt Zweck. Sag, warum du kommst.
> visit|family|son|daughter|grandchildren|christmas|birthday|vacation|holiday
* I'm visiting my son and his family. = Ich besuche meinen Sohn und seine Familie.
* I want to spend Christmas with my family. = Ich möchte Weihnachten mit meiner Familie verbringen.
~ Why did you come here? = Warum sind Sie hergekommen?
@b That's nice. When are you going back? = Das ist schön. Wann fliegen Sie zurück?
? Sag, wann du zurückfliegst.
> tenth|january|weeks|flying|fly|back|on|ticket|days|sunday|saturday
* I'm flying back on January tenth. = Ich fliege am zehnten Januar zurück.
* In three weeks. I already have a ticket. = In drei Wochen. Ich habe schon ein Ticket.
~ Do you have a return ticket? = Haben Sie ein Rückflugticket?
@c What do you do in Germany? = Was machen Sie in Deutschland beruflich?
? Sag, was du arbeitest oder dass du in Rente bist.
> retired|work|teacher|nurse|office|job|worked|housewife|pension
* I'm retired. I was a nurse. = Ich bin in Rente. Ich war Krankenschwester.
* I work in an office. = Ich arbeite in einem Büro.
~ Do you work, or are you retired? = Arbeiten Sie, oder sind Sie in Rente?
@d Are you bringing any food with you? = Haben Sie Lebensmittel dabei?
? Etwas Schokolade für die Kinder.
> chocolate|cookies|candy|#yes|#no|little|kids|bread|only
* Only some chocolate for the kids. = Nur etwas Schokolade für die Kinder.
* Yes, cookies and chocolate. = Ja, Kekse und Schokolade.
~ Any meat, fruit or cheese? = Fleisch, Obst oder Käse?
@e No sausage, no meat? = Keine Wurst, kein Fleisch?
? Sag, dass du so etwas nicht dabeihast.
> #no|meat|sausage|only
* No, no meat. = Nein, kein Fleisch.
* No, nothing like that. = Nein, nichts dergleichen.
~ So there's no meat in your bags? = Es ist also kein Fleisch in Ihrem Gepäck?
@f+ All right. Look into the camera, please. Enjoy your time with your family. = In Ordnung. Bitte in die Kamera schauen. Viel Freude mit Ihrer Familie.` },
    { goal: "Im Gepäck ist ein Apfel, den du vergessen hast. Erkläre dich ruhig.",
      keys: [["I'm sorry, I forgot about it.", "Entschuldigung, das habe ich vergessen."], ["It's from the plane.", "Der ist aus dem Flugzeug."], ["What happens now?", "Was passiert jetzt?"]],
      talk: `
@a You wrote on the form that you don't have any food. Is that correct? = Sie haben auf dem Formular angegeben, dass Sie keine Lebensmittel haben. Stimmt das?
? Bestätige es.
> #yes|think|correct|right|only|chocolate|#no
* Yes, I think so. = Ja, ich glaube schon.
* Yes, only some chocolate. = Ja, nur etwas Schokolade.
~ No food at all? = Gar keine Lebensmittel?
@b Then what's this apple in your bag? = Und was ist dann dieser Apfel in Ihrer Tasche?
? Oh! Entschuldige dich und erkläre es.
> sorry|forgot|plane|apple|know|mistake
* Oh, I'm sorry! I forgot about it. = Oh, Entschuldigung! Den habe ich vergessen.
* It's from the plane. I didn't think about it. = Der ist aus dem Flugzeug. Daran habe ich nicht gedacht.
~ Where does the apple come from? = Woher kommt der Apfel?
@c You can't bring fruit into the country. There can be a fine for that. = Sie dürfen kein Obst einführen. Dafür kann es eine Strafe geben.
? „Fine“ heißt hier Strafe. Frag, was jetzt passiert, oder erkläre dich noch einmal.
> happen|now|pay|how much|know|purpose|sorry|first|throw|take|mean|keep
* I didn't know that. What happens now? = Das wusste ich nicht. Was passiert jetzt?
* I'm really sorry. Do I have to pay? = Es tut mir wirklich leid. Muss ich zahlen?
~ A fine means you have to pay money. Do you understand? = Strafe heißt, dass Sie Geld zahlen müssen. Verstehen Sie das?
@d Is there anything else in there that I should know about? Think carefully. = Ist noch etwas darin, von dem ich wissen sollte? Überlegen Sie genau.
? Überleg laut: Schokolade und selbst gemachte Marmelade.
> jam|chocolate|honey|cookies|cake|homemade|think|present|tea|bread
* Yes, some homemade jam and chocolate. = Ja, selbst gemachte Marmelade und Schokolade.
* Let me think. There's a jar of jam for my son. = Lassen Sie mich überlegen. Da ist ein Glas Marmelade für meinen Sohn.
~ Any other food, maybe a present? = Andere Lebensmittel, vielleicht ein Geschenk?
@e Jam is fine. I appreciate your honesty. I'll have to take the apple, though. = Marmelade ist in Ordnung. Danke für Ihre Ehrlichkeit. Den Apfel muss ich aber behalten.
? Sag, dass das natürlich in Ordnung ist.
> course|okay|fine|#yes|understand|take|thank|sure
* Of course, please take it. = Natürlich, bitte nehmen Sie ihn.
* That's fine. Thank you for your help. = Das ist in Ordnung. Danke für Ihre Hilfe.
~ Is that okay with you? = Ist das für Sie in Ordnung?
@f+ No fine this time. Next time, write everything down. Have a nice stay. = Diesmal keine Strafe. Schreiben Sie nächstes Mal alles auf. Schönen Aufenthalt.` },
    { goal: "Der Beamte zweifelt, ob du nur zu Besuch bist. Überzeuge ihn.",
      keys: [["I come once a year.", "Ich komme einmal im Jahr."], ["I'm not working here.", "Ich arbeite hier nicht."], ["My life is in Germany.", "Mein Leben ist in Deutschland."]],
      talk: `
@a You were here just five months ago. That's a lot of travel. = Sie waren erst vor fünf Monaten hier. Das ist viel Reisen.
? Erkläre, warum du wieder kommst.
> family|grandchildren|son|birthday|christmas|miss|baby|grow|see|visit|because
* Yes, my grandchildren live here, and I miss them. = Ja, meine Enkel leben hier, und ich vermisse sie.
* I came for a birthday then, and now it's Christmas. = Damals kam ich zu einem Geburtstag, und jetzt ist Weihnachten.
~ Why are you back so soon? = Warum sind Sie so bald wieder hier?
@b And this time you're staying eleven weeks. What are you going to do all that time? = Und diesmal bleiben Sie elf Wochen. Was machen Sie die ganze Zeit?
? Sag, was du vorhast.
> family|time|children|kids|cook|play|help|visit|trip|school|holiday|travel
* I'm going to spend time with my family. We're planning a trip, too. = Ich verbringe Zeit mit meiner Familie. Wir planen auch einen Ausflug.
* I'll play with the kids and visit some friends. = Ich spiele mit den Kindern und besuche Freunde.
~ Eleven weeks is a long time. What are your plans? = Elf Wochen sind lang. Was haben Sie vor?
@c So you'll take care of the children while the parents work? Is your son paying you for that? = Sie passen also auf die Kinder auf, während die Eltern arbeiten? Bezahlt Ihr Sohn Sie dafür?
? Stell klar: Du arbeitest nicht, du bist nur zu Besuch.
> #no|paid|pay|work|job|visit|grandmother|grandma|kindergarten|only|just
* No, I'm not working here. I'm just their grandmother. = Nein, ich arbeite hier nicht. Ich bin einfach ihre Oma.
* No, he doesn't pay me. I'm only visiting. = Nein, er bezahlt mich nicht. Ich bin nur zu Besuch.
~ Is this a job? Do you get money for it? = Ist das eine Arbeit? Bekommen Sie Geld dafür?
@d How do I know you'll go back to Germany? = Woher weiß ich, dass Sie nach Deutschland zurückgehen?
? Nenn gute Gründe: Rückflug, Wohnung, Freunde, Garten.
> ticket|house|apartment|garden|friends|life|flight|home|cat|dog|husband|job
* I have a return ticket, and my house and my friends are in Germany. = Ich habe ein Rückflugticket, und mein Haus und meine Freunde sind in Deutschland.
* My whole life is there. I have an apartment and a garden. = Mein ganzes Leben ist dort. Ich habe eine Wohnung und einen Garten.
~ Is there something that proves you'll go back? = Gibt es etwas, das zeigt, dass Sie zurückgehen?
@e May I see the return ticket? = Darf ich das Rückflugticket sehen?
? Es ist auf dem Handy, aber der Akku ist fast leer. Sag das und such eine Lösung.
> phone|battery|charge|charger|empty|moment|here|print|call|son|look|email
* It's on my phone, but the battery is almost empty. One moment, please. = Es ist auf meinem Handy, aber der Akku ist fast leer. Einen Moment, bitte.
* Here it is. Or you can call my son, he's waiting outside. = Hier ist es. Oder Sie rufen meinen Sohn an, er wartet draußen.
~ Do you have it with you? On paper, or on your phone? = Haben Sie es dabei? Auf Papier oder auf dem Handy?
@f Okay, I can see it. March third. Please don't stay longer than ninety days. = Okay, ich sehe es. Dritter März. Bitte bleiben Sie nicht länger als neunzig Tage.
? Bestätige, dass du die Regel kennst.
> ninety|days|know|course|#yes|will|before|third|march|understand
* Of course. I know the rule, and I'm leaving before that. = Natürlich. Ich kenne die Regel und reise vorher ab.
* Yes, I understand. I'm going home on March third. = Ja, ich verstehe. Ich fliege am dritten März nach Hause.
~ Ninety days, no longer. Is that clear? = Neunzig Tage, nicht länger. Ist das klar?
@g+ Good. Thank you for your answers. Enjoy your grandchildren. = Gut. Danke für Ihre Antworten. Viel Freude mit Ihren Enkeln.` },
    { goal: "Du wirst in ein zweites Gespräch gebeten. Bleib ruhig, erkläre Unstimmigkeiten und frag nach deinen Möglichkeiten.",
      keys: [["Could you explain why?", "Könnten Sie erklären, warum?"], ["There's a simple explanation.", "Dafür gibt es eine einfache Erklärung."], ["May I call my son?", "Darf ich meinen Sohn anrufen?"]],
      talk: `
@a Please take a seat. We have a few more questions before we can let you go. = Bitte setzen Sie sich. Wir haben noch ein paar Fragen, bevor Sie gehen können.
? Bleib höflich und frag nach dem Grund.
> why|reason|problem|wrong|explain|what|long|matter|happen
* Of course. Could you explain why? = Natürlich. Könnten Sie erklären, warum?
* Is there a problem? = Gibt es ein Problem?
~ Is that all right with you? = Ist das für Sie in Ordnung?
@b The address on your form doesn't match the one you told my colleague. = Die Adresse auf Ihrem Formular passt nicht zu der, die Sie meinem Kollegen genannt haben.
? Erkläre es: Dein Sohn ist letzten Monat umgezogen, du hattest das Formular vorher ausgefüllt.
> moved|new|old|house|address|month|before|filled|changed
* My son moved last month, and I filled out the form before that. = Mein Sohn ist letzten Monat umgezogen, und ich habe das Formular davor ausgefüllt.
* There's a simple explanation: they have a new house. = Dafür gibt es eine einfache Erklärung: Sie haben ein neues Haus.
~ Two different addresses. Which one is right? = Zwei verschiedene Adressen. Welche stimmt?
@c I see. And do you have the new address in writing? = Verstehe. Und haben Sie die neue Adresse schriftlich?
? Sie steht in einer Nachricht deines Sohnes. Biete an, sie zu zeigen oder ihn anzurufen.
> message|phone|text|email|son|call|show|letter|written|here|#yes
* It's in a message from my son. May I show it to you? = Sie steht in einer Nachricht von meinem Sohn. Darf ich sie Ihnen zeigen?
* Not on paper, but may I call my son? = Nicht auf Papier, aber darf ich meinen Sohn anrufen?
~ A letter, an email, a text message? = Ein Brief, eine E-Mail, eine Nachricht?
@d In a moment. It also says you're carrying four thousand euros in cash. Is that right? = Gleich. Hier steht auch, dass Sie viertausend Euro in bar dabeihaben. Stimmt das?
? Bestätige es und erkläre, wofür: ein Geschenk für das neue Haus.
> present|gift|house|son|kitchen|help|money|family|#yes
* Yes, it's a present for my son's new house. = Ja, es ist ein Geschenk für das neue Haus meines Sohnes.
* That's right. I want to help my family with the new kitchen. = Richtig. Ich möchte meiner Familie bei der neuen Küche helfen.
~ What is all that cash for? = Wofür ist das ganze Bargeld?
@e That's allowed, but for more than ten thousand you'd have to declare it. How did you get this money? = Das ist erlaubt, aber ab zehntausend müssten Sie es anmelden. Woher haben Sie das Geld?
? Du hast es gespart. Sag es, und frag, ob du etwas falsch gemacht hast.
> saved|savings|bank|sold|car|years|pension|wrong|work
* I saved it over the last two years. Did I do something wrong? = Ich habe es in den letzten zwei Jahren gespart. Habe ich etwas falsch gemacht?
* It's from my bank. I sold my old car. = Es ist von meiner Bank. Ich habe mein altes Auto verkauft.
~ Is it from your bank? = Ist es von Ihrer Bank?
@f No, not at all. It's just a routine check. But it may take another hour, because the computers are slow. = Nein, überhaupt nicht. Das ist nur eine Routinekontrolle. Es kann aber noch eine Stunde dauern, weil die Computer langsam sind.
? Dein Sohn wartet draußen und macht sich Sorgen. Bitte um etwas.
> son|call|tell|waiting|worried|outside|family|message|phone|water|bathroom|let
* My son is waiting outside, and he must be worried. May I call him? = Mein Sohn wartet draußen und macht sich bestimmt Sorgen. Darf ich ihn anrufen?
* Could someone tell my family that I'm okay? = Könnte jemand meiner Familie sagen, dass es mir gut geht?
~ Would you like some water while you wait? = Möchten Sie etwas Wasser, während Sie warten?
@g Sure, go ahead, but keep it short. What are you going to tell him? = Klar, nur zu, aber kurz. Was werden Sie ihm sagen?
? Sag, was du ihm erzählst: Alles gut, nur eine Kontrolle, noch etwa eine Stunde.
> okay|fine|worry|check|routine|hour|wait|questions|soon|well
* I'll tell him that everything is fine and that it takes about an hour. = Ich sage ihm, dass alles in Ordnung ist und es etwa eine Stunde dauert.
* That it's only a routine check, and he shouldn't worry. = Dass es nur eine Routinekontrolle ist und er sich keine Sorgen machen soll.
~ What will you say to your son? = Was sagen Sie Ihrem Sohn?
@h+ Good. And you know what, the system just came back. You're free to go. Thank you for staying so calm. = Gut. Und wissen Sie was, das System geht wieder. Sie können gehen. Danke, dass Sie so ruhig geblieben sind.` },
  ],
},
];
