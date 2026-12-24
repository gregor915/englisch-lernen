// Claude-Stimme für frei erfundene Sätze. Es gibt sie nur für das Konto, dem die Seite gehört; alle anderen hören ihr Handy.
const VOICES = { lily: "airy", ben: "glassy", emily: "buttery", waitress: "airy", cashier: "rounded", doctor: "buttery", neighbor: "glassy" };
const PHONE = new Set(["unavailable", "rate_limited", "upstream_error", "invalid_argument"]); // dann springt das Handy ein

let tts; // undefined: noch nicht geklärt, null: hier nicht
let patience = 1500; // einmal kurz warten, danach nicht mehr
const ready = (async () => { try { tts = (await globalThis.claude?.use("tts")) ?? null; } catch { tts = null; } })();

export const claudeVoice = {
  async say(text, { rate, who, onStart }) {
    if (tts === undefined && patience) { await Promise.race([ready, new Promise((r) => setTimeout(r, patience))]); patience = 0; }
    if (!tts) return false;
    const length = 300 + (text.length * 62) / rate; // geschätzt, eine Gesamtlänge gibt es nicht
    let ms = -1;
    const off = tts.onPosition((e) => { const first = ms < 0; ms = e.ms; if (first) onStart(() => Math.min(0.999, ms / length)); });
    try { await tts.speak(text, { voice: VOICES[who] ?? "buttery", rate, language: "en-US" }); return true; }
    catch (err) { return ms >= 0 || !PHONE.has(err?.code); } // abgeschaltet oder gestoppt: still bleiben
    finally { off(); }
  },
  stop() { if (tts?.active()) tts.stop().catch(() => {}); },
};
