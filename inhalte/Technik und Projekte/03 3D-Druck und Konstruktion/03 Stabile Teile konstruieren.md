---
beschreibung: Warum Teile brechen und wie du sie ohne mehr Material stärker machst
---
# Der schwache Punkt: zwischen den Schichten
Ein gedrucktes Teil ist wie ein Stapel Papier, der zusammengeklebt wurde. In der Ebene ist er stark. Ziehst du die Blätter auseinander, reißt der Kleber. Studien an PLA fanden je nach Einstellung bis zu **60 Prozent** Unterschied zwischen den Richtungen.

~~~zeichnung Derselbe Zapfen, anders herum gedruckt
<svg viewBox="0 0 360 172" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="zapfen1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1a1a1a"/></marker></defs>
<g fill="#c2c8d0"><rect x="14" y="44" width="36" height="92"/><rect x="194" y="44" width="36" height="92"/></g>
<rect x="50" y="76" width="104" height="28" fill="#f0a04b"/><path d="M58 76 V 104 M66 76 V 104 M74 76 V 104 M82 76 V 104 M90 76 V 104 M98 76 V 104 M106 76 V 104 M114 76 V 104 M122 76 V 104 M130 76 V 104 M138 76 V 104 M146 76 V 104" stroke="#1a1a1a" stroke-width="1"/><path d="M58 70 L 55 82 L 61 92 L 57 110" fill="none" stroke="#c62828" stroke-width="3.5"/>
<rect x="230" y="76" width="104" height="28" fill="#4a7ebb"/><path d="M230 83 H 334 M230 90 H 334 M230 97 H 334" stroke="#ffffff" stroke-width="1"/>
<g stroke="#1a1a1a" stroke-width="2.5"><line x1="142" y1="42" x2="142" y2="68" marker-end="url(#zapfen1)"/><line x1="322" y1="42" x2="322" y2="68" marker-end="url(#zapfen1)"/></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="84" y="22" font-weight="700">stehend gedruckt</text><text x="264" y="22" font-weight="700">liegend gedruckt</text><text x="84" y="158">reißt zwischen Schichten</text><text x="268" y="158">hält viel mehr</text></g>
</svg>
~~~

> Merke: Leg das Teil so auf das Druckbett, dass die Kraft **entlang** der Schichten wirkt und sie nicht auseinanderzieht.

# Mehr Wände statt mehr Füllung
Viele stellen die Füllung auf 100 Prozent und wundern sich, dass es kaum hilft. Beim Biegen tragen vor allem die **äußeren** Bereiche. In einer Messung hielt ein Teil mit einer Wand 12,9 Megapascal aus, mit zehn Wänden **23,6**. Den größten Sprung gab es zwischen drei und sechs Wänden.

# Dicke zählt hoch drei
Wie steif ein Balken ist, hängt von der **dritten Potenz** seiner Höhe ab:

$$ \text{Steifigkeit} \sim b \cdot h^3 || b Breite, h Höhe in Richtung der Kraft $$

! Beispiel: Halterung doppelt so dick
2 · 2 · 2 = 8: Sie ist achtmal so steif.
Doppelt so breit bringt nur das Doppelte. Also lieber höher als breiter.

Darum funktionieren auch **Rippen**: wenig Material, aber viel Höhe.

# Runde Ecken brechen später
In einer scharfen Innenecke drängt sich die ganze Kraft auf einen Punkt. Dort beginnt der Riss. Eine **Rundung** (im CAD „Fillet“ oder „Abrundung“) verteilt sie. Das kostet dich zwei Klicks und fast kein Material.

# Die 45-Grad-Regel
Jede Schicht braucht unter sich etwas Halt. Bis etwa **45 Grad** Schräge klappt das ohne Stützen, mit guter Kühlung auch etwas mehr. Mach aus einem waagerechten Überhang lieber eine Schräge (**Fase**). Kurze **Brücken** zwischen zwei Seiten gehen auch frei in der Luft, lange hängen durch.

# Schrauben im Plastik
- **Direkt ins Plastik**: hält erstaunlich viel. In Tests trug eine M3-Schraube rund 120 Kilogramm.
- **Gewindeeinsatz** aus Messing: hielt beim Ziehen ähnlich viel, ist aber besser, wenn du **oft** auf- und zuschraubst.
- **Schraube mit Mutter**: Sie drückt die Schichten zusammen, statt sie auseinanderzuziehen.

= Zusammenfassung
- Zwischen den Schichten ist ein Teil am schwächsten
- Kraft entlang der Schichten legen
- Lieber mehr Wände als mehr Füllung
- Doppelte Höhe = achtfache Steifigkeit
- Innenecken abrunden, Überhänge bis etwa 45 Grad

