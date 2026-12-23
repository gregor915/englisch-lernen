// Freie Aufgaben. Die Antwort wird nach dem Sinn beurteilt (js/ideas.js), nicht nach dem Wortlaut.
// say: was man sagen könnte · points: Kernpunkte [Bedeutung, Kurzname auf Deutsch] · need: so viele müssen vorkommen

// Eine Lage, und man reagiert von selbst.   Lage | Bedeutung | Vorschlag = Übersetzung
const REACT = `
Dein Gast steht frierend in der Tür. | come in|inside|jacket|tea|warm|cold|blanket | Come in! Do you want some hot tea? = Komm herein! Möchtest du heißen Tee?
Jemand hat dir die Tür aufgehalten. | thank|kind|nice | Thank you, that's very kind. = Danke, das ist sehr nett.
Du bist jemandem auf den Fuß getreten. | sorry|excuse|hurt|okay | Oh, I'm so sorry! Are you okay? = Oh, das tut mir leid! Ist alles in Ordnung?
Emily trägt drei schwere Taschen. | help|take|carry|give me|one | Can I help you with that? = Kann ich dir damit helfen?
Die Verkäuferin spricht viel zu schnell. | slow|slower|slowly|again|repeat|understand | Could you speak a little slower, please? = Könnten Sie bitte etwas langsamer sprechen?
Dein Nachbar im Bus sitzt auf deinem Platz. | seat|sorry|excuse|think|my | Excuse me, I think this is my seat. = Entschuldigung, ich glaube, das ist mein Platz.
Eine Freundin sagt, dass sie die Stelle bekommen hat. | congratulations|great|happy|wonderful|proud|glad|awesome | Congratulations! I'm so happy for you. = Herzlichen Glückwunsch! Ich freue mich so für dich.
Ein Bekannter erzählt, dass seine Mutter gestorben ist. | sorry|loss|sad|terrible|here for you | I'm so sorry for your loss. = Mein herzliches Beileid.
Du kommst zehn Minuten zu spät zu einer Verabredung. | sorry|late|traffic|bus|waiting | Sorry I'm late. The bus didn't come. = Entschuldige die Verspätung. Der Bus kam nicht.
Man bietet dir noch ein Stück Kuchen an, aber du bist satt. | #no|full|thank|delicious | No, thank you, I'm full. It was delicious. = Nein, danke, ich bin satt. Es war köstlich.
Du möchtest wissen, ob der Laden sonntags geöffnet hat. | open|sunday|closed | Are you open on Sundays? = Haben Sie sonntags geöffnet?
Im Wartezimmer ist es dir zu kalt. | cold|heat|window|close|warm | Excuse me, could you close the window, please? = Entschuldigung, könnten Sie bitte das Fenster schließen?
Der Kellner bringt Wasser mit Eis, das du nicht wolltest. | ice|without|no ice|another|new | Sorry, could I have it without ice, please? = Entschuldigung, könnte ich es ohne Eis haben?
Jemand fragt dich nach dem Weg, aber du bist nicht von hier. | not from here|from here|know|sorry|visiting | Sorry, I'm not from here. = Tut mir leid, ich bin nicht von hier.
Du hast am Telefon den Namen nicht verstanden. | name|again|repeat|spell|sorry|say | Sorry, could you spell your name for me? = Entschuldigung, könnten Sie Ihren Namen buchstabieren?
Du willst das Gespräch höflich beenden. | go|talk|nice|bye|later|see|soon|call | I have to go now. It was nice talking to you. = Ich muss jetzt gehen. Es war schön, mit dir zu reden.
Emily sieht erschöpft aus. | tired|rest|sit|help|okay|break|coffee|let me | You look tired. Sit down, I'll do that. = Du siehst müde aus. Setz dich, ich mache das.
Die Rechnung kommt dir zu hoch vor. | check|mistake|again|high|much|look|bill|wrong | Could you check the bill again, please? = Könnten Sie die Rechnung bitte noch einmal prüfen?
Ein Kind läuft auf die Straße zu. | stop|wait|careful|come back|street|car | Stop! Wait for me! = Halt! Warte auf mich!
Du bist dir nicht sicher, ob du alles verstanden hast. | mean|understand|right|correct|so|sure|again | Just to make sure, you mean tomorrow, right? = Nur zur Sicherheit, du meinst morgen, richtig?
Du möchtest ein Foto von allen machen. | picture|photo|smile|together|everybody | Let's take a picture! Everybody, smile! = Machen wir ein Foto! Alle lächeln!
Du findest einen Plan nicht gut, willst aber höflich bleiben. | sure|but|maybe|instead|rather|idea|think | I'm not sure about that. Maybe we could wait. = Da bin ich mir nicht sicher. Vielleicht könnten wir warten.
Jemand lobt dein Englisch. | thank|kind|learn|practice|still|nice | Thank you! I practice every day. = Danke! Ich übe jeden Tag.
Du hast den letzten Bus verpasst. | taxi|bus|pick|missed|next|call|how | I missed the last bus. Could you pick me up? = Ich habe den letzten Bus verpasst. Könntest du mich abholen?
Im Hotelzimmer fehlen Handtücher. | towel|towels | There are no towels in my room. = In meinem Zimmer sind keine Handtücher.
Du suchst im Supermarkt Backpulver und weißt das Wort nicht. | bake|baking|cake|bread|powder|for|word|use | I'm looking for something you need for baking a cake. = Ich suche etwas, das man zum Kuchenbacken braucht.
Der Arzt gibt dir Tabletten, sagt aber nicht, wie oft du sie nehmen sollst. | often|many|when|day|times|take | How many should I take a day? = Wie viele soll ich am Tag nehmen?
Deine Freundin hat Angst vor dem Fliegen. | worry|okay|safe|with you|fine|afraid|hand|understand | Don't worry, everything will be fine. = Mach dir keine Sorgen, alles wird gut.
Jemand drängelt sich in der Schlange vor. | line|excuse|end|back|before|waiting|first | Excuse me, the end of the line is back there. = Entschuldigung, das Ende der Schlange ist dort hinten.
Dein Handy ist leer, und du musst dringend anrufen. | phone|use|call|borrow|battery|charge|charger | My phone is dead. Could I use yours for a minute? = Mein Handy ist leer. Könnte ich kurz Ihres benutzen?
Die Nachbarn feiern laut, und du kannst nicht schlafen. | loud|quiet|sleep|music|down|late|please | Could you turn the music down a little, please? = Könnten Sie die Musik bitte etwas leiser machen?
Man fragt dich, ob du am Samstag Zeit hast. Leider nicht. | sorry|can not|saturday|busy|another|plans|#no | I'm sorry, I already have plans on Saturday. = Tut mir leid, am Samstag habe ich schon etwas vor.
Jemand entschuldigt sich bei dir für ein Versehen. | okay|worry|problem|fine|happen|right|mind | That's okay, don't worry about it. = Schon gut, mach dir keine Gedanken.
Du möchtest, dass Ben dir in der Küche hilft. | help|kitchen|could you|can you|please|want | Ben, can you help me in the kitchen, please? = Ben, kannst du mir bitte in der Küche helfen?
Dein Taxi ist nach zwanzig Minuten immer noch nicht da. | taxi|waiting|where|minutes|still|when|ordered | I've been waiting for twenty minutes. Where is my taxi? = Ich warte seit zwanzig Minuten. Wo ist mein Taxi?
Du hast etwas Falsches gesagt und merkst es sofort. | mean|meant|sorry|wrong|say|not | Sorry, that's not what I meant. = Entschuldigung, so habe ich das nicht gemeint.
`;

