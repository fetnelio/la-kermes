// El botín (extra, fuera de la spec): la pantalla del celular guarda un secreto.
K.chest = function (g, x, y, v, nc, op, isBomb, wob) {
      const w = Math.min(190, 1150 / nc); g.save(); g.translate(x, y); g.scale(w / 190, w / 190); g.rotate(wob * 0.008);
      g.fillStyle = 'rgba(40,20,60,.25)'; K.ell(g, 0, 4, 112, 20);
      if (op) {
        g.fillStyle = K.C.cafe; K.rr(g, -95, -205, 190, 72, 26); g.fill(); g.fillStyle = K.C.noche; K.rr(g, -88, -140, 176, 40, 8); g.fill();
        if (isBomb) { g.fillStyle = K.C.noche; K.ell(g, 0, -140, 44, 44); g.strokeStyle = K.C.amarillo; g.lineWidth = 7; g.beginPath(); g.moveTo(24, -178); g.quadraticCurveTo(44, -206, 62, -190); g.stroke(); g.fillStyle = K.C.naranja; K.ell(g, 64, -190, 11, 11); }
        else { g.fillStyle = K.C.amarillo; [-60, -30, 0, 30, 60, -45, -15, 15, 45].forEach((q, k) => K.ell(g, q, k > 4 ? -146 : -128, 20, 17)); }
      } else { g.fillStyle = K.C.cuero; g.beginPath(); g.moveTo(-95, -108); g.bezierCurveTo(-95, -200, 95, -200, 95, -108); g.fill(); g.fillStyle = K.C.amarillo; g.fillRect(-70, -164, 18, 56); g.fillRect(52, -164, 18, 56); }
      g.fillStyle = K.C.marron; K.rr(g, -95, -112, 190, 112, 12); g.fill(); g.fillStyle = K.C.amarillo; g.fillRect(-95, -112, 190, 12); g.fillRect(-70, -112, 18, 112); g.fillRect(52, -112, 18, 112);
      g.fillStyle = K.C.blanco; K.ell(g, 0, -52, 42, 42); K.text(g, String(v), 2, -48, 48, K.C.violeta);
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
      if (o === this.bad) { K.sfx('boom'); who.forEach(p => { p.g.coins = Math.max(0, p.g.coins - 3); p.g.d = -1; p.fx('fall'); }); this.pop(this.cx(o), 400, who.length ? '−3' : '¡Bum!', K.C.rojo); }
      else if (who.length === 1) { K.sfx('coin'); who[0].g.coins += this.vals[o]; who[0].fx('good'); this.pop(this.cx(o), 400, '+' + this.vals[o], K.C.amarillo); }
      else if (who.length) { K.sfx('none'); this.pop(this.cx(o), 400, '¡Repetido!', K.C.blanco); }
    } else if (this.w > 1.8) { if (this.r >= 5) this.end(); else this.round(); }
  }
  render(g, t) {
    K.scene(g, 'lobby'); const pick = this.st === 'pick';
    if (this.r) {
      K.panel(g, 130, 112, 1340, 88, K.C.violeta, K.C.blanco, pick ? 'Uno de ustedes sabe dónde está la bomba' : 'A ver esos cofres…', 32);
      K.text(g, this.r === 5 ? 'Última ronda: ¡vale doble!' : 'Ronda ' + this.r + ' de 5', 800, 240, 24, K.C.amarillo, { stroke: K.C.noche });
      if (pick) K.panel(g, 728, 16, 144, 80, K.C.noche, K.C.blanco, String(Math.max(0, Math.ceil(15 - this.w))), 48);
    }
    for (let i = 0; i < this.nc; i++) K.chest(g, this.cx(i), 590, this.vals[i], this.nc, this.open >= i, i === this.bad, pick ? Math.sin(t * 4 + i) * 3 : 0);
    this.ps.forEach(p => { const m = p.g; this.guy(g, p, m.x, m.y, 108, t, { mood: m.d < 0 ? 'ko' : '' }); if (pick && m.pick >= 0) { g.fillStyle = K.C.verde; K.ell(g, m.x, m.y - 140, 21, 21); g.strokeStyle = K.C.blanco; g.lineWidth = 6; g.beginPath(); g.moveTo(m.x - 9, m.y - 140); g.lineTo(m.x - 2, m.y - 132); g.lineTo(m.x + 10, m.y - 148); g.stroke(); } });
  }
  rankKey(p) { return p.g.coins; }
  hudScore(p) { return p.g.coins + (p.g.coins === 1 ? ' moneda' : ' monedas'); }
  note(p) { return this.hudScore(p); }
  view(p) { return this.st === 'pick' ? { k: 'pick', r: this.r, o: this.vals, tip: p === this.spy ? this.bad : -1, m: '' } : { k: 'look', m: this.hudScore(p) }; }
});
