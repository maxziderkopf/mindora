---
beschreibung: Wie ein digitaler Fingerabdruck dafür sorgt, dass niemand heimlich etwas ändert
---
# Ein Kassenbuch, das alle haben
Stell dir ein Heft vor, in dem jede Zahlung deiner Klasse steht. Liegt es nur bei einer Person, kann sie schummeln. Haben **alle** eine Kopie, fällt eine Änderung sofort auf.

Genau so arbeitet Bitcoin. Rund 23.000 erreichbare Computer weltweit, die **Knoten** (englisch nodes), speichern das Kassenbuch und prüfen jeden neuen Eintrag. Es heißt **Blockchain**, auf Deutsch Blockkette.

# Was ist ein Block?
Neue Zahlungen werden nicht einzeln eingetragen, sondern in Paketen, ungefähr alle **zehn Minuten** eins. So ein Paket heißt **Block**. Darin stehen:

- die neuen Zahlungen, oft einige Tausend
- Datum und Uhrzeit
- der **Fingerabdruck des vorherigen Blocks**

Der dritte Punkt ist der geniale Teil.

# Der Fingerabdruck: Hash
Ein **Hash** ist eine Art Fingerabdruck für Daten. Man steckt beliebigen Text hinein und bekommt immer eine gleich lange, wirre Zeichenfolge heraus. Bitcoin nutzt das Verfahren **SHA-256**.

! Beispiel: Ein einziger Buchstabe
„Hallo“ ergibt 753692ec36ad…
„hallo“ ergibt d3751d33f9cd…
Nur der Anfangsbuchstabe ist anders, und trotzdem hat das Ergebnis nichts mehr gemeinsam.

Vier Eigenschaften machen Hashes so nützlich:

1. **Gleiche Eingabe, gleiches Ergebnis**, auf jedem Computer der Welt.
2. **Kleine Änderung, völlig anderes Ergebnis.**
3. **Keine Umkehr**: Aus dem Hash kommt man nicht zurück zum Text.
4. **Praktisch keine Doppelgänger**: Zwei Texte mit gleichem Hash hat bei SHA-256 noch niemand gefunden.

Hashes schützen übrigens auch deine Passwörter: Gute Webseiten speichern nur den Hash.

# Warum heißt es Kette?
Jeder Block enthält den Hash seines Vorgängers. Ändert jemand eine alte Zahlung, ändert sich ihr Hash. Damit stimmt der Eintrag im nächsten Block nicht mehr, und im übernächsten auch nicht. Die Kette **bricht** sichtbar.

~~~zeichnung Jeder Block trägt den Fingerabdruck des vorigen
<svg viewBox="0 0 360 142" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="#ffffff" stroke="#c2c8d0" stroke-width="2"><rect x="6" y="30" width="104" height="84" rx="6"/><rect x="128" y="30" width="104" height="84" rx="6"/><rect x="250" y="30" width="104" height="84" rx="6"/></g>
<g fill="#4a7ebb"><rect x="6" y="30" width="104" height="24" rx="6"/><rect x="128" y="30" width="104" height="24" rx="6"/><rect x="250" y="30" width="104" height="24" rx="6"/></g>
<g font-size="13" font-weight="bold" text-anchor="middle" fill="#ffffff"><text x="58" y="47">Block 1</text><text x="180" y="47">Block 2</text><text x="302" y="47">Block 3</text></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="58" y="73">vorher: Start</text><text x="180" y="73">vorher: d7c3</text><text x="302" y="73">vorher: b4c3</text></g>
<g font-size="13" font-weight="bold" text-anchor="middle" fill="#1a1a1a"><text x="58" y="101">Hash: d7c3</text><text x="180" y="101">Hash: b4c3</text><text x="302" y="101">Hash: 5d6e</text></g>
<path d="M70 116V131H164V122M196 116V131H290V122" fill="none" stroke="#f0a04b" stroke-width="3"/><path d="M158 125l6 -9 6 9zM284 125l6 -9 6 9z" fill="#f0a04b"/>
<text x="180" y="18" font-size="13" text-anchor="middle" fill="#1a1a1a">Hashes gekürzt auf vier Zeichen</text>
</svg>
~~~

# Bau dir eine Mini-Blockchain
Mit Python sind das nur wenige Zeilen:

~~~python Drei Blöcke, die aufeinander aufbauen
import hashlib

def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()

letzter = "Start"
for zahlung in ["Anna an Ben: 5", "Ben an Cem: 2", "Cem an Dana: 1"]:
    letzter = sha(letzter + zahlung)
    print(letzter[:12])
