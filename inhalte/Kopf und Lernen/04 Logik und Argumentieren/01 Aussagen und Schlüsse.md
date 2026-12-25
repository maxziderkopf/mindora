---
beschreibung: Gültige Schlüsse, Wenn-dann-Sätze und zwei typische Fallen
---
# Was ist ein Argument?
Ein Argument ist kein Streit. Es besteht aus **Gründen** (Fachwort: Prämissen) und einer **Schlussfolgerung**.

! Beispiel: Ein einfaches Argument
Grund 1: Alle Säugetiere atmen mit Lungen.
Grund 2: Der Delfin ist ein Säugetier.
Schluss: Also atmet der Delfin mit einer Lunge.

# Zwei Prüffragen
1. **Folgt der Schluss?** Wenn die Gründe wahr wären, müsste der Schluss dann wahr sein? Dann ist das Argument **gültig**.
2. **Stimmen die Gründe?** Sind die Gründe außerdem wirklich wahr, ist das Argument **schlüssig**.

! Beispiel: Gültig, aber falsch
Alle Fische können Fahrrad fahren. Der Hai ist ein Fisch. Also kann der Hai Fahrrad fahren.
Der Schluss folgt sauber, das Argument ist gültig. Aber der erste Grund ist Unsinn, also ist es nicht schlüssig.

> Merke: Gültig heißt nur, dass die Form stimmt. Erst mit wahren Gründen ist ein Argument auch gut.

# Wenn, dann
„**Wenn** es regnet, **dann** ist die Straße nass.“ Aus so einem Satz darfst du zwei Dinge schließen und zwei nicht.

- **Erlaubt**: Es regnet, also ist die Straße nass.
- **Erlaubt**: Die Straße ist nicht nass, also regnet es nicht.
- **Falle 1**: Die Straße ist nass, also regnet es. (Vielleicht war es die Straßenreinigung.)
- **Falle 2**: Es regnet nicht, also ist die Straße trocken. (Auch hier: Straßenreinigung.)

~~~zeichnung Wenn A, dann B: Regen liegt ganz im Kreis „Straße nass“
<svg viewBox="0 0 360 196" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<ellipse cx="180" cy="98" rx="164" ry="88" fill="#c2c8d0" stroke="#1a1a1a" stroke-width="2"/>
<ellipse cx="126" cy="106" rx="84" ry="50" fill="#4a7ebb" stroke="#1a1a1a" stroke-width="2"/>
<text x="126" y="103" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">A: Es regnet</text>
<text x="126" y="122" font-size="12" text-anchor="middle" fill="#ffffff">immer auch nass</text>
<text x="196" y="36" font-size="15" font-weight="700" text-anchor="middle" fill="#1a1a1a">B: Die Straße ist nass</text>
<text x="270" y="106" font-size="12" text-anchor="middle" fill="#1a1a1a">nass, aber</text>
<text x="270" y="122" font-size="12" text-anchor="middle" fill="#1a1a1a">ohne Regen</text>
</svg>
~~~

# Das Kartenrätsel
Vor dir liegen vier Karten. Jede hat auf einer Seite einen Buchstaben und auf der anderen eine Zahl. Du siehst: **E, K, 4, 7**. Regel: „Wenn auf einer Seite ein Vokal steht, dann steht auf der anderen eine gerade Zahl.“ Welche Karten musst du umdrehen, um die Regel zu prüfen?

Die meisten sagen E und 4. Richtig sind **E und 7**. Steht hinter der 7 ein Vokal, ist die Regel gebrochen. Die 4 hilft nicht, denn die Regel sagt nicht, was hinter geraden Zahlen steht. Weniger als 10 % lösen das Rätsel.

! Beispiel: Dasselbe Rätsel im Alltag
Regel: „Wer Bier trinkt, muss alt genug sein.“ Du siehst: Bier, Cola, einen Erwachsenen, ein Kind.
Prüfen musst du die Person mit dem **Bier** und das **Kind**.
So gestellt lösen es etwa drei von vier. Bei vertrauten Regeln denken wir viel besser.

# Nötig oder ausreichend?
- **Notwendig**: Ohne geht es nicht. Ein Führerschein ist notwendig, um legal Auto zu fahren.
- **Hinreichend**: Das allein reicht schon. Wer 18 geworden ist, ist in Deutschland volljährig, mehr braucht es nicht.

Viele Streits entstehen, weil beides verwechselt wird: „Er hat geübt und trotzdem verloren, also bringt Üben nichts.“ Üben ist oft notwendig, aber eben nicht hinreichend.

= Zusammenfassung
- Argument = Gründe + Schluss
- Gültig: Der Schluss folgt aus den Gründen. Schlüssig: Die Gründe stimmen außerdem
- Aus „Wenn A, dann B“ folgt: A, also B. Und: nicht B, also nicht A
- Falsch sind: B, also A. Und: nicht A, also nicht B
- Notwendig heißt „ohne geht es nicht“, hinreichend heißt „das allein reicht“

