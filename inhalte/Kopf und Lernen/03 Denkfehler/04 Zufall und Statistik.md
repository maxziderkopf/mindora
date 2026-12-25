---
beschreibung: Spielerfehlschluss, Überlebensirrtum, Basisrate und Regression zur Mitte
---
# Der Spielerfehlschluss
Eine Münze zeigt fünfmal hintereinander Kopf. Ist jetzt Zahl „dran“? Nein. Die Münze hat **kein Gedächtnis**. Die Chance ist wieder 50 zu 50.

! Beispiel: Die Nacht von Monte Carlo
Am 18. August 1913 fiel die Kugel im Kasino von Monte Carlo **26-mal hintereinander** auf Schwarz.
Je länger die Serie dauerte, desto mehr setzten die Spieler auf Rot. „Es muss doch jetzt kommen!“
Sie verloren viel Geld. Rot war nie „fällig“.

> Merke: Bei unabhängigen Ereignissen ändert die Vergangenheit nichts an der nächsten Chance.

# Der Überlebensirrtum
Wir sehen die, die es **geschafft** haben, und vergessen alle anderen.

! Beispiel: Die Löcher in den Bombern
Im Zweiten Weltkrieg untersuchte man zurückgekehrte Flugzeuge. Die meisten Einschusslöcher waren an Flügeln und Rumpf. Also dort verstärken?
Der Mathematiker Abraham Wald dachte umgekehrt: Diese Flugzeuge sind ja **zurückgekommen**. Wer am Motor getroffen wurde, kam nicht zurück. Verstärken muss man also, wo man **keine** Löcher sieht.
(Einzelheiten der Geschichte sind im Lauf der Zeit ausgeschmückt worden, der Gedanke dahinter stimmt.)

Heute klingt das so: „Der Gründer hat die Schule abgebrochen und ist reich geworden.“ Von den Tausenden, die abgebrochen haben und **nicht** reich wurden, macht niemand ein Video.

# Die vergessene Basisrate
Eine Krankheit hat einer von 1.000 Menschen. Ein Test erkennt alle Kranken, schlägt aber bei 5 % der Gesunden falsch an. Dein Test ist positiv. Wie wahrscheinlich bist du krank?

An der Universität Harvard stellte man eine solche Frage 60 Ärzten und Medizinstudierenden. Die häufigste Antwort war 95 %. Richtig sind etwa **2 %**. Nur 11 lagen richtig.

! Beispiel: Rechne mit Menschen statt mit Prozenten
Stell dir 1.000 Menschen vor. **1** ist krank und wird erkannt.
Von den 999 Gesunden bekommen 5 % ein falsches Ergebnis, das sind rund **50**.
Also sind 51 Tests positiv, aber nur einer davon gehört zu einem Kranken: 1 von 51, das sind etwa 2 %.

~~~zeichnung 1.000 Menschen, 51 positive Tests, 1 Kranker
<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="110" y="8" width="140" height="32" rx="7" fill="#c2c8d0"/><text x="180" y="29" font-size="14" font-weight="700" text-anchor="middle" fill="#1a1a1a">1.000 Menschen</text>
<path d="M150 40 L 82 72 M 210 40 L 276 72" stroke="#1a1a1a" stroke-width="2" fill="none"/>
<rect x="26" y="74" width="112" height="32" rx="7" fill="#f0a04b"/><text x="82" y="95" font-size="14" font-weight="700" text-anchor="middle" fill="#1a1a1a">1 krank</text>
<rect x="212" y="74" width="128" height="32" rx="7" fill="#4a7ebb"/><text x="276" y="95" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">999 gesund</text>
<path d="M82 106 L 82 136 M 276 106 L 276 136" stroke="#1a1a1a" stroke-width="2" fill="none"/>
<rect x="26" y="138" width="112" height="32" rx="7" fill="#ffffff" stroke="#c07327" stroke-width="2.5"/><text x="82" y="159" font-size="14" text-anchor="middle" fill="#1a1a1a">1 positiv</text>
<rect x="196" y="138" width="156" height="32" rx="7" fill="#ffffff" stroke="#4a7ebb" stroke-width="2.5"/><text x="274" y="159" font-size="14" text-anchor="middle" fill="#1a1a1a">etwa 50 falsch positiv</text>
<text x="180" y="192" font-size="13" text-anchor="middle" fill="#1a1a1a">krank bei positivem Test: 1 von 51, etwa 2 %</text>
</svg>
~~~