~~~

Die Ausgabe: d7c3bdde9a81, b4c3d3bdf458 und 5d6e5ff4ce33.

Jetzt schummelt Anna und macht in der ersten Zahlung aus der 5 eine 50. Ergebnis: 7515da7ee1c8, cffd50b5f0a3 und d51e6dfe7552. **Alle drei** Hashes sind anders, obwohl sie nur eine Zahlung geändert hat.

> Tipp: Probier es selbst aus. Ändere nur ein Leerzeichen und schau, was passiert.

# Und wenn jemand alles neu berechnet?
Ein Betrüger könnte ja auch alle folgenden Hashes neu ausrechnen. Dagegen gibt es zwei Hürden:

- Jeder Block kostet **riesige Rechenarbeit**. Warum, zeigt die nächste Lektion.
- Die anderen Knoten folgen immer der gültigen Kette, in der **am meisten Arbeit** steckt.

Er müsste also schneller rechnen als alle anderen zusammen. Das nennt man **51-Prozent-Angriff**. Bei Bitcoin ist das extrem teuer und bisher nie gelungen. Bei kleinen Kryptowährungen kam es schon vor.

# Öffentlich, nicht anonym
Jeder kann jede Bitcoin-Zahlung seit 2009 im Internet nachsehen. Dort stehen aber keine Namen, sondern **Adressen**, also lange Zeichenfolgen. Das nennt man **pseudonym**. Weiß jemand, welche Adresse dir gehört, kann er alle deine Zahlungen sehen. Die Polizei hat so schon viele Kriminelle gefunden.

# Braucht man für alles eine Blockchain?
Eine Zeit lang wollte fast jede Firma „etwas mit Blockchain“ machen. Meistens reicht aber eine normale **Datenbank**. Sie ist schneller, billiger und lässt sich korrigieren. Eine Blockchain lohnt sich vor allem, wenn viele sich **nicht vertrauen** und niemand allein die Kontrolle haben soll.

= Zusammenfassung
- Die Blockchain ist ein öffentliches Kassenbuch mit Tausenden Kopien
- Ein Hash ist ein Fingerabdruck für Daten
- Jeder Block enthält den Hash seines Vorgängers
- Wer Altes ändert, macht alle Blöcke danach ungültig
- Zahlungen sind öffentlich und pseudonym, nicht anonym
- Oft reicht eine normale Datenbank

+ Ausführlich: Quellen
Satoshi Nakamoto: Bitcoin, A Peer-to-Peer Electronic Cash System (2008).
National Institute of Standards and Technology: Secure Hash Standard.
Bundesamt für Sicherheit in der Informationstechnik: Blockchain sicher gestalten.
Bitnodes: Anzahl erreichbarer Knoten, Stand April 2026.
Alle Hashes in dieser Lektion sind selbst berechnet.

