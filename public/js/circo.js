// El Circo: homenaje a los arcades circenses de los 80, con arte y música propios.
// Carrera hacia la meta por carriles; el golpe no elimina, hace perder tiempo.
K.Circus = class extends K.Olympic {
  static get T0() { return 53; }
  begin() { K.sfx('go'); }
  camera() { return this.ps.map(p => Math.max(-4, Math.min(p.g.X - 11, this.info.len - 40))); }
  hurt(p, back, msg) { const m = p.g; m.stun = 1; m.msg = msg; m.X = Math.max(0, m.X - back); m.z = 0; m.vz = 0; m.v = 0; m.safe = 1.8; K.sfx('caught'); p.fx('fall'); }
  hop(p, dt, v, grav) { const m = p.g; if (p.in.ta && !m.z) { m.vz = v; m.z = 0.01; K.sfx('jump'); } if (m.z) { m.vz -= grav * dt; m.z = Math.max(0, m.z + m.vz * dt); } }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt);
    this.ps.forEach(p => {
      const m = p.g; if (m.res !== null) return; m.safe = Math.max(0, (m.safe || 0) - dt);
      if (m.stun) { m.stun = Math.max(0, m.stun - dt); if (!m.stun) { m.msg = ''; this.back(p); } return; }
      this.play(p, dt);
      if (m.X >= this.info.len && !m.z) { m.X = this.info.len; this.mark(p, this.el); m.v = 0; m.msg = this.qualifies(this.el) ? '¡Bravo!' : ''; if (!this.first) { this.first = this.el; K.sfx('crowd'); } p.fx('good'); }
    });
    if (this.ps.every(p => p.g.res !== null) || (this.first && this.el - this.first > 9) || this.el > 60) this.end();
  }
  back() {}
  note(p) { return p.g.res === null ? 'llegó al ' + Math.floor(p.g.X / this.info.len * 100) + '%' : super.note(p); }
  view(p) { const v = super.view(p); v.s = this.info.stick ? 1 : 0; return v; }
  stands(t, cam) {
    const R = this.R; for (let i = 0; i < 26; i++) { const x = ((i * 16 - cam[0] * 2) % 416 + 416) % 416 - 16; R(i % 2 ? K.C.rojo : K.C.crema, x, 36, 16, 12); R(i % 2 ? K.C.rojo : K.C.crema, x + 2, 48, 12, 2); R(i % 2 ? K.C.rojo : K.C.crema, x + 5, 50, 6, 1); }
    for (let i = 0; i < 40; i++) R((i + Math.floor(t * 5)) % 3 ? K.C.amarillo : K.C.blanco, i * 10 + 3, 34, 3, 2);
  }
  ring(p, y, H, cam, S, floor) { const R = this.R; R(K.C.violeta, 0, y, 400, H); for (let i = 0; i < 24; i++) { const x = ((i * 19 - cam * S * 0.4) % 440 + 440) % 440 - 20; R(K.C.morado, x, y, 6, H); } if (floor) { R(K.C.cuero, 0, y + H - floor, 400, floor); R(K.C.piel, 0, y + H - floor, 400, 1); }
    for (let d = 10; d < this.info.len; d += 10) this.T.push([String(this.info.len - d), (d - cam) * S, y + H - 4, 16, K.C.crema, 'center']);
    const g = (this.info.len - cam) * S; R(K.C.amarillo, g + 6, y + H - 14, 26, 14); R(K.C.rojo, g + 6, y + H - 14, 26, 3); this.T.push(['META', g + 19, y + H - 6, 16, K.C.violeta, 'center']); }
};
K.register(class extends K.Circus {
  static get info() { return { id: 'aros', circ: 1, music: 'circo', title: 'Aros de Fuego', rule: 'A lomo de león: atravesá los aros y saltá los braseros sin quemarte.', how: 'Palanca a la derecha: más rápido. A la izquierda: frenás. SALTAR en el momento justo.', a: 'SALTAR', stick: true, len: 90, low: 1, q: 22, rec: { v: 14, n: 'Beto' } }; }
  setup() { super.setup(); this.ob = []; let x = 13; while (x < 83) { const hoop = Math.random() < 0.6; this.ob.push({ x: hoop ? x * 1.16 : x, hoop }); x += K.rnd(7.5, 11); } this.ps.forEach(p => { p.g.off = K.rnd(1.4, 3.2); p.g.k = {}; }); }
  ox(o) { return o.hoop ? o.x - this.el * 1.1 : o.x; }
  play(p, dt) {
    const m = p.g; if (p.bot) { p.in.x = m.cruise || (m.cruise = K.rnd(0.55, 0.85)); this.ob.forEach((o, i) => { const d = this.ox(o) - m.X; if (d > 0 && d < m.off && !m.z && !m.k[i]) { m.k[i] = 1; m.off = Math.random() < 0.14 ? 0.3 : K.rnd(1.4, 3.2); p.in.ta = 1; } }); }
    const px = m.X; if (!m.z) m.v += (4.6 + p.in.x * 2.9 - m.v) * Math.min(1, dt * 6); m.X += m.v * dt; m.ph += m.v * dt * 1.5; this.hop(p, dt, 6.2, 16);
    if (m.safe) return; this.ob.forEach(o => { const x = this.ox(o); if (o.last === undefined) o.last = {}; const d = m.X - x, l = o.last[p.pid]; o.last[p.pid] = d; if (l === undefined || l > 0 || d < 0) return; if (o.hoop ? m.z < 0.8 : m.z < 0.3) this.hurt(p, 2.5, '¡Quema!'); });
  }
  lane(p, y, H, cam, t) {
    const S = 8, R = this.R, m = p.g, f = y + H - 9; this.ring(p, y, H, cam, S, 9);
    const fire = (x, b) => { for (let i = 0; i < 3; i++) { const h = 3 + (Math.floor(t * 12 + i * 3 + x) % 3) * 2; R(i % 2 ? K.C.amarillo : K.C.naranja, x - 4 + i * 3, b - h, 3, h); } };
    const hoops = front => this.ob.forEach(o => { const x = Math.round((this.ox(o) - cam) * S); if (x < -20 || x > 420) return; if (!o.hoop) { if (front) { R(K.C.marron, x - 5, f - 5, 11, 6); R(K.C.amarillo, x - 5, f - 4, 11, 1); fire(x + 1, f - 5); } return; } const cy = f - 21, r = 13; for (let a = 0; a < 28; a++) { const c = Math.cos(a / 28 * 6.283), s = Math.sin(a / 28 * 6.283); if ((c > 0) !== front) continue; R((a + Math.floor(t * 10)) % 3 ? K.C.naranja : K.C.amarillo, x + c * 6 - 1, cy + s * r - 1, 3, 3); } if (front) R(K.C.gris, x, cy + r, 2, 21 - r); });
    hoops(false); const x = (m.X - cam) * S, z = m.z * 10, b = f - z, s = Math.sin(m.ph * 2) * 3, burn = m.stun, c = burn ? K.C.cafe : K.C.mostaza;
    if (!(m.safe && !m.stun && Math.sin(t * 40) > 0)) { R('rgba(0,0,0,.35)', x - 11, f, 22, 2); [[-9, s], [-5, -s], [5, s], [8, -s]].forEach(l => R(c, x + l[0] + (z ? Math.sign(l[0]) * 3 : l[1] * 0.6), b - 5, 3, 5)); R(c, x - 11, b - 11, 21, 7); R(c, x - 15, b - 13 + s * 0.4, 4, 2); R(K.C.marron, x - 17, b - 14 + s * 0.4, 3, 3); this.man(x - 2, b - 1, p.char, 'ride', 0); R(burn ? K.C.noche : K.C.marron, x + 6, b - 16, 9, 12); R(c, x + 9, b - 14, 8, 8); R(K.C.noche, x + 13, b - 12, 2, 2); R(K.C.blanco, x + 15, b - 9, 3, 2); }
    hoops(true);
  }
});
K.register(class extends K.Circus {
  static get info() { return { id: 'cuerda', circ: 1, music: 'circo', title: 'Cuerda Floja', rule: 'Mantené el equilibrio y saltá los monos. Cuanto más derecho, más rápido.', how: 'Palanca al lado contrario del que te caés. SALTAR a los monos.', a: 'SALTAR', stick: true, len: 60, low: 1, q: 26, rec: { v: 18, n: 'Pocha' } }; }
  setup() { super.setup(); this.mk = []; let x = 14; while (x < 130) { this.mk.push({ x, v: Math.random() < 0.25 ? 3.4 : 1.6 }); x += K.rnd(9, 14); } this.ps.forEach(p => Object.assign(p.g, { tilt: K.rnd(-0.1, 0.1), om: 0, lag: K.rnd(0.12, 0.3), off: K.rnd(1.1, 1.9), k: {} })); }
  back(p) { p.g.tilt = 0; p.g.om = 0; }
  play(p, dt) {
    const m = p.g, gust = Math.sin(this.el * 1.7 + 1) * 0.9 + Math.sin(this.el * 0.63) * 0.8;
    if (p.bot) { m.think = (m.think || 0) - dt; if (m.think < 0) { m.think = m.lag; p.in.x = K.clamp(-(m.tilt * 2.6 + m.om * 0.9) + K.rnd(-0.5, 0.5), -1, 1); } this.mk.forEach((o, i) => { const d = o.x - o.v * this.el - m.X; if (d > 0 && d < m.off && !m.z && !m.k[i]) { m.k[i] = 1; m.off = Math.random() < 0.08 ? 0.05 : K.rnd(1.2, 2); p.in.ta = 1; } }); }
    m.om += (m.tilt * 3 + gust + p.in.x * 5.5) * dt; m.om *= Math.exp(-1.6 * dt); m.tilt += m.om * dt;
    m.v = 4.2 * (1 - 0.65 * Math.min(1, Math.abs(m.tilt))); m.X += m.v * dt; m.ph += m.v * dt * 2; this.hop(p, dt, 5.8, 17);
    if (Math.abs(m.tilt) > 1) { this.hurt(p, 1, '¡A la red!'); m.down = 1; return; } m.down = 0;
    if (!m.safe && m.z < 0.35 && this.mk.some(o => Math.abs(o.x - o.v * this.el - m.X) < 0.45)) this.hurt(p, 2, '¡Mono!');
  }
  lane(p, y, H, cam, t) {
    const S = 8, R = this.R, m = p.g, f = y + H - 11; this.ring(p, y, H, cam, S, 0); R(K.C.crema, 0, f + 1, 400, 2); for (let i = 0; i < 50; i++) R(K.C.azul, i * 8, y + H - 4 + (i % 2), 6, 1);
    this.mk.forEach(o => { const x = (o.x - o.v * this.el - cam) * S, c = o.v > 2 ? K.C.cielo : K.C.marron; if (x < -10 || x > 410) return; const s = Math.sin(t * 14 + o.x) * 2; R(c, x - 4, f - 8, 9, 7); R(c, x - 6, f - 12, 7, 6); R(K.C.piel, x - 6, f - 10, 4, 3); R(K.C.noche, x - 5, f - 11, 1, 1); R(c, x - 3 + s, f - 1, 2, 2); R(c, x + 3 - s, f - 1, 2, 2); R(c, x + 5, f - 11, 2, 5); });
    const x = (m.X - cam) * S, fall = m.stun && m.down ? 1 - m.stun : 0, z = m.z * 9, b = f - z + fall * 10; if (m.safe && !m.stun && Math.sin(t * 40) > 0) return;
    const a = m.tilt; this.man(x + a * 4, b, p.char, m.stun ? 'jump' : 'run', m.ph); for (let i = -15; i <= 15; i++) R(Math.abs(a) > 0.65 ? K.C.rojo : K.C.amarillo, x + a * 4 + i, b - 13 + i * a * 0.55, 1, 2); this.R(K.C.noche, 160, y + 3, 80, 5); R(K.C.lima, 192, y + 4, 16, 3); R(K.C.blanco, 199 + K.clamp(a, -1, 1) * 37, y + 2, 3, 7);
  }
});
K.register(class extends K.Circus {
  static get info() { return { id: 'pelotas', circ: 1, music: 'circo', title: 'Pelotas Locas', rule: 'Saltá de pelota en pelota sin tocar el piso.', how: 'Palanca para hacer rodar tu pelota. SALTAR hacia la próxima: la palanca también dirige el salto.', a: 'SALTAR', stick: true, len: 60, low: 1, q: 24, rec: { v: 16, n: 'Lalo' } }; }
  setup() { super.setup(); let x = 0, b = []; while (x < 150) { x += K.rnd(5.2, 7.5); b.push([x, K.rnd(0.9, 2)]); } this.ps.forEach(p => { p.g.b = b.map(q => ({ x: q[0], v: q[1] })); p.g.own = { x: 0, v: 0 }; p.g.j = K.rnd(0, 0.5); }); }
  back(p) { const m = p.g; m.own = { x: m.X, v: 0 }; m.b = m.b.filter(o => o.x < m.X - 3 || o.x > m.X + 4); }
  play(p, dt) {
    const m = p.g; m.b.forEach(o => { o.x -= o.v * dt; }); const nx = m.b.filter(o => o.x > m.X + 0.3).sort((a, b) => a.x - b.x)[0];
    for (let i = 1; i < m.b.length; i++) if (m.b[i].x - m.b[i - 1].x < 2.6) m.b[i].x = m.b[i - 1].x + 2.6; // que no se encimen
    const T = 0.8, reach = d => (d / T - 4.6) / 3; // palanca necesaria para caer en d
    if (p.bot && nx) { const d = nx.x - nx.v * T - m.X; if (!m.z) { p.in.x = 0.5; if (reach(d) < 0.75 && reach(d) > -0.95) { m.wait = (m.wait || m.j) - dt; if (m.wait <= 0) { p.in.ta = 1; m.wait = 0; m.j = K.rnd(0, 0.3); m.e = Math.random() < 0.1 ? 1.5 : K.rnd(-0.6, 0.6); } } } if (m.z || p.in.ta) p.in.x = K.clamp(reach(d + (m.e || 0)), -1, 1); if (m.z) { const rest = Math.max(0.05, (m.vz + Math.sqrt(m.vz * m.vz + 2 * 15 * m.z)) / 15); p.in.x = K.clamp(((nx.x - nx.v * rest + (m.e || 0) - m.X) / rest - 4.6) / 3, -1, 1); } }
    const was = m.z; if (!m.z) { m.v = 1.6 + p.in.x * 1.9; m.own.x += m.v * dt; m.X = m.own.x; m.ph += m.v * dt * 3; } else { m.v += (4.6 + p.in.x * 3 - m.v) * Math.min(1, dt * 14); m.X += m.v * dt; }
    if (p.in.ta && !m.z) { m.b.push({ x: m.own.x, v: 0.4 }); m.b.sort((a, b) => a.x - b.x); m.own = null; }
    this.hop(p, dt, 6, 15);
    if (was && !m.z) { const o = m.b.filter(q => Math.abs(q.x - m.X) < 1.25).sort((a, b) => Math.abs(a.x - m.X) - Math.abs(b.x - m.X))[0]; if (o) { m.b.splice(m.b.indexOf(o), 1); m.own = { x: o.x, v: 0 }; m.X = o.x; K.sfx('land'); } else if (m.X < this.info.len) { this.hurt(p, 2, '¡Al piso!'); m.own = { x: m.X, v: 0 }; } else m.own = { x: m.X, v: 0 }; }
    else if (!m.z && !m.safe && m.own && m.b.some(q => Math.abs(q.x - m.own.x) < 1.9 && q.x > m.own.x)) this.hurt(p, 2, '¡Choque!');
  }
  lane(p, y, H, cam, t) {
    const S = 8, R = this.R, m = p.g, f = y + H - 6; this.ring(p, y, H, cam, S, 6);
    const ball = (x, i) => { const q = Math.round((x - cam) * S), c = [K.C.rojo, K.C.azul, K.C.verde, K.C.lila][i % 4]; if (q < -10 || q > 410) return; for (let k = -6; k <= 6; k++) { const w = Math.round(Math.sqrt(42 - k * k)); R(c, q - w, f - 6 + k, w * 2, 1); } R(K.C.blanco, q + Math.cos(x * 1.2) * 4 - 1, f - 7 + Math.sin(x * 1.2) * 4, 3, 3); };
    m.b.forEach((o, i) => ball(o.x, Math.round(o.v * 40))); if (m.own && m.res === null) ball(m.own.x, 1); if (m.safe && !m.stun && Math.sin(t * 40) > 0) return;
    this.man((m.X - cam) * S, m.stun ? f : m.res !== null ? f - 8 : f - 12 - m.z * 7, p.char, m.stun ? 'sit' : m.res !== null ? 'win' : m.z ? 'jump' : 'run', m.res !== null ? t * 8 : m.ph);
  }
});
K.register(class extends K.Circus {
  static get info() { return { id: 'trapecio', circ: 1, music: 'circo', title: 'Trapecio', rule: 'Soltate en el momento justo y agarrá el siguiente. Si errás, hay red.', how: 'Un solo botón: SOLTAR. Fijate dónde está el próximo trapecio.', a: 'SOLTAR', len: 56, low: 1, q: 24, rec: { v: 13, n: 'Chola' } }; }
  // trapecios cada 7 m; péndulo de largo L; y hacia arriba, con el pivote en 0
  setup() { super.setup(); this.D = 7; this.L = 3.6; this.w = 2.3; this.A = 1.05; this.off = []; this.off.push(K.rnd(0, 6.28));
    // cada par queda con entre 10% y 35% del vaivén como momento válido para soltarse
    for (let i = 1; i < 9; i++) { let n = 0; do { this.off[i] = K.rnd(0, 6.28); n = 0; if (i < 8) for (let k = 0; k < 40; k++) { const t = k / 40 * 6.283 / this.w; if (this.catches(this.launch(i - 1, t), i, t)) n++; } } while (i < 8 && (n < 4 || n > 14)); }
    this.ps.forEach(p => Object.assign(p.g, { on: 0, fx: 0, fy: 0, vx: 0, vy: 0, miss: false, plan: 0, hang: 0 })); }
  th(i, t) { return this.A * Math.sin(this.w * t + this.off[i]); }
  bar(i, t) { const a = this.th(i, t); return [i * this.D + this.L * Math.sin(a), -this.L * Math.cos(a)]; }
  launch(i, t) { const a = this.th(i, t), da = this.A * this.w * Math.cos(this.w * t + this.off[i]), b = this.bar(i, t); return { x: b[0], y: b[1], vx: this.L * da * Math.cos(a) * 1.15, vy: this.L * da * Math.sin(a) + 2.4 }; }
  catches(s, i, t) { for (let k = 1; k < 90; k++) { const d = k / 60, x = s.x + s.vx * d, y = s.y + s.vy * d - 5 * d * d; if (y < -7) return false; if (i >= 8) { if (x > 56) return true; continue; } if (d > 0.12 && Math.hypot(x - this.bar(i, t + d)[0], y - this.bar(i, t + d)[1]) < 0.85) return true; } return false; }
  back(p) { const m = p.g; m.fly = false; m.miss = false; m.hang = 0; }
  play(p, dt) {
    const m = p.g, t = this.el; m.hang += dt;
    if (!m.fly) {
      const b = this.bar(m.on, t); m.X = Math.max(0, b[0]); m.y = b[1]; m.v = 5;
      if (p.bot && m.hang > 0.3) { if (this.catches(this.launch(m.on, t), m.on + 1, t)) { m.plan += dt; if (m.plan > K.rnd(0.02, 0.5)) p.in.ta = 1; } else if (Math.random() < dt * 0.05) p.in.ta = 1; }
      if (p.in.ta && m.hang > 0.15) { const s = this.launch(m.on, t); Object.assign(m, { fly: true, fx: s.x, y: s.y, vx: s.vx, vy: s.vy, hang: 0, plan: 0 }); K.sfx('jump'); }
    } else {
      m.fx += m.vx * dt; m.vy -= 10 * dt; m.y += m.vy * dt; m.X = Math.max(0, m.fx);
      if (m.hang > 0.12) for (let i = Math.max(0, m.on - 1); i < Math.min(8, m.on + 3); i++) { const b = this.bar(i, t); if ((i !== m.on || m.hang > 0.5) && Math.hypot(m.fx - b[0], m.y - b[1]) < 1.15) { m.on = i; m.fly = false; m.hang = 0; K.sfx('land'); p.fx('good'); return; } }
      if (m.y < -7.6) { if (m.fx > 55) { m.X = 56; m.z = 0; return; } this.hurt(p, 0, '¡A la red!'); m.stun = 1.1; }
    }
  }
  camera() { return this.ps.map(p => Math.max(-6, Math.min((p.g.fly ? p.g.X : p.g.on * this.D) - 14, this.info.len - 40))); }
  lane(p, y, H, cam, t) {
    const S = 9, V = Math.min(4.2, H / 10), R = this.R, m = p.g, q = this.q, T = y + 1; this.ring(p, y, H, cam, S, 0); const e = this.state === 'ACTIVE_GAMEPLAY' || this.state === 'FINISHED' ? this.el : 0, tt = this.state === 'FINISHED' ? this.endEl || 0 : e; if (this.state === 'ACTIVE_GAMEPLAY') this.endEl = this.el;
    for (let i = 0; i < 60; i++) R(i % 2 ? K.C.azul : K.C.cielo, i * 7, y + H - 5 + i % 2, 6, 1);
    for (let i = 0; i < 8; i++) { const b = this.bar(i, tt), x0 = (i * this.D - cam) * S, x1 = (b[0] - cam) * S, y1 = T - b[1] * V; if (x0 < -40 || x0 > 440) continue; q.strokeStyle = K.C.crema; q.lineWidth = 1; q.beginPath(); q.moveTo(x0 - 4, T); q.lineTo(x1 - 4, y1); q.moveTo(x0 + 4, T); q.lineTo(x1 + 4, y1); q.stroke(); R(K.C.amarillo, x1 - 6, y1 - 1, 12, 2); }
    const x = ((m.fly || m.res !== null ? m.X : this.bar(m.on, tt)[0]) - cam) * S, yy = T - (m.fly ? m.y : this.bar(m.on, tt)[1]) * V;
    if (m.res !== null) this.man(x + 18, y + H - 14, p.char, 'win', t * 8); else this.man(x, m.stun ? y + H - 5 : yy + (m.fly ? 20 : 25), p.char, m.stun ? 'sit' : m.fly ? 'jump' : 'hang', t * 6);
  }
});