> Tipp: Wandle Prozente immer in Menschen um: „Von 1.000 …“ So lösen auch Fachleute solche Aufgaben viel häufiger richtig.

# Regression zur Mitte
Nach einem Rekordspiel ist das nächste Spiel fast immer schlechter. Das liegt nicht an Druck oder Faulheit. Zu jedem Extrem gehört auch **Glück** oder Pech, und das wiederholt sich selten.

! Beispiel: Lob und Tadel
Ein Fluglehrer sagte zu Kahneman: „Lobe ich einen tollen Flug, wird der nächste schlechter. Schreie ich nach einem miesen Flug, wird der nächste besser. Tadel wirkt, Lob schadet.“
Falsch. Nach einem Extrem geht es fast immer zurück zum Normalen, egal was man sagt.

Deshalb scheint vieles zu wirken, was gar nichts tut: Man nimmt ein Mittel meist dann, wenn es einem **am schlechtesten** geht. Danach wird es oft von selbst besser.

= Zusammenfassung
- Spielerfehlschluss: Zufall hat kein Gedächtnis
- Überlebensirrtum: Frag nach denen, die man nicht sieht
- Basisrate: Seltenes bleibt auch bei positivem Test oft unwahrscheinlich
- Prozente in Menschen umrechnen macht es einfach
- Regression zur Mitte: Auf Extreme folgt meist Normales

+ Ausführlich: Quellen
American Mathematical Society (2016), „The Legend of Abraham Wald“: Was an der Geschichte belegt ist.
Casscells und andere (1978), New England Journal of Medicine: Frage an 60 Ärzte und Studierende.
Hoffrage, Lindsey, Hertwig und Gigerenzer (2000), Science: natürliche Häufigkeiten.
Daniel Kahneman, „Schnelles Denken, langsames Denken“: Regression zur Mitte und der Fluglehrer.

