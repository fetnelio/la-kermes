// Más pruebas olímpicas: natación, lanzamiento de disco, tiro al plato y arco.
K.register(class extends K.Track {
  static get info() { return { id: 'natacion', oly: 1, music: 'oly', title: 'Natación', rule: '50 metros libres. Si no respirás cuando toca, tragás agua.', how: 'Machacá NADAR. Cuando aparece ¡RESPIRÁ!, tocá RESPIRAR enseguida.', a: 'NADAR', b: 'RESPIRAR', len: 50, low: 1, q: 18, rec: { v: 14.8, n: 'Lalo' } }; }
  setup() { super.setup(); this.ps.forEach(p => { p.g.air = K.rnd(2, 3); p.g.ask = 0; p.g.choke = 0; p.g.lag = K.rnd(0.2, 0.5); }); }
  move(p, dt) {
    const m = p.g; m.choke = Math.max(0, m.choke - dt); m.air -= dt;
    if (m.choke) { p.in.ta = 0; if (p.bot) m.beat = 0.1; } else if (m.msg === '¡Glup!') m.msg = '';
    const x = m.X; if (p.bot && m.choke) { m.v *= Math.exp(-0.6 * dt); m.X += m.v * dt; } else this.mash(p, dt);
    m.X = x + (m.X - x) * 0.36; // en el agua se avanza bastante menos
    if (!m.ask && m.air <= 0) { m.ask = 0.0001; m.msg = '¡RESPIRÁ!'; m.lag = Math.random() < 0.08 ? 2 : K.rnd(0.2, 0.55); p.fx('tip'); K.sfx('beep'); }
    if (m.ask) {
      m.ask += dt; if (p.bot && m.ask > m.lag) p.in.tb = 1;
      if (p.in.tb) { m.ask = 0; m.air = K.rnd(2, 3.2); m.msg = ''; K.sfx('jump'); }
      else if (m.ask > 1) { m.ask = 0; m.air = K.rnd(2, 3) + 0.9; m.choke = 0.9; m.v *= 0.2; m.msg = '¡Glup!'; K.sfx('caught'); p.fx('fall'); }
    } else if (p.in.tb) m.v *= 0.8; // respirar de más también frena
  }
  camera() { const lead = Math.max.apply(null, this.ps.map(p => p.g.X)), c = Math.max(-2, Math.min(lead - 28, this.info.len - 40)); return this.ps.map(() => c); }
  lane(p, y, H, cam, t) {
    const m = p.g, S = 9, R = this.R, f = y + Math.round(H * 0.62), x = Math.max(12, (m.X - cam) * S), k = K.chars[p.char], len = this.info.len;
    R(K.C.turquesa, 0, y, 400, H); for (let i = 0; i < 44; i++) R(K.C.cielo, (((i * 53 - cam * S + Math.sin(t * 2 + i) * 4) % 420) + 420) % 420 - 10, y + 9 + (i * 17) % (H - 12), 8, 1);
    for (let i = -1; i < 52; i++) { const q = i * 8 - ((cam * S) % 8 + 8) % 8; R(Math.floor((q + cam * S) / 8) % 2 ? K.C.rojo : K.C.blanco, q, y + H - 4, 8, 3); }
    for (let d = 10; d < len; d += 10) this.T.push([String(d), (d - cam) * S, y + H - 9, 16, K.C.blanco, 'left']);
    [-4, len].forEach(d => { R(K.C.plata, (d - cam) * S, y, 4 * S, H); R(K.C.ultramar, (d - cam) * S + (d < 0 ? 4 * S - 3 : 0), y, 3, H); });
    if (m.res !== null) return this.man(Math.min(x, (len - cam) * S - 8), f + 14, p.char, 'win', t * 8);
    const s = Math.sin(m.ph * 1.2), up = m.ask || m.choke ? -4 : 0;
    R(K.C.blanco, x - 26, f + 1 + (s > 0 ? 1 : 0), 6, 2); R(k.d, x - 18, f, 14, 4); R(K.C.blanco, x - 12, f, 2, 4); R(k.c, x - 24, f + (s > 0 ? 0 : 2), 7, 2);
    R(k.c, x - 4, f - 5 + up, 9, 8); R(K.C.noche, x, f - 3 + up, 5, 2); R(K.C.blanco, x - 4, f - 6 + up, 9, 2);
    for (let i = 0; i < 9; i++) { const a = m.ph * 1.2; R(k.c, x - 4 + Math.cos(a) * i, f - 1 - Math.max(-3, Math.sin(a) * i), 2, 2); }
    if (m.choke) for (let i = 0; i < 4; i++) R(K.C.blanco, x + 6 + i * 3, f - 6 - (t * 30 + i * 7) % 14, 2, 2);
  }
});

