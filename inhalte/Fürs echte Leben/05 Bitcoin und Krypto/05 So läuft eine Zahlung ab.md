---
beschreibung: Vom Scannen bis zur sechsten Bestätigung, mit Gebühren, Wechselgeld und Lightning
---
# Eine Zahlung, Schritt für Schritt
1. Die Empfängerin zeigt dir ihre **Adresse**, meistens als QR-Code.
2. Du gibst Betrag und **Gebühr** ein.
3. Deine Wallet **signiert** die Zahlung mit deinem privaten Schlüssel.
4. Die Zahlung geht an die Knoten im Netz und wartet dort im **Mempool**, einer Art Wartezimmer.
5. Ein Miner packt sie in den nächsten **Block**.
6. Jeder weitere Block darauf ist eine **Bestätigung**. Nach sechs gilt sie als sicher.

~~~zeichnung Der Weg einer Bitcoin-Zahlung
<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<line x1="40" y1="50" x2="320" y2="50" stroke="#c2c8d0" stroke-width="5"/>
<circle cx="40" cy="50" r="17" fill="#4a7ebb"/><circle cx="133" cy="50" r="17" fill="#c2c8d0"/><circle cx="226" cy="50" r="17" fill="#f0a04b"/><circle cx="320" cy="50" r="17" fill="#4a7ebb"/>
<g font-size="15" font-weight="bold" text-anchor="middle"><text x="40" y="55" fill="#ffffff">1</text><text x="133" y="55" fill="#1a1a1a">2</text><text x="226" y="55" fill="#1a1a1a">3</text><text x="320" y="55" fill="#ffffff">4</text></g>
<g font-size="13" font-weight="bold" text-anchor="middle" fill="#1a1a1a"><text x="40" y="22">senden</text><text x="133" y="22">Mempool</text><text x="226" y="22">im Block</text><text x="312" y="22">6 Blöcke</text></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="40" y="90">sofort</text><text x="133" y="90">wartet auf</text><text x="133" y="107">einen Miner</text><text x="226" y="90">nach etwa</text><text x="226" y="107">10 Minuten</text><text x="314" y="90">nach etwa</text><text x="314" y="107">1 Stunde</text></g>
</svg>
~~~

# Wechselgeld wie an der Kasse
Bitcoin funktioniert nicht wie ein Kontostand, sondern eher wie **Geldscheine**. Hast du einmal 0,5 Bitcoin am Stück bekommen, ist das ein einziger „Schein“. Beim Bezahlen gibst du ihn ganz aus und bekommst **Wechselgeld** zurück.

! Beispiel: 0,2 Bitcoin bezahlen
Du gibst deinen „Schein“ über 0,5 Bitcoin hinein.
0,2 Bitcoin gehen an die Empfängerin.
0,2999 Bitcoin kommen als Wechselgeld zu dir zurück.
Der Rest von 0,0001 Bitcoin ist die Gebühr für den Miner.

Deine Wallet erledigt das automatisch. Oft landet das Wechselgeld auf einer **neuen Adresse** von dir. Wundere dich also nicht, wenn dort plötzlich eine unbekannte Adresse steht.

# Was kostet das?
Die Gebühr hängt **nicht** vom Betrag ab. 20 Euro zu verschicken kostet genauso viel wie 20 Millionen. Entscheidend ist, wie voll das Netz ist, denn in jeden Block passt nur wenig hinein. Miner nehmen zuerst die Zahlungen, die am meisten bieten.

An ruhigen Tagen reichen oft Cents bis wenige Euro. Am Tag des Halvings im April 2024 war das Gedränge so groß, dass eine Zahlung im Schnitt rund **128 Dollar** kostete.

# Kein Zurück
Eine falsche Lastschrift kannst du zurückholen. Bei Bitcoin gibt es **keine Rückbuchung**, keine Bank und keinen Käuferschutz. Deshalb gilt:

- Adresse nie abtippen, sondern scannen oder kopieren.
- Trotzdem **Anfang und Ende vergleichen**. Es gibt Schadsoftware, die beim Kopieren heimlich eine fremde Adresse einsetzt.
- Bei größeren Beträgen zuerst einen kleinen **Test** schicken.

# Zu langsam für den Bäcker?
Das Bitcoin-Netz schafft höchstens rund **sieben Zahlungen pro Sekunde**, weltweit. Kartennetze wie Visa verarbeiten Tausende. Und niemand möchte beim Bäcker zehn Minuten auf eine Bestätigung warten.

