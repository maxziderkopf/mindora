---
beschreibung: Raten, Fehler messen, ein bisschen nachstellen, millionenfach
---
# Lernen heißt: Gewichte verstellen
Am Anfang sind alle Gewichte **zufällig**. Das Netz rät wild. Dann läuft immer wieder derselbe Kreis:

1. **Raten**: Ein Beispiel hineingeben und die Antwort anschauen.
2. **Fehler messen**: Wie weit liegt sie daneben? Diese Zahl heißt **Loss**.
3. **Schuldige suchen**: Rückwärts ausrechnen, welches Gewicht wie viel zum Fehler beigetragen hat. Das ist die **Backpropagation**.
4. **Nachstellen**: Jedes Gewicht ein kleines Stück in die bessere Richtung drehen.

Große Netze wiederholen das viele Millionen Mal.

# Bergab im Nebel
Stell dir vor, du stehst im dichten Nebel am Berg und willst ins Tal. Du siehst nichts, spürst aber, wo es **bergab** geht. Also machst du einen kleinen Schritt dorthin und fühlst neu. Genau so findet das Netz den kleinsten Fehler. Das Verfahren heißt **Gradientenabstieg**.

~~~zeichnung Schritt für Schritt zum kleinsten Fehler
<svg viewBox="0 0 360 196" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<line x1="46" y1="152" x2="350" y2="152" stroke="#1a1a1a" stroke-width="1.5"/><line x1="46" y1="8" x2="46" y2="152" stroke="#1a1a1a" stroke-width="1.5"/>
<path d="M46.0 21.0 L52.3 31.5 L58.5 41.6 L64.8 51.2 L71.0 60.4 L77.2 69.1 L83.5 77.4 L89.8 85.3 L96.0 92.7 L102.2 99.6 L108.5 106.1 L114.8 112.1 L121.0 117.7 L127.3 122.9 L133.5 127.6 L139.7 131.9 L146.0 135.7 L152.3 139.0 L158.5 141.9 L164.7 144.4 L171.0 146.4 L177.2 148.0 L183.5 149.1 L189.8 149.8 L196.0 150.0 L202.2 149.8 L208.5 149.1 L214.8 148.0 L221.0 146.4 L227.2 144.4 L233.5 141.9 L239.7 139.0 L246.0 135.7 L252.2 131.9 L258.5 127.6 L264.7 122.9 L271.0 117.7 L277.2 112.1 L283.5 106.1 L289.8 99.6 L296.0 92.7 L302.3 85.3 L308.5 77.4 L314.8 69.1 L321.0 60.4 L327.2 51.2 L333.5 41.6 L339.8 31.5 L346.0 21.0" fill="none" stroke="#4a7ebb" stroke-width="3"/><circle cx="71.0" cy="60.4" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/><circle cx="121.0" cy="117.7" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/><circle cx="151.0" cy="138.4" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/><circle cx="169.0" cy="145.8" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/><circle cx="179.8" cy="148.5" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/><circle cx="186.3" cy="149.5" r="6" fill="#c07327" stroke="#1a1a1a" stroke-width="1"/>
<g font-size="13" fill="#1a1a1a"><text x="85" y="62">Start: w = 3</text><text x="196" y="170" text-anchor="middle" font-weight="700">Ziel: w = 5</text><text x="350" y="190" text-anchor="end">Gewicht w</text><text transform="translate(30 80) rotate(-90)" text-anchor="middle">Fehler</text></g>
</svg>
~~~

! Beispiel: Ein Netz mit nur einem Gewicht
Aufgabe: Eingabe 2, richtige Antwort 10. Das Netz rechnet w · 2 und startet mit w = 3.
Raten: 3 · 2 = 6. Fehler: 10 − 6 = 4.
Nachstellen: w = 3 + 0,1 · 4 · 2 = 3,8
Nächste Runde: 3,8 · 2 = 7,6. Der Fehler ist nur noch 2,4.
Nach vielen Runden landet w bei 5, und 5 · 2 ist genau 10.

~~~python Probier es selbst aus
w = 3
for runde in range(20):
    fehler = 10 - w * 2
    w = w + 0.1 * fehler * 2
print(round(w, 2))   # 5.0
~~~

# Die Lernrate: Wie groß ist der Schritt?
Die 0,1 im Beispiel ist die **Lernrate**.

- Zu **klein**: Das Lernen dauert ewig.
- Zu **groß**: Das Netz springt über das Tal hinweg und wird sogar schlechter.

# Auswendig gelernt ist nicht verstanden
Kennst du das? Du hast alle Übungsaufgaben auswendig gelernt, und im Test kommt eine neue. Netzen passiert das auch. Sie merken sich dann die Beispiele, statt das Muster zu finden. Das heißt **Überanpassung** (Overfitting).

Darum hält man einen Teil der Daten zurück. Mit den **Trainingsdaten** wird gelernt, mit den **Testdaten** geprüft.

> Merke: Gut ist ein Netz erst, wenn es bei Beispielen richtig liegt, die es **noch nie gesehen** hat.

