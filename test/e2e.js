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
  const b = await chromium.launch(); const errs = []; let maxs = 0;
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
        const kill = () => tv.evaluate(() => { const g = K.debug.game(), p = K.debug.players()[1]; p.g.safe = 0; g.kill(p); return p.g.lives; });
        assert.strictEqual(await kill(), 2); await pads[1].waitForFunction(() => /volvés/.test(document.getElementById('msg').textContent)); await tv.waitForFunction(() => K.debug.players()[1].g.alive);
        await tv.evaluate(() => { K.debug.players()[1].g.lives = 1; }); assert.strictEqual(await kill(), 0); await pads[1].waitForFunction(() => /sin vidas/.test(document.getElementById('msg').textContent)); await pads[1].screenshot({ path: OUT + '/pad-sinvidas.png' });
        await tv.evaluate(() => { const m = K.debug.players()[1].g; m.lives = 1; m.back = 0; }); await pads[1].waitForSelector('#ba');
      }
      else if (id === 'tablero') {
        await tv.evaluate(() => { const g = K.debug.game(); g.boss = K.debug.players()[1]; g.go('elige'); }); await pads[1].waitForSelector('.opts.c3'); await pads[1].screenshot({ path: OUT + '/pad-tablero-elige.png' }); await tv.screenshot({ path: OUT + '/tablero-elige.png' });
        await pads[1].click('[data-p="0"]'); await pads[1].waitForSelector('#ba'); await tv.evaluate(() => { K.debug.players()[3].g.buzz = 99; }); await sleep(150); await tv.screenshot({ path: OUT + '/tablero-pista.png' });
        await ev(pads[1], '#ba', 'pointerdown'); await ev(pads[1], '#ba', 'pointerup'); await pads[1].waitForSelector('.opts.c2'); await pads[1].screenshot({ path: OUT + '/pad-tablero-contesta.png' });
        const ok = () => tv.evaluate(() => { const g = K.debug.game(); return g.opts.indexOf(g.c.q[1]); }), val = await tv.evaluate(() => K.debug.game().val);
        await pads[1].click('[data-p="' + (await ok() + 1) % 4 + '"]'); await pads[2].waitForSelector('#ba'); await tv.evaluate(() => { K.debug.players()[3].g.buzz = 99; }); assert.strictEqual(await tv.evaluate(() => K.debug.players()[1].g.pts), -val); // erró: resta y hay rebote
        await ev(pads[2], '#ba', 'pointerdown'); await ev(pads[2], '#ba', 'pointerup'); await pads[2].waitForSelector('.opts.c2'); await tv.screenshot({ path: OUT + '/tablero-rebote.png' }); await pads[2].click('[data-p="' + await ok() + '"]'); await tv.waitForFunction(v => K.debug.players()[2].g.pts === v, val);
      }
      else if (id === 'letras') {
        await pads[1].waitForSelector('#tx'); await pads[1].fill('#tx', 'cualquiera'); await pads[1].click('.go'); await pads[1].waitForFunction(() => /no es/.test(document.getElementById('msg').textContent)); await pads[1].screenshot({ path: OUT + '/pad-letras-mal.png' });
        const w = await tv.evaluate(() => K.norm(K.debug.game().word[0])); await pads[1].fill('#tx', w.toUpperCase()); await pads[1].press('#tx', 'Enter'); await tv.waitForFunction(() => K.debug.players()[1].g.pts > 0); await sleep(3500);
      }
      else if (id === 'tutti') {
        await tv.evaluate(() => { K.debug.players()[3].g.at = 99; }); const W = i => tv.evaluate(i => K.datos.tutti[K.debug.game().l].map(c => c[i]), i);
        const put = async (p, L) => { await p.waitForSelector('.form'); const I = await p.$$('input'); for (let i = 0; i < 4; i++) await I[i].fill(L[i]); }; const A = await W(0), B = await W(1);
        await put(pads[0], A); await put(pads[2], [B[0], B[1], '', 'Zzz']); assert(await pads[2].evaluate(() => document.querySelector('.go').disabled)); await put(pads[1], [A[0].toLowerCase(), B[1], A[2] + 'xx', A[3]]);
        await tv.screenshot({ path: OUT + '/tutti-escribe.png' }); await pads[1].screenshot({ path: OUT + '/pad-tutti-escribe.png' }); await pads[1].click('.go'); await tv.waitForFunction(() => K.debug.game().stop === K.debug.players()[1]);
        await pads[0].waitForSelector('.vote'); await pads[2].waitForSelector('.vote'); for (const p of [pads[0], pads[2]]) await p.click('.vote button:has-text("xx")'); await sleep(300); await pads[0].screenshot({ path: OUT + '/pad-tutti-vota.png' });
        await tv.evaluate(() => { K.debug.players()[3].g.a = ['', '', '', '']; K.debug.game().w = 99; }); await tv.waitForFunction(() => K.debug.game().st === 'fin'); assert.deepStrictEqual(await tv.evaluate(() => K.debug.players().map(p => p.g.sc)), [[5, 10, 10, 5], [5, 5, 0, 5], [10, 5, 0, 0], [0, 0, 0, 0]]);
      }
      else if (id === 'bizarro') {
        await pads[1].waitForSelector('.form'); await tv.evaluate(() => { K.debug.players()[3].g.at = 1; }); const l = await tv.evaluate(() => K.debug.game().l);
        for (const p of pads) { const I = await p.$$('input'); for (let i = 0; i < 4; i++) await I[i].fill(l + 'xxxxx yyyyyyyy zzzzzzzzz'.slice(0, 23 - i * 3)); } await sleep(200);
        await pads[1].screenshot({ path: OUT + '/pad-bizarro-escribe.png' }); await tv.screenshot({ path: OUT + '/bizarro-escribe.png' }); await pads[1].click('.go'); await pads[0].waitForSelector('.vote', { timeout: 9000 }); await pads[0].click('.vote button'); await sleep(300);
        assert.strictEqual(await tv.evaluate(() => K.debug.players()[1].g.bad[0]), 1); await pads[0].screenshot({ path: OUT + '/pad-bizarro-vota.png' });
      }
      else if (id === 'rafaga' || id === 'rafagareves' || id === 'rafagamortal') {
        const force = (q, inv) => tv.evaluate(([q, inv]) => { const g = K.debug.game(); g.force = q; g.next(); g.r.inv = inv; g.sp = 1; g.w = 1.5; }, [q, inv]), wait = ok => tv.waitForFunction(ok => K.debug.players()[1].g.m.ok === ok, ok);
        const live = () => tv.waitForFunction(() => K.debug.game().st === 'juega' && K.debug.game().w > 0.4), tap = async () => { await ev(pads[1], '#ba', 'pointerdown'); await sleep(40); await ev(pads[1], '#ba', 'pointerup'); await sleep(40); };
        await force('globo', false); await tv.screenshot({ path: OUT + '/' + id + '-cartel.png' }); await live(); for (let i = 0; i < 12; i++) await tap(); await wait(true); // machacar infla
        await force('pose', false); await live(); const d = await tv.evaluate(() => K.debug.game().r.d), q = [[-60, 0], [0, -60], [60, 0], [0, 60]][d]; await ev(pads[1], '#zone', 'pointerdown'); await ev(pads[1], '#zone', 'pointermove', q[0], q[1]); await wait(true); await ev(pads[1], '#zone', 'pointerup');
        if (id !== 'rafagareves') { await force('nada', false); await live(); await tap(); await wait(false); } else { await force('nada', true); await live(); await tap(); await wait(true); }
        if (id === 'rafagamortal') { await tv.waitForFunction(() => K.debug.players()[1].g.lives === 2); }
      }
      else if (id === 'siameses') {
        assert.strictEqual((await pads[1].$$('#zone2')).length, 0); await ev(pads[1], '#zone', 'pointerdown'); await ev(pads[1], '#zone', 'pointermove', 60, 0); await sleep(150); assert(await tv.evaluate(() => K.debug.players()[1].in.x > 0.8), 'palanca 1'); await ev(pads[1], '#zone', 'pointerup');
        await tv.evaluate(() => { K.debug.players()[1].g.two = true; }); await pads[1].waitForSelector('#zone2'); await ev(pads[1], '#zone2', 'pointerdown'); await ev(pads[1], '#zone2', 'pointermove', 0, 60); await sleep(150); assert(await tv.evaluate(() => { const i = K.debug.players()[1].in; return i.y2 > 0.8 && !i.x; }), 'palanca 2');
        await ev(pads[1], '#ba', 'pointerdown'); await sleep(100); assert(await tv.evaluate(() => K.debug.players()[1].in.a), 'estirar'); await pads[1].screenshot({ path: OUT + '/pad-siameses-doble.png' }); await ev(pads[1], '#ba', 'pointerup'); await ev(pads[1], '#zone2', 'pointerup');
        await tv.evaluate(() => { const g = K.debug.game(); g.ball.x = g.L + 5; g.ball.vx = 800; g.ball.y = 0; }); await tv.waitForFunction(() => K.debug.game().goals[0] === 1); await tv.evaluate(() => { K.debug.players()[1].g.two = false; });
      }
      else if (id === 'sucio') {
        const G = f => tv.evaluate(f), tap = async i => { await ev(pads[i], '#ba', 'pointerdown'); await sleep(30); await ev(pads[i], '#ba', 'pointerup'); }, pts = () => G(() => K.debug.players().map(p => p.g.pts));
        const orden = async q => { await tv.evaluate(q => { const g = K.debug.game(); g.force = q; g.n = 0; g.ps.forEach(p => { p.g.pts = 0; }); g.next(); g.st = 'orden'; g.w = 0; g.ps.forEach(p => { p.g.lag = 99; }); }, q); await sleep(120); }, fin = () => tv.waitForFunction(() => K.debug.game().st === 'fin', null, { timeout: 14000 });
        await tv.screenshot({ path: OUT + '/sucio-prepara.png' }); await G(() => { const g = K.debug.game(); g.st = 'calma'; g.w = 0; g.wait = 99; }); await tap(1); await tv.waitForFunction(() => K.debug.players()[1].g.pts === -1); await tap(1); await sleep(100); assert.strictEqual((await pts())[1], -1);
        await tv.screenshot({ path: OUT + '/sucio-calma.png' });
        await orden('primero'); await pads[1].screenshot({ path: OUT + '/pad-sucio-orden.png' }); await tap(2); await sleep(80); await tap(0); await fin(); assert.deepStrictEqual(await pts(), [1, 0, 3, 0]); await tv.screenshot({ path: OUT + '/sucio-fin.png' });
        await orden('bomba'); await tap(1); await fin(); assert.deepStrictEqual(await pts(), [1, -2, 1, 1]);
        await orden('cinco'); for (let i = 0; i < 5; i++) await tap(0); await tap(1); await sleep(150); await tv.screenshot({ path: OUT + '/sucio-orden.png' }); await G(() => { K.debug.game().w = 99; }); await fin(); assert.deepStrictEqual(await pts(), [3, 0, 0, 0]);
        await orden('apretado'); await ev(pads[2], '#ba', 'pointerdown'); await sleep(150); await G(() => { K.debug.game().w = 99; }); await fin(); await ev(pads[2], '#ba', 'pointerup'); assert.deepStrictEqual(await pts(), [0, 0, 2, 0]);
      }
      else if (id === 'nave') {
        const set = (k, want) => tv.evaluate(([k, want]) => { const g = K.debug.game(), P = K.debug.players(); P.forEach(p => { p.g.o = null; p.g.gap = 99; }); g.met = 1; const i = P[1].g.c.findIndex(c => c.k === k), v = k ? (k === 1 ? 1 - P[1].g.s[i] : P[1].g.s[i] % 4 + 1) : 0; P[0].g.o = { id: 5000 + k, p: P[1], c: i, v, t: '¡Orden de prueba ' + k + '!', w: 0, lim: 12, hear: 99 }; return [i, v, g.hits]; }, [k, want]);
        await pads[1].waitForSelector('.tablero'); await tv.waitForFunction(() => K.debug.players()[0].g.o); await pads[0].screenshot({ path: OUT + '/pad-nave-orden.png' });
        for (const k of [0, 1, 2]) { // la orden la lee pads[0]; el control lo tiene pads[1]
          const [i, v, h] = await set(k); await pads[0].waitForFunction(k => document.getElementById('msg').textContent === '¡Orden de prueba ' + k + '!', k); await ev(pads[1], '.con [data-i="' + i + '"]' + (k === 2 ? '[data-n="' + v + '"]' : ''), 'pointerdown'); await tv.waitForFunction(h => K.debug.game().hits === h + 1, h);
        }
        assert(await tv.evaluate(() => K.debug.players()[1].g.ok === 3 && !K.debug.players()[0].g.o), 'cuenta quien tocó');
        await tv.evaluate(() => { const g = K.debug.game(); g.st = 'meteoro'; g.w = 0; }); for (const p of pads) { await p.waitForSelector('#ba'); await ev(p, '#ba', 'pointerdown'); } await tv.screenshot({ path: OUT + '/nave-meteoro.png' }); await tv.waitForFunction(() => K.debug.game().st === 'viaje'); await pads[1].waitForSelector('.tablero'); assert(await tv.evaluate(() => K.debug.game().hits === 3), 'el tablero no se repite al volver');
        const h0 = await tv.evaluate(() => { const g = K.debug.game(), p = K.debug.players()[0]; g.hp = 55; p.g.o = { id: 9, p: K.debug.players()[1], c: 0, v: 9, t: 'x', w: 11.9, lim: 12, hear: 99 }; return g.hp; }); await tv.waitForFunction(h => K.debug.game().hp <= h - 13, h0); await tv.evaluate(() => { const g = K.debug.game(); g.hits = g.need; }); await tv.waitForFunction(() => K.debug.game().st === 'llegada'); await sleep(100); await tv.screenshot({ path: OUT + '/nave-llegada.png' });
        await tv.waitForFunction(() => K.debug.game().sec === 2 && K.debug.game().st === 'viaje'); await sleep(1800);
      }
      else if (id === 'biblioteca') {
        const G = f => tv.evaluate(f), st = x => tv.waitForFunction(x => K.debug.game().st === x, x), skip = () => G(() => { K.debug.game().w = 99; });
        assert.strictEqual(await G(() => K.debug.game().turnos.filter(p => p.bot).length), 0); await G(() => { const g = K.debug.game(); g.v = K.debug.players()[1]; g.w = 3; }); await sleep(100); await tv.screenshot({ path: OUT + '/biblioteca-sorteo.png' });
        await st('prenda'); await pads[1].waitForSelector('.opts.c1'); await pads[1].screenshot({ path: OUT + '/pad-biblioteca-prenda.png' }); await tv.screenshot({ path: OUT + '/biblioteca-prenda.png' }); const q = await G(() => K.debug.game().prenda);
        await pads[1].click('[data-p="1"]'); await tv.waitForFunction(q => K.debug.game().prenda !== q, q); await pads[1].waitForFunction(() => document.querySelector('[data-p="1"]').disabled); await pads[1].click('[data-p="0"]'); await st('shh'); await skip(); await st('hace'); await sleep(200); await tv.screenshot({ path: OUT + '/biblioteca-hace.png' }); await skip(); await st('vota');
        // Leo cumplió; Ana y Mía dicen que nadie falló salvo que Leo y Mía denuncian a Ana
        for (const p of pads) await p.waitForSelector('#ok'); assert.strictEqual((await pads[1].$$('.vote button')).length, 2); assert.strictEqual((await pads[0].$$('.vote button')).length, 3); await pads[1].click('.vote button:has-text("Ana hizo")'); await pads[2].click('.vote button:has-text("Ana hizo")'); await pads[0].click('.vote button:has-text("no cumplió")'); await sleep(250); assert(await G(() => K.debug.game().st === 'vota'), 'sin Listo no cuenta');
        await pads[0].screenshot({ path: OUT + '/pad-biblioteca-vota.png' }); await tv.screenshot({ path: OUT + '/biblioteca-vota.png' }); for (const p of pads) await p.click('#ok'); await st('fin'); await sleep(150); await tv.screenshot({ path: OUT + '/biblioteca-fin.png' });
        assert.deepStrictEqual(await G(() => K.debug.players().map(p => p.g.pts)), [-2, 4, 0, 0]);
        await G(() => { K.debug.game().w = 99; }); await st('sorteo'); await G(() => { const g = K.debug.game(); g.v = K.debug.players()[2]; g.w = 4.3; }); await st('prenda'); await pads[2].waitForSelector('.opts.c1'); await pads[2].click('[data-p="2"]'); await st('fin'); assert.strictEqual(await G(() => K.debug.players()[2].g.pts), 0);
      }
      else if (id === 'payadores') {
        const G = f => tv.evaluate(f); await G(() => { window.dicho = []; K.voz.say = s => { window.dicho.push(s); return true; }; K.debug.game().ps[3].g.at = 0; });
        for (const p of pads) await p.waitForSelector('.verso'); assert(await pads[1].evaluate(() => document.querySelector('.go').disabled)); const tip = await G(() => K.debug.game().ps[1].g.tip.split(', ')[0]);
        const w = async (p, a, b) => { const I = await p.$$('.verso input'); await I[0].fill(a); await I[1].fill(b); }; await w(pads[1], '<b>queso', 'y se compró una linda ' + tip); await pads[1].waitForFunction(() => /y rima/.test(document.getElementById('cuenta').textContent)); await pads[1].screenshot({ path: OUT + '/pad-payadores-escribe.png' }); await tv.screenshot({ path: OUT + '/payadores-escribe.png' });
        await w(pads[0], 'nada', 'no rima ni por casualidad ni queriendo'); await pads[0].click('.go'); await pads[1].click('.go'); await pads[1].waitForSelector('.bigp'); // Mía deja a medias: completa la casa
        await G(() => { const g = K.debug.game(); g.w = 99; }); await tv.waitForFunction(() => K.debug.game().st === 'canta'); await G(() => { const g = K.debug.game(), P = K.debug.players(); g.cola = [P[2], P[0], P[3]]; g.p = P[1]; const m = P[1].g; m.L = m.v.slice(0, 2).concat(m.v[2] + ' ' + m.b[0] + ',', m.b[1] + '.'); g.k = -1; g.w = 9.9; });
        await tv.waitForFunction(() => K.debug.game().k === 3, null, { timeout: 15000 }); await pads[0].waitForSelector('.opts.c1'); await pads[0].screenshot({ path: OUT + '/pad-payadores-juzga.png' }); await sleep(1700); await tv.screenshot({ path: OUT + '/payadores-canta.png' }); assert(!(await pads[1].$('.opts')), 'nadie se juzga'); assert.strictEqual(await G(() => window.dicho.filter(s => /queso/.test(s)).length), 1);
        await pads[0].click('[data-p="2"]'); await pads[2].click('[data-p="1"]'); await tv.waitForFunction(() => K.debug.game().st === 'puntaje'); await sleep(150); await tv.screenshot({ path: OUT + '/payadores-puntaje.png' }); const m = await G(() => { const m = K.debug.players()[1].g; return [m.pub, m.rim, m.met, m.gain, m.sil]; }); assert(m[0] === 2 && m[1] === 2 && m[3] === m[0] + m[1] + m[2], 'puntaje ' + m);
        await tv.waitForFunction(() => K.debug.game().st === 'canta' && K.debug.game().p.name === 'Mía', null, { timeout: 9000 }); assert(await G(() => K.debug.game().p.g.ay && K.debug.game().p.g.L[3].length > 5), 'la casa completa');
      }
      else if (id === 'chamuyo') {
        for (let i = 0; i < 3; i++) { await pads[i].waitForSelector('textarea'); await pads[i].fill('textarea', ['<i>Cosa</i> que se cuelga del techo para que no entren pájaros', 'Baile viejo', 'baile VIEJO.'][i]); if (!i) { await pads[0].screenshot({ path: OUT + '/pad-chamuyo-escribe.png' }); await tv.screenshot({ path: OUT + '/chamuyo-escribe.png' }); } await pads[i].click('.go'); }
        await pads[0].waitForSelector('.opts.c1', { timeout: 15000 }); assert.strictEqual(await tv.evaluate(() => K.debug.game().O.length), 4); await tv.screenshot({ path: OUT + '/chamuyo-vota.png' });
        assert.strictEqual((await pads[1].$$('.opts button')).length, 3); const real = await tv.evaluate(() => K.debug.game().q[1]);
        await pads[0].click('.opts button:has-text("Baile viejo")'); await pads[1].click('.opts button:text-is("' + real + '")'); await pads[2].click('.opts button:text-is("' + real + '")');
        await tv.waitForFunction(() => K.debug.game().k >= 0, null, { timeout: 15000 }); await sleep(200); await tv.screenshot({ path: OUT + '/chamuyo-revela.png' }); await tv.waitForFunction(() => K.debug.players()[1].g.pts >= 5 && K.debug.players()[2].g.pts >= 5, null, { timeout: 15000 });
      }
      else if (id === 'luzroja') { const x0 = await tv.evaluate(() => K.debug.players()[1].g.X); for (let i = 0; i < 6; i++) { const s = i % 2 ? '#bb' : '#ba'; await ev(pads[1], s, 'pointerdown'); await sleep(40); await ev(pads[1], s, 'pointerup'); await sleep(60); } assert(await tv.evaluate(() => K.debug.players()[1].g.X) > x0 + 10, 'A/B hace correr'); }
      else { await ev(pads[1], '#zone', 'pointerdown'); await ev(pads[1], '#zone', 'pointermove', 60, 0); await sleep(150); const x = await tv.evaluate(() => K.debug.players()[1].in.x); assert(x > 0.8, id + ' palanca ' + x); if (id === 'bomba') { await ev(pads[1], '#ba', 'pointerdown'); await sleep(120); assert(await tv.evaluate(() => K.debug.players()[1].g.vy !== 0), 'salto'); await ev(pads[1], '#ba', 'pointerup'); } }
      if (!/luzroja|botin|rafagamortal|biblioteca|payadores|sucio|nave|tablero|letras|tutti|bizarro|chamuyo/.test(id)) assert.strictEqual(await pads[1].evaluate(() => { const b = document.querySelector('#ba'); return b ? b.textContent : ''; }), await tv.evaluate(() => { const i = K.debug.game().info; return id_dead(i); function id_dead(i) { return K.debug.players()[1].g.alive ? (i.a || '').toUpperCase() : ''; } }), 'etiqueta de ' + id);
      await pads[1].screenshot({ path: OUT + '/pad-' + id + '.png' }); await tv.screenshot({ path: OUT + '/play-' + id + '.png' });
      if (['plataforma', 'cosecha', 'memoria', 'bomba', 'paredones', 'crecida', 'aros', 'cuerda', 'pelotas'].indexOf(id) >= 0) await ev(pads[1], '#zone', 'pointerup');
      await sleep(id === 'cosecha' || id === 'memoria' ? 2600 : 600); await tv.screenshot({ path: OUT + '/play2-' + id + '.png' });
      if (id === only[0]) { // corte y reconexión en pleno juego
        await pads[2].reload(); if (ROOM) await pads[2].click('#c'); await pads[2].click('form .go'); await sleep(500);
        assert.strictEqual(await tv.evaluate(() => K.debug.players().filter(p => !p.bot && p.online).length), 3, 'vuelve al mismo lugar');
      }
      maxs = Math.max(maxs, await tv.evaluate(() => K.debug.size())); assert(maxs < 4000, 'el estado entra en la sala'); await tv.evaluate(() => { const g = K.debug.game(); g.end(); }); await tv.waitForFunction(() => K.debug.phase() === 'results', null, { timeout: 8000 }); await sleep(200);
      if (id === only[0]) await tv.screenshot({ path: OUT + '/results.png' });
      await tv.evaluate(() => K.debug.results(8)); await tv.waitForFunction(() => K.debug.phase() === 'podium', null, { timeout: 15000 }); await sleep(500); if (id === only[0]) await tv.screenshot({ path: OUT + '/podium.png' });
      await pads[0].click('[data-v="volver"]'); await sleep(400);
    }
    assert.deepStrictEqual(errs, []); console.log('OK', 'tamaño máx', maxs, ROOM ? 'room' : 'ws', only.join());
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
