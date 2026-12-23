// Bringt Originalseiten (Fotos, Scans, PDFs) verschlüsselt in die App.
// Aufruf: npm run seiten
//
// Quelle:   inhalte/<Fach>/<Klausurthema>/_seiten/01 Titel.jpg   (nur auf diesem PC, steht in .gitignore)
// Ergebnis: public/seiten/<name>.bin                              (verschlüsselt, wird veröffentlicht)
//           inhalte/<Fach>/<Klausurthema>/seiten.json              (Liste der Seiten, wird veröffentlicht)
//
// Die App liegt öffentlich im Netz. Damit niemand sonst die Seiten lesen kann, sind sie verschlüsselt:
// jede Seite mit einem eigenen Schlüssel (AES-256-GCM), und der mit dem öffentlichen Schlüssel aus
// public/seiten/schluessel.json (RSA-OAEP). Zum Verschlüsseln braucht man daher kein Geheimnis, das geht
// auch in der Cloud. Zum Lesen braucht man den Code aus seiten-schluessel.txt: Nur er öffnet den privaten
// Schlüssel, der ebenfalls verschlüsselt in schluessel.json liegt. Der Code wird nie veröffentlicht.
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
const ausCode = (code) => crypto.pbkdf2Sync(normCode(code), SALT, RUNDEN, 32, 'sha256');

function aes(daten, key) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(daten), c.final(), c.getAuthTag()]);
}

/** Schlüsselpaar für die App: öffentlich zum Verschlüsseln, privat nur mit dem Code zu öffnen. */
export function neuesPaar(code) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 3072, publicKeyEncoding: { type: 'spki', format: 'der' }, privateKeyEncoding: { type: 'pkcs8', format: 'der' } });
  return { oeffentlich: publicKey.toString('base64'), privat: aes(privateKey, ausCode(code)).toString('base64') };
}

/** Verpackter Seitenschlüssel (384 Byte) + iv (12) + Geheimtext + Prüfsumme – so erwartet es src/lib/pages.ts. */
export function verschluessele(daten, oeffentlich) {
  const key = crypto.randomBytes(32);
  const pub = crypto.createPublicKey({ key: Buffer.from(oeffentlich, 'base64'), format: 'der', type: 'spki' });
  return Buffer.concat([crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key), aes(daten, key)]);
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
  const paarDatei = path.join(ziel, 'schluessel.json');
  if (!fs.existsSync(paarDatei)) {
    if (alle(quelle, 'seiten.json').length) throw new Error('public/seiten/schluessel.json fehlt, es gibt aber schon verschlüsselte Seiten. Datei aus Git wiederherstellen.');
    const code = neuerCode();
    fs.writeFileSync(codeDatei, `${code}\n\nDas ist dein Seiten-Code für Mindora.\nGib ihn einmal in der App ein: Einstellungen > Originalseiten.\nBitte nicht weitergeben und nicht löschen.\n`);
    fs.mkdirSync(ziel, { recursive: true });
    fs.writeFileSync(paarDatei, JSON.stringify(neuesPaar(code), null, 2) + '\n');
    log(`Neuer Seiten-Code in ${path.basename(codeDatei)} gespeichert.`);
  }
  const { oeffentlich } = JSON.parse(fs.readFileSync(paarDatei, 'utf8'));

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
        datei = `${slug(titel)}-${crypto.randomBytes(5).toString('hex')}.bin`;
        let daten = roh;
        if (!pdf) {
          const { default: sharp } = await import('sharp');
          // Drehen, verkleinern und dabei alle Zusatzdaten (z. B. Aufnahmeort) entfernen
          daten = await sharp(roh).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
        }
        fs.writeFileSync(path.join(ziel, datei), verschluessele(daten, oeffentlich));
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
  for (const f of fs.readdirSync(ziel)) if (f.endsWith('.bin') && !benutzt.has(f)) fs.rmSync(path.join(ziel, f));
  log(`${benutzt.size} Originalseiten bereit.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  baueSeiten({ quelle: path.join(ROOT, 'inhalte'), ziel: path.join(ROOT, 'public', 'seiten'), codeDatei: path.join(ROOT, 'seiten-schluessel.txt') }).catch((e) => {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  });
}
