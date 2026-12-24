// Erfundene Gesprächsfiguren – keine echten Personen.
export const PERSONAS = {
  lily: {
    id: "lily", name: "Lily", voice: "child", roleDe: "Enkelkind (6)", kind: "kid",
    descriptionEn: "Lily, a cheerful 6-year-old girl from Michigan. She calls the user Grandma. She loves drawing, her cat Muffin and playing outside in the snow.",
    greeting: "Hi Grandma! Guess what I did today!",
  },
  ben: {
    id: "ben", name: "Ben", voice: "child", roleDe: "Enkelkind (5)", kind: "kid",
    descriptionEn: "Ben, a lively 5-year-old boy from Michigan. He calls the user Grandma. He loves dinosaurs, trucks and building with Lego.",
    greeting: "Grandma! Look, I have a new dinosaur!",
  },
  emily: {
    id: "emily", name: "Emily", voice: "female", roleDe: "Schwiegertochter", kind: "adult",
    descriptionEn: "Emily, the user's daughter-in-law, a friendly American woman in her thirties from Michigan. She is the mom of Lily and Ben and speaks a little German.",
    greeting: "Hi! How are you doing today?",
  },
  waitress: {
    id: "waitress", name: "Kim", voice: "female", roleDe: "Kellnerin im Diner", kind: "adult",
    descriptionEn: "Kim, a friendly waitress in a small diner in Michigan.",
    greeting: "Hi there! Can I get you something to drink?",
  },
  cashier: {
    id: "cashier", name: "Mike", voice: "male", roleDe: "Mitarbeiter (Laden, Hotel, Telefon)", kind: "adult",
    descriptionEn: "Mike, a friendly service employee in Michigan who helps customers, for example at a store checkout, at a hotel front desk or on the phone.",
    greeting: "Hi! Did you find everything okay?",
  },
  doctor: {
    id: "doctor", name: "Dr. Patel", voice: "female", roleDe: "Ärztin", kind: "adult",
    descriptionEn: "Dr. Patel, a calm and kind family doctor in Michigan.",
    greeting: "Hello! What brings you in today?",
  },
  neighbor: {
    id: "neighbor", name: "Linda", voice: "female", roleDe: "Nachbarin", kind: "adult",
    descriptionEn: "Linda, a friendly retired neighbor of the user's son in Michigan. She likes gardening and talking about the weather.",
    greeting: "Oh hi! Beautiful day, isn't it?",
  },
  // Nur in den Gesprächen der App
  agent: { id: "agent", name: "Carol", voice: "female", roleDe: "Mitarbeiterin am Flughafen", kind: "adult", sceneOnly: true },
  hotel: { id: "hotel", name: "Jason", voice: "male", roleDe: "Hotelrezeption", kind: "adult", sceneOnly: true },
  officer: { id: "officer", name: "Officer Reed", voice: "male", roleDe: "Grenzbeamter", kind: "adult", sceneOnly: true },
  reception: { id: "reception", name: "Nicole", voice: "female", roleDe: "Empfang", kind: "adult", sceneOnly: true },
};

// Wer spricht in den Aufnahmen mit welcher Stimme (Kokoro-Nummer, Tempo, Tonhöhe). Kinder: Frauenstimme, höher.
export const VOICES = {
  lily: { sid: 7, speed: 0.92, pitch: 1.2 }, ben: { sid: 10, speed: 0.92, pitch: 1.26 },
  emily: { sid: 2, speed: 0.98 }, waitress: { sid: 5, speed: 1 }, cashier: { sid: 16, speed: 0.98 }, doctor: { sid: 1, speed: 0.95 }, neighbor: { sid: 9, speed: 0.95 },
  agent: { sid: 0, speed: 1 }, hotel: { sid: 14, speed: 0.98 }, officer: { sid: 17, speed: 0.98 }, reception: { sid: 4, speed: 0.98 },
};
