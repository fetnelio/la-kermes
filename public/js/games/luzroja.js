// Luz Roja, Luz Verde Extremo: carrera con un vigilante que se da vuelta.
K.granny = function (g, x, y, s, e, t) {
      const look = s === 'look' || (s === 'turn' && e > 0.15);
      g.save(); g.translate(x, y); if (s === 'turn') g.scale(Math.max(0.15, Math.abs(e - 0.15) / 0.3), 1);
      g.fillStyle = 'rgba(40,20,60,.25)'; K.ell(g, 0, 0, 90, 18);
      g.fillStyle = '#9450d6'; K.poly(g, [[-42, -210], [42, -210], [92, -6], [-92, -6]]);
      g.fillStyle = '#fff'; [[-40, -60], [10, -40], [44, -90], [-14, -110], [-52, -22], [50, -26]].forEach(d => K.ell(g, d[0], d[1], 8, 8));
      g.fillStyle = '#f2b48c'; K.ell(g, 0, -255, 56, 58);
      g.fillStyle = '#e9e6f0'; K.ell(g, 0, -322, 30, 27);
      if (look) {
        K.ell(g, 0, -290, 56, 26); g.fillStyle = '#fff'; K.ell(g, -22, -252, 20, 20); K.ell(g, 22, -252, 20, 20);
        g.strokeStyle = '#1d1330'; g.lineWidth = 5; [-22, 22].forEach(q => { g.beginPath(); g.arc(q, -252, 20, 0, 7); g.stroke(); });
        g.fillStyle = '#1d1330'; const sc = Math.sin(t * 5) * 4; K.ell(g, -28, -250 + sc, 7, 8); K.ell(g, 16, -250 + sc, 7, 8);
        g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -218); g.lineTo(14, -218); g.stroke();
      } else { K.ell(g, 0, -262, 58, 56); g.strokeStyle = '#c9c3d8'; g.lineWidth = 4; [16, 30, 44].forEach(q => { g.beginPath(); g.ellipse(0, -262, q, q, 0, 0.3, 2.8); g.stroke(); }); }
      g.restore();
    };
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'luzroja', music: '', title: 'Luz Roja, Luz Verde', rule: 'Corré mientras la abuela no mira. Si te ve en movimiento, retrocedés.', how: 'Alterná A y B rápido para correr. Ojo: tardás un poquito en frenar.', a: 'A', b: 'B', time: 60 }; }
  setup() {
    this.VMAX = 130; this.st = 'ESPALDAS'; this.w = 0; this.T = 3; this.mud = [K.rnd(200, 300), K.rnd(480, 580), K.rnd(740, 830)]; this.done1 = 0; this.fin = 0;
    this.ps.forEach(p => Object.assign(p.g, { X: 0, v: 0, last: '', stun: 0, place: 0, beat: 0, react: 0.2 }));
  }
  bot(p, dt) {
    const m = p.g; m.beat -= dt; const go = this.st === 'ESPALDAS' || (this.st === 'ADVERTENCIA' && this.w < m.react);
    if (go && m.beat <= 0) { m.beat = m.pace || (m.pace = K.rnd(0.13, 0.17)); if (m.last === 'A') p.in.tb = 1; else p.in.ta = 1; }
  }
  update(dt) {
    this.w += dt;
    if (this.st === 'ESPALDAS' && this.w > this.T) { this.st = 'ADVERTENCIA'; this.w = 0; K.sfx('turn'); this.ps.forEach(p => { p.g.react = K.rnd(0, 0.36); }); }
    else if (this.st === 'ADVERTENCIA' && this.w > 0.8) { this.st = 'MIRANDO'; this.w = 0; this.T = K.rnd(1.5, 2.5); }
    else if (this.st === 'MIRANDO' && this.w > this.T) { this.st = 'ESPALDAS'; this.w = 0; this.T = K.rnd(2, 4.5); }
    this.ps.forEach(p => {
      const m = p.g; if (m.place) return;
      if (m.stun) { m.stun = Math.max(0, m.stun - dt); m.v = 0; m.X += (m.to - m.X) * Math.min(1, dt * 7); return; }
      if (p.in.ta && m.last !== 'A') { m.v += 45; m.last = 'A'; }
      if (p.in.tb && m.last !== 'B') { m.v += 45; m.last = 'B'; }
      m.v = Math.min(this.VMAX, m.v) * Math.exp(-4 * dt);
      m.mud = this.mud.some(q => Math.abs(q - m.X) < 35); m.X += m.v * dt * (m.mud ? 0.5 : 1);
      // 150 ms de tolerancia por lo que tarda en llegar el toque desde el celular
      if (this.st === 'MIRANDO' && this.w > 0.15 && m.v / this.VMAX > 0.05) { m.stun = 1; m.to = Math.max(0, m.X - 150); m.v = 0; K.sfx('caught'); p.fx('fall'); return; }
      if (m.X >= 1000) { m.X = 1000; m.place = ++this.done1; m.v = 0; K.sfx('coin'); p.fx('good'); }
    });
    if (this.done1) this.fin += dt;
    if (this.fin > 5 || this.done1 === this.ps.length || !this.time) this.end();
  }
  render(g, t) {
    K.scene(g, 'pista');
    const n = this.ps.length, lh = 130, top = 330 + (520 - lh * n) / 2, sx = X => 130 + X * 1.14;
    g.fillStyle = '#e8743b'; g.fillRect(60, top - 12, 1300, lh * n + 24);
    this.mud.forEach(q => { for (let i = 0; i < n; i++) { g.fillStyle = '#7a4a22'; K.ell(g, sx(q), top + lh * (i + 0.62), 52, 34); g.fillStyle = '#935e30'; K.ell(g, sx(q) - 10, top + lh * (i + 0.58), 30, 16); } });
    g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(60, top + i * lh); g.lineTo(1360, top + i * lh); g.stroke(); }
    for (let i = 0; i < lh * n / 26; i++) for (let k = 0; k < 2; k++) { g.fillStyle = (i + k) % 2 ? '#fff' : '#1d1330'; g.fillRect(1270 + k * 26, top + i * 26, 26, 26); }
    this.ps.forEach((p, i) => { const m = p.g, x = sx(m.X) + (m.place ? 40 : 0), y = top + lh * (i + 0.8); m.vx = m.v * 2; this.guy(g, p, x, y, 108, t); if (m.stun) K.text(g, '¡Te vi!', x, y - 120, 40, '#e63946', { stroke: '#fff' }); if (m.place) K.text(g, m.place + 'º', x + 80, y - 45, 54, '#ffc21a', { stroke: '#4a2460' }); });
    const s = { ESPALDAS: 'chant', ADVERTENCIA: 'turn', MIRANDO: 'look' }[this.st]; g.save(); g.translate(1475, 800); g.scale(1.15, 1.15); K.granny(g, 0, 0, s, this.st === 'ADVERTENCIA' ? this.w * 0.5 : this.w, t); g.restore();
    const L = { ESPALDAS: ['¡Corré!', '#36b04a'], ADVERTENCIA: ['¡Ojo…!', '#ff9d00'], MIRANDO: ['¡Quietos!', '#e63946'] }[this.st];
    g.fillStyle = L[1]; K.rr(g, 560, 130, 480, 120, 44); g.fill(); K.text(g, L[0], 800, 193, 80, '#fff');
  }
  rankKey(p) { return p.g.place ? 10000 - p.g.place : Math.floor(p.g.X); }
  hudScore(p) { return p.g.place ? 'llegó ' + p.g.place + 'º' : Math.floor(p.g.X) + ' m'; }
  note(p) { return p.g.place ? 'llegó a la meta' : 'recorrió ' + Math.floor(p.g.X) + ' de 1000'; }
  view(p) { const v = super.view(p); v.m = p.g.place ? '¡Llegaste!' : p.g.stun ? '¡Te vio!' : ''; return v; }
});
