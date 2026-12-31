// Olimpíadas: homenaje a los arcades de atletismo de los 80, con arte y música propios.
// Se pinta en 400x225 y se amplía x4 sin suavizar; los textos van arriba, con letra de píxeles.
//   A = CORRER (machacar), B = ACCIÓN (saltar, o sostener para el ángulo)
K.records = {
  get() { try { return JSON.parse(localStorage.getItem('kermes-records')) || {}; } catch (e) { return {}; } },
  set(r) { try { localStorage.setItem('kermes-records', JSON.stringify(r)); } catch (e) {} }
};
K.Olympic = class extends K.BaseMinigame {
  static get T0() { return 75; } // dónde terminan la tribuna y el marcador
  setup() {
    const i = this.info; this.first = 0;
    const r = K.records.get()[i.id]; this.rec = r && typeof r.v === 'number' ? { v: r.v, n: String(r.n) } : i.rec;
    this.ps.forEach(p => Object.assign(p.g, { X: 0, v: 0, ph: 0, z: 0, vz: 0, res: null, tries: 0, st: 'run', w: 0, beat: K.rnd(0, 0.1), pace: K.rnd(0.105, 0.14), msg: '' }));
  }
  begin() { K.sfx('gun'); K.sfx('crowd'); }
  better(a, b) { return b === null || b === undefined || (this.info.low ? a < b : a > b); }
  fmt(v) { return v === null ? '—' : v.toFixed(2) + (this.info.low ? ' s' : ' m'); }
  // Cada toque empuja; sin toques se frena. 8 por segundo da ~9 m/s, 12 da ~10,4.
  mash(p, dt) {
    const m = p.g;
    if (p.bot) { m.beat -= dt; if (m.beat <= 0) { m.beat += m.pace * K.rnd(0.85, 1.15); p.in.ta = 1; } }
    for (let i = 0; i < Math.min(3, p.in.ta); i++) { m.v += 2 * (1 - m.v / 14); m.step = !m.step; if (!p.bot) K.sfx('step'); }
    m.v *= Math.exp(-0.6 * dt); m.X += m.v * dt; m.ph += m.v * dt * 1.7;
  }
  mark(p, v) { const m = p.g; if (this.better(v, m.res)) m.res = v; if (this.better(v, this.rec.v) && !p.bot) { this.rec = { v, n: p.name }; m.rec = true; const r = K.records.get(); r[this.info.id] = this.rec; K.records.set(r); this.flash = 2.5; K.sfx('win'); } }
  qualifies(v) { return v !== null && (this.info.low ? v <= this.info.q : v >= this.info.q); }
  rankKey(p) { const m = p.g; return m.res === null ? (this.info.low ? -1000 + m.X : -1) : this.info.low ? -m.res : m.res; }
  hudScore(p) { return this.fmt(p.g.res); }
  note(p) { const m = p.g; return m.res === null ? (this.info.low ? 'no llegó' : 'sin marca') : this.fmt(m.res) + (m.rec ? ' · ¡récord!' : this.qualifies(m.res) ? ' · clasificó' : ''); }
  view(p) { return { k: 'ctl', s: 0, a: this.info.a || '', b: this.info.b || '', row: this.info.row, m: p.g.msg || '' }; }

  // --- dibujo ---
  draw(g) {
    const q = g, n = this.ps.length, t = this.anim, T0 = this.constructor.T0, A = 225 - T0, H = Math.min(50, Math.floor(A / n)), top = T0 + Math.floor((A - H * n) / 2), T = [];
    g.save(); g.scale(4, 4); // acá se dibuja directo en los 400x225 píxeles
    const R = (c, x, y, w, h) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const cam = this.camera(); this.R = R; this.q = q; this.T = T;
    R(K.C.noche, 0, 0, 400, 225);
    this.stands(t, cam); this.board(q, t, cam, H, top);
    g.restore();
    const P = (s, x, y, size, c, al, st) => K.text(g, s, x, y, size, c, { align: al, stroke: st });
    T.forEach(e => P(e[0], e[1] * 4, e[2] * 4, e[3], e[4], e[5], e[6]));
    P(this.info.title.toUpperCase(), 40, 48, 40, K.C.blanco, 'left'); P('CLASIFICA ' + this.fmt(this.info.q), 40, 108, 24, K.C.cielo, 'left');
    P('RÉCORD', 1560, 40, 24, K.C.rojo, 'right'); const blink = this.flash && Math.sin(t * 20) > 0; P(this.fmt(this.rec.v) + ' ' + this.rec.n.toUpperCase(), 1560, 84, 32, blink ? K.C.blanco : K.C.amarillo, 'right');
    P(this.clock(), 1560, 126, 24, K.C.blanco, 'right');
    let big = ''; if (this.state === 'COUNTDOWN') big = this.el < 2 ? 'EN SUS MARCAS' : 'LISTOS…'; else if (this.state === 'ACTIVE_GAMEPLAY' && this.el < 0.8) big = '¡YA!'; else if (this.state === 'FINISHED') big = this.ps.some(p => p.g.rec) ? '¡NUEVO RÉCORD!' : 'FIN';
    if (big) P(big, 800, 480, big.length > 9 ? 88 : 128, K.C.amarillo, 'center', K.C.noche);
  }
  stands(t, cam) {
    const R = this.R, T = this.T;
    // tribuna: el público salta más cuando alguien viene rápido
    const hype = Math.max.apply(null, this.ps.map(p => p.g.v)) / 10;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 58; x++) { const s = (x * 73 + y * 151) % 97, up = Math.sin(t * (5 + s % 4) + s) > 1.2 - hype ? 2 : 0; R([K.C.rojo, K.C.amarillo, K.C.blanco, K.C.azul, K.C.verde, K.C.rosa][s % 6], x * 7 + (y % 2) * 3 - 2, 40 + y * 5 - up, 4, 4); R(K.C.piel, x * 7 + (y % 2) * 3 - 1, 38 + y * 5 - up, 2, 2); }
    R(K.C.ultramar, 0, 63, 400, 12); R(K.C.blanco, 0, 63, 400, 1);
    const ads = ['LA KERMÉS', 'CHORI FRÍO', 'SODA EL SIFÓN', 'ALFAJOR TITO']; for (let i = 0; i < 5; i++) { const x = ((i * 130 - cam[0] * 2) % 650 + 650) % 650 - 130; T.push([ads[i % 4], x, 70, 24, K.C.amarillo, 'left']); }
  }
  board(q, t, cam, H, top) {
    const R = this.R, T = this.T;
    R(K.C.pasto, 0, this.constructor.T0, 400, 225 - this.constructor.T0);
    this.ps.forEach((p, i) => { const y = top + i * H; q.save(); q.beginPath(); q.rect(0, y - 9, 400, H + 9); q.clip(); this.lane(p, y, H, cam[i], t); q.restore(); R(K.C.blanco, 0, y + H - 1, 400, 1);
      const k = K.chars[p.char]; R(K.C.noche, 3, y + 2, 66, 5); R(p.g.v > 8.5 ? K.C.rojo : p.g.v > 6 ? K.C.amarillo : K.C.verde, 4, y + 3, K.clamp(p.g.v / 11, 0, 1) * 64, 3);
      T.push([p.name.toUpperCase(), 72, y + 5, 16, K.C.blanco, 'left', k.d]); if (p.g.msg) T.push([p.g.msg.toUpperCase(), 200, y + H / 2 - 3, 32, K.C.amarillo, 'center', K.C.noche]);
      T.push([p.g.res === null ? '' : this.fmt(p.g.res), 396, y + 6, 24, K.C.blanco, 'right', K.C.noche]); });
  }
  clock() { return this.state === 'ACTIVE_GAMEPLAY' && this.info.low ? this.el.toFixed(2) : ''; }
  // Atleta de píxeles. Pies en (x,y).
  man(x, y, ci, pose, ph) {
    const R = this.R, k = K.chars[ci], skin = k.c; x = Math.round(x); y = Math.round(y);
    const limb = (x0, y0, a, l, c) => { for (let i = 0; i < l; i++) R(c, x0 + Math.sin(a) * i, y0 + Math.cos(a) * i, 2, 2); return [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l]; };
    const leg = (a, b) => { const e = limb(x - 1, y - 10, a, 5, skin); const f = limb(e[0], e[1], b, 4, skin); R(K.C.blanco, f[0], f[1], 3, 2); };
    const arm = (a, b) => { const e = limb(x - 1, y - 16, a, 4, skin); limb(e[0], e[1], b, 3, skin); };
    const s = Math.sin(ph || 0);
    if (pose === 'jump') { leg(1.4, 1.1); leg(0.9, 1.2); arm(2.2, 2.4); arm(1.6, 2); }
    else if (pose === 'hurdle') { leg(1.5, 1.5); leg(-1.2, -1.6); arm(1.5, 2); arm(-0.9, -0.2); }
    else if (pose === 'sit') { y += 6; leg(1.5, 1.5); leg(1.3, 1.6); arm(-0.6, -0.4); }
    else if (pose === 'throw') { leg(0.7, 0.3); leg(-0.6, -0.4); arm(2.4, 2.6); arm(-0.6, 0); }
    else if (pose === 'ride') { leg(1.1, 0.1); arm(1.2, 1.5); }
    else if (pose === 'hang') { leg(s * 0.3 - 0.2, -0.5); leg(s * 0.3, -0.3); arm(2.9, 3.1); arm(-2.9, -3.1); }
    else if (pose === 'aim') { leg(0.3, 0); leg(-0.4, -0.1); arm(2.6, 2.6); R(K.C.noche, x + 1, y - 30, 2, 12); }
    else if (pose === 'win') { leg(0.15, 0); leg(-0.25, 0); arm(2.7, 2.9 + s * 0.3); arm(-2.7, -2.9 - s * 0.3); }
    else if (pose === 'idle') { leg(0.15, 0); leg(-0.25, 0); arm(0.3, 0.5); arm(-0.3, 0); }
    else { leg(s * 1.1, s * 1.1 - 0.7); leg(-s * 1.1, -s * 1.1 - 0.7); arm(-s, -s + 1.3); arm(s, s + 1.3); }
    R(k.d, x - 3, y - 17, 6, 8); R(K.C.blanco, x - 3, y - 14, 6, 2); R(K.C.blanco, x - 3, y - 10, 6, 2);
    const h = y - 26; R(skin, x - 4, h + 1, 9, 7); R(skin, x - 3, h, 7, 9);
    if (ci === 0) { R(K.C.crema, x - 6, h - 2, 2, 4); R(K.C.crema, x + 5, h - 2, 2, 4); }
    if (ci === 1) { R(skin, x - 3, h - 6, 2, 7); R(skin, x + 1, h - 6, 2, 7); }
    if (ci === 2) { R(K.C.rojo, x - 2, h - 2, 5, 2); R(K.C.naranja, x + 5, h + 4, 3, 2); }
    if (ci === 3) { R(skin, x - 3, h - 2, 3, 3); R(skin, x + 2, h - 2, 3, 3); }
    if (ci === 4) { R(k.d, x - 5, h + 6, 2, 4); R(k.d, x - 2, h + 8, 2, 2); }
    if (ci === 5) { R(skin, x - 4, h - 2, 2, 3); R(skin, x + 3, h - 2, 2, 3); R(K.C.rosita, x + 4, h + 4, 3, 3); }
    if (ci === 6) { R(skin, x - 4, h - 3, 3, 4); R(skin, x + 2, h - 3, 3, 4); R(K.C.blanco, x + 2, h + 5, 4, 2); }
    if (ci === 7) { R(K.C.blanco, x + 1, h + 2, 4, 5); R(K.C.naranja, x + 5, h + 4, 3, 2); }
    R(K.C.blanco, x, h + 2, 2, 3); R(K.C.blanco, x + 3, h + 2, 2, 3); R(K.C.noche, x + 1, h + 3, 1, 2); R(K.C.noche, x + 4, h + 3, 1, 2);
  }
  ground(y, H, cam, S, from, to, c1, c2) { const a = (from - cam) * S, b = (to - cam) * S; this.R(c1, a, y, b - a, H); for (let m = Math.ceil(from / 5) * 5; m < to; m += 5) this.R(c2, (m - cam) * S, y, 1, H); }
};

