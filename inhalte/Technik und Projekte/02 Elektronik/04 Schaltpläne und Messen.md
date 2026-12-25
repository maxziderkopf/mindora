---
beschreibung: Zeichen verstehen, Steckbrett bestücken und Fehler finden
---
# Ein Plan ist wie eine U-Bahn-Karte
Die U-Bahn-Karte zeigt nicht, wo die Tunnel wirklich liegen, sondern nur, was **verbunden** ist. Genauso ist ein Schaltplan: Wo ein Bauteil auf dem Tisch liegt, ist egal.

~~~zeichnung Die acht wichtigsten Zeichen
<svg viewBox="0 0 360 178" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="none" stroke="#1a1a1a" stroke-width="2.5">
<path d="M8 34 H 25 M65 34 H 82"/><rect x="25" y="25" width="40" height="18"/>
<path d="M98 34 H 130 M140 34 H 172 M130 17 V 51 M140 17 V 51"/>
<path d="M188 34 H 213 M237 34 H 262 M237 21 V 47"/><path d="M278 40 H 303 M327 40 H 352 M327 27 V 53"/>
<path d="M8 122 H 40 M50 122 H 82 M40 104 V 140"/><path d="M50 112 V 132" stroke-width="5"/>
<path d="M98 126 H 118 M152 126 H 172 M118 114 H 152 M135 114 V 104"/><circle cx="121" cy="126" r="3"/><circle cx="149" cy="126" r="3"/>
<path d="M225 102 V 120 M208 120 H 242 M214 128 H 236 M220 136 H 230"/><path d="M278 122 H 298 M332 122 H 352"/><circle cx="315" cy="122" r="17"/>
<path d="M318 22 L 328 10 M328 10 l -6 2 M328 10 l -1 6 M330 26 L 340 14 M340 14 l -6 2 M340 14 l -1 6" stroke-width="1.8"/>
</g>
<g fill="#1a1a1a"><path d="M213 21 V 47 L 237 34 z"/><path d="M303 27 V 53 L 327 40 z"/></g>
<g font-size="12.5" text-anchor="middle" fill="#1a1a1a"><text x="45" y="74">Widerstand</text><text x="135" y="74">Kondensator</text><text x="225" y="74">Diode</text><text x="315" y="74">LED</text><text x="45" y="164">Batterie</text><text x="135" y="164">Taster</text><text x="225" y="164">Masse</text><text x="315" y="164">Motor</text><text x="315" y="127" font-size="14" font-weight="700">M</text><text x="30" y="110" font-size="14" font-weight="700">+</text></g>
</svg>
~~~

# Drei Regeln zum Lesen
1. **Linie** = Draht. Alles an derselben Linie ist miteinander verbunden.
2. **Punkt** an einer Kreuzung = verbunden. Kein Punkt = die Drähte laufen nur aneinander vorbei.
3. Jedes **Masse**-Zeichen ist derselbe Anschluss, auch wenn keine Linie dazwischen gezeichnet ist.

Fang beim Lesen immer bei **Plus** an und folge dem Weg bis zur **Masse**.

