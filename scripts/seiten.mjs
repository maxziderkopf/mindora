// Bringt Originalseiten (Fotos, Scans, PDFs) verschlüsselt in die App.
// Aufruf: npm run seiten
//
// Quelle:   inhalte/<Fach>/<Klausurthema>/_seiten/01 Titel.jpg   (nur auf diesem PC, steht in .gitignore)
// Ergebnis: public/seiten/<name>.bin                              (verschlüsselt, wird veröffentlicht)
//           inhalte/<Fach>/<Klausurthema>/seiten.json              (Liste der Seiten, wird veröffentlicht)
//
// Die App liegt öffentlich im Netz. Damit niemand sonst die Seiten lesen kann, sind sie mit dem Code
// aus seiten-schluessel.txt verschlüsselt (AES-256-GCM). Der Code selbst wird nie veröffentlicht.
// Achtung: Die Titel (Dateinamen) stehen lesbar in seiten.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALT = 'mindora-seiten-v1';
const RUNDEN = 210_000;
const ZEICHEN = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // ohne I, L, O, U – nichts zum Verwechseln

/** Gleiche Regel wie normCode in src/lib/pages.ts */
export const normCode = (code) => code.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
export const neuerCode = () => Array.from({ length: 5 }, () => Array.from({ length: 4 }, () => ZEICHEN[crypto.randomInt(32)]).join('')).join('-');
const schluessel = (code) => crypto.pbkdf2Sync(normCode(code), SALT, RUNDEN, 32, 'sha256');

/** iv (12 Byte) + Geheimtext + Prüfsumme – genau das Format, das WebCrypto in der App erwartet. */
export function verschluessele(daten, code, key = schluessel(code)) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(daten), c.final(), c.getAuthTag()]);
}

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

export async function baueSeiten({ quelle, ziel, codeDatei, log = console.log }) {
  const ordner = alle(quelle, '_seiten');
  const vorhanden = alle(quelle, 'seiten.json');
  if (!ordner.length && !vorhanden.length) return log('Keine Originalseiten.');

  if (!fs.existsSync(codeDatei)) {
    if (vorhanden.length) throw new Error(`${path.basename(codeDatei)} fehlt, es gibt aber schon verschlüsselte Seiten. Datei wiederherstellen, oder alle seiten.json und public/seiten löschen und neu bauen (dann gilt ein neuer Code).`);
    fs.writeFileSync(codeDatei, `${neuerCode()}\n\nDas ist dein Seiten-Code für Mindora.\nGib ihn einmal in der App ein: Einstellungen > Originalseiten.\nBitte nicht weitergeben und nicht löschen.\n`);
    log(`Neuer Seiten-Code in ${path.basename(codeDatei)} gespeichert.`);
  }
  const key = schluessel(fs.readFileSync(codeDatei, 'utf8').split('\n')[0]);
  fs.mkdirSync(ziel, { recursive: true });

  for (const dir of ordner) {
    const manifest = path.join(path.dirname(dir), 'seiten.json');
    const alt = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : [];
    const liste = [];
    const dateien = fs.readdirSync(dir).filter((f) => !f.startsWith('.')).sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
    for (const f of dateien) {
      const endung = path.extname(f).toLowerCase();
      const pdf = endung === '.pdf';
      if (!pdf && !['.jpg', '.jpeg', '.png', '.webp', '.gif', '.tif', '.tiff', '.avif'].includes(endung)) throw new Error(`${f}: Bitte als JPG, PNG, WebP oder PDF ablegen.`);
      const roh = fs.readFileSync(path.join(dir, f));
      // Prüfsumme mit Schlüssel: erkennt geänderte Seiten, verrät nichts über den Inhalt
      const pruef = crypto.createHmac('sha256', key).update(roh).digest('hex').slice(0, 10);
      const datei = `${slug(titelVon(f))}-${pruef}.bin`;
      const eintrag = { titel: titelVon(f), art: pdf ? 'pdf' : 'image', mime: pdf ? 'application/pdf' : 'image/webp', datei };
      if (!alt.some((a) => a.datei === datei) || !fs.existsSync(path.join(ziel, datei))) {
        let daten = roh;
        if (!pdf) {
          const { default: sharp } = await import('sharp');
          // Drehen, verkleinern und dabei alle Zusatzdaten (z. B. Aufnahmeort) entfernen
          daten = await sharp(roh).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
        }
        fs.writeFileSync(path.join(ziel, datei), verschluessele(daten, '', key));
        log(`+ ${f} (${Math.round(daten.length / 1024)} KB)`);
      }
      liste.push(eintrag);
    }
    if (liste.length) fs.writeFileSync(manifest, JSON.stringify(liste, null, 2) + '\n');
    else fs.rmSync(manifest, { force: true });
  }

  // Nicht mehr benutzte Dateien aufräumen
  const benutzt = new Set(alle(quelle, 'seiten.json').flatMap((m) => JSON.parse(fs.readFileSync(m, 'utf8')).map((s) => s.datei)));
  for (const f of fs.readdirSync(ziel)) if (f.endsWith('.bin') && !benutzt.has(f)) fs.rmSync(path.join(ziel, f));
  log(`${benutzt.size} Originalseiten bereit.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  baueSeiten({ quelle: path.join(ROOT, 'inhalte'), ziel: path.join(ROOT, 'public', 'seiten'), codeDatei: path.join(ROOT, 'seiten-schluessel.txt') }).catch((e) => {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  });
}
