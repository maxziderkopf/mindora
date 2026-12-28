// Mindora Sync-Server – ohne Abhängigkeiten, speichert alles in einer JSON-Datei.
//
// Start:   node server/sync-server.mjs            (Port 8787)
// Optional: PORT=9000 SYNC_TOKEN=geheim DATA_FILE=./mindora-sync.json node server/sync-server.mjs
//
// Protokoll: POST /sync  { since, changes: {collection: items[]}, tombstones[], profile }
// Antwort:             { now, changes, tombstones, profile }  – alles, was seit "since" auf dem Server neu ist.
// Konflikte: neueres updatedAt gewinnt. Jedes Element bekommt intern einen Server-Zeitstempel (_srv).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT ?? 8787);
const TOKEN = process.env.SYNC_TOKEN ?? '';
const FILE = path.resolve(process.env.DATA_FILE ?? './mindora-sync.json');

let db = { collections: {}, tombstones: {}, profile: null, profileSrv: 0 };
if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let lastTs = 0;
const now = () => (lastTs = Math.max(Date.now(), lastTs + 1));

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const data = JSON.stringify(db);
    try {
      // erst in eine Temp-Datei schreiben, dann ersetzen (kein halber Stand bei Absturz)
      fs.writeFileSync(FILE + '.tmp', data);
      fs.renameSync(FILE + '.tmp', FILE);
    } catch (e) {
      // Windows: Ziel kann kurz gesperrt sein (z. B. Virenscanner) → direkt schreiben, später erneut versuchen
      try {
        fs.writeFileSync(FILE, data);
      } catch (e2) {
        console.error('Speichern fehlgeschlagen, neuer Versuch in 2 s:', e2?.message ?? e2);
        setTimeout(save, 2000);
      }
    }
  }, 200);
}

// Der Server soll bei unerwarteten Fehlern nicht beendet werden
process.on('uncaughtException', (e) => console.error('Unerwarteter Fehler:', e?.message ?? e));
process.on('unhandledRejection', (e) => console.error('Unerwarteter Fehler:', e));

function handleSync(body) {
  const ts = now();
  for (const [coll, items] of Object.entries(body.changes ?? {})) {
    const store = (db.collections[coll] ??= {});
    for (const it of items) {
      const cur = store[it.id];
      const tomb = db.tombstones[`${coll}:${it.id}`];
      if (tomb && tomb.updatedAt >= it.updatedAt) continue;
      if (!cur || cur.updatedAt < it.updatedAt) store[it.id] = { ...it, _srv: ts };
    }
  }
  for (const t of body.tombstones ?? []) {
    const cur = db.tombstones[t.id];
    if (!cur || cur.updatedAt < t.updatedAt) {
      db.tombstones[t.id] = { ...t, _srv: ts };
      const id = t.id.slice(t.collection.length + 1);
      const item = db.collections[t.collection]?.[id];
      if (item && item.updatedAt <= t.updatedAt) delete db.collections[t.collection][id];
    }
  }
  if (body.profile && (!db.profile || db.profile.updatedAt < body.profile.updatedAt)) {
    db.profile = body.profile;
    db.profileSrv = ts;
  }
  save();
  const since = Number(body.since) || 0;
  const strip = ({ _srv, ...rest }) => rest;
  const changes = {};
  for (const [coll, store] of Object.entries(db.collections)) {
    const list = Object.values(store).filter((it) => it._srv > since).map(strip);
    if (list.length) changes[coll] = list;
  }
  return {
    now: ts,
    changes,
    tombstones: Object.values(db.tombstones).filter((t) => t._srv > since).map(strip),
    profile: db.profileSrv > since ? db.profile : null,
  };
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method === 'GET' && req.url === '/health') return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
  if (req.method !== 'POST' || req.url !== '/sync') return res.writeHead(404).end();
  if (TOKEN && req.headers.authorization !== `Bearer ${TOKEN}`) return res.writeHead(401).end('unauthorized');
  let raw = '';
  req.setEncoding('utf8'); // sonst zerreißt ein Umlaut an der Paketgrenze
  req.on('data', (c) => {
    raw += c;
    if (raw.length > 50 * 1024 * 1024) req.destroy();
  });
  req.on('end', () => {
    try {
      const out = handleSync(JSON.parse(raw || '{}'));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
    } catch (e) {
      res.writeHead(400).end(String(e?.message ?? e));
    }
  });
});

server.listen(PORT, () => console.log(`Mindora Sync-Server läuft auf http://localhost:${PORT} (Daten: ${FILE})${TOKEN ? ' – mit Token' : ''}`));
