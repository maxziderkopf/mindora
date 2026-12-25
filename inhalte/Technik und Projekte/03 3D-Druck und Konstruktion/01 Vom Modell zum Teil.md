---
beschreibung: Wie aus einem Plastikfaden Schicht für Schicht ein Gegenstand wird
---
# Eine Heißklebepistole auf Schienen
Ein normaler 3D-Drucker schmilzt einen Plastikfaden, das **Filament**, und legt damit eine hauchdünne Schicht. Dann rückt er ein Stück höher und legt die nächste darauf. Nach ein paar hundert Schichten steht dein Teil da.

~~~zeichnung So entsteht ein Teil beim FDM-Druck
<svg viewBox="0 0 360 190" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="20" y="160" width="320" height="12" rx="3" fill="#4d5866"/>
<g fill="#4a7ebb"><rect x="70" y="146" width="180" height="13" rx="6"/><rect x="70" y="132" width="180" height="13" rx="6"/><rect x="70" y="118" width="180" height="13" rx="6"/><rect x="70" y="104" width="180" height="13" rx="6"/></g><rect x="70" y="90" width="112" height="13" rx="6" fill="#f0a04b"/>
<path d="M175 8 V 40" stroke="#f0a04b" stroke-width="7"/><path d="M152 38 H 198 V 62 L 182 88 H 168 L 152 62 z" fill="#c2c8d0" stroke="#1a1a1a" stroke-width="2"/>
<g font-size="13" fill="#1a1a1a"><text x="190" y="22">Filament</text><text x="208" y="56">heiße Düse</text><text x="260" y="130">fertige</text><text x="260" y="146">Schichten</text><text x="60" y="101" text-anchor="end">neu</text><text x="180" y="187" text-anchor="middle">Druckbett</text></g>
</svg>
~~~

# Drei Verfahren, die du kennen solltest
- **FDM**: schmilzt Filament. Günstig und stabil, aber man sieht die Schichten. Fast alle Drucker zu Hause arbeiten so.
- **SLA**: Licht härtet flüssiges Harz. Extrem fein, gut für Figuren. Flüssiges Harz reizt aber die Haut, also immer mit **Handschuhen**.
- **SLS**: Ein Laser verschmilzt Pulver. Sehr stabil und ohne Stützen, aber teuer. Das machen eher Firmen.

# In vier Schritten zum Teil
1. **Konstruieren**: in einem CAD-Programm zeichnen oder ein fertiges Modell laden.
2. **Exportieren**: als STL oder 3MF speichern.
3. **Slicen**: Der Slicer schneidet das Modell in Schichten und schreibt den G-Code, also die Fahrbefehle.
4. **Drucken**: Die ersten Schichten anschauen, dann laufen lassen.

> Tipp: Geh im Slicer immer die **Vorschau** Schicht für Schicht durch. Teile, die in der Luft schweben, siehst du dort sofort.

# Die Einstellungen, auf die es ankommt
- **Schichthöhe**: meist 0,2 Millimeter bei einer Düse von 0,4 Millimetern. Mehr als etwa 80 Prozent der Düse geht nicht gut.
- **Wände**: wie viele Linien außen herumlaufen. Davon hängt die Festigkeit am stärksten ab.
- **Füllung**: das Muster im Inneren. Für die meisten Teile reichen laut Prusa 10 bis 20 Prozent.
- **Stützen**: Gerüste unter Teilen, die sonst in der Luft hängen.
- **Brim**: ein dünner Rand um die erste Schicht, damit nichts abreißt.

! Beispiel: Wie viele Schichten?
Dein Teil ist 40 mm hoch, die Schichthöhe ist 0,2 mm.
40 : 0,2 = 200 Schichten
Mit 0,1 mm wären es 400. Der Druck wird feiner, dauert aber ungefähr doppelt so lang.

# Was kostet so ein Teil?
Der Slicer zeigt dir das Gewicht. Den Rest macht ein Dreisatz.

! Beispiel: 35 Gramm, die Rolle (1 kg) kostet 20 Euro
35 : 1.000 · 20 = 0,70 Euro
Dazu kommt ein bisschen Strom. Teuer wird es erst durch **Fehldrucke**.

