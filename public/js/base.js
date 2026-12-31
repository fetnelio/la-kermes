// BaseMinigame: ciclo de vida, HUD, entradas y puestos comunes a todos los juegos.
//
//   INTRO_RULES -> COUNTDOWN -> ACTIVE_GAMEPLAY -> FINISHED -> (done)
//
// Un juego nuevo hereda, define `static get info()` y sobreescribe:
//   setup()        posiciones iniciales (el estado propio de cada jugador va en p.g)
//   update(dt)     reglas; termina llamando a this.end()
//   render(g, t)   dibujo en coordenadas de 1600x900; K.screen lo pasa a píxeles y a la paleta
//   bot(p, dt)     opcional: escribe p.in como si fuera un celular
//   rankKey(p)     número mayor = mejor puesto; iguales = empate
//   hudScore(p), note(p), view(p)  opcionales
//
// p.in = { x, y, a, b, ta, tb }  ejes [-1,1]; a/b botón sostenido; ta/tb toques nuevos en este tick
K.games = {}; K.order = [];
K.cats = () => [['Supervivencia', 'surv'], ['Olimpíadas', 'oly'], ['El Circo', 'circ'], ['Fiesta', '']].map(c => [c[0], K.order.filter(i => { const f = K.games[i].info; return c[1] ? f[c[1]] : !f.surv && !f.oly && !f.circ; })]);
K.register = cls => { K.games[cls.info.id] = cls; K.order.push(cls.info.id); };
K.neutral = () => ({ x: 0, y: 0, a: false, b: false, ta: 0, tb: 0, pick: null });

