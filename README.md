# Englisch sprechen

Eine Web-App zum Englisch-Sprechen für Android (Chrome): amerikanisches Englisch für Gespräche mit
Enkeln, Familie und im Alltag. Fast alles wird laut gesprochen. Jeder Übungstag lässt eine Laterne am
Steg leuchten, das Wochenziel den Leuchtturm.

- **Sprechen:** 388 Sätze nach Thema, 34 Rollenspiele, freies Plaudern, 12 Geschichten zum Vorlesen, Aussprache-Training
- **Vokabeln:** 697 Wörter in 24 Gruppen
- **Grammatik:** 26 kurze Lektionen
- **Natürliche Stimme:** alle festen Sätze und Wörter sind vertont
- **Schwerpunkte** selbst einstellen, tägliche Runde von etwa 10 Minuten, Wochenziel ohne Streak-Druck

## Einrichten auf dem Handy

1. Die Adresse der App in **Chrome** öffnen.
2. Menü **⋮ → „Zum Startbildschirm hinzufügen“**. Danach startet sie wie eine normale App.
3. Der kurzen Einrichtung folgen und das **Mikrofon erlauben**.

## Gespräche mit der KI (optional)

Alles außer den KI-Teilen funktioniert ohne Schlüssel. Für freie Gespräche gibt es zwei Wege.

**Kostenlos über die Claude-App:** Bei jedem Rollenspiel „Gespräch kopieren“ antippen, die Claude-App öffnen,
einfügen und dort den Sprachmodus starten. Dafür reicht ein kostenloses Konto (mit Nutzungslimit).

**Direkt in dieser App, mit Schlüssel:**

1. Auf [platform.claude.com](https://platform.claude.com) ein Konto anlegen und Guthaben aufladen.
   Das ist ein eigenes Konto mit eigener Abrechnung, unabhängig von einem claude.ai-Abo.
2. Dort unbedingt ein **monatliches Ausgabenlimit** setzen.
3. Einen **API-Schlüssel** erstellen, am besten einen eigenen nur für diese App.
4. In der App oben rechts die **Einstellungen** öffnen, Schlüssel einfügen, **Testen**.

Der Schlüssel bleibt nur auf diesem Handy. Wer das entsperrte Handy in der Hand hat, könnte ihn auslesen;
darum das Limit. Geht das Handy verloren, den Schlüssel auf platform.claude.com löschen.

Voreingestellt ist Claude Haiku 5.5 (günstig). In den Einstellungen lässt sich auf Claude Opus 5.5 wechseln.

## Datenschutz

- Fortschritt, eigene Sätze und Schlüssel liegen nur auf dem Handy.
- Die Spracherkennung von Chrome schickt das Gesprochene an Google.
- Gesprächstexte gehen an Anthropic, aber nur, wenn ein Schlüssel eingetragen ist.
- Wer die Browserdaten von Chrome löscht, löscht auch den Fortschritt. Unter **Einstellungen → Sicherung**
  kann man ihn vorher als Datei speichern (ohne Schlüssel).

## Für die Entwicklung

Kein Build-Schritt: `index.html` lädt ES-Module aus `js/`, Inhalte stehen in `data/`.

```bash
npm install
npm test               # Logik- und Oberflächentests (Playwright muss installiert sein)
npm run build:vendor   # Claude-SDK neu nach vendor/anthropic.js bündeln
python3 -m http.server # lokal ausprobieren: http://localhost:8000
```

Neue oder geänderte englische Texte brauchen neue Aufnahmen, sonst liest sie die Handystimme vor:
`tools/audio/list.mjs` schreibt die Texte, `tools/audio/make_audio.py` vertont sie (Anleitung in der Datei),
`node tools/audio/list.mjs --index` aktualisiert `data/clips.js`.

## Verwendete Werke

- Stimme: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0, erzeugt mit [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)
- Schriften: Averia Serif Libre (SIL OFL) und Atkinson Hyperlegible (Lizenzen in `fonts/`)
- Claude-SDK: `@anthropic-ai/sdk` (Lizenz in `vendor/`)
- Gestaltungsregeln angeregt durch [unslop](https://github.com/heydamir/unslop) von Damir Sokolovsky (CC BY 4.0)
  und [unslop-ui](https://github.com/felipebasurto/unslop-ui) (MIT)
