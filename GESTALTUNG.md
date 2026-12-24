# Gestaltung: Lous See

**Versprechen:** Jeden Tag gut zehn Minuten, und du hast Englisch laut gesprochen.

**Leitbild:** Alles spielt an einem See in Michigan. Oben ist Luft mit großen Sätzen, unten ist Wasser mit dem Mikrofon. Dazwischen schwimmt **Lou, ein Eistaucher**. Eistaucher leben auf diesen Seen und sind berühmt für ihre Stimme.

| Zeichen | Bedeutung |
|---|---|
| Wasserstand | Fortschritt: Kacheln und Bullaugen füllen sich |
| Fünf Becken | die Schwierigkeit; das nächste füllt sich, bis die Stufe geschafft ist |
| Boje | ein Übungstag, leuchtet rot |
| Leuchtturm | das Wochenziel |
| Welle vom Finger aus | Antippen und Seitenwechsel |
| Flaschenpost | ein Satz für den nächsten Anruf |
| Stern | ein Satz; je sicherer er sitzt, desto heller |
| Sternbild | ein Thema, 18 Figuren in `data/figures.js` |
| Fünf Punkte unter „Richtig.“ | so fest sitzt der Satz, dazu wann er wiederkommt |

## Lou

Gezeichnet in `js/ui/lou.js`, bewegt im CSS unter „Lou“. Stimmungen: `idle`, `talking`, `listening`, `thinking`, `happy`, `oops`. Lou zeigt immer, was gerade passiert, und erklärt nie mehr als einen Satz. Bei einem Fehler legt Lou nur den Kopf schief.

## Farben

Jeder Bereich hat eine Farbe. Kopf, Leiste, Übungsbildschirm und die Statusleiste des Handys nehmen sie an.

| Bereich | Hell | Welle | Dunkler Übungsbildschirm | Tinte darauf (hell / dunkel) |
|---|---|---|---|---|
| Heute | `#9fe0e6` | `#2bb3c0` | `#0f5262` | 11,3 / 7,8 |
| Sprechen | `#ff7f63` | `#e2492b` | `#7d2415` | 6,7 / 8,8 |
| Vokabeln | `#ffc531` | `#f2951c` | `#8a4600` | 10,5 / 6,4 |
| Grammatik | `#b9a3ff` | `#8264ec` | `#3d2a86` | 7,7 / 10,1 |
| Geschafft, Einstufung | `#6fd9aa` | `#21a377` | `#0f5a42` | 9,6 / 7,4 |

- **Rot** `#e3243b` gehört in der Bedienung nur dem Mikrofon (Weiß darauf 4,6).
- **Tinte** `#0d2127` ist Lous Gefieder und der Text. **See** `#0b4450`, **Tiefe** `#07252d`.
- Auf Farbflächen steht Text immer in Tinte, nie in Grau. Kontrast nach WCAG: Text mindestens 4,5, große Schrift und Symbole mindestens 3.

## Schrift

**Parkinsans** (SIL OFL), eine Familie für alles. Englisch steht fett und groß, Deutsch normal. Der englische Satz ist immer das Größte auf dem Bildschirm.

## Bewegung

| Wann | Was sich bewegt |
|---|---|
| Antippen | Ein Ring läuft vom Finger weg |
| Seitenwechsel | Die neue Seite öffnet sich als Kreis vom Finger aus, das angetippte Bild wandert mit |
| Vorlesen | Wort für Wort leuchtet auf, Lou bewegt den Schnabel |
| Zuhören | Lou reckt den Hals, das Mikrofon zeigt Balken |
| Richtig | Der See steigt grün an, Lou freut sich, kurzes Vibrieren. Konfetti nur beim Wochenziel |
| Ende der Runde | Neue Sterne steigen nacheinander auf, der Weg zur nächsten Stufe wächst um das Stück von heute |
| Neue Stufe | Eine dunkle Tafel springt auf, die Becken füllen sich nacheinander |
| Nur hören | Die Wörter liegen verdeckt da und tauchen auf, sobald sie gesagt sind |
| Nächste Aufgabe | Das Wasser läuft wieder ab |
| „Heute“ nach unten | Lou taucht mit bis zum Grund |
| Gespräch | Die Person zeigt: hört zu, überlegt, spricht, du bist dran |

- Endlos bewegt sich nur, was zum See gehört: Wellen, Bojen, Blasen, Fische, Wetter.
- Bewegt werden nur Position, Drehung, Größe und Deckkraft, damit es auf dem Handy flüssig bleibt.
- Mit „Animationen entfernen“ auf dem Handy steht alles still, alles andere bleibt gleich.

## Ton

| So klingt die App | Ja | Nein |
|---|---|---|
| sachlich, unter Erwachsenen | „Richtig.“ „Noch nicht ganz.“ | „Super!!“ „Mega!“ „Falsch.“ |
| klar | „3 von 4 Übungstagen diese Woche.“ | „0 von 4 Tagen geschafft“ |
| ohne Urteil | „Hören wird wieder etwas leichter.“ | „Du bist abgestiegen.“ |
| ruhig | „13 Tage in den letzten 12 Wochen.“ | „Du verlierst deine Serie!“ |

**Belohnung** zeigt immer echten Zuwachs: ein Satz, der jetzt sitzt, ein Stück Weg, ein Gespräch ohne Hilfe. Keine Punkte, keine Münzen, keine Serien. Wird etwas schwächer, steht es da, ohne Kommentar.

## App-Symbol

Lous Kopf über dem Wasser auf Gelb, ohne Schrift. Erzeugt mit `node tools/make-icons.mjs` aus derselben Zeichnung wie in der App.

## Neue Bereiche

Jede Wortgruppe und jedes Thema braucht ein eigenes Bild in `js/ui/motifs.js`. Leere Seiten zeigen ein Bild, einen Satz dazu und einen Knopf zum Anfangen.