// Man kennt die Auskunft, die man haben möchte, und stellt die Frage selbst.
const ASK = `
Du willst wissen, wann der Film anfängt. | when|time & start|begin|movie | When does the movie start? = Wann fängt der Film an?
Du willst wissen, wie viel ein Ticket kostet. | how much|price|cost & ticket | How much is a ticket? = Wie viel kostet ein Ticket?
Du willst wissen, wo Emily arbeitet. | where & work | Where do you work? = Wo arbeitest du?
Du willst wissen, wie lange die Fahrt dauert. | how long & take|drive|trip|ride | How long does the trip take? = Wie lange dauert die Fahrt?
Du willst wissen, ob Lily schon gegessen hat. | eat|ate|eaten|lunch|dinner|had & lily|she|you | Did Lily eat already? = Hat Lily schon gegessen?
Du willst wissen, warum der Laden geschlossen ist. | why & closed|close|open | Why is the store closed? = Warum ist der Laden geschlossen?
Du willst wissen, wer angerufen hat. | who & called|call|phone | Who called? = Wer hat angerufen?
Du willst wissen, was dieses Wort bedeutet. | what & mean | What does this word mean? = Was bedeutet dieses Wort?
Du willst wissen, wie das Wetter morgen wird. | weather|rain|snow|sunny|warm|cold & tomorrow | What's the weather going to be like tomorrow? = Wie wird das Wetter morgen?
Du willst wissen, ob es hier in der Nähe eine Toilette gibt. | restroom|bathroom|toilet | Is there a restroom near here? = Gibt es hier in der Nähe eine Toilette?
Du willst wissen, was die Kinder gestern gemacht haben. | what & did|do & kids|they|yesterday|you | What did the kids do yesterday? = Was haben die Kinder gestern gemacht?
Du willst wissen, welcher Bus zum Krankenhaus fährt. | which|what & bus & hospital | Which bus goes to the hospital? = Welcher Bus fährt zum Krankenhaus?
Du willst wissen, seit wann Linda hier wohnt. | how long|when|since & live|lived|living|move|moved | How long have you lived here? = Seit wann wohnen Sie hier?
Du willst wissen, ob du deine Schuhe ausziehen sollst. | shoes & should|take off|off|have to|want | Should I take off my shoes? = Soll ich die Schuhe ausziehen?
Du willst wissen, wie Ben seine neue Lehrerin findet. | teacher & like|how|think|nice | Do you like your new teacher? = Magst du deine neue Lehrerin?
Du willst wissen, ob jemand den Platz neben dir braucht. | seat|sit|sitting|chair & taken|free|here|anyone|someone|somebody | Is this seat taken? = Ist dieser Platz besetzt?
Du willst wissen, wie man diese Maschine einschaltet. | how & turn|on|start|work|use | How do I turn this on? = Wie schalte ich das ein?
Du willst wissen, was du zum Essen mitbringen kannst. | bring & what|can|should|something|anything | What can I bring? = Was kann ich mitbringen?
Du willst wissen, ob das Medikament müde macht. | tired|sleepy & make|does|will|this|it | Does this make me tired? = Macht mich das müde?
Du willst wissen, wann du spätestens am Flughafen sein musst. | when|time|early & airport|there|have to|need | What time do I have to be at the airport? = Wann muss ich am Flughafen sein?
Du willst wissen, was passiert, wenn du den Zug verpasst. | what|if & miss|late & train|happen | What happens if I miss the train? = Was passiert, wenn ich den Zug verpasse?
Du willst wissen, ob das Frühstück im Preis enthalten ist. | breakfast & included|free|price|include|extra | Is breakfast included? = Ist das Frühstück enthalten?
Du willst wissen, wie Emily und dein Sohn sich kennengelernt haben. | how|where|when & meet|met | How did you two meet? = Wie habt ihr euch kennengelernt?
Du willst wissen, ob du jemanden störst. | bother|disturb|busy|time|bad time|interrupt | Is this a bad time? = Komme ich ungelegen?
`;

