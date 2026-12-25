---
beschreibung: Wie sich Strom und Spannung aufteilen
---
# Zwei Arten zu verbinden
- **Reihe**: alles hintereinander, es gibt nur einen Weg. Der **Strom** ist überall gleich, die Spannung teilt sich auf.
- **Parallel**: nebeneinander, es gibt mehrere Wege. Die **Spannung** ist überall gleich, der Strom teilt sich auf.

Probiere es selbst aus:

[grafik:circuit mode=reihe]

[grafik:circuit mode=parallel]

# Zwei Regeln, die immer gelten
Der Physiker Gustav **Kirchhoff** hat sie im 19. Jahrhundert aufgeschrieben:

- **Knotenregel**: Was in einen Knoten hineinfließt, fließt auch wieder hinaus. Strom verschwindet nie.
- **Maschenregel**: Geh einmal im Kreis herum. Die Spannungen an allen Bauteilen ergeben zusammen genau die Spannung der Quelle.

! Beispiel: Kabel, das sich teilt
2 Ampere kommen an. Durch die Lampe fließen 0,5 Ampere.
Dann fließen durch den Motor 2 − 0,5 = 1,5 Ampere.

# Widerstände zusammenrechnen
$$ R = R_1 + R_2 || In Reihe $$

$$ R = \frac{R_1 \cdot R_2}{R_1 + R_2} || Zwei Widerstände parallel $$

! Beispiel: 200 Ohm und 300 Ohm
Reihe: 200 + 300 = 500 Ohm
Parallel: 200 · 300 : 500 = 120 Ohm

> Merke: Parallel wird der Gesamtwiderstand **kleiner** als der kleinste einzelne. Es ist wie an der Kasse: Jede weitere offene Kasse lässt mehr Leute durch.

# Warum zu Hause alles parallel ist
In Reihe ginge beim Ausschalten der Lampe auch der Kühlschrank aus. Parallel bekommt jedes Gerät die vollen **230 Volt** und läuft für sich allein.

Dafür **addieren sich die Ströme**. Hängen zu viele Geräte an einer Leitung, wird sie heiß, und die Sicherung schaltet ab. Bei 16 Ampere ist das ab etwa 230 · 16 = 3.680 Watt.

# Der Spannungsteiler
Zwei Widerstände in Reihe teilen die Spannung im Verhältnis ihrer Größe. In der Mitte kannst du einen Teil davon abgreifen:

$$ U_2 = U \cdot \frac{R_2}{R_1 + R_2} || Spannung am unteren Widerstand $$

~~~zeichnung Aus 5 Volt werden 3,33 Volt
<svg viewBox="0 0 360 194" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="none" stroke="#1a1a1a" stroke-width="2.5"><path d="M120 22 V 38 M120 78 V 116 M120 156 V 172 M120 97 H 212"/><path d="M104 172 H 136 M110 179 H 130 M116 186 H 124"/></g>
<g fill="#f0a04b" stroke="#1a1a1a" stroke-width="2"><rect x="106" y="38" width="28" height="40"/><rect x="106" y="116" width="28" height="40"/></g><circle cx="120" cy="97" r="5" fill="#1a1a1a"/>
<rect x="212" y="74" width="138" height="46" rx="6" fill="#4a7ebb"/>
<g font-size="13" fill="#1a1a1a"><text x="120" y="15" text-anchor="middle" font-weight="700">5 Volt</text><text x="98" y="63" text-anchor="end">R1 = 1 kΩ</text><text x="98" y="141" text-anchor="end">R2 = 2 kΩ</text><text x="146" y="184">Masse</text><g fill="#ffffff" text-anchor="middle"><text x="281" y="94" font-weight="700">3,33 Volt</text><text x="281" y="111">zum ESP32</text></g></g>
</svg>
~~~

! Beispiel: 5-Volt-Sensor am ESP32
Ein ESP32 arbeitet mit 3,3 Volt. Ein 5-Volt-Signal kann ihn beschädigen.
Mit 1 kΩ und 2 kΩ: 5 · 2 : 3 = 3,33 Volt. Passt!

> Achtung: Das geht nur für **Signale**. Hängst du einen Motor daran, bricht die Spannung sofort ein.

# Sensoren als Teiler
Viele Sensoren sind einfach Widerstände, die sich ändern: ein Drehknopf, ein Lichtsensor oder ein Druckpad. Setzt du sie in einen Spannungsteiler, ändert sich die Spannung in der Mitte. Genau die liest dein Arduino mit `analogRead`.

= Zusammenfassung
- Reihe: gleicher Strom, Spannung teilt sich
- Parallel: gleiche Spannung, Strom teilt sich
- Knotenregel: hinein gleich hinaus
- Maschenregel: Alle Teilspannungen ergeben zusammen die Quelle
- Ein Spannungsteiler macht aus einem großen Signal ein kleineres