# Drei Arten zu lernen
- **Überwacht**: Zu jedem Beispiel gibt es die richtige Antwort. Etwa Fotos mit dem Zettel „Katze“.
- **Unüberwacht**: Es gibt keine Antworten, das Netz sortiert Ähnliches zusammen.
- **Bestärkend**: Ausprobieren und Punkte sammeln, wie in einem Spiel. So wurde AlphaGo stark.

# Schlechte Daten, schlechtes Netz
Ein Netz lernt alles, was in den Daten steckt, auch Unsinn. Zeigst du ihm Wölfe **nur** im Schnee, hält es am Ende den Schnee für das Wichtige. Forscher haben genau so ein Netz absichtlich gebaut, um das zu zeigen.

= Zusammenfassung
- Lernen: raten, Fehler messen, rückwärts rechnen, Gewichte nachstellen
- Gradientenabstieg: immer ein kleiner Schritt bergab
- Lernrate zu klein: ewig, zu groß: springt vorbei
- Überanpassung: auswendig gelernt statt verstanden
- Mit Testdaten prüfen, die das Netz nicht kennt

+ Ausführlich: Quellen
Google, Machine Learning Crash Course: Loss, Gradientenabstieg, Lernrate, Backpropagation und Überanpassung.
Ribeiro, Singh und Guestrin (2016): Das Netz, das Wölfe am Schnee erkannte.
Das Zahlenbeispiel wurde nachgerechnet.

```fragen
[
  { "frage": "Bring die Schritte beim Lernen in die richtige Reihenfolge.", "reihenfolge": ["Antwort raten", "Fehler messen", "ausrechnen, welches Gewicht schuld ist", "Gewichte ein Stück verändern"], "erklaerung": "Danach geht es mit dem nächsten Beispiel von vorn los." },
  { "frage": "Was ist der Loss?", "richtig": "eine Zahl dafür, wie falsch das Netz liegt", "falsch": ["die Zeit, die ein Training insgesamt braucht", "die Zahl der Neuronen in einer Schicht", "ein Beispiel, das verloren gegangen ist"], "erklaerung": "Beim Training soll diese Zahl immer kleiner werden." },
  { "frage": "Was passiert, wenn die Lernrate viel zu groß ist?", "richtig": "Das Netz springt über das Ziel hinaus.", "falsch": ["Das Netz lernt sicher, aber sehr langsam.", "Das Netz vergisst alle seine Schichten.", "Das Netz braucht keine Beispiele mehr."], "erklaerung": "Die Schritte sind dann zu groß, um das Tal zu treffen." },
  { "frage": "Ein Gewicht ist 4, die Eingabe 2, die richtige Antwort 10, die Lernrate 0,1. Wie groß ist das neue Gewicht? (w + 0,1 · Fehler · Eingabe)", "antwort": "4,4", "modus": "zahl", "toleranz": 0, "schwierigkeit": 3, "erklaerung": "Geraten: 8, Fehler: 2. Neu: 4 + 0,1 · 2 · 2 = 4,4." },
  { "frage": "Ein Netz löst alle Trainingsbeispiele perfekt, versagt aber bei neuen. Wie heißt das?", "richtig": "Überanpassung", "falsch": ["Backpropagation", "Gradientenabstieg", "Aktivierung"], "erklaerung": "Es hat auswendig gelernt statt das Muster zu verstehen." },
  { "frage": "Warum hält man Testdaten zurück?", "richtig": "um mit unbekannten Beispielen zu prüfen", "falsch": ["um beim Training Strom zu sparen", "um die Lernrate kleiner zu machen", "um das Netz schneller zu machen"], "erklaerung": "Nur so sieht man, ob das Netz wirklich etwas verstanden hat." },
  { "frage": "Ein Programm lernt ein Spiel, indem es ausprobiert und Punkte sammelt. Welche Art ist das?", "richtig": "bestärkendes Lernen", "falsch": ["überwachtes Lernen", "unüberwachtes Lernen", "Auswendiglernen"], "erklaerung": "So lernte zum Beispiel AlphaGo." },
  { "frage": "Ein Netz sieht Wölfe immer nur im Schnee. Was kann passieren?", "richtig": "Es achtet auf den Schnee statt auf das Tier.", "falsch": ["Es erkennt Wölfe danach überall fehlerfrei.", "Es löscht alle Bilder mit Schnee von selbst.", "Es fragt nach mehr Bildern aus dem Sommer."], "erklaerung": "Das Netz lernt, was in den Daten steckt, nicht was du meinst." },
  { "frage": "Vor dem Training sind die Gewichte eines Netzes meist zufällig.", "wahr": true, "erklaerung": "Darum rät es am Anfang nur." }
]
```

```karten
Loss :: Zahl, die sagt, wie falsch das Netz liegt
Backpropagation :: rechnet rückwärts aus, welches Gewicht wie viel zum Fehler beiträgt
Gradientenabstieg :: immer einen kleinen Schritt in Richtung kleinerer Fehler
Lernrate :: Größe der Schritte\nzu klein: langsam\nzu groß: springt vorbei
Überanpassung (Overfitting) :: Trainingsbeispiele auswendig gelernt\nbei Neuem schlecht
Trainingsdaten und Testdaten :: mit den einen lernen, mit den anderen prüfen
Drei Arten zu lernen :: überwacht, unüberwacht, bestärkend
```