```fragen
[
  { "frage": "Eine faire Münze zeigt achtmal hintereinander Kopf. Wie groß ist die Chance auf Zahl beim nächsten Wurf (in Prozent)?", "antwort": "50", "modus": "zahl", "erklaerung": "Die Münze hat kein Gedächtnis." },
  { "frage": "„Rot ist jetzt fällig, es kam schon zehnmal Schwarz.“ Wie heißt dieser Denkfehler?", "antwort": ["Spielerfehlschluss", "Spieler-Fehlschluss", "Gambler's Fallacy", "Monte-Carlo-Fehlschluss"], "erklaerung": "Bei unabhängigen Ereignissen ist nie etwas fällig." },
  { "frage": "„Mein Opa hat geraucht und wurde 95, Rauchen ist also harmlos.“ Was fehlt?", "richtig": "der Blick auf alle, die früh gestorben sind", "falsch": ["der Name und der Beruf des Großvaters", "die Marke und die Zahl der Zigaretten", "ein zweites Beispiel, das dazu passt"], "erklaerung": "Überlebensirrtum: Wir sehen den, der es geschafft hat." },
  { "frage": "Wo hätte man die Bomber nach Walds Überlegung verstärken müssen?", "richtig": "dort, wo Rückkehrer keine Löcher hatten", "falsch": ["dort, wo Rückkehrer die meisten Löcher hatten", "überall am Flugzeug genau gleich stark", "nur ganz hinten am Leitwerk"], "erklaerung": "Treffer an diesen Stellen führten zum Absturz. Diese Flugzeuge konnte niemand mehr untersuchen." },
  { "frage": "Eine seltene Krankheit (1 von 1.000) und ein Test mit 5 % falschem Alarm: Wie wahrscheinlich bist du bei positivem Test krank?", "richtig": "etwa 2 %", "falsch": ["etwa 95 %", "etwa 50 %", "etwa 5 %"], "schwierigkeit": 3, "erklaerung": "Von 1.000 Menschen ist 1 krank, rund 50 Gesunde haben trotzdem einen positiven Test: 1 von 51." },
  { "frage": "Was macht solche Aufgaben am einfachsten?", "richtig": "Prozente in Menschen umrechnen", "falsch": ["alle Prozentzahlen zusammenzählen", "immer die größte Zahl als Antwort nehmen", "schnell auf das Bauchgefühl hören"], "erklaerung": "Mit natürlichen Häufigkeiten lösen auch Fachleute sie viel öfter richtig." },
  { "frage": "Eine Spielerin schießt vier Tore und im nächsten Spiel keins. Was ist die beste erste Erklärung?", "richtig": "Vier Tore waren auch Glück, das wiederholt sich selten.", "falsch": ["Nach vier Toren wird man fast immer überheblich.", "Das Lob des Trainers hat ihr offenbar geschadet.", "Sie hat über Nacht verlernt, wie man Tore schießt."], "erklaerung": "Auf ein Extrem folgt meist etwas Normales, ganz ohne besonderen Grund." },
  { "frage": "Du nimmst am schlimmsten Tag deiner Erkältung einen Tee, und danach wird es besser. Das beweist, dass der Tee wirkt.", "wahr": false, "erklaerung": "Vom schlimmsten Tag aus geht es fast immer aufwärts. Ohne Vergleichsgruppe weißt du es nicht." },
  { "frage": "Welche Aussagen enthalten einen Überlebensirrtum?", "richtig": ["„Früher waren Möbel besser, schau, wie alt dieser Schrank ist.“", "„Viele Milliardäre haben ihr Studium abgebrochen, also brich ab.“"], "falsch": ["„Bei 1.000 Würfen kommt etwa 500-mal Kopf.“", "„Der Test ist bei 5 % der Gesunden falsch.“"], "schwierigkeit": 2, "erklaerung": "Die kaputten Schränke und die erfolglosen Abbrecher sieht man nicht." }
]
```

```karten
Spielerfehlschluss :: „Rot ist jetzt fällig“\nfalsch: Zufall hat kein Gedächtnis
Überlebensirrtum :: Man sieht nur, wer es geschafft hat, und vergisst die anderen
Basisrate :: wie häufig etwas überhaupt vorkommt\nwird bei Tests oft vergessen
Trick bei Wahrscheinlichkeiten :: in Menschen rechnen: „Von 1.000 …“
Regression zur Mitte :: Auf ein Extrem folgt meist etwas Normales\nweil Glück oder Pech dabei war
```

```aufgaben
[
  { "titel": "Positiver Test", "aufgabe": "Von 10.000 Menschen haben 100 eine Krankheit. Der Test erkennt 90 % der Kranken und schlägt bei 10 % der Gesunden falsch an. Wie viel Prozent der Menschen mit positivem Test sind wirklich krank? (auf ganze Prozent)", "modus": "zahl", "loesung": "8.3", "toleranz": 0.4, "tipps": ["Rechne mit Menschen: Wie viele Kranke werden erkannt?", "Wie viele der 9.900 Gesunden bekommen einen falschen Alarm?"], "rechenweg": ["Erkannte Kranke: 90 % von 100 = 90", "Falscher Alarm: 10 % von 9.900 = 990", "Alle positiven Tests: 90 + 990 = 1.080", "90 : 1.080 ≈ 0,083, also etwa 8 %"], "schwierigkeit": 3 },
  { "titel": "Serie mit der Münze", "aufgabe": "Wie wahrscheinlich ist es, mit einer fairen Münze genau die nächsten drei Male Kopf zu werfen? (in Prozent)", "modus": "zahl", "loesung": "12.5", "toleranz": 0.1, "tipps": ["Jeder Wurf hat die Chance 1/2.", "Bei unabhängigen Ereignissen werden die Chancen multipliziert."], "rechenweg": ["1/2 · 1/2 · 1/2 = 1/8", "1/8 = 0,125 = 12,5 %"] }
]
```
