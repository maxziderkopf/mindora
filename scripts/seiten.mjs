// Bringt Originalseiten (Fotos, Scans, PDFs) in die App.
// Aufruf: npm run seiten
//
// Quelle:   inhalte/<Fach>/<Klausurthema>/_seiten/01 Titel.jpg   (nur auf diesem Rechner, steht in .gitignore)
// Ergebnis: public/seiten/<name>.webp oder .pdf                  (wird veröffentlicht)
//           inhalte/<Fach>/<Klausurthema>/seiten.json              (Liste der Seiten, wird veröffentlicht)
//
// Achtung: Max hat sich bewusst gegen einen Code entschieden. Die Seiten sind im Netz für alle lesbar,
// auch mit dem Passwort der App, ebenso die Titel (Dateinamen). Also nichts Persönliches hineinlegen (Namen, Noten, Adressen).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'seite';
const titelVon = (datei) => datei.replace(/\.[^.]+$/, '').replace(/^\d+[\s._-]*/, '').trim() || `Seite ${parseInt(datei, 10) || ''}`.trim();

function alle(dir, name, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === name) out.push(path.join(dir, e.name));
    else if (e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_')) alle(path.join(dir, e.name), name, out);
  }
  return out;
}

export async function baueSeiten({ quelle, ziel, log = console.log }) {
  fs.mkdirSync(ziel, { recursive: true });

  for (const dir of alle(quelle, '_seiten')) {
    const manifest = path.join(path.dirname(dir), 'seiten.json');
    const alt = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : [];
    // Merkt sich (nur auf diesem Rechner), welche Datei zu welcher Seite wurde
    const standDatei = path.join(dir, '.stand.json');
    const stand = fs.existsSync(standDatei) ? JSON.parse(fs.readFileSync(standDatei, 'utf8')) : {};
    const neuerStand = {};
    // Seiten, die von einem anderen Rechner oder aus der Cloud kamen, bleiben erhalten
    const vonHier = new Set(Object.values(stand).map((x) => x.datei));
    const liste = alt.filter((a) => !vonHier.has(a.datei));

    for (const f of fs.readdirSync(dir).filter((x) => !x.startsWith('.')).sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))) {
      const endung = path.extname(f).toLowerCase();
      const pdf = endung === '.pdf';
      if (!pdf && !['.jpg', '.jpeg', '.png', '.webp', '.gif', '.tif', '.tiff', '.avif'].includes(endung)) throw new Error(`${f}: Bitte als JPG, PNG, WebP oder PDF ablegen.`);
      const nr = /^\d+/.test(f) ? parseInt(f, 10) : null;
      const titel = titelVon(f);
      const da = liste.findIndex((a) => a.nr === nr && (nr !== null || a.titel === titel));
      if (da >= 0 && liste[da].titel !== titel) throw new Error(`${f}: Seite ${nr} gibt es schon („${liste[da].titel}“). Bitte mit der nächsten freien Nummer weiterzählen.`);
      if (da >= 0) liste.splice(da, 1);

      const roh = fs.readFileSync(path.join(dir, f));
      const sha = crypto.createHash('sha256').update(roh).digest('hex');
      let datei = stand[f]?.sha === sha ? stand[f].datei : null;
      if (!datei || !fs.existsSync(path.join(ziel, datei))) {
        datei = `${slug(titel)}-${crypto.randomBytes(5).toString('hex')}.${pdf ? 'pdf' : 'webp'}`;
        let daten = roh;
        if (!pdf) {
          const { default: sharp } = await import('sharp');
          // Drehen, verkleinern und dabei alle Zusatzdaten (z. B. Aufnahmeort) entfernen
          daten = await sharp(roh).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
        }
        fs.writeFileSync(path.join(ziel, datei), daten);
        log(`+ ${f} (${Math.round(daten.length / 1024)} KB)`);
      }
      neuerStand[f] = { sha, datei };
      liste.push({ nr, titel, art: pdf ? 'pdf' : 'image', mime: pdf ? 'application/pdf' : 'image/webp', datei });
    }
    liste.sort((a, b) => (a.nr ?? 1e6) - (b.nr ?? 1e6) || a.titel.localeCompare(b.titel, 'de', { numeric: true }));
    fs.writeFileSync(standDatei, JSON.stringify(neuerStand, null, 2));
    if (liste.length) fs.writeFileSync(manifest, JSON.stringify(liste, null, 2) + '\n');
    else fs.rmSync(manifest, { force: true });
  }

  // Nicht mehr benutzte Dateien aufräumen
  const benutzt = new Set(alle(quelle, 'seiten.json').flatMap((m) => JSON.parse(fs.readFileSync(m, 'utf8')).map((s) => s.datei)));
  for (const f of fs.readdirSync(ziel)) if (/\.(webp|pdf)$/.test(f) && !benutzt.has(f)) fs.rmSync(path.join(ziel, f));
  log(`${benutzt.size} Originalseiten bereit.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  baueSeiten({ quelle: path.join(ROOT, 'inhalte'), ziel: path.join(ROOT, 'public', 'seiten') }).catch((e) => {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  });
}
