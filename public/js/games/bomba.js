// Relevo de la Bomba: persecución de costado, dos niveles, rampas y trampolines.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'bomba', surv: 1, lives: 2, music: 'sup', title: 'Relevo de la Bomba', rule: 'Si tenés la bomba, tocá a alguien para pasársela. Nadie sabe cuándo explota. Tenés 2 vidas.', how: 'Palanca para moverte, y hacia abajo para bajar de nivel. Saltar. Pasar: entregás la bomba de cerca.', stick: true, a: 'Saltar', b: 'Pasar' }; }
  setup() {
    // superficies de una sola vía: [x0, y0, x1, y1]
    this.surf = [[0, 780, 1600, 780], [230, 780, 560, 500], [560, 500, 1040, 500], [1040, 500, 1370, 780]];
    this.tramp = [[40, 160], [1440, 1560]]; this.h = null; this.pause = 0; this.boom = null;
    this.ps.forEach((p, i) => Object.assign(p.g, { x: [330, 1270, 640, 960][i], y: i < 2 ? 780 : 500, vx: 0, vy: 0, dx: i % 2 ? -1 : 1, on: true, air: 0 }));
  }
  begin() { this.arm(); }
  free() { return this.alive().filter(p => !p.g.safe); }
  arm() { const a = this.free().length ? this.free() : this.alive(); if (!a.length) { this.pause = 0.3; return; } this.h = a[Math.floor(Math.random() * a.length)]; this.fuse = K.rnd(8, 13); this.grace = 0.75; this.h.fx('tip'); }
  give(q) { this.h = q; this.grace = 0.75; q.fx('hit'); K.sfx('beep'); }
  bot(p, dt) {
    const m = p.g; m.think = (m.think || 0) - dt; const o = this.h === p ? this.near(p, this.free()).p : this.h; if (!o) { p.in.x = 0; return; }
    const dx = o.g.x - m.x, dy = o.g.y - m.y;
    if (this.h === p) { p.in.x = Math.abs(dx) > 15 ? Math.sign(dx) * 0.9 : 0; p.in.y = dy > 120 && m.y < 600 ? 1 : 0; if (m.on && dy < -80 && Math.abs(dx) < 260 && Math.random() < dt * 4) p.in.ta = 1; if (Math.hypot(dx, dy) < 115) p.in.tb = Math.random() < dt * 6 ? 1 : 0; }
    else {
      if (m.think < 0) { m.think = K.rnd(0.25, 0.6); m.run = Math.abs(dx) < 520 || Math.abs(dy) < 60 ? -Math.sign(dx || 1) : K.rnd(-1, 1); if (m.x < 170 && m.run < 0 && Math.abs(dx) < 260) m.run = 1; if (m.x > 1430 && m.run > 0 && Math.abs(dx) < 260) m.run = -1; }
      p.in.x = m.run || 0; p.in.y = 0; if (m.on && Math.abs(dx) < 170 && Math.random() < dt * 6) p.in.ta = 1;
    }
  }
  respawn(p) { Object.assign(p.g, { x: K.rnd(620, 980), y: 200, on: false, air: 1 }); }
  update(dt) {
    if (this.boom) this.boom.t += dt;
    this.ps.forEach(p => {
      const m = p.g; if (!m.alive) return;
      const sp = 400 * (this.h === p ? 1.15 : 1); m.vx += (p.in.x * sp - m.vx) * Math.min(1, dt * 12); if (Math.abs(p.in.x) > 0.15) m.dx = Math.sign(p.in.x);
      if (p.in.ta) m.buf = 0.12; m.buf = Math.max(0, (m.buf || 0) - dt); m.air = m.on ? 0 : m.air + dt;
      if (m.buf && m.air < 0.1) { m.vy = -860; m.on = false; m.air = 1; m.buf = 0; K.sfx('dash'); }
      const oy = m.y, was = m.on; m.vy += 2300 * dt; m.x = K.clamp(m.x + m.vx * dt, 45, 1555); m.y += m.vy * dt; m.on = false;
      if (m.vy >= 0) {
        let best = null; this.surf.forEach((s, i) => { if (m.x < s[0] || m.x > s[2]) return; const y = s[1] + (s[3] - s[1]) * (m.x - s[0]) / (s[2] - s[0]); if (i && p.in.y > 0.6) return; const tol = was ? 16 : 2; if (oy <= y + tol && m.y >= y - (was ? 16 : 0) && (best === null || y < best)) best = y; });
        if (best !== null) { m.y = best; m.vy = 0; m.on = true; }
        if (m.on && m.y > 770 && this.tramp.some(q => m.x > q[0] && m.x < q[1])) { m.vy = -1320; m.on = false; m.air = 1; K.sfx('dash'); }
      }
    });
    if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { if (this.over()) return this.end(); this.arm(); } return; }
    if (!this.h) return;
    this.grace = Math.max(0, this.grace - dt); const was = this.fuse; this.fuse -= dt;
    if (this.fuse < 3 && Math.ceil(was * 2) !== Math.ceil(this.fuse * 2)) K.sfx('beep');
    if (!this.grace) { const f = this.near(this.h, this.free()); if (f.p && (f.d < 66 || (this.h.in.tb && f.d < 135))) this.give(f.p); }
    if (this.fuse <= 0) { const m = this.h.g; this.boom = { x: m.x, y: m.y - 50, t: 0 }; m.safe = 0; this.kill(this.h); this.h = null; K.sfx('boom'); this.pause = 1.6; }
  }
  render(g, t) {
    K.scene(g, 'lobby'); const s = this.surf;
    g.fillStyle = 'rgba(74,36,96,.35)'; K.poly(g, [[230, 780], [560, 500], [1040, 500], [1370, 780]]);
    g.fillStyle = K.C.rojo; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? K.C.blanco : K.C.rojo; g.fillRect(560 + i * 60, 500, 60, 40); }
    g.lineCap = 'round'; g.strokeStyle = K.C.violeta; g.lineWidth = 26; [1, 3].forEach(i => { g.beginPath(); g.moveTo(s[i][0], s[i][1] + 12); g.lineTo(s[i][2], s[i][3] + 12); g.stroke(); }); g.fillStyle = K.C.violeta; g.fillRect(550, 498, 500, 14);
    g.fillStyle = K.C.cuero; g.fillRect(0, 780, 1600, 120); g.fillStyle = K.C.arena; g.fillRect(0, 780, 1600, 26);
    this.tramp.forEach(q => { const c = (q[0] + q[1]) / 2; g.fillStyle = K.C.violeta; g.fillRect(q[0] + 8, 770, 12, 34); g.fillRect(q[1] - 20, 770, 12, 34); g.fillStyle = K.C.azul; K.ell(g, c, 772, 64, 15); g.fillStyle = K.C.cielo; K.ell(g, c, 769, 48, 9); });
    this.alive().forEach(p => { const m = p.g; this.guy(g, p, m.x, m.y, 104, t, { run: m.on ? Math.min(1, Math.abs(m.vx) / 200) : 0, shadow: m.on, noName: true }); K.text(g, p.name, m.x, m.y - (this.h === p ? 190 : p.crown ? 170 : 122), 16, K.C.blanco, { stroke: K.C.noche }); });
    if (this.h) { const m = this.h.g, hot = this.fuse < 3, r = 32 + (hot ? Math.abs(Math.sin(t * 14)) * 9 : Math.sin(t * 6) * 2), y = m.y - 132; g.fillStyle = hot && Math.sin(t * 28) > 0 ? K.C.rojo : K.C.noche; K.ell(g, m.x, y, r, r); g.fillStyle = 'rgba(255,255,255,.5)'; K.ell(g, m.x - 11, y - 12, 6, 8); g.strokeStyle = K.C.marron; g.lineWidth = 6; g.beginPath(); g.moveTo(m.x + 16, y - 26); g.quadraticCurveTo(m.x + 26, y - 46, m.x + 40, y - 40); g.stroke(); g.fillStyle = [K.C.amarillo, K.C.naranja][Math.floor(t * 12) % 2]; K.ell(g, m.x + 42, y - 41, 10, 10); if (hot) K.text(g, String(Math.max(1, Math.ceil(this.fuse))), m.x, y + 2, 32, K.C.blanco); }
    if (this.boom && this.boom.t < 0.9) { const b = this.boom, k = b.t / 0.9; g.globalAlpha = 1 - k; [[K.C.rojo, 260], [K.C.naranja, 190], [K.C.arena, 110]].forEach(c => { g.fillStyle = c[0]; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, r = c[1] * (0.35 + k) * (i % 2 ? 0.7 : 1); g.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } g.fill(); }); g.globalAlpha = 1; }
  }
  view(p) { const v = super.view(p); if (v.k === 'ctl') { v.m = this.h === p ? '¡Tenés la bomba!' : ''; v.hot = this.h === p ? 1 : 0; } return v; }
});