K.register(class extends K.Field {
  static get info() { return { id: 'disco', oly: 1, music: 'oly', title: 'Lanzamiento de Disco', rule: 'Girá, girá, girá… y soltalo hacia la derecha. Si apuntás mal, a la red.', how: 'Hacé círculos rápidos con la palanca. Tocá LANZAR cuando apunte a la derecha.', b: 'LANZAR', stick: true, board: 0, k: 1, air: 1.7, q: 50, rec: { v: 66, n: 'Tito' } }; }
  reset(p) { super.reset(p); Object.assign(p.g, { w: 0, spin: 0, pa: null, th: 0, bw: K.rnd(17, 21), go: K.rnd(3, 4.5), err: K.rnd(-0.7, 0.7) }); }
  S() { return 7; }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt); const i = this.info;
    this.ps.forEach(p => {
      const m = p.g; m.w += dt;
      if (m.st === 'run') {
        if (p.bot) { const s = Math.min(1, m.w / 2.5) * m.bw; m.th += s * dt; p.in.x = Math.cos(m.th); p.in.y = Math.sin(m.th); if (m.w > m.go && Math.cos(m.th - m.err) > 0.98) p.in.tb = 1; }
        const l = Math.hypot(p.in.x, p.in.y);
        if (l > 0.45) { const a = Math.atan2(p.in.y, p.in.x); if (m.pa !== null) { let d = a - m.pa; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; m.acc = (m.acc || 0) + d; } m.pa = a; } else m.pa = null;
        // velocidad angular suavizada; alternar de sentido no suma
        m.spin += ((m.acc || 0) / dt - m.spin) * Math.min(1, dt * 3.2); m.acc = 0; m.v = Math.min(11, Math.abs(m.spin) / 2.1);
        if (m.v > 3 && Math.floor(m.w * m.v) !== m.tk) { m.tk = Math.floor(m.w * m.v); K.sfx('tick'); }
        if (p.in.tb && m.w > 0.4) {
          const e = m.pa === null ? Math.PI : Math.abs(m.pa); if (e > 1.05) return this.foul(p, '¡A la red!');
          m.st = 'fly'; m.w = 0; m.from = 0; m.ang = 40; m.dist = Math.max(2, Math.min(25, Math.abs(m.spin)) * 3.15 * Math.cos(e * 0.8)); m.T = 1 + m.dist / 45; K.sfx('dash');
        } else if (m.w > 10) this.foul(p, 'Tiempo');
      } else if (m.st === 'fly') {
        m.f = Math.min(1, m.w / m.T); if (m.f >= 1) { m.land = m.dist; m.st = 'done'; m.w = 0; m.v = 0; m.tries++; K.sfx('land'); this.mark(p, Math.round(m.dist * 100) / 100); m.msg = this.fmt(m.dist) + (this.qualifies(m.dist) ? ' ¡Clasificó!' : ''); if (this.qualifies(m.dist)) { p.fx('good'); K.sfx('crowd'); } }
      } else if (m.st === 'done' && m.w > 2 && m.tries < 2) this.reset(p);
    });
    if (this.ps.every(p => p.g.st === 'done' && p.g.tries >= 2 && p.g.w > 1.2)) this.end();
  }
  camera() { return this.ps.map(p => (p.g.st === 'run' ? -14 : Math.max(-14, this.at(p.g) - 34))); }
  lane(p, y, H, cam, t) {
    const m = p.g, S = 7, R = this.R, f = y + H - 6, x = -cam * S; R(K.C.pasto, 0, y, 400, H);
    for (let d = 10; d < 100; d += 10) { const q = (d - cam) * S; if (q > -30 && q < 410) { R(K.C.blanco, q, y, 1, H); this.T.push([String(d), q + 3, y + H - 5, 16, K.C.blanco, 'left']); } }
    R(K.C.lima, (this.info.q - cam) * S, y, 2, H); R(K.C.plata, x - 24, y + 4, 48, H - 7); R(K.C.plata, x - 24, y + H - 5, 48, 2);
    for (let i = 0; i < 7; i++) R(K.C.gris, x - 34, y + 2 + i * 6, 2, 3); R(K.C.marino, x - 35, y, 4, H - 3);
    const a = m.pa === null || m.pa === undefined ? 0 : m.pa, hold = m.st === 'run'; this.man(x, f, p.char, hold ? (m.v > 1 ? 'throw' : 'idle') : m.land === null ? 'idle' : 'throw', 0);
    if (hold) { const ok = Math.abs(a) < 1.05; for (let i = 8; i < 22; i++) R(ok ? K.C.lima : K.C.amarillo, x + Math.cos(a) * i * 1.3, f - 13 + Math.sin(a) * i * 0.7, 2, 2); R(K.C.blanco, x + Math.cos(a) * 28, f - 15 + Math.sin(a) * 15, 6, 4); R(K.C.rojo, x + Math.cos(a) * 28 + 1, f - 14 + Math.sin(a) * 15, 4, 2); }
    else if (m.land !== null || m.st === 'fly') { const q = m.st === 'fly' ? m.f : 1, jx = (this.at(m) - cam) * S, jy = f - 14 * (1 - q) - Math.sin(q * Math.PI) * (H - 20); R('rgba(0,0,0,.3)', jx - 4, f, 8, 2); R(K.C.blanco, jx - 5, jy - 2, 10, 3); R(K.C.rojo, jx - 3, jy - 1, 6, 1); }
  }
  view(p) { const v = super.view(p); v.s = 1; v.a = ''; return v; }
});

