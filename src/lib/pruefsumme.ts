// Macht aus dem Passwort eine Prüfsumme, aus der es sich nicht zurückrechnen lässt.
// Gemeinsam für die App (lib/passwort.ts) und die Einrichtung (scripts/passwort.mjs).

export interface Zugang {
  salz: string;
  runden: number;
  summe: string;
}

/** Handy-Tastaturen hängen gern ein Leerzeichen an, und „ü“ gibt es in zwei Schreibweisen. */
export const glatt = (passwort: string) => passwort.normalize('NFC').trim();

export async function pruefsumme(passwort: string, salz: string, runden: number): Promise<string> {
  const text = new TextEncoder();
  const schluessel = await crypto.subtle.importKey('raw', text.encode(glatt(passwort)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(salz), iterations: runden }, schluessel, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
