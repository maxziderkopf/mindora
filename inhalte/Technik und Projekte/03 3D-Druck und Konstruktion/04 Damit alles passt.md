---
beschreibung: Spiel, Passungen und warum gedruckte Löcher zu klein werden
---
# 10 passt nicht in 10
Du konstruierst einen Bolzen mit 10 Millimetern und ein Loch mit 10 Millimetern. Nach dem Druck geht nichts zusammen. Das ist kein Fehler des Druckers, sondern normal:

- Ein guter Hobby-Drucker trifft das Maß auf etwa **0,2 Millimeter** genau.
- **Löcher** werden meist etwas zu klein, weil das Plastik beim Abkühlen schrumpft und nach innen zieht. Manche neuen Drucker gleichen das von selbst aus, dann kann ein Loch auch etwas zu weit werden.
- Die **erste Schicht** wird breit gequetscht.

> Merke: Zwei Teile, die ineinander sollen, brauchen Luft dazwischen. Diese Luft heißt **Spiel**.

# So rechnest du mit Spiel
~~~zeichnung Bolzen im Loch, von oben gesehen
<svg viewBox="0 0 360 184" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="16" y="12" width="150" height="150" rx="8" fill="#c2c8d0"/><circle cx="91" cy="87" r="58" fill="#ffffff" stroke="#1a1a1a" stroke-width="2"/><circle cx="91" cy="87" r="46" fill="#4a7ebb"/>
<g stroke="#1a1a1a" stroke-width="1.8"><path d="M143 87 H 190" fill="none"/><path d="M45 87 H 137" stroke="#ffffff"/></g>
<g font-size="13" fill="#1a1a1a"><text x="91" y="80" text-anchor="middle" fill="#ffffff">10,0 mm</text><text x="196" y="84">Spiel je Seite:</text><text x="196" y="102" font-weight="700">0,2 mm</text><text x="196" y="40">Loch: 10,4 mm</text><text x="91" y="180" text-anchor="middle">Bolzen und Loch</text></g>
</svg>
~~~

! Beispiel: Welches Loch für den Bolzen?
Bolzen 10,0 mm, auf jeder Seite 0,2 mm Spiel
Loch: 10,0 + 0,2 + 0,2 = 10,4 mm

# Faustwerte zum Anfangen
Gemeint ist der Unterschied zwischen Loch und Bolzen, also beide Seiten zusammen:

- **Presst sich fest**: 0 bis 0,1 Millimeter, oft mit Nacharbeit
- **Lässt sich stecken**: 0,2 bis 0,3 Millimeter
- **Bewegt sich frei**: 0,4 bis 0,5 Millimeter

Solche Werte stehen in vielen Leitfäden, und sie unterscheiden sich etwas. Jeder Drucker und jedes Filament ist anders. Darum kommt jetzt der wichtigste Trick.

# Erst testen, dann groß drucken
1. Konstruiere ein flaches Plättchen mit fünf Löchern: 10,1 bis 10,5 Millimeter.
2. Drucke es zusammen mit einem Bolzen. Das dauert nur ein paar Minuten.
3. Probiere, welches Loch sich richtig anfühlt.
4. Schreib den Wert auf. Er gilt ab jetzt für **diesen Drucker und dieses Material**.

> Tipp: Drucke von einem großen Teil zuerst nur die Stelle, die passen muss. Das spart Stunden.

# Der Elefantenfuß
Die unterste Schicht wird auf das Bett gedrückt und quillt ein wenig heraus. Unten ist das Teil dann breiter, und Löcher sind dort enger. Setze an die untere Kante eine **Fase** von etwa 0,5 Millimetern, oder nutze den Ausgleich im Slicer.

# Richtig messen
Ein **Messschieber** kostet wenig und gehört zu jedem 3D-Drucker. Die großen Backen messen außen, die kleinen innen. Miss immer an **drei** Stellen und nimm den mittleren Wert.

! Beispiel: Alles ein bisschen zu klein
Ein Teil soll 80 mm lang sein, du misst 79,6 mm.
80 : 79,6 = 1,005. Skaliere es im Slicer auf 100,5 Prozent.
ABS und ASA schrumpfen deutlich mehr als PLA.

= Zusammenfassung
- Gleiche Maße passen nie ineinander, es braucht Spiel
- Löcher werden meist zu klein, die erste Schicht zu breit
- Stecken: 0,2 bis 0,3 mm, frei bewegen: 0,4 bis 0,5 mm
- Erst ein kleines Testteil drucken
- Fase gegen den Elefantenfuß