// Tiro: una columna por persona en vez de carriles.
K.Range = class extends K.Olympic {
  fmt(v) { return v === null ? '—' : v + ' pts'; }
  camera() { return this.ps.map(() => 0); }
  rankKey(p) { return p.g.pts; }
  hudScore(p) { return p.g.pts + ' pts'; }
  finish() { this.ps.forEach(p => this.mark(p, p.g.pts)); this.end(); }
  disc(x, y, r, c) { for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); this.R(c, x - w, y + i, w * 2 + 1, 1); } }
  board(q, t) {
    const n = this.ps.length, W = 400 / n, y = 75, H = 150;
    this.ps.forEach((p, i) => {
      const x = i * W; q.save(); q.beginPath(); q.rect(x, y, W, H); q.clip(); this.column(p, x, y, W, H, t); q.restore(); if (i) this.R(K.C.blanco, x - 1, y, 2, H);
      this.R(K.C.noche, x, y + H - 13, W, 13); this.T.push([p.name.toUpperCase().slice(0, n > 3 ? 7 : 10), x + 4, y + H - 6, 24, K.chars[p.char].c === K.C.marino ? K.C.cielo : K.chars[p.char].c, 'left']); this.T.push([String(p.g.pts), x + W - 4, y + H - 6, 32, K.C.blanco, 'right']);
      if (p.g.msg) this.T.push([p.g.msg.toUpperCase(), x + W / 2, y + 12, 32, K.C.amarillo, 'center', K.C.noche]);
    });
  }
};
K.register(class extends K.Range {
  static get info() { return { id: 'platos', oly: 1, music: 'oly', title: 'Tiro al Plato', rule: 'Los platos salen a izquierda y derecha. Disparale cuando cruza la mira.', how: 'IZQ dispara a la mira izquierda, DER a la derecha. Más centrado, más puntos.', a: 'IZQ', b: 'DER', row: 1, q: 150, rec: { v: 280, n: 'Pocha' } }; }
  setup() { super.setup(); this.list = []; let t = 1; for (let i = 0; i < 26; i++) { const T = Math.max(0.85, 1.6 - i * 0.03), s = Math.random() < 0.5 ? 0 : 1; this.list.push({ t, T, s, h: K.rnd(-0.12, 0.12) }); if (i > 8 && Math.random() < 0.3) this.list.push({ t: t + 0.05, T, s: 1 - s, h: K.rnd(-0.12, 0.12) }); t += Math.max(0.6, 1.25 - i * 0.028); } this.last = t + 1.6; this.ps.forEach(p => Object.assign(p.g, { pts: 0, hit: {}, cd: [0, 0], w: 0, plan: this.list.map(() => (Math.random() < 0.18 ? 9 : K.rnd(-0.16, 0.16))) })); }
  // fracción del vuelo; la mira está en 0,55
  f(c, lag) { return (this.el - lag - c.t) / c.T; }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt);
    this.ps.forEach(p => {
      const m = p.g; m.cd = m.cd.map(c => Math.max(0, c - dt)); m.w = Math.max(0, m.w - dt); if (!m.w) m.msg = '';
      if (p.bot) this.list.forEach((c, i) => { const f = this.f(c, 0); if (!m.hit[i] && f > 0.55 + m.plan[i] && f < 0.75 + m.plan[i] && !m.cd[c.s]) p.in[c.s ? 'tb' : 'ta'] = 1; });
      [p.in.ta, p.in.tb].forEach((x, s) => {
        if (!x || m.cd[s]) return; m.cd[s] = 0.3; K.sfx('shot'); let b = -1, d = 0.17; const lag = p.bot ? 0 : 0.07; // se descuenta la demora del celu
        this.list.forEach((c, i) => { const e = Math.abs(this.f(c, lag) - 0.55); if (c.s === s && !m.hit[i] && e < d) { d = e; b = i; } });
        if (b >= 0) { const v = 10 - Math.floor(d / 0.17 * 6); m.hit[b] = this.el; m.pts += v; m.run = (m.run || 0) + 1; m.msg = v === 10 ? '¡Perfecto!' : '+' + v; m.w = 0.6; K.sfx('land'); if (v === 10) p.fx('good'); if (m.run % 10 === 0) { m.pts += 10; m.msg = '¡Racha! +10'; m.w = 1; } } else { m.run = 0; m.msg = '¡Fallo!'; m.w = 0.4; }
      });
    });
    if (this.el > this.last) this.finish();
  }
  column(p, x, y, W, H, t) {
    const m = p.g, R = this.R, cx = x + W / 2, sx = Math.min(34, W * 0.26); R(K.C.cielo, x, y, W, H); R(K.C.verde, x, y + 108, W, 60); for (let i = 0; i < 9; i++) R(K.C.bosque, x + i * W / 8 - 5, y + 100 + i % 3 * 3, 12, 10); this.disc(cx, y + 136, 15, K.C.bosque);
    [0, 1].forEach(s => { const bx = cx + (s ? sx : -sx), by = y + 52, c = m.cd[s] > 0.18 ? K.C.blanco : s ? K.C.azul : K.C.rojo; [[-14, -14, 8, 2], [-14, -14, 2, 8], [6, -14, 8, 2], [12, -14, 2, 8], [-14, 12, 8, 2], [-14, 6, 2, 8], [6, 12, 8, 2], [12, 6, 2, 8]].forEach(r => R(c, bx + r[0], by + r[1], r[2], r[3])); R(c, bx - 1, by - 1, 2, 2); });
    this.list.forEach((c, i) => { const f = this.f(c, 0); if (f < 0 || f > 1.1) return; const s = c.s ? 1 : -1, px = cx + s * sx * (f / 0.55), py = y + 115 - 63 * (f / 0.55) * (1.45 - 0.45 * f / 0.55) + (f - 0.55) * (f - 0.55) * 60; if (m.hit[i]) { const e = (this.el - m.hit[i]) * 60; if (e < 24) for (let k = 0; k < 7; k++) R(K.C.naranja, px + Math.cos(k * 0.9) * e, py + Math.sin(k * 0.9) * e + e * e * 0.02, 3, 2); return; } R(K.C.ladrillo, px - 5, py, 11, 3); R(K.C.naranja, px - 4, py - 2, 9, 3); });
    this.man(cx, y + 134, p.char, 'aim', 0);
  }
});
K.register(class extends K.Range {
  static get info() { return { id: 'arco', oly: 1, music: 'oly', title: 'Tiro con Arco', rule: 'Cinco flechas. Mirá el viento: te corre el tiro.', how: 'Palanca para apuntar. Mantené TENSAR para afirmar el pulso y soltá. No tardes: tiembla.', a: 'TENSAR', stick: true, q: 32, rec: { v: 46, n: 'Chola' } }; }
  setup() { super.setup(); this.N = 5; this.wind = []; for (let i = 0; i < 5; i++) this.wind.push(Math.round(K.rnd(-5, 5))); this.ps.forEach(p => { p.g.pts = 0; p.g.shots = []; this.nock(p); }); }
  nock(p) { Object.assign(p.g, { st: 'aim', w: 0, h: 0, x: K.rnd(-0.9, 0.9), y: K.rnd(-0.7, 0.9), msg: '', ex: K.rnd(-0.32, 0.32), ey: K.rnd(-0.32, 0.32), rel: K.rnd(0.5, 1.2) }); }
  sway(p) { const m = p.g, a = m.h ? (m.h < 1.5 ? 0.13 - m.h * 0.06 : 0.04 + (m.h - 1.5) * 0.22) : 0.13, t = this.el * 2.3 + m.i * 9; return [Math.sin(t * 1.3) * a, Math.cos(t) * a]; }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt);
    this.ps.forEach(p => {
      const m = p.g, k = m.shots.length; m.w += dt; if (k >= this.N && m.st !== 'show') return;
      if (m.st === 'aim') {
        if (p.bot) { const tx = -this.wind[k] * 0.09 + m.ex, dx = tx - m.x, dy = m.ey - m.y, l = Math.hypot(dx, dy); p.in.x = K.clamp(dx * 3, -1, 1); p.in.y = K.clamp(dy * 3, -1, 1); p.in.a = l < 0.12 && m.w > 1 ? true : p.in.a; if (m.h > m.rel) p.in.a = false; }
        const s = m.h ? 0.55 : 1.15; m.x = K.clamp(m.x + p.in.x * s * dt, -1.4, 1.4); m.y = K.clamp(m.y + p.in.y * s * dt, -1.4, 1.4);
        const had = m.h; if (p.in.a) { if (!m.h) K.sfx('tick'); m.h += dt; }
        if ((had && !p.in.a) || m.h > 3.2 || m.w > 11) {
          const q = this.sway(p), weak = m.h < 0.3 ? 0.5 : 0; m.ix = m.x + q[0] + this.wind[k] * 0.09; m.iy = m.y + q[1] + weak; m.st = 'fly'; m.w = 0; m.h = 0; K.sfx('dash');
        }
      } else if (m.st === 'fly' && m.w > 0.4) { const v = Math.max(0, 10 - Math.floor(Math.hypot(m.ix, m.iy) * 10)); m.shots.push([m.ix, m.iy, v]); m.pts += v; m.msg = v === 10 ? '¡Diez!' : v ? '+' + v : 'Afuera'; m.st = 'show'; m.w = 0; K.sfx(v ? 'land' : 'none'); if (v > 8) { p.fx('good'); K.sfx('crowd'); } }
      else if (m.st === 'show' && m.w > 1.2) { if (m.shots.length < this.N) { this.nock(p); p.in.a = p.bot ? false : p.in.a; } else m.st = 'end'; }
    });
    if (this.ps.every(p => p.g.st === 'end')) this.finish();
  }
  column(p, x, y, W, H, t) {
    const m = p.g, R = this.R, cx = Math.round(x + W / 2), cy = y + 66, r = 38; R(K.C.cielo, x, y, W, 50); R(K.C.pasto, x, y + 50, W, H); R(K.C.marron, cx - 24, cy + 20, 5, 44); R(K.C.marron, cx + 20, cy + 20, 5, 44);
    [[K.C.blanco, 1], [K.C.noche, 0.8], [K.C.azul, 0.6], [K.C.rojo, 0.4], [K.C.amarillo, 0.2], [K.C.crema, 0.1]].forEach(c => this.disc(cx, cy, Math.round(r * c[1]), c[0])); this.R(K.C.gris, cx - r, cy, 1, 1);
    const arrow = (a, b) => { R(K.C.noche, cx + a * r - 1, cy + b * r - 1, 3, 3); R(K.C.blanco, cx + a * r + 2, cy + b * r - 3, 4, 2); R(K.C.lima, cx + a * r, cy + b * r, 1, 1); }; m.shots.forEach(s => arrow(s[0], s[1]));
    const k = Math.min(m.shots.length, this.N - 1), wd = this.wind[m.st === 'show' ? Math.max(0, m.shots.length - 1) : k]; this.T.push(['VIENTO ' + (wd < 0 ? '<<' : wd > 0 ? '>>' : '') + ' ' + Math.abs(wd), cx, y + H - 21, 24, K.C.blanco, 'center', K.C.noche]);
    if (m.st === 'aim' && this.state !== 'FINISHED') { const s = this.sway(p), a = cx + (m.x + s[0]) * r, b = cy + (m.y + s[1]) * r, g = m.h ? 5 : 9, c = m.h > 1.5 ? K.C.rosa : m.h ? K.C.lima : K.C.blanco; [[a - g - 5, b, 6, 2], [a + g, b, 6, 2], [a, b - g - 5, 2, 6], [a, b + g, 2, 6], [a, b, 2, 2]].forEach(r => { R(K.C.noche, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2); }); [[a - g - 5, b, 6, 2], [a + g, b, 6, 2], [a, b - g - 5, 2, 6], [a, b + g, 2, 6], [a, b, 2, 2]].forEach(r => R(c, r[0], r[1], r[2], r[3])); }
    if (m.st === 'fly') { const f = m.w / 0.4, e = 12 * (1 - f) + 2; R(K.C.blanco, cx + m.ix * r * f - e / 2, cy + 60 + (m.iy * r - 60) * f - e / 2, e, e); }
    for (let i = 0; i < this.N; i++) R(i < this.N - m.shots.length ? K.C.amarillo : K.C.bosque, x + 5 + i * 5, y + 5, 2, 10);
  }
  view(p) { const v = super.view(p); v.s = 1; return v; }
});
