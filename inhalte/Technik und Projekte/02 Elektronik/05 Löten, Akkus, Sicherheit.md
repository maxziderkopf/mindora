---
beschreibung: Saubere Lötstellen und was wirklich gefährlich ist
---
# So lötest du richtig
1. Heize die **Spitze** auf: etwa 300 bis 330 Grad bei bleihaltigem Lot, 350 bis 370 Grad bei bleifreiem.
2. Halte sie ein bis zwei Sekunden **gleichzeitig** an Pad und Draht.
3. Gib das Lot an **Pad und Draht**, nicht an die Spitze.
4. Nimm **erst das Lot** weg, dann den Kolben.
5. Ein paar Sekunden nicht wackeln, bis es fest ist.

~~~zeichnung Eine gute und eine schlechte Lötstelle
<svg viewBox="0 0 360 158" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="20" y="92" width="140" height="16" fill="#2e7d4f"/><rect x="200" y="92" width="140" height="16" fill="#2e7d4f"/><rect x="56" y="87" width="68" height="6" fill="#c07327"/><rect x="236" y="87" width="68" height="6" fill="#c07327"/>
<rect x="86" y="22" width="8" height="100" fill="#4d5866"/><rect x="266" y="22" width="8" height="100" fill="#4d5866"/>
<path d="M58 87 Q 82 82 85 42 H 95 Q 98 82 122 87 z" fill="#a9b3c0" stroke="#1a1a1a" stroke-width="1.5"/><path d="M258 87 Q 236 74 242 58 Q 250 40 270 40 Q 290 40 298 58 Q 304 74 282 87 z" fill="#a9b3c0" stroke="#1a1a1a" stroke-width="1.5"/>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="90" y="14" font-weight="700">gut</text><text x="270" y="14" font-weight="700">schlecht</text><text x="90" y="146">flacher Kegel</text><text x="270" y="146">Kugel, haftet kaum</text></g>
</svg>
~~~

Eine Kugel heißt meist: Das Pad war zu kalt. So eine **kalte Lötstelle** leitet mal, mal nicht. Halte die Spitze noch einmal daran und gib einen Hauch frisches Lot dazu.

> Tipp: Bleifreies Lot sieht immer etwas matt aus. Achte darum auf die **Form**, nicht auf den Glanz.

# Kurz und sicher löten
- Der Kolben gehört immer in den **Halter**. Er ist heißer als jeder Backofen.
- **Lüften** und nicht über dem Rauch hängen. Er kommt vom Flussmittel und reizt die Atemwege.
- **Schutzbrille** auf, denn Lot kann spritzen.
- Danach **Hände waschen**, vor allem bei bleihaltigem Lot. Beim Löten nichts essen.

# LiPo-Akkus: stark und empfindlich
Fast jeder Modellbau-Roboter fährt mit **LiPo**. Pro Zelle gilt:

- Voll bei **4,2 Volt**, niemals darüber.
- Nicht unter etwa **3,0 bis 3,2 Volt** leeren, sonst geht die Zelle kaputt.
- Lagern bei etwa **3,8 Volt**, also halb voll.

Lade nur mit einem passenden Ladegerät, auf einer Unterlage, die nicht brennt, und nur, wenn du **dabei bist**. Ist der Akku **aufgebläht** oder verbeult, benutze ihn nie wieder. Kleb die Kontakte ab und bring ihn zum Wertstoffhof oder in den Laden, nie in den Hausmüll.

> Achtung: Raucht oder brennt ein Akku, dann **raus aus dem Raum**, Tür zu und **112** rufen. Der Rauch ist giftig. Ein gelöschter Akku kann Stunden später wieder anfangen.

# Ab wann ist Strom gefährlich?
Entscheidend ist, wie viel Strom durch deinen **Körper** fließt:

- ab etwa 1 Milliampere: Du spürst es.
- ab etwa 15 Milliampere: Die Muskeln verkrampfen, du kannst nicht mehr loslassen.
- ab etwa 30 bis 50 Milliampere: Das Herz kann aus dem Takt kommen. **Lebensgefahr.**

Als Grenze gelten **50 Volt** Wechselspannung und **120 Volt** Gleichspannung. Deine 5 oder 12 Volt am Basteltisch sind für den Körper ungefährlich. Bei einem Kurzschluss kann aber auch damit etwas brennen.

> Achtung: An **230 Volt** bastelst du nie, auch nicht nur kurz. Geöffnete Netzteile können sogar ohne Stecker noch geladen sein.

