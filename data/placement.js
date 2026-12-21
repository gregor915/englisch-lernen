// Aufgaben für die Einstufung: je Bereich drei Schwierigkeiten (1 leicht, 2 mittel, 3 schwer).
// Hören: Der englische Satz stammt aus den Übungssätzen, damit es eine Aufnahme gibt. Die erste Antwort ist richtig.
export const PLACEMENT = {
  listen: {
    1: [
      { en: "Where are the kids?", options: ["Wo sind die Kinder?", "Wer sind die Kinder?", "Wann kommen die Kinder?"] },
      { en: "It's your turn.", options: ["Du bist dran.", "Du hast recht.", "Dreh dich um."] },
      { en: "Lunch is ready!", options: ["Das Mittagessen ist fertig!", "Die Lampe ist kaputt!", "Das Frühstück ist fertig!"] },
      { en: "I miss you!", options: ["Ich vermisse dich!", "Ich mag dich!", "Ich sehe dich!"] },
    ],
    2: [
      { en: "Can you show me your room?", options: ["Kannst du mir dein Zimmer zeigen?", "Darf ich in dein Zimmer kommen?", "Kannst du dein Zimmer aufräumen?"] },
      { en: "You worked really hard on that.", options: ["Daran hast du richtig fleißig gearbeitet.", "Das war wirklich schwer für dich.", "Du musst noch mehr daran arbeiten."] },
      { en: "Do you need anything from the store?", options: ["Brauchst du etwas aus dem Laden?", "Warst du schon im Laden?", "Hast du etwas im Laden vergessen?"] },
      { en: "Did you find the Easter eggs?", options: ["Hast du die Ostereier gefunden?", "Hast du die Ostereier bemalt?", "Wo sind die Ostereier?"] },
    ],
    3: [
      { en: "How long does it need to be in the oven?", options: ["Wie lange muss es in den Ofen?", "Seit wann ist es im Ofen?", "Wie heiß muss der Ofen sein?"] },
      { en: "Could you turn up the heat a little?", options: ["Könntest du die Heizung etwas höher drehen?", "Könntest du das Essen kurz aufwärmen?", "Könntest du das Fenster etwas öffnen?"] },
      { en: "Excuse me, I ordered the soup, not the salad.", options: ["Entschuldigung, ich habe die Suppe bestellt, nicht den Salat.", "Entschuldigung, ich möchte Suppe und Salat bestellen.", "Entschuldigung, in der Suppe ist zu viel Salz."] },
      { en: "I think I took the wrong exit.", options: ["Ich glaube, ich habe die falsche Ausfahrt genommen.", "Ich glaube, der Ausgang ist geschlossen.", "Ich glaube, ich habe den falschen Bus genommen."] },
    ],
  },
  vocab: {
    1: [
      { de: "Küche", options: ["kitchen", "chicken", "church", "cake"] },
      { de: "heute", options: ["today", "tomorrow", "yesterday", "tonight"] },
      { de: "glücklich", options: ["happy", "hungry", "heavy", "angry"] },
      { de: "Hund", options: ["dog", "duck", "cow", "horse"] },
    ],
    2: [
      { de: "Kopfkissen", options: ["pillow", "blanket", "towel", "curtain"] },
      { de: "besorgt", options: ["worried", "tired", "bored", "surprised"] },
      { de: "tragen (einen Koffer)", options: ["carry", "wear", "bring up", "throw"] },
      { de: "Wäsche", options: ["laundry", "library", "dishes", "luggage"] },
    ],
    3: [
      { de: "Termin (beim Arzt)", options: ["appointment", "date line", "meeting point", "arrangement"] },
      { de: "aufpassen auf (ein Kind)", options: ["look after", "look for", "look up", "look at"] },
      { de: "Zebrastreifen", options: ["crosswalk", "sidewalk", "crossroad", "highway"] },
      { de: "eifersüchtig", options: ["jealous", "generous", "nervous", "curious"] },
    ],
  },
  // Grammatik: eine Auswahl-Übung aus der genannten Lektion.
  grammar: {
    1: ["g02", "g01", "g03", "g05"],
    2: ["g09", "g13", "g15", "g10"],
    3: ["g16", "g21", "g23", "g20"],
  },
  speak: {
    1: [
      { de: "Ich liebe dich.", en: "I love you.", alt: ["Love you."] },
      { de: "Wie geht es dir?", en: "How are you?", alt: ["How are you doing?", "How's it going?"] },
      { de: "Danke für das Essen.", en: "Thank you for the food.", alt: ["Thanks for the food.", "Thank you for the meal.", "Thanks for the meal.", "Thank you for dinner."] },
      { de: "Wo ist dein Hund?", en: "Where is your dog?", alt: [] },
    ],
    2: [
      { de: "Hast du gut geschlafen?", en: "Did you sleep well?", alt: ["Did you sleep good?", "Have you slept well?"] },
      { de: "Kannst du mir bitte helfen?", en: "Can you help me, please?", alt: ["Could you help me, please?", "Can you please help me?"] },
      { de: "Was hast du heute gemacht?", en: "What did you do today?", alt: ["What have you done today?"] },
      { de: "Ich möchte einen Kaffee, bitte.", en: "I would like a coffee, please.", alt: ["I'd like some coffee, please.", "I want a coffee, please.", "I'll have a coffee, please."] },
    ],
    3: [
      { de: "Wenn es morgen regnet, bleiben wir zu Hause.", en: "If it rains tomorrow, we'll stay home.", alt: ["If it rains tomorrow, we will stay at home.", "If it's raining tomorrow, we'll stay home.", "We'll stay home if it rains tomorrow."] },
      { de: "Ich suche ein Geschenk für meine Enkelin.", en: "I'm looking for a gift for my granddaughter.", alt: ["I'm looking for a present for my granddaughter."] },
      { de: "Entschuldigung, ich habe deinen Anruf verpasst.", en: "Sorry, I missed your call.", alt: ["I'm sorry, I missed your call.", "Sorry, I've missed your call."] },
      { de: "Ich lerne seit drei Jahren Englisch.", en: "I've been learning English for three years.", alt: ["I have learned English for three years.", "I have been studying English for three years."] },
    ],
  },
};