# Vom Plan aufs Steckbrett
~~~zeichnung Was im Steckbrett verbunden ist
<svg viewBox="0 0 360 214" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="8" y="6" width="344" height="156" rx="8" fill="#ffffff" stroke="#7d8794" stroke-width="2"/>
<line x1="20" y1="20" x2="340" y2="20" stroke="#c62828" stroke-width="9" stroke-linecap="round" opacity=".35"/>
<line x1="20" y1="36" x2="340" y2="36" stroke="#4a7ebb" stroke-width="9" stroke-linecap="round" opacity=".45"/>
<line x1="92" y1="56" x2="92" y2="96" stroke="#f0a04b" stroke-width="13" stroke-linecap="round"/>
<line x1="224" y1="56" x2="224" y2="96" stroke="#f0a04b" stroke-width="13" stroke-linecap="round"/>
<line x1="92" y1="114" x2="92" y2="154" stroke="#f0a04b" stroke-width="13" stroke-linecap="round"/>
<line x1="290" y1="114" x2="290" y2="154" stroke="#f0a04b" stroke-width="13" stroke-linecap="round"/>
<path fill="#1a1a1a" d="M24 18h4v4h-4zM46 18h4v4h-4zM68 18h4v4h-4zM90 18h4v4h-4zM112 18h4v4h-4zM134 18h4v4h-4zM156 18h4v4h-4zM178 18h4v4h-4zM200 18h4v4h-4zM222 18h4v4h-4zM244 18h4v4h-4zM266 18h4v4h-4zM288 18h4v4h-4zM310 18h4v4h-4zM332 18h4v4h-4zM24 34h4v4h-4zM46 34h4v4h-4zM68 34h4v4h-4zM90 34h4v4h-4zM112 34h4v4h-4zM134 34h4v4h-4zM156 34h4v4h-4zM178 34h4v4h-4zM200 34h4v4h-4zM222 34h4v4h-4zM244 34h4v4h-4zM266 34h4v4h-4zM288 34h4v4h-4zM310 34h4v4h-4zM332 34h4v4h-4zM24 54h4v4h-4zM46 54h4v4h-4zM68 54h4v4h-4zM90 54h4v4h-4zM112 54h4v4h-4zM134 54h4v4h-4zM156 54h4v4h-4zM178 54h4v4h-4zM200 54h4v4h-4zM222 54h4v4h-4zM244 54h4v4h-4zM266 54h4v4h-4zM288 54h4v4h-4zM310 54h4v4h-4zM332 54h4v4h-4zM24 64h4v4h-4zM46 64h4v4h-4zM68 64h4v4h-4zM90 64h4v4h-4zM112 64h4v4h-4zM134 64h4v4h-4zM156 64h4v4h-4zM178 64h4v4h-4zM200 64h4v4h-4zM222 64h4v4h-4zM244 64h4v4h-4zM266 64h4v4h-4zM288 64h4v4h-4zM310 64h4v4h-4zM332 64h4v4h-4zM24 74h4v4h-4zM46 74h4v4h-4zM68 74h4v4h-4zM90 74h4v4h-4zM112 74h4v4h-4zM134 74h4v4h-4zM156 74h4v4h-4zM178 74h4v4h-4zM200 74h4v4h-4zM222 74h4v4h-4zM244 74h4v4h-4zM266 74h4v4h-4zM288 74h4v4h-4zM310 74h4v4h-4zM332 74h4v4h-4zM24 84h4v4h-4zM46 84h4v4h-4zM68 84h4v4h-4zM90 84h4v4h-4zM112 84h4v4h-4zM134 84h4v4h-4zM156 84h4v4h-4zM178 84h4v4h-4zM200 84h4v4h-4zM222 84h4v4h-4zM244 84h4v4h-4zM266 84h4v4h-4zM288 84h4v4h-4zM310 84h4v4h-4zM332 84h4v4h-4zM24 94h4v4h-4zM46 94h4v4h-4zM68 94h4v4h-4zM90 94h4v4h-4zM112 94h4v4h-4zM134 94h4v4h-4zM156 94h4v4h-4zM178 94h4v4h-4zM200 94h4v4h-4zM222 94h4v4h-4zM244 94h4v4h-4zM266 94h4v4h-4zM288 94h4v4h-4zM310 94h4v4h-4zM332 94h4v4h-4zM24 112h4v4h-4zM46 112h4v4h-4zM68 112h4v4h-4zM90 112h4v4h-4zM112 112h4v4h-4zM134 112h4v4h-4zM156 112h4v4h-4zM178 112h4v4h-4zM200 112h4v4h-4zM222 112h4v4h-4zM244 112h4v4h-4zM266 112h4v4h-4zM288 112h4v4h-4zM310 112h4v4h-4zM332 112h4v4h-4zM24 122h4v4h-4zM46 122h4v4h-4zM68 122h4v4h-4zM90 122h4v4h-4zM112 122h4v4h-4zM134 122h4v4h-4zM156 122h4v4h-4zM178 122h4v4h-4zM200 122h4v4h-4zM222 122h4v4h-4zM244 122h4v4h-4zM266 122h4v4h-4zM288 122h4v4h-4zM310 122h4v4h-4zM332 122h4v4h-4zM24 132h4v4h-4zM46 132h4v4h-4zM68 132h4v4h-4zM90 132h4v4h-4zM112 132h4v4h-4zM134 132h4v4h-4zM156 132h4v4h-4zM178 132h4v4h-4zM200 132h4v4h-4zM222 132h4v4h-4zM244 132h4v4h-4zM266 132h4v4h-4zM288 132h4v4h-4zM310 132h4v4h-4zM332 132h4v4h-4zM24 142h4v4h-4zM46 142h4v4h-4zM68 142h4v4h-4zM90 142h4v4h-4zM112 142h4v4h-4zM134 142h4v4h-4zM156 142h4v4h-4zM178 142h4v4h-4zM200 142h4v4h-4zM222 142h4v4h-4zM244 142h4v4h-4zM266 142h4v4h-4zM288 142h4v4h-4zM310 142h4v4h-4zM332 142h4v4h-4zM24 152h4v4h-4zM46 152h4v4h-4zM68 152h4v4h-4zM90 152h4v4h-4zM112 152h4v4h-4zM134 152h4v4h-4zM156 152h4v4h-4zM178 152h4v4h-4zM200 152h4v4h-4zM222 152h4v4h-4zM244 152h4v4h-4zM266 152h4v4h-4zM288 152h4v4h-4zM310 152h4v4h-4zM332 152h4v4h-4z"/>
<g font-size="13" fill="#1a1a1a"><rect x="10" y="172" width="22" height="11" rx="5" fill="#f0a04b"/><text x="40" y="182">fünf Löcher, innen verbunden</text><rect x="10" y="194" width="22" height="11" rx="5" fill="#4a7ebb" opacity=".55"/><text x="40" y="204">Stromschiene, längs verbunden</text></g>
</svg>
~~~

