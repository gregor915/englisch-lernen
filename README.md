# Englisch sprechen

Eine Web-App zum Englisch-Sprechen für Android (Chrome): amerikanisches Englisch für Gespräche mit
Enkeln, Familie und im Alltag. Fast alles wird laut gesprochen. Durch die App
schwimmt Lou, ein Eistaucher aus Michigan. Jeder Übungstag lässt eine Boje auf Lous See leuchten, das
Wochenziel den Leuchtturm.

- **Sprechen:** 388 Sätze nach Thema, 34 Rollenspiele, freies Plaudern, 12 Geschichten zum Vorlesen, Aussprache-Training
- **Vokabeln:** 697 Wörter in 24 Gruppen
- **Grammatik:** 26 kurze Lektionen
- **Natürliche Stimme:** alle festen Sätze und Wörter sind vertont
- **Schwierigkeit in fünf Stufen** für Sprechen, Hören, Wörter und Grammatik. Sie wächst beim Üben mit, lässt sich
  jederzeit selbst ändern oder festhalten. Mit der Stufe ändern sich Sätze, Aufgaben, Hilfen, Tempo und Gespräche
- **Einstufung:** 16 Aufgaben in etwa 4 Minuten finden die passende Startstufe
- **Mitleuchten:** Beim Vorlesen und beim Sprechen leuchtet Wort für Wort auf
- **Schwerpunkte** selbst einstellen, tägliche Runde von etwa 10 Minuten, Wochenziel ohne Streak-Druck

## Einrichten auf dem Handy

1. Die Adresse der App in **Chrome** öffnen.
2. Menü **⋮ → „Zum Startbildschirm hinzufügen“**. Danach startet sie wie eine normale App.
3. Der kurzen Einrichtung folgen und das **Mikrofon erlauben**.

## Gespräche mit Claude

Alles zum Üben funktioniert ohne Konto. Für freie Gespräche, „Wie sag ich …?“, neue Sätze und einfachere
Erklärungen öffnet die App eine eigene Seite auf claude.ai. Sie läuft über das **Claude-Konto der Person, die sie
öffnet**. Ein kostenloses reicht (mit Nutzungslimit), ein Schlüssel ist nicht nötig. Was man sich dort merkt, kommt mit
einem Tipp zurück in die App. Wer lieber wie am Telefon redet, kopiert das Gespräch in den Sprachmodus der Claude-App.

## Datenschutz

- Fortschritt und Einstellungen liegen nur im Browser des Handys.
- Die Spracherkennung von Chrome schickt das Gesprochene an Google.
- Gespräche auf der Claude-Seite gehen an Anthropic und laufen über das eigene Konto.
- Wer die Browserdaten von Chrome löscht, löscht auch den Fortschritt. Unter **Einstellungen → Sicherung**
  kann man ihn vorher als Datei speichern.

## Für die Entwicklung

Kein Build-Schritt: `index.html` lädt ES-Module aus `js/`, Inhalte stehen in `data/`.

```bash
npm install
npm test               # Logik- und Oberflächentests (Playwright muss installiert sein)
npm run build:partner  # Claude-Seite nach dist/partner.html bündeln
python3 -m http.server # lokal ausprobieren: http://localhost:8000
```

| Wo | Was |
|---|---|
| `js/level.js`, `data/placement.js` | Stufen: Einstufung, passende Inhalte und Aufgaben, Mitwachsen |
| `js/ui/difficulty.js` | Seite „Schwierigkeit“, Nachfrage nach dem Üben |
| `js/ui/lou.js`, `js/ui/lake.js` | Lou und der See unter jeder Aufgabe |
| `js/ui/art.js`, `js/ui/motifs.js` | Seeszene, Personen, Bilder der Themen |
| `js/ui/finale.js` | Abschluss einer Übung |
| `js/ui/motion.js` | Seitenwechsel, Konfetti, ruhiger Übungsbildschirm |
| `js/ui/follow.js` | Wörter leuchten beim Vorlesen mit |
| `js/ui/stage.js` | Gesprächsbühne auf der Claude-Seite |

**So wachsen die Stufen:** Gezählt werden freie Antworten im ersten Versuch ohne Tipp. 8, 10, 12 oder 15 gute aus den
letzten Versuchen heben die Stufe (je höher, desto mehr), 6 Fehler in den letzten 10 senken sie. Was sich je Stufe
ändert, steht in `REVIEW_KINDS`, `strictness` und `STEP_TEXT`.

Gestaltungsregeln stehen in `GESTALTUNG.md`.

Neue oder geänderte englische Texte brauchen neue Aufnahmen, sonst liest sie die Handystimme vor:
`tools/audio/list.mjs` schreibt die Texte, `tools/audio/make_audio.py` vertont sie (Anleitung in der Datei),
`node tools/audio/list.mjs --index` aktualisiert `data/clips.js`.

Die Claude-Seite (`js/partner`) wird als Artifact auf claude.ai veröffentlicht, mit den Fähigkeiten `sample` und
`speech`. Ihre Adresse steht in `js/bridge.js`.

## Verwendete Werke

- Stimme: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0, erzeugt mit [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)
- Schrift: Parkinsans (SIL OFL, Lizenz in `fonts/`)
- Gestaltungsregeln angeregt durch [unslop](https://github.com/heydamir/unslop) von Damir Sokolovsky (CC BY 4.0)
  und [unslop-ui](https://github.com/felipebasurto/unslop-ui) (MIT)
