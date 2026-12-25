---
beschreibung: ChatGPT und Co. raten immer nur das nächste Stück Text
---
# Das Spiel: Was kommt als Nächstes?
Ergänze: „Der Hund jagt die …“ Du denkst sofort an Katze. Genau das macht ein **Sprachmodell**. Es berechnet für jedes mögliche nächste Stück, wie gut es passt, wählt eines aus und fängt dann von vorn an.

~~~zeichnung „Der Hund jagt die …“ (erfundene Beispielzahlen)
<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="#4a7ebb"><rect x="74" y="12" width="186" height="24" rx="3"/><rect x="74" y="46" width="66" height="24" rx="3"/><rect x="74" y="80" width="36" height="24" rx="3"/><rect x="74" y="114" width="3" height="24"/></g>
<g font-size="13" fill="#1a1a1a"><g text-anchor="end"><text x="66" y="29">Katze</text><text x="66" y="63">Maus</text><text x="66" y="97">Enten</text><text x="66" y="131">Zeit</text></g><text x="268" y="29" font-weight="700">62 %</text><text x="148" y="63">22 %</text><text x="118" y="97">12 %</text><text x="85" y="131">1 %</text></g>
</svg>
~~~

Aus vielen solchen kleinen Schritten entsteht ein ganzer Aufsatz.

# Token: Wörter in Häppchen
Ein Modell liest keine Buchstaben, sondern **Token**. Das ist ein kurzes Wort, ein Wortteil oder ein Zeichen. „Schulbus“ könnte etwa aus „Schul“ und „bus“ bestehen. Darum verzählen sich manche Modelle, wenn du nach einzelnen Buchstaben fragst.

# Die Ausbildung in zwei Stufen
1. **Vortraining**: Das Modell liest riesige Mengen Text und übt nur eines, das nächste Token vorherzusagen. Nebenbei lernt es Grammatik, Fakten und sogar etwas Programmieren.
2. **Feinschliff**: Danach zeigen Menschen ihm gute Antworten und **bewerten** seine Vorschläge. Es lernt, hilfreich und höflich zu sein. Das Verfahren heißt **RLHF**.

# Der Trick: Aufmerksamkeit
Lies diese zwei Sätze: „Ich sitze auf der **Bank** am Fluss.“ und „Ich hole Geld von der **Bank**.“ Dasselbe Wort, zwei Bedeutungen. Du erkennst sie an den Wörtern drumherum.

Seit 2017 können das auch Computer sehr gut. Forscher bei Google stellten damals den **Transformer** vor. Jedes Wort prüft darin, wie wichtig alle anderen Wörter für seine Bedeutung sind. Das nennt sich **Attention**, also Aufmerksamkeit. Das **T** in ChatGPT steht für Transformer.

# Warum jede Antwort anders ist
Das Modell nimmt nicht immer das wahrscheinlichste Token, sondern lässt etwas Zufall zu. Wie viel, regelt die **Temperatur**:

- **Niedrig**: fast immer das Naheliegende. Gut für Code und Fakten.
- **Hoch**: öfter etwas Überraschendes. Das kann bei Ideen helfen, wird aber auch schneller Unsinn.

~~~python So wählt ein Modell das nächste Wort
import random
woerter = ["Katze", "Maus", "Enten", "Zeit"]
chancen = [62, 22, 12, 1]
print(random.choices(woerter, chancen)[0])
~~~

# Was es nicht weiß
- Es hat **kein Lexikon** im Kopf, in dem es nachschaut. Sein Wissen steckt verteilt in den Gewichten.
- Es kennt nur, was bis zum **Ende des Trainings** geschrieben wurde. Neueres sieht es nur, wenn es im Internet suchen darf.
- Es überblickt immer nur eine begrenzte Menge Text, das **Kontextfenster**. In sehr langen Chats kann es den Anfang verlieren.

> Merke: Ein Sprachmodell schreibt, was **wahrscheinlich** klingt. Das ist oft wahr, aber nicht immer.

= Zusammenfassung
- Sprachmodelle sagen das nächste Token vorher, immer wieder
- Token: Wörter, Wortteile oder Zeichen
- Vortraining mit viel Text, dann Feinschliff durch Menschen
- Transformer: Jedes Wort achtet auf alle anderen
- Temperatur regelt den Zufall
- Wahrscheinlich ist nicht dasselbe wie wahr

