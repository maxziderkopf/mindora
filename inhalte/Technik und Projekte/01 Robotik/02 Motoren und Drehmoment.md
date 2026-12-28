---
beschreibung: Welcher Motor wofür passt und wie du seine Kraft ausrechnest
---
# Drei Motoren, drei Stärken
- **Gleichstrommotor**: dreht einfach schnell. Gut für Räder und Propeller. Wo er gerade steht, weiß er nicht.
- **Servo**: fährt auf einen Winkel und hält ihn. Gut für Arme, Greifer und Klappen.
- **Schrittmotor**: dreht in winzigen, gleich großen Schritten, meist 200 pro Umdrehung. Gut für 3D-Drucker. Wird die Last zu groß, **verliert er Schritte** und merkt es nicht.

# Was in einem Servo steckt
Vier Teile: ein kleiner Gleichstrommotor, ein **Getriebe**, ein Drehwiderstand (**Potentiometer**), der den Winkel misst, und eine Platine. Die Platine vergleicht ständig Ziel und Wirklichkeit und dreht nach.

# So sagst du ihm den Winkel
50-mal pro Sekunde bekommt der Servo einen kurzen Puls. Die **Länge** des Pulses verrät ihm den Winkel:

~~~zeichnung Alle 20 Millisekunden kommt ein Puls
<svg viewBox="0 0 360 172" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="none" stroke="#4a7ebb" stroke-width="3"><path d="M96 44 H 106 V 16 H 126 V 44 H 240"/><path d="M96 96 H 106 V 68 H 136 V 96 H 240"/><path d="M96 148 H 106 V 120 H 146 V 148 H 240"/></g>
<g font-size="13" fill="#1a1a1a"><text x="6" y="35">1 ms</text><text x="6" y="87">1,5 ms</text><text x="6" y="139">2 ms</text><text x="252" y="35">eine Seite</text><text x="252" y="87" font-weight="700">Mitte</text><text x="252" y="139">andere Seite</text><text x="180" y="168" text-anchor="middle">ms = Millisekunden</text></g>
</svg>
~~~

Viele Servos brauchen für die volle Drehung 0,5 bis 2,5 Millisekunden, das steht im Datenblatt. Auf dem Arduino erledigt die Servo-Bibliothek alles: `servo.write(90)` heißt „Fahr auf 90 Grad“.

# Drehmoment: Kraft mal Hebel
Wie stark ein Motor dreht, sagt das **Drehmoment**:

$$ M = F \cdot r || M Drehmoment, F Kraft, r Länge des Hebels $$

Bei Servos steht oft „kg·cm“. 16 kg·cm heißt: Er hält 16 Kilogramm an einem Hebel von 1 Zentimeter, aber nur 1,6 Kilogramm bei 10 Zentimetern.

! Beispiel: Welcher Servo für den Arm?
Der Arm ist 20 cm lang und soll am Ende 0,25 kg halten.
Nötig: 0,25 · 20 = 5 kg·cm. Dazu kommt noch das Gewicht des Arms.
Mit Reserve nimmst du also mindestens einen Servo mit 10 bis 15 kg·cm.

> Achtung: Die Zahl im Datenblatt ist die Grenze, an der er **stehen bleibt**. Dauernd so zu ziehen, macht ihn heiß und kaputt. Plane höchstens die Hälfte ein, besser weniger.

# Getriebe tauschen Tempo gegen Kraft
Treibt ein kleines Zahnrad mit 10 Zähnen ein großes mit 40 an, ist die **Übersetzung** 40 : 10 = 4. Das große Rad dreht sich viermal **langsamer**, aber mit viermal so viel **Drehmoment**. In echt geht durch Reibung immer etwas verloren.

# Genug Strom, sonst zittert alles
Schon kleine Servos ziehen beim Anlaufen viel Strom, kurz auch bis etwa 1 Ampere. Dafür ist der 5-Volt-Anschluss am Arduino nicht gebaut. Dann zittert der Servo, oder der Arduino startet neu.

- Gib den Servos ein **eigenes Netzteil** oder einen eigenen Akku.
- Verbinde trotzdem die **Masse** (GND) von beiden. Sonst versteht der Servo das Signal nicht.

= Zusammenfassung
- Gleichstrommotor für Tempo, Servo für Winkel, Schrittmotor für genaue Schritte
- Beim Servo bestimmt die Länge des Pulses den Winkel
- Drehmoment = Kraft mal Hebel, doppelter Hebel braucht doppelt so viel
- Höchstens die Hälfte des Datenblattwerts einplanen
- Übersetzung: langsamer, dafür stärker
- Eigene Stromversorgung, gemeinsame Masse

+ Ausführlich: Quellen
Universität Ulm, Vorlesung Robotik: Servo-Signal. Arduino: Servo-Bibliothek.
Festo: Schrittmotoren und Schrittverlust.
Politecnico di Milano, Labormessung: Ein Servo hielt dauerhaft nur etwa 49 Prozent seines Höchstwerts. ROBOTIS empfiehlt sogar nur 20 Prozent.
MathWorks und Arduino-Forum: eigene Stromversorgung und gemeinsame Masse.
Accu Components: Übersetzung aus den Zähnezahlen.

