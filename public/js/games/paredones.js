// Paredones: muros con huecos que te empujan al vacío.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'paredones', surv: 1, music: 'sup', title: 'Paredones', rule: 'Vienen paredes: metete por el hueco o te barren. Las bajitas se saltan.', how: 'Palanca para moverte. Saltar. Empujar: sacá a otro del hueco.', stick: true, a: 'Saltar', b: 'Empujar', time: 60 }; }
  setup() { this.W = 380; this.D = 280; this.N = 8; this.walls = []; this.next = 0.6; this.rush = 0; this.ps.forEach((p, i) => Object.assign(p.g, { x: [-60, -60, 60, 60][i], y: [-90, 90, -180, 180][i], vx: 0, vy: 0, dx: 1, dy: 0, z: 0, vz: 0, fall: 0, err: K.rnd(-18, 18) })); }
  haunt() { this.rush = 1.2; return 'Apurar'; }
  spawn() {
    const e = this.el, low = e > 9 && Math.random() < 0.3, c = []; for (let i = 0; i < this.N; i++) c.push(1);
    if (!low) { const holes = e < 14 ? 2 : 1; for (let h = 0; h < holes; h++) { const k = Math.floor(K.rnd(0, this.N - 1)); c[k] = c[k + 1] = 0; } }
    this.walls.push({ x: 980, c, low, col: low ? 0 : 1 + Math.floor(Math.random() * 3) });
  }
  blocked(w, y, r) { const s = this.D * 2 / this.N; for (let i = 0; i < this.N; i++) if (w.c[i]) { const a = -this.D + i * s, b = a + s; if (y + r > a && y - r < b) return [a, b]; } return null; }
  bot(p, dt) {
    const m = p.g, w = this.walls.filter(q => q.x > m.x - 30)[0]; let ty = m.y, tx = 40 + m.i * 25;
    if (w) { if (w.low) { if (w.x - m.x < 60 + (this.sp || 300) * 0.16 && !m.z && Math.random() < 0.5) p.in.ta = 1; } else { const s = this.D * 2 / this.N; let b = 1e9; for (let i = 0; i < this.N - 1; i++) if (!w.c[i] && !w.c[i + 1]) { const y = -this.D + (i + 1) * s + m.err; if (Math.abs(y - m.y) < b) { b = Math.abs(y - m.y); ty = y; } } if (w !== m.saw) { m.saw = w; m.lost = Math.random() < 0.02 + this.el * 0.006; } if (m.lost || w.x - m.x > 760 - m.i * 60) ty = m.y; } }
    this.steer(p, tx, ty); p.in.x *= 0.9; p.in.y *= 0.9; const f = this.near(p, this.alive()); if (f.d < 85 && Math.random() < dt * 0.8) p.in.tb = 1;
  }
  update(dt) {
    const e = this.el; this.rush = Math.max(0, this.rush - dt); this.sp = Math.min(860, 270 + e * 11) * (this.rush ? 1.45 : 1);
    this.next -= dt; if (this.next <= 0) { this.spawn(); this.next = Math.max(0.85, 2.7 - e * 0.045); }
    this.walls.forEach(w => { w.x -= this.sp * dt; }); this.walls = this.walls.filter(w => w.x > -1000);
    this.bodies(dt, { speed: 370, dash: 420, push: 430, cd: 1.2 });
    this.alive().forEach(p => {
      const m = p.g; if (p.in.ta && !m.z) { m.vz = 640; m.z = 0.1; K.sfx('jump'); } if (m.z) { m.vz -= 2100 * dt; m.z = Math.max(0, m.z + m.vz * dt); }
      this.walls.forEach(w => {
        if (Math.abs(m.x - w.x) > 48 || (w.low && m.z > 38)) return; const b = this.blocked(w, m.y, 24); if (!b) return;
        const up = m.y + 24 - b[0], dn = b[1] - (m.y - 24), k = Math.min(up, dn); // roce en el borde del hueco: acomodar en vez de arrastrar
        if (k < 26) { const y = up < dn ? b[0] - 25 : b[1] + 25; if (Math.abs(y) < this.D && !this.blocked(w, y, 24)) { m.y = y; return; } }
        if (m.x < w.x + 10) { if (!m.drag) { K.sfx('hit'); p.fx('hit'); } m.drag = 0.2; m.x = w.x - 48; m.vx = Math.min(m.vx, -this.sp * 0.6); } else m.x = w.x + 48;
      });
      m.drag = Math.max(0, (m.drag || 0) - dt);
      if ((Math.abs(m.x) > this.W + 8 || Math.abs(m.y) > this.D + 14) && m.z < 25) { this.kill(p); K.sfx('fall'); }
    });
    this.ps.forEach(p => { if (!p.g.alive) p.g.fall += dt; }); if (this.alive().length <= 1 || !this.time) this.end();
  }
  render(g, t) {
    K.scene(g, 'cielo'); const X = 780, Y = 560, T = 0.62, W = this.W + 14, D = this.D + 14, s = this.D * 2 / this.N;
    const guy = p => { const m = p.g, y = Y + m.y * T - m.z + m.fall * m.fall * 700; if (y > 1100) return; if (m.z && !m.fall) { g.fillStyle = 'rgba(40,20,60,.3)'; K.ell(g, X + m.x, Y + m.y * T, 30, 8); } this.guy(g, p, X + m.x, y, 100, t, m.fall ? { rot: -m.fall * 7, mood: 'ko', shadow: false, noName: true } : { shadow: !m.z, mood: m.drag || m.stun ? 'ko' : '' }); };
    this.ps.filter(p => !p.g.alive && p.g.y < -this.D + 40).forEach(guy);
    g.fillStyle = K.C.fucsia; g.fillRect(X - W, Y + D * T, W * 2, 54); g.fillStyle = K.C.blanco; for (let i = 0; i < 10; i += 2) g.fillRect(X - W + i * W / 5, Y + D * T, W / 5, 54);
    g.fillStyle = K.C.arena; g.fillRect(X - W, Y - D * T, W * 2, D * 2 * T); g.fillStyle = K.C.amarillo; for (let i = 0; i < this.N; i += 2) g.fillRect(X - W, Y + (-this.D + i * s) * T, W * 2, s * T);
    g.fillStyle = K.C.rojo; g.fillRect(X - W, Y - D * T, 16, D * 2 * T);
    const L = []; this.walls.forEach(w => { const C = [[K.C.amarillo, K.C.mostaza], [K.C.lila, K.C.morado], [K.C.azul, K.C.ultramar], [K.C.rojo, K.C.bordo]][w.col], h = w.low ? 36 : 150; if (w.x > 860 || w.x < -900) return;
      for (let i = 0; i < this.N; i++) if (w.c[i]) L.push({ y: -this.D + (i + 1) * s - 6, f: () => { const x = X + w.x - 26, y0 = Y + (-this.D + i * s) * T, y1 = y0 + s * T; g.fillStyle = C[0]; g.fillRect(x, y0 - h, 52, s * T + 1); g.fillStyle = C[1]; g.fillRect(x, y1 - h, 52, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 6, y1 - h + 8, 10, h - 16); } }); });
    this.alive().forEach(p => L.push({ y: p.g.y, f: () => guy(p) })); this.ps.filter(p => !p.g.alive && p.g.y >= -this.D + 40).forEach(p => L.push({ y: p.g.y, f: () => guy(p) })); L.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
});