// Ein Wort umschreiben, ohne es zu nennen. Zwei passende Hinweise genügen.   Deutsch | englisches Wort | Hinweise | Vorschlag = Übersetzung
const DESCRIBE = `
Korkenzieher | corkscrew | open & bottle|wine|cork | You use it to open a bottle of wine. = Man öffnet damit eine Weinflasche.
Regenschirm | umbrella | rain|raining|wet|weather & use|need|hold|when|dry|carry | You need it when it rains. = Man braucht ihn, wenn es regnet.
Kühlschrank | refrigerator | cold|cool & food|milk|kitchen|drinks|keep | It's in the kitchen, and it keeps food cold. = Er steht in der Küche und hält Essen kalt.
Briefträgerin | mail carrier | bring|deliver|person|woman|work|job & letter|mail|post|package | It's a person who brings the mail. = Das ist jemand, der die Post bringt.
Krankenhaus | hospital | sick|ill|doctor|nurse & go|place|building|people|there|work | It's a place where sick people go. = Das ist ein Ort, an den kranke Menschen gehen.
Kissen | pillow | bed|sleep|sleeping & head|soft|under|put|sofa | It's soft, and you put your head on it in bed. = Es ist weich, und man legt im Bett den Kopf darauf.
Schere | scissors | cut|cutting & paper|hair|use|tool|with | You use them to cut paper. = Man schneidet damit Papier.
Fernbedienung | remote control | tv|television|channel & change|turn|on|off|button|use|hand | You use it to change the channel on TV. = Man schaltet damit am Fernseher um.
Wecker | alarm clock | wake|morning|get up|up & time|ring|loud|clock|bed|noise | It wakes you up in the morning. It's very loud. = Er weckt einen morgens. Er ist sehr laut.
Staubsauger | vacuum cleaner | clean|dirt|dust & floor|machine|loud|house|carpet | It's a loud machine that cleans the floor. = Das ist eine laute Maschine, die den Boden sauber macht.
Friseur | hairdresser | hair & cut|wash|person|job|go | It's a person who cuts your hair. = Das ist jemand, der einem die Haare schneidet.
Trinkgeld | tip | money|dollar|pay|extra & waiter|waitress|restaurant|give|service|leave | It's extra money you give to the waitress. = Das ist Geld, das man der Kellnerin zusätzlich gibt.
Gepäck | luggage | suitcase|bag|bags & travel|trip|plane|airport|take|flight | It's all the bags you take on a trip. = Das sind alle Taschen, die man auf eine Reise mitnimmt.
Bügeleisen | iron | hot|clothes|shirt|shirts & use|flat|smooth|make|press|steam|wash|after | It's hot, and you use it for shirts after you wash them. = Es ist heiß, und man benutzt es für Hemden nach dem Waschen.
Schlüssel | key | open|door|lock|car & use|need|small|metal|house|with | It's small, and you open the door with it. = Er ist klein, und man öffnet damit die Tür.
Apotheke | pharmacy | medicine|pills|medication & buy|store|shop|place|get|sick | It's a store where you can buy medicine. = Das ist ein Laden, in dem man Medikamente kaufen kann.
Spülmaschine | dishwasher | dish|dishes|plates|cups & clean|wash|machine|kitchen | It's a machine that washes the dishes. = Das ist eine Maschine, die das Geschirr spült.
Steckdose | outlet | wall|electric|electricity|power & phone|plug|charge|lamp|put|need | It's in the wall, and you need it to charge your phone. = Sie ist in der Wand, und man braucht sie, um das Handy zu laden.
Pflaster | bandage | cut|hurt|blood|finger|knee|bleeding & put|on|stick|skin|small | You put it on your finger when you cut yourself. = Man klebt es auf den Finger, wenn man sich geschnitten hat.
Nachbar | neighbor | live|lives|house & next|door|near|person|close|beside | It's a person who lives next to you. = Das ist jemand, der neben einem wohnt.
Löffel | spoon | eat|soup|eating & use|with|fork|knife|kitchen|round | You use it to eat soup. = Man isst damit Suppe.
Ermäßigung | discount | less|cheaper|lower|price|pay & money|price|buy|store|get|sale | It means you pay less money. = Es bedeutet, dass man weniger Geld bezahlt.
Verspätung | delay | late|later|wait|waiting & train|plane|flight|bus|time|when | It's when your train comes late. = Das ist, wenn der Zug zu spät kommt.
Gartenschlauch | garden hose | water|watering & garden|long|flowers|plants|green|outside | It's long, and you use it to water the garden. = Er ist lang, und man gießt damit den Garten.
Schnuller | pacifier | baby|babies|child & mouth|cry|crying|sleep|quiet | Babies have it in their mouth so they don't cry. = Babys haben ihn im Mund, damit sie nicht weinen.
Führerschein | driver's license | drive|car|driving & card|need|police|show|paper|allowed | You need this card to drive a car. = Diese Karte braucht man zum Autofahren.
Topflappen | pot holder | hot|oven|pot|burn & hand|hands|kitchen|hold|take|use|cook | You use it in the kitchen when a pot is hot. = Man benutzt ihn in der Küche, wenn ein Topf heiß ist.
Taschentuch | tissue | nose|cry|cold|sick & paper|use|blow|clean|when|need | You need it when you have a cold, for your nose. = Man braucht es bei Schnupfen für die Nase.
`;

