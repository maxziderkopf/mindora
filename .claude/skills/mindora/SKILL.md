---
name: mindora
description: Neuen Lernstoff in Max' Lern-App Mindora bringen – als Klausurthema mit Lektionen, Quizfragen, Karteikarten, Übungsaufgaben und den Originalseiten, dann veröffentlichen, sodass er auf dem Handy erscheint. Nutzen, wenn Max „/mindora“ schreibt, „pack das in Mindora“, „das will ich lernen“, „mach mir Fragen/Karteikarten dazu für die App“ sagt oder Stoff (Fotos, PDFs, Notizen, Text, ein Thema) zum Lernen in der App schickt. Auch zum Ändern oder Löschen von Themen in Mindora.
---

# /mindora – Stoff in die Lern-App bringen

Max schickt Fotos, PDFs, Notizen oder ein Thema. Claude macht daraus ein Klausurthema in der Lern-App
**Mindora** und veröffentlicht es. Beim nächsten Öffnen der App ist es auf dem Handy.

- Ordnung: **Fach → Klausurthema → Kapitel**, Dateien: `inhalte/<Fach>/<NN Klausurthema>/<NN Kapitel>.md`
- **Format und alle Schreibweisen: `inhalte/LIESMICH.md`. Vor dem Schreiben lesen.**
- Live: https://maxziderkopf.github.io/mindora/ (GitHub Pages)
- In der App steht **nur Max' eigener Stoff**. Nichts dazuerfinden oder „zum Ausprobieren“ anlegen.
- Max kurz antworten. Er ist oft am Handy: keine Dateipfade, unsichere Stellen als Text zitieren.

## Wo läuft diese Sitzung?

