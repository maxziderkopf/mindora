---
beschreibung: PLA, PETG, TPU und ASA und wofür du welches nimmst
---
# PLA: der beste Anfang
PLA lässt sich am leichtesten drucken, verzieht sich kaum und ist schön **steif**. Zwei Schwächen hat es: Unter einem Schlag **bricht** es eher, als dass es nachgibt. Und schon ab etwa 60 Grad wird es weich.

~~~zeichnung Ab ungefähr dieser Temperatur wird das Teil weich
<svg viewBox="0 0 360 182" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="230" y="14" width="24" height="128" fill="#f0a04b" opacity=".35"/>
<line x1="60" y1="142" x2="350" y2="142" stroke="#1a1a1a" stroke-width="1.5"/>
<g fill="#4a7ebb"><rect x="60" y="24" width="145" height="26" rx="3"/><rect x="60" y="64" width="188" height="26" rx="3"/><rect x="60" y="104" width="242" height="26" rx="3"/></g>
<g font-size="13" fill="#1a1a1a"><g text-anchor="end" font-weight="700"><text x="52" y="42">PLA</text><text x="52" y="82">PETG</text><text x="52" y="122">ASA</text></g><g fill="#ffffff" text-anchor="end"><text x="198" y="42">60 °C</text><text x="222" y="82">78 °C</text><text x="222" y="122">100 °C</text></g><text x="242" y="160" text-anchor="middle">Armaturenbrett in der Sonne</text><text x="242" y="176" text-anchor="middle">70 bis 80 °C</text></g>
</svg>
~~~

Der ADAC hat gemessen: Bei weniger als 30 Grad draußen wurden es im Auto nach anderthalb Stunden **59 Grad**. Das Armaturenbrett wird noch heißer. Deine PLA-Handyhalterung verbiegt sich dort.

# PETG: der Alltagsheld
PETG ist **zäher** als PLA, hält mehr Wärme aus und bricht nicht so schnell. Dafür zieht es gern feine Fäden. Es passt gut für Halterungen, Gehäuse und Teile, die etwas aushalten müssen.

# TPU: das biegsame
TPU fühlt sich an wie **Gummi**. Damit druckst du Reifen, Dichtungen, Füße gegen Rutschen und die Fingerkuppen einer Roboterhand. Du musst **langsam** drucken, weil der weiche Faden sonst knickt.

# ASA und ABS: für draußen und für Hitze
Beide halten rund 100 Grad aus. **ASA** verträgt zusätzlich Sonne und Regen. Der Haken: Sie verziehen sich leicht und geben beim Drucken mehr Dämpfe ab. Du brauchst ein geschlossenes Gehäuse und gute **Lüftung**.

# Die richtigen Temperaturen
- **PLA**: Düse 185 bis 235 Grad, Bett 50 bis 60 Grad
- **PETG**: Düse 215 bis 270 Grad, Bett 70 bis 90 Grad
- **ASA**: Düse 220 bis 275 Grad, Bett 90 bis 110 Grad

Das sind Bereiche. Auf der Rolle steht, was für **dein** Filament gilt.

# Der unsichtbare Feind: Feuchtigkeit
Filament zieht Wasser aus der Luft. In der heißen Düse wird es zu Dampf. Die Folge sind Fäden, kleine Blasen und eine raue Oberfläche.

- Lagere Rollen in einer dichten Box mit **Trockenmittel**.
- Ist eine Rolle feucht, trockne sie im Filamenttrockner, aber nie heißer als erlaubt. Sonst verklebt sie.

# Welches nehme ich?
! Beispiel: Vier Teile, vier Lösungen
Prototyp oder Deko im Zimmer: PLA
Halterung in der Werkstatt: PETG
Reifen für den Roboter: TPU
Teil am Fahrrad, das immer draußen steht: ASA

> Merke: Frag dich drei Dinge: Wird es heiß? Wird es geschlagen? Muss es sich biegen?

