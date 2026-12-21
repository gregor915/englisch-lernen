# Gestaltung: Bilderbuch vom See

**Versprechen:** Jeden Tag zehn Minuten, und du hast Englisch laut gesprochen.

**Leitbild:** Licht am See. Licht wandert beim Vorlesen durch den Satz, leuchtet bei jedem getroffenen Wort auf und bleibt als Laterne stehen, wenn etwas geschafft ist. Jeder Übungstag zündet eine Laterne an, das Wochenziel den Leuchtturm.

## Farben

Kontrast nach WCAG, Text mindestens 4,5, Flächen und Symbole mindestens 3. Karten liegen auf dem Hintergrund (`--bg` `#eef4f8` / `#0d1820`, `--card` `#ffffff` / `#172631`).

| Farbe | Hell | Dunkel | Aufgabe | Kontrast zum Hintergrund (hell / dunkel) |
|---|---|---|---|---|
| Seeblau | `#1f5f8b` | `#8cc3e6` | alles zum Antippen | 6,2 / 9,5 |
| Kirschrot | `#c8323c` | `#d9434d` | Bedienung: nur das Mikrofon | 4,8 / 4,2 (nur Fläche) |
| Tanne | `#256a4d` | `#7fd0a5` | geschafft, richtig | 5,8 / 9,8 |
| Tinte | `#1b2a35` | `#e9eff2` | Text | 13,2 / 15,5 |
| Laternengelb | `#ffcf3f` | `#ffcf3f` | leuchtet, nie Textfarbe | Rand trägt die Form |
| Wortlicht | `#ffe08a` | `#6e5a22` | Fläche hinter dem gesprochenen Wort | Tinte darauf 11,4 / 5,7 |

## Bewegung

Bewegung zeigt immer, was gerade passiert. Reiner Schmuck bewegt sich nur in der Seeszene.

| Wann | Was sich bewegt |
|---|---|
| Seitenwechsel | Das angetippte Bild wächst in die neue Seite, zurück geht es denselben Weg |
| Vorlesen | Wort für Wort leuchtet auf, die Figur bewegt den Mund |
| Sprechen | Erkannte Wörter leuchten sofort auf |
| Richtig | Lichtfunken und ein kurzes Vibrieren |
| Gespräch | Die Bühne zeigt: hört zu, überlegt, spricht, du bist dran |

- Beim Üben sind Kopf und Leiste weg, es gibt nur die Aufgabe.
- Mit „Animationen entfernen“ auf dem Handy bewegt sich nichts, alles andere bleibt gleich.

## Schrift

- **Averia Serif Libre** (SIL OFL): Überschriften und alles Englische.
- **Atkinson Hyperlegible** (SIL OFL, Null ohne Schrägstrich): alles Deutsche.

## Ton

| So klingt die App | Ja | Nein |
|---|---|---|
| ermutigend | „Fast! Hör nochmal.“ | „Falsch.“ |
| klar | „Noch 3, dann geht der Leuchtturm an.“ | „0 von 4 Tagen geschafft“ |
| ruhig | „13 Tage in den letzten 12 Wochen. Jeder leuchtet.“ | „Du verlierst deine Serie!“ |

## App-Symbol

Leuchtturm vor einer leuchtenden Sprechblase, ohne Schrift, erkennbar ab 32 Pixeln. Erzeugt mit `node tools/make-icons.mjs`.

## Neue Bereiche

Jede Wortgruppe und jedes Thema braucht ein eigenes Bild in `js/ui/motifs.js`. Leere Seiten zeigen ein Bild, einen Satz dazu und einen Knopf zum Anfangen.