+ Ausführlich: Quellen
Vaswani und andere (2017): „Attention Is All You Need“, die Arbeit zum Transformer.
Google, Machine Learning Crash Course: Token und Sprachmodelle.
Ouyang und andere (OpenAI, 2022): Lernen aus menschlichem Feedback (RLHF).
IBM: Temperatur bei Sprachmodellen.
Wie ein Wort in Token zerfällt, ist bei jedem Modell anders.

```fragen
[
  { "frage": "Was macht ein Sprachmodell im Kern?", "richtig": "Es sagt das nächste Stück Text vorher.", "falsch": ["Es sucht die Antwort in einem Lexikon.", "Es fragt im Hintergrund echte Menschen.", "Es kopiert fertige Sätze aus Büchern."], "erklaerung": "Das macht es immer wieder, bis die Antwort fertig ist." },
  { "frage": "Was ist ein Token?", "richtig": "ein Wort, Wortteil oder Zeichen", "falsch": ["ein ganzer Absatz oder Satz", "ein Neuron im Sprachmodell", "ein Passwort für den Chat"], "erklaerung": "Das Modell liest und schreibt in solchen Häppchen." },
  { "frage": "In welcher Reihenfolge entsteht ein Chat-Modell?", "reihenfolge": ["sehr viel Text sammeln", "nächstes Token vorhersagen üben", "Menschen zeigen und bewerten Antworten", "Menschen nutzen das Modell"], "erklaerung": "Erst Vortraining, dann Feinschliff." },
  { "frage": "Was macht der Transformer besonders gut?", "richtig": "Er beachtet, wie alle Wörter zusammenhängen.", "falsch": ["Er liest immer nur ein einziges Wort allein.", "Er übersetzt jeden Text zuerst ins Englische.", "Er speichert jeden Satz Wort für Wort ab."], "erklaerung": "Das nennt sich Attention, also Aufmerksamkeit." },
  { "frage": "In welchem Jahr wurde der Transformer vorgestellt?", "antwort": "2017", "modus": "zahl", "toleranz": 0, "erklaerung": "In der Arbeit „Attention Is All You Need“ von Forschern bei Google." },
  { "frage": "Du brauchst zuverlässigen Code. Welche Temperatur passt?", "richtig": "eine niedrige", "falsch": ["eine sehr hohe", "genau 100", "möglichst zufällig"], "erklaerung": "Dann nimmt das Modell fast immer das Naheliegende." },
  { "frage": "Warum weiß ein Modell ohne Internet oft nichts von gestern?", "richtig": "Sein Training war vorher zu Ende.", "falsch": ["Es merkt sich nur ganz alte Bücher.", "Es darf nicht über heute sprechen.", "Seine Temperatur ist zu niedrig."], "erklaerung": "Neues sieht es nur, wenn es im Internet suchen darf." },
  { "frage": "Was bei einem Sprachmodell am wahrscheinlichsten klingt, ist immer auch wahr.", "wahr": false, "erklaerung": "Wahrscheinlich ist nicht dasselbe wie wahr. Darum musst du wichtige Dinge prüfen." },
  { "frage": "Was passiert beim Feinschliff mit RLHF?", "richtig": ["Menschen bewerten Antworten.", "Das Modell lernt, hilfreicher zu antworten."], "falsch": ["Das Modell liest zum ersten Mal Text.", "Das Modell bekommt mehr Schichten."], "erklaerung": "Lesen gelernt hat es schon im Vortraining." }
]
```

```karten
Sprachmodell :: sagt immer wieder das nächste Token vorher
Token :: Wort, Wortteil oder Zeichen
Vortraining :: riesige Mengen Text lesen und das nächste Token vorhersagen
RLHF :: Feinschliff: Menschen bewerten Antworten, das Modell lernt daraus
Transformer und Attention :: vorgestellt 2017\njedes Wort achtet auf alle anderen
Temperatur :: regelt den Zufall\nniedrig: naheliegend, hoch: überraschend
Kontextfenster :: so viel Text überblickt das Modell auf einmal
```
