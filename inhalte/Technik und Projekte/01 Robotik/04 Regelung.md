---
beschreibung: Wie Maschinen ihr Ziel treffen, ohne zu zittern
---
# Steuern oder regeln?
Ein Toaster **steuert**: drei Minuten heiß, egal wie das Brot aussieht. Ein Thermostat **regelt**: Er misst die Temperatur und heizt nur, wenn es zu kalt ist.

- **Sollwert**: Da will ich hin, zum Beispiel 90 Grad.
- **Istwert**: Da bin ich gerade, zum Beispiel 70 Grad.
- **Fehler**: Soll minus Ist, hier also 20 Grad.

> Merke: Regeln heißt messen, vergleichen, nachstellen. Immer wieder, viele Male pro Sekunde.

# Die einfachste Idee: P
Je größer der Fehler, desto stärker ziehen. Das nennt man **P** (proportional). So fährst du auch auf eine rote Ampel zu: weit weg schnell, kurz davor langsam.

~~~zeichnung Dreimal derselbe Motorarm, dreimal anders eingestellt (berechnet)
<svg viewBox="0 0 360 212" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<line x1="44" y1="166" x2="350" y2="166" stroke="#1a1a1a" stroke-width="1.5"/><line x1="44" y1="8" x2="44" y2="166" stroke="#1a1a1a" stroke-width="1.5"/><line x1="44" y1="78" x2="350" y2="78" stroke="#1a1a1a" stroke-width="1.5" stroke-dasharray="6 5"/>
<path d="M44.0 166.0 L47.0 161.1 L50.0 147.9 L53.0 128.5 L56.0 105.4 L59.0 81.4 L62.0 59.1 L65.0 40.7 L68.0 27.9 L71.0 21.7 L74.0 22.2 L77.0 28.8 L80.0 40.4 L83.0 55.4 L86.0 71.8 L89.0 87.8 L92.0 101.8 L95.0 112.3 L98.0 118.6 L101.0 120.3 L104.0 117.6 L107.0 111.0 L110.0 101.6 L113.0 90.7 L116.0 79.5 L119.0 69.1 L122.0 60.8 L125.0 55.1 L128.0 52.5 L131.0 53.1 L134.0 56.5 L137.0 62.2 L140.0 69.3 L143.0 77.0 L146.0 84.4 L149.0 90.8 L152.0 95.6 L155.0 98.3 L158.0 98.9 L161.0 97.4 L164.0 94.1 L167.0 89.6 L170.0 84.4 L173.0 79.2 L176.0 74.4 L179.0 70.6 L182.0 68.1 L185.0 67.1 L188.0 67.5 L191.0 69.2 L194.0 72.0 L197.0 75.4 L200.0 79.0 L203.0 82.4 L206.0 85.4 L209.0 87.5 L212.0 88.7 L215.0 88.8 L218.0 88.0 L221.0 86.4 L224.0 84.3 L227.0 81.8 L230.0 79.4 L233.0 77.2 L236.0 75.5 L239.0 74.4 L242.0 73.9 L245.0 74.2 L248.0 75.1 L251.0 76.4 L254.0 78.0 L257.0 79.7 L260.0 81.3 L263.0 82.7 L266.0 83.6 L269.0 84.1 L272.0 84.1 L275.0 83.7 L278.0 82.9 L281.0 81.9 L284.0 80.7 L287.0 79.6 L290.0 78.6 L293.0 77.8 L296.0 77.3 L299.0 77.2 L302.0 77.3 L305.0 77.8 L308.0 78.4 L311.0 79.2 L314.0 80.0 L317.0 80.7 L320.0 81.3 L323.0 81.7 L326.0 81.9 L329.0 81.9 L332.0 81.7 L335.0 81.3 L338.0 80.8 L341.0 80.3 L344.0 79.8" fill="none" stroke="#c07327" stroke-width="2.5"/><path d="M44.0 166.0 L47.0 165.8 L50.0 165.1 L53.0 164.1 L56.0 162.7 L59.0 161.1 L62.0 159.2 L65.0 157.2 L68.0 155.0 L71.0 152.6 L74.0 150.2 L77.0 147.8 L80.0 145.3 L83.0 142.8 L86.0 140.2 L89.0 137.8 L92.0 135.3 L95.0 132.9 L98.0 130.6 L101.0 128.4 L104.0 126.2 L107.0 124.2 L110.0 122.2 L113.0 120.4 L116.0 118.6 L119.0 117.0 L122.0 115.4 L125.0 114.0 L128.0 112.6 L131.0 111.4 L134.0 110.3 L137.0 109.2 L140.0 108.3 L143.0 107.4 L146.0 106.7 L149.0 106.0 L152.0 105.4 L155.0 104.9 L158.0 104.4 L161.0 104.0 L164.0 103.7 L167.0 103.4 L170.0 103.2 L173.0 103.0 L176.0 102.9 L179.0 102.8 L182.0 102.7 L185.0 102.7 L188.0 102.7 L191.0 102.7 L194.0 102.8 L197.0 102.9 L200.0 102.9 L203.0 103.1 L206.0 103.2 L209.0 103.3 L212.0 103.4 L215.0 103.6 L218.0 103.7 L221.0 103.8 L224.0 104.0 L227.0 104.1 L230.0 104.3 L233.0 104.4 L236.0 104.6 L239.0 104.7 L242.0 104.8 L245.0 105.0 L248.0 105.1 L251.0 105.2 L254.0 105.3 L257.0 105.4 L260.0 105.5 L263.0 105.6 L266.0 105.7 L269.0 105.8 L272.0 105.8 L275.0 105.9 L278.0 106.0 L281.0 106.0 L284.0 106.1 L287.0 106.1 L290.0 106.2 L293.0 106.2 L296.0 106.2 L299.0 106.3 L302.0 106.3 L305.0 106.3 L308.0 106.3 L311.0 106.3 L314.0 106.3 L317.0 106.3 L320.0 106.4 L323.0 106.4 L326.0 106.4 L329.0 106.4 L332.0 106.4 L335.0 106.4 L338.0 106.4 L341.0 106.3 L344.0 106.3" fill="none" stroke="#7d8794" stroke-width="3"/><path d="M44.0 166.0 L47.0 163.2 L50.0 156.8 L53.0 148.4 L56.0 139.1 L59.0 129.7 L62.0 120.7 L65.0 112.3 L68.0 104.7 L71.0 97.9 L74.0 91.9 L77.0 86.7 L80.0 82.3 L83.0 78.5 L86.0 75.3 L89.0 72.7 L92.0 70.5 L95.0 68.8 L98.0 67.4 L101.0 66.3 L104.0 65.5 L107.0 64.9 L110.0 64.6 L113.0 64.3 L116.0 64.2 L119.0 64.3 L122.0 64.4 L125.0 64.6 L128.0 64.8 L131.0 65.1 L134.0 65.5 L137.0 65.8 L140.0 66.2 L143.0 66.6 L146.0 67.0 L149.0 67.5 L152.0 67.9 L155.0 68.3 L158.0 68.7 L161.0 69.1 L164.0 69.5 L167.0 69.9 L170.0 70.2 L173.0 70.6 L176.0 71.0 L179.0 71.3 L182.0 71.6 L185.0 71.9 L188.0 72.2 L191.0 72.5 L194.0 72.8 L197.0 73.1 L200.0 73.3 L203.0 73.5 L206.0 73.8 L209.0 74.0 L212.0 74.2 L215.0 74.4 L218.0 74.6 L221.0 74.8 L224.0 74.9 L227.0 75.1 L230.0 75.2 L233.0 75.4 L236.0 75.5 L239.0 75.7 L242.0 75.8 L245.0 75.9 L248.0 76.0 L251.0 76.1 L254.0 76.2 L257.0 76.3 L260.0 76.4 L263.0 76.5 L266.0 76.6 L269.0 76.6 L272.0 76.7 L275.0 76.8 L278.0 76.8 L281.0 76.9 L284.0 77.0 L287.0 77.0 L290.0 77.1 L293.0 77.1 L296.0 77.2 L299.0 77.2 L302.0 77.3 L305.0 77.3 L308.0 77.3 L311.0 77.4 L314.0 77.4 L317.0 77.4 L320.0 77.5 L323.0 77.5 L326.0 77.5 L329.0 77.5 L332.0 77.6 L335.0 77.6 L338.0 77.6 L341.0 77.6 L344.0 77.7" fill="none" stroke="#4a7ebb" stroke-width="3.5"/>
<g font-size="13" fill="#1a1a1a"><text x="38" y="82" text-anchor="end">Ziel</text><text x="197" y="182" text-anchor="middle">Zeit</text></g>
<g font-size="13" font-weight="700"><rect x="10" y="194" width="16" height="6" fill="#7d8794"/><text x="31" y="202" fill="#1a1a1a">P zu klein</text><rect x="124" y="194" width="16" height="6" fill="#c07327"/><text x="145" y="202" fill="#1a1a1a">P zu groß</text><rect x="236" y="194" width="16" height="6" fill="#4a7ebb"/><text x="257" y="202" fill="#1a1a1a">gut eingestellt</text></g>
</svg>
~~~