```fragen
[
  { "frage": "Was ist die Blockchain von Bitcoin?", "richtig": "ein Kassenbuch, das viele Computer speichern", "falsch": ["eine Firma, die alle Bitcoin verwaltet", "eine App, mit der man Bitcoin kauft", "ein Tresor mit allen Bitcoin-Münzen"], "erklaerung": "Darin steht jede Zahlung seit 2009." },
  { "frage": "Was passiert mit dem Hash, wenn du in einem langen Text ein Komma löschst?", "richtig": "Er sieht völlig anders aus.", "falsch": ["Er ändert sich an einer Stelle.", "Er wird um ein Zeichen kürzer.", "Er bleibt genau gleich."], "erklaerung": "Schon kleinste Änderungen führen zu einem ganz anderen Ergebnis." },
  { "frage": "Ein Hash von einem ganzen Buch ist länger als der Hash von einem einzigen Wort.", "wahr": false, "erklaerung": "Bei SHA-256 ist das Ergebnis immer gleich lang." },
  { "frage": "Was verbindet die Blöcke zu einer Kette?", "richtig": "Jeder Block enthält den Hash des vorigen.", "falsch": ["Jeder Block enthält alle früheren Zahlungen.", "Jeder Block hat denselben geheimen Schlüssel.", "Jeder Block wird von der gleichen Person erstellt."], "erklaerung": "Darum fällt jede nachträgliche Änderung auf." },
  { "frage": "In Block 5 wird heimlich eine Zahlung geändert. Welche Blöcke passen danach nicht mehr?", "richtig": "Block 5 und alle danach", "falsch": ["nur Block 5 allein", "alle Blöcke vor Block 5", "gar keiner, das merkt niemand"], "erklaerung": "Der Hash von Block 5 steht in Block 6, dessen Hash in Block 7 und so weiter." },
  { "frage": "Was stimmt für Hashes?", "richtig": ["Gleiche Eingabe ergibt immer den gleichen Hash", "Man kann den Text nicht aus dem Hash zurückrechnen"], "falsch": ["Der Hash ist eine kurze Zusammenfassung zum Lesen", "Jeder Computer berechnet einen anderen Hash"], "erklaerung": "Genau deshalb kann jeder nachprüfen, ob Daten verändert wurden." },
  { "frage": "Bitcoin-Zahlungen sind vollkommen anonym.", "wahr": false, "erklaerung": "Sie sind öffentlich und pseudonym. Statt Namen stehen dort Adressen." },
  { "frage": "Welches Hash-Verfahren nutzt Bitcoin?", "richtig": "SHA-256", "falsch": ["AES-128", "MP3-320", "RSA-64"], "erklaerung": "Das Ergebnis hat 256 Bit, geschrieben als 64 Zeichen." },
  { "frage": "Was gibt dieses Programm aus?", "code": "import hashlib\na = hashlib.sha256(\"Test\".encode()).hexdigest()\nb = hashlib.sha256(\"Test\".encode()).hexdigest()\nprint(a == b)", "sprache": "python", "antwort": "True", "erklaerung": "Gleiche Eingabe, gleicher Hash. Der Vergleich ist also wahr." },
  { "frage": "Was wäre für einen 51-Prozent-Angriff nötig?", "richtig": "mehr Rechenleistung als alle anderen zusammen", "falsch": ["mehr Bitcoin als alle anderen zusammen", "das Passwort von mehr als der Hälfte der Nutzer", "die Erlaubnis von 51 Prozent aller Länder"], "schwierigkeit": 2, "erklaerung": "Nur so könnte jemand eine eigene, längere Kette durchsetzen." },
  { "frage": "Wann reicht statt einer Blockchain eine normale Datenbank?", "richtig": "wenn alle Beteiligten einer Stelle vertrauen", "falsch": ["wenn niemand dem anderen vertrauen will", "wenn man sehr viele Kopien haben möchte", "wenn keiner etwas verändern dürfen soll"], "schwierigkeit": 2, "erklaerung": "Zum Beispiel beim Notenprogramm der Schule. Eine Datenbank ist schneller und lässt sich korrigieren." }
]
```

```karten
Blockchain :: öffentliches Kassenbuch aus verketteten Blöcken\nvon vielen Computern gespeichert
Knoten (Node) :: Computer mit einer vollständigen Kopie der Blockchain
Block :: Paket mit neuen Zahlungen\nungefähr alle zehn Minuten
Hash :: digitaler Fingerabdruck von Daten
SHA-256 :: Hash-Verfahren von Bitcoin\nErgebnis immer 64 Zeichen lang
Warum fällt eine Änderung auf? :: Der Hash ändert sich\nalle späteren Blöcke passen nicht mehr
Pseudonym :: Adresse statt Name\naber öffentlich sichtbar
51-Prozent-Angriff :: mehr Rechenleistung als alle anderen zusammen
Blockchain oder Datenbank? :: Blockchain nur, wenn sich viele nicht vertrauen
```

```aufgaben
[
  { "titel": "Wie viele Blöcke?", "aufgabe": "Ungefähr alle 10 Minuten entsteht ein Block. Wie viele Blöcke sind das an einem Tag?", "modus": "zahl", "loesung": "144", "tipps": ["Wie viele Blöcke pro Stunde?", "Mal 24."], "rechenweg": ["60 : 10 = 6 Blöcke pro Stunde", "6 · 24 = 144 Blöcke pro Tag"] },
  { "titel": "Mini-Hash von Hand", "aufgabe": "Ein sehr einfacher Hash: Ersetze jeden Buchstaben durch seine Nummer im Alphabet (A = 1), addiere alles und nimm den Rest beim Teilen durch 10. Welchen Hash hat das Wort BLOCK?", "modus": "zahl", "loesung": "3", "tipps": ["B = 2, L = 12, O = 15, C = 3, K = 11"], "rechenweg": ["2 + 12 + 15 + 3 + 11 = 43", "43 : 10 = 4 Rest 3", "Der Mini-Hash ist 3. Bei nur zehn möglichen Ergebnissen gibt es natürlich viele Doppelgänger. SHA-256 hat unvorstellbar viele."] }
]
```