= Zusammenfassung
- Pad und Draht heizen, dann erst Lot dazu
- Gute Lötstelle: flacher Kegel, schlechte: Kugel
- Lüften, Brille, Hände waschen
- LiPo: höchstens 4,2 Volt, nie unbeaufsichtigt laden, aufgebläht weg damit
- Akku raucht: raus, Tür zu, 112
- 230 Volt sind tabu

+ Ausführlich: Quellen
mikrocontroller.net: Löten und Temperaturen. KomNet NRW und DGUV: Lötrauch.
Suva und Berufsgenossenschaften (BGN): Wirkung von Strom auf den Körper, Grenzen 50 und 120 Volt.
DGUV und Universität Kassel: Verhalten bei brennenden Lithium-Akkus.
Hersteller und Modellbau-Ratgeber: Zellspannungen von LiPo-Akkus.

```fragen
[
  { "frage": "Bring das Löten in die richtige Reihenfolge.", "reihenfolge": ["Spitze an Pad und Draht halten", "Lot dazugeben", "Lot wegnehmen", "Kolben wegnehmen", "stillhalten, bis es fest ist"], "erklaerung": "Nimmst du den Kolben zuerst weg, klebt das Lot fest." },
  { "frage": "Woran erkennst du eine gute Lötstelle?", "richtig": "Sie sieht aus wie ein flacher Kegel.", "falsch": ["Sie sieht aus wie eine runde Kugel.", "Sie ist so dick und groß wie möglich.", "Sie hat eine lange, spitze Zacke."], "erklaerung": "Das Lot ist dann gut am Pad und am Draht verlaufen." },
  { "frage": "Wohin hältst du das Lot?", "richtig": "an Pad und Draht", "falsch": ["an die Lötspitze", "an den Kolbengriff", "neben das Pad"], "erklaerung": "Nur wenn beide heiß genug sind, verläuft es richtig." },
  { "frage": "Bis zu welcher Spannung in Volt darfst du eine LiPo-Zelle höchstens laden?", "antwort": "4,2", "modus": "zahl", "toleranz": 0, "erklaerung": "Darüber wird es gefährlich. Ein passendes Ladegerät stoppt von selbst." },
  { "frage": "Dein LiPo ist aufgebläht. Was machst du?", "richtig": "nicht mehr benutzen und abgeben", "falsch": ["vorsichtig ein Loch hineinstechen", "ganz leer fahren und neu laden", "einfach in den Hausmüll werfen"], "erklaerung": "Kontakte abkleben und zum Wertstoffhof oder in den Laden bringen." },
  { "frage": "Ein Netzteil für 230 Volt ist ungefährlich, sobald der Stecker gezogen ist.", "wahr": false, "erklaerung": "Kondensatoren darin können noch geladen sein. Lass Netzteile immer zu." },
  { "frage": "Ab wie viel Strom durch den Körper kann das Herz aus dem Takt kommen?", "richtig": "ab etwa 30 bis 50 Milliampere", "falsch": ["ab etwa 5 bis 8 Ampere", "ab etwa 1 bis 2 Ampere", "ab etwa 500 Milliampere"], "erklaerung": "Das ist sehr wenig. Schon eine LED braucht um die 20 Milliampere." },
  { "frage": "Dein Akku raucht im Zimmer. Was machst du?", "richtig": ["aus dem Raum gehen", "112 anrufen"], "falsch": ["den Akku aufschneiden", "danebenbleiben und zusehen"], "erklaerung": "Der Rauch ist giftig. Tür zu und draußen warten." },
  { "frage": "Warum lüftest du beim Löten?", "richtig": "Der Rauch reizt die Atemwege.", "falsch": ["Das Lot wird dadurch glänzender.", "Der Kolben kühlt dann schneller.", "Die Platine lädt sich sonst auf."], "erklaerung": "Der Rauch kommt vom Flussmittel im Lot." }
]
```

```karten
Reihenfolge beim Löten :: heizen, Lot dazu, Lot weg, Kolben weg, stillhalten
Kalte Lötstelle :: sieht aus wie eine Kugel, leitet nur manchmal\nnoch einmal erhitzen
LiPo-Zelle: Spannungen :: voll 4,2 Volt\nLagern etwa 3,8 Volt\nnie unter 3,0 Volt
Aufgeblähter Akku :: nie wieder benutzen\nKontakte abkleben, zum Wertstoffhof
Akku raucht oder brennt :: raus, Tür zu, 112
Lebensgefährlicher Strom :: ab etwa 30 bis 50 Milliampere durch den Körper
Grenze für Berührung :: 50 Volt Wechselspannung\n120 Volt Gleichspannung
```