- P **zu klein**: Der Arm kriecht und bleibt unter dem Ziel hängen, weil sein Gewicht dagegenhält.
- P **zu groß**: Er schießt drüber, zurück und wieder drüber. Er **schwingt**.

# D bremst, I räumt auf
- **D** schaut auf die **Änderung**: Kommt das Ziel schnell näher, bremst D rechtzeitig.
- **I** schaut auf die **Vergangenheit**: Bleibt lange ein kleiner Rest, zieht I immer stärker, bis er weg ist.

Zusammen ist das ein **PID-Regler**. Er steckt zum Beispiel in Drohnen, Tempomaten und in der Heizung von 3D-Druckern.

! Beispiel: Fahrrad an der Ampel
P: Die Linie ist noch weit weg, also weiter treten.
D: Sie kommt schnell näher, also schon jetzt bremsen.
I: Du stehst seit Sekunden einen halben Meter zu weit hinten, also langsam vorrollen.

# In fünf Zeilen Programm
~~~cpp Das Herz eines PID-Reglers
fehler    = soll - ist;
summe     = summe + fehler * dt;
aenderung = (fehler - letzterFehler) / dt;
motor     = Kp * fehler + Ki * summe + Kd * aenderung;
letzterFehler = fehler;
~~~

`dt` ist die Zeit seit der letzten Messung. `Kp`, `Ki` und `Kd` sind die drei Regler, an denen du drehst.

