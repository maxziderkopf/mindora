# Mindora – persönliche Lernplattform (PWA)

Lektionen, Quiz im Fahrschul-Stil, Karteikarten mit Spaced Repetition, Prüfungssimulation, Übungsaufgaben
mit Rechenweg-Prüfung, Vorlesefunktion, interaktive Grafiken, Originalseiten zum Nachlesen und Claude als Lernhilfe –
alles lokal gespeichert und offline nutzbar.

## Starten

```powershell
npm install
npm run dev        # Entwicklung: http://localhost:5173
npm run build      # Produktions-Build nach dist/
npm run preview    # Build ansehen: http://localhost:4173 (mit Service Worker = offline-fähig)
npm test           # Logik- und Inhaltstests
```

## Online & aufs Handy

**Live:** https://maxziderkopf.github.io/mindora/

Jeder Push auf `main` baut die App per GitHub Actions (`.github/workflows/deploy.yml`), führt die Tests aus
und veröffentlicht sie auf GitHub Pages.

- Android (Chrome): Adresse öffnen → Menü ⋮ → „App installieren“
- iPhone/iPad (Safari): Teilen-Symbol → „Zum Home-Bildschirm“

Danach läuft die App ohne Internet. Neue Versionen werden beim nächsten Öffnen mit Internet angeboten
(„Neue Version verfügbar – jetzt aktualisieren“). Die Lerndaten bleiben dabei auf dem Gerät.

Chrome und Edge haben unter Windows keine Flaggen und zeigen nur Buchstaben. Dort lädt `src/lib/flaggen.ts` eine kleine
Flaggen-Schrift nach (`src/assets/flaggen/`, 78 KB, aus `country-flag-emoji-polyfill` 0.1.10; Bilder: Twemoji, CC BY 4.0).

Icons neu erzeugen (aus `design/icon/mindora-icon.svg`): `node scripts/make-icons.mjs`

### Passwort

Beim ersten Öffnen fragt die App auf jedem Gerät einmal nach einem Passwort (`src/features/Passwort.tsx`), danach geht
sie sofort auf, auch ohne Internet. Festlegen oder ändern:

```powershell
npm run passwort   # zweimal eintippen, danach src/content/passwort.json committen und pushen
```

Gespeichert wird nur eine Prüfsumme. Nach einer Änderung fragt jedes Gerät noch einmal, der Lernstand bleibt.
Steht in der Datei `null`, ist die App für alle offen. Mit `npm run dev` fragt sie nicht.

Das Passwort hält alle ab, die nur den Link haben. **Geheim ist der Stoff damit nicht:** Das Projekt ist öffentlich,
Texte und Originalseiten lassen sich auf GitHub weiterhin lesen.

## Eigener Stoff: der Ordner `inhalte/`

In der App steht nur eigener Stoff. Er liegt in `inhalte/<Fach>/<Klausurthema>/<Kapitel>.md` als Markdown mit Fragen, Karteikarten,
Vokabeln und Übungsaufgaben – Aufbau und Schreibweise in [`inhalte/LIESMICH.md`](inhalte/LIESMICH.md).
In Claude Code bringt der Skill **/mindora** (`.claude/skills/mindora/`) neuen Stoff dort hinein und veröffentlicht ihn.
In der Cloud legt er ihn auf einen Zweig `claude/…`; `.github/workflows/stoff.yml` prüft ihn und übernimmt ihn in `main`.

`npm run inhalte` (läuft auch vor `dev`, `test` und `build`) macht daraus `src/content/gen/` – je Fach ein
Paket mit inhaltsabhängiger Versionsnummer. Die installierte App gleicht beim Start ab: neue Themen werden
installiert, geänderte aktualisiert (Lernstand bleibt), gelöschte samt Lernstand entfernt.

### Originalseiten

`npm run seiten` legt die Dateien aus den `_seiten/`-Ordnern verkleinert und ohne Aufnahmeort nach
`public/seiten/`. Sie sind **für alle im Netz lesbar** (Max' Entscheidung), auch mit dem Passwort der App. Die Originale in
`_seiten/` bleiben auf dem Rechner und stehen in `.gitignore`. Die App lädt die Seiten von selbst und
speichert sie offline auf dem Gerät.

Die früheren Beispiel- und Import-Inhalte (Mathe, Informatik, Physik, Englisch, C++, OOP, Vokabeln, 3D-Druck)
wurden am 2026-12-05 entfernt; sie liegen noch in der Git-Geschichte (Commit `12b239f`).

## Synchronisation (optional)

```powershell
$env:SYNC_TOKEN = "geheim"; npm run sync-server   # Port 8787, Daten in mindora-sync.json
```

In der App unter Einstellungen → Mehrere Geräte Adresse und Schlüssel eintragen. Für den Zugriff von
unterwegs muss der Server über HTTPS erreichbar sein (z. B. hinter einem Reverse-Proxy).

## Claude in der App

Ohne Schlüssel arbeitet die Seite „Claude“ lokal (Suche, Zusammenfassung, Lückentext-Fragen aus deinen Unterlagen).
Mit eigenem Claude-API-Schlüssel (Einstellungen → Claude) erklärt Claude den Stoff und erzeugt Beispiele, Aufgaben und
Quizfragen – immer mit Quellenangabe aus deinen Materialien. Der Schlüssel bleibt auf dem Gerät.

## Aufbau

- `public/stimmen` und `src/content/stimmen.json` – fertige Tondateien der Vorlesestimmen. Neuen Stoff nimmt
  `.github/workflows/stimmen.yml` von selbst mit Hyunsu auf (bei viel Stoff in Etappen: alle 25 Minuten wird das
  Fertige gesichert und veröffentlicht), alle Stimmen erzeugt `npm run stimmen`
  (braucht `python -m pip install edge-tts`); Stimmen festlegen in `src/lib/stimmen.ts`. In Spanisch-Lektionen
  spricht ein Spanier die spanischen Wörter, `src/lib/sprachen.ts` trennt dafür die Sätze nach Sprache
- `src/lib` – Logik: Speicher (IndexedDB), Spaced Repetition, Mathe-Parser, Antwortprüfung, Vorlese-Engine,
  Lernstatistik, Suche, Assistent, Sync. `offen.ts` holt ein unterbrochenes Quiz oder eine Prüfung zurück,
  `stelle.ts` findet zu einer Frage die Stelle im Kapitel („Im Kapitel nachlesen“), `suchfeld.ts` sucht in Titeln,
  Texten, Karten und Fragen und führt genau zur Zeile, `hoeren.ts` merkt sich den
  zuletzt vorgelesenen Satz, `wort.ts` sorgt dafür, dass jede Vokabel nur einmal pro Runde drankommt
- `src/features` – Seiten (Start, Fächer, Kapitel, Lektion, Originalseiten, Quiz, Karten, Prüfung, Üben, Claude, Fortschritt …)
- `src/visuals` – interaktive Grafiken (im Editor mit `[grafik:name …]` nutzbar)
- `inhalte/` – eigener Stoff; `scripts/inhalte.mjs` macht daraus `src/content/gen/`
- `server/sync-server.mjs` – Sync-Server ohne Abhängigkeiten