= Zusammenfassung
- PLA: leicht zu drucken, steif, wird ab etwa 60 Grad weich
- PETG: zäher und wärmefester, zieht Fäden
- TPU: biegsam, langsam drucken
- ASA: hält Hitze und Sonne aus, braucht Gehäuse und Lüftung
- Filament trocken lagern

+ Ausführlich: Quellen
Prusa: Materialtabelle mit Temperaturen, Trocknen und Lagern von Filament.
Filamenthersteller: Erweichung von PLA (57 bis 60 Grad), PETG (75 bis 80 Grad) und ASA (rund 100 Grad).
ADAC (Mai 2026): Temperaturen im Auto.
DGUV: 3D-Drucker in einem gut belüfteten Raum aufstellen.

```fragen
[
  { "frage": "Du druckst eine Handyhalterung fürs Auto. Welches Material ist die schlechteste Wahl?", "richtig": "PLA", "falsch": ["PETG", "ASA", "ABS"], "erklaerung": "PLA wird ab etwa 60 Grad weich. Das Armaturenbrett kann in der Sonne heißer werden." },
  { "frage": "Welches Material nimmst du für die Reifen deines Roboters?", "richtig": "TPU", "falsch": ["PLA", "ASA", "PETG"], "erklaerung": "TPU ist biegsam und griffig wie Gummi." },
  { "frage": "Was ist typisch für PETG?", "richtig": "Es ist zäh, zieht aber gern Fäden.", "falsch": ["Es ist weich und biegsam wie Gummi.", "Es wird schon bei 40 Grad ganz weich.", "Es lässt sich nur mit Laser drucken."], "erklaerung": "Zäh heißt: Es gibt etwas nach, statt zu brechen." },
  { "frage": "Dein Filament knistert, und das Teil hat feine Fäden und Blasen. Woran liegt das oft?", "richtig": "Das Filament ist feucht.", "falsch": ["Das Filament ist zu trocken.", "Das Druckbett ist zu sauber.", "Die Füllung ist zu hoch."], "erklaerung": "Das Wasser im Filament wird in der Düse zu Dampf." },
  { "frage": "Ein Teil soll jahrelang draußen in der Sonne hängen. Was nimmst du?", "richtig": "ASA", "falsch": ["PLA", "Harz", "TPU"], "erklaerung": "ASA verträgt von diesen Materialien Sonne und Wetter am besten." },
  { "frage": "Welche Aussagen über ASA stimmen?", "richtig": ["Es hält rund 100 Grad aus.", "Es verzieht sich leicht."], "falsch": ["Es ist das leichteste Material für Anfänger.", "Es braucht keine Lüftung."], "erklaerung": "Darum druckt man es im geschlossenen Gehäuse und lüftet gut." },
  { "frage": "Warum druckt man TPU langsam?", "richtig": "Der weiche Faden knickt sonst ein.", "falsch": ["Das Teil wird sonst viel zu hart.", "Die Düse wird sonst nicht heiß.", "Die Farbe verblasst sonst schnell."], "erklaerung": "Der Vorschub schiebt den Faden. Weiches Material lässt sich schlecht schieben." },
  { "frage": "Feuchtes Filament trocknet man am besten bei möglichst hoher Hitze.", "wahr": false, "erklaerung": "Zu heiß verklebt die Rolle. Halte dich an die Temperatur für dein Material." },
  { "frage": "Ab ungefähr wie viel Grad wird PLA weich?", "antwort": "60", "modus": "zahl", "toleranz": 5, "erklaerung": "Der Übergang liegt bei etwa 57 bis 60 Grad." }
]
```

```karten
PLA :: leicht zu drucken, steif, spröde\nwird ab etwa 60 Grad weich
PETG :: zäh, hält mehr Wärme aus, zieht Fäden
TPU :: biegsam wie Gummi, langsam drucken
ASA :: hält rund 100 Grad, Sonne und Wetter aus\nbraucht Gehäuse und Lüftung
Feuchtes Filament :: Fäden, Blasen, raue Oberfläche\ntrocken lagern
Drei Fragen zum Material :: Wird es heiß?\nWird es geschlagen?\nMuss es sich biegen?
```