# Von Hand einstellen
1. `Ki` und `Kd` auf null setzen.
2. `Kp` erhöhen, bis der Arm leicht schwingt.
3. `Kp` wieder etwas verkleinern.
4. `Kd` erhöhen, bis das Schwingen aufhört.
5. Nur wenn ein kleiner Rest bleibt: ein wenig `Ki`.

> Achtung: Zu viel I ist gefährlich. Klemmt der Arm, sammelt sich ein riesiger Wert an, und er schlägt danach weit über das Ziel hinaus.

= Zusammenfassung
- Steuern: einfach machen. Regeln: messen und nachstellen
- Fehler = Soll minus Ist
- P zieht je nach Fehler, zu klein bleibt hängen, zu groß schwingt
- D bremst, I beseitigt den letzten Rest
- Einstellen: erst P, dann D, zum Schluss ein wenig I

+ Ausführlich: Quellen
Universität Ulm, Vorlesung Robotik: Regelung mit P, I und D.
ELV Elektronikwissen: PID-Regler und ihre Wirkung.
Die Kurven wurden mit einem einfachen Modell berechnet: Motorarm mit Reibung und Gewicht.

```fragen
[
  { "frage": "Was ist der Unterschied zwischen Steuern und Regeln?", "richtig": "Beim Regeln wird gemessen und nachgestellt.", "falsch": ["Beim Steuern wird gemessen und nachgestellt.", "Regeln geht nur mit mehreren Motoren.", "Steuern braucht immer mehr Strom."], "erklaerung": "Der Toaster steuert, der Thermostat regelt." },
  { "frage": "Der Sollwert ist 90 Grad, der Istwert 65 Grad. Wie groß ist der Fehler?", "antwort": "25", "modus": "zahl", "toleranz": 0, "erklaerung": "Fehler = Soll minus Ist = 90 − 65 = 25 Grad." },
  { "frage": "Dein Arm schießt über das Ziel hinaus und schwingt hin und her. Was ist wahrscheinlich falsch?", "richtig": "P ist zu groß.", "falsch": ["P ist zu klein.", "Der Sollwert fehlt.", "Der Sensor ist aus."], "erklaerung": "Er zieht zu stark und kann nicht rechtzeitig bremsen. Weniger P oder mehr D hilft." },
  { "frage": "Der Arm bleibt immer 3 Grad unter dem Ziel stehen. Welcher Teil räumt den Rest auf?", "richtig": "der I-Teil", "falsch": ["der D-Teil", "der Sollwert", "der Istwert"], "erklaerung": "I sammelt den Fehler über die Zeit und zieht immer stärker, bis er weg ist." },
  { "frage": "Was macht der D-Teil?", "richtig": "Er bremst, wenn das Ziel schnell näher kommt.", "falsch": ["Er sammelt alle alten Fehler zusammen.", "Er zieht stärker, je größer der Fehler ist.", "Er schaltet den Motor am Ziel ganz ab."], "erklaerung": "D schaut auf die Änderung des Fehlers." },
  { "frage": "Was davon ist eine Regelung?", "richtig": ["Thermostat am Heizkörper", "Tempomat im Auto"], "falsch": ["Toaster mit Zeitschalter", "Ampel mit festem Takt"], "erklaerung": "Nur die ersten beiden messen und stellen nach." },
  { "frage": "In welcher Reihenfolge stellst du einen PID-Regler von Hand ein?", "reihenfolge": ["I und D auf null setzen", "P erhöhen, bis es leicht schwingt", "P etwas verkleinern", "D dazunehmen", "bei Bedarf ein wenig I"], "erklaerung": "Immer nur einen Wert ändern, dann testen." },
  { "frage": "Ein reiner P-Regler hat Kp = 0,5. Der Fehler ist 40. Wie groß ist der Stellwert?", "antwort": "20", "modus": "zahl", "toleranz": 0, "erklaerung": "0,5 · 40 = 20." },
  { "frage": "In welcher Zeile steckt der Fehler?", "zeilen": ["fehler = soll - ist;", "summe = summe + fehler * dt;", "aenderung = (fehler - letzterFehler) * dt;", "motor = Kp * fehler + Ki * summe + Kd * aenderung;"], "fehlerzeile": 3, "sprache": "cpp", "schwierigkeit": 3, "erklaerung": "Eine Änderung pro Zeit musst du durch dt teilen und nicht damit malnehmen." }
]
```

```karten
Steuern und Regeln :: Steuern: einfach ausführen\nRegeln: messen, vergleichen, nachstellen
Fehler beim Regeln :: Sollwert minus Istwert
P-Teil :: zieht umso stärker, je größer der Fehler ist
I-Teil :: sammelt alte Fehler\nbeseitigt den bleibenden Rest
D-Teil :: schaut auf die Änderung\nbremst das Überschwingen
P zu groß oder zu klein :: zu groß: schwingt\nzu klein: langsam, bleibt unter dem Ziel hängen
```
