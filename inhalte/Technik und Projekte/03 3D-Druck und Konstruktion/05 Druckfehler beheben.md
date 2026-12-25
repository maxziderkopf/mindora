---
beschreibung: Sechs typische Fehler und was sie dir verraten
---
# Alles beginnt mit der ersten Schicht
Die meisten misslungenen Drucke scheitern in den ersten fünf Minuten. Entscheidend ist der Abstand zwischen Düse und Bett:

~~~zeichnung Die erste Schicht im Querschnitt
<svg viewBox="0 0 360 122" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="#4d5866"><rect x="10" y="76" width="102" height="9"/><rect x="129" y="76" width="102" height="9"/><rect x="248" y="76" width="102" height="9"/></g>
<g fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"><circle cx="35" cy="64" r="11"/><circle cx="61" cy="64" r="11"/><circle cx="87" cy="64" r="11"/></g>
<g fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"><rect x="131" y="60" width="25" height="16" rx="6"/><rect x="156" y="60" width="25" height="16" rx="6"/><rect x="181" y="60" width="25" height="16" rx="6"/><rect x="206" y="60" width="23" height="16" rx="6"/></g>
<g fill="#c07327" stroke="#1a1a1a" stroke-width="1.2"><rect x="250" y="70" width="98" height="6" rx="2"/><path d="M272 70 l 4 -10 l 4 10 z M298 70 l 4 -10 l 4 10 z M324 70 l 4 -10 l 4 10 z"/></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><g font-weight="700"><text x="61" y="22">zu hoch</text><text x="180" y="22">richtig</text><text x="299" y="22">zu tief</text></g><g font-size="12"><text x="61" y="104">haftet kaum</text><text x="180" y="104">Linien berühren sich</text><text x="299" y="104">quetscht hoch</text></g></g>
</svg>
~~~

Haftet es trotz richtigem Abstand nicht, ist das Bett meist **fettig**. Wisch es mit Isopropanol ab und fass die Fläche danach nicht mehr an.

# Die Ecken heben sich ab
**Warping** entsteht, weil Plastik beim Abkühlen schrumpft. Die oberen Schichten ziehen dann die Ecken hoch.

- Bett sauber und warm genug
- Zugluft vermeiden, Gehäuse schließen
- **Brim** einschalten
- Große flache Teile mit scharfen Ecken abrunden

# Feine Fäden überall
**Stringing** sieht aus wie Spinnweben. Der Reihe nach prüfen: Ist das Filament **trocken**? Ist die Düse zu **heiß**? Zieht der Drucker den Faden beim Fahren zurück (**Retraction**)?

# Das Teil ist verrutscht
Liegen alle Schichten ab einer Stelle ein Stück daneben, nennt man das **Schichtversatz**. Entweder ist ein **Riemen** locker, oder die Düse ist gegen eine hochgebogene Ecke gestoßen.

# Lücken in den Wänden
Kommt zu wenig Plastik heraus, heißt das **Unterextrusion**. Mögliche Ursachen: verstopfte Düse, zu kalt, zu schnell, oder die Rolle klemmt.

# Spaghetti statt Teil
Ein wirres Knäuel heißt: Das Teil hat sich **gelöst**, oder die Düse druckt ins Leere. Also Haftung verbessern oder Stützen einschalten.

# So findest du jeden Fehler
1. **Genau hinschauen**: Ab welcher Höhe beginnt es? Nur an einer Seite?
2. **Eine** Vermutung aufstellen.
3. **Eine** Sache ändern.
4. Mit einem **kleinen** Testteil prüfen.
5. Ergebnis aufschreiben.

> Tipp: Fotografiere jeden Fehldruck und notiere die Einstellungen. Nach zehn Fotos erkennst du Muster, für die andere stundenlang suchen.

# Sicher bleiben
Die Düse ist über 200 Grad heiß, das Bett manchmal über 100. Lass den Drucker nicht unbeaufsichtigt laufen. Stell ihn nicht neben dein Bett, sondern in einen Raum, den du gut **lüften** kannst: Beim Schmelzen entstehen winzige Partikel, bei ABS und ASA mehr als bei PLA.

