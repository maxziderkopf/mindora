---
beschreibung: Warum Raketen im Nichts fliegen und Astronauten ständig fallen
---
# Abstoßen im Nichts

Stell dich auf ein Skateboard und wirf einen schweren Rucksack nach vorn. Du rollst **nach hinten**. Genau so fliegt eine Rakete: Sie schleudert heißes Gas nach unten, und das Gas drückt sie nach oben.

> Merke: Eine Rakete stößt sich **nicht** an der Luft ab, sondern an ihrem eigenen Abgas. Darum funktioniert sie im leeren Weltraum sogar besser als auf der Erde.

# Fallen, ohne anzukommen

Wirf einen Stein waagerecht. Er fliegt ein Stück und fällt zu Boden. Wirfst du schneller, kommt er weiter. Isaac Newton dachte das zu Ende: Bei fast **8 Kilometern pro Sekunde** krümmt sich die Erde unter dem Stein genauso schnell weg, wie er fällt. Er fällt also ewig **um die Erde herum**.

~~~zeichnung Je schneller der Wurf, desto weiter fällt der Stein
<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif"><defs><marker id="bahn-pf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c07327"/></marker></defs><circle cx="120" cy="118" r="66" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.5"/><path d="M112 54L120 30L128 54z" fill="#7b8794" stroke="#1a1a1a" stroke-width="1.2"/><path d="M120 30C146 32 158 48 163 68" fill="none" stroke="#1a1a1a" stroke-width="2"/><path d="M120 30C176 32 200 82 186 118" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-dasharray="5 4"/><path d="M120 30A88 88 0 1 1 101 32" fill="none" stroke="#c07327" stroke-width="3" marker-end="url(#bahn-pf)"/><text x="120" y="123" font-size="14" fill="#ffffff" text-anchor="middle">Erde</text><g font-size="13" fill="#1a1a1a"><line x1="232" y1="56" x2="254" y2="56" stroke="#1a1a1a" stroke-width="2"/><text x="262" y="60">zu langsam</text><line x1="232" y1="86" x2="254" y2="86" stroke="#1a1a1a" stroke-width="2" stroke-dasharray="5 4"/><text x="262" y="90">schneller</text><line x1="232" y1="116" x2="254" y2="116" stroke="#c07327" stroke-width="3"/><text x="262" y="120">8 km pro s:</text><text x="262" y="137">Umlaufbahn</text></g></svg>
~~~

Die Raumstation **ISS** macht genau das: rund 400 Kilometer hoch, 28.000 Kilometer pro Stunde schnell, eine Runde in **90 Minuten**.

# Warum Astronauten schweben

Viele glauben, dort oben gäbe es keine Schwerkraft. Falsch! In 400 Kilometern Höhe ist sie noch fast **90 Prozent** so stark wie bei dir. Die Astronauten schweben, weil sie **zusammen** mit der Station fallen. Würde bei einem Fahrstuhl das Seil reißen, würdest du darin genauso schweben.

# Höher heißt langsamer

Je weiter oben, desto länger dauert eine Runde:

- **ISS**, 400 Kilometer: eineinhalb Stunden
- **GPS-Satelliten**, rund 20.000 Kilometer: 12 Stunden
- **Fernsehsatelliten**, knapp 36.000 Kilometer: 24 Stunden. Sie drehen sich mit der Erde und stehen scheinbar still. Deshalb muss sich eine Satellitenschüssel nie bewegen.

# Das Problem mit dem Treibstoff

Um schwere Lasten zu heben, brauchst du Treibstoff. Der ist selbst schwer, also brauchst du noch mehr Treibstoff. Das beschreibt die **Raketengleichung**:

$$ \Delta v = v_{Gas} \cdot \ln\left(\frac{m_{voll}}{m_{leer}}\right) || So viel schneller wird eine Rakete $$

! Beispiel: Eine Rakete aus 90 Prozent Treibstoff
Das Gas strömt mit 3 Kilometern pro Sekunde aus.
Voll wiegt sie zehnmal so viel wie leer. Der Logarithmus ln von 10 ist etwa 2,3.
3 · 2,3 = 6,9 Kilometer pro Sekunde. Das reicht nicht für eine Umlaufbahn!

Die Lösung sind **Stufen**: Leere Tanks werden unterwegs abgeworfen, damit der Rest leichter wird.

# Raketen, die zurückkommen

Früher gingen ausgebrannte Stufen fast immer verloren: Sie stürzten ins Meer oder verglühten. Das ist, als würdest du nach jedem Flug das Flugzeug wegwerfen. Im Dezember **2015** setzte SpaceX erstmals die Stufe einer Falcon 9 nach einem Flug in die Umlaufbahn wieder senkrecht auf. Im Oktober **2024** fing ein Turm mit riesigen Armen sogar die untere Stufe des Starship aus der Luft.

# Zurück zum Mond

Im Juli **1969** landete Apollo 11. Bis 1972 liefen zwölf Menschen über den Mond, danach über 50 Jahre lang niemand mehr. Im April **2026** flogen bei Artemis II wieder vier Menschen um ihn herum. Die nächste Landung ist für 2028 geplant.

= Zusammenfassung
- Raketen stoßen sich an ihrem eigenen Abgas ab
- Umlaufbahn: ständig um die Erde herum fallen, mit fast 8 Kilometern pro Sekunde
- Schweben heißt fallen, nicht schwerelos weit weg sein
- Je höher ein Satellit, desto länger seine Runde
- Stufen werden abgeworfen, damit die Rakete leichter wird

