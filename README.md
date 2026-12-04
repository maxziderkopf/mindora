# Mindora – persönliche Lernplattform (PWA)

Lektionen, Quiz im Fahrschul-Stil, Karteikarten mit Spaced Repetition, Prüfungssimulation, Übungsaufgaben
mit Rechenweg-Prüfung, Vorlesefunktion, interaktive Grafiken, Gamification und ein Lernassistent –
alles lokal gespeichert und offline nutzbar.

## Starten

```powershell
npm install
npm run dev        # Entwicklung: http://localhost:5173
npm run build      # Produktions-Build nach dist/
npm run preview    # Build ansehen: http://localhost:4173 (mit Service Worker = offline-fähig)
npm test           # Logik- und Inhaltstests
```

## Aufs Handy bringen

Eine PWA braucht HTTPS. Den Ordner `dist/` auf einen statischen Hoster legen (z. B. GitHub Pages, Netlify,
Cloudflare Pages), die Adresse am Handy öffnen und „Zum Startbildschirm hinzufügen“ wählen. Danach läuft die
App ohne Internet. Fächer aus der Bibliothek (Physik, Englisch) einmal online herunterladen.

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
  Gamification, Suche, Assistent, Sync
- `src/features` – Seiten (Dashboard, Fächer, Lektion, Quiz, Karten, Prüfung, Üben, Assistent, Profil …)
- `src/visuals` – interaktive Grafiken (im Editor mit `[grafik:name …]` nutzbar)
- `src/content` – Beispielinhalte als Pakete
- `server/sync-server.mjs` – Sync-Server ohne Abhängigkeiten