// Eine Nachricht hören und in eigenen Worten wiedergeben.
const WHO = { dentist: "reception", emily: "emily", gate: "agent", linda: "neighbor", recipe: "emily", doctor: "doctor", school: "reception", weather: "officer", hotel: "hotel", lily: "lily", delivery: "cashier", plan: "emily", heating: "cashier", job: "emily", insurance: "agent", rental: "hotel" };
const T = (id, title, text, points, need, say, de) => ({ id, who: WHO[id.slice(5)], form: "retell", title, text, points: points.map(([spec, label]) => ({ spec, label })), need, en: say, de });
export const RETELL = [
  T("tell-dentist", "Nachricht der Zahnarztpraxis", "Hi, this is Nicole from Lakeside Dental. Your appointment tomorrow has to be moved, because the dentist is sick. Could you come on Thursday at ten instead? Please call us back.",
    [["sick|ill", "Der Zahnarzt ist krank"], ["thursday|ten", "Neuer Termin: Donnerstag um zehn"], ["call", "Bitte zurückrufen"]], 2, "The dentist is sick. The new appointment is on Thursday at ten, and I should call back.", "Der Zahnarzt ist krank. Der neue Termin ist am Donnerstag um zehn, und ich soll zurückrufen."),
  T("tell-emily", "Emily ruft aus dem Auto an", "Hey, it's Emily. I'm stuck in traffic, so I'll be about half an hour late. Could you please pick up Ben from soccer at five? And there's lasagna in the fridge for dinner.",
    [["late|traffic", "Sie kommt später"], ["ben|soccer|pick", "Ben vom Fußball abholen"], ["lasagna|dinner|fridge", "Lasagne im Kühlschrank"]], 2, "Emily is stuck in traffic. I have to pick up Ben at five, and there's lasagna for dinner.", "Emily steht im Stau. Ich muss Ben um fünf abholen, und zum Abendessen gibt es Lasagne."),
  T("tell-gate", "Durchsage am Flughafen", "Attention, passengers on flight four sixty to Frankfurt. Your gate has changed from B twelve to C four. Boarding begins in fifteen minutes. Please have your passport ready.",
    [["gate|c four|c 4|four", "Neues Gate: C 4"], ["fifteen|minutes|soon|begin", "Einsteigen in 15 Minuten"], ["passport", "Pass bereithalten"]], 2, "The new gate is C four, and boarding starts in fifteen minutes. I need my passport.", "Das neue Gate ist C vier, und das Einsteigen beginnt in fünfzehn Minuten. Ich brauche meinen Pass."),
  T("tell-linda", "Linda erzählt vom Wochenende", "We went up north to our cabin on Saturday. It was beautiful, but then the car broke down on the way home. We had to wait three hours for help, and we didn't get back until midnight.",
    [["cabin|north|weekend|saturday", "Sie waren in ihrer Hütte"], ["car|broke|broken", "Das Auto ging kaputt"], ["three|hours|wait|midnight|late", "Drei Stunden warten, erst um Mitternacht zurück"]], 2, "They went to their cabin. On the way home the car broke down, and they waited three hours.", "Sie waren in ihrer Hütte. Auf dem Heimweg ging das Auto kaputt, und sie warteten drei Stunden."),
  T("tell-recipe", "Emily erklärt ein Rezept", "It's really easy. First you mix the eggs and the sugar. Then you add the flour and the butter. Put it in the oven for forty minutes, and let it cool down before you cut it.",
    [["egg|eggs|sugar|mix", "Eier und Zucker mischen"], ["flour|butter", "Mehl und Butter dazu"], ["oven|forty", "Vierzig Minuten in den Ofen"], ["cool|cold|wait", "Abkühlen lassen"]], 3, "First you mix eggs and sugar, then you add flour and butter. It goes in the oven for forty minutes.", "Erst mischt man Eier und Zucker, dann kommen Mehl und Butter dazu. Es kommt vierzig Minuten in den Ofen."),
  T("tell-doctor", "Dr. Patel gibt Anweisungen", "Take one pill in the morning and one in the evening, always with food. Don't drive if you feel dizzy. If it isn't better by Friday, please come back.",
    [["morning|evening|two|twice", "Morgens und abends eine"], ["food|eat", "Zum Essen nehmen"], ["drive|dizzy", "Bei Schwindel nicht fahren"], ["friday|come back|back", "Wenn es bis Freitag nicht besser ist, wiederkommen"]], 3, "I take one pill in the morning and one in the evening, with food. If it isn't better by Friday, I go back.", "Ich nehme morgens und abends eine Tablette zum Essen. Wenn es bis Freitag nicht besser ist, gehe ich wieder hin."),
  T("tell-school", "Brief aus der Schule", "Dear families, on Friday we are going to the science museum. Please pack a lunch and bring five dollars. The bus leaves at eight thirty sharp, so don't be late.",
    [["museum|friday|trip", "Freitag ins Museum"], ["lunch|food|five|dollars|money", "Essen und fünf Dollar mitgeben"], ["eight|thirty|bus|late", "Bus fährt um halb neun"]], 2, "On Friday they go to a museum. The kids need lunch and five dollars, and the bus leaves at eight thirty.", "Am Freitag gehen sie ins Museum. Die Kinder brauchen Essen und fünf Dollar, und der Bus fährt um halb neun."),
  T("tell-weather", "Wetterbericht für Michigan", "Good evening, Michigan. Heavy snow is coming in from the west tonight. Expect up to ten inches by tomorrow morning. If you don't have to drive, please stay home. It gets warmer again on Sunday.",
    [["snow", "Viel Schnee"], ["home|drive|driving", "Lieber zu Hause bleiben"], ["sunday|warmer", "Ab Sonntag wärmer"]], 2, "There will be a lot of snow tonight. People should stay home, and on Sunday it gets warmer.", "Heute Nacht gibt es viel Schnee. Man soll zu Hause bleiben, und am Sonntag wird es wärmer."),
  T("tell-hotel", "Der Mann an der Rezeption", "Breakfast is served from seven to ten on the second floor. The pool is closed this week for repairs, I'm sorry. And if you need a taxi tomorrow, please let us know tonight.",
    [["breakfast|seven|ten|second", "Frühstück von sieben bis zehn im zweiten Stock"], ["pool|closed", "Der Pool ist zu"], ["taxi|tonight", "Taxi heute Abend bestellen"]], 2, "Breakfast is from seven to ten, the pool is closed, and I should order a taxi tonight.", "Frühstück gibt es von sieben bis zehn, der Pool ist geschlossen, und ein Taxi soll ich heute Abend bestellen."),
  T("tell-lily", "Lily erzählt vom Schultag", "So, my teacher brought her dog to school! He's really big and his name is Bear. And then he ate Tyler's sandwich, and everybody laughed. Tyler was mad, but then he laughed, too.",
    [["dog|teacher|bear", "Die Lehrerin brachte ihren Hund mit"], ["ate|eat|sandwich", "Er fraß ein Sandwich"], ["laugh|laughed|funny|mad", "Alle haben gelacht"]], 2, "The teacher brought her dog, and he ate a boy's sandwich. Everybody laughed.", "Die Lehrerin brachte ihren Hund mit, und er fraß das Sandwich eines Jungen. Alle haben gelacht."),
  T("tell-delivery", "Nachricht vom Paketdienst", "Hello, we tried to deliver your package today, but nobody was home. You can pick it up at the post office on Main Street after two tomorrow. Don't forget to bring an ID. We'll keep it for five days.",
    [["nobody|home|package|deliver", "Niemand war zu Hause"], ["post office|main|pick|tomorrow|two", "Ab morgen um zwei bei der Post abholen"], ["id|passport", "Ausweis mitbringen"], ["five|days", "Fünf Tage Zeit"]], 3, "They have my package at the post office. I can pick it up tomorrow after two, and I need an ID.", "Mein Paket ist bei der Post. Ich kann es morgen ab zwei abholen und brauche einen Ausweis."),
  T("tell-plan", "Emily plant den Samstag", "Okay, here's the plan for Saturday. In the morning, the kids have swimming. We'll meet you at the farmers market around eleven. My parents are joining us for lunch, and in the evening, we thought you might like a quiet night without the kids.",
    [["swim|swimming|morning", "Morgens Schwimmen"], ["market|eleven", "Um elf auf dem Markt treffen"], ["parents|lunch", "Mittagessen mit ihren Eltern"], ["evening|quiet|night", "Ruhiger Abend"]], 3, "The kids go swimming, then we meet at the market at eleven. Her parents come to lunch, and the evening is quiet.", "Die Kinder gehen schwimmen, dann treffen wir uns um elf auf dem Markt. Ihre Eltern kommen zum Essen, und der Abend ist ruhig."),
  T("tell-heating", "Der Techniker erklärt die Heizung", "I found the problem. It's a small part that's broken, and I don't have it with me. I can get it tomorrow, but it won't be cheap, about two hundred dollars. For tonight, I made it work again, just don't turn it up too high.",
    [["part|broken", "Ein Teil ist kaputt"], ["tomorrow", "Er besorgt es morgen"], ["two hundred|hundred|dollars|cheap|expensive", "Etwa zweihundert Dollar"], ["tonight|high|work", "Heute läuft sie, aber nicht zu hoch drehen"]], 3, "A part is broken. He gets it tomorrow, and it costs about two hundred dollars. Tonight we shouldn't turn it up too high.", "Ein Teil ist kaputt. Er besorgt es morgen, und es kostet etwa zweihundert Dollar. Heute sollen wir nicht zu hoch drehen."),
  T("tell-job", "Emily hat Neuigkeiten", "I have some news. My company wants me to lead the new team in Chicago. It's a great opportunity, but I'd be away two days a week. I haven't told the kids yet, so please don't mention it.",
    [["job|team|chicago|company|work", "Neue Aufgabe in Chicago"], ["two|days|away|week", "Zwei Tage in der Woche weg"], ["kids|tell|secret|mention", "Die Kinder wissen es noch nicht"]], 2, "She can lead a team in Chicago, but she'd be away two days a week. I can't tell the kids.", "Sie kann ein Team in Chicago leiten, wäre aber zwei Tage pro Woche weg. Ich darf es den Kindern nicht sagen."),
  T("tell-insurance", "Die Versicherung ruft an", "We received your claim, but one document is missing. We need the original receipt from the hospital, not a copy. Please mail it to us by the fifteenth. After that, it usually takes two weeks until you get your money.",
    [["receipt|document|missing|original", "Die Originalquittung fehlt"], ["fifteen|fifteenth|mail|send", "Bis zum fünfzehnten schicken"], ["two|weeks|money", "Danach zwei Wochen bis zum Geld"]], 2, "They need the original receipt by the fifteenth. Then I get my money after two weeks.", "Sie brauchen die Originalquittung bis zum fünfzehnten. Dann bekomme ich nach zwei Wochen mein Geld."),
  T("tell-rental", "Beim Autoverleih", "You're all set. Please bring the car back by noon on Sunday, otherwise we have to charge another day. The tank is full now, and it should be full when you return it. And there's a small scratch on the left door, I already wrote that down.",
    [["sunday|noon|twelve", "Bis Sonntag zwölf Uhr zurückbringen"], ["tank|full|gas", "Mit vollem Tank"], ["scratch|door", "Kratzer an der linken Tür ist notiert"]], 2, "I have to bring the car back by noon on Sunday with a full tank. They know about the scratch.", "Ich muss das Auto bis Sonntagmittag mit vollem Tank zurückbringen. Den Kratzer kennen sie."),
];

