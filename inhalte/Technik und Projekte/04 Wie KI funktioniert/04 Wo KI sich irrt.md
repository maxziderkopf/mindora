---
beschreibung: Halluzinationen, Vorurteile, Fälschungen und deine Daten
---
# Selbstbewusst falsch
Frag ein Sprachmodell nach dem Geburtstag einer kaum bekannten Person. Vielleicht nennt es dir ganz sicher ein Datum, und es ist frei erfunden. So eine überzeugend klingende Falschantwort heißt **Halluzination**.

Forscher von OpenAI haben 2025 erklärt, warum das passiert: Beim Training und in vielen Tests bekommt man für „Weiß ich nicht“ **null Punkte**. Wer rät, trifft ab und zu. Also lernt das Modell zu raten, so wie du bei einer Ankreuzaufgabe.

Besonders oft erfunden sind **Quellen, Zitate, Zahlen und Links**.

# So prüfst du eine Antwort
1. **Wie schlimm wäre ein Fehler?** Ein Witz ist egal, eine Dosierung oder eine Spannung nicht.
2. **Quelle öffnen**: Gibt es sie wirklich? Steht es dort auch so?
3. **Zweite Quelle** suchen, die nichts mit der ersten zu tun hat.

> Tipp: Stell dieselbe Frage in einem **neuen** Chat noch einmal. Kommt etwas anderes heraus, stimmt mindestens eine Antwort nicht.

# Vorurteile aus den Daten
2018 testeten Joy Buolamwini und Timnit Gebru drei Programme, die auf Fotos das Geschlecht erkennen sollten. So oft lagen sie daneben:

~~~zeichnung Höchste Fehlerquote in der Studie „Gender Shades“
<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
<g font-size="13" fill="#1a1a1a"><text x="10" y="18">Männer mit heller Haut</text><rect x="10" y="26" width="7" height="22" rx="2" fill="#4a7ebb"/><text x="25" y="42" font-weight="700">0,8 %</text><text x="10" y="74">Frauen mit dunkler Haut</text><rect x="10" y="82" width="280" height="22" rx="2" fill="#c07327"/><text x="298" y="98" font-weight="700">34,7 %</text></g>
</svg>
~~~

Der Grund: In den üblichen Fotosammlungen waren vor allem **helle** Gesichter. Was selten vorkommt, lernt ein Netz schlecht. Das kann echte Folgen haben, etwa bei Bewerbungen oder Krediten.

# Täuschend echt: Deepfakes
KI macht Gesichter und **Stimmen** nach. Betrüger nutzen das am Telefon: „Hallo, ich bin's, ich hatte einen Unfall und brauche sofort Geld!“ Die Stimme klingt wie die von jemandem, den du liebst.

- **Auflegen** und die Person selbst unter der bekannten Nummer anrufen.
- In der Familie ein **Codewort** ausmachen, das nur ihr kennt.
- Bei Druck und Eile immer misstrauisch werden.

Seit August 2026 müssen Deepfakes in der EU **gekennzeichnet** werden, und Chatbots müssen sagen, dass sie keine Menschen sind. Betrüger halten sich natürlich nicht daran.

# Deine Daten gehören dir
Was du in einen Chat tippst, wird oft gespeichert und manchmal zum Training genutzt. Lass deshalb weg:

- Adresse, Telefonnummer, Passwörter
- Fotos und Geheimnisse von **anderen**
- alles, was du nicht laut im Bus erzählen würdest

# Versteht die KI, was sie sagt?
Schon 1950 schlug Alan Turing einen Test vor: Kannst du im Gespräch nicht mehr sagen, ob ein Mensch oder eine Maschine antwortet, soll man die Frage nach dem Denken als beantwortet ansehen. Heutige Modelle reden sehr überzeugend. Trotzdem haben sie noch nie im Regen gestanden, über den sie schreiben. Ob man das „verstehen“ nennen darf, darüber **streiten** Fachleute bis heute.

= Zusammenfassung
- Halluzination: falsch, aber überzeugend formuliert
- Wichtige Antworten immer mit einer echten Quelle prüfen
- Netze übernehmen Vorurteile aus ihren Daten
- Bei verdächtigen Anrufen auflegen und zurückrufen
- Keine privaten Daten in den Chat schreiben