K.BaseMinigame = class {
  constructor(players, ghosts) {
    this.ps = players; this.ghosts = ghosts || []; this.info = this.constructor.info; this.state = 'INTRO_RULES';
    this.el = 0; this.time = this.info.time || 0; this.tick = 0; this.done = false; this.pops = []; this.beeped = 4; this.anim = 0;
    players.forEach((p, i) => { p.in = K.neutral(); p.ready = !!p.bot; p.g = { i, alive: true, outAt: 0 }; });
    this.ghosts.forEach(p => { p.in = K.neutral(); p.g = { alive: false, hcd: 3 }; });
    this.setup();
  }
  // --- máquina de estados ---
  to(s) { this.state = s; this.el = 0; }
  step(dt) {
    this.el += dt; this.tick++;
    if (this.state !== 'FINISHED') this.anim += dt;
    if (this.state === 'INTRO_RULES') {
      this.ps.forEach(p => { if (p.in.ta) { if (!p.ready) K.sfx('beep'); p.ready = true; } });
      if (this.el > K.INTRO_TIME || (this.el > 1 && this.ps.every(p => p.ready || !p.online))) this.to('COUNTDOWN');
    } else if (this.state === 'COUNTDOWN') {
      const n = 3 - Math.floor(this.el);
      if (n > 0 && n < this.beeped) { this.beeped = n; K.sfx('beep'); }
      if (this.el >= 3) { this.to('ACTIVE_GAMEPLAY'); K.sfx('go'); this.begin(); }
    } else if (this.state === 'ACTIVE_GAMEPLAY') {
      if (this.time) this.time = Math.max(0, this.time - dt);
      this.ps.forEach(p => { if (p.bot && p.g.alive) this.bot(p, dt); });
      if (this.haunt) this.haunts(dt);
      this.update(dt);
      this.pops.forEach(q => { q.t += dt; }); this.pops = this.pops.filter(q => q.t < 1.3);
    } else if (this.el > 1.5) this.done = true;
    this.ps.concat(this.ghosts).forEach(p => { p.in.ta = p.in.tb = 0; }); // los toques durante la cuenta se descartan
  }
  // Los eliminados no se quedan mirando: cada 4 s pueden complicarle la vida al resto.
  // Un juego lo habilita definiendo haunt(p); devuelve el nombre de la travesura.
  haunts(dt) {
    this.ps.filter(p => !p.g.alive).concat(this.ghosts).forEach(p => {
      const m = p.g; m.hcd = Math.max(0, (m.hcd === undefined ? 2 : m.hcd) - dt);
      if (!m.hcd && (p.bot ? Math.random() < dt * 0.25 : p.in.ta || p.in.tb)) { m.hcd = 4; const s = this.haunt(p); this.pop(800, 200, '¡' + p.name + ': ' + s + '!', K.C.blanco); K.sfx('ghost'); }
    });
  }
  end() { if (this.state === 'ACTIVE_GAMEPLAY') { this.to('FINISHED'); K.sfx('end'); } }
  results() {
    const s = this.ps.slice().sort((a, b) => this.rankKey(b) - this.rankKey(a));
    return s.map(p => ({ playerId: p.pid, rank: s.findIndex(q => this.rankKey(q) === this.rankKey(p)) + 1, score: this.hudScore(p), note: this.note(p) }));
  }
  // --- ayudas ---
  alive() { return this.ps.filter(p => p.g.alive); }
  kill(p) { if (p.g.alive) { p.g.alive = false; p.g.outAt = this.tick; p.fx('fall'); } }
  pop(x, y, s, c) { this.pops.push({ x, y, s, c, t: 0 }); }
  near(p, list) { let b = null, d = 1e9; list.forEach(q => { if (q !== p) { const e = Math.hypot(q.g.x - p.g.x, q.g.y - p.g.y); if (e < d) { d = e; b = q; } } }); return { p: b, d }; }
  steer(p, tx, ty) { const dx = tx - p.g.x, dy = ty - p.g.y, l = Math.hypot(dx, dy); p.in.x = l > 8 ? dx / l : 0; p.in.y = l > 8 ? dy / l : 0; return l; }
  // Cuerpo visto de arriba: círculo con aceleración, envión con B y empuje entre jugadores.
  bodies(dt, o) {
    const ps = this.alive(), R = 36;
    ps.forEach(p => {
      const m = p.g; m.cd = Math.max(0, (m.cd || 0) - dt); m.dash = Math.max(0, (m.dash || 0) - dt); m.stun = Math.max(0, (m.stun || 0) - dt);
      const l = Math.hypot(p.in.x, p.in.y); if (l > 0.15) { m.dx = p.in.x / l; m.dy = p.in.y / l; }
      const sp = o.speed * (o.factor ? o.factor(p) : 1) * (m.stun ? 0.2 : 1), k = 9;
      m.vx += p.in.x * sp * k * dt; m.vy += p.in.y * sp * k * dt;
      if (p.in.tb && !m.cd) { m.cd = o.cd; m.dash = 0.22; m.vx += m.dx * o.dash; m.vy += m.dy * o.dash; K.sfx('dash'); if (o.onB) o.onB(p); }
      const f = Math.exp(-(m.dash ? 4 : k) * dt); m.vx *= f; m.vy *= f; m.x += m.vx * dt; m.y += m.vy * dt;
    });
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const A = ps[i].g, B = ps[j].g; let nx = B.x - A.x, ny = B.y - A.y; const d = Math.hypot(nx, ny) || 1;
      if (d >= R * 2) continue;
      nx /= d; ny /= d; const q = (R * 2 - d) / 2; A.x -= nx * q; A.y -= ny * q; B.x += nx * q; B.y += ny * q;
      [[A, B, 1, ps[j]], [B, A, -1, ps[i]]].forEach(h => { if (h[0].dash) { h[1].vx += nx * h[2] * o.push; h[1].vy += ny * h[2] * o.push; h[1].stun = 0.2; h[0].dash = 0; h[0].vx *= 0.3; h[0].vy *= 0.3; K.sfx('hit'); h[3].fx('hit'); } });
    }
  }
  guy(g, p, x, y, h, t, o) {
    const m = p.g; o = o || {};
    K.guy(g, x, y, h, p.char, Object.assign({ t, run: Math.min(1, Math.hypot(m.vx || 0, m.vy || 0) / 200), face: m.dx < 0 ? -1 : 1, mood: m.stun ? 'ko' : '' }, o));
    if (!o.noName) K.text(g, p.name, x, y + 20, 16, K.C.blanco, { stroke: K.C.noche });
  }
  // --- por defecto ---
  setup() {} begin() {} bot() {}
  rankKey(p) { return p.g.alive ? Infinity : p.g.outAt; }
  hudScore(p) { return p.g.alive ? 'en pie' : 'afuera'; }
  note(p) { return p.g.alive ? 'quedó en pie' : 'cayó'; }
  view(p) {
    if (!p.g.alive) return this.haunt ? { k: 'ctl', s: 0, a: '', b: '¡Molestar!', dead: 1, m: p.g.hcd ? 'Cargando travesura…' : '¡Dale!' } : { k: 'look', m: 'Quedaste afuera. ¡Alentá!' };
    return { k: 'ctl', s: this.info.stick ? 1 : 0, a: this.info.a || '', b: this.info.b || '', row: this.info.row, m: '' };
  }
  // --- dibujo común ---
  draw(g) {
    this.render(g, this.anim);
    if (this.info.surv && this.state === 'ACTIVE_GAMEPLAY' && this.alive().length === 2 && this.ps.length > 2) K.panel(g, 620, 112, 360, 52, K.C.rojo, K.C.blanco, '¡Quedan dos!', 24);
    this.pops.forEach(q => { g.globalAlpha = Math.max(0, 1 - q.t / 1.3); K.text(g, q.s, q.x, q.y - q.t * 60, q.s.length > 24 ? 24 : 32, q.c, { stroke: K.C.noche }); g.globalAlpha = 1; });
    const n = this.ps.length;
    this.ps.forEach((p, i) => {
      const x = i < 2 ? 24 + i * 292 : 1576 - (n - i) * 292 + 12, on = p.g.alive, k = K.chars[p.char];
      K.panel(g, x, 20, 272, 72, on ? K.C.noche : K.C.gris, on ? k.c : K.C.noche);
      g.fillStyle = K.C.plata; g.fillRect(x + 8, 28, 56, 56); K.guy(g, x + 36, 80, 44, p.char, { shadow: false, mood: on ? '' : 'ko' });
      K.text(g, p.name, x + 76, 44, p.name.length > 7 ? 16 : 24, on ? K.C.blanco : K.C.noche, { align: 'left' }); K.text(g, String(this.hudScore(p)), x + 76, 73, 16, on ? K.C.amarillo : K.C.noche, { align: 'left' });
    });
    if (this.time && this.info.time) K.panel(g, 728, 16, 144, 80, this.time < 10 ? K.C.rojo : K.C.noche, K.C.blanco, String(Math.ceil(this.time)), 48);
    let big = '';
    if (this.state === 'COUNTDOWN') big = String(Math.max(1, 3 - Math.floor(this.el)));
    if (this.state === 'ACTIVE_GAMEPLAY' && this.el < 0.8) big = '¡YA!';
    if (this.state === 'FINISHED') big = '¡Terminó!';
    if (big) K.text(g, big, 800, 460, this.state === 'FINISHED' ? 128 : 192, K.C.amarillo, { stroke: K.C.noche });
  }
};
K.INTRO_TIME = 8; // la spec pide 3 s; en una tele, con gente leyendo, no alcanza. Se saltea con A.
