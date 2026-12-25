---
beschreibung: Fühlen, denken, handeln und warum fünf Teile zusammenpassen müssen
---
# Ist das schon ein Roboter?
Ein ferngesteuertes Auto fährt nur dorthin, wohin du lenkst. Ein Saugroboter erkennt das Stuhlbein und weicht **selbst** aus. Genau das ist der Unterschied: Nach der internationalen Norm ISO 8373 ist ein Roboter eine programmierbare Maschine, die sich bewegt und dabei bis zu einem gewissen Grad **selbstständig** arbeitet.

# Fühlen, denken, handeln
~~~zeichnung Dieser Kreislauf läuft viele Male pro Sekunde
<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="robo1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1a1a1a"/></marker></defs>
<rect x="6" y="14" width="100" height="50" rx="8" fill="#4a7ebb"/><rect x="130" y="14" width="100" height="50" rx="8" fill="#f0a04b"/><rect x="254" y="14" width="100" height="50" rx="8" fill="#4a7ebb"/>
<g font-size="13" text-anchor="middle"><g fill="#ffffff"><text x="56" y="35" font-weight="700">Sensoren</text><text x="56" y="53">fühlen</text><text x="304" y="35" font-weight="700">Aktoren</text><text x="304" y="53">handeln</text></g><g fill="#1a1a1a"><text x="180" y="35" font-weight="700">Controller</text><text x="180" y="53">denkt</text></g></g>
<g stroke="#1a1a1a" stroke-width="2" fill="none"><line x1="107" y1="39" x2="127" y2="39" marker-end="url(#robo1)"/><line x1="231" y1="39" x2="251" y2="39" marker-end="url(#robo1)"/><path d="M304 66 V 132 H 240" marker-end="url(#robo1)"/><path d="M120 132 H 56 V 69" marker-end="url(#robo1)"/></g>
<rect x="122" y="112" width="116" height="40" rx="8" fill="#c2c8d0"/><text x="180" y="137" font-size="13" text-anchor="middle" fill="#1a1a1a">die Umgebung</text>
</svg>
~~~

- **Sensoren** fühlen: Abstand, Licht, Winkel, Druck.
- Der **Controller** denkt: ein kleiner Computer wie Arduino oder ESP32.
- **Aktoren** handeln: Motoren, Servos, Greifer, Lautsprecher.

Dazu kommen **Energie** (Akku oder Netzteil) und ein **Körper**, der alles zusammenhält. Fehlt eines der fünf Teile, geht nichts.

! Beispiel: Saugroboter am Stuhlbein
Fühlen: Der Stoßfänger wird eingedrückt.
Denken: „Hindernis vorn, also zurück und drehen.“
Handeln: Die Räder laufen rückwärts, danach dreht sich eines schneller als das andere.

# Woher das Wort kommt
1920 schrieb der Tscheche **Karel Čapek** ein Theaterstück über künstliche Arbeiter, die sich gegen die Menschen erheben. Er nannte sie Roboter. Das Wort stammt von seinem Bruder Josef, nach dem tschechischen „robota“: **Fronarbeit**.

# Stark, aber nicht geschickt
Ende 2025 arbeiteten weltweit rund **5,1 Millionen** Industrieroboter. Sie schweißen, lackieren und stapeln, immer gleich und ohne Pause. Schwer fällt ihnen dagegen, was du nebenbei machst: eine Socke zusammenlegen oder eine Erdbeere greifen, ohne sie zu zerdrücken.

# Freiheitsgrade
Jede Richtung, in die sich etwas unabhängig bewegen kann, ist ein **Freiheitsgrad**. Eine Tür hat einen. Ein Gegenstand, der frei im Raum schwebt, hat **sechs**: drei zum Verschieben und drei zum Drehen.

Darum haben viele Roboterarme sechs Gelenke. Schulter und Ellbogen bringen die Hand an den richtigen **Ort**, das Handgelenk dreht sie in die richtige **Lage**.

# Das Programm ist eine Schleife
~~~cpp So sieht das Grundgerüst auf einem Arduino aus
void loop() {
  float abstand = messen();   // fühlen
  if (abstand < 20) {         // denken
    drehen();                 // handeln
  } else {
    vorwaerts();
  }
}
~~~

# Klein anfangen
1. Erst **ein** Teil zum Laufen bringen, zum Beispiel einen Servo.
2. Testen und dann erst das nächste Teil dazunehmen.
3. Geht etwas nicht, der Reihe nach prüfen: Strom, Kabel, Programm, Mechanik.

