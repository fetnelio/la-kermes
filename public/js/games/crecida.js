// La Crecida: trepar mientras sube el dulce de leche.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'crecida', surv: 1, music: 'sup', title: 'La Crecida', rule: 'Sube el dulce de leche. Trepá, trepá, trepá. Tenés 3 vidas.', how: 'Palanca para moverte. Saltar. Empujar: bajá a alguien de un golpe.', stick: true, a: 'Saltar', b: 'Empujar', time: 60 }; }
  setup() { // y crece hacia arriba
    this.goo = -260; this.pl = [{ x: 800, y: 0, w: 1700, mv: 0 }]; this.top = 0; this.lx = 800; this.grow();
    this.ps.forEach((p, i) => Object.assign(p.g, { x: 500 + i * 200, y: 0, vx: 0, vy: 0, dx: 1, on: true, air: 0, cd: 0, stun: 0 }));
  }
  grow() { while (this.top < this.goo + 1500) { this.top += 118; const h = this.top, w = Math.max(170, 380 - h * 0.035) * K.rnd(0.85, 1.15); this.lx = K.clamp(this.lx + K.rnd(170, 340) * (Math.random() < 0.5 ? -1 : 1), 280, 1320); this.pl.push({ x: this.lx, x0: this.lx, y: h, w, mv: h > 900 && Math.random() < 0.35 ? K.rnd(0.8, 1.5) : 0, br: h > 500 && Math.random() < 0.28, t: 0 }); if (Math.random() < 0.55) this.pl.push({ x: 1600 - this.lx, x0: 1600 - this.lx, y: h + K.rnd(-20, 20), w: w * 0.75, mv: 0, br: true, t: 0 }); } this.pl = this.pl.filter(q => q.y > this.goo - 100 && !q.gone); }
  bot(p, dt) {
    const m = p.g; m.think = (m.think || 0) - dt; p.in.x = 0; p.in.y = 0;
    if (m.on && m.think < 0) { m.think = K.rnd(0.12, 0.5); let b = null, d = 1e9; this.pl.forEach(q => { const h = q.y - m.y; if (h > 40 && h < 150) { const e = Math.abs(q.x - m.x) + K.rnd(0, 80); if (e < d) { d = e; b = q; } } }); m.goal = b; }
    const q = m.goal; if (!q) return; const dx = q.x - m.x; p.in.x = Math.abs(dx) > 20 ? Math.sign(dx) : 0; if (m.on && Math.abs(dx) < q.w / 2 + 130 && q.y > m.y + 30 && Math.random() < dt * 20) p.in.ta = 1; if (m.on && !this.pl.some(o => Math.abs(o.y - m.y) < 5 && Math.abs(m.x + p.in.x * 30 - o.x) < o.w / 2)) p.in.ta = 1;
    const f = this.near(p, this.alive()); if (f.d < 90 && Math.random() < dt * 0.7) p.in.tb = 1;
  }
  respawn(p) { // sobre una plataforma firme, bien arriba del dulce de leche
    const c = this.pl.filter(q => !q.br && !q.gone && q.y > this.goo + 260).sort((a, b) => a.y - b.y)[0], y = c ? c.y : this.goo + 400;
    Object.assign(p.g, { x: c ? c.x : 800, y: y + 160, on: false, air: 1, goal: null });
  }
  update(dt) {
    const e = this.el; const al = this.alive(), low = Math.min.apply(null, al.map(p => p.g.y));
    this.goo += (Math.min(185, 48 + e * 2.6) + (low - this.goo > 480 ? 90 : 0)) * dt; this.grow();
    this.pl.forEach(q => { q.px = q.x; if (q.mv) q.x = q.x0 + Math.sin(e * q.mv) * 130; if (q.t) { q.t += dt; if (q.t > 0.9) q.gone = 1; } });
    al.forEach(p => {
      const m = p.g; m.cd = Math.max(0, m.cd - dt); m.stun = Math.max(0, m.stun - dt); if (Math.abs(p.in.x) > 0.15) m.dx = Math.sign(p.in.x);
      m.vx += (p.in.x * 420 - m.vx) * Math.min(1, dt * (m.stun ? 2 : 12)); if (p.in.ta) m.buf = 0.12; m.buf = Math.max(0, (m.buf || 0) - dt); m.air = m.on ? 0 : m.air + dt;
      if (m.buf && m.air < 0.1) { m.vy = 850; m.on = false; m.air = 1; m.buf = 0; K.sfx('jump'); }
      if (p.in.tb && !m.cd) { m.cd = 1; K.sfx('dash'); al.forEach(q => { const o = q.g; if (q !== p && Math.abs(o.x - m.x) < 125 && Math.abs(o.y - m.y) < 80) { o.vx = Math.sign(o.x - m.x || m.dx) * 760; o.vy = 260; o.on = false; o.air = 1; o.stun = 0.35; q.fx('hit'); K.sfx('hit'); } }); m.punch = 0.2; }
      m.punch = Math.max(0, (m.punch || 0) - dt);
      const oy = m.y, was = m.on; m.vy -= 2300 * dt; m.x = K.clamp(m.x + m.vx * dt, 50, 1550); m.y += m.vy * dt; m.on = false;
      if (m.y > this.goo + 860) { m.y = this.goo + 860; m.vy = Math.min(0, m.vy); }
      if (m.vy <= 0 && p.in.y < 0.75) this.pl.forEach(q => { if (!m.on && !q.gone && Math.abs(m.x - q.x) < q.w / 2 + 16 && oy >= q.y - 3 && m.y <= q.y + (was ? 4 : 0)) { m.y = q.y; m.vy = 0; m.on = true; m.x += q.x - q.px; if (q.br && !q.t) q.t = 0.01; } });
      if (m.y < this.goo - 12) { if (this.kill(p)) K.sfx('fall'); }
    });
    this.pl.forEach(q => { if (q.gone) q.y = -1e6; }); if (this.over() || !this.time) this.end();
  }
  render(g, t) {
    const Y = h => 790 - (h - this.goo); g.fillStyle = K.C.rosa; g.fillRect(0, 0, 1600, 900); g.fillStyle = K.C.rosita; for (let i = 0; i < 9; i++) g.fillRect(i * 200, 0, 100, 900);
    g.fillStyle = K.C.blanco; const o = this.goo * 0.4 % 220; for (let r = -1; r < 5; r++) for (let c = 0; c < 8; c++) K.ell(g, c * 220 + (r & 1) * 110 + 40, r * 220 + o, 9, 9);
    this.pl.forEach(q => { const y = Y(q.y); if (y < -40 || y > 940) return; const x = q.x - q.w / 2 + (q.t ? Math.sin(t * 60) * 4 : 0); g.fillStyle = q.br ? K.C.ladrillo : K.C.morado; K.rr(g, x, y + 8, q.w, 30, 14); g.fill(); g.fillStyle = q.br ? K.C.naranja : q.mv ? K.C.azul : K.C.lila; K.rr(g, x, y - 4, q.w, 30, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; K.rr(g, x + 12, y, q.w - 24, 8, 4); g.fill(); });
    this.alive().forEach(p => { const m = p.g; this.guy(g, p, m.x, Y(m.y), 98, t, { run: m.on ? Math.min(1, Math.abs(m.vx) / 200) : 0, shadow: false, noName: true, rot: m.stun ? m.stun * 12 : 0 }); K.text(g, p.name, m.x, Y(m.y) - (p.crown ? 164 : 116), 16, K.C.blanco, { stroke: K.C.noche }); if (m.punch) { g.strokeStyle = K.C.blanco; g.lineWidth = 7; g.beginPath(); g.arc(m.x, Y(m.y) - 45, 90, 0, 7); g.stroke(); } });
    g.fillStyle = K.C.marron; g.beginPath(); g.moveTo(0, 900); for (let x = 0; x <= 1600; x += 40) g.lineTo(x, 782 + Math.sin(x * 0.012 + t * 2.2) * 12 + Math.sin(x * 0.03 - t * 3) * 6); g.lineTo(1600, 900); g.fill();
    g.fillStyle = K.C.cuero; for (let i = 0; i < 9; i++) K.ell(g, (i * 193 + 60) % 1600, 835 + Math.sin(t * 2 + i) * 14, 34 + i % 3 * 12, 9);
  }
});