```fragen
[
  { "frage": "Welcher Motor passt für einen Greifer, der einen bestimmten Winkel halten soll?", "richtig": "ein Servo", "falsch": ["ein Propellermotor", "ein Vibrationsmotor", "ein Lüfter"], "erklaerung": "Er misst seinen Winkel selbst und hält ihn." },
  { "frage": "Was passiert, wenn ein Schrittmotor ohne Rückmeldung überlastet wird?", "richtig": "Er verliert Schritte und merkt es nicht.", "falsch": ["Er dreht einfach doppelt so schnell weiter.", "Er schickt dem Arduino eine Warnung.", "Er holt die Schritte später wieder auf."], "erklaerung": "Darum verrutschen 3D-Drucke manchmal mitten im Druck." },
  { "frage": "Ein Servo schafft höchstens 16 kg·cm. Wie viel Kilogramm hält er höchstens an einem 8 Zentimeter langen Hebel?", "antwort": "2", "modus": "zahl", "toleranz": 0, "erklaerung": "16 : 8 = 2 Kilogramm. Dauerhaft solltest du nur einen Teil davon nutzen." },
  { "frage": "Was misst das Potentiometer im Servo?", "richtig": "den aktuellen Winkel", "falsch": ["das Gewicht der Last", "die Spannung vom Akku", "die Wärme im Motor"], "erklaerung": "Die Platine vergleicht diesen Winkel mit dem Ziel und dreht nach." },
  { "frage": "Ein Zahnrad mit 10 Zähnen treibt eines mit 50 Zähnen an. Wie groß ist die Übersetzung?", "antwort": "5", "modus": "zahl", "toleranz": 0, "erklaerung": "50 : 10 = 5. Das große Rad dreht fünfmal langsamer." },
  { "frage": "Was gilt für das große Zahnrad, wenn ein kleines es antreibt?", "richtig": "Es dreht langsamer, aber mit mehr Drehmoment.", "falsch": ["Es dreht schneller und mit mehr Drehmoment.", "Es dreht langsamer und mit weniger Drehmoment.", "Es dreht genauso schnell, nur viel leiser."], "erklaerung": "Getriebe tauschen Tempo gegen Kraft. Beides zugleich gibt es nicht." },
  { "frage": "Was bedeutet ein Puls von 1,5 Millisekunden für viele Servos?", "richtig": "Fahr in die Mitte", "falsch": ["Fahr ganz nach links", "Fahr ganz nach rechts", "Schalte dich ab"], "erklaerung": "1 Millisekunde ist die eine Seite, 2 Millisekunden die andere." },
  { "frage": "Dein Arduino startet neu, sobald der Servo anläuft. Woran liegt das meistens?", "richtig": "Der Servo zieht zu viel Strom.", "falsch": ["Das Programm hat zu viele Zeilen.", "Der Servo ist falsch herum montiert.", "Der Winkel ist zu klein gewählt."], "erklaerung": "Lösung: eigenes Netzteil für den Servo und die Masse verbinden." },
  { "frage": "Haben Servo und Arduino getrennte Stromquellen, muss man die Masse (GND) trotzdem verbinden.", "wahr": true, "erklaerung": "Ohne gemeinsamen Bezugspunkt versteht der Servo das Signal nicht." }
]
```

```karten
Drehmoment :: Kraft mal Hebel\nM = F · r
16 kg·cm :: hält 16 kg bei 1 cm Hebel\noder 1,6 kg bei 10 cm
Was steckt im Servo? :: Motor, Getriebe, Potentiometer, Platine
Servo-Signal :: alle 20 Millisekunden ein Puls\n1,5 Millisekunden = Mitte
Übersetzung :: Zähne des angetriebenen Rads geteilt durch Zähne des treibenden\nlangsamer, dafür mehr Drehmoment
Schrittmotor :: meist 200 Schritte pro Umdrehung\nverliert bei Überlast Schritte
Strom für Servos :: eigenes Netzteil, Masse verbinden
```

```aufgaben
[
  { "titel": "Der Greifarm", "aufgabe": "Ein Greifarm ist 15 cm lang und soll am Ende 0,4 kg halten. Das Gewicht des Arms lassen wir weg. Wie viel kg·cm muss der Servo mindestens schaffen?", "modus": "zahl", "loesung": "6", "toleranz": 0.01, "tipps": ["Drehmoment = Last mal Länge des Hebels"], "rechenweg": ["0,4 · 15 = 6 kg·cm", "Mit Reserve nimmst du einen Servo mit mindestens 12 kg·cm."], "schwierigkeit": 1 },
  { "titel": "Langsamer, aber stärker", "aufgabe": "Ein Motor dreht mit 3.000 Umdrehungen pro Minute. Sein Zahnrad hat 12 Zähne und treibt eines mit 60 Zähnen an. Wie viele Umdrehungen pro Minute macht das große Rad?", "modus": "zahl", "loesung": "600", "toleranz": 0, "tipps": ["Berechne zuerst die Übersetzung: 60 geteilt durch 12."], "rechenweg": ["Übersetzung: 60 : 12 = 5", "Drehzahl: 3.000 : 5 = 600 Umdrehungen pro Minute"], "schwierigkeit": 2 }
]
```