- Immer **fünf Löcher** quer zur Mitte gehören zusammen.
- Die Rille in der Mitte **trennt** beide Seiten. Genau darüber sitzen Chips.
- Außen laufen Plus und Minus der Länge nach. Bei manchen Brettern sind sie in der Mitte unterbrochen.

> Achtung: Stecke nie beide Beine einer LED in dieselbe Fünfergruppe. Dann fließt der Strom einfach an ihr vorbei.

# Messen mit dem Multimeter
- **Spannung**: Messspitzen **neben** das Bauteil halten (parallel), Strom bleibt an.
- **Strom**: Kreis **auftrennen** und das Gerät dazwischenschalten (in Reihe). Dazu die Buchse umstecken!
- **Widerstand**: nur **ohne** Strom, am besten das Bauteil einzeln.
- **Durchgang**: Piept es, ist die Verbindung da. Perfekt, um Kabelbrüche zu finden.

> Achtung: Miss im **Strom**-Bereich nie direkt an Plus und Minus eines Akkus. Das ist ein Kurzschluss. Im besten Fall brennt nur die Sicherung im Gerät durch.

# Fehler finden wie ein Profi
1. **Strom da?** Spannung direkt am Bauteil messen, nicht nur am Netzteil.
2. **Polung?** LED, Elko und Chips richtig herum?
3. **Verbindung?** Kabel mit dem Durchgangspiepser prüfen.
4. **Masse?** Sind alle Teile gemeinsam an GND?
5. **Programm?** Erst jetzt, mit einem winzigen Testprogramm.

> Tipp: Halbiere das Problem. Miss in der Mitte der Schaltung. Stimmt es dort, liegt der Fehler dahinter, sonst davor.

= Zusammenfassung
- Ein Schaltplan zeigt Verbindungen, keine Orte
- Punkt = verbunden, Kreuzung ohne Punkt = nicht verbunden
- Steckbrett: fünf Löcher gehören zusammen, die Rille trennt
- Spannung parallel messen, Strom in Reihe
- Fehlersuche: Strom, Polung, Verbindung, Masse, Programm

