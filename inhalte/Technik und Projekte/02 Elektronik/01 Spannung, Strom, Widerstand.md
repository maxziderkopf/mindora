---
beschreibung: Drei Größen und eine Formel, mit der du fast alles berechnest
---
# Strom ist fast wie Wasser
Stell dir einen Gartenschlauch vor. Der **Druck** treibt das Wasser an, und je enger der Schlauch, desto weniger kommt durch. In Kabeln ist es ähnlich:

- **Spannung** (U) ist der Druck. Einheit: **Volt**
- **Strom** (I) ist die Menge, die pro Sekunde fließt. Einheit: **Ampere**
- **Widerstand** (R) ist die enge Stelle. Einheit: **Ohm**, geschrieben Ω

Einen Unterschied gibt es aber: Aus einem offenen Schlauch läuft Wasser heraus. Aus einem offenen Kabel kommt nichts. Strom braucht einen **geschlossenen Kreis**.

~~~zeichnung Nur im geschlossenen Kreis fließt Strom
<svg viewBox="0 0 360 172" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<path d="M70 62 V 34 H 126 M 226 34 H 296 V 62 M 296 108 V 140 H 70 V 108" fill="none" stroke="#1a1a1a" stroke-width="2.5"/>
<rect x="40" y="62" width="60" height="46" rx="6" fill="#4a7ebb"/><rect x="126" y="20" width="100" height="28" fill="#f0a04b" stroke="#1a1a1a" stroke-width="2"/><circle cx="296" cy="85" r="23" fill="#ffd54a" stroke="#1a1a1a" stroke-width="2"/>
<g fill="#c07327"><path d="M256 26 L 270 34 L 256 42 z"/><path d="M192 132 L 178 140 L 192 148 z"/></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="70" y="90" fill="#ffffff" font-weight="700">9 Volt</text><text x="176" y="39">Widerstand</text><text x="296" y="90" font-weight="700">LED</text><text x="54" y="54" font-size="15" font-weight="700">+</text><text x="54" y="124" font-size="15" font-weight="700">−</text><text x="185" y="166">Der Strom läuft von Plus nach Minus</text></g>
</svg>
~~~

> Info: Diese Richtung wurde festgelegt, bevor man Elektronen kannte. In Wirklichkeit laufen sie andersherum. Beim Rechnen stört das nicht.

# Das ohmsche Gesetz
$$ U = R \cdot I || U in Volt, R in Ohm, I in Ampere $$

Kennst du zwei der drei Werte, bekommst du den dritten:

- Strom: I = U : R
- Widerstand: R = U : I

! Beispiel: 9 Volt an 450 Ohm
I = 9 : 450 = 0,02 Ampere = 20 Milliampere (mA)

# Warum jede LED einen Widerstand braucht
Eine LED bremst den Strom kaum selbst. Ohne Widerstand steigt er, bis sie durchbrennt. Eine rote LED braucht etwa **2 Volt**, eine blaue oder weiße etwa **3 Volt**. Den Rest muss der Widerstand übernehmen:

$$ R = \frac{U - U_{LED}}{I} || Vorwiderstand für eine LED $$

! Beispiel: Rote LED am Arduino (5 Volt, 20 mA)
Rest für den Widerstand: 5 − 2 = 3 Volt
R = 3 : 0,02 = 150 Ohm
Hast du den Wert nicht da, nimm den nächst**größeren**, zum Beispiel 220 Ohm. Sie leuchtet dann nur etwas schwächer.

> Achtung: Rechne immer in Ampere. 20 mA sind 0,02 Ampere. Wer mit 20 rechnet, liegt um das Tausendfache daneben.

# Leistung: Wie viel schafft das?
$$ P = U \cdot I || P Leistung in Watt $$

Ein Ladegerät mit 5 Volt und 2 Ampere liefert 10 Watt. In einem Widerstand wird die Leistung zu **Wärme**. Die kleinen Standardtypen halten meist nur 0,25 Watt aus.

# Wie lange hält der Akku?
Die Kapazität steht in **mAh** drauf: So viele Milliampere liefert er eine Stunde lang.

! Beispiel: 2.000 mAh, dein Roboter braucht 200 mA
2.000 : 200 = 10 Stunden. In echt etwas weniger, weil man einen Akku nie ganz leer macht.

= Zusammenfassung
- Spannung treibt an, Strom fließt, Widerstand bremst
- Strom fließt nur im geschlossenen Kreis
- U = R · I und P = U · I
- Jede LED braucht einen Vorwiderstand
- Laufzeit = Kapazität geteilt durch Strom