// Eine Minute frei erzählen, dann dasselbe kürzer.   Frage = Übersetzung | drei Stichworte als Starthilfe
const TELL = `
What did you do last weekend? = Was hast du letztes Wochenende gemacht? | On Saturday I … , Then we … , The best part was …
Tell me about your hometown. = Erzähl von deinem Heimatort. | I live in … , There is a … , I like it because …
What was your last trip like? = Wie war deine letzte Reise? | I went to … , We stayed … , I'll never forget …
Tell me about a good friend. = Erzähl von einer guten Freundin oder einem guten Freund. | We met … , He or she is … , Together we …
What's your favorite meal, and how do you make it? = Was isst du am liebsten, und wie machst du es? | First you … , Then you … , It tastes …
What did school look like when you were young? = Wie war die Schule, als du jung warst? | We had to … , My teacher was … , Today it's …
Tell me about something that went wrong. = Erzähl von etwas, das schiefging. | One day … , Suddenly … , In the end …
What would you do with a free week and enough money? = Was würdest du mit einer freien Woche und genug Geld machen? | I would … , I'd go … , because …
What do you like and dislike about winter? = Was magst du am Winter und was nicht? | I like … , I don't like … , The worst thing is …
Tell me about your home. = Erzähl von deinem Zuhause. | I live in a … , My favorite room is … , I'd like to change …
How has life changed in the last twenty years? = Wie hat sich das Leben in den letzten zwanzig Jahren verändert? | Back then … , Today … , I think it's …
Explain a German tradition to an American. = Erkläre einem Amerikaner einen deutschen Brauch. | In Germany we … , People usually … , It's important because …
What was the best present you ever got? = Was war das schönste Geschenk, das du je bekommen hast? | It was … , I got it from … , I was so …
Should kids have a cell phone? = Sollten Kinder ein Handy haben? | On the one hand … , On the other hand … , In my opinion …
Tell me about a day in your week. = Erzähl von einem Tag in deiner Woche. | In the morning I … , After that … , In the evening …
What are you looking forward to? = Worauf freust du dich? | I'm looking forward to … , I'm going to … , I hope …
Describe a person in your family. = Beschreib jemanden aus deiner Familie. | He or she is … , He or she likes … , I like that …
What did you learn the hard way? = Was hast du auf die harte Tour gelernt? | I thought … , But then … , Since then I …
Would you rather live in the city or in the country? = Würdest du lieber in der Stadt oder auf dem Land leben? | I'd rather … , because … , However …
Tell me about a movie or a book you liked. = Erzähl von einem Film oder Buch, das dir gefallen hat. | It's about … , The main person … , I liked it because …
`;

const say = (text) => { const [en, de] = text.split(" = "); return { en: en.trim(), de: de.trim() }; };
const rows = (raw, form) => raw.trim().split("\n").map((line, i) => {
  // Trennzeichen zwischen den Spalten ist „ | “ mit Leerzeichen; innerhalb einer Bedeutung steht „|“ ohne.
  const col = line.split(" | ");
  return { id: `${form}-${i + 1}`, form, col };
});
export const FORMS = [
  ...rows(REACT, "react").map(({ id, form, col: [task, spec, model] }) => ({ id, form, task, spec, ...say(model) })),
  ...rows(ASK, "ask").map(({ id, form, col: [task, spec, model] }) => ({ id, form, task, spec, ...say(model) })),
  ...rows(DESCRIBE, "describe").map(({ id, form, col: [word, target, spec, model] }) => ({ id, form, word, target, spec, ...say(model) })),
  ...RETELL,
  ...rows(TELL, "tell").map(({ id, form, col: [q, starters] }) => ({ id, form, ...say(q), starters: starters.split(" , ") })),
];