+ Ausführlich: Quellen
Fluke: Spannung, Strom, Widerstand und Durchgang messen.
SparkFun, Science Buddies und exp-tech: Aufbau eines Steckbretts.
Die Zeichen folgen der in Deutschland üblichen Norm. In amerikanischen Plänen ist der Widerstand eine Zickzacklinie.

```fragen
[
  { "frage": "Zwei Linien kreuzen sich im Schaltplan ohne Punkt. Was heißt das?", "richtig": "Sie sind nicht verbunden.", "falsch": ["Sie sind fest verlötet.", "Dort sitzt ein Taster.", "Dort fehlt ein Bauteil."], "erklaerung": "Nur ein Punkt bedeutet: Hier sind die Drähte verbunden." },
  { "frage": "Wie misst du die Spannung an einem Bauteil?", "richtig": "parallel dazu", "falsch": ["in Reihe dazu", "nur ohne Strom", "nur am Netzteil"], "erklaerung": "Beide Messspitzen kommen links und rechts neben das Bauteil." },
  { "frage": "Wie misst du den Strom?", "richtig": "Kreis auftrennen, Messgerät dazwischen", "falsch": ["beide Spitzen an Plus und Minus", "Messgerät neben das Bauteil halten", "Strom ausschalten und dann messen"], "erklaerung": "Der ganze Strom muss durch das Messgerät fließen." },
  { "frage": "Du misst im Strombereich direkt an Plus und Minus eines Akkus. Was passiert?", "richtig": "ein Kurzschluss", "falsch": ["gar nichts", "der Akku lädt auf", "du siehst die Spannung"], "erklaerung": "Im Strombereich ist das Gerät fast wie ein blanker Draht." },
  { "frage": "Wie viele Löcher einer Gruppe sind im Steckbrett miteinander verbunden?", "antwort": "5", "modus": "zahl", "toleranz": 0, "erklaerung": "Fünf auf jeder Seite der Rille." },
  { "frage": "Beim Durchgangsprüfen piept das Messgerät. Was heißt das?", "richtig": "Die Verbindung ist da.", "falsch": ["Das Kabel ist gebrochen.", "Die Spannung ist zu hoch.", "Der Akku ist fast leer."], "erklaerung": "So findest du gebrochene Kabel in Sekunden." },
  { "frage": "Den Widerstand eines Bauteils misst man am besten, während Strom fließt.", "wahr": false, "erklaerung": "Strom immer abschalten, sonst ist der Wert falsch und das Gerät kann Schaden nehmen." },
  { "frage": "In welcher Reihenfolge suchst du Fehler?", "reihenfolge": ["Kommt Spannung an?", "Stimmt die Polung?", "Sind alle Verbindungen da?", "Ist die Masse gemeinsam?", "Stimmt das Programm?"], "erklaerung": "Erst die einfachen Dinge, das Programm zum Schluss." },
  { "frage": "Woran erkennst du im Plan eine LED?", "richtig": "Dreieck mit Strich und zwei Pfeilen", "falsch": ["Rechteck mit zwei Anschlüssen", "Kreis mit dem Buchstaben M", "drei immer kürzere Striche"], "erklaerung": "Es ist das Zeichen der Diode. Die Pfeile zeigen, dass Licht herauskommt." }
]
```

```karten
Was zeigt ein Schaltplan? :: nur, was verbunden ist\nnicht, wo es liegt
Punkt an der Kreuzung :: Drähte sind verbunden\nohne Punkt: nicht verbunden
Steckbrett :: fünf Löcher gehören zusammen\ndie Rille trennt beide Seiten
Spannung messen :: parallel zum Bauteil, Strom an
Strom messen :: in Reihe, Kreis auftrennen, Buchse umstecken
Reihenfolge der Fehlersuche :: Strom, Polung, Verbindung, Masse, Programm
```