Zum Vergleich: Eine **Echtzeitüberweisung** in Euro ist in zehn Sekunden da, kostet nicht mehr als eine normale und läuft rund um die Uhr.

# Lightning: der Bierdeckel
Für kleine Beträge gibt es ein zweites Netz, das auf Bitcoin aufbaut: **Lightning**. Die Idee kennst du aus der Kneipe. Statt jedes Getränk einzeln zu bezahlen, macht der Wirt Striche auf einen **Bierdeckel**. Abgerechnet wird einmal am Ende.

Zwei Teilnehmer öffnen einen Zahlungskanal, schicken sich beliebig oft Beträge hin und her und tragen nur **Anfang und Ende** in die Blockchain ein. Weil die Kanäle miteinander verbunden sind, erreicht man auch Fremde. Zahlungen dauern Sekunden und kosten oft weniger als einen Cent. Dafür ist die Technik komplizierter, und viele nutzen Apps, die ihnen die Schlüssel abnehmen.

# Wofür wird Bitcoin wirklich benutzt?
- **Meistens** zum Aufbewahren und Spekulieren, nicht zum Bezahlen.
- Für **Geld ins Ausland**, wo Banken teuer oder nicht erreichbar sind.
- In Ländern mit **sehr hoher Inflation** als Ausweichmöglichkeit.
- Auch von **Kriminellen**, etwa für Lösegeld. Nach Schätzungen von Analysefirmen macht das bei allen Kryptowerten zusammen etwa ein Prozent des Volumens aus. 2025 waren das trotzdem über 150 Milliarden Dollar.

= Zusammenfassung
- Zahlung: signieren, Wartezimmer, Block, Bestätigungen
- Sechs Bestätigungen dauern rund eine Stunde
- Die Gebühr hängt vom Andrang ab, nicht vom Betrag
- Es gibt kein Zurück, also Adresse genau prüfen
- Bitcoin schafft rund sieben Zahlungen pro Sekunde
- Lightning macht kleine Zahlungen schnell und billig

+ Ausführlich: Quellen
Satoshi Nakamoto: Bitcoin, A Peer-to-Peer Electronic Cash System (2008).
Joseph Poon und Thaddeus Dryja: The Bitcoin Lightning Network (2016).
CoinDesk und The Block: Rekordgebühren im April 2024.
Chainalysis und TRM Labs: Berichte zu Kriminalität mit Kryptowerten 2026.
Stand: Dezember 2026.