// Carreras: cámara compartida, siguiendo al primero.
K.Track = class extends K.Olympic {
  camera() { const lead = Math.max.apply(null, this.ps.map(p => p.g.X)), c = Math.max(-6, Math.min(lead * 6 - 230, this.info.len * 6 - 300) / 6); return this.ps.map(() => c); }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt);
    this.ps.forEach(p => {
      const m = p.g; if (m.res !== null) { m.v *= Math.exp(-1.8 * dt); m.X += m.v * dt; m.ph += m.v * dt * 1.7; return; }
      const x = m.X; this.move(p, dt);
      if (m.X >= this.info.len) { const v = this.el - (m.X - this.info.len) / Math.max(1, m.v); this.mark(p, v); if (!this.first) { this.first = this.el; K.sfx('crowd'); } p.fx('good'); m.msg = this.qualifies(v) ? '¡Clasificó!' : ''; }
    });
    if (this.ps.every(p => p.g.res !== null) || (this.first && this.el - this.first > 6) || this.el > 40) this.end();
  }
  move(p, dt) { this.mash(p, dt); }
  lane(p, y, H, cam, t) {
    const m = p.g, S = 6, R = this.R, len = this.info.len, f = y + H - 5;
    R(K.C.ladrillo, 0, y, 400, H); for (let k = 0; k <= len; k += 10) { R(K.C.piel, (k - cam) * S, y, 1, H); if (k && k < len) this.T.push([String(k), (k - cam) * S + 3, y + H - 5, 16, K.C.rosita, 'left']); }
    for (let i = 0; i < H; i += 4) for (let j = 0; j < 2; j++) R((i / 4 + j) % 2 ? K.C.blanco : K.C.noche, (len - cam) * S + j * 4, y + i, 4, 4); R(K.C.blanco, -cam * S, y, 2, H);
    this.extra(p, y, H, cam, S); const x = Math.max(8, (m.X - cam) * S); R('rgba(0,0,0,.3)', x - 6, f, 12, 2);
    this.man(x, f - m.z * 9, p.char, m.res !== null && m.v < 3 ? 'win' : m.z > 0.05 ? 'hurdle' : m.v < 0.4 ? 'idle' : 'run', m.v < 0.4 ? t * 8 : m.ph);
  }
  extra() {}
};
K.register(class extends K.Track {
  static get info() { return { id: 'cien', oly: 1, music: 'oly', title: '100 Metros', rule: 'Al que se le cansa el dedo, pierde. Hay que bajar los 12 segundos.', how: 'Machacá CORRER lo más rápido que puedas. Con dos pulgares, mejor.', a: 'CORRER', len: 100, low: 1, q: 12, rec: { v: 10.2, n: 'Cacho' } }; }
});
K.register(class extends K.Track {
  static get info() { return { id: 'vallas', oly: 1, music: 'oly', title: '110 con Vallas', rule: 'Velocidad y ritmo: cada valla que te llevás puesta te frena en seco.', how: 'Machacá CORRER. Tocá SALTAR justo antes de cada valla.', a: 'CORRER', b: 'SALTAR', len: 110, low: 1, q: 16, rec: { v: 13.4, n: 'Pocha' } }; }
  setup() { super.setup(); this.H = []; for (let i = 0; i < 10; i++) this.H.push(13.7 + i * 9.14); this.ps.forEach(p => { p.g.next = 0; p.g.down = {}; p.g.off = K.rnd(1.6, 2.8); }); }
  move(p, dt) {
    const m = p.g, h = this.H[m.next];
    if (p.bot && h !== undefined && h - m.X < m.off && !m.z) { m.off = Math.random() < 0.1 ? 0.2 : K.rnd(1.5, 3); p.in.tb = 1; }
    if (p.in.tb && !m.z) { m.vz = 5.4; m.z = 0.01; K.sfx('jump'); }
    if (m.z) { p.in.ta = 0; m.X += m.v * dt; m.vz -= 20 * dt; m.z = Math.max(0, m.z + m.vz * dt); } else this.mash(p, dt);
    if (h !== undefined && m.X >= h) { if (m.z < 0.3) { m.down[m.next] = 1; m.v *= 0.3; K.sfx('hit'); p.fx('hit'); } m.next++; }
  }
  extra(p, y, H, cam, S) { this.H.forEach((h, i) => { const x = (h - cam) * S, f = y + H - 5; if (x < -10 || x > 410) return; if (p.g.down[i]) this.R(K.C.blanco, x, f - 1, 12, 2); else { this.R(K.C.blanco, x, f - 11, 2, 12); this.R(K.C.blanco, x + 5, f - 9, 2, 12); this.R(K.C.noche, x, f - 11, 7, 3); } }); }
});

