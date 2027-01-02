# Mindora – eigener Stoff

Hier liegt alles, was in der App gelernt wird. Neuen Stoff bringt Claude hier hinein, wenn Max in
einem Chat **/mindora** schreibt. Aus diesem Ordner baut `npm run inhalte` die Fächer der App
(läuft auch automatisch vor `dev`, `test` und `build`). Nach dem Push installiert die App neue
Inhalte von selbst, aktualisiert geänderte und entfernt gelöschte.

## Aufbau

```
inhalte/
  Biologie/                  ← Fach
    thema.json               ← Name, Symbol, Farbe des Fachs (optional)
    01 Genetik/              ← Klausurthema (immer ein Ordner)
      01 DNA.md              ← Kapitel: Lektion + Fragen + Karten + Aufgaben
      02 Vererbung.md
      _seiten/               ← Originalseiten als JPG, PNG, WebP oder PDF (nur auf diesem PC)
        01 Arbeitsblatt DNA.jpg
        02 Buch S. 84.jpg
      seiten.json            ← wird von `npm run seiten` erzeugt, nicht von Hand ändern
```

- Immer **Fach → Klausurthema → Kapitel**. Max legt ein Klausurthema nach der Klausur in der App ins
  Archiv. Neuer Stoff kommt deshalb in ein neues Klausurthema, nicht in ein abgeschlossenes.

- Die **Nummer vorne** legt nur die Reihenfolge fest und wird nicht angezeigt.
- Ordner und Dateien, die mit `_` oder `.` beginnen, werden ignoriert (z. B. `_quellen/`).
- **Umbenennen setzt den Lernstand zurück.** Die IDs entstehen aus Ordner-, Datei-, Frage- und
  Kartentexten. Neues darf jederzeit dazukommen, auch mittendrin. Wird eine Frage umformuliert,
  beginnt nur diese Frage neu.
- Ein Fach oder Klausurthema löschen = Ordner löschen. Auf dem Handy verschwindet es dann samt Lernstand.

### thema.json

```json
{ "name": "Biologie", "icon": "leaf", "farbe": "#38bdf8", "beschreibung": "Zellbiologie und Genetik, Klasse 10", "sprache": "de-DE" }
```

Alles ist optional. `icon`: sigma, code, atom, languages, calculator, cpu, database, flask, globe,
book, brain, palette, music, landmark, leaf, heart, briefcase, dumbbell, binary, lightbulb, layers,
graduation, printer. `farbe`: die App ist blau gehalten, also am besten einen Blau- oder Türkiston. `sprache` gilt fürs Vorlesen (z. B. `en-GB` für ein Englisch-Thema). Deutsche und spanische Lektionen nimmt GitHub danach von selbst mit natürlichen Stimmen auf, andere Sprachen liest die Gerätestimme.

`"schule": false` bekommen Fächer, die nicht zur Schule gehören (z. B. Weltwissen). Der Schalter
„Nur Schulfächer“ auf der Startseite lässt sie beim Üben weg. Schulfächer brauchen die Angabe nicht.

## Originalseiten

Max will die Seiten, aus denen der Stoff kommt, in der App selbst lesen können.

1. Jede Seite als eigene Datei in `_seiten/` des Klausurthemas legen. Name: `Nummer Titel`, z. B.
   `03 Arbeitsblatt Reime.jpg`. Aus der Nummer entsteht die Reihenfolge, der Rest ist der Titel.
2. `npm run seiten` ausführen. Das verkleinert Fotos, entfernt Aufnahmeort und andere Zusatzdaten,
   legt alles nach `public/seiten/` und schreibt `seiten.json`. Seiten, die schon in `seiten.json` stehen, bleiben; neue bekommen die nächste freie Nummer.
3. Im Kopf jedes Kapitels angeben, welche Seiten dazugehören: `seiten: 1-3, 5` (gezählt wird die
   Position in `_seiten/`, ab 1). Ohne Angabe zeigt das Kapitel alle Seiten des Klausurthemas.

Das Repo ist öffentlich, und die Seiten sind **für alle lesbar**, auch mit dem Passwort der App. Deshalb:
- Vor dem Hineinlegen jede Seite ansehen: Namen, Noten, Adressen, Unterschriften und Gesichter vorher
  abschneiden oder schwärzen. Das gilt auch für die **Titel**.
- PDFs werden unverändert übernommen, samt Zusatzdaten wie dem Verfasser. Im Zweifel als Bild hineinlegen.
- `_seiten/` steht in `.gitignore` und wird **nie** hochgeladen (dort liegen die Originale samt Aufnahmeort).

## Ein Kapitel (`.md`)

```
---
titel: Die Zelle            (optional, sonst der Dateiname ohne Nummer)
beschreibung: Aufbau und Organellen
seiten: 1-2                 (optional: zugehörige Originalseiten)
---
# Überschrift
Normaler Absatz mit **fett**, `Code` und Formeln wie $E = mc^2$.

> Merke: Ein Merksatz.        (auch > Tipp: / > Achtung: / > Info:)

! Beispiel: Titel
Zeilen bis zur nächsten Leerzeile

+ Ausführlich: Titel
Aufklappbarer Zusatz bis zur nächsten Leerzeile

- Aufzählung
1. Schritt-für-Schritt

= Zusammenfassung
- Punkt
- Punkt

$$ f'(x) = 2x || Bildunterschrift $$

~~~python Bildunterschrift
print("Code")
~~~

~~~zeichnung Bildunterschrift
<svg viewBox="0 0 200 100">…</svg>
~~~

[grafik:function-plot fn="x^2" tangent=true]
```

