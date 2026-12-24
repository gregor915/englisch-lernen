// Claude-Stimme für frei erfundene Sätze. Es gibt sie nur für das Konto, dem die Seite gehört; alle anderen hören ihr Handy.
// Nach einem Hörbericht: airy weiblich, nordamerikanisch · glassy weiblich, britisch · rounded weiblich, weich · buttery männlich, britisch.
// Kinderstimmen gibt es nicht; eine helle Frauenstimme, etwas flotter, kommt am nächsten.
const VOICES = { lily: "airy", ben: "airy", emily: "airy", waitress: "airy", cashier: "buttery", doctor: "airy", neighbor: "glassy" };
const PACE = { lily: 1.08, ben: 1.08, neighbor: 0.95 };
const PHONE = new Set(["unavailable", "rate_limited", "upstream_error", "invalid_argument"]); // dann springt das Handy ein

let tts; // undefined: noch nicht geklärt, null: hier nicht
let patience = 1500; // einmal kurz warten, danach nicht mehr
const ready = (async () => { try { tts = (await globalThis.claude?.use("tts")) ?? null; } catch { tts = null; } })();

export const claudeVoice = {
  off: false, // im Menü der Seite abgeschaltet: dann bleibt es still
  async say(text, { rate, who, onStart }) {
    if (tts === undefined && patience) { await Promise.race([ready, new Promise((r) => setTimeout(r, patience))]); patience = 0; }
    if (!tts) return false;
    const length = 300 + (text.length * 62) / rate; // geschätzt, eine Gesamtlänge gibt es nicht
    let ms = -1;
    const off = tts.onPosition((e) => { const first = ms < 0; ms = e.ms; if (first) onStart(() => Math.min(0.999, ms / length)); });
    try { await tts.speak(text, { voice: VOICES[who] ?? "airy", rate: rate * (PACE[who] ?? 1), language: "en-US" }); return true; }
    catch (err) { if (err?.code === "not_granted") claudeVoice.off = true; return ms >= 0 || !PHONE.has(err?.code); } // abgeschaltet oder gestoppt: still bleiben
    finally { off(); }
  },
  stop() { if (tts?.active()) tts.stop().catch(() => {}); },
};