// Saltos y lanzamientos: cada uno a su ritmo, con su propia cámara y dos intentos.
K.Field = class extends K.Olympic {
  setup() { super.setup(); this.ps.forEach(p => this.reset(p)); }
  reset(p) { Object.assign(p.g, { X: 0, v: 0, st: 'run', w: 0, z: 0, ang: 0, msg: '', aim: K.rnd(0.2, 1.6), rel: K.rnd(33, 58), foulBot: Math.random() < 0.08, tip: null }); }
  update(dt) {
    this.flash = Math.max(0, (this.flash || 0) - dt); const L = this.info.board, i = this.info;
    this.ps.forEach(p => {
      const m = p.g; m.w += dt;
      if (m.st === 'run') {
        if (m.w > 14) return this.foul(p, 'Tiempo');
        this.mash(p, dt);
        if (p.bot && m.X > L - m.aim && !m.foulBot) p.in.tb = 1;
        if (p.in.tb && m.X > L - 12) { m.st = 'angle'; m.w = 0; m.from = Math.min(L, m.X); K.sfx('jump'); }
        else if (m.X > L + 0.9) this.foul(p, '¡Nulo!'); // casi un metro de gracia: a 10 m/s son 90 ms de demora del celu
      } else if (m.st === 'angle') {
        m.ang = Math.min(85, m.w * 110); if (Math.floor(m.ang / 8) !== m.tk) { m.tk = Math.floor(m.ang / 8); K.sfx('tick'); }
        if (p.bot ? m.ang >= m.rel : (m.w > 0.06 && !p.in.b) || m.ang >= 85) { m.st = 'fly'; m.w = 0; m.dist = Math.max(0.3, m.v * m.v * Math.sin(2 * m.ang * Math.PI / 180) / 9.8 * i.k); m.T = i.air * (0.45 + Math.sin(m.ang * Math.PI / 180)); }
      } else if (m.st === 'fly') {
        m.f = Math.min(1, m.w / m.T);
        if (i.bird && m.ang > 66 && m.f > 0.45 && !m.tip) { m.tip = 1; m.msg = '¡Pobre paloma!'; K.sfx('caught'); }
        if (m.f >= 1) { const d = Math.max(0, m.dist - (L - m.from)); m.land = L + d; m.st = 'done'; m.w = 0; m.v = 0; m.tries++; m.last = d; K.sfx('land'); this.mark(p, Math.round(d * 100) / 100); m.msg = this.fmt(d) + (this.qualifies(d) ? ' ¡Clasificó!' : ''); if (this.qualifies(d)) { p.fx('good'); K.sfx('crowd'); } }
      } else if (m.st === 'done' && m.w > 2 && m.tries < 2) this.reset(p);
    });
    if (this.ps.every(p => p.g.st === 'done' && p.g.tries >= 2 && p.g.w > 1.2)) this.end();
  }
  foul(p, s) { const m = p.g; m.st = 'done'; m.foul = 1; m.w = 0; m.v = 0; m.land = null; m.tries++; m.msg = s; K.sfx('caught'); p.fx('fall'); }
  at(m) { return m.st === 'fly' ? m.from + m.dist * m.f : m.st === 'done' && m.land !== null ? m.land : m.X; }
  camera() { return this.ps.map(p => Math.max(-5, (this.info.bird ? this.at(p.g) : Math.min(this.at(p.g), this.info.board + 4)) - 200 / this.S())); }
  angle(p, x, y) { const m = p.g; if (m.st !== 'angle' && m.st !== 'fly') return; const a = m.ang * Math.PI / 180; for (let i = 6; i < 17; i++) this.R(m.ang > 38 && m.ang < 52 ? K.C.lima : K.C.amarillo, x + Math.cos(a) * i, y - Math.sin(a) * i, 2, 2); this.T.push([Math.round(m.ang) + '°', x + 22, y - 6, 24, K.C.blanco, 'left', K.C.noche]); }
  view(p) { const v = super.view(p); if (!v.m && p.g.st === 'run') v.m = 'Intento ' + (p.g.tries + 1) + ' de 2'; return v; }
};
K.register(class extends K.Field {
  static get info() { return { id: 'largo', oly: 1, music: 'oly', title: 'Salto en Largo', rule: 'Corré, saltá antes de la línea y buscá los 45 grados. Dos intentos: vale el mejor.', how: 'Machacá CORRER. En la tabla, apretá SALTAR, sostené para el ángulo y soltá.', a: 'CORRER', b: 'SALTAR', board: 32, k: 0.82, air: 0.75, q: 7, rec: { v: 8.4, n: 'Beto' } }; }
  S() { return 9; }
  lane(p, y, H, cam, t) {
    const m = p.g, S = 9, R = this.R, L = 32, f = y + H - 6; this.ground(y, H, cam, S, -10, L, K.C.ladrillo, K.C.piel); this.ground(y, H, cam, S, L + 1, L + 14, K.C.arena, K.C.arena); R(K.C.blanco, (L - cam) * S, y, 3, H); R(K.C.ladrillo, (L - cam) * S + 3, y, S - 3, H);
    for (let k = 2; k < 13; k += 2) this.T.push([String(k), (L + k - cam) * S + 2, y + H - 5, 16, K.C.marron, 'left']);
    const x = (this.at(m) - cam) * S, z = m.st === 'fly' ? Math.sin(m.f * Math.PI) * (4 + m.ang * 0.1) : 0; R('rgba(0,0,0,.3)', x - 6, f, 12, 2);
    this.man(x, f - z, p.char, m.st === 'fly' ? 'jump' : m.st === 'angle' ? 'throw' : m.st === 'done' ? (m.land === null ? 'idle' : 'sit') : m.v < 0.4 ? 'idle' : 'run', m.ph); this.angle(p, x + 4, f - 12);
  }
});
K.register(class extends K.Field {
  static get info() { return { id: 'jabalina', oly: 1, music: 'oly', title: 'Jabalina', rule: 'Carrera, línea y ángulo: que vuele. Dos intentos: vale el mejor.', how: 'Machacá CORRER. Antes de la línea, apretá LANZAR, sostené para el ángulo y soltá.', a: 'CORRER', b: 'LANZAR', board: 30, k: 8.6, air: 1.9, bird: 1, q: 75, rec: { v: 88, n: 'Chola' } }; }
  S() { return 6; }
  lane(p, y, H, cam, t) {
    const m = p.g, S = 6, R = this.R, L = 30, f = y + H - 6; R(K.C.pasto, 0, y, 400, H); this.ground(y, H, cam, S, -10, L, K.C.ladrillo, K.C.piel); R(K.C.blanco, (L - cam) * S, y, 3, H);
    for (let k = 10; k < 130; k += 10) { const x = (L + k - cam) * S; if (x > -30 && x < 410) { R(K.C.blanco, x, y, 1, H); this.T.push([String(k), x + 3, y + H - 5, 16, K.C.blanco, 'left']); } }
    R(K.C.lima, (L + this.info.q - cam) * S, y, 2, H);
    const hold = m.st === 'run' || m.st === 'angle', mx = (hold ? m.X : m.from || m.X) - cam, px = mx * S; R('rgba(0,0,0,.3)', px - 6, f, 12, 2);
    this.man(px, f, p.char, hold ? (m.st === 'angle' ? 'throw' : m.v < 0.4 ? 'idle' : 'run') : m.st === 'done' && m.land === null ? 'idle' : 'throw', m.ph); this.angle(p, px + 4, f - 14);
    let jx = px, jy = f - 21, a = 0.1; if (m.st === 'angle') a = m.ang * Math.PI / 180;
    if (m.st === 'fly' || (m.st === 'done' && m.land !== null)) { const q = m.st === 'fly' ? m.f : 1; jx = (this.at(m) - cam) * S; jy = f - 21 * (1 - q) - Math.sin(q * Math.PI) * Math.min(H - 14, 6 + m.ang * 0.35); a = m.ang * Math.PI / 180 * (1 - 2 * q) - (q === 1 ? 0.2 : 0); }
    if (!(m.st === 'done' && m.land === null)) for (let i = -9; i < 10; i++) R(i > 6 ? K.C.blanco : K.C.piel, jx + Math.cos(a) * i, jy - Math.sin(a) * i - (m.st === 'done' ? 5 : 0), 1, 1);
    if (m.tip && m.st === 'fly') { R(K.C.plata, jx - 4, jy - 4 + (m.f - 0.45) * 40, 6, 4); R(K.C.blanco, jx - 8, jy - 6 + (m.f - 0.45) * 40, 4, 2); }
  }
});
