# Englisch sprechen

Eine Web-App zum Englisch-Sprechen für Android (Chrome): amerikanisches Englisch für Gespräche mit
Enkeln, Familie und im Alltag. Fast alles wird laut gesprochen. Durch die App
schwimmt Lou, ein Eistaucher aus Michigan. Jeder Übungstag lässt eine Boje auf Lous See leuchten, das
Wochenziel den Leuchtturm.

- **Gespräche in der App:** 12 schwierige Situationen mit je fünf Stufen, vom Umtausch bis zum verpassten Flug. Das
  Mikrofon geht von selbst auf, es zählt der Sinn der Antwort, nicht der Wortlaut. Läuft ohne Konto
- **Übungsformen, die mit dem Können wechseln:** Sätze umbauen, reagieren, selbst fragen, weitersagen, umschreiben, frei erzählen
- **Wochenthema** und jeden Monat ein **Prüfgespräch** mit einer unbekannten Situation
- **Dein Himmel:** Jeder geübte Satz ist ein Stern, jedes Thema ein Sternbild. Dazu Verlauf je Bereich und Meilensteine
- **Offline:** Nach dem ersten Öffnen startet die App auch ohne Netz (die Spracherkennung braucht Internet)
- **Außerdem zum Sprechen:** 388 Sätze nach Thema, 34 Rollenspiele, freies Plaudern, 12 Geschichten zum Vorlesen
- **Aussprache prüfen:** Beim Nachsprechen und nach jeder gelösten Sprechaufgabe zeigt die App Wort für Wort, was ankam, was
  fehlte und welcher Laut noch nicht passt. Dazu 48 kurze Wortgruppen für einzelne Laute
- **Vokabeln:** 697 Wörter in 24 Gruppen
- **Grammatik:** 26 kurze Lektionen
- **Natürliche Stimme:** alle festen Sätze und Wörter sind vertont
- **Schwierigkeit in fünf Stufen** für Sprechen, Hören, Wörter und Grammatik. Sie wächst beim Üben mit, lässt sich
  jederzeit selbst ändern oder festhalten. Mit der Stufe ändern sich Sätze, Aufgaben, Hilfen, Tempo und Gespräche
- **Einstufung:** 16 Aufgaben in etwa 4 Minuten finden die passende Startstufe
- **Mitleuchten:** Beim Vorlesen und beim Sprechen leuchtet Wort für Wort auf
- **Schwerpunkte** selbst einstellen, tägliche Runde von etwa 12 Minuten, kurze Runde von 5, Erinnerung über den Kalender, Wochenziel ohne Streak-Druck

## Einrichten auf dem Handy

1. Die Adresse der App in **Chrome** öffnen.
2. Menü **⋮ → „Zum Startbildschirm hinzufügen“**. Danach startet sie wie eine normale App.
3. Der kurzen Einrichtung folgen und das **Mikrofon erlauben**.

## Gespräche mit Claude

Alles zum Üben funktioniert ohne Konto. Für freie Gespräche, „Wie sag ich …?“, neue Sätze und einfachere
Erklärungen öffnet die App eine eigene Seite auf claude.ai. Sie läuft über das **Claude-Konto der Person, die sie
öffnet**. Ein kostenloses reicht (mit Nutzungslimit), ein Schlüssel ist nicht nötig. Was man sich dort merkt, kommt mit
einem Tipp zurück in die App. Unter **Frei reden** steht, wie man den Sprachmodus der Claude-App als Gesprächspartner
einrichtet und die Verbesserungen danach übernimmt.

## Datenschutz

- Fortschritt und Einstellungen liegen nur im Browser des Handys.
- Die Spracherkennung von Chrome schickt das Gesprochene an Google.
- Die Ausspracheprüfung läuft ganz auf dem Gerät. Der Ton wird weder verschickt noch gespeichert.
- Gespräche auf der Claude-Seite gehen an Anthropic und laufen über das eigene Konto.
- Wer die Browserdaten von Chrome löscht, löscht auch den Fortschritt. Unter **Einstellungen → Sicherung**
  kann man ihn vorher als Datei speichern.

## Für die Entwicklung

`index.html` lädt ES-Module aus `js/`, Inhalte stehen in `data/`. Vor jedem Hochladen `npm run build:sw` ausführen, sonst
bleibt auf den Handys die alte Fassung (ein Test prüft das).

```bash
npm install
npm test               # Logik- und Oberflächentests (Playwright muss installiert sein)
npm run build:sw       # Liste und Stempel für den Offline-Betrieb (sw.js)
npm run build:partner  # Claude-Seite nach dist/partner.html bündeln
python3 -m http.server # lokal ausprobieren: http://localhost:8000
```

