# Mindora – persönliche Lernplattform (PWA)

Lektionen, Quiz im Fahrschul-Stil, Karteikarten mit Spaced Repetition, Prüfungssimulation, Übungsaufgaben
mit Rechenweg-Prüfung, Vorlesefunktion, interaktive Grafiken, sichtbarer Lernfortschritt und ein Lernassistent –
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

Icons neu erzeugen (aus `design/icon/mindora-icon.svg`): `node scripts/make-icons.mjs`

## Inhalte aus früheren Apps übernehmen

`node scripts/import-apps.mjs` liest die C++-Lernapp, die OOP-Lernseite, die Vokabellisten aus dem Vault
(`Dokumente\ZweitesGehirn\Vokabeln`) und „3D-Druck Wissen“ und erzeugt daraus die Pakete
`src/content/pack-cpp.ts`, `pack-oop.ts`, `pack-vokabeln.ts` und `pack-3d-druck.ts`.
Nur ein Paket neu erzeugen: `node scripts/import-apps.mjs vokabeln`. IDs bleiben stabil, der Lernstand bleibt erhalten.
Ändert sich ein Inhalt, erhöht das Skript die Version in `src/content/pack-versions.json`; die installierte App
lädt die neue Version beim nächsten Start mit Internet von selbst nach.
Vokabeln, die im Vault noch als offene Frage (⚠️) markiert sind, werden bewusst übersprungen.

## Synchronisation (optional)

```powershell
$env:SYNC_TOKEN = "geheim"; npm run sync-server   # Port 8787, Daten in mindora-sync.json
```

In der App unter Einstellungen → Synchronisation Adresse und Schlüssel eintragen. Für den Zugriff von
unterwegs muss der Server über HTTPS erreichbar sein (z. B. hinter einem Reverse-Proxy).

## KI-Assistent

Ohne Schlüssel arbeitet er lokal (Suche, Zusammenfassung, Lückentext-Fragen aus deinen Unterlagen).
Mit eigenem Claude-API-Schlüssel (Einstellungen → KI-Assistent) erklärt er, erzeugt Beispiele, Aufgaben und
Quizfragen – immer mit Quellenangabe aus deinen Materialien. Der Schlüssel bleibt auf dem Gerät.

## Aufbau

- `src/lib` – Logik: Speicher (IndexedDB), Spaced Repetition, Mathe-Parser, Antwortprüfung, Vorlese-Engine,
  Lernstatistik, Suche, Assistent, Sync
- `src/features` – Seiten (Dashboard, Fächer, Lektion, Quiz, Karten, Prüfung, Üben, Assistent, Profil …)
- `src/visuals` – interaktive Grafiken (im Editor mit `[grafik:name …]` nutzbar)
- `src/content` – Beispielinhalte als Pakete
- `server/sync-server.mjs` – Sync-Server ohne Abhängigkeiten
