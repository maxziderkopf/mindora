---
beschreibung: Wie aus einfachem Malnehmen etwas wird, das Katzen erkennt
---
# Regeln schreiben oder lernen lassen
Stell dir vor, du sollst ein Programm schreiben, das Katzen auf Fotos erkennt. Spitze Ohren? Hat ein Fuchs auch. Vier Beine? Auf vielen Fotos sieht man sie gar nicht. Mit Regeln kommst du nicht weit.

Beim **maschinellen Lernen** dreht man es um: Du zeigst dem Computer Tausende Fotos mit und ohne Katze, und er sucht sich die Muster **selbst**.

# Ein künstliches Neuron
Der kleinste Baustein ist erstaunlich simpel. Es nimmt ein paar Zahlen, multipliziert jede mit einem **Gewicht** und zählt alles zusammen. Dazu kommt noch ein fester Wert, der **Bias**.

~~~zeichnung Ein Neuron entscheidet: raus oder drin bleiben?
<svg viewBox="0 0 360 196" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<defs><marker id="neuron1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1a1a1a"/></marker></defs>
<g stroke="#1a1a1a" stroke-width="2" fill="none"><line x1="98" y1="33" x2="176" y2="72" marker-end="url(#neuron1)"/><line x1="98" y1="91" x2="170" y2="91" marker-end="url(#neuron1)"/><line x1="98" y1="149" x2="176" y2="110" marker-end="url(#neuron1)"/><line x1="236" y1="91" x2="258" y2="91" marker-end="url(#neuron1)"/><line x1="204" y1="160" x2="204" y2="129" marker-end="url(#neuron1)"/></g>
<g fill="#4a7ebb"><rect x="4" y="18" width="94" height="30" rx="6"/><rect x="4" y="76" width="94" height="30" rx="6"/><rect x="4" y="134" width="94" height="30" rx="6"/></g><circle cx="204" cy="91" r="32" fill="#f0a04b"/><rect x="262" y="72" width="92" height="38" rx="6" fill="#4a7ebb"/>
<g font-size="13" text-anchor="middle"><g fill="#ffffff"><text x="51" y="38">Sonne: 1</text><text x="51" y="96">Freunde: 1</text><text x="51" y="154">Test: 1</text><text x="308" y="96" font-weight="700">raus!</text></g><g fill="#1a1a1a"><text x="148" y="44" font-weight="700">· 3</text><text x="132" y="84" font-weight="700">· 4</text><text x="150" y="146" font-weight="700">· (−5)</text><text x="204" y="88">Summe</text><text x="204" y="105" font-weight="700">1</text><text x="204" y="176">Bias: −1</text></g></g>
</svg>
~~~

! Beispiel: So rechnet das Neuron
Sonne: 1 · 3 = 3
Freunde haben Zeit: 1 · 4 = 4
Morgen ist ein Test: 1 · (−5) = −5
Bias: −1
Zusammen: 3 + 4 − 5 − 1 = 1. Das ist größer als 0, also: raus!

Zum Schluss kommt die **Aktivierung**. Sie entscheidet, was weitergegeben wird. Die beliebteste heißt **ReLU**: Negative Zahlen werden zu 0, positive bleiben.

~~~python Dasselbe Neuron in Python
eingaben = [1, 1, 1]
gewichte = [3, 4, -5]
summe = -1                      # Bias
for x, w in zip(eingaben, gewichte):
    summe += x * w
print("raus" if summe > 0 else "drin bleiben")
~~~

# Viele Neuronen werden ein Netz
Ein Neuron kann fast nichts. Spannend wird es, wenn die Ausgabe des einen zur Eingabe des nächsten wird:

~~~zeichnung Ein kleines neuronales Netz
<svg viewBox="0 0 360 194" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<path d="M44 36L132 20M44 36L132 52M44 36L132 84M44 36L132 116M44 36L132 148M44 68L132 20M44 68L132 52M44 68L132 84M44 68L132 116M44 68L132 148M44 100L132 20M44 100L132 52M44 100L132 84M44 100L132 116M44 100L132 148M44 132L132 20M44 132L132 52M44 132L132 84M44 132L132 116M44 132L132 148" stroke="#7d8794" stroke-width="1" fill="none"/>
<path d="M132 20L220 20M132 20L220 52M132 20L220 84M132 20L220 116M132 20L220 148M132 52L220 20M132 52L220 52M132 52L220 84M132 52L220 116M132 52L220 148M132 84L220 20M132 84L220 52M132 84L220 84M132 84L220 116M132 84L220 148M132 116L220 20M132 116L220 52M132 116L220 84M132 116L220 116M132 116L220 148M132 148L220 20M132 148L220 52M132 148L220 84M132 148L220 116M132 148L220 148" stroke="#7d8794" stroke-width="1" fill="none"/>
<path d="M220 20L308 68M220 20L308 100M220 52L308 68M220 52L308 100M220 84L308 68M220 84L308 100M220 116L308 68M220 116L308 100M220 148L308 68M220 148L308 100" stroke="#7d8794" stroke-width="1" fill="none"/>
<circle cx="44" cy="36" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="44" cy="68" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="44" cy="100" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="44" cy="132" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="132" cy="20" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="132" cy="52" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="132" cy="84" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="132" cy="116" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="132" cy="148" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="220" cy="20" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="220" cy="52" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="220" cy="84" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="220" cy="116" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="220" cy="148" r="12" fill="#f0a04b" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="308" cy="68" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/><circle cx="308" cy="100" r="12" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="1.2"/>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="44" y="184">Eingabe</text><text x="176" y="184">versteckte Schichten</text><text x="308" y="184">Ausgabe</text></g>
</svg>
~~~