| Wo | Was |
|---|---|
| `js/level.js`, `data/placement.js` | Stufen: Einstufung, passende Inhalte und Aufgaben, Mitwachsen |
| `js/ui/difficulty.js` | Seite „Schwierigkeit“, Nachfrage nach dem Üben |
| `js/plan.js`, `js/coach.js` | Tagesrunde, Wahl der Übungsform nach Können |
| `js/scenes.js`, `js/dialogue.js`, `data/scenes/` | Situationen: Wochenthema, Stufen, Drehbücher (Format steht in `js/dialogue.js`) |
| `js/ideas.js`, `js/judge.js` | Versteht freie Antworten nach dem Sinn |
| `js/ui/talk.js`, `js/ui/scenes.js` | Gespräch führen, Übersicht, Prüfgespräch |
| `js/sky.js`, `js/ui/sky.js`, `data/figures.js` | Dein Himmel |
| `js/ui/growth.js` | Zuwachs nach der Runde, Verlauf, Festigkeit eines Satzes |
| `js/ui/lou.js`, `js/ui/lake.js` | Lou und der See unter jeder Aufgabe |
| `js/ui/art.js`, `js/ui/motifs.js` | Seeszene, Personen, Bilder der Themen |
| `js/sounds/`, `js/ui/sounds.js`, `data/sounds.js`, `lautmodell/` | Ausspracheprüfung: aufnehmen, messen, urteilen (siehe unten) |
| `js/ui/finale.js` | Abschluss einer Übung |
| `js/ui/motion.js` | Seitenwechsel, Konfetti, ruhiger Übungsbildschirm |
| `js/ui/follow.js` | Wörter leuchten beim Vorlesen mit |
| `js/ui/stage.js` | Gesprächsbühne auf der Claude-Seite |

**So wachsen die Stufen:** Jeder Bereich hat einen feinen Wert von 1 bis 5. Jede Antwort verschiebt ihn, je nachdem, wie
schwer die Aufgabe war: Leichtes zu können hebt kaum, Schweres deutlich, mit Tipp zählt es halb. Die Aufgaben werden so
gewählt, dass etwa acht von zehn klappen. Die sichtbare Stufe wechselt erst, wenn der Wert klar darüber oder darunter liegt.

Neue Drehbücher prüfen `tests/unit/coach.test.mjs` und `tests/unit/answers.test.mjs`; dort stehen auch einfache und
fehlerhafte Antworten, die verstanden werden müssen.

Gestaltungsregeln stehen in `GESTALTUNG.md`.

Neue oder geänderte englische Texte brauchen neue Aufnahmen, sonst liest sie die Handystimme vor:
`tools/audio/list.mjs` schreibt die Texte, `tools/audio/make_audio.py` vertont sie (Anleitung in der Datei),
`node tools/audio/list.mjs --index` aktualisiert `data/clips.js`.

Die Claude-Seite (`js/partner`) wird als Artifact auf claude.ai veröffentlicht, mit den Fähigkeiten `sample` und
`speech`. Ihre Adresse steht in `js/bridge.js`.

## Verwendete Werke

- Stimme: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0, erzeugt mit [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)
- Lautmodell: icefall-kws-zipformer-zh-en-3M aus [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/kws-models) (Apache-2.0 laut Modellkarte), ausgeführt mit [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) (MIT)
- Trainingsdaten der Satzprüfung: [speechocean762](https://github.com/jimbozhang/speechocean762) (CC BY 4.0), Speech Commands (Google, CC BY 4.0),
  deutsche [Piper](https://github.com/rhasspy/piper)-Stimmen Karlsson (M-AILABS) und Kerstin (CC0)
- Aussprachewörterbuch: aus dem Lautmodell-Paket (`en.phone`), ergänzt in `tools/sounds/words.py`
- Schrift: Parkinsans (SIL OFL, Lizenz in `fonts/`)
- Gestaltungsregeln angeregt durch [unslop](https://github.com/heydamir/unslop) von Damir Sokolovsky (CC BY 4.0)
  und [unslop-ui](https://github.com/felipebasurto/unslop-ui) (MIT)

### Ausspracheprüfung

Ein kleines Lautmodell (`lautmodell/`) vergleicht, ob das Gesagte besser zur richtigen Lautfolge passt oder zu einem typischen
deutschen Fehler, etwa „sink“ statt „think“. Die Grenzwerte in `data/sounds.js` erzeugt `tools/sounds/`:

1. `speak.py` lässt acht Computerstimmen jede Wortgruppe aus `phrases.txt` richtig und falsch sprechen.
2. `export.py` und `measure.mjs` messen alles mit dem Code der App, sauber und mit Raumhall und Rauschen.
3. `thresholds.mjs` legt die Grenzwerte fest und wirft Prüfungen heraus, die nicht klar trennen.

Stand der Wortgruppen: Bei fremden Computerstimmen 1 von 520 Fehlalarm, 255 von 260 Fehlern erkannt. Bei 225 richtig gesprochenen Einzelwörtern
echter Menschen (Speech Commands, Google, CC BY 4.0) lagen 12 falsch.

**Ganze Sätze** (`js/sounds/assess.js`): Ein Wörterbuch liefert die Laute zu jedem Text, das Lautmodell sucht sie im Ton, ein kleines
Netz (`noten.bin`) benotet jeden Laut. Zwei Gegenproben kommen dazu: gegen den typischen deutschen Fehler und gegen den Laut, der
stattdessen zu hören war. Trainiert wurde es mit Aufnahmen echter Lernender und mit Computerstimmen, die deutsche Fehler machen
(`tools/sounds/training/`).

Gemessen mit Stimmen, die im Training nicht vorkamen:

| | |
|---|---|
| Richtig gesprochene Wörter, zu Unrecht markiert | 2 % (englische Computerstimmen), 6 % (einzelne Wörter echter Menschen) |
| Fehlende Wörter erkannt | 92 % |
| Falsche Wörter erkannt | 89 % |
| Ganz anderer Satz erkannt | 90 % |
| Eingebaute deutsche Lautfehler in Sätzen gefunden | 64 %, davon die meisten mit Namen |
| „s“ oder „t“ statt th in kurzen Wortgruppen erkannt | 28 von 28 |

Betonung und Satzmelodie werden nicht beurteilt: Im Test fand das Modell nur 6 % der falsch betonten Wörter.
