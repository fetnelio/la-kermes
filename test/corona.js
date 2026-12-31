// Supervivencia completa con bots + imágenes de los juegos nuevos. node test/corona.js [carpeta]
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), assert = require('assert');
const OUT = process.argv[2] || '/tmp', PORT = 3131;
(async () => {
  const s = spawn('node', [path.join(__dirname, '../server.js')], { env: { ...process.env, PORT } }); await new Promise(r => setTimeout(r, 500)); const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.setDefaultTimeout(8000);
    await p.goto('http://localhost:' + PORT); await p.click('#t'); for (let i = 0; i < 4; i++) await p.click('[data-v="bot+"]'); await p.screenshot({ path: OUT + '/n-lobby.png' });
    const until = (st, max) => p.evaluate(([st, max]) => { const g = K.debug.game(); let i = 0; while (i++ < max * 60 && !(g.state === 'ACTIVE_GAMEPLAY' && g.el >= st) && !g.done) g.step(1 / 60); return g.el; }, [st, max]);
    for (const [id, ts] of [['barredora', [17]], ['paredones', [8, 12]], ['crecida', [9]], ['plataforma', [6]], ['memoria', [5]], ['bomba', [6]], ['jabalina', [5.4]]]) {
      await p.evaluate(id => K.debug.start([id]), id); await p.waitForTimeout(80); if (id === 'crecida') await p.screenshot({ path: OUT + '/n-intro-' + id + '.png' });
      for (const t of ts) { await until(t, 30); await p.waitForTimeout(40); await p.screenshot({ path: OUT + '/n-' + id + t + '.png' }); }
      if (id === 'jabalina') { await until(1e9, 90); await p.waitForFunction(() => K.debug.phase() === 'results'); await p.waitForTimeout(150); await p.screenshot({ path: OUT + '/n-results.png' }); }
    }
    // La Corona: juegan siempre todos, y el que pierde todas las vidas vuelve en la ronda siguiente
    await p.click('[data-v="volver"]', { timeout: 30000 }); await p.click('[data-v="corona"]'); let max = 0;
    for (let i = 1; i <= 8; i++) {
      assert.deepStrictEqual(await p.evaluate(() => [K.debug.rounds(), K.debug.game().ps.length, K.debug.game().ps.every(q => q.g.lives > 0)]), [i, 4, true]);
      if (i === 2) { await until(3, 30); await p.waitForTimeout(60); await p.screenshot({ path: OUT + '/n-lider.png' }); }
      await until(1e9, 200); await p.waitForFunction(() => K.debug.phase() === 'results'); await p.evaluate(() => K.debug.results(9)); await p.waitForFunction(() => K.debug.phase() !== 'results');
      max = i; if (await p.evaluate(() => K.debug.phase() === 'podium')) break;
    }
    await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/n-crown.png' }); assert(max >= 5 && max <= 7, 'rondas ' + max); assert.deepStrictEqual(errs, []); console.log('OK corona, rondas', max);
  } finally { await b.close(); s.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