+ Ausführlich: Quellen
Fachartikel zu Vorwiderständen (Elektronik-Kompendium, mikrocontroller.net): LED-Spannungen und Formel.
Ohmsches Gesetz und Leistung: Schulwissen Physik, alle Beispiele wurden nachgerechnet.
Moderne LEDs leuchten oft schon mit 5 bis 10 Milliampere hell genug.

```fragen
[
  { "frage": "Welche Größe ist wie der Druck im Gartenschlauch?", "richtig": "Spannung", "falsch": ["Strom", "Widerstand", "Leistung"], "erklaerung": "Die Spannung treibt den Strom an, so wie der Druck das Wasser." },
  { "frage": "An einem Widerstand von 100 Ohm liegen 5 Volt an. Wie viel Ampere fließen?", "antwort": "0,05", "modus": "zahl", "toleranz": 0, "erklaerung": "I = U : R = 5 : 100 = 0,05 Ampere, also 50 Milliampere." },
  { "frage": "Die Spannung bleibt gleich, der Widerstand wird doppelt so groß. Was passiert mit dem Strom?", "richtig": "Er halbiert sich.", "falsch": ["Er verdoppelt sich.", "Er bleibt gleich.", "Er vervierfacht sich."], "erklaerung": "I = U : R. Teilst du durch das Doppelte, bleibt die Hälfte." },
  { "frage": "Warum braucht eine LED einen Vorwiderstand?", "richtig": "Sonst steigt der Strom, bis sie durchbrennt.", "falsch": ["Sonst leuchtet sie in einer falschen Farbe.", "Sonst fließt der Strom wieder rückwärts.", "Sonst reicht die Spannung nicht für sie aus."], "erklaerung": "Eine LED begrenzt den Strom nicht selbst." },
  { "frage": "Eine rote LED (2 Volt, 0,02 Ampere) soll an 9 Volt. Wie viel Ohm braucht der Vorwiderstand?", "antwort": "350", "modus": "zahl", "toleranz": 0, "schwierigkeit": 3, "erklaerung": "(9 − 2) : 0,02 = 350 Ohm. Kaufen kannst du zum Beispiel 390 Ohm." },
  { "frage": "Aus einem offenen Kabelende fließt der Strom heraus wie Wasser aus einem Schlauch.", "wahr": false, "erklaerung": "Strom braucht einen geschlossenen Kreis. Ohne Kreis fließt nichts." },
  { "frage": "Ein Ladegerät liefert 9 Volt und 3 Ampere. Wie viel Watt sind das?", "antwort": "27", "modus": "zahl", "toleranz": 0, "erklaerung": "P = U · I = 9 · 3 = 27 Watt." },
  { "frage": "Welche Paare stimmen?", "richtig": ["Strom: Ampere", "Widerstand: Ohm"], "falsch": ["Spannung: Watt", "Leistung: Volt"], "erklaerung": "Spannung misst man in Volt, Leistung in Watt." },
  { "frage": "Ein Akku hat 3.000 mAh, dein Roboter braucht 500 mA. Wie viele Stunden reicht er höchstens?", "antwort": "6", "modus": "zahl", "toleranz": 0, "erklaerung": "3.000 : 500 = 6 Stunden, in echt etwas weniger." }
]
```

```karten
Spannung (U) :: der Druck, der den Strom antreibt\nEinheit: Volt
Strom (I) :: die Menge, die pro Sekunde fließt\nEinheit: Ampere
Widerstand (R) :: bremst den Strom\nEinheit: Ohm (Ω)
Ohmsches Gesetz :: U = R · I
Leistung (P) :: P = U · I\nEinheit: Watt
Vorwiderstand einer LED :: (Spannung der Quelle − Spannung der LED) : Strom
Laufzeit eines Akkus :: Kapazität : Strom\n2.000 mAh : 200 mA = 10 Stunden
```

```aufgaben
[
  { "titel": "Blaue LED am Arduino", "aufgabe": "Eine blaue LED braucht 3 Volt und soll mit 10 mA leuchten. Dein Arduino liefert 5 Volt. Wie viel Ohm muss der Vorwiderstand haben?", "modus": "zahl", "loesung": "200", "toleranz": 0, "tipps": ["Wie viel Volt bleiben für den Widerstand übrig?", "10 mA sind 0,01 Ampere."], "rechenweg": ["Rest für den Widerstand: 5 − 3 = 2 Volt", "R = 2 : 0,01 = 200 Ohm", "Kaufen kannst du zum Beispiel 220 Ohm."], "schwierigkeit": 2 }
]
```
