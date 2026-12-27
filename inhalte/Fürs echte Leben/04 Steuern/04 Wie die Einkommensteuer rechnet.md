---
beschreibung: Grundfreibetrag, Grenzsteuersatz und warum 42 Prozent nicht 42 Prozent sind
---
# Nicht alles wird besteuert
In „Geld“ hast du schon gesehen: Der höhere Steuersatz gilt nur für den oberen Teil. Jetzt geht es ins Detail.

Zuerst wird ausgerechnet, **wovon** überhaupt Steuer fällig ist. Vom Bruttolohn gehen ab:

- **Werbungskosten**: Ausgaben für den Beruf. Ohne Belege werden **1.230 Euro** im Jahr abgezogen (2026).
- **Vorsorge**: ein großer Teil der Beiträge zu Rente, Kranken- und Pflegeversicherung.
- **Weiteres**: zum Beispiel Spenden.

Was übrig bleibt, heißt **zu versteuerndes Einkommen**. Erst darauf wird der Tarif angewendet.

# Die Zonen im Tarif 2026
1. **Bis 12.348 Euro**: 0 Prozent. Das ist der **Grundfreibetrag**. Er soll das Nötigste zum Leben sichern.
2. **Bis 17.799 Euro**: Der nächste Euro kostet zuerst 14, am Ende rund 24 Prozent.
3. **Bis 69.878 Euro**: Der Satz steigt weiter, aber langsamer, bis 42 Prozent.
4. **Ab 69.879 Euro**: 42 Prozent, der **Spitzensteuersatz**.
5. **Ab 277.826 Euro**: 45 Prozent, oft „Reichensteuer“ genannt.

Für 2027 war ein höherer Freibetrag geplant (12.564 Euro), aber Ende 2026 noch nicht beschlossen.

# Zwei Prozentsätze, die alle verwechseln
- **Grenzsteuersatz**: So viel kostet der **nächste** Euro, den du verdienst.
- **Durchschnittssteuersatz**: So viel Prozent zahlst du auf **alles** zusammen.

~~~zeichnung Steuersätze 2026 je nach zu versteuerndem Einkommen
<svg viewBox="0 0 360 214" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g stroke="#c2c8d0" stroke-width="1"><line x1="40" y1="138" x2="346" y2="138"/><line x1="40" y1="110" x2="346" y2="110"/><line x1="40" y1="82" x2="346" y2="82"/><line x1="40" y1="54" x2="346" y2="54"/></g>
<line x1="40" y1="166" x2="350" y2="166" stroke="#1a1a1a" stroke-width="2"/><line x1="40" y1="20" x2="40" y2="166" stroke="#1a1a1a" stroke-width="2"/>
<path d="M40 166 L77.8 166 L77.8 126.8 L81.3 120.9 L85.9 113.2 L90.5 105.5 L94.5 98.9 L116.5 91.9 L147.1 82.2 L177.7 72.5 L208.3 62.8 L238.9 53.1 L253.8 48.4 L346 48.4" fill="none" stroke="#f0a04b" stroke-width="4"/>
<path d="M40 166 L77.8 166 L88.5 155.4 L99.2 145.6 L109.9 137.9 L120.6 131.9 L131.3 126.8 L142 122.5 L152.8 118.7 L163.5 115.2 L174.2 112 L184.9 109.1 L195.6 106.3 L206.3 103.6 L217 101.1 L227.7 98.6 L238.4 96.3 L249.1 94 L259.9 91.8 L270.6 89.8 L281.3 87.9 L292 86.3 L302.7 84.7 L313.4 83.3 L324.1 82 L334.8 80.8 L346 79.6" fill="none" stroke="#4a7ebb" stroke-width="4"/>
<g font-size="13" fill="#1a1a1a"><text x="34" y="142" text-anchor="end">10</text><text x="34" y="114" text-anchor="end">20</text><text x="34" y="86" text-anchor="end">30</text><text x="34" y="58" text-anchor="end">40</text><text x="6" y="20">Prozent</text></g>
<g font-size="13" fill="#1a1a1a" text-anchor="middle"><text x="40" y="184">0</text><text x="116" y="184">25.000</text><text x="193" y="184">50.000</text><text x="269" y="184">75.000</text><text x="334" y="184">100.000</text><text x="193" y="204">Euro im Jahr</text></g>
<g font-size="14" font-weight="bold" fill="#1a1a1a"><text x="200" y="40">Grenzsteuersatz</text><text x="206" y="132">Durchschnitt</text></g>
</svg>
~~~

