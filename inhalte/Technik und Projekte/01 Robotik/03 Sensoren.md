---
beschreibung: Wie ein Roboter misst und warum er sich dabei manchmal irrt
---
# Die Welt in Zahlen
Ein Controller kennt weder „nah“ noch „hell“. Er kennt nur Spannungen. Ein **Sensor** übersetzt: Aus Licht, Abstand oder Druck wird eine Spannung oder ein Puls.

- **Digital**: nur an oder aus. Beispiel: ein Endschalter.
- **Analog**: viele Stufen dazwischen. Beispiel: ein Drehknopf.

# Aus Volt wird eine Zahl
Ein Arduino Uno macht aus 0 bis 5 Volt eine Zahl von **0 bis 1023**. Eine Stufe sind ungefähr 0,005 Volt.

! Beispiel: Was bedeutet die Zahl 614?
614 : 1023 · 5 Volt ≈ 3,0 Volt

# Abstand messen mit Schall
Der Ultraschallsensor **HC-SR04** macht es wie eine Fledermaus: rufen und auf das Echo warten.

~~~zeichnung Der Schall läuft hin und zurück
<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="sens1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#c07327"/></marker><marker id="sens2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#4a7ebb"/></marker></defs>
<rect x="8" y="24" width="66" height="84" rx="6" fill="#c2c8d0"/><circle cx="58" cy="46" r="13" fill="#ffffff" stroke="#1a1a1a" stroke-width="2"/><circle cx="58" cy="86" r="13" fill="#ffffff" stroke="#1a1a1a" stroke-width="2"/>
<rect x="318" y="10" width="20" height="112" fill="#1a1a1a"/>
<line x1="80" y1="46" x2="308" y2="46" stroke="#c07327" stroke-width="3" marker-end="url(#sens1)"/><line x1="314" y1="86" x2="86" y2="86" stroke="#4a7ebb" stroke-width="3" stroke-dasharray="8 5" marker-end="url(#sens2)"/>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="196" y="36">Ruf hin</text><text x="196" y="106">Echo zurück</text><text x="41" y="126">Sensor</text><text x="328" y="140">Wand</text></g>
</svg>
~~~

Schall schafft bei 20 Grad rund **343 Meter pro Sekunde**. Weil er hin **und** zurück läuft, teilst du durch zwei:

$$ s = \frac{v \cdot t}{2} || s Abstand, v Schallgeschwindigkeit, t Zeit bis zum Echo $$

! Beispiel: Echo nach 1.160 Mikrosekunden
Faustregel: Mikrosekunden geteilt durch 58 = Zentimeter.
1.160 : 58 = 20 Zentimeter

Er misst ungefähr von 2 bis 400 Zentimeter. Weiche Dinge wie ein Pullover schlucken den Schall. An schrägen Wänden prallt er in eine andere Richtung weg.

# Diese Sensoren solltest du kennen
- **Endschalter**: Ist das Gelenk am Anschlag?
- **Potentiometer**: Welcher Winkel ist es gerade?
- **Encoder**: Wie weit hat sich das Rad gedreht?
- **IMU**: Beschleunigung und Drehung, steckt in fast jedem Handy.
- **Drucksensor**: Wie fest greift der Finger?
- **Kamera**: sieht am meisten, braucht aber viel Rechenleistung.

# Sensoren lügen ein bisschen
Miss fünfmal denselben Abstand, und du bekommst fünf verschiedene Zahlen. Das leichte Zappeln heißt **Rauschen**. Manchmal ist ein grober **Ausreißer** dabei.

! Beispiel: Fünf Messungen in Zentimetern
20, 19, 187, 21, 20
Mittelwert: 267 : 5 = 53,4. Völlig falsch!
Median: der Reihe nach sortieren (19, 20, 20, 21, 187) und den mittleren nehmen: 20.

> Merke: Der **Mittelwert** glättet das Rauschen. Gegen Ausreißer hilft der **Median**.

# Erst prüfen, dann glauben
Miss etwas, das du **genau kennst**, zum Beispiel 30 Zentimeter mit dem Lineal. Zeigt der Sensor dort immer 32, ziehst du im Programm 2 ab. Das nennt man **Kalibrieren**.

= Zusammenfassung
- Sensoren übersetzen die Welt in Spannungen, der Controller macht Zahlen daraus
- Digital: an oder aus. Analog: viele Stufen
- Ultraschall: Weg = Geschwindigkeit mal Zeit, geteilt durch zwei
- Mittelwert gegen Rauschen, Median gegen Ausreißer
- Kalibrieren: mit einem bekannten Wert vergleichen und korrigieren

