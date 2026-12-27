---
beschreibung: Warum zwölf Wörter ein Vermögen wert sein können und was auf einer Müllkippe in Wales liegt
---
# Ein Briefkasten aus Glas
Stell dir einen gläsernen Briefkasten vor. Jeder sieht, was drin liegt. Jeder kann etwas einwerfen. Aber herausnehmen kann nur, wer den **Schlüssel** hat. So funktioniert Besitz bei Bitcoin:

- Die **Adresse** ist der Briefkasten. Du darfst sie weitergeben, damit dir jemand etwas schickt.
- Der **private Schlüssel** öffnet ihn. Wer ihn kennt, kann alles ausgeben. Er bleibt **geheim**.

Der private Schlüssel ist nur eine riesige Zufallszahl. Aus ihm wird die Adresse berechnet. Der Weg zurück, von der Adresse zum Schlüssel, ist praktisch unmöglich.

# Unterschreiben, ohne das Geheimnis zu verraten
Willst du etwas ausgeben, erzeugt deine App mit dem privaten Schlüssel eine **digitale Signatur**. Alle können damit prüfen, dass du den Schlüssel kennst, **ohne ihn zu sehen**. Die gleiche Idee schützt auch dein Onlinebanking und jede Webseite mit https.

# Kann man einen Schlüssel erraten?
Es gibt rund 2 hoch 256 mögliche Schlüssel. Diese Zahl hat **78 Stellen**. Selbst wenn das gesamte Bitcoin-Netz eine Milliarde Jahre lang raten würde, wäre die Chance auf einen Treffer praktisch null.

Gestohlen wird darum fast nie durch Raten, sondern weil Menschen ihren Schlüssel **verraten, falsch speichern oder verlieren**.

# Was eine Wallet wirklich ist
**Wallet** heißt Geldbörse, aber das Wort führt in die Irre. In der Wallet liegen keine Bitcoin. Die stehen in der Blockchain. Die Wallet ist ein **Schlüsselbund**. Die wichtigste Frage lautet deshalb: Wer hat den Schlüssel?

~~~zeichnung Wer hat den Schlüssel?
<svg viewBox="0 0 360 178" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g fill="#ffffff" stroke="#c2c8d0" stroke-width="2"><rect x="6" y="8" width="110" height="162" rx="8"/><rect x="125" y="8" width="110" height="162" rx="8"/><rect x="244" y="8" width="110" height="162" rx="8"/></g>
<g font-size="14" font-weight="bold" text-anchor="middle" fill="#1a1a1a"><text x="61" y="32">Plattform</text><text x="180" y="32">App</text><text x="299" y="32">Gerät</text></g>
<g fill="none" stroke-width="5"><g stroke="#c2c8d0"><circle cx="48" cy="60" r="10"/><path d="M58 60h24M76 60v9"/></g><g stroke="#f0a04b"><circle cx="167" cy="60" r="10"/><path d="M177 60h24M195 60v9"/></g><g stroke="#4a7ebb"><circle cx="286" cy="60" r="10"/><path d="M296 60h24M314 60v9"/></g></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="61" y="96">Schlüssel bei</text><text x="61" y="113">der Firma</text><text x="180" y="96">Schlüssel auf</text><text x="180" y="113">deinem Handy</text><text x="299" y="96">Schlüssel im</text><text x="299" y="113">Gerät, offline</text><text x="61" y="142">Gefahr:</text><text x="61" y="159">Firma pleite</text><text x="180" y="142">Gefahr:</text><text x="180" y="159">Schadsoftware</text><text x="299" y="142">Gefahr:</text><text x="299" y="159">selbst verlieren</text></g>
</svg>
~~~

1. **Konto bei Börse oder Bank**: Die Firma verwahrt die Schlüssel. Das ist bequem, und ein vergessenes Passwort lässt sich zurücksetzen. Aber du musst der Firma vertrauen.
2. **Wallet-App**: Der Schlüssel liegt auf deinem Handy oder PC. Du bist unabhängig, aber das Gerät hängt am Internet.
3. **Hardware-Wallet**: ein kleines Gerät, ähnlich wie ein USB-Stick. Der Schlüssel verlässt es nie. Für größere Beträge gilt das als sicherste Lösung.

In der Szene gibt es dafür einen Spruch: **„Not your keys, not your coins.“** Nicht deine Schlüssel, nicht deine Münzen.

# Die wichtigsten Wörter deines Lebens
Eine Zahl mit 78 Stellen kann sich niemand merken. Darum übersetzt die Wallet das Geheimnis in **12 oder 24 einfache Wörter**, die **Seed-Phrase**. Sie stammen aus einer festen Liste mit 2.048 Wörtern. Geht das Handy kaputt, stellst du mit diesen Wörtern alles auf einem neuen Gerät wieder her.