Die blaue Linie liegt **immer** unter der orangen. Wer sagt „Ich zahle 42 Prozent Steuern“, meint fast immer nur den Grenzsteuersatz.

! Beispiel: Echte Zahlen für 2026
20.000 Euro zu versteuern: 1.570 Euro Steuer, im Schnitt 7,9 Prozent.
40.000 Euro: 7.209 Euro Steuer, im Schnitt 18,0 Prozent.
80.000 Euro: 22.464 Euro Steuer, im Schnitt 28,1 Prozent.
Doppeltes Einkommen heißt also mehr als doppelte Steuer.

Das nennt man **progressiv**: Je mehr du verdienst, desto höher der Anteil.

# Die Formel zum Nachrechnen
Für Einkommen zwischen 69.879 und 277.825 Euro ist die Formel überraschend einfach, eine **lineare Funktion**:

$$ S(x) = 0{,}42 \cdot x - 11135{,}63 || Einkommensteuer 2026 in der vierten Zone $$

Die Steigung 0,42 ist der Grenzsteuersatz. Der Abzug von 11.135,63 sorgt dafür, dass die billigeren unteren Zonen berücksichtigt werden. In den Zonen davor ist die Formel **quadratisch**, weil dort der Satz selbst wächst.

# Lohnt sich mehr Arbeit?
Ja, bei der Einkommensteuer immer. Aus dem Grenzsteuersatz kannst du ablesen, wie viel von einer Gehaltserhöhung hängen bleibt.

! Beispiel: 1.000 Euro mehr
Vorher 40.000 Euro zu versteuern, danach 41.000 Euro.
Steuer vorher 7.209 Euro, nachher 7.527 Euro. Das sind 318 Euro mehr.
Von 1.000 Euro bleiben also 682 Euro, wenn man nur die Steuer betrachtet. Sozialbeiträge kommen extra dazu.

# Kalte Progression
Steigen Löhne nur so stark wie die Preise, kannst du dir **nicht mehr** kaufen als vorher. Trotzdem rutschst du im Tarif nach oben und zahlst einen größeren Anteil. Das heißt **kalte Progression**. Damit das nicht passiert, werden Grundfreibetrag und Zonen meist jedes Jahr angehoben.

# Verheiratete rechnen anders
Ehepaare dürfen ihre Einkommen zusammenlegen, durch zwei teilen, die Steuer berechnen und verdoppeln. Dieses **Ehegattensplitting** spart viel, wenn eine Person deutlich mehr verdient als die andere. Verdienen beide gleich viel, bringt es nichts. Ob das gerecht ist, wird seit Jahren diskutiert.

= Zusammenfassung
- Besteuert wird nur das zu versteuernde Einkommen
- 2026 sind 12.348 Euro steuerfrei
- Grenzsteuersatz: der nächste Euro, Durchschnitt: alles zusammen
- Progressiv: mehr Einkommen, höherer Anteil
- Von mehr Lohn bleibt nach der Einkommensteuer immer etwas übrig
- Kalte Progression: höhere Steuer nur durch Inflation

+ Ausführlich: Quellen
Einkommensteuergesetz, Paragraf 32a: Tarif 2026.
Bundesministerium der Finanzen: Lohn- und Einkommensteuerrechner, Steuerprogressionsbericht.
Bundesregierung: Entwurf zur Einkommensteuer 2027, Stand Dezember 2026 nicht beschlossen.
Alle Beispiele sind mit der amtlichen Formel gerechnet, ohne Soli und Kirchensteuer.

