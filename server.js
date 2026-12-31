// Sirve la webapp y retransmite estados entre la tele y los celulares.
// No conoce las reglas: toda la lógica de los juegos corre en la tele.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };

function lanIPs() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list) if (i.family === 'IPv4' && !i.internal) out.push(i.address);
  // Las redes hogareñas típicas primero: evita mostrar IPs de VPN o Docker.
  const rank = ip => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
  return out.sort((a, b) => rank(a) - rank(b));
}

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === '/info') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ lan: lanIPs().map(ip => `http://${ip}:${PORT}`) }));
  }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('No existe'); }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(buf);
  });
});

// sala -> Map(id -> {ws, role, state})
const rooms = new Map();
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });

wss.on('connection', (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const code = (q.get('sala') || '').toUpperCase();
  const id = q.get('id') || '';
  const role = q.get('rol') === 'tv' ? 'tv' : 'pad';
  if (!/^[A-Z]{4}$/.test(code) || !/^[a-z0-9]{6,24}$/.test(id)) return ws.close(4000, 'datos');
  if (!rooms.has(code)) rooms.set(code, new Map());
  const room = rooms.get(code);
  if (!room.has(id) && room.size >= 16) return ws.close(4001, 'llena');

  const old = room.get(id);
  const me = { ws, role, state: old ? old.state : null };
  room.set(id, me);
  if (old) old.ws.close(4002, 'reemplazado');

  const send = (c, m) => { if (c.ws.readyState === 1) c.ws.send(JSON.stringify(m)); };
  // La tele escucha a los controles; los controles, sólo a la tele.
  const others = () => [...room].filter(([k, c]) => k !== id && c.role !== role);

  send(me, { t: 'hola', peers: others().filter(([, c]) => c.state).map(([k, c]) => [k, c.state]) });
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', raw => {
    let s;
    try { s = JSON.parse(raw); } catch (e) { return; }
    if (!s || typeof s !== 'object') return;
    me.state = s;
    for (const [, c] of others()) send(c, { t: 'est', id, s });
  });
  ws.on('close', () => {
    if (room.get(id) !== me) return;
    room.delete(id);
    for (const [, c] of others()) send(c, { t: 'chau', id });
    if (!room.size && rooms.get(code) === room) rooms.delete(code);
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false; ws.ping();
  }
}, 5000);

server.listen(PORT, () => {
  const ip = lanIPs()[0];
  console.log('\n  La Kermés está abierta\n');
  console.log(`  En la tele:   http://${ip || 'localhost'}:${PORT}`);
  console.log('  Los celulares entran con el QR que muestra la tele (misma Wi-Fi).\n');
});
