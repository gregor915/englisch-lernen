# Gestaltung: Bilderbuch vom See

**Versprechen:** Jeden Tag zehn Minuten, und du hast Englisch laut gesprochen.

**Leitbild:** Licht am See. Jeder Übungstag zündet eine Laterne an, das Wochenziel den Leuchtturm. Auch Lektionen und Meilensteine sind Laternen: dunkel heißt offen, hell heißt geschafft.

## Farben

Kontrast nach WCAG, Text mindestens 4,5, Flächen und Symbole mindestens 3.

| Farbe | Hell | Dunkel | Aufgabe | Kontrast zum Hintergrund (hell / dunkel) |
|---|---|---|---|---|
| Seeblau | `#1f5f8b` | `#8cc3e6` | alles zum Antippen | 6,8 / 8,9 |
| Kirschrot | `#c8323c` | `#d9434d` | Bedienung: nur das Mikrofon | 5,3 / 3,9 (nur Fläche) |
| Tanne | `#2a7354` | `#7fd0a5` | geschafft, richtig | 5,7 / 9,3 |
| Tinte | `#1b2a35` | `#e9eff2` | Text | 14,7 / 14,6 |
| Laternengelb | `#ffcf3f` | `#ffcf3f` | leuchtet, nie Textfarbe | Rand trägt die Form |

## Schrift

- **Averia Serif Libre** (SIL OFL): Überschriften und alles Englische.
- **Atkinson Hyperlegible** (SIL OFL, Null ohne Schrägstrich): alles Deutsche.

## Ton

| So klingt die App | Ja | Nein |
|---|---|---|
| ermutigend | „Fast! Hör nochmal.“ | „Falsch.“ |
| klar | „Noch 3, dann geht der Leuchtturm an.“ | „0 von 4 Tagen geschafft“ |
| ruhig | „Schön, dass du da bist!“ | „Du verlierst deine Serie!“ |

## App-Symbol

Leuchtturm vor einer leuchtenden Sprechblase, ohne Schrift, erkennbar ab 32 Pixeln. Erzeugt mit `node tools/make-icons.mjs`.

## Neue Bereiche

Jede Wortgruppe und jedes Thema braucht ein eigenes Bild in `js/ui/motifs.js`. Leere Seiten zeigen ein Bild, einen Satz dazu und einen Knopf zum Anfangen.