+ Ausführlich: Quellen
Arduino, Dokumentation zu analogRead: 0 bis 1023, rund 4,9 Millivolt pro Stufe. Neuere Boards können feiner messen.
Datenblätter zum HC-SR04 (KT-Elektronik, SunFounder): Echo, Reichweite, Teilen durch 58, Schallgeschwindigkeit bei 20 Grad.
Mittelwert und Median wurden nachgerechnet.

```fragen
[
  { "frage": "Ein HC-SR04 meldet ein Echo nach 2.900 Mikrosekunden. Wie viele Zentimeter sind das? (geteilt durch 58)", "antwort": "50", "modus": "zahl", "toleranz": 0, "erklaerung": "2.900 : 58 = 50 Zentimeter." },
  { "frage": "Warum teilt man beim Ultraschall durch zwei?", "richtig": "Der Schall läuft hin und zurück.", "falsch": ["Der Sensor hat zwei runde Augen.", "Schall ist in Luft halb so schnell.", "So verschwindet das Rauschen."], "erklaerung": "Gemessen wird die Zeit für den doppelten Weg." },
  { "frage": "Welcher Sensor kennt nur an oder aus?", "richtig": "Endschalter", "falsch": ["Potentiometer", "Drucksensor", "Lichtsensor"], "erklaerung": "Er ist digital: gedrückt oder nicht gedrückt." },
  { "frage": "Du misst 12, 11, 90, 13, 12. Wie groß ist der Median?", "antwort": "12", "modus": "zahl", "toleranz": 0, "erklaerung": "Sortiert: 11, 12, 12, 13, 90. Der mittlere Wert ist 12." },
  { "frage": "Warum hilft bei Ausreißern der Median?", "richtig": "Ein einzelner falscher Wert verschiebt ihn kaum.", "falsch": ["Er ist immer etwas größer als der Mittelwert.", "Er braucht nur eine einzige Messung.", "Er macht den Sensor selbst genauer."], "erklaerung": "Der Mittelwert wird dagegen stark verzogen." },
  { "frage": "Wo misst ein Ultraschallsensor schlecht?", "richtig": ["vor einem dicken Pullover", "an einer schrägen Wand"], "falsch": ["in einem dunklen Zimmer", "vor einem geraden Brett"], "erklaerung": "Weiches schluckt den Schall, Schräges lenkt ihn weg. Dunkelheit ist ihm egal." },
  { "frage": "Welcher Sensor sagt dir, wie weit sich ein Rad gedreht hat?", "richtig": "Encoder", "falsch": ["Endschalter", "Mikrofon", "Lichtsensor"], "erklaerung": "Er zählt kleine Drehschritte. Daraus kannst du Weg und Tempo berechnen." },
  { "frage": "Was bedeutet Kalibrieren?", "richtig": "mit einem bekannten Wert vergleichen und korrigieren", "falsch": ["den Sensor mit einem trockenen Tuch sauber machen", "den Mittelwert aus sehr vielen Messungen bilden", "den Sensor gegen einen neuen und teureren tauschen"], "erklaerung": "Zum Beispiel mit dem Lineal: 30 Zentimeter müssen auch 30 anzeigen." },
  { "frage": "Ein Arduino Uno macht aus 5 Volt am analogen Eingang die Zahl 1023.", "wahr": true, "erklaerung": "0 Volt ergibt 0, 5 Volt ergibt 1023, dazwischen geht es gleichmäßig." }
]
```

```karten
Digital und analog :: digital: nur an oder aus\nanalog: viele Stufen dazwischen
analogRead beim Arduino Uno :: 0 bis 5 Volt werden 0 bis 1023
Ultraschall-Abstand :: s = v · t : 2\nMikrosekunden : 58 = Zentimeter
Schallgeschwindigkeit in Luft :: rund 343 Meter pro Sekunde bei 20 Grad
Rauschen :: kleine zufällige Schwankungen beim Messen
Median :: Werte sortieren, den mittleren nehmen\nstark gegen Ausreißer
Kalibrieren :: mit einem bekannten Wert vergleichen und korrigieren
```

```aufgaben
[
  { "titel": "Wie weit ist die Wand weg?", "aufgabe": "Das Echo kommt nach 0,01 Sekunden zurück. Schall schafft 343 Meter pro Sekunde. Wie viele Meter ist die Wand entfernt?", "modus": "zahl", "loesung": "1,715", "toleranz": 0.01, "tipps": ["Berechne zuerst den ganzen Weg.", "Der Schall ist hin und zurück gelaufen."], "rechenweg": ["Ganzer Weg: 343 · 0,01 = 3,43 Meter", "Hin und zurück, also durch zwei: 3,43 : 2 = 1,715 Meter"], "schwierigkeit": 2 }
]
```