Das heißt aber auch: **Wer die Wörter hat, hat das Geld.**

- Auf **Papier** oder Metall schreiben, in der richtigen Reihenfolge.
- **Nie** fotografieren, nie in Notizen, Cloud, E-Mail oder Chat speichern.
- Zwei Kopien an zwei sicheren Orten.
- **Niemand** braucht sie je von dir. Kein Support, keine Bank, keine Webseite.

> Achtung: Fragt dich jemand nach deiner Seed-Phrase, ist es zu 100 Prozent Betrug. Auch wenn die Seite echt aussieht.

# Verloren heißt verloren
Bei der Bank zeigst du deinen Ausweis und bekommst neue Zugangsdaten. Bei Bitcoin gibt es keinen Kundendienst.

! Beispiel: Die Festplatte auf der Müllkippe
2013 landete in Wales versehentlich die Festplatte eines IT-Fachmanns im Müll.
Darauf war der Schlüssel zu rund 8.000 Bitcoin.
Ende 2026 wären sie rund 390 Millionen Dollar wert.
Jahrelang wollte er die Müllkippe umgraben lassen. Die Stadt lehnte ab, und 2025 wies auch das Gericht seine Klage zurück.

Geschätzt sind **drei bis vier Millionen Bitcoin** für immer verloren, weil niemand mehr die Schlüssel hat.

# Plattform oder selbst verwahren?
Es gibt keine perfekte Lösung, nur zwei verschiedene Risiken:

- Auf der **Plattform** kann die Firma pleitegehen, gehackt werden oder betrügen.
- In der **eigenen Wallet** kannst du selbst alles verlieren oder auf Betrüger hereinfallen.

Für kleine Beträge und Anfänger ist ein zugelassener Anbieter oft die einfachere Wahl. Wer viel Geld über Jahre halten will, sollte die eigene Verwahrung in Ruhe lernen und erst einmal mit wenigen Euro üben.

= Zusammenfassung
- Adresse: darf jeder kennen, privater Schlüssel: streng geheim
- Eine Wallet speichert Schlüssel, keine Bitcoin
- Plattform, App oder Gerät: jede Lösung hat ihr eigenes Risiko
- Seed-Phrase: 12 oder 24 Wörter, nur auf Papier oder Metall
- Wer nach der Seed-Phrase fragt, ist ein Betrüger
- Verlorene Schlüssel kann niemand wiederherstellen

+ Ausführlich: Quellen
Bitcoin Improvement Proposal 39: Wortliste mit 2.048 Wörtern.
Bundesanstalt für Finanzdienstleistungsaufsicht: Kryptowerte sicher aufbewahren.
Fortune und Local Government Lawyer: Urteil zur Festplatte in Newport, Januar 2025.
Die Zahl der verlorenen Bitcoin ist eine grobe Schätzung.
Kurse: Ende Dezember 2026.

