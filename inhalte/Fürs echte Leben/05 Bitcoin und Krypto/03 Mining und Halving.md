---
beschreibung: Wie neue Bitcoin entstehen, warum bei 21 Millionen Schluss ist und was das an Strom kostet
---
# Wer darf den nächsten Block schreiben?
Tausende Maschinen würden gern den nächsten Block an die Kette hängen, denn dafür gibt es eine Belohnung. Damit nicht alle durcheinander schreiben, entscheidet ein Wettbewerb: Wer zuerst ein **Rechenrätsel** löst, gewinnt. Das heißt **Proof of Work**, auf Deutsch Arbeitsnachweis. Die Teilnehmer heißen **Miner**, also Schürfer.

# Das Rätsel: Raten, bis es passt
Die Aufgabe klingt albern: Hänge an deine Daten eine Zahl, sodass der **Hash mit vielen Nullen beginnt**. Weil man einen Hash nicht vorausberechnen kann, hilft nur Ausprobieren, Milliarden Mal.

! Beispiel: Mining im Kleinen mit „Hallo“ plus Zahl
1 Null: schon bei Hallo1, Hash 02bbae72…
2 Nullen: erst bei Hallo79, Hash 00befe5f…
3 Nullen: erst bei Hallo4719, Hash 000c8b26…
4 Nullen: bei Hallo4990, Hash 0000c5ca…

Jede weitere Null macht es im Schnitt **16-mal** schwerer. Manchmal hat man trotzdem Glück, wie hier bei der vierten.

~~~python Dein eigener Mini-Miner
import hashlib

versuch = 0
while True:
    text = "Hallo" + str(versuch)
    h = hashlib.sha256(text.encode()).hexdigest()
    if h.startswith("0000"):
        break
    versuch += 1

print(versuch, h[:12])
~~~

Die Ausgabe: 4990 0000c5ca3628.

> Merke: **Finden ist schwer, Prüfen ist leicht.** Der Miner probiert ewig. Alle anderen rechnen den Hash einmal nach und wissen sofort, ob er stimmt.

# Immer ungefähr zehn Minuten
Kommen mehr Miner dazu, würden Blöcke schneller gefunden. Darum passt sich das Netzwerk an: Alle **2.016 Blöcke**, also etwa alle zwei Wochen, wird das Rätsel schwerer oder leichter. So dauert ein Block im Schnitt immer **zehn Minuten**.

Ende 2026 probierte das ganze Netz rund **900 Trillionen Hashes pro Sekunde**. Das ist eine 9 mit 20 Nullen.

# Die Belohnung und das Halving
Wer gewinnt, bekommt **neue Bitcoin** und dazu die Gebühren aller Zahlungen im Block. Nur so entstehen neue Bitcoin. Alle **210.000 Blöcke**, ungefähr alle vier Jahre, wird die Belohnung **halbiert**. Das heißt **Halving**.

~~~zeichnung Neue Bitcoin pro Block
<svg viewBox="0 0 360 176" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<line x1="14" y1="146" x2="346" y2="146" stroke="#1a1a1a" stroke-width="2"/>
<g fill="#4a7ebb"><rect x="24" y="30" width="40" height="116"/><rect x="80" y="88" width="40" height="58"/><rect x="136" y="117" width="40" height="29"/><rect x="192" y="131.5" width="40" height="14.5"/><rect x="248" y="138.7" width="40" height="7.3"/></g><rect x="304" y="142.4" width="40" height="3.6" fill="#f0a04b"/>
<g font-size="13" font-weight="bold" text-anchor="middle" fill="#1a1a1a"><text x="44" y="24">50</text><text x="100" y="82">25</text><text x="156" y="111">12,5</text><text x="212" y="125">6,25</text><text x="268" y="132">3,125</text><text x="324" y="132">1,56</text></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="44" y="164">2009</text><text x="100" y="164">2012</text><text x="156" y="164">2016</text><text x="212" y="164">2020</text><text x="268" y="164">2024</text><text x="324" y="164">ca. 2028</text></g>
</svg>
~~~

! Beispiel: Neue Bitcoin pro Tag
Pro Tag entstehen etwa 144 Blöcke.
144 · 3,125 = 450 neue Bitcoin am Tag.
Nach dem nächsten Halving, ungefähr im April 2028, sind es nur noch 225.

# Warum genau 21 Millionen?
In den ersten 210.000 Blöcken gab es je 50 Bitcoin, dann je 25, dann je 12,5 und immer so weiter. Jede Runde bringt halb so viel wie die davor. So eine Summe heißt **geometrische Reihe**:

$$ 1 + \frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \dots = 2 || Geometrische Reihe $$

Die Summe kommt der 2 immer näher, überschreitet sie aber nie. Damit steht die Höchstmenge fest:

$$ 210000 \cdot 50 \cdot 2 = 21\,000\,000 || Höchstmenge an Bitcoin $$

Ungefähr im Jahr **2140** ist die Belohnung so klein, dass nichts mehr dazukommt. Danach verdienen Miner nur noch an Gebühren. Ob das reicht, um das Netz sicher zu halten, ist eine offene Frage.

# Kann ich zu Hause minen?
2009 reichte ein normaler PC. Heute stehen Spezialgeräte, sogenannte **ASICs**, zu Tausenden in Hallen mit billigem Strom. Kleine Heimgeräte gibt es noch, aber sie sind wie ein **Lottoschein**: Im Schnitt kostet der Strom deutlich mehr, als sie einbringen.

> Achtung: Apps, die „Bitcoin-Mining auf dem Handy“ versprechen, zeigen dir meist nur Werbung oder wollen dein Geld. Ein Handy hat gegen diese Hallen keine Chance.

# Der Stromverbrauch
Die Universität Cambridge schätzt den Verbrauch auf rund **138 Terawattstunden im Jahr**. Das sind etwa 0,5 Prozent des Stroms der ganzen Welt und gut ein **Viertel** dessen, was ganz Deutschland verbraucht. Andere Schätzungen liegen noch höher.

- **Kritik**: viel Strom, CO2 und Elektroschrott für ein System, das wenige im Alltag nutzen.
- **Verteidigung**: Der Aufwand macht Angriffe unbezahlbar. Miner nutzen außerdem oft Strom, den gerade niemand braucht.

Es geht auch anders: Bei **Proof of Stake** entscheidet nicht Rechenarbeit, sondern hinterlegtes Geld. Die Kryptowährung Ethereum hat 2022 umgestellt und verbraucht seitdem rund **99,95 Prozent weniger** Strom.

= Zusammenfassung
- Mining heißt: eine Zahl suchen, bis der Hash mit genug Nullen beginnt
- Finden ist schwer, prüfen ist leicht
- Alle 2.016 Blöcke wird die Schwierigkeit angepasst
- Belohnung seit 2024: 3,125 Bitcoin pro Block, alle vier Jahre halbiert
- Daraus ergibt sich die Höchstmenge von 21 Millionen
- Bitcoin verbraucht rund 0,5 Prozent des Weltstroms

+ Ausführlich: Quellen
Satoshi Nakamoto: Bitcoin, A Peer-to-Peer Electronic Cash System (2008).
Cambridge Centre for Alternative Finance: Bitcoin Electricity Consumption Index und Mining-Bericht 2025.
Umweltbundesamt: Stromverbrauch in Deutschland 2025.
Ethereum Foundation: The Merge, Energieverbrauch.
Hashes selbst berechnet. Stand der Zahlen: Dezember 2026.