+ Ausführlich: Quellen
Prusa Knowledge Base: Wände, Füllung und Überhänge.
Fachartikel zu PLA: Festigkeit in verschiedenen Druckrichtungen (bis etwa 60 Prozent Unterschied) und bei 1 bis 10 Wänden.
CNC Kitchen: Zugversuche mit Schrauben und Gewindeeinsätzen.
Technische Mechanik: Steifigkeit eines Rechteckbalkens.

```fragen
[
  { "frage": "Wo ist ein FDM-Teil am schwächsten?", "richtig": "zwischen den Schichten", "falsch": ["an der Oberseite", "in den Außenwänden", "in der ersten Schicht"], "erklaerung": "Dort sind die Schichten nur aufeinander geschmolzen." },
  { "frage": "Eine Halterung wird dreimal so hoch, sonst bleibt alles gleich. Wievielmal so steif ist sie?", "antwort": "27", "modus": "zahl", "toleranz": 0, "schwierigkeit": 2, "erklaerung": "Die Höhe zählt hoch drei: 3 · 3 · 3 = 27." },
  { "frage": "Dein Teil bricht zu leicht. Was hilft meistens am meisten?", "richtig": "mehr Wände einstellen", "falsch": ["andere Farbe nehmen", "dünnere Außenhaut", "Brim vergrößern"], "erklaerung": "Beim Biegen tragen vor allem die äußeren Bereiche." },
  { "frage": "Warum rundet man Innenecken ab?", "richtig": "Die Kraft verteilt sich, statt auf einen Punkt zu drücken.", "falsch": ["Der Drucker braucht dadurch viel weniger Zeit für das Teil.", "Das Filament kühlt an runden Stellen viel schneller aus.", "Runde Ecken brauchen grundsätzlich keine Stützen."], "erklaerung": "An scharfen Ecken beginnen die meisten Risse." },
  { "frage": "Bis zu welcher Schräge kannst du meist ohne Stützen drucken?", "antwort": "45", "modus": "zahl", "toleranz": 5, "erklaerung": "Etwa 45 Grad sind die Faustregel. Mit guter Kühlung geht oft etwas mehr." },
  { "frage": "Ein Haken soll Zug aushalten. Wie druckst du ihn?", "richtig": "liegend, damit die Schichten längs laufen", "falsch": ["stehend, damit die Schichten quer liegen", "egal, die Richtung macht keinen Unterschied", "auf dem Kopf, damit er schneller abkühlt"], "erklaerung": "Sonst zieht die Kraft die Schichten auseinander." },
  { "frage": "Wann lohnt sich ein Gewindeeinsatz besonders?", "richtig": "wenn du oft auf- und zuschraubst", "falsch": ["wenn du nie mehr daran musst", "wenn das Teil leichter werden soll", "wenn du ohne Schraube auskommst"], "erklaerung": "Beim reinen Ziehen hält eine Schraube direkt im Plastik ähnlich viel." },
  { "frage": "Doppelt so breit macht einen Balken genauso viel steifer wie doppelt so hoch.", "wahr": false, "erklaerung": "Doppelte Breite: zweimal so steif. Doppelte Höhe: achtmal so steif." },
  { "frage": "Was macht ein Teil steifer, ohne viel Material zu brauchen?", "richtig": ["Rippen", "mehr Höhe in Kraftrichtung"], "falsch": ["100 Prozent Füllung", "scharfe Innenecken"], "erklaerung": "Höhe zählt hoch drei, und Rippen bringen viel Höhe für wenig Plastik." }
]
```

```karten
Schwachstelle beim FDM-Druck :: zwischen den Schichten\nKraft also entlang der Schichten legen
Wände oder Füllung? :: Mehr Wände bringen mehr Festigkeit als mehr Füllung
Steifigkeit eines Balkens :: Breite · Höhe hoch drei\ndoppelt so hoch = achtmal so steif
Rundung (Fillet) :: verteilt die Kraft in der Ecke\nRisse entstehen später
45-Grad-Regel :: Bis etwa 45 Grad Schräge geht es ohne Stützen
Schraube, Einsatz, Mutter :: direkt: hält viel\nEinsatz: für häufiges Schrauben\nMutter: drückt die Schichten zusammen
```

```aufgaben
[
  { "titel": "Dicker machen", "aufgabe": "Deine Halterung ist 2 mm hoch und biegt sich zu stark. Du machst sie 5 mm hoch, sonst bleibt alles gleich. Wievielmal so steif ist sie dann? (auf eine Stelle nach dem Komma)", "modus": "zahl", "loesung": "15,6", "toleranz": 0.1, "tipps": ["Wievielmal so hoch ist sie?", "Diese Zahl hoch drei nehmen"], "rechenweg": ["5 : 2 = 2,5-mal so hoch", "2,5 · 2,5 · 2,5 = 15,625"], "schwierigkeit": 2 }
]
```