+ Ausführlich: Quellen
Kirchhoffs Regeln: Lehrmaterial Physik und Elektrotechnik.
Spannungsteiler: Studyflix und Wikibooks. Faustregel: Durch den Teiler soll rund zehnmal so viel Strom fließen wie am Ausgang entnommen wird.
Alle Beispiele wurden nachgerechnet.

```fragen
[
  { "frage": "Was ist in einer Reihenschaltung überall gleich?", "richtig": "der Strom", "falsch": ["die Spannung", "die Leistung", "der Widerstand"], "erklaerung": "Es gibt nur einen Weg, also muss überall gleich viel fließen." },
  { "frage": "100 Ohm und 220 Ohm liegen in Reihe. Wie viel Ohm sind das zusammen?", "antwort": "320", "modus": "zahl", "toleranz": 0, "erklaerung": "In Reihe wird einfach addiert." },
  { "frage": "Zwei Widerstände mit je 100 Ohm liegen parallel. Wie viel Ohm sind das zusammen?", "antwort": "50", "modus": "zahl", "toleranz": 0, "erklaerung": "100 · 100 : 200 = 50. Zwei gleiche Wege halbieren den Widerstand." },
  { "frage": "Warum sind die Geräte im Haus parallel geschaltet?", "richtig": "Jedes bekommt die volle Spannung.", "falsch": ["Alle zusammen brauchen weniger Strom.", "Die Spannung teilt sich gerecht auf.", "Dann löst nie eine Sicherung aus."], "erklaerung": "Und jedes Gerät lässt sich einzeln ausschalten." },
  { "frage": "In einen Knoten fließen 3 und 2 Ampere hinein. Ein Kabel führt 4 Ampere hinaus. Wie viel Ampere fließen durch das andere Kabel hinaus?", "antwort": "1", "modus": "zahl", "toleranz": 0, "erklaerung": "Hinein 5, hinaus auch 5: 5 − 4 = 1 Ampere." },
  { "frage": "In einer Reihenschaltung brennt eine Lampe durch. Was passiert mit den anderen?", "richtig": "Sie gehen auch aus.", "falsch": ["Sie leuchten heller.", "Sie leuchten normal weiter.", "Sie blinken abwechselnd."], "erklaerung": "Der einzige Weg ist unterbrochen, also fließt gar kein Strom mehr." },
  { "frage": "Ein Spannungsteiler an 12 Volt hat R1 = 3 kΩ und R2 = 1 kΩ. Wie viel Volt liegen an R2?", "antwort": "3", "modus": "zahl", "toleranz": 0, "erklaerung": "12 · 1 : 4 = 3 Volt." },
  { "frage": "Mit einem Spannungsteiler kannst du gut einen Motor versorgen, der weniger Spannung braucht.", "wahr": false, "erklaerung": "Sobald viel Strom fließt, bricht die Spannung ein. Teiler sind nur für Signale gut." },
  { "frage": "Was stimmt bei der Parallelschaltung?", "richtig": ["Der Strom teilt sich auf.", "Die Spannung ist überall gleich."], "falsch": ["Der Gesamtwiderstand wird größer.", "Fällt eines aus, gehen alle aus."], "erklaerung": "Der Gesamtwiderstand wird kleiner, und die anderen Zweige laufen weiter." }
]
```

```karten
Reihenschaltung :: gleicher Strom überall\nSpannung teilt sich auf
Parallelschaltung :: gleiche Spannung überall\nStrom teilt sich auf
Knotenregel :: Was hineinfließt, fließt auch wieder hinaus
Maschenregel :: Alle Teilspannungen im Kreis ergeben zusammen die Quelle
Widerstände in Reihe und parallel :: Reihe: R1 + R2\nParallel: R1 · R2 : (R1 + R2)
Spannungsteiler :: U2 = U · R2 : (R1 + R2)\nnur für Signale, nicht für Motoren
```

```aufgaben
[
  { "titel": "Erst parallel, dann in Reihe", "aufgabe": "60 Ohm und 40 Ohm liegen parallel. Dahinter liegt in Reihe ein Widerstand mit 26 Ohm. Wie viel Ohm hat das Ganze?", "modus": "zahl", "loesung": "50", "toleranz": 0, "tipps": ["Fasse zuerst die beiden parallelen zusammen.", "Parallel: Produkt geteilt durch Summe"], "rechenweg": ["Parallel: 60 · 40 : (60 + 40) = 2.400 : 100 = 24 Ohm", "In Reihe dazu: 24 + 26 = 50 Ohm"], "schwierigkeit": 3 }
]
```
