// Erzeugt alle App-Icons aus design/icon/mindora-icon.svg.
// Aufruf: node scripts/make-icons.mjs
// Neues Motiv = neue Dateinamen (v2 -> v3, auch in vite.config.ts, index.html und src/): Installierte Apps
// bemerken ein neues Bild unter altem Namen sonst nicht.
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const master = fs.readFileSync('design/icon/mindora-icon.svg', 'utf8');
// Maskierbare Variante (Android): Motiv auf ~80 % verkleinert, damit runde/abgerundete Masken nichts abschneiden
const maskable = master.replace('scale(1.08)', 'scale(0.86)');
if (maskable === master) throw new Error('Skalierung im Master-SVG nicht gefunden');

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
const out = (name, data) => {
  fs.writeFileSync(`public/${name}`, data);
  console.log(`public/${name}`, `${Math.round(data.length / 1024)} KB`);
};

out('icon-v2.svg', Buffer.from(master));
out('icon-v2-192.png', png(master, 192));
out('icon-v2-512.png', png(master, 512));
out('icon-v2-512-maskable.png', png(maskable, 512));
out('icon-v2-192-maskable.png', png(maskable, 192));
out('apple-touch-icon-v2.png', png(master, 180));
out('favicon-v2-32.png', png(master, 32));
