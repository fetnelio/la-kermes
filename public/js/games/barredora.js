// La Barredora: brazos que giran cada vez más rápido. Saltar o volar.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'barredora', surv: 1, music: 'sup', title: 'La Barredora', rule: 'Saltá los brazos que giran. Cada vez van más rápido. Tenés 3 vidas.', how: 'Palanca para moverte. Saltar. Empujar: tirá a otro contra el brazo.', stick: true, a: 'Saltar', b: 'Empujar', time: 45 }; }
  setup() {
    this.R = 350; this.arms = [{ a: -Math.PI / 2, dir: 1, w: 0, on: 1 }, { a: Math.PI / 2, dir: -1, w: 0, on: 0 }];
    this.ps.forEach((p, i) => { const a = i * Math.PI / 2 + Math.PI / 4; Object.assign(p.g, { x: Math.cos(a) * 210, y: Math.sin(a) * 210, vx: 0, vy: 0, dx: 1, dy: 0, z: 0, vz: 0, hit: 0, fall: 0, lead: K.rnd(0.18, 0.26) }); });
  }
  bot(p, dt) {
    const m = p.g, r = Math.hypot(m.x, m.y) || 1, a = Math.atan2(m.y, m.x), want = 190;
    p.in.x = -m.x / r * (r - want) / 80 + Math.sin(this.el + m.i) * 0.25; p.in.y = -m.y / r * (r - want) / 80; p.in.x = K.clamp(p.in.x, -1, 1); p.in.y = K.clamp(p.in.y, -1, 1);
    this.arms.forEach(b => { if (!b.on) return; let d = (a - b.a) * b.dir % (Math.PI * 2); if (d < 0) d += Math.PI * 2; if (d < b.w * m.lead && !m.z) { if (m.seen !== b) { m.seen = b; m.miss = Math.random() < 0.05 + this.el * 0.014; } if (!m.miss) p.in.ta = 1; } else if (m.seen === b && d > 1) m.seen = null; });
    const f = this.near(p, this.alive()); if (f.d < 90 && Math.random() < dt * 0.5) p.in.tb = 1;
  }
  respawn(p) { // cae del cielo, lo más lejos posible de los brazos
    let b = 0, d = -1; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, e = Math.min.apply(null, this.arms.filter(q => q.on).map(q => 1 - Math.cos(a - q.a - q.dir * 0.8))); if (e > d) { d = e; b = a; } }
    Object.assign(p.g, { x: Math.cos(b) * 200, y: Math.sin(b) * 200, z: 420, vz: 0, hit: 2 });
  }
  update(dt) {
    const e = this.el;
    this.arms.forEach((b, i) => { if (i && e > 14 && !b.on) { b.on = 1; K.sfx('turn'); this.pop(800, 300, '¡Van dos!', K.C.rojo); } if (!b.on) return; b.w = Math.min(5.4, (i ? 1.1 : 1.5) + (e - i * 14) * (i ? 0.08 : 0.1)); b.a += b.dir * b.w * dt; });
    this.bodies(dt, { speed: 280, dash: 420, push: 430, cd: 1.2 });
    this.alive().forEach(p => {
      const m = p.g; m.hit = Math.max(0, m.hit - dt);
      if (p.in.ta && !m.z) { m.vz = 620; m.z = 0.1; K.sfx('jump'); }
      if (m.z) { m.vz -= 2100 * dt; m.z = Math.max(0, m.z + m.vz * dt); }
      let r = Math.hypot(m.x, m.y) || 1; if (r < 88) { m.x *= 88 / r; m.y *= 88 / r; r = 88; }
      this.arms.forEach(b => {
        if (!b.on || m.hit || m.z > 34) return; const c = Math.cos(b.a), s = Math.sin(b.a), al = m.x * c + m.y * s, pe = -m.x * s + m.y * c;
        if (al > 0 && Math.abs(pe) < 36) { const v = 420 + b.w * r * 0.75; m.vx = -s * b.dir * v + m.x / r * 380; m.vy = c * b.dir * v + m.y / r * 380; m.stun = 0.6; m.dash = 0.3; m.hit = 0.6; m.vz = 260; m.z = 1; K.sfx('hit'); p.fx('hit'); }
      });
      if (r > this.R + 6 && m.z < 20) { if (this.kill(p)) K.sfx('fall'); }
    });
    this.ps.forEach(p => { if (!p.g.alive) p.g.fall += dt; }); if (this.over() || !this.time) this.end();
  }
  render(g, t) {
    K.scene(g, 'cielo'); const X = 800, Y = 530, T = 0.6, R = this.R + 14;
    const guy = p => { const m = p.g, y = Y + m.y * T - m.z + m.fall * m.fall * 700; if (y > 1100) return; if (m.z && !m.fall) { g.fillStyle = 'rgba(40,20,60,.3)'; K.ell(g, X + m.x, Y + m.y * T, 30, 8); } this.guy(g, p, X + m.x, y, 104, t, m.fall ? { rot: m.fall * 7, mood: 'ko', shadow: false, noName: true } : { shadow: !m.z, rot: m.stun ? m.stun * 9 : 0 }); };
    this.ps.filter(p => !p.g.alive && p.g.y < 0).forEach(guy);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? K.C.blanco : K.C.rojo; g.beginPath(); g.ellipse(X, Y, R, R * T, 0, i / 26 * Math.PI, (i + 1) / 26 * Math.PI); g.ellipse(X, Y + 60, R, R * T, 0, (i + 1) / 26 * Math.PI, i / 26 * Math.PI, true); g.fill(); }
    [K.C.arena, K.C.rosa, K.C.arena, K.C.rosa].forEach((c, i) => { g.fillStyle = c; const q = R * (1 - i * 0.2); K.ell(g, X, Y, q, q * T); });
    const arm = (b, i) => { const c = Math.cos(b.a), s = Math.sin(b.a) * T, n = 11; for (let k = 1; k <= n; k++) { const d = k / n * (R - 6); g.fillStyle = 'rgba(40,20,60,.25)'; K.ell(g, X + c * d, Y + s * d + 6, 22, 10); } for (let k = 1; k <= n; k++) { const d = k / n * (R - 6), o = s < 0 ? n + 1 - k : k, e = o / n * (R - 6); g.fillStyle = o % 2 ? (i ? K.C.azul : K.C.rojo) : K.C.blanco; K.ell(g, X + c * e, Y + s * e - 20, 24, 24); } };
    const hub = () => { g.fillStyle = K.C.morado; K.rr(g, X - 58, Y - 96, 116, 120, 30); g.fill(); g.fillStyle = K.C.lila; K.ell(g, X, Y - 94, 60, 34); g.fillStyle = K.C.amarillo; K.ell(g, X, Y - 102, 26, 16); };
    const L = this.arms.filter(b => b.on).map((b, i) => ({ y: Math.sin(b.a) * R * 0.5, f: () => arm(b, this.arms.indexOf(b)) })); L.push({ y: 0, f: hub }); this.alive().forEach(p => L.push({ y: p.g.y, f: () => guy(p) }));
    L.sort((a, b) => a.y - b.y).forEach(o => o.f()); this.ps.filter(p => !p.g.alive && p.g.y >= 0).forEach(guy);
  }
});
