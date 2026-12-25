---
beschreibung: Schnüre, Servos und Finger, die sich von selbst anpassen
---
# Dein Vorbild ist genial
Deine Hand hat **27 Knochen**. Die meisten Muskeln, die deine Finger bewegen, sitzen aber gar nicht in der Hand, sondern im **Unterarm**. Von dort ziehen lange **Sehnen** bis in die Finger. Leg eine Hand um den anderen Unterarm und bewege die Finger: Du spürst die Muskeln arbeiten.

Für Roboter ist das genauso klug: Die schweren Motoren sitzen hinten, und die Finger bleiben leicht.

# So krümmt sich ein Finger
~~~zeichnung Ein Roboterfinger von der Seite
<svg viewBox="0 0 360 158" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="finger1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1a1a1a"/></marker></defs>
<g fill="#c2c8d0"><rect x="112" y="50" width="54" height="60" rx="8"/><rect x="172" y="56" width="58" height="42" rx="8"/><rect x="236" y="58" width="50" height="38" rx="8"/><rect x="292" y="60" width="46" height="34" rx="14"/></g>
<g fill="#1a1a1a"><circle cx="169" cy="76" r="6"/><circle cx="233" cy="76" r="6"/><circle cx="289" cy="76" r="6"/></g>
<path d="M118 44 q 7 -8 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0 t 14 0" fill="none" stroke="#c07327" stroke-width="3"/>
<path d="M94 118 L120 102 L176 91 L240 89 L296 87 L324 86" fill="none" stroke="#4a7ebb" stroke-width="3.5"/><circle cx="324" cy="86" r="4.5" fill="#4a7ebb"/>
<rect x="6" y="94" width="66" height="46" rx="6" fill="#4a7ebb"/><circle cx="84" cy="118" r="13" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.5"/>
<path d="M346 88 Q 352 118 324 130" fill="none" stroke="#1a1a1a" stroke-width="2" marker-end="url(#finger1)"/>
<g font-size="13" text-anchor="middle"><text x="39" y="121" fill="#ffffff">Servo</text><text x="222" y="24" fill="#1a1a1a">Gummi streckt den Finger</text><text x="218" y="130" fill="#1a1a1a">Schnur zieht ihn krumm</text></g>
</svg>
~~~

- Auf der **Innenseite** läuft eine Schnur durch alle Glieder. Zieht der Servo daran, krümmt sich der Finger.
- Auf der **Rückseite** streckt ihn ein Gummi wieder. Manche Hände nehmen dafür eine zweite Schnur.

# Wenige Motoren, viele Gelenke
Ein Finger hat drei Gelenke, der Daumen zwei. Für jedes einen eigenen Motor? Zu schwer und zu teuer. Eine einzige Schnur bewegt alle drei zusammen, und der Finger **legt sich von selbst** um das Ding, das er greift.

Forscher aus Pisa und Genua haben so eine Hand mit **19 Gelenken** gebaut, die nur **einen** Motor braucht. Eine einfachere Fassung davon kommt sogar aus dem 3D-Drucker.

# Wie fest greift er?
! Beispiel: Vom Servo bis zur Fingerspitze
Servo: 16 kg·cm. Die Schnur sitzt 1 cm von seiner Achse, sie zieht also mit höchstens 16 kg.
Im untersten Gelenk läuft sie 0,5 cm vom Drehpunkt entfernt: 16 · 0,5 = 8 kg·cm.
Der Finger ist 8 cm lang: 8 : 8 = 1 kg an der Fingerspitze.

Aus viel Zug wird also wenig Griffkraft, und Reibung kostet noch mehr. Läuft die Schnur **weiter** vom Gelenk entfernt, greift der Finger fester. Dafür musst du mehr Schnur einziehen.

# Welches Material wofür?
- **Glieder**: PLA oder PETG mit mehreren Wänden
- **Fingerkuppen**: weiches TPU oder Silikon, sonst rutscht alles weg
- **Schnur**: geflochtene Angelschnur, weil sie sich kaum dehnt
- **Achsen**: glatte Metallstifte, weil gedruckte Zapfen schneller brechen

# Der Reihe nach bauen
1. **Einen** Finger bauen und von Hand an der Schnur ziehen.
2. Läuft er leicht, kommt der Servo dran.
3. Erst dann die anderen Finger kopieren.
4. Zum Schluss Drucksensoren und Programm.

> Tipp: Klemmt der Finger, liegt es oft an der **Reibung**. Bohre die Kanäle glatt, runde scharfe Kanten ab und lass genug Spiel in den Gelenken.