+ Ausführlich: Quellen
Prusa: Konstruieren für den 3D-Druck, Teile brauchen Spiel.
Leitfäden von Hochschulen zum FDM-Druck: 0,4 bis 0,5 Millimeter für bewegliche Teile.
Die Faustwerte sind Startpunkte und ersetzen keinen Test am eigenen Drucker.

```fragen
[
  { "frage": "Warum passt ein gedruckter 10-mm-Bolzen nicht in ein gedrucktes 10-mm-Loch?", "richtig": "Das Loch wird zu klein und es fehlt Spiel.", "falsch": ["Der Bolzen schrumpft und fällt gleich heraus.", "Der Drucker rundet alle Maße auf ganze Zahlen.", "Das CAD-Programm speichert Löcher ungenau."], "erklaerung": "Das Plastik zieht sich beim Abkühlen nach innen." },
  { "frage": "Ein Bolzen hat 6,0 Millimeter. Auf jeder Seite soll 0,15 Millimeter Spiel sein. Wie groß wird das Loch in Millimetern?", "antwort": "6,3", "modus": "zahl", "toleranz": 0, "erklaerung": "6,0 + 0,15 + 0,15 = 6,3." },
  { "frage": "Wie viel Unterschied zwischen Loch und Bolzen ist ein guter Start, wenn sich etwas frei bewegen soll?", "richtig": "0,4 bis 0,5 Millimeter", "falsch": ["0 bis 0,1 Millimeter", "2 bis 3 Millimeter", "5 bis 6 Millimeter"], "erklaerung": "Bei 0 bis 0,1 Millimetern presst es sich fest." },
  { "frage": "Was ist ein Elefantenfuß?", "richtig": "Die unterste Schicht ist zu breit.", "falsch": ["Die oberste Schicht hat Löcher.", "Das Teil hat sich vom Bett gelöst.", "Die Stützen sind zu dick geworden."], "erklaerung": "Die erste Schicht wird auf das Bett gequetscht. Eine Fase hilft." },
  { "frage": "Du brauchst ein großes Gehäuse mit einem Steckverschluss. Was druckst du zuerst?", "richtig": "nur den Verschluss als Testteil", "falsch": ["gleich das ganze Gehäuse", "das Gehäuse ohne Verschluss", "drei Gehäuse zur Auswahl"], "erklaerung": "So merkst du nach Minuten statt nach Stunden, ob es passt." },
  { "frage": "Ein Teil soll 100 Millimeter lang sein, du misst 99,5. Auf wie viel Prozent skalierst du? (auf eine Stelle nach dem Komma)", "antwort": "100,5", "modus": "zahl", "toleranz": 0.02, "schwierigkeit": 3, "erklaerung": "100 : 99,5 = 1,005, also 100,5 Prozent." },
  { "frage": "Hast du das richtige Spiel einmal gefunden, gilt es für jeden Drucker und jedes Material.", "wahr": false, "erklaerung": "Jeder Drucker und jedes Filament verhält sich etwas anders." },
  { "frage": "In welcher Reihenfolge findest du das passende Spiel?", "reihenfolge": ["Testplättchen mit verschiedenen Löchern konstruieren", "Plättchen und Bolzen drucken", "Bolzen in jedes Loch stecken", "den besten Wert aufschreiben"], "erklaerung": "Danach nutzt du den Wert für alle deine Teile." },
  { "frage": "Was macht gedruckte Maße ungenau?", "richtig": ["Schrumpfen beim Abkühlen", "die gequetschte erste Schicht"], "falsch": ["die Farbe der Rolle", "der Name der Datei"], "erklaerung": "Dazu kommt die Genauigkeit des Druckers von etwa 0,2 Millimetern." }
]
```

```karten
Spiel :: Luft zwischen zwei Teilen, damit sie ineinanderpassen
Gedruckte Löcher :: werden meist etwas zu klein
Stecken und bewegen :: stecken: 0,2 bis 0,3 mm Unterschied\nfrei bewegen: 0,4 bis 0,5 mm
Elefantenfuß :: unterste Schicht zu breit gequetscht\nLösung: Fase unten
Skalieren :: Sollmaß : gemessenes Maß\n80 : 79,6 = 100,5 Prozent
Testteil :: nur die Stelle drucken, die passen muss
```
