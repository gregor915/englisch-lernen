// Grenzwerte der Satzprüfung, bestimmt mit tools/sounds/training/. Noten von 0 (falsch) bis 2 (richtig).
export const LIMITS = {
  word: 0.95, // Durchschnitt darunter: Das Wort kam nicht an
  // typische deutsche Fehler, je Laut oder je Fehler
  known: { TH: 0.9, DH: 0.7, W: 1.1, V: 0.9, R: 0.85, ER: 0.5, AE: 0.8, JH: 0.9, D: 0.8, Z: 0.6, S: 1, B: 0.8, G: 0.8, NG: 0.8, IH: 0.8, IY: 0.8, UH: 0.8, "ende-hart": 0.4 },
  other: 0.4, // alles andere
  lead: 3, // so knapp muss der typische Fehler dran sein, damit er beim Namen genannt wird
  from: 2, pull: 0.3, // Abzug, wenn ein anderer Laut deutlich besser passt
  sure: 0, // darunter war es der typische Fehler
  lost: 0.4, // ab diesem Anteil fehlender Wörter war es ein anderer Satz
  pause: 0.9, // Sekunden zwischen zwei Wörtern
};