= Zusammenfassung
- Wie beim Menschen sitzen die Antriebe besser im Unterarm
- Schnur innen krümmt, Gummi außen streckt
- Eine Schnur für alle Gelenke: Der Finger passt sich dem Gegenstand an
- Griffkraft hängt vom Abstand der Schnur zum Gelenk ab
- Erst ein Finger, dann die ganze Hand
- Reibung ist der häufigste Gegner

+ Ausführlich: Quellen
Kenhub und apotheken.de: Knochen, Muskeln und Sehnen der Hand.
Catalano und andere (2014), International Journal of Robotics Research: Pisa/IIT SoftHand mit 19 Gelenken und einem Motor.
Forscher aus Bristol, Pisa und Genua (2022): günstige Fassung aus dem 3D-Drucker.
Das Rechenbeispiel ist vereinfacht und lässt Reibung weg. Materialtipps sind Erfahrungswerte aus der Praxis.

```fragen
[
  { "frage": "Wo sitzen die meisten Muskeln, die deine Finger bewegen?", "richtig": "im Unterarm", "falsch": ["in den Fingern", "im Handrücken", "in der Schulter"], "erklaerung": "Lange Sehnen übertragen den Zug bis in die Finger." },
  { "frage": "Warum setzt man die Motoren einer Roboterhand gern in den Unterarm?", "richtig": "Die Finger bleiben dadurch leicht.", "falsch": ["Dort ist mehr Strom vorhanden.", "Motoren drehen dort schneller.", "Die Finger werden dadurch schwerer."], "erklaerung": "Leichte Finger lassen sich schneller und genauer bewegen." },
  { "frage": "Wozu ist das Gummi auf der Rückseite des Fingers da?", "richtig": "Es streckt den Finger wieder.", "falsch": ["Es macht die Spitze griffiger.", "Es hält die Schnur trocken.", "Es dämpft das Geräusch."], "erklaerung": "Die Schnur kann nur ziehen, nicht drücken. Zurück geht es mit dem Gummi." },
  { "frage": "Ein Servo schafft 12 kg·cm, die Schnur sitzt 1,5 Zentimeter von der Achse. Mit wie viel Kilogramm zieht sie höchstens?", "antwort": "8", "modus": "zahl", "toleranz": 0, "erklaerung": "12 : 1,5 = 8 Kilogramm." },
  { "frage": "Was ist der große Vorteil, wenn eine Schnur alle drei Gelenke bewegt?", "richtig": "Der Finger passt sich dem Gegenstand an.", "falsch": ["Jedes Gelenk lässt sich einzeln steuern.", "Die Hand braucht gar keinen Motor mehr.", "Die Schnur dehnt sich dadurch weniger."], "erklaerung": "Stößt ein Glied an, krümmen sich die anderen einfach weiter." },
  { "frage": "Warum nimmt man gern geflochtene Angelschnur?", "richtig": "Sie dehnt sich kaum.", "falsch": ["Sie leitet Strom.", "Sie ist elastisch wie Gummi.", "Sie schmilzt nicht."], "erklaerung": "Dehnt sich die Schnur, kommt die Bewegung des Servos nicht im Finger an." },
  { "frage": "In welcher Reihenfolge baust du am besten?", "reihenfolge": ["einen Finger bauen", "von Hand an der Schnur ziehen", "den Servo anschließen", "die anderen Finger kopieren"], "erklaerung": "So findest du Fehler, bevor du sie fünfmal gedruckt hast." },
  { "frage": "Läuft die Schnur bei gleichem Zug weiter vom Gelenk entfernt, greift der Finger fester.", "wahr": true, "erklaerung": "Der Hebel wird größer. Dafür musst du mehr Schnur einziehen." },
  { "frage": "Was hilft gegen zu viel Reibung?", "richtig": ["scharfe Kanten abrunden", "die Kanäle glatt bohren"], "falsch": ["die Gelenke enger machen", "eine rauere Schnur nehmen"], "erklaerung": "Auch genug Spiel in den Gelenken hilft." }
]
```

```karten
Hand des Menschen :: 27 Knochen\ndie meisten Fingermuskeln sitzen im Unterarm
Sehnenprinzip :: Schnur auf der Innenseite krümmt\nGummi auf der Rückseite streckt
Eine Schnur, viele Gelenke :: Der Finger legt sich von selbst um den Gegenstand
Zug der Schnur :: Drehmoment des Servos geteilt durch Abstand der Schnur von der Achse
Fingerkuppen :: weiches TPU oder Silikon, damit nichts rutscht
Klemmender Finger :: meistens Reibung\nKanäle glätten, Kanten abrunden, mehr Spiel
```