```fragen
[
  { "frage": "Was gibt der Grenzsteuersatz an?", "richtig": "wie viel der nächste verdiente Euro kostet", "falsch": ["wie viel Prozent man insgesamt zahlt", "wie viel man höchstens verdienen darf", "wie viel der Arbeitgeber dazugibt"], "erklaerung": "Der Durchschnittssteuersatz gilt für alles zusammen und ist immer kleiner." },
  { "frage": "Jemand hat 2026 genau 12.000 Euro zu versteuerndes Einkommen. Wie viel Euro Einkommensteuer fallen an?", "antwort": "0", "modus": "zahl", "erklaerung": "Das liegt unter dem Grundfreibetrag von 12.348 Euro." },
  { "frage": "Was bedeutet „progressiv“ bei der Einkommensteuer?", "richtig": "Wer mehr verdient, zahlt einen höheren Anteil.", "falsch": ["Alle zahlen genau denselben Betrag.", "Alle zahlen genau denselben Prozentsatz.", "Wer mehr verdient, zahlt weniger Prozent."], "erklaerung": "Darum steigt auch der Durchschnittssteuersatz mit dem Einkommen." },
  { "frage": "Wer mehr als 69.879 Euro verdient, zahlt 42 Prozent auf sein ganzes Einkommen.", "wahr": false, "erklaerung": "Die 42 Prozent gelten nur für den Teil darüber. Bei 80.000 Euro sind es im Schnitt rund 28 Prozent." },
  { "frage": "Was wird vom Bruttolohn abgezogen, bevor der Steuertarif angewendet wird?", "richtig": ["Werbungskosten", "ein Teil der Beiträge zu Rente und Krankenkasse"], "falsch": ["die Miete", "die Mehrwertsteuer auf Einkäufe"], "schwierigkeit": 2, "erklaerung": "Was übrig bleibt, heißt zu versteuerndes Einkommen." },
  { "frage": "Welche Funktion beschreibt die Steuer in der Zone mit 42 Prozent?", "richtig": "eine lineare Funktion", "falsch": ["eine konstante Funktion", "eine quadratische Funktion", "eine Exponentialfunktion"], "schwierigkeit": 2, "erklaerung": "S(x) = 0,42 · x − 11.135,63 ist eine Gerade mit der Steigung 0,42." },
  { "frage": "Dein Grenzsteuersatz ist 30 Prozent. Du bekommst 100 Euro mehr zu versteuerndes Einkommen. Wie viel Euro bleiben nach der Einkommensteuer ungefähr?", "antwort": "70", "modus": "zahl", "erklaerung": "30 Euro gehen als Steuer weg, 70 bleiben." },
  { "frage": "Was ist kalte Progression?", "richtig": "Mehr Steuer, obwohl der Lohn nur mit den Preisen stieg.", "falsch": ["Mehr Steuer, weil man im Winter mehr heizen muss.", "Weniger Steuer, weil der Lohn gesunken ist.", "Weniger Steuer, weil der Freibetrag gestiegen ist."], "erklaerung": "Dagegen hilft, den Tarif jedes Jahr an die Inflation anzupassen." },
  { "frage": "Bei welchem Paar bringt das Ehegattensplitting am meisten?", "richtig": "Eine Person verdient viel, die andere wenig.", "falsch": ["Beide verdienen genau gleich viel Geld.", "Beide verdienen das ganze Jahr nichts.", "Beide wohnen zusammen ohne Trauschein."], "schwierigkeit": 2, "erklaerung": "Durch das Teilen fällt ein Teil des hohen Einkommens in günstigere Zonen." },
  { "frage": "Wozu gibt es den Grundfreibetrag?", "richtig": "Das Nötigste zum Leben soll steuerfrei bleiben.", "falsch": ["Reiche sollen weniger Papierkram haben.", "Firmen sollen mehr Leute einstellen.", "Banken sollen höhere Zinsen zahlen."], "erklaerung": "Er steigt fast jedes Jahr. 2026 sind es 12.348 Euro." },
  { "frage": "Ordne die Steuersätze 2026 von klein nach groß.", "reihenfolge": ["Grundfreibetrag", "Eingangssteuersatz", "Spitzensteuersatz", "Reichensteuer"], "erklaerung": "0, 14, 42 und 45 Prozent." }
]
```

