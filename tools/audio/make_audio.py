"""Vertont alle festen englischen Texte der App mit Kokoro (Apache-2.0). Lehrstimme: af_heart, Figuren siehe data/personas.js.

Aufruf:  python make_audio.py MODELLORDNER texts.json AUSGABE [TEIL TEILE]
Modell:  kokoro-multi-lang-v1_0 aus den Releases von k2-fsa/sherpa-onnx (tts-models)
texts.json kommt aus list.mjs. Braucht: sherpa-onnx, numpy, soundfile, ffmpeg.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx, soundfile as sf

model, texts, out = sys.argv[1:4]
part, parts = (int(x) for x in sys.argv[4:6]) if len(sys.argv) > 4 else (0, 1)
here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(out, exist_ok=True)

# Eigene Aussprachen ersetzen die Einträge des Modells.
extra = [l for l in open(f"{here}/lexicon-extra.txt", encoding="utf-8") if l.strip()]
own = {l.split()[0] for l in extra}
base = [l for l in open(f"{model}/lexicon-us-en.txt", encoding="utf-8") if l.strip() and l.split()[0] not in own]
known = {l.split()[0].lower() for l in base} | own
lexicon = tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8")
lexicon.writelines(extra + base); lexicon.close()

kokoro = sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{model}/model.onnx", voices=f"{model}/voices.bin", tokens=f"{model}/tokens.txt",
    data_dir=f"{model}/espeak-ng-data", dict_dir=f"{model}/dict", lexicon=lexicon.name)
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=kokoro, num_threads=2, provider="cpu")))

# Zahlen liest das Modell nicht vor; hier steht, wie man sie sagt.
NUMBERS = {"911": "nine one one", "204": "two oh four", "214": "two fourteen", "12": "twelve", "15": "fifteen"}
VOWEL = r"(?=\s+(?!one\b|once\b|use\b|uni)(?:[aeiou]|hour\b))"
def spoken(text):
    t = text.replace("’", "'").replace(" – ", " ... ").replace('"', "")
    for digits, words in NUMBERS.items(): t = re.sub(rf"\b{digits}\b", words, t)
    t = re.sub(r"(?<=\w)-(?=\w)", " ", t)
    t = re.sub(r"s'(?=\s|$)", "s", t)                 # kids' → kids
    t = re.sub(r"\bthe\b" + VOWEL, "thei", t, flags=re.I)
    t = re.sub(r"\bto\b" + VOWEL, "tuu", t, flags=re.I)
    t = re.sub(r"\bto(?=[.?!]|$)", "tuu", t, flags=re.I)
    return t

# Einzelwörter, die in einer anderen Form oder mit normalem Tempo deutlicher klingen: Text → [Form, Tempo].
variants = json.load(open(f"{here}/variants.json", encoding="utf-8"))

for i, item in enumerate(json.load(open(texts, encoding="utf-8"))):
    target = f"{out}/{item['name']}.mp3"
    if i % parts != part or os.path.exists(target): continue
    t = spoken(item["text"])
    unknown = re.findall(r"\d+", t) + [w for w in re.findall(r"[A-Za-z']+", t) if w.lower().strip("'") not in known and w.lower() not in known]
    if unknown: print("UNBEKANNT", unknown, item["text"], flush=True)
    form, speed = variants.get(item["text"], ["{}", 0.92]) if "sid" not in item else ["{}", item["speed"]]
    r = tts.generate(form.format(t), sid=item.get("sid", 3), speed=speed)
    if not r.sample_rate: print("LEER", item["text"], flush=True); continue
    a = np.array(r.samples, dtype=np.float32)
    on = np.where(np.abs(a) > 0.0015)[0]                  # niedrig: leise Anlaute (s, f, h) bleiben ganz
    a = a[max(0, on[0] - 3600): on[-1] + 4800]           # Stille am Rand kürzen
    a = a * min(8.0, 0.89 / float(np.max(np.abs(a))))     # gleiche Lautstärke
    wav = f"{target}.{part}.wav"
    sf.write(wav, a, r.sample_rate)
    p = item.get("pitch", 1)                              # Kinder: höher, aber nicht schneller
    higher = ["-af", f"asetrate={int(r.sample_rate * p)},aresample={r.sample_rate},atempo={1 / p:.4f}"] if p != 1 else []
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, *higher, "-c:a", "libmp3lame", "-b:a", "40k", "-ac", "1", target], check=True)
    os.remove(wav)
print("fertig", part, flush=True)