+ Ausführlich: Quellen
NASA: Rückstoß, Raumstation ISS und Artemis (Stand Dezember 2026, der Zeitplan kann sich ändern).
Deutsches Zentrum für Luft- und Raumfahrt (DLR) und ESA: Umlaufbahnen und Mondlandung.
HAW Hamburg: Schwerkraft auf der ISS.
The Planetary Society: erste Landung einer Falcon-9-Stufe am 21. Dezember 2015.

```fragen
[
  { "frage": "Woran stößt sich eine Rakete ab?", "richtig": "an ihrem eigenen Abgas", "falsch": ["an der Luft unter ihr", "am Boden der Startrampe", "am Magnetfeld der Erde"], "erklaerung": "Darum fliegt sie auch dort, wo es keine Luft gibt.", "schwierigkeit": 1 },
  { "frage": "Warum schweben Astronauten in der ISS?", "richtig": "Sie fallen zusammen mit der Station.", "falsch": ["Dort oben gibt es keine Schwerkraft.", "Magnete im Boden heben sie hoch.", "Die Luft in der Station ist zu dünn."], "erklaerung": "Die Schwerkraft ist dort noch fast 90 Prozent so stark wie am Boden.", "schwierigkeit": 2 },
  { "frage": "Die ISS braucht 90 Minuten für eine Runde. Wie viele Runden schafft sie in 24 Stunden?", "antwort": "16", "modus": "zahl", "toleranz": 0, "erklaerung": "24 Stunden sind 1.440 Minuten. 1.440 : 90 = 16.", "schwierigkeit": 1 },
  { "frage": "Warum muss sich eine Satellitenschüssel nicht bewegen?", "richtig": "Der Satellit dreht sich mit der Erde mit.", "falsch": ["Der Satellit hängt an einem festen Punkt.", "Die Schüssel empfängt aus allen Richtungen.", "Die Erde steht nachts für ihn ganz still."], "erklaerung": "In knapp 36.000 Kilometern Höhe dauert eine Runde genau einen Tag.", "schwierigkeit": 2 },
  { "frage": "Warum haben große Raketen mehrere Stufen?", "richtig": "Leere Tanks abzuwerfen spart Gewicht.", "falsch": ["So sehen sie im Fernsehen besser aus.", "Jede Stufe hat einen eigenen Piloten.", "Eine Stufe allein kippt beim Start um."], "erklaerung": "Der Rest der Rakete wird leichter und lässt sich besser beschleunigen.", "schwierigkeit": 1 },
  { "frage": "Je höher ein Satellit fliegt, desto länger dauert eine Runde.", "wahr": true, "erklaerung": "ISS: 90 Minuten, GPS: 12 Stunden, Fernsehsatelliten: 24 Stunden.", "schwierigkeit": 1 },
  { "frage": "Bring die Meilensteine in die richtige Reihenfolge.", "reihenfolge": ["Apollo 11 landet auf dem Mond", "Erste Falcon-9-Stufe landet nach einem Orbitflug", "Turm fängt eine Starship-Stufe", "Artemis II umrundet den Mond"], "erklaerung": "1969, 2015, 2024, 2026.", "schwierigkeit": 2 },
  { "frage": "Eine Rakete stößt Gas mit 3 Kilometern pro Sekunde aus, ln(m voll : m leer) ist 2. Um wie viele Kilometer pro Sekunde wird sie schneller?", "antwort": "6", "modus": "zahl", "toleranz": 0, "erklaerung": "3 · 2 = 6 Kilometer pro Sekunde.", "schwierigkeit": 2 },
  { "frage": "Was passiert mit einem Stein, den du mit fast 8 Kilometern pro Sekunde waagerecht wirfst? (ohne Luft)", "richtig": "Er fällt immer um die Erde herum.", "falsch": ["Er fliegt geradeaus zum Mars.", "Er fällt nach 8 Kilometern herunter.", "Er bleibt in der Luft stehen."], "erklaerung": "Die Erde krümmt sich so schnell weg, wie er fällt. Das ist eine Umlaufbahn.", "schwierigkeit": 2 }
]
```

```karten
Warum fliegt eine Rakete auch im leeren Weltraum? :: Sie stößt sich an ihrem eigenen Abgas ab
Was ist eine Umlaufbahn? :: Ständiges Fallen um die Erde herum\nIn geringer Höhe mit fast 8 Kilometern pro Sekunde
Warum schweben Astronauten? :: Sie fallen zusammen mit der Raumstation\nDie Schwerkraft ist dort noch fast 90 Prozent
ISS: Höhe, Tempo, Runde? :: Rund 400 Kilometer, 28.000 Kilometer pro Stunde, 90 Minuten
Wozu Raketenstufen? :: Leere Tanks werden abgeworfen, der Rest wird leichter
Wann landeten die ersten Menschen auf dem Mond? :: Am 20. Juli 1969 mit Apollo 11
Was war Artemis II? :: April 2026: Vier Menschen fliegen um den Mond, zum ersten Mal seit 1972
```

```aufgaben
[
  { "titel": "Reicht der Schwung?", "aufgabe": "Eine Rakete wiegt voll 100 Tonnen und leer 20 Tonnen. Das Gas strömt mit 3 Kilometern pro Sekunde aus. Um wie viele Kilometer pro Sekunde wird sie schneller? (ln von 5 ist etwa 1,61. Auf eine Stelle nach dem Komma.)", "modus": "zahl", "loesung": "4,8", "toleranz": 0.05, "tipps": ["Teile zuerst voll durch leer.", "Dann rechnest du 3 mal ln von diesem Wert."], "rechenweg": ["100 : 20 = 5", "ln(5) ≈ 1,61", "3 · 1,61 = 4,83, also rund 4,8 Kilometer pro Sekunde", "Für eine Umlaufbahn (fast 8) fehlt noch eine zweite Stufe."], "schwierigkeit": 2 }
]
```