```fragen
[
  { "frage": "Wo wartet eine Zahlung, bis ein Miner sie in einen Block packt?", "richtig": "im Mempool", "falsch": ["in der Seed-Phrase", "im Halving", "bei der Bundesbank"], "erklaerung": "Das ist eine Art Wartezimmer im Netz." },
  { "frage": "Wovon hängt die Gebühr einer Bitcoin-Zahlung vor allem ab?", "richtig": "davon, wie voll das Netz gerade ist", "falsch": ["davon, wie viel Geld man verschickt", "davon, in welches Land es gehen soll", "davon, wie alt die eigene Wallet ist"], "erklaerung": "Miner nehmen zuerst die Zahlungen mit der höchsten Gebühr." },
  { "frage": "Du hast Bitcoin an eine falsche Adresse geschickt. Was kannst du tun?", "richtig": "nichts, eine Rückbuchung gibt es nicht", "falsch": ["innerhalb von 8 Wochen zurückbuchen", "den Miner um das Geld bitten", "die Zahlung in der App löschen"], "erklaerung": "Darum bei größeren Beträgen zuerst einen kleinen Test schicken." },
  { "frage": "Du besitzt einen „Schein“ über 1 Bitcoin und zahlst 0,3 Bitcoin. Die Gebühr ist 0,001 Bitcoin. Wie viel Bitcoin kommen als Wechselgeld zurück?", "antwort": "0,699", "modus": "zahl", "toleranz": 0, "erklaerung": "1 − 0,3 − 0,001 = 0,699." },
  { "frage": "Nach wie vielen Bestätigungen gilt eine Zahlung üblicherweise als sicher?", "antwort": "6", "modus": "zahl", "erklaerung": "Das dauert ungefähr eine Stunde." },
  { "frage": "20 Euro zu verschicken kostet bei Bitcoin genauso viel Gebühr wie 20 Millionen Euro.", "wahr": true, "erklaerung": "Der Betrag spielt keine Rolle, wenn die Zahlungen gleich aufgebaut sind." },
  { "frage": "Was ist die Grundidee von Lightning?", "richtig": "viele kleine Zahlungen sammeln, einmal abrechnen", "falsch": ["jede Zahlung zehnfach in die Blockchain schreiben", "alle Zahlungen über eine einzige Bank leiten", "größere Blöcke bauen, die mit Blitzen gesendet werden"], "erklaerung": "Wie ein Bierdeckel: Abgerechnet wird am Ende." },
  { "frage": "Warum solltest du nach dem Kopieren einer Adresse Anfang und Ende vergleichen?", "richtig": "Schadsoftware kann heimlich eine andere einsetzen.", "falsch": ["Adressen ändern sich jede Minute von selbst.", "Kopieren macht aus Großbuchstaben kleine.", "Die Adresse zeigt am Ende den Kontostand."], "erklaerung": "Das Geld ginge dann an den Betrüger, und zwar endgültig." },
  { "frage": "Wie viele Zahlungen pro Sekunde schafft das Bitcoin-Netz ohne Lightning ungefähr?", "richtig": "höchstens rund 7", "falsch": ["höchstens rund 700", "mindestens 7.000", "unbegrenzt viele"], "erklaerung": "Kartennetze verarbeiten Tausende pro Sekunde." },
  { "frage": "Ordne den Weg einer Bitcoin-Zahlung.", "reihenfolge": ["Adresse scannen", "Zahlung signieren", "Zahlung wartet im Mempool", "Miner packt sie in einen Block", "Sechs Bestätigungen abwarten"], "erklaerung": "Danach gilt die Zahlung als endgültig." },
  { "frage": "Was ist im Vergleich ein Vorteil der Echtzeitüberweisung in Euro?", "richtig": "Sie ist in rund zehn Sekunden da.", "falsch": ["Sie kommt ganz ohne Bank aus.", "Sie funktioniert auf der ganzen Welt.", "Sie ist für alle öffentlich sichtbar."], "schwierigkeit": 2, "erklaerung": "Für das Bezahlen im Euroraum ist sie schneller und meist billiger als Bitcoin." }
]
```

```karten
Mempool :: Wartezimmer für Zahlungen, die noch in keinem Block sind
Bestätigung :: jeder Block, der nach der Zahlung kommt\nüblich: sechs, rund eine Stunde
Gebühr bei Bitcoin :: hängt vom Andrang ab\nnicht vom Betrag
Wechselgeld :: Was vom „Schein“ übrig bleibt, geht an eine eigene Adresse zurück
Rückbuchung bei Bitcoin :: gibt es nicht
Vor dem Senden prüfen :: Anfang und Ende der Adresse vergleichen\nbei viel Geld erst ein Test
Tempo von Bitcoin :: rund 7 Zahlungen pro Sekunde\nein Block etwa alle 10 Minuten
Lightning :: zweites Netz für schnelle, kleine Zahlungen\nPrinzip Bierdeckel
Echtzeitüberweisung :: Euro in rund 10 Sekunden\nohne Aufpreis
```

```aufgaben
[
  { "titel": "Wie viel ist die Gebühr?", "aufgabe": "Eine Zahlung hat 0,08 Bitcoin Eingang. Davon gehen 0,05 an den Empfänger und 0,0299 als Wechselgeld zurück. Wie viel Euro Gebühr sind das bei einem Kurs von 46.000 Euro?", "modus": "zahl", "loesung": "4,60", "toleranz": 0.01, "tipps": ["Gebühr = Eingang minus alles, was herauskommt.", "Dann mal den Kurs."], "rechenweg": ["0,08 − 0,05 − 0,0299 = 0,0001 Bitcoin", "0,0001 · 46.000 = 4,60 Euro"] },
  { "titel": "Lohnt sich das?", "aufgabe": "Du willst Bitcoin für 25 Euro verschicken. Die Gebühr beträgt gerade 3 Euro. Wie viel Prozent des Betrags sind das?", "modus": "zahl", "loesung": "12", "tipps": ["Gebühr geteilt durch Betrag, mal 100."], "rechenweg": ["3 : 25 = 0,12", "Das sind 12 Prozent. Für kleine Beträge ist die Blockchain also oft zu teuer."] }
]
```
