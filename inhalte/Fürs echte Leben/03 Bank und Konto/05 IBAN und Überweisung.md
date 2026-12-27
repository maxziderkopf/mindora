---
beschreibung: So ist eine IBAN gebaut, und so unterscheiden sich Überweisung, Dauerauftrag und Lastschrift
---
# Die Adresse deines Kontos
Jedes Konto hat eine **IBAN**. In Deutschland hat sie immer **22 Stellen**: Ländercode, Prüfziffern, Bankleitzahl und Kontonummer. Das hier ist eine bekannte Muster-IBAN:

~~~zeichnung So ist eine deutsche IBAN aufgebaut
<svg viewBox="0 0 360 132" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<rect x="10" y="40" width="38" height="34" rx="4" fill="#4a7ebb"/><rect x="52" y="40" width="38" height="34" rx="4" fill="#f0a04b"/><rect x="94" y="40" width="112" height="34" rx="4" fill="#c2c8d0"/><rect x="210" y="40" width="140" height="34" rx="4" fill="#c2c8d0"/>
<g font-size="16" font-weight="bold" text-anchor="middle" fill="#1a1a1a"><text x="29" y="63" fill="#ffffff">DE</text><text x="71" y="63">89</text><text x="150" y="63">3704 0044</text><text x="280" y="63">0532 0130 00</text></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="29" y="28">Land</text><text x="76" y="96">Prüfziffern</text><text x="150" y="28">Bankleitzahl</text><text x="280" y="28">Kontonummer</text></g>
<g font-size="13" text-anchor="middle" fill="#1a1a1a"><text x="29" y="118">2</text><text x="71" y="118">+ 2</text><text x="150" y="118">+ 8</text><text x="280" y="118">+ 10 = 22 Stellen</text></g>
</svg>
~~~

Deine IBAN darfst du weitergeben, damit dir jemand Geld schicken kann. Damit allein kommt niemand an dein Guthaben. Trotzdem gehört sie nicht öffentlich ins Netz: Betrüger können damit Lastschriften versuchen. Deshalb schaust du regelmäßig auf deine Umsätze.

# Der Trick mit den Prüfziffern
Die zwei Ziffern nach dem DE sind eine eingebaute Tippfehler-Kontrolle:

1. Die ersten vier Zeichen nach hinten stellen.
2. Buchstaben in Zahlen umwandeln: A = 10, B = 11, und so weiter. D ist also 13, E ist 14.
3. Die riesige Zahl durch **97** teilen. Der Rest muss **1** sein.

! Beispiel: Die Muster-IBAN prüfen
Umgestellt: 370400440532013000 und dahinter 13 14 89
Rest beim Teilen durch 97: 1. Die IBAN ist gültig.
Zwei Ziffern vertauscht (…2031… statt …2013…): Rest 31. Die Bank lehnt sie sofort ab.

Als kleines Programm sieht das so aus:

~~~python IBAN prüfen
iban = "DE89370400440532013000"
umgestellt = iban[4:] + iban[:4]
zahl = "".join(str(int(z, 36)) for z in umgestellt)
print(int(zahl) % 97 == 1)   # True
~~~

Die Prüfung sagt nur, ob die IBAN richtig **geschrieben** ist. Sie sagt nicht, ob sie der richtigen Person gehört.

# Überweisung: du schickst Geld
Du brauchst Name, IBAN, Betrag und einen **Verwendungszweck**, also wofür das Geld ist. Bei Rechnungen gehört dort die Rechnungsnummer hin.

- **Normal**: Online ist das Geld spätestens am nächsten Geschäftstag da. Wochenenden zählen nicht.
- **Echtzeit**: Das Geld ist in höchstens rund **zehn Sekunden** da, auch nachts und sonntags. Es darf nicht mehr kosten als eine normale Überweisung.

> Achtung: Eine Überweisung kannst du normalerweise **nicht zurückholen**. Bei Echtzeit ist sie sofort weg. Genau deshalb lieben Betrüger diese Methode.

# Die Ampel beim Empfänger
Seit Oktober 2025 muss jede Bank im Euroraum prüfen, ob **Name und IBAN zusammenpassen**. Du siehst das Ergebnis, bevor du freigibst:

- **Passt**: alles in Ordnung.
- **Passt fast**: vielleicht ein Tippfehler. Name genau ansehen.
- **Passt nicht**: anhalten und auf anderem Weg nachfragen.

Schickst du trotz Warnung ab, trägst du das Risiko selbst.

# Dauerauftrag: jeden Monat das Gleiche
Einen **Dauerauftrag** richtest **du** ein. Er überweist regelmäßig denselben Betrag, zum Beispiel am Ersten 20 Euro auf dein Tagesgeld. Du kannst ihn jederzeit ändern oder löschen. Gut für Sparen, Miete und Taschengeld.

# Lastschrift: andere holen Geld ab
Bei einer **Lastschrift** erlaubst du einer Firma, Geld von deinem Konto einzuziehen. Die Erlaubnis heißt **Mandat**. Gut ist das, wenn sich der Betrag ändert, etwa bei Strom oder Handy.

- Eine Lastschrift kannst du **acht Wochen lang** zurückgeben, ohne Grund und kostenlos.
- Hast du nie ein Mandat gegeben, sind es bis zu **13 Monate**. Melde es trotzdem sofort.

> Info: Zurückgeben löscht keine Schulden. War die Rechnung richtig, musst du sie trotzdem bezahlen, und die Firma verlangt oft Gebühren.

Ist zu wenig Geld auf dem Konto, platzt die Lastschrift. Das heißt **Rücklastschrift**. Dann kommen Mahnung und Kosten. Sorge also vor dem Abbuchungstag für genug Guthaben.

# Wer löst was aus?
- **Überweisung**: du, einmal
- **Dauerauftrag**: du, regelmäßig, fester Betrag
- **Lastschrift**: die Firma, mit deiner Erlaubnis

# Falsch überwiesen, was nun?
1. Sofort bei der Bank anrufen. Ist die Überweisung noch nicht raus, kann sie manchmal gestoppt werden.
2. Ist das Geld schon angekommen, muss deine Bank beim Zurückholen helfen. Sie braucht aber die Zustimmung des Empfängers.
3. Behalten darf der Empfänger das Geld nicht. Weigert er sich, bleibt der Weg zum Anwalt oder zum Gericht.

= Zusammenfassung
- Deutsche IBAN: 22 Stellen mit Prüfziffern gegen Tippfehler
- Überweisungen lassen sich kaum zurückholen
- Seit Oktober 2025 prüft die Bank, ob Name und IBAN passen
- Dauerauftrag: du schickst regelmäßig denselben Betrag
- Lastschrift: die Firma bucht ab, acht Wochen Rückgabe ohne Grund
- Bei Fehlern sofort die Bank anrufen

+ Ausführlich: Quellen
Deutsche Bundesbank: IBAN, SEPA-Überweisung und SEPA-Lastschrift.
BaFin: Überweisungen, Empfängerüberprüfung, Lastschriften.
EU-Verordnung über Echtzeitüberweisungen (2024).
Die IBAN im Beispiel ist die übliche Muster-IBAN. Stand: Dezember 2026.