`CLAUDE_CODE_REMOTE=true` heißt **Cloud** (Max' PC ist nicht beteiligt), sonst **PC** (auch per Remote Control).

| | PC | Cloud |
|---|---|---|
| vorher | `git pull`, Zweig muss `main` sein (sonst wird gerade an der App gebaut: Max fragen) | `npm ci` |
| veröffentlichen | Commit auf `main`, `git push` (abgelehnt? GitHub hat inzwischen Stimmen ergänzt: `git pull --rebase`, noch einmal) | eigenen Zweig `claude/…` pushen, **kein Pull Request**. GitHub prüft ihn und übernimmt ihn von selbst in `main`, solange nur `inhalte/` und `public/seiten/` geändert sind |

## Ablauf

1. **Verstehen, was rein soll.** Das Material ist die Grundlage. Nennt Max nur ein Thema ohne Material,
   kurz nach Klasse, Umfang und Zweck fragen.
2. **Vorhandenes ansehen:** `ls inhalte/*`. Gehört es zu einem bestehenden Klausurthema, dort Kapitel
   ergänzen. Sonst neues Klausurthema (Ordner) im passenden Fach. Neues Fach = Ordner mit `thema.json`.
3. **Genau ablesen, nie raten.** Jedes unsichere Wort, jede Zahl, jede Formel nachfragen, gesammelt in
   einer nummerierten Nachricht. Fehler im Material Max sagen, nicht still korrigieren.
4. **Originalseiten immer mit hineinlegen** (siehe unten).
5. **Schreiben** (Deutsch, schülergerecht, Fachbegriffe wie im Unterricht):
   - Lektion: eine zusammenhängende Seite je Kapitel, mit `#`-Überschriften gegliedert. Daraus baut die
     App das Inhaltsverzeichnis, also kurze, eindeutige Überschriften. Dazu `> Merke:` für das Wichtigste, Beispiele, wo es hilft eine Zeichnung
     oder interaktive Grafik, am Ende `= Zusammenfassung`.
   - `fragen`: je Kapitel etwa 8–15, gemischt (Auswahl, wahr/falsch, Eingabe, bei Code auch
     Fehlerzeile/Reihenfolge). Falsche Antworten plausibel, nicht albern. Jede mit `erklaerung`.
   - `karten`: Begriffe, Definitionen, Formeln – eine Sache pro Karte.
   - `aufgaben`: bei Rechnen/Programmieren, mit `tipps` und `rechenweg`.
   - Vokabeln: `vokabeln`-Block; die deutsche Seite ist die ganze Zeile. Vokabelfotos zuerst nach
     den Regeln des Skills `vokabeln` ablesen und im Vault speichern, dann hier eintragen (beides gibt es nur
     am PC; in der Cloud direkt eintragen).
   - Keine persönlichen Daten (Namen von Mitschülern/Lehrern, Adressen, Noten): der Stoff ist öffentlich lesbar,
     auch mit dem Passwort der App.
6. **Bauen und prüfen:**

       npm run seiten      # nur bei neuen Originalseiten
       npm run inhalte     # meldet Fehler mit Datei und Grund
       npm test            # jede Frage/Aufgabe muss mit ihrer eigenen Lösung lösbar sein

7. **Veröffentlichen**, nur den Stoff und erst, wenn alles fertig ist:

       git add inhalte public/seiten
       git status --short              (kein _seiten/ darf dabei sein)
       git commit -m "Inhalte: <Klausurthema> – <was dazukam>"

   Danach warten, bis der neue Stand auf `main` liegt und „Mindora veröffentlichen“ grün ist
   (`https://api.github.com/repos/maxziderkopf/mindora/actions/runs?per_page=5`). Schlägt etwas fehl,
   die Ursache beheben, nicht einfach erneut pushen.
8. **Einsprechen läuft von selbst.** Danach nimmt GitHub („Stimmen aufnehmen“) neue und geänderte Lektionen mit
   Hyunsu auf und veröffentlicht noch einmal, meist nach wenigen Minuten. Nichts selbst aufnehmen. Höchstens
   10 Minuten darauf warten, dann muss Max nur einmal aktualisieren. Dauert es länger, trotzdem Bescheid sagen:
   Bis dahin liest die Gerätestimme. Bei viel Stoff kommen die Aufnahmen nach und nach, alle 25 Minuten ein
   Schwung; rund 100 Lektionen dauern Stunden. Das gilt für Deutsch und Spanisch (die spanischen Wörter spricht ein
   Spanier), andere Sprachen liest immer die Gerätestimme. Die übrigen Stimmen nur, wenn Max sie will, am PC:
   `npm run stimmen`, dann `public/stimmen` und `src/content/stimmen.json` committen.
9. **Max kurz sagen:** was drin ist (Kapitel, Anzahl Fragen/Karten/Aufgaben/Originalseiten), und dass er
   Mindora mit Internet öffnen und bei „Neue Version verfügbar“ aktualisieren soll.

## Originalseiten

Max will die geschickten Seiten in der App selbst lesen können.

- Fotos und PDFs suchen: Pfad in der Nachricht, sonst `~/.claude/uploads/` und andere Upload-Ordner.
  Nach `_seiten/` des Klausurthemas **kopieren**, je Seite eine Datei `03 Titel.jpg`.
- Steht dort schon eine `seiten.json`, mit der nächsten freien Nummer weiterzählen. Die vorhandenen
  Seiten bleiben erhalten, auch wenn ihre Originale auf diesem Rechner fehlen.
- HEIC vorher in JPG umwandeln (`ffmpeg`, sonst `npm install --no-save heic-convert`) und das Ergebnis ansehen.
- `npm run seiten` legt sie nach `public/seiten/`. Dort sind sie **für alle im Netz lesbar**, ohne Code (Max'
  Entscheidung). Vorher jede Seite ansehen: Namen, Noten, Adressen, Unterschriften und Gesichter abschneiden
  oder schwärzen, im Zweifel Max fragen. `_seiten/` selbst nie committen.
- Sind die Bilder nur im Chat sichtbar und nirgends als Datei zu finden: den Stoff trotzdem fertig machen
  und Max klar sagen, dass die Originalseiten fehlen und er sie am PC nachreichen kann.

## Ändern und löschen

- Ergänzen ist immer sicher; der Lernstand bleibt.
- IDs entstehen aus Ordner-, Datei-, Frage- und Kartentexten: Umbenennen oder Umformulieren setzt
  den Lernstand **dieses** Eintrags zurück. Tippfehler trotzdem korrigieren, Max kurz Bescheid sagen.
- Thema löschen = Ordner löschen und veröffentlichen; auf dem Handy verschwindet es samt Lernstand.
  Vorher nachfragen, wenn Max es nicht ausdrücklich gesagt hat.
- Löscht Max ein Thema selbst in der App, bleibt es dort weg; unter Einstellungen → „Stoff von Claude“ holt er es zurück.