Interaktive Grafiken: `function-plot`, `riemann`, `unit-circle`, `vector-add`, `matrix-transform`,
`dice-sim`, `probability-tree`, `sort-viz`, `binary-search`, `stack-queue`, `sql-join`,
`binary-bits`, `projectile`, `incline`, `circuit`, `tense-timeline` (Beispiele in `src/visuals/index.tsx`).

Unter die Lektion kommen beliebig viele Sonderblöcke. Sie erscheinen nicht im Lesetext.

### Fragen (Quiz, Prüfung, Fehlerkiste)

````
```fragen
[
  { "frage": "Wo liegt die DNA?", "richtig": "im Zellkern", "falsch": ["im Ribosom", "in der Zellwand", "im Golgi-Apparat"], "erklaerung": "…" },
  { "frage": "Welche gehören zur Pflanzenzelle?", "richtig": ["Zellwand", "Chloroplast"], "falsch": ["Geißel", "Zentriol"] },
  { "frage": "Mitochondrien betreiben Fotosynthese.", "wahr": false, "erklaerung": "Das tun die Chloroplasten." },
  { "frage": "Wie heißt das Kraftwerk der Zelle?", "antwort": ["Mitochondrium", "Mitochondrien"] },
  { "frage": "Berechne 3·4 + 2.", "antwort": "14", "modus": "zahl", "toleranz": 0.01 },
  { "frage": "Leite ab: f(x) = x^3", "antwort": "3x^2", "modus": "term" },
  { "frage": "Übersetze: Hungersnot", "antwort": "famine", "modus": "vokabel" },
  { "frage": "Was gibt der Code aus?", "code": "print(2 ** 3)", "sprache": "python", "richtig": "8", "falsch": ["6", "9", "23"] },
  { "frage": "Welche Zeile ist falsch?", "zeilen": ["int a = 1;", "int b = a +;", "return b;"], "fehlerzeile": 2, "sprache": "cpp" },
  { "frage": "Bring die Schritte in die richtige Reihenfolge.", "reihenfolge": ["Teig kneten", "gehen lassen", "backen"] }
]
```
````

- `richtig` + `falsch`: Auswahl (die Reihenfolge wird gemischt; mehrere richtige = Mehrfachauswahl)
- `wahr`: richtig/falsch-Aussage
- `antwort`: Eingabe. `modus`: `text` (Tippfehler werden verziehen), `zahl`, `term` (Mathe-Ausdruck),
  `vokabel` (Füllwörter wie to/sth/algo/a alguien dürfen fehlen, Artikel nicht; bei `el invitado/la invitada`
  reicht eine Form)
- `zeilen` + `fehlerzeile` (ab 1 gezählt): die fehlerhafte Zeile antippen
- `reihenfolge`: die Zeilen in richtiger Reihenfolge angeben, die App mischt sie
- optional überall: `erklaerung`, `schwierigkeit` (1–3), `code` + `sprache`

### Karteikarten

````
```karten
Was ist ein Organell? :: Ein abgegrenzter Funktionsraum in der Zelle
Mehrzeilig geht mit \n :: Erste Zeile\nZweite Zeile
// Zeilen mit // sind Kommentare
```
````

### Vokabeln

````
```vokabeln en
famine :: Hungersnot
to assess sth :: etw. beurteilen
shortage (of) :: Mangel, Knappheit (an) :: Hinweis auf der Kartenrückseite
```
````

Sprache hinter `vokabeln`: `en`, `es`, `fr`, `it`, `la`. Je Wort entstehen Karten in beide
Richtungen, eine Auswahlfrage (Fremdwort → Deutsch) und eine Schreibfrage (Deutsch → Fremdwort,
faire Vokabel-Bewertung). Die deutsche Seite ist immer die **ganze Zeile** aus dem Buch.

**Nur die schwarz (fett) gedruckten Wörter aufnehmen**, mehr muss Max nicht lernen. Blaue Beispielsätze und
graue Zusätze (Wortfamilie, Englisch) bleiben ganz draußen: nicht in `fragen`, nicht auf den Karten und nicht in
der Lektion, die er unterwegs hört. Die Lektion besteht aus Wortlisten nach Themen, dazu höchstens kurze Tipps zu
diesen Wörtern (Artikel, Verwechslungen). Kürzel wie (-ie-) oder (f.) werden nicht vorgelesen, ein Tipp muss auch
ohne sie verständlich sein. Beispielsätze und Grammatik nur, wenn Max sie ausdrücklich will.

### Übungsaufgaben (mit Tipps und Rechenweg)

````
```aufgaben
[
  { "titel": "Gleichung", "aufgabe": "Löse 2x + 4 = 10.", "modus": "gleichung", "loesung": "x = 3", "tipps": ["Zieh erst 4 ab."], "rechenweg": ["2x = 6", "x = 3"] },
  { "aufgabe": "Leite f(x) = 3x^4 ab.", "modus": "term", "loesung": "12x^3" },
  { "aufgabe": "Wie viel sind 15 % von 80?", "modus": "zahl", "loesung": "12" },
  { "aufgabe": "Schreibe eine Funktion, die zwei Zahlen addiert.", "modus": "code", "sprache": "cpp", "musterloesung": "int add(int a, int b) {\n  return a + b;\n}", "erklaerung": "…" }
]
```
````

`modus`: `zahl`, `term`, `gleichung`, `text` oder `code` (eigene Lösung schreiben, mit Musterlösung
vergleichen, selbst bewerten).

## Prüfen

`npm run inhalte` meldet Fehler mit Datei und Grund. `npm test` prüft zusätzlich, dass jede Frage
mit ihrer eigenen Lösung richtig beantwortet wird und jede Aufgabe ihre Lösung akzeptiert.
