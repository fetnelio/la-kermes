// Plataforma Colapsable: último en pie sobre una grilla hexagonal de 7x7.
// Agregado a la spec: las baldosas caídas reaparecen a los REGEN segundos mientras
// queden más de STOP en el reloj. Sin eso la partida dura ~5 s (ver test/sim.js).
K.register(class extends K.BaseMinigame {
  static get REGEN() { return 3; }
  static get STOP() { return 28; }
  static get info() { return { id: 'plataforma', surv: 1, music: 'sup', title: 'Plataforma Colapsable', rule: 'Lo que pisás se rompe. No te quedes quieto y no te caigas: tenés 3 vidas.', how: 'Palanca para moverte. Empujar: envión contra los demás.', stick: true, b: 'Empujar', time: 45 }; }
  setup() {
    this.S = 80; this.T = 0.62; this.tiles = []; this.quake = 5; this.pct = 0.06;
    const w = Math.sqrt(3) * this.S;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) this.tiles.push({ x: (c - 3 + (r % 2 ? 0.25 : -0.25)) * w, y: (r - 3) * this.S * 1.5, st: 'INTACTA', t: 0 });
    const at = [[-280, -240], [280, 240], [280, -240], [-280, 240]];
    this.ps.forEach((p, i) => Object.assign(p.g, { x: at[i][0], y: at[i][1], vx: 0, vy: 0, dx: -Math.sign(at[i][0]), dy: 0, fall: 0 }));
  }
  under(x, y) { let b = null, d = 1e9; this.tiles.forEach(t => { const e = Math.hypot(t.x - x, t.y - y); if (e < d) { d = e; b = t; } }); return d < this.S * 1.02 ? b : null; }
  crack(t) { if (t.st === 'INTACTA') { t.st = 'AGRIETADA'; t.t = 0; } }
  bot(p, dt) {
    const m = p.g; m.think = (m.think || 0) - dt;
    const good = t => t.st === 'INTACTA';
    if (!m.goal || m.think < 0 || !good(m.goal)) {
      m.think = K.rnd(0.35, 0.7); m.goal = null; let best = -1e9; const cur = this.under(m.x, m.y);
      this.tiles.forEach(t => { const d = Math.hypot(t.x - m.x, t.y - m.y); if (!good(t) || t === cur || d > 215) return; const nb = this.tiles.filter(u => good(u) && Math.hypot(u.x - t.x, u.y - t.y) < 150).length, v = nb * 22 - d * 1.1 + K.rnd(0, 60); if (v > best) { best = v; m.goal = t; } });
    }
    if (m.goal) this.steer(p, m.goal.x, m.goal.y);
    const f = this.near(p, this.alive()); if (f.d < 110 && Math.random() < dt * 1.2) p.in.tb = 1;
  }
  respawn(p) { // sobre una baldosa sana y lejos del resto; si no queda ninguna, vuelve a aparecer una
    const far = t => Math.min.apply(null, this.alive().filter(q => q !== p).map(q => Math.hypot(q.g.x - t.x, q.g.y - t.y)).concat(999)), ok = this.tiles.filter(t => t.st === 'INTACTA'), t = (ok.length ? ok : this.tiles).slice().sort((a, b) => far(b) - Math.hypot(b.x, b.y) * 0.4 - far(a) + Math.hypot(a.x, a.y) * 0.4)[0];
    t.st = 'INTACTA'; t.t = 0; Object.assign(p.g, { x: t.x, y: t.y, goal: null });
  }
  update(dt) {
    this.quake -= dt;
    if (this.quake <= 0) { this.quake = 5; K.sfx('hit'); this.shake = 0.5; const ok = K.shuffle(this.tiles.filter(t => t.st === 'INTACTA')); ok.slice(0, Math.ceil(ok.length * this.pct)).forEach(t => this.crack(t)); this.pct += 0.05; }
    this.shake = Math.max(0, (this.shake || 0) - dt);
    this.tiles.forEach(t => {
      if (t.st === 'INTACTA') return; t.t += dt;
      if (t.st === 'AGRIETADA' && t.t > 1.2) { t.st = 'CAIDA'; t.t = 0; }
      else if (t.st === 'CAIDA' && t.t > this.constructor.REGEN && this.time > this.constructor.STOP) { t.st = 'INTACTA'; t.t = 0; t.born = 0.3; }
    });
    this.bodies(dt, { speed: 300, dash: 520, push: 480, cd: 1.5 });
    this.alive().forEach(p => { const t = this.under(p.g.x, p.g.y); if (!t || t.st === 'CAIDA') { if (this.kill(p)) K.sfx('fall'); } else this.crack(t); });
    this.ps.forEach(p => { if (!p.g.alive) p.g.fall += dt; });
    if (this.over() || !this.time) this.end();
  }
  render(g, t) {
    K.scene(g, 'cielo');
    const cx = 800 + (this.shake ? Math.sin(t * 70) * 7 : 0), cy = 510, S = this.S, T = this.T;
    const guy = p => { const m = p.g, y = cy + m.y * T + m.fall * m.fall * 700; if (y < 1100) this.guy(g, p, cx + m.x, y, 100, t, m.fall ? { rot: m.fall * 6, mood: 'ko', shadow: false, noName: true } : {}); };
    this.ps.filter(p => !p.g.alive && p.g.y < -120).forEach(guy);
    const hex = (x, y, k) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(x + Math.cos(a) * S * k, y + Math.sin(a) * S * k * T); } g.closePath(); };
    this.tiles.forEach(q => {
      let x = cx + q.x, y = cy + q.y * T; g.globalAlpha = 1;
      if (q.st === 'CAIDA') { if (q.t > 0.8) return; y += q.t * q.t * 700; g.globalAlpha = 1 - q.t / 0.8; }
      if (q.st === 'AGRIETADA') x += Math.sin(t * 60) * 3 * q.t;
      const c = q.st === 'INTACTA' ? K.C.arena : K.C.naranja;
      g.fillStyle = q.st === 'INTACTA' ? K.C.mostaza : K.C.ladrillo; hex(x, y + 26, 0.95); g.fill(); g.fillRect(x - S * 0.823, y - S * 0.3, S * 1.645, S * 0.62); g.fillStyle = c; hex(x, y, 0.95); g.fill();
      if (q.st !== 'INTACTA') { g.strokeStyle = K.C.cafe; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 45, y - 12); g.lineTo(x - 14, y + 4); g.lineTo(x + 6, y - 10); g.lineTo(x + 46, y + 12); g.moveTo(x - 14, y + 4); g.lineTo(x - 22, y + 30); g.moveTo(x + 6, y - 10); g.lineTo(x + 16, y - 34); g.stroke(); }
      g.globalAlpha = 1;
    });
    this.alive().sort((a, b) => a.g.y - b.g.y).forEach(guy); this.ps.filter(p => !p.g.alive && p.g.y >= -120).forEach(guy);
  }
});
