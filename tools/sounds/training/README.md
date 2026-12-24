# Training des Notennetzes

Arbeitsskripte, mit denen `lautmodell/noten.bin` und `data/sound-limits.js` entstanden sind. Die App braucht sie nicht.
Sie laufen in einem Arbeitsordner mit diesen Daten:

- `so/x/`: [speechocean762](https://github.com/jimbozhang/speechocean762), 5000 Sätze von Englischlernenden, Laut für Laut von Fachleuten benotet (CC BY 4.0)
- `kws/`: das Lautmodell aus `lautmodell/README.md`, dazu `en.phone`
- `human/x/`: Speech Commands (Google, CC BY 4.0), einzelne Wörter und Störgeräusche
- `dev/`, `de/`: deutsche Piper-Stimmen (Karlsson, Kerstin; zum Prüfen Eva, Ramona, Thorsten)
- `sent.json`, `sent2.json`: Sätze der App

Reihenfolge:

1. `learner_features.py`: Merkmale der Lernenden
2. `kokoro_sentences.py`, `kokoro_th.py` (mehr Sätze mit th), `kokoro_features.py`: App-Sätze mit englischen Stimmen, richtig und mit eingebauten deutschen Fehlern
3. `german_voices.py teil teile name`: App-Sätze mit deutschen Stimmen, je Lauf andere Fehler (Namen `ge` und `gh` zum Trainieren, `gd` zum Prüfen)
4. `wrong_words.py`: Sätze, in denen ein Wort fehlt oder ein anderes gesagt wurde
5. `llrall.py`: Vorsprung vor dem typischen Fehler
6. `fit.py`, `savenet.py`: Netz trainieren und packen
7. `measure_sentences.mjs`, `limits.mjs`: ganze Sätze mit dem Code der App messen, danach Grenzwerte wählen