```fragen
[
  { "frage": "Was darfst du ohne Sorge weitergeben, damit dir jemand Bitcoin schickt?", "richtig": "deine Adresse", "falsch": ["deinen privaten Schlüssel", "deine Seed-Phrase", "deine Hardware-Wallet"], "erklaerung": "Mit der Adresse kann man nur einzahlen, nicht abheben." },
  { "frage": "Was ist in einer Wallet gespeichert?", "richtig": "die Schlüssel", "falsch": ["die Bitcoin selbst", "die ganze Blockchain", "der aktuelle Kurs"], "erklaerung": "Die Bitcoin sind Einträge in der Blockchain. Die Wallet ist nur der Schlüsselbund." },
  { "frage": "Der „Support“ deiner Wallet schreibt dir und braucht deine zwölf Wörter, um ein Problem zu lösen. Was tust du?", "richtig": "nicht antworten, das ist sicher Betrug", "falsch": ["nur die ersten sechs Wörter schicken", "die Wörter lieber am Telefon vorlesen", "die Wörter als Foto statt Text senden"], "erklaerung": "Niemand Seriöses fragt jemals nach der Seed-Phrase." },
  { "frage": "Was bedeutet „Not your keys, not your coins“?", "richtig": "Nur wer die Schlüssel hat, hat wirklich die Kontrolle.", "falsch": ["Ohne Hausschlüssel darf man keine Bitcoin kaufen.", "Bitcoin funktionieren nur auf dem eigenen Computer.", "Jeder Schlüssel passt nur zu einem einzigen Bitcoin."], "erklaerung": "Auf einer Plattform hat die Firma die Schlüssel, und du musst ihr vertrauen." },
  { "frage": "Welche Orte sind für die Seed-Phrase schlecht?", "richtig": ["ein Foto in der Cloud", "die Notizen-App", "ein Chat mit dir selbst"], "falsch": ["ein Zettel im Tresor", "eine Metallplatte im Schließfach"], "erklaerung": "Alles, was am Internet hängt, kann gestohlen werden." },
  { "frage": "Eine Hardware-Wallet fällt ins Wasser und ist kaputt. Sind die Bitcoin weg?", "richtig": "Nein, mit der Seed-Phrase geht es auf einem neuen Gerät weiter.", "falsch": ["Ja, die Bitcoin waren im Gerät gespeichert und sind zerstört.", "Nein, der Hersteller hat immer eine Kopie der Schlüssel.", "Ja, außer man trocknet das Gerät sofort in Reis."], "erklaerung": "Darum ist der Zettel mit den Wörtern wichtiger als das Gerät." },
  { "frage": "Bei Bitcoin kann man ein vergessenes Geheimnis beim Kundendienst zurücksetzen.", "wahr": false, "erklaerung": "Bei der eigenen Wallet gibt es keinen Kundendienst. Nur bei Plattformen geht das." },
  { "frage": "Wie viele Wörter stehen auf der Liste, aus der die Seed-Phrase gebildet wird?", "richtig": "2.048", "falsch": ["256", "10.000", "21 Millionen"], "schwierigkeit": 2, "erklaerung": "2.048 ist 2 hoch 11. Jedes Wort speichert also 11 Bit." },
  { "frage": "Womit beweist du, dass du den privaten Schlüssel kennst, ohne ihn zu zeigen?", "antwort": ["Signatur", "digitale Signatur", "mit einer Signatur", "mit einer digitalen Signatur", "Unterschrift", "digitale Unterschrift"], "erklaerung": "Jeder kann die Signatur prüfen, aber niemand kann daraus den Schlüssel berechnen." },
  { "frage": "Wie werden Bitcoin in der Praxis am häufigsten gestohlen?", "richtig": "Menschen verraten oder speichern ihren Schlüssel falsch.", "falsch": ["Hacker erraten den Schlüssel mit einem normalen Laptop.", "Miner schreiben sich fremde Bitcoin einfach selbst gut.", "Diebe brechen in die Zentrale von Bitcoin ein."], "erklaerung": "Erraten ist praktisch unmöglich, und eine Zentrale gibt es nicht." },
  { "frage": "Die Wortliste hat 2.048 Einträge. Was gibt dieses Programm aus?", "code": "print(2048 == 2 ** 11)", "sprache": "python", "antwort": "True", "schwierigkeit": 2, "erklaerung": "2 hoch 11 ist 2.048. Deshalb passt jedes Wort der Liste genau in 11 Bit." }
]
```

```karten
Adresse :: wie ein Briefkasten\ndarf jeder kennen
Privater Schlüssel :: geheime Zufallszahl\nwer sie kennt, kann alles ausgeben
Digitale Signatur :: Beweis, dass man den Schlüssel kennt, ohne ihn zu zeigen
Wallet :: Schlüsselbund für Kryptowerte\nenthält keine Münzen
Hardware-Wallet :: kleines Gerät, das den Schlüssel offline speichert
Seed-Phrase :: 12 oder 24 Wörter\nstellen alle Schlüssel wieder her
Regel für die Seed-Phrase :: nur auf Papier oder Metall\nnie Foto, Cloud oder Chat
„Not your keys, not your coins“ :: Ohne eigenen Schlüssel musst du der Plattform vertrauen
Verlorene Bitcoin :: geschätzt drei bis vier Millionen
```

```aufgaben
[
  { "titel": "Zwei Wörter erraten", "aufgabe": "Jemand kennt zehn deiner zwölf Wörter. Für jedes der zwei fehlenden Wörter gibt es 2.048 Möglichkeiten. Wie viele Kombinationen muss er höchstens probieren?", "modus": "zahl", "loesung": "4194304", "tipps": ["2.048 mal 2.048."], "rechenweg": ["2.048 · 2.048 = 4.194.304", "Ein Computer schafft das schnell. Darum darfst du nie auch nur einen Teil der Wörter verraten."] },
  { "titel": "Was die Festplatte wert wäre", "aufgabe": "Auf der Müllkippe liegt der Schlüssel zu 8.000 Bitcoin. Wie viele Millionen Dollar sind das bei einem Kurs von 50.000 Dollar?", "modus": "zahl", "loesung": "400", "tipps": ["8.000 mal 50.000.", "Durch eine Million teilen."], "rechenweg": ["8.000 · 50.000 = 400.000.000 Dollar", "Das sind 400 Millionen Dollar."] }
]
```
