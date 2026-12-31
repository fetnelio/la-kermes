// Capturas de cualquier juego en un momento dado: node test/fotos.js carpeta puerto id:segundos ...
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path');
const [OUT, PORT, ...list] = process.argv.slice(2);
(async () => { const s = spawn('node', [path.join(__dirname, '../server.js')], { env: { ...process.env, PORT } }); await new Promise(r => setTimeout(r, 500)); const b = await chromium.launch(); let bad = 0;
  try { const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => { bad = 1; console.log(e.stack); }); await p.goto('http://localhost:' + PORT); await p.click('#t'); for (let i = 0; i < 4; i++) await p.click('[data-v="bot+"]'); await p.click('[data-l="list"]'); await p.screenshot({ path: OUT + '/f-lista.png' });
    for (const x of list) { const [id, t] = x.split(':'); await p.evaluate(id => K.debug.start([id]), id); await p.evaluate(t => { const g = K.debug.game(); let i = 0; while (i++ < 9000 && !(g.state === 'ACTIVE_GAMEPLAY' && g.el >= t) && !g.done) g.step(1 / 60); }, +t); await p.waitForTimeout(120); await p.screenshot({ path: OUT + '/f-' + id + '.png' }); }
  } finally { await b.close(); s.kill(); } process.exit(bad); })();
