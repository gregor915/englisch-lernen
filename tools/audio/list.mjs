// Schreibt alle Texte für die Vertonung und die Liste der vorhandenen Aufnahmen.
//   node tools/audio/list.mjs texts.json   → Texte für make_audio.py
//   node tools/audio/list.mjs --index      → data/clips.js aus dem Ordner audio/
import { readdirSync, writeFileSync } from "node:fs";
import { CONTENT } from "../../js/content.js";
import { spokenTexts } from "../../js/clips.js";
import { VOICES } from "../../data/personas.js";

if (process.argv[2] === "--index") {
  const names = readdirSync("audio").filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)).sort();
  writeFileSync("data/clips.js", `// Erzeugt von tools/audio/list.mjs – vorhandene Aufnahmen in audio/\nexport const CLIPS = new Set("${names.join(" ")}".split(" "));\n`);
  console.log(names.length, "Aufnahmen");
} else {
  const texts = spokenTexts(CONTENT).map(({ name, text, voice }) => ({ name, text, ...(voice && VOICES[voice]) }));
  writeFileSync(process.argv[2], JSON.stringify(texts));
  console.log(texts.length, "Texte");
}
