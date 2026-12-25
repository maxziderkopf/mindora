---
beschreibung: Fünf Teile, mit denen du fast jede Schaltung verstehst
---
# Der Widerstand und seine Ringe
Auf so ein kleines Teil passt keine Zahl. Darum trägt es **farbige Ringe**. Bei vier Ringen sind die ersten zwei Ziffern, der dritte sagt, wie viele Nullen folgen, und der vierte ist die Genauigkeit.

~~~zeichnung Braun, Grün, Braun, Gold: 150 Ohm
<svg viewBox="0 0 360 122" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<line x1="16" y1="38" x2="344" y2="38" stroke="#7d8794" stroke-width="5"/><rect x="74" y="12" width="212" height="52" rx="16" fill="#ecd9b0" stroke="#1a1a1a" stroke-width="2"/>
<rect x="98" y="13" width="16" height="50" fill="#7a4a21"/><rect x="142" y="13" width="16" height="50" fill="#2e9b4f"/><rect x="186" y="13" width="16" height="50" fill="#7a4a21"/><rect x="246" y="13" width="16" height="50" fill="#c9a227"/>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><g font-weight="700"><text x="106" y="86">1</text><text x="150" y="86">5</text><text x="194" y="86">eine 0</text><text x="254" y="86">± 5 %</text></g><g font-size="12"><text x="106" y="106">braun</text><text x="150" y="106">grün</text><text x="194" y="106">braun</text><text x="254" y="106">gold</text></g></g>
</svg>
~~~

Die Farben von 0 bis 9: schwarz, braun, rot, orange, gelb, grün, blau, violett, grau, weiß.

> Tipp: Ab Rot läuft es bis Violett wie ein Regenbogen. Und wenn du unsicher bist: Miss einfach nach.

# Der Kondensator: ein Mini-Akku
Er nimmt blitzschnell Energie auf und gibt sie blitzschnell wieder ab. Viel passt nicht hinein, aber für kurze Einbrüche reicht es:

- Neben einem Motor **puffert** er den Stromstoß beim Anlaufen.
- Neben einem Chip schluckt er kleine Störungen.

> Achtung: Ein **Elko** (die kleine Dose) hat Plus und Minus. Falsch herum kann er platzen. Der helle Streifen markiert **Minus**.

# Die Diode: eine Einbahnstraße
Sie lässt Strom nur in **eine** Richtung durch. Der Ring markiert das Ende, an dem er herauskommt. Eine **LED** ist eine Diode, die dabei leuchtet. Ihr **langes** Bein gehört an Plus.

# Der Transistor: ein Schalter ohne Finger
Ein Arduino-Pin liefert dauerhaft nur rund **20 Milliampere**. Für eine LED reicht das, für einen Motor nie. Hier hilft ein **MOSFET**: Ein winziges Signal am Eingang schaltet einen großen Strom.

~~~zeichnung So schaltet ein Arduino einen Motor
<svg viewBox="0 0 360 214" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="mosfet1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1a1a1a"/></marker></defs>
<g fill="none" stroke="#1a1a1a" stroke-width="2.5"><path d="M230 22 V 46 M230 80 V 116 M230 150 V 192 M230 32 H 306 V 54 M306 76 V 98 H 230 M48 150 V 184 H 230"/><path d="M216 192 H 244 M221 199 H 239 M226 206 H 234"/><path d="M294 54 H 318" stroke-width="3"/><path d="M89 133 H 187" marker-end="url(#mosfet1)"/></g>
<path d="M295 76 H 317 L 306 56 z" fill="#1a1a1a"/>
<rect x="190" y="46" width="80" height="34" rx="17" fill="#f0a04b"/><rect x="190" y="116" width="80" height="34" rx="6" fill="#4a7ebb"/><rect x="8" y="116" width="80" height="34" rx="6" fill="#c2c8d0"/>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="230" y="15">Plus vom Akku</text><text x="230" y="68" font-weight="700">Motor</text><text x="230" y="138" fill="#ffffff" font-weight="700">MOSFET</text><text x="48" y="138" font-weight="700">Arduino</text><text x="139" y="124">kleines Signal</text><text x="139" y="177">gemeinsame Masse</text><text x="178" y="102">großer Strom</text><text x="341" y="70">Diode</text></g>
</svg>
~~~

- Nimm einen **Logic-Level**-Typ. Nur der schaltet mit 5 Volt richtig durch.
- Die **Diode** neben dem Motor ist Pflicht. Beim Abschalten erzeugt seine Spule eine hohe Spannungsspitze, die sonst den MOSFET zerstört.
- Ein Widerstand mit 10 kΩ vom Eingang nach Masse hält ihn beim Einschalten sicher aus.