= Zusammenfassung
- FDM schmilzt Filament und legt Schicht auf Schicht
- SLA: Licht und Harz, SLS: Laser und Pulver
- Konstruieren, exportieren, slicen, drucken
- Schichthöhe: Höhe geteilt durch Schichthöhe ergibt die Zahl der Schichten
- Immer erst die Vorschau ansehen

+ Ausführlich: Quellen
Formlabs: Vergleich von FDM, SLA und SLS und Umgang mit Harz.
Prusa Knowledge Base: Schichthöhe, Wände und Füllung.
Die Rechenbeispiele wurden nachgerechnet. Der Filamentpreis ist ein Beispiel.

```fragen
[
  { "frage": "Was macht der Slicer?", "richtig": "Er zerlegt das Modell in Schichten.", "falsch": ["Er schneidet das Filament zurecht.", "Er zeichnet das Modell von allein.", "Er trennt die Stützen vom Teil."], "erklaerung": "Heraus kommt der G-Code mit allen Fahrbefehlen." },
  { "frage": "Bring die Schritte in die richtige Reihenfolge.", "reihenfolge": ["konstruieren", "als STL oder 3MF exportieren", "slicen", "drucken"], "erklaerung": "Erst das Modell, dann die Fahrbefehle, dann das Teil." },
  { "frage": "Dein Teil ist 36 Millimeter hoch, die Schichthöhe ist 0,15 Millimeter. Wie viele Schichten sind das?", "antwort": "240", "modus": "zahl", "toleranz": 0, "erklaerung": "36 : 0,15 = 240 Schichten." },
  { "frage": "Welches Verfahren arbeitet mit flüssigem Harz?", "richtig": "SLA", "falsch": ["FDM", "SLS", "CAD"], "erklaerung": "Licht härtet das Harz Schicht für Schicht aus." },
  { "frage": "Du halbierst die Schichthöhe. Was passiert?", "richtig": "Der Druck wird feiner und dauert länger.", "falsch": ["Der Druck wird gröber und geht schneller.", "Der Druck wird feiner und geht schneller.", "Es ändert sich nur die Farbe des Teils."], "erklaerung": "Es sind doppelt so viele Schichten nötig." },
  { "frage": "Ein Teil wiegt 60 Gramm, die Rolle mit 1 Kilogramm kostet 25 Euro. Wie viel Euro kostet das Material?", "antwort": "1,5", "modus": "zahl", "toleranz": 0, "erklaerung": "60 : 1.000 · 25 = 1,50 Euro." },
  { "frage": "Wann brauchst du Stützen?", "richtig": "wenn ein Stück sonst in der Luft hängt", "falsch": ["wenn das Teil besonders schwer wird", "wenn die Füllung unter 50 Prozent liegt", "wenn das Druckbett frisch geputzt ist"], "erklaerung": "Die Düse kann nicht ins Leere drucken." },
  { "frage": "Was stimmt für den FDM-Druck?", "richtig": ["Er schmilzt einen Plastikfaden.", "Man sieht oft die Schichten."], "falsch": ["Er braucht einen Laser.", "Er arbeitet mit Pulver."], "erklaerung": "Laser und Pulver gehören zu SLS." },
  { "frage": "Flüssiges Harz für SLA-Drucker darfst du ruhig mit bloßen Händen anfassen.", "wahr": false, "erklaerung": "Es reizt die Haut und kann mit der Zeit eine Allergie auslösen. Handschuhe anziehen und lüften." }
]
```

```karten
FDM :: schmilzt Filament und legt es Schicht für Schicht ab
SLA :: Licht härtet flüssiges Harz\nsehr fein, Handschuhe nötig
SLS :: Laser verschmilzt Pulver\nstabil, ohne Stützen, teuer
Slicer :: zerlegt das Modell in Schichten und schreibt den G-Code
Schichthöhe :: meist 0,2 mm bei einer Düse von 0,4 mm\nhöchstens etwa 80 Prozent der Düse
Stützen und Brim :: Stützen: Gerüst unter Überhängen\nBrim: Rand für besseren Halt
```