+ Ausführlich: Quellen
Kalai, Nachum, Vempala und Zhang (OpenAI, 2025): Warum Sprachmodelle halluzinieren.
Buolamwini und Gebru (2018): Gender Shades.
EU-Verordnung über künstliche Intelligenz, Artikel 50: Kennzeichnung, gilt seit 2. August 2026.
Verbraucherzentrale und BSI: Umgang mit Chatbots. Mimikama: Codewort und Rückruf gegen Schockanrufe mit KI-Stimmen.
Alan Turing (1950): Computing Machinery and Intelligence.

```fragen
[
  { "frage": "Was ist bei KI eine Halluzination?", "richtig": "eine falsche Antwort, die überzeugend klingt", "falsch": ["ein Bild, das die KI besonders schön malt", "ein Absturz, nach dem der Chat leer bleibt", "eine Antwort, die viel zu kurz ausfällt"], "erklaerung": "Darum merkst du den Fehler am Klang nicht." },
  { "frage": "Warum raten Sprachmodelle, statt „Weiß ich nicht“ zu sagen?", "richtig": "Raten bringt in vielen Tests mehr Punkte.", "falsch": ["Sie wollen die Menschen absichtlich ärgern.", "Sie können das Wort „nicht“ nicht lesen.", "Kurze Antworten kosten zu viel Strom."], "erklaerung": "Wer nichts sagt, bekommt sicher null Punkte. Wer rät, trifft manchmal." },
  { "frage": "Nennt eine KI ein Buch als Quelle, dann gibt es dieses Buch auch.", "wahr": false, "erklaerung": "Quellen, Zitate und Links werden besonders oft erfunden. Immer nachschauen." },
  { "frage": "Bei wem machten die Programme in der Studie „Gender Shades“ die meisten Fehler?", "richtig": "bei Frauen mit dunkler Haut", "falsch": ["bei Männern mit heller Haut", "bei Männern mit dunkler Haut", "bei Frauen mit heller Haut"], "erklaerung": "Bis zu 34,7 Prozent Fehler, bei Männern mit heller Haut höchstens 0,8 Prozent." },
  { "frage": "Woran lag das vor allem?", "richtig": "In den Daten waren meist helle Gesichter.", "falsch": ["Die Kameras hatten zu wenig Speicher.", "Die Personen haben sich zu viel bewegt.", "Die Programme liefen auf alten Handys."], "erklaerung": "Was im Training selten vorkommt, lernt ein Netz schlecht." },
  { "frage": "Deine Schwester ruft von einer fremden Nummer an und braucht sofort Geld. Was machst du?", "richtig": ["auflegen und sie selbst anrufen", "nach dem Codewort fragen"], "falsch": ["schnell überweisen", "niemandem davon erzählen"], "erklaerung": "Stimmen lassen sich mit KI nachmachen. Druck und Eile sind Warnzeichen." },
  { "frage": "Was gehört auf keinen Fall in einen Chat mit einer KI?", "richtig": "deine Passwörter", "falsch": ["eine Matheaufgabe", "eine Frage zu Vulkanen", "ein selbst erfundenes Gedicht"], "erklaerung": "Eingaben werden oft gespeichert und manchmal zum Training genutzt." },
  { "frage": "In der EU müssen Deepfakes seit August 2026 gekennzeichnet werden.", "wahr": true, "erklaerung": "Das steht in Artikel 50 der KI-Verordnung. Betrüger halten sich aber nicht daran." },
  { "frage": "In welcher Reihenfolge prüfst du eine wichtige Antwort?", "reihenfolge": ["überlegen, wie schlimm ein Fehler wäre", "die genannte Quelle öffnen", "nachlesen, ob es dort wirklich steht", "eine zweite Quelle vergleichen"], "erklaerung": "Bei unwichtigen Dingen reicht der erste Schritt." }
]
```

```karten
Halluzination :: falsche Antwort, die überzeugend klingt
Warum KI rät :: „Weiß ich nicht“ brachte im Training und in Tests keine Punkte
Was oft erfunden ist :: Quellen, Zitate, Zahlen, Links
Vorurteile (Bias) :: Das Netz übernimmt, was in den Daten schief ist
Deepfake :: täuschend echtes, von KI gemachtes Bild, Video oder Tonstück
Anruf mit bekannter Stimme und Geldnot :: auflegen, selbst zurückrufen, Codewort
Was nicht in den Chat gehört :: Adresse, Telefonnummer, Passwörter, Geheimnisse anderer
```
