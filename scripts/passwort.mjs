// Legt das Passwort fest, das Mindora beim ersten Öffnen auf jedem Gerät verlangt.
// Aufruf: npm run passwort
//
// Das Passwort wird nur hier eingetippt. Gespeichert wird eine Prüfsumme (src/content/passwort.json), die mit der App
// veröffentlicht wird. Danach fragt jedes Gerät einmal nach dem neuen Passwort; der Lernstand bleibt.
// Ohne Passwort (für alle offen): in src/content/passwort.json nur null stehen lassen.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import { glatt, pruefsumme } from '../src/lib/pruefsumme.ts';

const ZIEL = path.resolve(import.meta.dirname, '../src/content/passwort.json');
const RUNDEN = 600_000; // Empfehlung der OWASP für PBKDF2 mit SHA-256: macht Durchprobieren langsam

// Nichts von der Eingabe anzeigen, damit das Passwort nicht im Terminal stehen bleibt
const stumm = new Writable({ write: (_stueck, _art, fertig) => fertig() });
const eingabe = readline.createInterface({ input: process.stdin, output: stumm, terminal: true });
eingabe.on('SIGINT', () => {
  console.log('\nAbgebrochen, es bleibt alles, wie es war.');
  process.exit(1);
});
const frage = async (text) => {
  process.stdout.write(text);
  const antwort = glatt(await eingabe.question(''));
  console.log();
  return antwort;
};

console.log('\nPasswort für Mindora. Nimm eins, das du sonst nirgends benutzt.');
console.log('Beim Tippen siehst du nichts, das ist so gewollt. Mit Enter geht es weiter.\n');
let passwort;
for (;;) {
  passwort = await frage('Neues Passwort: ');
  if (passwort.length < 6) console.log('Das ist zu kurz, nimm mindestens 6 Zeichen.\n');
  else if (passwort !== (await frage('Noch einmal dasselbe: '))) console.log('Das war nicht zweimal dasselbe. Noch einmal von vorn.\n');
  else break;
}
eingabe.close();

const salz = crypto.randomBytes(16).toString('hex');
fs.writeFileSync(ZIEL, `${JSON.stringify({ salz, runden: RUNDEN, summe: await pruefsumme(passwort, salz, RUNDEN) }, null, 2)}\n`);
console.log('\nFertig, das Passwort ist gespeichert. Es gilt, sobald die App neu veröffentlicht ist.');