# Der Taster und das Schweben
Ist ein Taster offen, hängt der Eingang in der Luft und liefert **zufällige Werte**. Ein Widerstand nach Plus gibt ihm einen festen Zustand. Der Arduino hat so einen **Pullup** schon eingebaut:

~~~cpp Gedrückt heißt hier LOW
pinMode(2, INPUT_PULLUP);
if (digitalRead(2) == LOW) {
  // Taster ist gedrückt
}
~~~

= Zusammenfassung
- Widerstand: zwei Ziffern, Zahl der Nullen, Genauigkeit
- Kondensator puffert kurz, ein Elko hat eine feste Richtung
- Diode: Strom nur in eine Richtung
- MOSFET: kleines Signal schaltet großen Strom
- Motor immer mit Diode, nie direkt an den Pin

+ Ausführlich: Quellen
Universität Göttingen: Farbcode von Widerständen.
mikrocontroller.net: MOSFET, Freilaufdiode, Widerstand am Gate, Kondensatoren.
Arduino, Dokumentation: Uno R3 mit 20 Milliampere pro Pin, INPUT_PULLUP.

```fragen
[
  { "frage": "Ein Widerstand hat die Ringe Rot, Rot, Braun, Gold. Wie viel Ohm hat er?", "antwort": "220", "modus": "zahl", "toleranz": 0, "erklaerung": "Rot = 2, Rot = 2, Braun = eine Null: 220 Ohm." },
  { "frage": "Welches Bauteil lässt Strom nur in eine Richtung durch?", "richtig": "Diode", "falsch": ["Widerstand", "Taster", "Sicherung"], "erklaerung": "Die LED ist auch eine Diode, nur mit Licht." },
  { "frage": "Was kann passieren, wenn du einen Elko falsch herum einbaust?", "richtig": "Er kann platzen.", "falsch": ["Er lädt nur langsamer.", "Er wirkt wie eine LED.", "Er liefert mehr Strom."], "erklaerung": "Darum ist Minus mit einem hellen Streifen markiert." },
  { "frage": "Wozu brauchst du einen MOSFET?", "richtig": "Ein kleines Signal schaltet einen großen Strom.", "falsch": ["Er speichert Energie für eine lange Fahrt.", "Er misst, wie warm der Motor gerade ist.", "Er zeigt mit Licht, ob Strom vorhanden ist."], "erklaerung": "Der Arduino gibt nur den Befehl, der Strom kommt aus dem Akku." },
  { "frage": "Warum sitzt neben dem Motor eine Diode?", "richtig": "Sie fängt die Spannungsspitze beim Abschalten ab.", "falsch": ["Sie sorgt dafür, dass der Motor schneller anläuft.", "Sie leuchtet, solange der Motor sich dreht.", "Sie speichert Energie für den nächsten Start."], "erklaerung": "Ohne sie kann die Spitze den MOSFET zerstören." },
  { "frage": "Einen kleinen Motor kannst du ruhig direkt an einen Arduino-Pin anschließen.", "wahr": false, "erklaerung": "Ein Pin liefert dauerhaft nur rund 20 Milliampere. Ein Motor braucht viel mehr." },
  { "frage": "Du nutzt INPUT_PULLUP und der Taster verbindet den Pin mit Masse. Was liest der Arduino beim Drücken?", "richtig": "LOW", "falsch": ["HIGH", "1023", "einen Zufallswert"], "erklaerung": "Gedrückt zieht der Taster den Pin auf 0 Volt." },
  { "frage": "Bei welchen Bauteilen ist die Richtung wichtig?", "richtig": ["LED", "Elko"], "falsch": ["Widerstand", "Taster"], "erklaerung": "Widerstand und Taster funktionieren in beide Richtungen gleich." },
  { "frage": "Was kann ein Kondensator besonders gut?", "richtig": "kurze Einbrüche überbrücken", "falsch": ["tagelang Strom liefern", "die Spannung verdoppeln", "die Stromrichtung umdrehen"], "erklaerung": "Er ist sehr schnell, speichert aber nur wenig." }
]
```

```karten
Farbcode 0 bis 9 :: schwarz, braun, rot, orange, gelb, grün, blau, violett, grau, weiß
Vier Ringe am Widerstand :: Ziffer, Ziffer, Zahl der Nullen, Genauigkeit
Kondensator :: speichert kurz und wenig, dafür blitzschnell
Elko :: Kondensator mit Plus und Minus\nheller Streifen = Minus
LED richtig herum :: langes Bein an Plus
MOSFET :: Schalter: kleines Signal schaltet großen Strom
Pullup :: Widerstand nach Plus\nverhindert, dass ein offener Eingang schwebt
```
