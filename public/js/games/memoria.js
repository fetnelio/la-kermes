// Memoria Explosiva: recordar la secuencia y pararse a tiempo en el casillero correcto.
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'memoria', surv: 1, music: 'sup', title: 'Memoria Explosiva', rule: 'Memorizá la secuencia. Después, parate en el dibujo que toca, en orden: los demás pisos se abren.', how: 'Palanca para moverte. Empujar: sacás a otro de su lugar.', stick: true, b: 'Empujar' }; }
  setup() {
    this.C = 215; this.T = 0.66; this.cy = 560; this.round = 0; this.phase = ''; this.w = 0; this.grid = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    this.ps.forEach((p, i) => Object.assign(p.g, { x: [-107, 107, 107, -107][i], y: [-107, 107, -107, 107][i], vx: 0, vy: 0, dx: 1, dy: 0, fall: 0 }));
  }
  begin() { this.nextRound(); }
  nextRound() { this.round++; this.seq = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, this.round + 2); this.k = -1; this.set('MUESTRA'); this.ps.forEach(p => { p.g.mem = this.seq.map(s => (Math.random() < 0.9 ? s : Math.floor(Math.random() * 9))); }); }
  set(ph) { this.phase = ph; this.w = 0; }
  cell(m) { const c = Math.floor(m.x / this.C + 1.5), r = Math.floor(m.y / this.C + 1.5); return c < 0 || c > 2 || r < 0 || r > 2 ? -1 : r * 3 + c; }
  haunt() { const a = K.rnd(0, 6.3); this.alive().forEach(p => { p.g.vx += Math.cos(a) * 900; p.g.vy += Math.sin(a) * 900; }); return 'Ventarrón'; }
  bot(p, dt) {
    const m = p.g; p.in.x = p.in.y = 0; if (this.phase !== 'EJECUCION') return;
    if (this.w > (m.lag || (m.lag = K.rnd(0.2, 0.9)))) { const i = this.grid.indexOf(m.mem[this.k]); m.ox = m.ox || K.rnd(-55, 55); this.steer(p, (i % 3 - 1) * this.C + m.ox, (Math.floor(i / 3) - 1) * this.C + m.ox); }
    const f = this.near(p, this.alive()); if (f.d < 90 && Math.random() < dt * 0.8) p.in.tb = 1;
  }
  update(dt) {
    this.w += dt;
    this.bodies(dt, { speed: 360, dash: 480, push: 560, cd: 1 });
    const L = this.C * 1.5 - 18; this.alive().forEach(p => { p.g.x = K.clamp(p.g.x, -L, L); p.g.y = K.clamp(p.g.y, -L, L); });
    this.ps.forEach(p => { if (!p.g.alive) p.g.fall += dt; });
    if (this.phase === 'MUESTRA' && this.w > 3) { this.k = 0; this.set('EJECUCION'); K.sfx('go'); }
    else if (this.phase === 'EJECUCION' && this.w > 3.5) {
      this.set('CAIDA'); K.sfx('boom'); const ok = this.grid.indexOf(this.seq[this.k]);
      this.alive().forEach(p => { if (this.cell(p.g) !== ok) this.kill(p); else p.fx('good'); });
    } else if (this.phase === 'CAIDA') {
      // durante la caída nadie puede salirse del casillero que quedó
      const i = this.grid.indexOf(this.seq[this.k]), x = (i % 3 - 1) * this.C, y = (Math.floor(i / 3) - 1) * this.C, h = this.C / 2 - 16;
      this.alive().forEach(p => { p.g.x = K.clamp(p.g.x, x - h, x + h); p.g.y = K.clamp(p.g.y, y - h, y + h); });
      if (this.w > 1.3) { if (this.alive().length <= 1) return this.end(); this.k++; if (this.k < this.seq.length) { this.set('EJECUCION'); K.sfx('beep'); } else if (this.round >= 3) this.end(); else this.nextRound(); }
    }
  }
  icon(g, i, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 50, s / 50); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round';
    if (i === 0) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 19 : 44; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    if (i === 1) { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-70, -10, -30, -56, 0, -20); g.bezierCurveTo(30, -56, 70, -10, 0, 38); g.fill(); }
    if (i === 2) { g.beginPath(); g.arc(-4, 0, 38, 0.7, 5.6); g.quadraticCurveTo(-8, 0, 25, 24); g.fill(); }
    if (i === 3) { K.ell(g, 0, 0, 21, 21); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); g.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); g.stroke(); } }
    if (i === 4) K.poly(g, [[8, -46], [-28, 8], [-3, 8], [-10, 46], [28, -10], [3, -10]]);
    if (i === 5) { K.ell(g, -8, 0, 32, 20); K.poly(g, [[16, 0], [44, -22], [44, 22]]); g.fillStyle = 'rgba(0,0,0,.6)'; K.ell(g, -22, -5, 5, 5); }
    if (i === 6) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - 1.57; K.ell(g, Math.cos(a) * 23, Math.sin(a) * 23, 17, 17); } g.fillStyle = 'rgba(0,0,0,.45)'; K.ell(g, 0, 0, 11, 11); }
    if (i === 7) { K.rr(g, -27, -10, 54, 48, 6); g.fill(); K.poly(g, [[-42, -6], [0, -44], [42, -6]]); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-9, 10, 18, 28); }
    if (i === 8) { K.ell(g, -18, 26, 17, 13); K.ell(g, 24, 18, 17, 13); g.lineWidth = 8; g.beginPath(); g.moveTo(-5, 24); g.lineTo(-5, -34); g.lineTo(37, -42); g.lineTo(37, 16); g.stroke(); }
    g.restore();
  }
  render(g, t) {
    K.scene(g, 'cielo'); const C = this.C, T = this.T, cy = this.cy, col = ['#e63946', '#d4527f', '#2f7de1', '#ff7a1a', '#9450d6', '#128393', '#1d7530', '#8a4a16', '#2b4766'];
    const ok = this.phase === 'CAIDA' ? this.grid.indexOf(this.seq[this.k]) : -1, open = this.phase === 'CAIDA' ? (this.w < 0.9 ? 1 : 1 - (this.w - 0.9) / 0.4) : 0;
    const guy = p => { const m = p.g, y = cy + m.y * T + m.fall * m.fall * 700; if (y < 1100) this.guy(g, p, 800 + m.x, y, 112, t, m.fall ? { rot: m.fall * 6, mood: 'ko', shadow: false, noName: true } : {}); };
    g.fillStyle = '#4a2460'; K.rr(g, 800 - C * 1.5 - 16, cy - C * 1.5 * T - 12, C * 3 + 32, C * 3 * T + 60, 24); g.fill();
    for (let i = 0; i < 9; i++) {
      const x = 800 + (i % 3 - 1) * C, y = cy + (Math.floor(i / 3) - 1) * C * T, gone = ok >= 0 && i !== ok ? open : 0, s = 1 - gone;
      g.fillStyle = '#1d1330'; g.fillRect(x - C / 2 + 5, y - C * T / 2 + 4, C - 10, C * T - 8); if (s <= 0.02) continue;
      g.fillStyle = col[this.grid[i]]; K.rr(g, x - (C / 2 - 5) * s, y - (C * T / 2 - 4) * s, (C - 10) * s, (C * T - 8) * s, 14 * s); g.fill(); g.save(); g.translate(x, y); g.scale(1, 0.8); this.icon(g, this.grid[i], 0, 0, 50 * s); g.restore();
    }
    this.ps.slice().sort((a, b) => a.g.y - b.g.y).forEach(guy);
    g.fillStyle = '#4a2460'; K.rr(g, 420, 108, 760, 180, 30); g.fill(); g.fillStyle = '#1d1330'; K.rr(g, 434, 122, 732, 152, 20); g.fill();
    if (this.phase === 'MUESTRA') this.seq.forEach((s, i) => { const x = 800 + (i - (this.seq.length - 1) / 2) * 140; g.fillStyle = col[s]; K.rr(g, x - 60, 134, 120, 126, 18); g.fill(); this.icon(g, s, x, 190, 40); K.text(g, String(i + 1), x, 246, 26, '#fff'); });
    else if (this.phase === 'EJECUCION') { K.text(g, '¡Andá al dibujo ' + (this.k + 1) + ' de ' + this.seq.length + '!', 800, 180, 52, '#fff'); g.fillStyle = '#ffc21a'; g.fillRect(500, 226, 600 * (1 - this.w / 3.5), 18); }
    else if (this.phase === 'CAIDA') { g.fillStyle = col[this.seq[this.k]]; K.rr(g, 740, 134, 120, 126, 18); g.fill(); this.icon(g, this.seq[this.k], 800, 196, 46); }
    else K.text(g, 'Mirá esta pantalla…', 800, 200, 52, '#fff');
  }
  view(p) { const v = super.view(p); if (v.k === 'ctl') v.m = this.phase === 'MUESTRA' ? '¡Memorizá!' : ''; return v; }
});