```fragen
[
  { "frage": "Was suchen Miner beim Proof of Work?", "richtig": "eine Zahl, durch die der Hash passend beginnt", "falsch": ["das Passwort für die Konten der anderen", "Bitcoin, die andere Leute verloren haben", "die schnellste Verbindung zu einer Bank"], "erklaerung": "Der Hash muss mit genug Nullen beginnen. Da hilft nur Ausprobieren." },
  { "frage": "Warum können alle anderen das Ergebnis sofort kontrollieren?", "richtig": "Sie müssen nur einen einzigen Hash nachrechnen.", "falsch": ["Sie haben die Lösung schon vorher gekannt.", "Sie fragen bei der Bitcoin-Zentrale nach.", "Sie probieren alle Zahlen noch einmal durch."], "erklaerung": "Finden ist schwer, prüfen ist leicht." },
  { "frage": "Was passiert beim Halving?", "richtig": "Die Belohnung pro Block wird halbiert.", "falsch": ["Der Preis eines Bitcoin wird halbiert.", "Die Hälfte aller Bitcoin wird gelöscht.", "Die Blöcke dauern nur noch halb so lang."], "erklaerung": "Das passiert alle 210.000 Blöcke, also etwa alle vier Jahre." },
  { "frage": "Wie viele neue Bitcoin gibt es seit April 2024 pro Block?", "antwort": "3,125", "modus": "zahl", "erklaerung": "Vorher waren es 6,25. Beim nächsten Halving werden es 1,5625." },
  { "frage": "Es kommen doppelt so viele Miner dazu. Dauern die Blöcke dann dauerhaft nur noch fünf Minuten?", "richtig": "Nein, das Rätsel wird schwerer.", "falsch": ["Ja, für immer fünf Minuten.", "Ja, aber nur nachts.", "Nein, Miner haben keinen Einfluss."], "erklaerung": "Alle 2.016 Blöcke passt sich die Schwierigkeit an, damit es bei rund zehn Minuten bleibt." },
  { "frage": "Je mehr Miner es gibt, desto mehr Bitcoin entstehen am Ende insgesamt.", "wahr": false, "erklaerung": "Bei 21 Millionen ist Schluss, egal wie viele mitmachen." },
  { "frage": "Wie viel schwerer wird das Rätsel im Schnitt durch eine weitere Null am Anfang?", "richtig": "16-mal", "falsch": ["2-mal", "10-mal", "100-mal"], "schwierigkeit": 2, "erklaerung": "Hashes werden mit 16 Zeichen geschrieben, 0 bis 9 und a bis f. Nur eins davon ist die Null." },
  { "frage": "Was kritisieren viele am Mining?", "richtig": ["den hohen Stromverbrauch", "den Elektroschrott"], "falsch": ["das ständige Schreiben per Hand", "den Verbrauch von Gold"], "erklaerung": "Rund 138 Terawattstunden im Jahr, etwa 0,5 Prozent des Weltstroms." },
  { "frage": "Wie hat Ethereum seinen Stromverbrauch um rund 99,95 Prozent gesenkt?", "richtig": "durch die Umstellung auf Proof of Stake", "falsch": ["durch viel sparsamere Mining-Geräte", "durch das Abschalten aller alten Konten", "durch Blöcke, die nur einmal am Tag kommen"], "erklaerung": "Dort entscheidet hinterlegtes Geld statt Rechenarbeit, wer den nächsten Block schreibt." },
  { "frage": "Eine App verspricht 5 Euro am Tag durch Bitcoin-Mining auf dem Handy. Was hältst du davon?", "richtig": "Das kann nicht stimmen, ein Handy ist viel zu schwach.", "falsch": ["Das lohnt sich, wenn das Handy über Nacht lädt.", "Das klappt nur mit sehr neuen und teuren Handys.", "Das ist normal, die App teilt ihren Gewinn mit dir."], "erklaerung": "Gegen Hallen voller Spezialgeräte hat ein Handy keine Chance." },
  { "frage": "Bring die Halvings in die richtige Reihenfolge der Belohnungen, vom Start an.", "reihenfolge": ["50 Bitcoin", "25 Bitcoin", "12,5 Bitcoin", "6,25 Bitcoin", "3,125 Bitcoin"], "erklaerung": "Bei jedem Schritt halbiert sich die Belohnung." }
]
```

```karten
Mining :: Rechenrätsel lösen, um den nächsten Block zu schreiben\ndafür gibt es neue Bitcoin
Proof of Work :: Arbeitsnachweis\nwer zuerst einen passenden Hash findet, gewinnt
Schwierigkeit :: wird alle 2.016 Blöcke angepasst\nZiel: zehn Minuten pro Block
Halving :: Halbierung der Belohnung\nalle 210.000 Blöcke, etwa vier Jahre
Belohnung seit April 2024 :: 3,125 Bitcoin pro Block
Nächstes Halving :: ungefähr April 2028\ndann 1,5625 Bitcoin
Warum 21 Millionen? :: Summe der halbierten Belohnungen\n210.000 · 50 · 2
ASIC :: Spezialgerät, das nur Hashes berechnet
Strom für Bitcoin :: rund 138 Terawattstunden im Jahr\netwa 0,5 Prozent des Weltstroms
Proof of Stake :: hinterlegtes Geld statt Rechenarbeit\nzum Beispiel Ethereum
```

```aufgaben
[
  { "titel": "Nach dem nächsten Halving", "aufgabe": "Ab etwa 2028 gibt es 1,5625 Bitcoin pro Block. Wie viele neue Bitcoin entstehen dann bei 144 Blöcken am Tag?", "modus": "zahl", "loesung": "225", "tipps": ["Blöcke mal Belohnung."], "rechenweg": ["144 · 1,5625 = 225 Bitcoin am Tag"] },
  { "titel": "Vier Jahre Mining", "aufgabe": "Zwischen den Halvings 2020 und 2024 lagen 210.000 Blöcke mit je 6,25 Bitcoin. Wie viele Bitcoin sind in dieser Zeit entstanden?", "modus": "zahl", "loesung": "1312500", "tipps": ["210.000 mal 6,25."], "rechenweg": ["210.000 · 6,25 = 1.312.500 Bitcoin"] },
  { "titel": "Wie viele Versuche?", "aufgabe": "Jede Null am Anfang ist mit der Wahrscheinlichkeit 1 zu 16 richtig. Wie viele Versuche braucht man im Schnitt für drei Nullen?", "modus": "zahl", "loesung": "4096", "tipps": ["Drei Nullen: 16 mal 16 mal 16."], "rechenweg": ["16 · 16 · 16 = 4.096 Versuche", "Im Beispiel mit „Hallo“ waren es 4.719, also ganz typisch."] }
]
```
