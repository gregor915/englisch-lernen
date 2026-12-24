// Vergleich: Was die Spracherkennung gehört hat ↔ Zielsatz. Großzügig bei
// Kurzformen, Zahlen und Satzzeichen.

export const THRESHOLD = 0.8;

const CONTRACTIONS = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
  "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
  "what's": "what is", "where's": "where is", "there's": "there is", "here's": "here is",
  "who's": "who is", "how's": "how is", "let's": "let us",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will",
  "he'll": "he will", "she'll": "she will", "it'll": "it will",
  "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
  "i'd": "i would", "you'd": "you would", "we'd": "we would", "they'd": "they would",
  "he'd": "he would", "she'd": "she would",
  "don't": "do not", "doesn't": "does not", "didn't": "did not",
  "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "can't": "can not", "cannot": "can not", "won't": "will not",
  "couldn't": "could not", "wouldn't": "would not", "shouldn't": "should not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
  "mustn't": "must not", "y'all": "you all", "ok": "okay",
  "gonna": "going to", "wanna": "want to", "gotta": "got to",
};

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberWords(n) {
  if (n <= 20) return [NUMBERS[n]];
  if (n < 100) return n % 10 ? [TENS[Math.floor(n / 10)], NUMBERS[n % 10]] : [TENS[n / 10]];
  if (n === 100) return ["hundred"];
  if (n === 1000) return ["thousand"];
  return [String(n)];
}

const ORDINALS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

// Gleich klingende Wörter: Die Erkennung kann sie nicht unterscheiden, also zählen sie gleich.
const HOMOPHONES = [
  ["two", "to", "too"], ["four", "for"], ["one", "won"], ["eight", "ate"], ["son", "sun"], ["see", "sea"], ["eye", "i"],
  ["deer", "dear"], ["bear", "bare"], ["be", "bee"], ["no", "know"], ["right", "write"], ["read", "red"], ["blue", "blew"],
  ["here", "hear"], ["meet", "meat"], ["week", "weak"], ["road", "rode"], ["night", "knight"], ["knit", "nit"], ["aunt", "ant"],
  ["cents", "sense", "scents"], ["sale", "sail"], ["plane", "plain"], ["hour", "our"], ["by", "bye", "buy"], ["mail", "male"],
  ["pair", "pear"], ["piece", "peace"], ["rain", "reign"], ["nose", "knows"], ["toe", "tow"], ["brake", "break"], ["die", "dye"],
  ["flour", "flower"], ["hair", "hare"], ["there", "their"], ["wait", "weight"], ["whole", "hole"], ["new", "knew"],
  ["gray", "grey"], ["mom", "mum"], ["pajamas", "pyjamas"], ["favorite", "favourite"], ["color", "colour"], ["where", "wear"], ["lily", "lilies", "lilly"], ["emily", "emilie"],
];
const CANON = new Map(HOMOPHONES.flatMap((group) => group.map((w) => [w, group[0]])));
const canon = (w) => CANON.get(w) ?? w;

const NEGATIONS = new Set(["not", "never", "no"]);
const isNegative = (words) => words.some((w) => NEGATIONS.has(w));

