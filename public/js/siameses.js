// Siameses: fútbol con cuerpos elásticos de dos cabezas. Con 4 personas, cada una maneja una cabeza;
// quien queda sin pareja maneja las dos, con dos palancas en el celular (p.in.x/y y p.in.x2/y2).
K.register(class extends K.BaseMinigame {
  static get info() { return { id: 'siameses', des: 1, music: 'sup', title: 'Siameses', rule: 'Dos cabezas, un solo cuerpo elástico. Metan la pelota en el arco de enfrente: gana el primero en llegar a 3.', how: 'Cada persona mueve una cabeza. Si jugás sin pareja, tenés dos palancas. Botón: estirar el cuerpo.', stick: true, a: 'Estirar', time: 90 }; }
  setup() {
    this.L = 640; this.A = 290; this.G = 150; this.N = 10; this.goals = [0, 0]; this.pause = 0; this.hold = 0;
    const o = K.shuffle(this.ps.slice()), k = Math.floor(o.length / 2), solo = o.length === 3 ? o[0] : null; // de a tres: una persona sola contra una pareja
    this.teams = o.length === 2 ? [[o[0]], [o[1]]] : solo ? [[solo], [o[1], o[2]]] : [o.slice(0, k), o.slice(k)];
    this.teams.forEach((t, s) => t.forEach((p, h) => { p.g.s = s; p.g.h = h; p.g.two = t.length === 1; })); this.place();
  }
  place() {
    this.bodies2 = this.teams.map((t, s) => { const b = []; for (let i = 0; i < this.N; i++) { const x = (s ? 1 : -1) * 330, y = (i / (this.N - 1) - 0.5) * 300; b.push({ x, y, px: x, py: y }); } return { n: b, len: 34 }; });
    this.ball = { x: 0, y: K.rnd(-60, 60), vx: 0, vy: 0 }; this.idle = 0;
  }
  name(s) { return this.teams[s].map(p => p.name).join(' y '); }
  bot(p) {
    const m = p.g, b = this.ball, S = m.s ? -1 : 1, B = this.bodies2[m.s].n, L = this.L, one = (h, k) => { // S: hacia dónde ataca
      const q = B[h ? this.N - 1 : 0], ax = L * S - b.x, ay = -b.y, l = Math.hypot(ax, ay) || 1, side = h ? 1 : -1; let tx = b.x - ax / l * 62 - ay / l * side * 44 * S, ty = b.y - ay / l * 62 + ax / l * side * 44 * S;
      const behind = (b.x - q.x) * S > 20; if (behind && Math.hypot(tx - q.x, ty - q.y) < 60) { tx = b.x + ax / l * 60; ty = b.y + ay / l * 60; } else if (!behind) { tx = b.x - S * 130; ty = b.y + side * 110; }
      const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 40) * (0.65 + 0.3 * Math.sin(this.el * 0.7 + m.i * 2.3 + h)); p.in['x' + k] = dx / d * f; p.in['y' + k] = dy / d * f; };
    one(m.h, ''); if (m.two) one(1, '2'); p.in.a = Math.sin(this.el * 0.9 + m.i * 2) > 0.5;
  }
  update(dt) {
    if (!this.time && !this.gold) { if (this.goals[0] === this.goals[1]) { this.gold = 1; this.time = 25; K.sfx('fanfare'); this.pop(800, 300, '¡Gol de oro!', K.C.amarillo); } else return this.end(); } else if (!this.time) return this.end();
    if (this.pause) { this.pause = Math.max(0, this.pause - dt); if (!this.pause) { if (this.goals[0] >= 3 || this.goals[1] >= 3 || this.gold) return this.end(); this.place(); } return; }
    const L = this.L, A = this.A, b = this.ball, R = 32;
    this.teams.forEach((t, s) => {
      const B = this.bodies2[s], n = B.n, want = 34 + 20 * t.filter(p => p.in.a).length / t.length; B.len += (want - B.len) * Math.min(1, dt * 8);
      n.forEach((q, i) => { const e = i === 0 || i === this.N - 1, p = e ? t[t.length === 1 ? 0 : i ? 1 : 0] : null, two = e && i && t.length === 1; let vx = (q.x - q.px) / dt, vy = (q.y - q.py) / dt; const f = Math.exp(-(e ? 5 : 2.5) * dt); vx *= f; vy *= f; if (p) { vx += (two ? p.in.x2 : p.in.x) * 4300 * dt; vy += (two ? p.in.y2 : p.in.y) * 4300 * dt; if (Math.abs(vx) > 60) q.f = vx < 0 ? -1 : 1; } const v = Math.hypot(vx, vy); if (v > 720) { vx *= 720 / v; vy *= 720 / v; } q.px = q.x; q.py = q.y; q.x += vx * dt; q.y += vy * dt; });
    });
    const f = Math.exp(-0.75 * dt); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; const bx = b.x, by = b.y, e2 = i => i === 0 || i === this.N - 1; let kx = 0, ky = 0; this.kick = Math.max(0, (this.kick || 0) - dt); // cabezazo: la cabeza le pega más fuerte que el cuerpo
    for (let it = 0; it < 6; it++) {
      this.bodies2.forEach(B => { for (let i = 1; i < this.N; i++) { const p = B.n[i - 1], q = B.n[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, k = (d - B.len) / d / 2; p.x += dx * k; p.y += dy * k; q.x -= dx * k; q.y -= dy * k; } });
      this.bodies2[0].n.forEach((p, i) => this.bodies2[1].n.forEach((q, j) => { const r = this.rad(i) + this.rad(j), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < r) { const k = (r - d) / d / 2; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k; } }));
      this.bodies2.forEach(B => B.n.forEach((q, i) => { const r = this.rad(i) + R, dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < r) { const k = (r - d) / d; b.x += dx * k * 0.85; b.y += dy * k * 0.85; q.x -= dx * k * 0.15; q.y -= dy * k * 0.15; if (e2(i) && !this.kick) { this.kick = 0.3; kx += dx / d * 330; ky += dy / d * 330; K.sfx('step'); } } const e = this.rad(i); q.x = K.clamp(q.x, -L + e, L - e); q.y = K.clamp(q.y, -A + e, A - e); }));
      if (Math.abs(b.y) > A - R) b.y = Math.sign(b.y) * (A - R); const mouth = Math.abs(b.y) < this.G - R * 0.5; if (!mouth && Math.abs(b.x) > L - R) b.x = Math.sign(b.x) * (L - R);
      const cx = Math.abs(b.x) - (L - 90), cy = Math.abs(b.y) - (A - 90); if (cx > 0 && cy > 0 && cx + cy > 72) { const k = (cx + cy - 72) / 2; b.x -= Math.sign(b.x) * k; b.y -= Math.sign(b.y) * k; } // esquinas redondeadas: la pelota no se traba
    }
    b.vx += (b.x - bx) / dt * 0.55 + kx; b.vy += (b.y - by) / dt * 0.55 + ky; const v = Math.hypot(b.vx, b.vy); if (v > 850) { b.vx *= 850 / v; b.vy *= 850 / v; }
    if (Math.abs(by) > A - R - 1 && Math.sign(b.vy) === Math.sign(by)) b.vy *= -0.6; if (Math.abs(b.y) >= this.G - R * 0.5 && Math.abs(bx) > L - R - 1 && Math.sign(b.vx) === Math.sign(bx)) b.vx *= -0.6;
    this.idle = v < 14 ? this.idle + dt : 0; if (this.idle > 5) { this.idle = 0; b.x = b.y = b.vx = b.vy = 0; this.pop(800, 300, '¡Pique!', K.C.blanco); K.sfx('beep'); }
    if (Math.abs(b.x) > L + 10) { const s = b.x > 0 ? 0 : 1; this.goals[s]++; this.last = s; this.pause = 2; K.sfx('crowd'); this.teams[s].forEach(p => p.fx('good')); this.teams[1 - s].forEach(p => p.fx('hit')); this.pop(800, 330, '¡Gol de ' + this.name(s) + '!', K.C.amarillo); }
  }
  rad(i) { return i === 0 || i === this.N - 1 ? 34 : 25; }
  render(g, t) {
    const X = 800, Y = 540, L = this.L, A = this.A, C = K.C; g.fillStyle = C.bosque; g.fillRect(0, 0, 1600, 900); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? C.verde : C.pasto; g.fillRect(X - L + i * L / 4, Y - A, L / 4, A * 2); }
    g.strokeStyle = C.blanco; g.lineWidth = 8; g.strokeRect(X - L, Y - A, L * 2, A * 2); g.beginPath(); g.moveTo(X, Y - A); g.lineTo(X, Y + A); g.stroke(); g.beginPath(); g.ellipse(X, Y, 100, 100, 0, 0, 7); g.stroke();
    [-1, 1].forEach(s => { const x = s < 0 ? X - L - 76 : X + L, c = K.chars[this.teams[s < 0 ? 0 : 1][0].char].c; g.fillStyle = C.noche; g.fillRect(x, Y - this.G, 76, this.G * 2); g.fillStyle = C.plata; for (let i = 0; i < 6; i++) g.fillRect(x, Y - this.G + i * 40 + 18, 76, 4); for (let i = 0; i < 3; i++) g.fillRect(x + 14 + i * 24, Y - this.G, 4, this.G * 2); g.fillStyle = c; g.fillRect(x, Y - this.G - 12, 76, 12); g.fillRect(x, Y + this.G, 76, 12); });
    const b = this.ball; g.fillStyle = 'rgba(29,19,48,.35)'; K.ell(g, X + b.x + 6, Y + b.y + 10, 32, 28);
    this.bodies2.forEach((B, s) => {
      const T = this.teams[s], c0 = K.chars[T[0].char], c1 = K.chars[(T[1] || T[0]).char], n = B.n, h = this.N / 2, line = (a, z, w, c, o) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = a; i <= z; i++) g.lineTo(X + n[i].x + o, Y + n[i].y + o); g.stroke(); }, w = 56 - (B.len - 34) * 0.7;
      line(0, this.N - 1, w + 18, C.noche, 0); line(0, h, w, c0.c, 0); line(h, this.N - 1, w, c1.c, 0); for (let i = 1; i < this.N - 1; i++) { g.fillStyle = i < h ? c0.d : c1.d; K.ell(g, X + n[i].x, Y + n[i].y, 7, 7); }
      [0, this.N - 1].forEach((i, k) => { const p = T[k] || T[0], q = n[i], y = Y + q.y + 40; K.guy(g, X + q.x, y, 92, p.char, { t, face: q.f || (s ? -1 : 1), shadow: false }); if (p.crown) K.crown(g, X + q.x, y - 94, 38); K.text(g, p.g.two ? p.name + (k ? ' 2' : ' 1') : p.name, X + q.x, y + 16, 16, C.blanco, { stroke: C.noche }); });
    });
    g.save(); g.translate(X + b.x, Y + b.y); g.fillStyle = C.noche; K.ell(g, 0, 0, 34, 34); g.fillStyle = C.blanco; K.ell(g, 0, 0, 29, 29); g.rotate((b.x + b.y) / 40); g.fillStyle = C.noche; K.ell(g, 0, 0, 10, 10); for (let i = 0; i < 5; i++) K.ell(g, Math.cos(i * 1.257) * 23, Math.sin(i * 1.257) * 23, 6, 6); g.restore();
    K.panel(g, 250, 116, 1100, 72, C.noche, C.blanco, this.name(0) + '  ' + this.goals[0] + ' - ' + this.goals[1] + '  ' + this.name(1), 40);
  }
  rankKey(p) { return this.goals[p.g.s]; } hudScore(p) { const n = this.goals[p.g.s]; return n + (n === 1 ? ' gol' : ' goles'); }
  note(p) { const T = this.teams[p.g.s]; return this.hudScore(p) + (T.length > 1 ? ' con ' + T.filter(q => q !== p)[0].name : ' sin ayuda'); }
  view(p) { return { k: 'ctl', s: p.g.two ? 2 : 1, a: 'Estirar', b: '', m: p.g.two ? '¡Manejás las dos!' : 'Con ' + this.teams[p.g.s].filter(q => q !== p)[0].name }; }
});
