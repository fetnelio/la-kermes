// Prueba real: servidor + una "tele" + 3 celulares emulados. node test/e2e.js [carpeta de capturas] [ws|room]
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), assert = require('assert');
const OUT = process.argv[2] || '/tmp', ROOM = process.argv[3] === 'room', PORT = +process.env.E2E_PORT || 3111, U = 'http://localhost:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Imitación mínima de la sala de artifacts de Claude, sobre BroadcastChannel.
const MOCK = () => {
  const id = Math.random().toString(36).slice(2), bc = new BroadcastChannel('room'), peers = new Map(), subs = []; let mine = {};
  const all = () => [{ peer: id, sameTab: true, isMe: true, kind: 'viewer', presence: mine, updatedAt: 1 }].concat([...peers.values()]);
  const tell = () => subs.forEach(f => f({ peers: all(), joined: [], left: [], updated: [] }));
  bc.onmessage = e => { if (e.data.q) return bc.postMessage({ id, p: mine }); peers.set(e.data.id, { peer: e.data.id, sameTab: false, isMe: true, kind: 'viewer', presence: e.data.p, updatedAt: Date.now() }); tell(); };
  const room = { presence: async p => { if (JSON.stringify(p).length > 4096) throw Error('grande'); mine = Object.assign({}, mine, p); bc.postMessage({ id, p: mine }); }, onPeers: f => { subs.push(f); setTimeout(tell); }, onConnection: f => setTimeout(() => f(true)), peers: all };
  bc.postMessage({ q: 1 }); window.claude = { use: async n => (n === 'room' ? room : null) };
};
(async () => {
  const srv = spawn('node', [path.join(__dirname, '../server.js')], { env: { ...process.env, PORT } }); await sleep(600);
  const b = await chromium.launch(); const errs = [];
  try {
    const watch = p => { p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); return p; };
    const base = await b.newContext({ viewport: { width: 1280, height: 720 } }); if (ROOM) await base.addInitScript(MOCK);
    const tv = watch(await base.newPage()); await tv.goto(U); await tv.screenshot({ path: OUT + '/home.png' }); await tv.click('#t'); await sleep(400);
    const code = ROOM ? '' : new URL(tv.url()).searchParams.get('tele');
    const pads = [];
    for (let i = 0; i < 3; i++) {
      const c = ROOM ? base : await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }); const p = watch(await c.newPage()); if (ROOM) await p.setViewportSize({ width: 390, height: 760 });
      await p.goto(U + (ROOM ? '' : '/?sala=' + code)); if (ROOM) await p.click('#c');
      await p.fill('#nm', ['Ana', '<b>Leo', 'Mía'][i]); if (!i) { await sleep(300); await p.screenshot({ path: OUT + '/pad-join.png' }); }
      await p.click('[data-i="' + [1, 3, 5][i] + '"]'); await p.click('form .go'); pads.push(p); await sleep(150);
    }
    await sleep(400); await pads[0].click('[data-v="bot+"]'); await sleep(400);
    assert.deepStrictEqual(await tv.evaluate(() => K.debug.players().map(p => p.name + p.char)), ['Ana1', '<b>Leo3', 'Mía5', 'Tito0']);
    assert(!(await pads[1].$('[data-v="todos"]')), 'sólo el capitán ve el menú');
    await tv.bringToFront(); await tv.screenshot({ path: OUT + '/lobby.png' }); await pads[0].screenshot({ path: OUT + '/pad-lobby.png' });
    const only = process.argv[4] ? process.argv[4].split(',') : ['plataforma', 'cosecha', 'luzroja', 'memoria', 'bomba', 'botin'];
    for (const id of only) {
      await pads[0].click('#ls'); await pads[0].click('[data-v="' + id + '"]'); await pads[0].waitForSelector('#rdy'); await sleep(300);
      await tv.screenshot({ path: OUT + '/intro-' + id + '.png' });
      for (const p of pads) await p.click('#rdy');
      await tv.waitForFunction(() => K.debug.game().state === 'ACTIVE_GAMEPLAY', null, { timeout: 15000 });
      const ev = (p, s, t, x, y) => p.evaluate(([s, t, x, y]) => { const e = document.querySelector(s); if (!e) return; const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(t, { pointerId: 7, bubbles: true, clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y })); }, [s, t, x || 0, y || 0]);
      if (id === 'botin') { await pads[1].waitForSelector('[data-p]'); await pads[2].waitForSelector('[data-p]'); const q = await pads[1].$$('[data-p]'); await q[0].click(); const z = await pads[2].$$('[data-p]'); await z[1].click(); await sleep(300); assert.deepStrictEqual(await tv.evaluate(() => K.debug.players().slice(1, 3).map(p => p.g.pick)), [0, 1]); }
      else if (id === 'largo') {
        for (let i = 0; i < 9; i++) { await ev(pads[1], '#ba', 'pointerdown'); await ev(pads[1], '#ba', 'pointerup'); await sleep(45); }
        const v = await tv.evaluate(() => K.debug.players()[1].g.v); assert(v > 3, 'machacar da velocidad: ' + v);
        await tv.evaluate(() => { const m = K.debug.players()[1].g; m.X = 30; m.v = 9; }); await ev(pads[1], '#bb', 'pointerdown'); await sleep(330); await ev(pads[1], '#bb', 'pointerup'); await sleep(150);
        const a = await tv.evaluate(() => { const m = K.debug.players()[1].g; return [m.st, m.ang]; }); assert(a[0] === 'fly' && a[1] > 15 && a[1] < 80, 'ángulo ' + a);
      }
      else if (id === 'cien' || id === 'vallas' || id === 'jabalina') { for (let i = 0; i < 6; i++) { await ev(pads[1], '#ba', 'pointerdown'); await ev(pads[1], '#ba', 'pointerup'); await sleep(45); } assert(await tv.evaluate(() => K.debug.players()[1].g.v > 2), 'corre'); }
      else if (id === 'natacion') { await tv.evaluate(() => { K.debug.players()[1].g.air = 0; }); await pads[1].waitForFunction(() => /RESPIR/.test(document.getElementById('msg').textContent)); await ev(pads[1], '#bb', 'pointerdown'); await sleep(120); assert(await tv.evaluate(() => { const m = K.debug.players()[1].g; return !m.ask && !m.choke; }), 'respira'); await ev(pads[1], '#bb', 'pointerup'); }
      else if (id === 'disco') {
        await pads[1].evaluate(async () => { // dedo girando 2,5 vueltas por segundo y botón con el dedo apuntando a la derecha
          const z = document.querySelector('#zone'), r = z.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, f = (e, t, x, y, i) => e.dispatchEvent(new PointerEvent(t, { pointerId: i, bubbles: true, clientX: x, clientY: y }));
          f(z, 'pointerdown', X, Y, 7); const t0 = performance.now(); let a = 0; while (performance.now() - t0 < 1600 || Math.cos(a) < 0.9) { a = (performance.now() - t0) / 1000 * 15.7; f(z, 'pointermove', X + Math.cos(a) * 60, Y + Math.sin(a) * 60, 7); await new Promise(q => setTimeout(q, 12)); }
          f(document.querySelector('#bb'), 'pointerdown', 0, 0, 8); f(document.querySelector('#bb'), 'pointerup', 0, 0, 8); await new Promise(q => setTimeout(q, 80)); f(z, 'pointerup', X, Y, 7);
        }); await sleep(200); const m = await tv.evaluate(() => { const m = K.debug.players()[1].g; return [m.st, m.dist, m.msg]; }); assert(m[0] === 'fly' && m[1] > 25, 'disco ' + m);
      }
      else if (id === 'arco') { await ev(pads[1], '#zone', 'pointerdown'); await ev(pads[1], '#zone', 'pointermove', 40, 0); await sleep(300); await ev(pads[1], '#zone', 'pointerup'); await ev(pads[1], '#ba', 'pointerdown'); await sleep(500); assert(await tv.evaluate(() => K.debug.players()[1].g.h > 0.2), 'tensa'); await ev(pads[1], '#ba', 'pointerup'); await sleep(150); assert(await tv.evaluate(() => K.debug.players()[1].g.st !== 'aim'), 'suelta'); }
      else if (id === 'platos') { await ev(pads[1], '#ba', 'pointerdown'); await sleep(100); assert.strictEqual(await tv.evaluate(() => K.debug.players()[1].g.msg), '¡Fallo!'); await ev(pads[1], '#ba', 'pointerup'); }
      else if (id === 'trapecio') { await sleep(300); await ev(pads[1], '#ba', 'pointerdown'); await sleep(120); assert(await tv.evaluate(() => K.debug.players()[1].g.fly || K.debug.players()[1].g.stun > 0), 'se suelta'); await ev(pads[1], '#ba', 'pointerup'); }
      else if (id === 'barredora') {
        await tv.evaluate(() => { const g = K.debug.game(); g.kill(K.debug.players()[1]); K.debug.players()[1].g.hcd = 0; }); await pads[1].waitForSelector('.ghost #bb'); await sleep(150);
        await ev(pads[1], '#bb', 'pointerdown'); await sleep(150); assert(await tv.evaluate(() => K.debug.game().boost > 0 && K.debug.players()[1].g.hcd > 3), 'travesura'); await ev(pads[1], '#bb', 'pointerup');
      }
      else if (id === 'luzroja') { const x0 = await tv.evaluate(() => K.debug.players()[1].g.X); for (let i = 0; i < 6; i++) { const s = i % 2 ? '#bb' : '#ba'; await ev(pads[1], s, 'pointerdown'); await sleep(40); await ev(pads[1], s, 'pointerup'); await sleep(60); } assert(await tv.evaluate(() => K.debug.players()[1].g.X) > x0 + 10, 'A/B hace correr'); }
      else { await ev(pads[1], '#zone', 'pointerdown'); await ev(pads[1], '#zone', 'pointermove', 60, 0); await sleep(150); const x = await tv.evaluate(() => K.debug.players()[1].in.x); assert(x > 0.8, id + ' palanca ' + x); if (id === 'bomba') { await ev(pads[1], '#ba', 'pointerdown'); await sleep(120); assert(await tv.evaluate(() => K.debug.players()[1].g.vy !== 0), 'salto'); await ev(pads[1], '#ba', 'pointerup'); } }
      if (!/luzroja|botin/.test(id)) assert.strictEqual(await pads[1].evaluate(() => { const b = document.querySelector('#ba'); return b ? b.textContent : ''; }), await tv.evaluate(() => { const i = K.debug.game().info; return id_dead(i); function id_dead(i) { return K.debug.players()[1].g.alive ? (i.a || '').toUpperCase() : ''; } }), 'etiqueta de ' + id);
      await pads[1].screenshot({ path: OUT + '/pad-' + id + '.png' }); await tv.screenshot({ path: OUT + '/play-' + id + '.png' });
      if (['plataforma', 'cosecha', 'memoria', 'bomba', 'paredones', 'crecida', 'aros', 'cuerda', 'pelotas'].indexOf(id) >= 0) await ev(pads[1], '#zone', 'pointerup');
      await sleep(id === 'cosecha' || id === 'memoria' ? 2600 : 600); await tv.screenshot({ path: OUT + '/play2-' + id + '.png' });
      if (id === only[0]) { // corte y reconexión en pleno juego
        await pads[2].reload(); if (ROOM) await pads[2].click('#c'); await pads[2].click('form .go'); await sleep(500);
        assert.strictEqual(await tv.evaluate(() => K.debug.players().filter(p => !p.bot && p.online).length), 3, 'vuelve al mismo lugar');
      }
      await tv.evaluate(() => { const g = K.debug.game(); g.end(); }); await tv.waitForFunction(() => K.debug.phase() === 'results', null, { timeout: 8000 }); await sleep(200);
      if (id === only[0]) await tv.screenshot({ path: OUT + '/results.png' });
      await tv.evaluate(() => K.debug.results(8)); await tv.waitForFunction(() => K.debug.phase() === 'podium', null, { timeout: 15000 }); await sleep(500); if (id === only[0]) await tv.screenshot({ path: OUT + '/podium.png' });
      await pads[0].click('[data-v="volver"]'); await sleep(400);
    }
    assert.deepStrictEqual(errs, []); console.log('OK', ROOM ? 'room' : 'ws', only.join());
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