function normalizeToken(token) {
  const time = token.match(/^(\d{1,2}):(\d{2})[.,!?]*$/);
  if (time) return [...numberWords(Number(time[1])), ...(time[2] === "00" ? ["oclock"] : numberWords(Number(time[2])))];
  const ordinal = token.match(/^(\d{1,2})(?:st|nd|rd|th)[.,!?]*$/i);
  if (ordinal && ORDINALS[Number(ordinal[1])]) return [ORDINALS[Number(ordinal[1])]];
  const money = token.match(/^\$(\d+)[.,!?]*$/);
  if (money) return [...numberWords(Number(money[1])), money[1] === "1" ? "dollar" : "dollars"];
  let t = token.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9']/g, "");
  t = t.replace(/^'+|'+$/g, "");
  if (!t) return [];
  if (CONTRACTIONS[t]) return CONTRACTIONS[t].split(" ");
  if (/^\d+$/.test(t)) return numberWords(Number(t));
  if (t.endsWith("'s")) return [t.slice(0, -2)]; // Besitz: "Lily's" → "lily"
  return [t.replace(/'/g, "")];
}

export function normalize(text) {
  return String(text ?? "").replace(/[-–—/]/g, " ").split(/\s+/).flatMap(normalizeToken);
}

// Für den Vergleich: „dinner's“ kann „dinner is“ heißen oder Besitz sein ("§s" passt auf beides).
function compareTokens(text) {
  const words = String(text ?? "").replace(/[-–—/]/g, " ").split(/\s+/).flatMap((token) => {
    const plain = normalizeToken(token);
    const short = token.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z']/g, "");
    return plain.length === 1 && short.endsWith("'s") && !CONTRACTIONS[short] ? [...plain, "§s"] : plain;
  });
  // „a hundred“ und „one hundred“ sind dasselbe wie „100“.
  return words.filter((w, i) => !((w === "a" || w === "one") && (words[i + 1] === "hundred" || words[i + 1] === "thousand"))).map(canon);
}

const same = (heard, target) => heard === target || (heard === "§s" && (target === "is" || target === "has")) || (target === "§s" && (heard === "is" || heard === "has"));

// Kleine Wörter, bei denen ein Hörfehler den Sinn kaum ändert.
const SMALL_WORDS = new Set(["a", "an", "the", "is", "are", "am", "was", "were", "be", "to", "of", "in", "on", "at", "for", "and", "so", "do", "does", "did", "it", "this", "that",
  "my", "your", "his", "her", "our", "there", "i", "you", "he", "she", "we", "they", "me", "him", "them", "us", "will", "would", "can", "could", "have", "has", "had", "with", "some", "oh", "okay", "§s"].map(canon));

// Längste gemeinsame Teilfolge: welches Zielwort wurde getroffen, und wurde ein
// wichtiges Wort durch ein anderes ersetzt (statt nur ausgelassen)?
function align(heard, target) {
  const n = heard.length, m = target.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = same(heard[i], target[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(m).fill(false);
  let i = 0, j = 0, replaced = false;
  let missed = [], extra = 0;
  const closeGap = () => { if (extra > 0 && missed.some((w) => !SMALL_WORDS.has(w))) replaced = true; missed = []; extra = 0; };
  while (i < n && j < m) {
    if (same(heard[i], target[j])) { closeGap(); hit[j] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { extra++; i++; }
    else { missed.push(target[j]); j++; }
  }
  extra += n - i;
  while (j < m) missed.push(target[j++]);
  closeGap();
  return { hit, replaced };
}

export function alignWords(heard, target) {
  const display = String(target).split(/\s+/).filter(Boolean);
  const parts = display.map((w) => compareTokens(w));
  const flat = compareTokens(target);
  const heardWords = compareTokens(heard);
  // „goodnight“ und „good night“ sind dasselbe.
  const joined = (words) => words.filter((w) => w !== "§s").join("");
  const sameJoined = flat.length > 0 && joined(heardWords) === joined(flat);
  const { hit, replaced } = sameJoined ? { hit: flat.map(() => true), replaced: false } : align(heardWords, flat);
  // Ein nicht gehörtes Besitz-s zählt nicht als Fehler.
  const counts = flat.map((w, i) => w !== "§s" || hit[i]);
  let k = 0;
  const words = display.map((text, idx) => {
    let ok = true;
    for (const w of parts[idx]) { if (flat[k] === w) { ok = ok && (hit[k] || !counts[k]); k++; } }
    return { text, ok };
  });
  const total = counts.filter(Boolean).length;
  const score = total ? hit.filter((h, i) => h && counts[i]).length / total : 0;
  return { score, words, replaced, length: total };
}

// Hat sie mitten im Satz aufgehört? Mit Zielsatz: Der Anfang stimmt, aber mindestens zwei Wörter fehlen am Ende.
// Ohne: Das letzte Wort verlangt eine Fortsetzung.
const OPEN_END = /(^|\s)(and|but|or|because|the|a|an|my|your|our|his|their|if|very|really|i|i'm|i'd|i'll|it's|uh|um)$/i;
export function brokeOff(heard, target) {
  if (!target) return OPEN_END.test(String(heard).replace(/[’‘]/g, "'").replace(/[.,!?…\s]+$/, ""));
  const h = compareTokens(heard), t = compareTokens(target), { hit } = align(h, t), last = hit.lastIndexOf(true);
  return last >= 0 && hit[0] && h.at(-1) === t[last] && t.length - 1 - last >= 2;
}

// `lenient`: beim Nachsprechen langer Sätze darf sich die Erkennung einmal verhören.
export function bestMatch(heardAlternatives, targets, threshold = THRESHOLD, { lenient = false } = {}) {
  let best = null;
  for (const heard of heardAlternatives ?? []) {
    for (const target of targets) {
      const r = alignWords(heard, target);
      // „I can hear you“ ist nicht „I can't hear you“.
      const sameMeaning = isNegative(normalize(heard)) === isNegative(normalize(target));
      const swapped = r.replaced && !(lenient && r.length >= 9);
      const ok = r.score >= threshold && sameMeaning && !swapped;
      if (!best || (ok && !best.ok) || (ok === best.ok && r.score > best.score)) best = { ok, score: r.score, words: r.words, heard, target };
    }
  }
  if (best) return best;
  const target = targets[0] ?? "";
  return { ok: false, score: 0, target, heard: "", words: String(target).split(/\s+/).filter(Boolean).map((text) => ({ text, ok: false })) };
}