```fragen
[
  { "frage": "Wie viele Stellen hat eine deutsche IBAN?", "antwort": "22", "modus": "zahl", "erklaerung": "2 Buchstaben, 2 Prüfziffern, 8 Stellen Bankleitzahl und 10 Stellen Kontonummer." },
  { "frage": "Wozu dienen die zwei Ziffern nach dem „DE“?", "richtig": "Sie decken Tippfehler auf.", "falsch": ["Sie nennen das Bundesland.", "Sie sind die Geheimzahl.", "Sie zeigen das Eröffnungsjahr."], "erklaerung": "Wer zwei Ziffern vertauscht, bekommt einen falschen Rest beim Teilen durch 97." },
  { "frage": "Welcher Rest muss beim Prüfen einer IBAN durch 97 herauskommen?", "antwort": "1", "modus": "zahl", "schwierigkeit": 2, "erklaerung": "Der Rest 1 bedeutet: richtig geschrieben." },
  { "frage": "Ist die Prüfung mit den Prüfziffern bestanden, gehört die IBAN sicher der richtigen Person.", "wahr": false, "erklaerung": "Sie zeigt nur, dass kein Tippfehler drin ist. Dafür gibt es seit Oktober 2025 den Abgleich von Name und IBAN." },
  { "frage": "Bei einer Überweisung meldet die Bank: „Name und IBAN passen nicht zusammen.“ Was tust du?", "richtig": "Anhalten und auf anderem Weg nachfragen.", "falsch": ["Schnell freigeben, bevor es abläuft.", "Den Betrag halbieren und dann freigeben.", "Die Nummer aus derselben Mail anrufen."], "erklaerung": "Wer trotz Warnung überweist, trägt das Risiko." },
  { "frage": "Welche Zahlung kannst du acht Wochen lang ohne Grund zurückholen?", "richtig": "eine Lastschrift", "falsch": ["eine Überweisung", "eine Echtzeitüberweisung", "einen Dauerauftrag"], "erklaerung": "Bei Überweisungen brauchst du die Zustimmung des Empfängers." },
  { "frage": "Du willst jeden Monat 25 Euro auf dein Tagesgeldkonto schicken. Was richtest du ein?", "antwort": ["Dauerauftrag", "einen Dauerauftrag"], "erklaerung": "Er überweist regelmäßig denselben Betrag, bis du ihn löschst." },
  { "frage": "Wer löst eine Lastschrift aus?", "richtig": "die Firma, mit deiner Erlaubnis", "falsch": ["du selbst, jeden Monat neu", "die Bundesbank, einmal im Quartal", "das Finanzamt, bei hohen Beträgen"], "erklaerung": "Die Erlaubnis heißt SEPA-Mandat." },
  { "frage": "Du gibst die Lastschrift für eine richtige Handyrechnung zurück. Was stimmt?", "richtig": "Du musst die Rechnung trotzdem bezahlen.", "falsch": ["Die Rechnung ist damit erledigt.", "Die Bank bezahlt die Rechnung für dich.", "Der Vertrag endet dadurch sofort."], "erklaerung": "Meist kommen noch Gebühren und eine Mahnung dazu." },
  { "frage": "Wie schnell ist eine Echtzeitüberweisung normalerweise da?", "richtig": "in höchstens rund zehn Sekunden", "falsch": ["in höchstens rund zehn Minuten", "bis zum nächsten Geschäftstag", "nur während der Öffnungszeiten"], "erklaerung": "Auch nachts und am Wochenende. Zurückholen kannst du sie praktisch nicht." },
  { "frage": "Du hast 80 Euro an eine falsche Person überwiesen. Was stimmt?", "richtig": ["Deine Bank muss beim Zurückholen helfen", "Der Empfänger darf das Geld nicht behalten"], "falsch": ["Die Bank bucht es automatisch zurück", "Das Geld gehört nun dem Empfänger"], "schwierigkeit": 2, "erklaerung": "Automatisch geht es nicht, denn der Empfänger muss zustimmen. Behalten darf er es trotzdem nicht." },
  { "frage": "Was gibt das Programm aus?", "code": "iban = \"DE89370400440532013000\"\nprint(iban[:2], len(iban))", "sprache": "python", "richtig": "DE 22", "falsch": ["DE89 22", "DE 20", "89 22"], "schwierigkeit": 2, "erklaerung": "iban[:2] nimmt die ersten zwei Zeichen, len zählt alle Zeichen." }
]
```

```karten
IBAN in Deutschland :: 22 Stellen\nDE + 2 Prüfziffern + 8 Bankleitzahl + 10 Kontonummer
Prüfziffern der IBAN :: decken Tippfehler auf\nRest beim Teilen durch 97 muss 1 sein
Überweisung :: du schickst Geld\nkaum zurückzuholen
Echtzeitüberweisung :: höchstens rund 10 Sekunden\nauch nachts und am Wochenende
Dauerauftrag :: du überweist regelmäßig denselben Betrag
Lastschrift :: eine Firma bucht mit deiner Erlaubnis ab
Mandat :: deine Erlaubnis für Lastschriften
Lastschrift zurückgeben :: 8 Wochen ohne Grund\n13 Monate, wenn es nie ein Mandat gab
Empfängerprüfung :: Bank vergleicht Name und IBAN\nPflicht seit Oktober 2025
Rücklastschrift :: Abbuchung geplatzt, meist wegen zu wenig Guthaben\nkostet Gebühren
```