Bei Bildern erkennen die vorderen Schichten nur **Kanten**, spätere setzen daraus Formen zusammen, zum Beispiel Ohren, und ganz hinten steht: Katze. Hat ein Netz viele Schichten, spricht man von **Deep Learning**.

> Info: Das Gehirn war nur die Idee dafür. Echte Nervenzellen sind viel komplizierter, und dein Gehirn lernt oft aus wenigen Beispielen.

# Von der Idee zum Alltag
- **1950**: Alan Turing fragt, ob Maschinen denken können.
- **1956**: Auf einer Konferenz in Dartmouth bekommt das Fach seinen Namen: künstliche Intelligenz.
- **1958**: Frank Rosenblatt stellt das Perzeptron vor, ein erstes lernendes Neuron.
- **2012**: Das Netz AlexNet gewinnt einen Bilder-Wettbewerb mit riesigem Abstand.
- **2016**: AlphaGo besiegt den Go-Weltstar Lee Sedol.
- **2022**: ChatGPT erscheint und hat nach wenigen Tagen über eine Million Nutzer.

Die Idee ist also über 60 Jahre alt. Was lange fehlte, waren genug **Daten** und schnelle **Computer**.

= Zusammenfassung
- Maschinelles Lernen: Beispiele statt fester Regeln
- Neuron: Eingaben mal Gewichte, plus Bias, dann Aktivierung
- Viele Schichten hintereinander: Deep Learning
- Vorn einfache Muster, hinten ganze Dinge
- Durchbruch dank vieler Daten und schneller Computer

+ Ausführlich: Quellen
Google, Machine Learning Crash Course: Neuronen, Gewichte, Bias und ReLU.
IBM: Geschichte der künstlichen Intelligenz (Turing 1950, Dartmouth 1956, Perzeptron 1958).
Krizhevsky und andere (2012): AlexNet mit 15,3 Prozent Fehlern, fast 11 Punkte besser als Platz zwei.

```fragen
[
  { "frage": "Was ist beim maschinellen Lernen anders als beim normalen Programmieren?", "richtig": "Der Computer findet die Muster aus Beispielen.", "falsch": ["Der Mensch schreibt jede Regel einzeln auf.", "Der Computer braucht dafür keine Daten mehr.", "Das Programm läuft komplett ohne Strom."], "erklaerung": "Du gibst Beispiele vor, keine Regeln." },
  { "frage": "Ein Neuron bekommt die Eingaben 2 und 3, die Gewichte sind 4 und −1, der Bias ist 1. Wie groß ist die Summe?", "antwort": "6", "modus": "zahl", "toleranz": 0, "erklaerung": "2 · 4 + 3 · (−1) + 1 = 8 − 3 + 1 = 6." },
  { "frage": "Was macht die Aktivierung ReLU aus der Zahl −7?", "antwort": "0", "modus": "zahl", "toleranz": 0, "erklaerung": "Negative Zahlen werden zu 0, positive bleiben, wie sie sind." },
  { "frage": "Was erkennen die ersten Schichten eines Bildernetzes?", "richtig": "einfache Kanten", "falsch": ["ganze Katzen", "die Namen der Personen", "den Ort der Aufnahme"], "erklaerung": "Spätere Schichten bauen daraus Formen und ganze Dinge." },
  { "frage": "Was bedeutet Deep Learning?", "richtig": "ein Netz mit vielen Schichten", "falsch": ["ein Netz mit nur einem Neuron", "Lernen mit besonders wenig Daten", "Lernen ganz ohne Computer"], "erklaerung": "Tief heißt: viele Schichten hintereinander." },
  { "frage": "Bring die Ereignisse in die richtige Reihenfolge.", "reihenfolge": ["Turing fragt, ob Maschinen denken können", "Dartmouth-Konferenz", "AlexNet gewinnt den Bilder-Wettbewerb", "AlphaGo besiegt Lee Sedol", "ChatGPT erscheint"], "erklaerung": "1950, 1956, 2012, 2016, 2022." },
  { "frage": "Warum kam der Durchbruch erst nach 2010?", "richtig": ["Vorher fehlten genug Daten.", "Vorher waren Computer zu langsam."], "falsch": ["Vorher kannte niemand die Idee.", "Vorher war KI verboten."], "erklaerung": "Lernende Neuronen gab es schon 1958." },
  { "frage": "Künstliche neuronale Netze arbeiten genau wie das menschliche Gehirn.", "wahr": false, "erklaerung": "Das Gehirn war nur die Idee dafür. Echte Nervenzellen sind viel komplizierter." },
  { "frage": "Dieses Neuron rechnet falsch. In welcher Zeile steckt der Fehler?", "zeilen": ["summe = bias", "for x, w in zip(eingaben, gewichte):", "    summe += x + w", "print(summe)"], "fehlerzeile": 3, "sprache": "python", "schwierigkeit": 2, "erklaerung": "Jede Eingabe wird mit ihrem Gewicht malgenommen: x * w." }
]
```

```karten
Maschinelles Lernen :: Der Computer findet Muster aus Beispielen, statt festen Regeln zu folgen
Künstliches Neuron :: Eingaben mal Gewichte, plus Bias, dann Aktivierung
Gewicht :: sagt, wie wichtig eine Eingabe ist
ReLU :: negative Zahlen werden 0, positive bleiben
Deep Learning :: neuronales Netz mit vielen Schichten
Perzeptron :: erstes lernendes Neuron, Frank Rosenblatt, 1958
```
