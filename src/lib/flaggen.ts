// Chrome und Edge haben unter Windows keine Flaggen: Statt 🇮🇸 stehen dort die Buchstaben „IS“ –
// bei „Welches Land hat diese Flagge?“ also gleich die Lösung. Nur solche Browser bekommen die kleine
// Flaggen-Schrift „Flaggen“ (steht in global.css vorn in der Schriftliste). Überall sonst bleiben die Flaggen des Geräts.
import schrift from '../assets/flaggen/TwemojiCountryFlags.woff2';

/** Zeichnet der Browser die Schweizer Flagge in Rot oder nur die schwarzen Buchstaben „CH“? */
function hatFlaggen(): boolean {
  const c = document.createElement('canvas');
  c.width = c.height = 20;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return false;
  x.font = '16px sans-serif';
  x.textBaseline = 'top';
  x.fillText('🇨🇭', 0, 0);
  const p = x.getImageData(0, 0, 20, 20).data;
  let rot = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i] > 150 && p[i + 1] < 90 && p[i + 2] < 90 && p[i + 3] > 200) rot++;
  return rot > 40;
}

/** Beim Start aufrufen. Solange die Schrift noch lädt, bleibt die Stelle leer, damit die Buchstaben nicht aufblitzen. */
export function ladeFlaggen() {
  if (hatFlaggen()) return;
  const f = new FontFace('Flaggen', `url("${schrift}") format("woff2")`, {
    display: 'block',
    // Länderflaggen sowie England, Schottland und Wales; alle anderen Zeichen kommen weiter aus der normalen Schrift
    unicodeRange: 'U+1F1E6-1F1FF, U+1F3F4, U+E0062-E0063, U+E0065, U+E0067, U+E006C, U+E006E, U+E0073-E0074, U+E0077, U+E007F',
  });
  document.fonts.add(f);
  f.load().catch((e) => console.warn('Flaggen-Schrift konnte nicht geladen werden', e));
}
