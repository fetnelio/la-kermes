// Cosecha Frenética: juntar, llevar y robar.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'cosecha', music: 'sup', title: 'Cosecha Frenética', rule: 'Llevá frutas a tu canasto. La dorada vale 3, pero pesa. Lo que tengas encima al final no cuenta.', how: 'Palanca para moverte. Golpear: hacés soltar una fruta.', stick: true, b: 'Golpear', time: 40 }; }
  setup() {
    this.items = []; this.next = 0; this.A = { x0: 90, x1: 1510, y0: 190, y1: 860 };
    this.zones = [[400, 290], [1200, 760], [1200, 290], [400, 760]].slice(0, this.ps.length);
    this.obs = [[130, 225, 130, 90], [1340, 225, 130, 90], [130, 735, 130, 90], [1340, 735, 130, 90]];
    this.ps.forEach((p, i) => Object.assign(p.g, { x: this.zones[i][0], y: this.zones[i][1], vx: 0, vy: 0, dx: i % 2 ? -1 : 1, dy: 0, bag: [], pts: 0, imm: 0 }));
  }
  bot(p, dt) {
    const m = p.g, z = this.zones[m.i], full = m.bag.length >= (m.want || 2);
    if ((m.bag.length && (full || this.time < 5)) || !this.items.length) { if (this.steer(p, z[0], z[1]) < 20) m.want = 1 + Math.floor(Math.random() * 3); }
    else { let b = null, d = 1e9; this.items.forEach(q => { const e = Math.hypot(q.x - m.x, q.y - m.y) - (q.v - 1) * 90; if (e < d) { d = e; b = q; } }); this.steer(p, b.x, b.y); }
    p.in.x *= 0.88; p.in.y *= 0.88;
    const f = this.near(p, this.ps); if (f.d < 90 && f.p.g.bag.length && Math.random() < dt * 2) p.in.tb = 1;
  }
  hit(p) {
    this.ps.forEach(q => {
      if (q === p) return; const m = p.g, o = q.g, d = Math.hypot(o.x - m.x, o.y - m.y);
      if (d > 125 || o.imm) return;
      const k = Math.max(1, d); o.vx += (o.x - m.x) / k * 420; o.vy += (o.y - m.y) / k * 420; q.fx('hit'); K.sfx('hit');
      if (o.bag.length) { o.imm = 1; const v = o.bag.pop(), a = K.rnd(0, 6.3); this.items.push({ x: o.x, y: o.y, v, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, z: 60, vz: 260, wait: 0.5 }); }
    });
  }
  update(dt) {
    this.next -= dt;
    if (this.next <= 0) { this.next = 1.5; if (this.items.length < 12) { const a = K.rnd(0, 6.3), r = K.rnd(0, 130); this.items.push({ x: 800 + Math.cos(a) * r * 1.5, y: 525 + Math.sin(a) * r, v: Math.random() < 0.25 ? 3 : 1, vx: 0, vy: 0, z: 260, vz: 0, wait: 0.3 }); } }
    this.items.forEach(q => { q.wait -= dt; q.x = K.clamp(q.x + q.vx * dt, 300, 1300); q.y = K.clamp(q.y + q.vy * dt, 210, 840); q.vz -= 1200 * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz = q.vz < -120 ? -q.vz * 0.45 : 0; q.vx *= 0.5; q.vy *= 0.5; } });
    this.bodies(dt, { speed: 390, dash: 260, push: 0, cd: 0.6, factor: p => (p.g.bag.indexOf(3) >= 0 ? 0.8 : 1), onB: p => this.hit(p) });
    this.ps.forEach(p => {
      const m = p.g, A = this.A; m.imm = Math.max(0, m.imm - dt);
      m.x = K.clamp(m.x, A.x0 + 36, A.x1 - 36); m.y = K.clamp(m.y, A.y0 + 36, A.y1 - 20);
      this.obs.forEach(o => { const qx = K.clamp(m.x, o[0], o[0] + o[2]), qy = K.clamp(m.y, o[1], o[1] + o[3]); let dx = m.x - qx, dy = m.y - qy, d = Math.hypot(dx, dy); if (d < 34) { if (!d) { dx = 800 - m.x; dy = 0; d = Math.abs(dx); } m.x = qx + dx / d * 34; m.y = qy + dy / d * 34; } });
      this.items = this.items.filter(q => { if (q.wait > 0 || m.bag.length >= 3 || Math.hypot(q.x - m.x, q.y - m.y) > 62) return true; m.bag.push(q.v); K.sfx('sil'); return false; });
      const z = this.zones[m.i]; if (m.bag.length && Math.hypot(z[0] - m.x, z[1] - m.y) < 80) { const s = m.bag.reduce((a, b) => a + b, 0); m.pts += s; m.bag = []; this.pop(z[0], z[1] - 110, '+' + s, K.C.amarillo); K.sfx('coin'); p.fx('good'); }
    });
    if (!this.time) this.end();
  }
  fruit(g, x, y, v) {
    if (v === 3) { g.fillStyle = K.C.mostaza; K.ell(g, x, y, 25, 27); g.fillStyle = K.C.arena; K.ell(g, x - 2, y - 2, 21, 23); g.fillStyle = K.C.blanco; K.ell(g, x - 9, y - 10, 5, 7); }
    else { g.fillStyle = K.C.bordo; K.ell(g, x, y, 20, 19); g.fillStyle = K.C.rojo; K.ell(g, x - 2, y - 2, 17, 16); }
    g.fillStyle = K.C.bosque; K.ell(g, x + 7, y - (v === 3 ? 28 : 21), 10, 5, -0.5);
  }
  render(g, t) {
    const A = this.A; g.fillStyle = K.C.turquesa; g.fillRect(0, 0, 1600, 900); g.fillStyle = K.C.violeta; K.rr(g, A.x0 - 22, A.y0 - 22, A.x1 - A.x0 + 44, A.y1 - A.y0 + 44, 40); g.fill();
    g.fillStyle = K.C.pasto; K.rr(g, A.x0, A.y0, A.x1 - A.x0, A.y1 - A.y0, 26); g.fill();
    g.fillStyle = K.C.lima; for (let i = 0; i < 6; i++) g.fillRect(A.x0 + 60 + i * 240, A.y0, 120, A.y1 - A.y0);
    g.fillStyle = K.C.cuero; K.ell(g, 800, 525, 230, 165); g.fillStyle = K.C.cuero; K.ell(g, 800, 520, 215, 150);
    this.zones.forEach((z, i) => { const p = this.ps[i], k = K.chars[p.char]; g.fillStyle = K.C.blanco; K.ell(g, z[0], z[1], 92, 68); g.fillStyle = k.c; K.ell(g, z[0], z[1], 82, 59); g.fillStyle = k.d; K.ell(g, z[0], z[1], 58, 40); K.text(g, String(p.g.pts), z[0], z[1] + 2, 40, K.C.blanco); });
    this.obs.forEach(o => { g.fillStyle = K.C.marron; K.rr(g, o[0], o[1] + 6, o[2], o[3], 12); g.fill(); g.fillStyle = K.C.arena; K.rr(g, o[0], o[1] - 34, o[2], o[3], 14); g.fill(); g.strokeStyle = K.C.cuero; g.lineWidth = 5; [30, 65, 100].forEach(q => { g.beginPath(); g.moveTo(o[0] + q, o[1] - 32); g.lineTo(o[0] + q, o[1] + o[3] - 36); g.stroke(); }); });
    const all = this.items.map(q => ({ y: q.y, f: () => { g.fillStyle = 'rgba(29,19,48,.35)'; K.ell(g, q.x, q.y + 16, 18, 7); this.fruit(g, q.x, q.y - q.z, q.v); } })).concat(this.ps.map(p => ({ y: p.g.y, f: () => { const m = p.g; this.guy(g, p, m.x, m.y + 22, 104, t, { alpha: m.imm && Math.sin(t * 40) > 0 ? 0.5 : 1 }); m.bag.forEach((v, i) => this.fruit(g, m.x, m.y - 104 - i * 38, v)); if (m.dash) { g.strokeStyle = K.C.blanco; g.lineWidth = 7; g.beginPath(); g.arc(m.x, m.y - 25, 100, 0, 7); g.stroke(); } } })));
    all.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  rankKey(p) { return p.g.pts; }
  hudScore(p) { return p.g.pts + ' pts'; }
  note(p) { return p.g.pts + ' puntos'; }
});