= Zusammenfassung
- Erste Schicht: Linien sollen sich berühren und flach gedrückt sein
- Haftet nichts: Bett entfetten
- Warping: Wärme halten, Brim
- Fäden: trocknen, kühler, Retraction
- Immer nur eine Sache ändern

+ Ausführlich: Quellen
Prusa Knowledge Base: erste Schicht, Warping, Schichtversatz, Trocknen von Filament.
DGUV: Aufstellen von 3D-Druckern in gut belüfteten Räumen.
Eine Studie des Georgia Institute of Technology rät: gut lüften, Abstand halten, Düse nicht heißer als nötig.

```fragen
[
  { "frage": "Die Linien der ersten Schicht liegen einzeln nebeneinander und haften kaum. Was ist los?", "richtig": "Die Düse ist zu hoch.", "falsch": ["Die Düse ist zu tief.", "Das Bett ist zu heiß.", "Die Wand ist zu dick."], "erklaerung": "Die Linien werden nicht genug angedrückt. Verringere den Abstand." },
  { "frage": "Der Abstand stimmt, trotzdem haftet nichts. Was machst du zuerst?", "richtig": "das Bett mit Isopropanol putzen", "falsch": ["eine andere Farbe einlegen", "die Füllung stark erhöhen", "einen neuen Drucker kaufen"], "erklaerung": "Fett von den Fingern ist die häufigste Ursache." },
  { "frage": "Warum heben sich beim Warping die Ecken?", "richtig": "Das Plastik schrumpft beim Abkühlen.", "falsch": ["Das Plastik dehnt sich beim Abkühlen.", "Die Düse zieht die Ecken nach oben.", "Der Lüfter bläst Luft unter das Teil."], "erklaerung": "Die oberen Schichten ziehen sich zusammen und reißen die Ecken hoch." },
  { "frage": "Was hilft gegen Warping?", "richtig": ["Brim einschalten", "Zugluft vermeiden"], "falsch": ["Fenster weit öffnen", "das Bett kälter stellen"], "erklaerung": "Alles, was Wärme hält und die Ecken festhält, hilft." },
  { "frage": "Ab der Hälfte ist dein Teil um einen Zentimeter verschoben. Woran liegt das am ehesten?", "richtig": "Ein Riemen ist locker.", "falsch": ["Das Filament ist zu alt.", "Die Schichthöhe ist zu klein.", "Der Raum ist zu dunkel."], "erklaerung": "Oder die Düse ist irgendwo angestoßen. Das nennt man Schichtversatz." },
  { "frage": "Welcher Fehler sieht aus wie Spinnweben?", "richtig": "Stringing", "falsch": ["Warping", "Schichtversatz", "Elefantenfuß"], "erklaerung": "Häufige Ursachen: feuchtes Filament oder eine zu heiße Düse." },
  { "frage": "Bring die Fehlersuche in die richtige Reihenfolge.", "reihenfolge": ["genau hinschauen", "eine Vermutung aufstellen", "eine Sache ändern", "kleines Testteil drucken", "Ergebnis aufschreiben"], "erklaerung": "Änderst du mehrere Dinge auf einmal, weißt du nicht, was geholfen hat." },
  { "frage": "Am besten änderst du gleich drei Einstellungen auf einmal, das spart Zeit.", "wahr": false, "erklaerung": "Dann weißt du am Ende nicht, welche davon geholfen oder geschadet hat." },
  { "frage": "In den Wänden sind Lücken, es kommt zu wenig Plastik. Wie heißt der Fehler?", "richtig": "Unterextrusion", "falsch": ["Überhang", "Retraction", "Skalierung"], "erklaerung": "Prüfe: Düse verstopft, zu kalt, zu schnell, Rolle klemmt?" }
]
```

```karten
Erste Schicht richtig :: Linien leicht flach gedrückt, berühren sich
Warping :: Ecken heben sich ab\nPutzen, warm halten, Brim
Stringing :: feine Fäden\nFilament trocknen, kühler drucken, Retraction prüfen
Schichtversatz :: Riemen locker oder Düse angestoßen
Unterextrusion :: zu wenig Plastik\nDüse verstopft, zu kalt, zu schnell
Goldene Regel bei Fehlern :: immer nur eine Sache ändern, dann testen
```