```karten
Zu versteuerndes Einkommen :: Brutto minus Werbungskosten, Vorsorge und Weiteres
Grundfreibetrag 2026 :: 12.348 Euro
Grenzsteuersatz :: Steuer auf den nächsten Euro
Durchschnittssteuersatz :: Steuer geteilt durch das ganze zu versteuernde Einkommen
Progressiv :: Wer mehr verdient, zahlt einen höheren Anteil
Spitzensteuersatz :: 42 Prozent\n2026 ab 69.879 Euro
Reichensteuer :: 45 Prozent\nab 277.826 Euro
Kalte Progression :: höhere Steuer, obwohl der Lohn nur mit den Preisen stieg
Ehegattensplitting :: Einkommen zusammenlegen, halbieren, Steuer verdoppeln
Werbungskosten-Pauschale 2026 :: 1.230 Euro ohne Belege
```

```aufgaben
[
  { "titel": "Steuer in der vierten Zone", "aufgabe": "Berechne die Einkommensteuer 2026 für 90.000 Euro zu versteuerndes Einkommen mit S(x) = 0,42 · x − 11135,63. Runde auf ganze Euro ab.", "modus": "zahl", "loesung": "26664", "toleranz": 1, "tipps": ["Setze x = 90.000 ein."], "rechenweg": ["0,42 · 90.000 = 37.800", "37.800 − 11.135,63 = 26.664,37", "Abgerundet: 26.664 Euro"] },
  { "titel": "Durchschnittssteuersatz", "aufgabe": "Bei 50.000 Euro zu versteuerndem Einkommen beträgt die Steuer 2026 genau 10.548 Euro. Wie hoch ist der Durchschnittssteuersatz in Prozent? Runde auf eine Nachkommastelle.", "modus": "zahl", "loesung": "21,1", "toleranz": 0.1, "tipps": ["Steuer geteilt durch Einkommen, dann mal 100."], "rechenweg": ["10.548 : 50.000 = 0,21096", "Das sind 21,1 Prozent."] },
  { "titel": "Erfundener Tarif", "aufgabe": "In einem erfundenen Land sind 10.000 Euro steuerfrei. Die nächsten 10.000 Euro kosten 20 Prozent, alles darüber 40 Prozent. Wie viel Euro Steuer zahlt jemand mit 26.000 Euro?", "modus": "zahl", "loesung": "4400", "tipps": ["Teile das Einkommen in drei Stücke.", "Das dritte Stück ist 6.000 Euro groß."], "rechenweg": ["Erste 10.000 Euro: 0 Euro", "Nächste 10.000 Euro: 2.000 Euro", "Letzte 6.000 Euro: 6.000 · 0,4 = 2.400 Euro", "Zusammen: 4.400 Euro"] },
  { "titel": "Was bleibt hängen?", "aufgabe": "Eine Person hat 30.000 Euro zu versteuern und zahlt 4.217 Euro Steuer. Nach einer Gehaltserhöhung sind es 31.000 Euro und 4.500 Euro Steuer. Wie viel Euro von den 1.000 Euro bleiben nach der Einkommensteuer übrig?", "modus": "zahl", "loesung": "717", "tipps": ["Wie viel mehr Steuer ist es?"], "rechenweg": ["4.500 − 4.217 = 283 Euro mehr Steuer", "1.000 − 283 = 717 Euro"] }
]
```