+ Ausführlich: Die Fachnamen
Der Schluss von A auf B heißt Modus ponens, der von „nicht B“ auf „nicht A“ heißt Modus tollens.
Falle 1 heißt „Bejahung des Nachsatzes“, Falle 2 „Verneinung des Vordersatzes“.

+ Ausführlich: Quellen
Internet Encyclopedia of Philosophy, „Validity and Soundness“.
Wason (1968), Quarterly Journal of Experimental Psychology: Kartenrätsel.
Griggs und Cox (1982), British Journal of Psychology: Altersregel beim Trinken.

```fragen
[
  { "frage": "Wann ist ein Argument gültig?", "richtig": "wenn der Schluss folgt, falls die Gründe wahr sind", "falsch": ["wenn alle zustimmen", "wenn die Gründe wahr sind, egal was daraus folgt", "wenn es überzeugend klingt"], "erklaerung": "Gültig betrifft nur die Form. Ob die Gründe stimmen, ist die zweite Frage." },
  { "frage": "„Alle Vögel können fliegen. Der Pinguin ist ein Vogel. Also kann der Pinguin fliegen.“ Was stimmt?", "richtig": "gültig, aber nicht schlüssig: Ein Grund ist falsch", "falsch": ["ungültig: Der Schluss folgt nicht aus den Gründen", "gültig und schlüssig: Hier ist alles in Ordnung", "gar kein Argument: Es fehlt die Schlussfolgerung"], "schwierigkeit": 2, "erklaerung": "Die Form ist in Ordnung, aber nicht alle Vögel können fliegen." },
  { "frage": "„Wenn der Akku leer ist, geht das Handy nicht an.“ Welche Schlüsse sind erlaubt?", "richtig": ["Der Akku ist leer, also geht es nicht an.", "Es geht an, also ist der Akku nicht leer."], "falsch": ["Es geht nicht an, also ist der Akku leer.", "Der Akku ist voll, also geht es an."], "schwierigkeit": 2, "erklaerung": "Es könnte auch kaputt sein. Darum sind die beiden anderen Schlüsse Fallen." },
  { "frage": "„Wenn es brennt, gibt es Rauch. Es gibt Rauch, also brennt es.“ Das ist ein sicherer Schluss.", "wahr": false, "erklaerung": "Falle 1: Rauch kann auch andere Ursachen haben, etwa eine Nebelmaschine." },
  { "frage": "Karten E, K, 4, 7. Regel: „Vokal auf einer Seite, dann gerade Zahl auf der anderen.“ Welche musst du umdrehen?", "richtig": ["E", "7"], "falsch": ["K", "4"], "schwierigkeit": 3, "erklaerung": "Nur E und 7 können die Regel brechen. Was hinter der 4 steht, ist der Regel egal." },
  { "frage": "Wasser ist für Pflanzen …", "richtig": "notwendig, aber nicht hinreichend", "falsch": ["hinreichend, aber nicht notwendig", "notwendig und hinreichend", "weder notwendig noch hinreichend"], "schwierigkeit": 2, "erklaerung": "Ohne Wasser geht es nicht, aber Licht und Nährstoffe braucht die Pflanze auch." },
  { "frage": "Wie heißen die Gründe eines Arguments mit Fachwort?", "antwort": ["Prämissen", "Prämisse"], "erklaerung": "Aus den Prämissen folgt die Schlussfolgerung." },
  { "frage": "Warum lösen viele die Altersregel beim Bier, aber nicht das Kartenrätsel?", "richtig": "Bei vertrauten Regeln denken wir besser als bei abstrakten.", "falsch": ["Die Altersregel hat eine andere Logik.", "Beim Kartenrätsel gibt es keine richtige Lösung.", "Beim Bier darf man raten."], "erklaerung": "Die Logik ist genau dieselbe. Tipp: Übersetze Abstraktes in ein Alltagsbeispiel." },
  { "frage": "Aus „Wenn A, dann B“ und „nicht B“ folgt „nicht A“.", "wahr": true, "erklaerung": "Wäre A der Fall, müsste auch B der Fall sein." }
]
```

```karten
Argument :: Gründe (Prämissen) plus Schlussfolgerung
Gültig :: Der Schluss folgt aus den Gründen, falls sie wahr sind
Schlüssig :: gültig, und die Gründe sind wirklich wahr
Wenn A, dann B: Was darf ich schließen? :: A, also B\nnicht B, also nicht A
Wenn A, dann B: Zwei Fallen :: B, also A (falsch)\nnicht A, also nicht B (falsch)
Notwendig :: Ohne geht es nicht
Hinreichend :: Das allein reicht schon
```
