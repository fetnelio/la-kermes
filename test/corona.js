// Supervivencia completa con bots + imágenes de los juegos nuevos. node test/corona.js [carpeta]
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), assert = require('assert');
const OUT = process.argv[2] || '/tmp', PORT = 3131;
(async () => {
  const s = spawn('node', [path.join(__dirname, '../server.js')], { env: { ...process.env, PORT } }); await new Promise(r => setTimeout(r, 500)); const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.setDefaultTimeout(8000);
    await p.goto('http://localhost:' + PORT); await p.click('#t'); for (let i = 0; i < 4; i++) await p.click('[data-v="bot+"]'); await p.screenshot({ path: OUT + '/n-lobby.png' });
    const until = (st, max) => p.evaluate(([st, max]) => { const g = K.debug.game(); let i = 0; while (i++ < max * 60 && !(g.state === 'ACTIVE_GAMEPLAY' && g.el >= st) && !g.done) g.step(1 / 60); return g.el; }, [st, max]);
    for (const [id, ts] of [['barredora', [17]], ['paredones', [8, 12]], ['crecida', [9]], ['cien', [5]], ['vallas', [4]], ['largo', [4.4]], ['jabalina', [5.4]]]) {
      await p.evaluate(id => K.debug.start([id]), id); await p.waitForTimeout(80); if (id === 'crecida' || id === 'cien') await p.screenshot({ path: OUT + '/n-intro-' + id + '.png' });
      for (const t of ts) { await until(t, 30); await p.waitForTimeout(40); await p.screenshot({ path: OUT + '/n-' + id + t + '.png' }); }
      if (id === 'jabalina') { await until(1e9, 90); await p.waitForFunction(() => K.debug.phase() === 'results'); await p.waitForTimeout(150); await p.screenshot({ path: OUT + '/n-results.png' }); }
    }
    await p.evaluate(() => K.debug.start([], 'corona')); let prev = 4, shot = 0;
    for (let i = 0; i < 12; i++) {
      await until(1e9, 200); await p.waitForFunction(() => K.debug.phase() !== 'game'); const n = await p.evaluate(() => K.debug.players().filter(p => !p.out).length); assert(n <= prev && n >= 1); prev = n;
      if (!shot++) { await p.waitForTimeout(100); await p.screenshot({ path: OUT + '/n-cut.png' }); }
      await p.waitForFunction(() => K.debug.phase() === 'game' || K.debug.phase() === 'podium'); if (await p.evaluate(() => K.debug.phase() === 'podium')) break;
    }
    await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/n-crown.png' }); assert.strictEqual(prev, 1); assert.deepStrictEqual(errs, []); console.log('OK corona, rondas', await p.evaluate(() => K.debug.rounds()));
  } finally { await b.close(); s.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