> Tipp: Ändere nie zwei Dinge gleichzeitig. Sonst weißt du nicht, welches geholfen hat.

= Zusammenfassung
- Ein Roboter bewegt sich und entscheidet einen Teil selbst
- Fünf Teile: Sensoren, Controller, Aktoren, Energie, Körper
- Der Kreislauf fühlen, denken, handeln läuft ständig
- Ein freier Gegenstand hat sechs Freiheitsgrade
- Immer nur ein Teil dazunehmen und testen

+ Ausführlich: Quellen
Internationale Norm ISO 8373 (2021): Begriff „Roboter“.
MIT Press Reader und NPR: Karel und Josef Čapek und das Wort „Roboter“.
International Federation of Robotics, World Robotics 2026: 5.079.078 Industrieroboter Ende 2025.
Fachartikel zu Roboterarmen mit sechs Achsen (control.com): Ort und Lage.

```fragen
[
  { "frage": "Was unterscheidet einen Roboter von einem ferngesteuerten Auto?", "richtig": "Er entscheidet einen Teil selbst.", "falsch": ["Er hat immer Arme und einen Kopf.", "Er braucht überhaupt keinen Strom.", "Er ist immer schneller und stärker."], "erklaerung": "Genau diese Selbstständigkeit verlangt auch die internationale Norm." },
  { "frage": "Welche Teile sind Aktoren?", "richtig": ["Servo", "Elektromotor"], "falsch": ["Abstandssensor", "Akku"], "erklaerung": "Aktoren handeln. Sensoren fühlen, der Akku liefert Energie." },
  { "frage": "Bring den Kreislauf in die richtige Reihenfolge.", "reihenfolge": ["Sensor misst", "Controller entscheidet", "Motor bewegt sich", "Sensor misst die neue Lage"], "erklaerung": "Danach geht es wieder von vorn los, viele Male pro Sekunde." },
  { "frage": "Was bedeutet das tschechische Wort „robota“?", "richtig": "Fronarbeit", "falsch": ["Maschine", "Theater", "Zukunft"], "erklaerung": "In Čapeks Stück müssen künstliche Arbeiter für die Menschen schuften." },
  { "frage": "Wie viele Freiheitsgrade hat ein Gegenstand, der frei im Raum schwebt?", "antwort": "6", "modus": "zahl", "toleranz": 0, "erklaerung": "Drei zum Verschieben und drei zum Drehen." },
  { "frage": "Eine Tür am Scharnier hat genau einen Freiheitsgrad.", "wahr": true, "erklaerung": "Sie kann sich nur um eine Achse drehen: auf und zu." },
  { "frage": "Warum haben viele Roboterarme sechs Gelenke?", "richtig": "So erreicht die Hand jeden Ort in jeder Lage.", "falsch": ["So braucht der Arm besonders wenig Strom.", "Ein Motor kann genau sechs Gelenke antreiben.", "Mehr als sechs Gelenke sind nicht erlaubt."], "erklaerung": "Drei Gelenke für den Ort, drei für die Drehung, natürlich nur innerhalb der Reichweite." },
  { "frage": "Dein Roboter bewegt sich nicht. Was prüfst du zuerst?", "richtig": "ob überhaupt Strom ankommt", "falsch": ["ob ein größerer Motor passt", "ob das Programm kürzer geht", "ob das Gehäuse schön aussieht"], "erklaerung": "Der Reihe nach: Strom, Kabel, Programm, Mechanik." },
  { "frage": "Welche Aufgabe fällt Robotern besonders schwer?", "richtig": "eine Socke zusammenlegen", "falsch": ["tausendmal dasselbe Teil schweißen", "schwere Kisten stapeln", "Autotüren lackieren"], "erklaerung": "Weiche Dinge sehen jedes Mal anders aus. Gleiche Bewegungen sind dagegen leicht." }
]
```

```karten
Roboter (nach ISO 8373) :: programmierbare Maschine, die sich bewegt und zum Teil selbstständig arbeitet
Fünf Teile eines Roboters :: Sensoren, Controller, Aktoren, Energie, Körper
Sensor und Aktor :: Sensor: misst etwas\nAktor: bewegt oder tut etwas
Woher kommt das Wort Roboter? :: Theaterstück von Karel Čapek, 1920\n„robota“ = Fronarbeit
Freiheitsgrad :: eine Richtung, in die sich etwas unabhängig bewegen kann
Sechs Freiheitsgrade :: drei zum Verschieben, drei zum Drehen
```
