// Aussprache-Training: typische Stolpersteine für Deutschsprachige.
const item = (en, note) => (note ? { en, note } : { en });

export const PRON_UNITS = [
  {
    id: "u1", title: "th – think, this",
    explainDe: "Das englische th gibt es im Deutschen nicht. Leg die Zungenspitze leicht zwischen die Zähne und lass Luft hindurch. Bei think ist es stimmlos (wie ein gelispeltes s), bei this summend. Sag nicht „sink“ oder „dis“.",
    items: [
      item("think", "nicht „sink“"), item("three", "nicht „tree“"), item("thank you"), item("Thursday"), item("birthday"), item("mouth"),
      item("this", "summend, nicht „dis“"), item("that"), item("mother"), item("brother"),
      item("I think it's three o'clock."), item("This is my brother."),
    ],
  },
  {
    id: "u2", title: "w und v – wine, vine",
    explainDe: "Das englische w ist kein deutsches w! Mach die Lippen rund wie bei „u“ und öffne sie dann: w-w-water. Das englische v klingt wie das deutsche w: very, video. Viele Deutsche vertauschen die beiden – achte bei jedem Wort darauf.",
    items: [
      item("water", "Lippen rund wie bei „u“"), item("window"), item("we"), item("want"), item("weather"), item("wonderful"),
      item("very", "wie deutsches w"), item("video"), item("vacation"),
      item("We want water."), item("It's very windy and wet."), item("We'll visit you in the winter."),
    ],
  },
  {
    id: "u3", title: "Das amerikanische r",
    explainDe: "Das amerikanische r wird nicht im Hals gerollt. Die Zungenspitze biegt sich leicht nach hinten, ohne den Gaumen zu berühren. Am Wortende hört man es deutlich: car, door, here.",
    items: [
      item("red"), item("run"), item("right"), item("rain"), item("car", "r am Ende hörbar"), item("door"), item("here"), item("her"),
      item("sorry"), item("Are you ready?"), item("The red car is here."), item("Your room is right there."),
    ],
  },
  {
    id: "u4", title: "-ed am Ende – played, wanted, walked",
    explainDe: "Die Endung -ed klingt auf drei Arten: nach t oder d wie „id“ (wanted, needed), nach k, p, f, s, sch, tsch wie „t“ (walked, helped, kissed, watched), sonst wie „d“ (played, called). Man spricht nie ein volles „e-d“ wie im Deutschen.",
    items: [
      item("played", "klingt wie „pleyd“"), item("called"), item("cleaned"), item("walked", "klingt wie „wokt“"), item("helped"), item("watched"),
      item("wanted", "klingt wie „wontid“"), item("needed"), item("visited"),
      item("I played with Ben."), item("We walked to the park."), item("She wanted a cookie."),
    ],
  },
  {
    id: "u5", title: "Harte Endungen – bed, bet",
    explainDe: "Im Deutschen werden Endlaute hart (Hund klingt wie „Hunt“). Im Englischen bleibt der Unterschied hörbar: bed ist etwas anderes als bet, dog etwas anderes als dock. Sprich b, d und g am Ende weich und ganz kurz summend. Vor b, d, g wird der Vokal außerdem etwas länger: be-ed – bet.",
    items: [
      item("bed", "weich – nicht „bet“"), item("bet", "hart"), item("dog", "weich – nicht „dock“"), item("dock", "hart"),
      item("bag", "weich – nicht „back“"), item("back", "hart"), item("card", "weich"), item("cart", "hart"),
      item("Good night!"), item("Go to bed."), item("I need a big bag."), item("The dog is good."),
    ],
  },
  {
    id: "u6", title: "Kurz und lang – ship, sheep",
    explainDe: "Englisch unterscheidet kurze und lange Vokale stärker als Deutsch. ship ist kurz und locker, sheep lang und gespannt. Genauso: sit – seat, live – leave, full – fool.",
    items: [
      item("ship", "kurz"), item("sheep", "lang"), item("sit", "kurz"), item("seat", "lang"), item("live", "kurz"), item("leave", "lang"),
      item("full", "kurz"), item("fool", "lang"), item("Please sit here."), item("We leave at three."), item("I'm full, thank you."), item("Look at the sheep!"),
    ],
  },
  {
    id: "u7", title: "s und z – price, prize",
    explainDe: "Ein s am Wortende oder zwischen Vokalen klingt oft summend wie ein weiches s: is, his, cheese, roses. Scharf wie in „Fuß“ bleibt es in price, nice, bus. Am Wortanfang ist das englische s immer scharf: sun, see, sorry – nie summend wie in „Sonne“. Das englische z ist immer summend – nie „ts“ wie in „Zeit“: zoo, zero.",
    items: [
      item("sun", "scharfes s"), item("zoo", "summend, nicht „tsuh“"), item("zero"), item("is", "summend"), item("his"), item("cheese"), item("roses"),
      item("price", "scharf"), item("prize", "summend"), item("nice"), item("bus"),
      item("His cheese is nice."), item("The zoo is open."),
    ],
  },
  {
    id: "u8", title: "Betonung im Satz",
    explainDe: "Englisch klingt natürlich, wenn die wichtigen Wörter betont und die kleinen Wörter (a, the, to, of, and) ganz kurz gesprochen werden. Hör genau hin und sprich die Melodie nach – locker und fließend, nicht jedes Wort gleich stark.",
    items: [
      item("I want to go home.", "Betonung: WANT, GO, HOME"), item("Can I have a cookie?", "HAVE, COOKIE"),
      item("What do you want to do?", "WHAT, WANT, DO"), item("I'm so proud of you!", "SO, PROUD"),
      item("Let's go to the park.", "GO, PARK"), item("It's nice to see you.", "NICE, SEE"),
      item("Do you want some more?", "WANT, MORE"), item("I'll call you tomorrow.", "CALL, TOMORROW"),
      item("Have a nice day!", "NICE, DAY"), item("Where are you going?", "WHERE, GOING"),
    ],
  },
  {
    id: "u9", title: "a, j, st und ng – man, job, stone",
    explainDe: "Vier Laute, die im Deutschen anders klingen: Das a in man liegt zwischen „a“ und „ä“, mit weit offenem Mund. Das j in job ist weich, nicht „tsch“. Vor t und p bleibt das s ein s, also stone und nicht „schtone“. Und bei ring hört man am Ende kein g und kein k.",
    items: [
      item("man", "nicht „men“"), item("bad", "nicht „bed“"), item("black"), item("job", "weich, nicht „tschob“"), item("jacket"), item("orange"),
      item("stone", "s, nicht sch"), item("spoon"), item("street"), item("ring", "ohne g am Ende"), item("singing"),
      item("The old man is singing."), item("There is a spoon on the street."),
    ],
  },
];
