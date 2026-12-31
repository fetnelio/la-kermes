// El botín (extra, fuera de la spec): la pantalla del celular guarda un secreto.
K.chest = function (g, x, y, v, nc, op, isBomb, wob) {
      const w = Math.min(190, 1150 / nc); g.save(); g.translate(x, y); g.scale(w / 190, w / 190); g.rotate(wob * 0.008);
      g.fillStyle = 'rgba(40,20,60,.25)'; K.ell(g, 0, 4, 112, 20);
      if (op) {
        g.fillStyle = '#6b3514'; K.rr(g, -95, -205, 190, 72, 26); g.fill(); g.fillStyle = '#3a1a08'; K.rr(g, -88, -140, 176, 40, 8); g.fill();
        if (isBomb) { g.fillStyle = '#1d1330'; K.ell(g, 0, -140, 44, 44); g.strokeStyle = '#ffc21a'; g.lineWidth = 7; g.beginPath(); g.moveTo(24, -178); g.quadraticCurveTo(44, -206, 62, -190); g.stroke(); g.fillStyle = '#ff7a1a'; K.ell(g, 64, -190, 11, 11); }
        else { g.fillStyle = '#ffc21a'; [-60, -30, 0, 30, 60, -45, -15, 15, 45].forEach((q, k) => K.ell(g, q, k > 4 ? -146 : -128, 20, 17)); }
      } else { g.fillStyle = '#b8651f'; g.beginPath(); g.moveTo(-95, -108); g.bezierCurveTo(-95, -200, 95, -200, 95, -108); g.fill(); g.fillStyle = '#ffc21a'; g.fillRect(-70, -164, 18, 56); g.fillRect(52, -164, 18, 56); }
      g.fillStyle = '#9a4d14'; K.rr(g, -95, -112, 190, 112, 12); g.fill(); g.fillStyle = '#ffc21a'; g.fillRect(-95, -112, 190, 12); g.fillRect(-70, -112, 18, 112); g.fillRect(52, -112, 18, 112);
      g.fillStyle = '#fff'; K.ell(g, 0, -52, 42, 42); K.text(g, String(v), 0, -50, 58, '#4a2460');
      g.restore();
    };
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'botin', title: 'El Botín', rule: 'Elegí un cofre en secreto. Si nadie más lo eligió, te llevás las monedas. Uno esconde una bomba.', how: 'Mirá tu celu: a uno le toca saber dónde está la bomba. Puede avisar… o mentir.' }; }
  setup() {
    const n = this.ps.length; this.nc = n <= 2 ? 3 : 4; this.order = K.shuffle(this.ps); this.r = 0; this.open = -1; this.st = ''; this.w = 0; this.vals = n <= 2 ? [1, 2, 4] : [1, 2, 3, 5];
    this.ps.forEach((p, i) => Object.assign(p.g, { coins: 0, pick: -1, x: this.home(i), y: 820, d: 0, vx: 0 }));
  }
  home(i) { return 800 + (i - (this.ps.length - 1) / 2) * 230; }
  cx(i) { return 800 + (i - (this.nc - 1) / 2) * 300; }
  begin() { this.round(); }
  round() {
    this.r++; this.st = 'pick'; this.w = 0; this.open = -1; this.vals = K.shuffle(this.nc === 3 ? [1, 2, 4] : [1, 2, 3, 5]).map(v => (this.r === 5 ? v * 2 : v));
    this.bad = Math.floor(Math.random() * this.nc); this.spy = this.order[(this.r - 1) % this.ps.length]; this.spy.fx('tip');
    this.ps.forEach(p => { p.g.pick = -1; p.g.d = 0; p.g.wait = K.rnd(1.5, 5); });
  }
  bot(p) { const m = p.g; if (this.st === 'pick' && m.pick < 0 && this.w > m.wait) { const o = this.vals.map((v, i) => i).filter(i => p !== this.spy || i !== this.bad); m.pick = o[Math.floor(Math.random() * o.length)]; } }
  update(dt) {
    this.w += dt; const st = this.st, ps = this.ps;
    ps.forEach((p, i) => { const m = p.g, away = st !== 'pick' && m.pick >= 0, mates = ps.filter(q => q.g.pick === m.pick), tx = away ? this.cx(m.pick) + (mates.indexOf(p) - (mates.length - 1) / 2) * 75 : this.home(i), ty = away ? 690 : 820; m.vx = Math.abs(tx - m.x) > 5 ? 200 : 0; if (m.vx) m.dx = Math.sign(tx - m.x); m.x += (tx - m.x) * Math.min(1, dt * 5); m.y += (ty - m.y) * Math.min(1, dt * 5); });
    if (st === 'pick') {
      ps.forEach(p => { const q = p.in.pick; if (!p.bot && q && q.r === this.r && Number.isInteger(q.v) && q.v >= 0 && q.v < this.nc) p.g.pick = q.v; });
      if (this.w > 15 || (this.w > 2.5 && ps.every(p => p.g.pick >= 0 || !p.online))) { this.st = 'walk'; this.w = 0; }
    } else if (st === 'walk') { if (this.w > 1.3) { this.st = 'open'; this.w = 0.6; } }
    else if (st === 'open') {
      if (this.w < 1) return; this.w = 0; this.open++; const o = this.open; if (o >= this.nc) { this.st = 'rest'; return; }
      const who = ps.filter(p => p.g.pick === o); if (!who.length) this.w = 0.5;
      if (o === this.bad) { K.sfx('boom'); who.forEach(p => { p.g.coins = Math.max(0, p.g.coins - 3); p.g.d = -1; p.fx('fall'); }); this.pop(this.cx(o), 400, who.length ? '−3' : '¡Bum!', '#e63946'); }
      else if (who.length === 1) { K.sfx('coin'); who[0].g.coins += this.vals[o]; who[0].fx('good'); this.pop(this.cx(o), 400, '+' + this.vals[o], '#ffc21a'); }
      else if (who.length) { K.sfx('none'); this.pop(this.cx(o), 400, '¡Repetido!', '#fff'); }
    } else if (this.w > 1.8) { if (this.r >= 5) this.end(); else this.round(); }
  }
  render(g, t) {
    K.scene(g, 'lobby'); const pick = this.st === 'pick';
    if (this.r) { g.fillStyle = '#4a2460'; K.rr(g, 330, 112, 940, 90, 34); g.fill(); K.text(g, pick ? 'Uno de ustedes sabe dónde está la bomba' : 'A ver esos cofres…', 800, 159, 42, '#fff'); K.text(g, this.r === 5 ? 'Última ronda: ¡vale doble!' : 'Ronda ' + this.r + ' de 5', 800, 238, 38, '#ffc21a', { stroke: '#4a2460' }); if (pick) K.text(g, String(Math.max(0, Math.ceil(15 - this.w))), 800, 60, 60, '#fff', { stroke: '#4a2460' }); }
    for (let i = 0; i < this.nc; i++) K.chest(g, this.cx(i), 590, this.vals[i], this.nc, this.open >= i, i === this.bad, pick ? Math.sin(t * 4 + i) * 3 : 0);
    this.ps.forEach(p => { const m = p.g; this.guy(g, p, m.x, m.y, 108, t, { mood: m.d < 0 ? 'ko' : '' }); if (pick && m.pick >= 0) { g.fillStyle = '#36b04a'; K.ell(g, m.x, m.y - 140, 21, 21); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(m.x - 9, m.y - 140); g.lineTo(m.x - 2, m.y - 132); g.lineTo(m.x + 10, m.y - 148); g.stroke(); } });
  }
  rankKey(p) { return p.g.coins; }
  hudScore(p) { return p.g.coins + (p.g.coins === 1 ? ' moneda' : ' monedas'); }
  note(p) { return this.hudScore(p); }
  view(p) { return this.st === 'pick' ? { k: 'pick', r: this.r, o: this.vals, tip: p === this.spy ? this.bad : -1, m: '' } : { k: 'look', m: this.hudScore(p) }; }
});
