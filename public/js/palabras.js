// Juegos de palabras. El celular elige opciones o escribe; la tele valida y puntúa.
// Vistas que entiende el celular (pad.js):
//   { k: 'opts', r, t, o: [..], c }  tocar una opción -> p.in.pick = { r, v }
//   { k: 'txt', r, t, n }            escribir y mandar -> p.in.txt = { r, s, i }  (i: número de envío)
//   { k: 'form', r, t, f: [..], n }  varios renglones, viajan mientras se escriben -> p.in.txt = { r, s: [..], d }
//   { k: 'vote', r, t, o: [..] }     marcar varias -> p.in.txt = { r, s: [índices] }
(function () {
  K.norm = s => String(s || '').toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/[^a-z0-9ñ]/g, '');
  // Reparte sin repetir hasta agotar la lista; se acuerda entre partidas.
  const fresh = (key, list, n) => {
    let used = []; try { used = JSON.parse(localStorage.getItem('kermes-pal-' + key)) || []; } catch (e) {}
    let free = list.map((x, i) => i).filter(i => used.indexOf(i) < 0); if (free.length < n) { used = []; free = list.map((x, i) => i); }
    const pick = K.shuffle(free).slice(0, n); try { localStorage.setItem('kermes-pal-' + key, JSON.stringify(used.concat(pick))); } catch (e) {}
    return pick.map(i => list[i]);
  };
  // Parte un texto en renglones y lo centra en (x, y).
  const wrap = (g, s, x, y, px, c, w, o) => {
    const max = Math.floor(w / px), L = ['']; String(s).split(' ').forEach(p => { const l = L[L.length - 1]; if (l && l.length + 1 + p.length > max) L.push(p); else L[L.length - 1] = l ? l + ' ' + p : p; });
    L.forEach((l, i) => K.text(g, l, x, y + (i - (L.length - 1) / 2) * px * 1.6, px, c, o)); return L.length;
  };
  let serial = Date.now() % 1e6; // identifica cada paso, también entre partidas
  const Word = class extends K.BaseMinigame {
    setup() { this.st = ''; this.w = 0; this.r = 0; this.ps.forEach(p => { p.g.pts = 0; }); }
    go(st) { this.st = st; this.w = 0; this.r = ++serial; this.ps.forEach(p => { p.g.wait = K.rnd(0, 1); p.g.sent = 0; p.in.pick = null; p.in.txt = null; }); } // r cambia: lo que llegue del paso anterior se descarta
    human(p) { return !p.bot && !p.kbd; }
    pick(p, n) { const q = p.in.pick; return q && q.r === this.r && Number.isInteger(q.v) && q.v >= 0 && q.v < n ? q.v : -1; }
    txt(p) { const q = p.in.txt; return q && q.r === this.r ? q : null; }
    add(p, n) { p.g.pts += n; p.g.gain = n; if (n > 0) p.fx('good'); else if (n < 0) p.fx('fall'); }
    rankKey(p) { return p.g.pts; } hudScore(p) { return p.g.pts + ' pts'; } note(p) { return p.g.pts + ' puntos'; }
    bg(g) { K.scene(g, 'lobby'); }
    bar(g, y, f) { g.fillStyle = K.C.noche; g.fillRect(400, y, 800, 24); g.fillStyle = f < 0.25 ? K.C.rojo : K.C.amarillo; g.fillRect(404, y + 4, 792 * K.clamp(f, 0, 1), 16); }
    // fila de personajes al pie: tick marca a los que ya jugaron
    cast(g, t, y, tick, say) { const n = this.ps.length; this.ps.forEach((p, i) => { const x = 800 + (i - (n - 1) / 2) * 300; this.guy(g, p, x, y, 100, t, {}); if (tick && tick(p)) { g.fillStyle = K.C.verde; g.fillRect(x + 44, y - 110, 36, 36); g.strokeStyle = K.C.blanco; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 52, y - 92); g.lineTo(x + 59, y - 84); g.lineTo(x + 73, y - 100); g.stroke(); } const s = say && say(p); if (s) K.text(g, s, x, y - 150, 24, K.C.blanco, { stroke: K.C.noche }); }); }
  };

  // ---------- El Tablero ----------
  K.register(class extends Word {
    static get info() { return { id: 'tablero', pal: 1, music: '', title: 'El Tablero', rule: 'Elegí tema y valor. El primero que toca contesta: si acierta suma, si le pifia resta.', how: 'Leé la pista en la tele. Tocá ¡LA SÉ! sólo si la sabés: después elegís la respuesta en el celu.' }; }
    setup() {
      super.setup(); const D = K.datos.tablero; this.cats = fresh('temas', Object.keys(D), 3);
      this.cells = []; this.cats.forEach(c => { const q = D[c], a = Math.random() < 0.5 ? 0 : 1, b = Math.random() < 0.5 ? 3 : 4; [q[a], q[2], q[b]].forEach((x, i) => this.cells.push({ q: x, v: (i + 1) * 100, done: 0 })); });
      this.twice = 3 * Math.floor(K.rnd(0, 3)) + 1 + Math.floor(K.rnd(0, 2)); this.boss = this.ps[Math.floor(Math.random() * this.ps.length)];
    }
    begin() { this.go('elige'); }
    left() { return this.cells.filter(c => !c.done).length; }
    open(i) { this.c = this.cells[i]; this.c.done = 1; this.val = this.c.v * (i === this.twice ? 2 : 1); this.dbl = i === this.twice; this.opts = K.shuffle(this.c.q.slice(1)); this.gone = []; this.out = []; this.who = null; this.seen = 0; this.go('pista'); this.ps.forEach(p => { p.in.ta = 0; const k = this.c.v / 100; p.g.buzz = Math.random() < 0.85 - k * 0.12 ? K.rnd(3, 9) : 99; p.g.know = Math.random() < 0.95 - k * 0.15; }); K.sfx(this.dbl ? 'crowd' : 'turn'); }
    miss(p) { this.add(p, -this.val); K.sfx('none'); this.out.push(p); if (this.ps.some(q => this.out.indexOf(q) < 0 && q.online)) { this.who = null; this.go('pista'); this.w = 5; this.ps.forEach(q => { q.in.ta = 0; q.g.buzz = q.g.buzz < 90 ? K.rnd(6, 9) : 99; }); } else this.show(null); }
    show(p) { this.win = p; this.go('fin'); }
    update(dt) {
      this.w += dt;
      if (this.st === 'elige') {
        const b = this.boss, free = this.cells.map((c, i) => i).filter(i => !this.cells[i].done); let v = this.pick(b, 9); if (v >= 0 && this.cells[v].done) v = -1;
        if ((!this.human(b) && this.w > 1.8) || this.w > 14 || (!b.online && this.w > 1)) v = free[Math.floor(Math.random() * free.length)];
        if (v >= 0) this.open(v);
      } else if (this.st === 'pista') {
        const can = this.ps.filter(p => this.out.indexOf(p) < 0 && (this.human(p) ? p.in.ta : this.w > p.g.buzz));
        if (can.length) { this.who = can[Math.floor(Math.random() * can.length)]; this.seen = 1; this.go('contesta'); K.sfx('beep'); this.who.fx('tip'); }
        else if (this.w > 14) this.show(null);
      } else if (this.st === 'contesta') {
        const p = this.who; let v = this.pick(p, 4); if (v >= 0 && this.gone.indexOf(v) >= 0) v = -1; const ok = this.opts.indexOf(this.c.q[1]);
        if (!this.human(p) && this.w > 1.5 + p.g.wait) { const w = this.opts.map((o, i) => i).filter(i => i !== ok && this.gone.indexOf(i) < 0); v = p.g.know || !w.length ? ok : w[0]; }
        if (v === ok) { this.add(p, this.val); this.boss = p; K.sfx('win'); this.show(p); } else if (v >= 0) { this.gone.push(v); this.miss(p); } else if (this.w > 9) this.miss(p);
      } else if (this.st === 'fin' && this.w > 3.5) { if (this.left()) this.go('elige'); else this.end(); }
    }
    render(g, t) {
      this.bg(g);
      if (!this.st || this.st === 'elige') {
        for (let c = 0; c < 3; c++) { const x = 170 + c * 430; K.panel(g, x, 116, 400, 84, K.C.rojo, K.C.blanco, this.cats[c], 32); for (let i = 0; i < 3; i++) { const q = this.cells[c * 3 + i]; K.panel(g, x, 222 + i * 122, 400, 104, q.done ? K.C.violeta : K.C.tinta, q.done ? K.C.morado : K.C.blanco, q.done ? '' : String(q.v), 56, K.C.amarillo); } }
        if (this.st) K.panel(g, 400, 606, 800, 56, K.C.noche, K.chars[this.boss.char].c, 'Elige ' + this.boss.name, 32); this.cast(g, t, 850); return;
      }
      K.panel(g, 100, 116, 1400, 230, K.C.tinta, this.dbl ? K.C.amarillo : K.C.blanco); wrap(g, this.c.q[0], 800, 236, 40, K.C.blanco, 1300);
      K.text(g, (this.dbl ? '¡Vale doble! ' : '') + this.val, 800, 146, 24, K.C.amarillo);
      if (this.st === 'pista') { if (!this.seen) this.bar(g, 370, 1 - this.w / 14); else this.bar(g, 370, 1 - (this.w - 5) / 9); K.text(g, this.out.length ? '¿Rebote? ¡Tocá!' : '¿Quién la sabe?', 800, 440, 40, K.C.blanco, { stroke: K.C.noche }); }
      if (this.st === 'contesta') this.bar(g, 370, 1 - this.w / 9);
      if (this.seen || this.st === 'fin') this.opts.forEach((o, i) => { const ok = this.st === 'fin' && o === this.c.q[1], no = this.gone.indexOf(i) >= 0; K.panel(g, 130 + (i % 2) * 690, (this.st === 'pista' ? 480 : 420) + Math.floor(i / 2) * 96, 650, 78, ok ? K.C.verde : no ? K.C.gris : K.C.violeta, K.C.blanco, o, 32); });
      if (this.st === 'fin' && !this.seen) K.text(g, 'Nadie se animó', 800, 380, 32, K.C.amarillo, { stroke: K.C.noche });
      this.cast(g, t, 850, null, p => (this.st === 'contesta' && this.who === p ? '¡La sabe!' : this.st === 'fin' && this.win === p ? '+' + this.val : this.out.indexOf(p) >= 0 ? '-' + this.val : ''));
    }
    view(p) {
      const v = { k: 'look', m: '' };
      if (this.st === 'elige') return p === this.boss ? { k: 'opts', r: this.r, t: 'Elegí tema y valor', c: 3, h: this.cats, o: this.cells.map(c => (c.done ? '' : String(c.v))) } : Object.assign(v, { m: 'Elige ' + this.boss.name });
      if (this.st === 'pista') return this.out.indexOf(p) >= 0 ? Object.assign(v, { m: 'Ya contestaste esta' }) : { k: 'ctl', s: 0, a: '¡La sé!', b: '', m: 'Leé la pista en la tele' };
      if (this.st === 'contesta') return p === this.who ? { k: 'opts', r: this.r, t: '¡Contestá!', o: this.opts.map((o, i) => (this.gone.indexOf(i) >= 0 ? '' : o)) } : Object.assign(v, { m: 'Contesta ' + this.who.name });
      return Object.assign(v, { m: this.st === 'fin' ? 'Era: ' + this.c.q[1] : 'Atención a la tele' });
    }
  });

  // ---------- Letra por Letra ----------
  K.register(class extends Word {
    static get info() { return { id: 'letras', pal: 1, music: '', title: 'Letra por Letra', rule: 'La palabra se va destapando. Vale un punto por cada letra que todavía no se ve.', how: 'Escribí la palabra en tu celu y mandala. Podés probar todas las veces que quieras.' }; }
    setup() { super.setup(); this.list = fresh('letras', K.datos.letras, 6); this.n = -1; }
    begin() { this.next(); }
    next() { this.n++; this.word = this.list[this.n]; const L = this.word[0].split(''); this.open = L.map(() => false); this.order = K.shuffle(L.map((x, i) => i)); this.go('juega'); this.ps.forEach(p => { p.g.ok = 0; p.g.last = 0; p.g.at = K.rnd(0.3, 0.85); p.g.m = ''; }); K.sfx('turn'); }
    hidden() { return this.open.filter(o => !o).length; }
    update(dt) {
      this.w += dt;
      if (this.st === 'juega') {
        const N = this.word[0].length, want = Math.min(N - 1, Math.floor((this.w - 2.5) / Math.max(1.3, 15 / N))); while (N - this.hidden() < want) { this.open[this.order[N - this.hidden()]] = true; K.sfx('tick'); }
        const f = 1 - this.hidden() / N;
        this.ps.forEach(p => {
          const m = p.g; if (m.ok) return; let hit = false; const q = this.txt(p);
          if (!this.human(p)) hit = f >= m.at; else if (q && q.i !== m.last) { m.last = q.i; hit = K.norm(q.s) === K.norm(this.word[0]); if (!hit) { m.m = '«' + String(q.s).slice(0, 14) + '» no es'; p.fx('hit'); } }
          if (hit) { m.ok = this.hidden(); this.add(p, m.ok); m.m = '¡Era! +' + m.ok; K.sfx('coin'); }
        });
        if (this.ps.every(p => p.g.ok || !p.online) || this.w > 22) { this.open = this.open.map(() => true); this.st = 'fin'; this.w = 0; K.sfx('land'); }
      } else if (this.st === 'fin' && this.w > 3) { if (this.n + 1 < this.list.length) this.next(); else this.end(); }
    }
    render(g, t) {
      this.bg(g); if (!this.word) return this.cast(g, t, 850); const L = this.word[0].split(''), s = Math.min(120, 1440 / L.length), x0 = 800 - L.length * s / 2;
      K.panel(g, 130, 116, 1340, 110, K.C.violeta, K.C.blanco, this.word[1], 40); K.text(g, 'Palabra ' + (this.n + 1) + ' de ' + this.list.length, 800, 262, 24, K.C.amarillo, { stroke: K.C.noche });
      L.forEach((l, i) => { K.panel(g, x0 + i * s + 5, 310, s - 14, 140, this.open[i] ? K.C.crema : K.C.tinta, K.C.blanco); if (this.open[i]) K.text(g, l, x0 + i * s + s / 2 - 2, 386, Math.min(72, Math.floor((s - 30) / 8) * 8), K.C.noche); });
      if (this.st === 'juega') { K.text(g, 'Vale ' + this.hidden(), 800, 520, 48, K.C.blanco, { stroke: K.C.noche }); this.bar(g, 570, 1 - this.w / 22); }
      this.cast(g, t, 850, p => p.g.ok, p => (p.g.ok ? '+' + p.g.ok : ''));
    }
    view(p) { return this.st === 'juega' && !p.g.ok ? { k: 'txt', r: this.r, t: this.word[1], n: 16, m: p.g.m || this.word[0].length + ' letras' } : { k: 'look', m: this.st === 'fin' ? 'Era: ' + this.word[0] : p.g.m || 'Atención a la tele' }; }
  });

  // ---------- Tutti Frutti ----------
  // Lo que cambia entre versiones: T (tiempos y largo máximo), cats() y bank(). F son las categorías de la ronda.
  const Tutti = class extends Word {
    static get info() { return { id: 'tutti', pal: 1, music: '', title: 'Tutti Frutti', rule: 'Sale una letra: completá los cuatro casilleros. Única vale 10; repetida, 5.', how: 'Escribí en tu celu. Con todo lleno, ¡BASTA! corta el tiempo. Después voten las que no valen.' }; }
    setup() { super.setup(); this.T = { write: 50, grace: 3, vote: 16, max: 14, slow: 1 }; this.L = K.shuffle(Object.keys(K.datos.tutti)).slice(0, 3); this.n = -1; }
    cats() { return ['Nombre', 'Animal', 'Comida', 'Lugar']; }
    bank() { return K.datos.tutti[this.l]; }
    begin() { this.next(); }
    next() { this.n++; this.l = this.L[this.n]; this.F = this.cats(); this.stop = null; this.go('escribe'); K.sfx('turn'); this.ps.forEach(p => { p.g.a = ['', '', '', '']; p.g.at = K.rnd(18, 42) * this.T.slow; p.g.bad = [0, 0, 0, 0]; p.g.sc = [0, 0, 0, 0]; if (!this.human(p)) p.g.bank = this.bank().map(c => (c.length && Math.random() < 0.88 ? c[Math.floor(Math.random() * c.length)] : '')); }); }
    valid(s) { const q = K.norm(s); return q.length > 1 && q[0] === this.l.toLowerCase(); }
    full(p) { return p.g.a.every(s => this.valid(s)); }
    voters(p) { return this.ps.filter(q => q !== p && this.human(q) && q.online); }
    // celdas que puede impugnar p: [jugador, casillero]
    others(p) { const L = []; this.ps.forEach(q => { if (q !== p && this.human(q)) q.g.a.forEach((s, i) => { if (this.valid(s)) L.push([q, i]); }); }); return L; }
    count() {
      this.ps.forEach(p => { p.g.bad = [0, 0, 0, 0]; });
      this.ps.forEach(p => { const q = this.txt(p); if (!q || !Array.isArray(q.s)) return; const L = this.others(p); q.s.forEach(k => { if (L[k]) L[k][0].g.bad[L[k][1]]++; }); });
    }
    dead(p, i) { return !this.valid(p.g.a[i]) || p.g.bad[i] * 2 > this.voters(p).length; }
    update(dt) {
      this.w += dt;
      if (this.st === 'escribe') {
        this.ps.forEach(p => {
          const m = p.g, q = this.txt(p);
          if (this.human(p)) { if (q && Array.isArray(q.s)) { m.a = [0, 1, 2, 3].map(i => String(q.s[i] || '').trim().slice(0, this.T.max)); if (q.d && !this.stop && this.full(p)) this.basta(p); } }
          else { const k = Math.floor(this.w / m.at * 4); m.a = m.bank.map((s, i) => (i < k ? s : '')); if (k >= 4 && !this.stop && this.full(p)) this.basta(p); }
        });
        if (this.stop) { this.grace -= dt; if (this.grace <= 0) this.vote(); } else if (this.w > this.T.write) this.vote();
      } else if (this.st === 'vota') { this.count(); if (this.w > (this.ps.filter(p => this.human(p) && p.online).length > 1 ? this.T.vote : 5)) this.score(); }
      else if (this.st === 'fin' && this.w > (this.T.max > 14 ? 8 : 5)) { if (this.n < 2) this.next(); else this.end(); }
    }
    basta(p) { this.stop = p; this.grace = this.T.grace; K.sfx('gun'); this.ps.forEach(q => q.fx('tip')); }
    vote() { this.go('vota'); K.sfx('end'); }
    score() {
      this.count(); this.ps.forEach(p => { p.g.sc = p.g.a.map((s, i) => (this.dead(p, i) ? 0 : this.ps.some(q => q !== p && !this.dead(q, i) && K.norm(q.g.a[i]) === K.norm(s)) ? 5 : 10)); });
      this.st = 'fin'; this.w = 0; this.ps.forEach(p => this.add(p, p.g.sc.reduce((a, b) => a + b, 0))); K.sfx('win');
    }
    render(g, t) {
      this.bg(g); if (!this.l) return this.cast(g, t, 850);
      if (this.st === 'escribe') {
        K.panel(g, 640, 130, 320, 320, K.C.rojo, K.C.blanco, this.l, 232); K.text(g, 'Ronda ' + (this.n + 1) + ' de 3', 800, 490, 24, K.C.blanco, { stroke: K.C.noche });
        this.F.forEach((f, i) => K.panel(g, i % 2 ? 1000 : 180, 160 + Math.floor(i / 2) * 150, 420, 124, K.C.tinta, K.C.blanco)); this.F.forEach((f, i) => wrap(g, f, i % 2 ? 1210 : 390, 224 + Math.floor(i / 2) * 150, f.length > 10 ? 24 : 40, K.C.blanco, 400));
        if (this.stop) K.panel(g, 250, 530, 1100, 84, K.C.amarillo, K.C.noche, '¡Basta! Cortó ' + this.stop.name, 48, K.C.noche); else this.bar(g, 540, 1 - this.w / this.T.write);
        this.cast(g, t, 850, p => this.full(p), p => p.g.a.filter(s => s).length + ' de 4'); return;
      }
      K.panel(g, 60, 116, 1480, 700, K.C.noche); K.text(g, 'Con ' + this.l, 170, 160, 32, K.C.rojo); this.F.forEach((f, i) => wrap(g, f, 440 + i * 300, 156, f.length > 9 ? 16 : 32, K.C.amarillo, 290));
      this.ps.forEach((p, r) => {
        const y = 250 + r * 126; g.fillStyle = K.C.violeta; g.fillRect(76, y - 58, 1448, 4); g.fillStyle = K.C.plata; g.fillRect(84, y - 44, 60, 80); K.guy(g, 114, y + 30, 50, p.char, { shadow: false }); K.text(g, p.name, 156, y, p.name.length > 6 ? 16 : 24, K.chars[p.char].c === K.C.marino ? K.C.cielo : K.chars[p.char].c, { align: 'left' });
        p.g.a.forEach((s, i) => { const x = 440 + i * 300, no = this.dead(p, i); const px = s.length > 11 ? 16 : 24; wrap(g, s || '-', x, y - 12, px, no ? K.C.gris : K.C.blanco, 290); if (s && no) { g.fillStyle = K.C.rojo; const w = Math.min(290, s.length * px); g.fillRect(x - w / 2, y - 14, w, 6); } if (this.st === 'fin') K.text(g, '+' + p.g.sc[i], x, y + 32, 24, p.g.sc[i] === 10 ? K.C.lima : p.g.sc[i] ? K.C.amarillo : K.C.gris); else if (p.g.bad[i]) K.text(g, p.g.bad[i] + ' en contra', x, y + 32, 16, K.C.rosa); });
      });
      if (this.st === 'vota') K.text(g, '¿Alguna no vale? Marcala en tu celu', 800, 782, 32, K.C.cielo);
    }
    view(p) {
      if (this.st === 'escribe') return { k: 'form', r: this.r, t: this.l, f: this.F, n: this.T.max, b: '¡Basta!', m: this.stop ? '¡Cortó ' + this.stop.name + '!' : '' };
      if (this.st === 'vota') { const L = this.others(p); return L.length ? { k: 'vote', r: this.r, t: '¿Alguna no vale con ' + this.l + '?', o: L.map(e => e[0].g.a[e[1]]), m: '' } : { k: 'look', m: 'Contando…' }; }
      return { k: 'look', m: this.st === 'fin' ? '+' + p.g.gain + ' en esta ronda' : 'Atención a la tele' };
    }
  };
  K.register(Tutti);
  K.register(class extends Tutti {
    static get info() { return { id: 'bizarro', pal: 1, music: '', title: 'Tutti Frutti Bizarro', rule: 'Mismas reglas, categorías impresentables que cambian en cada ronda. Única vale 10; repetida, 5.', how: 'Todo tiene que empezar con la letra. Si algo está muy traído de los pelos, lo decide la votación.' }; }
    setup() { super.setup(); this.T = { write: 90, grace: 5, vote: 25, max: 24, slow: 1.7 }; const fix = K.datos.fijas, all = Object.keys(K.datos.bizarro).filter(c => fix.indexOf(c) < 0); this.C = K.shuffle(fresh('bizarro', all, 12 - fix.length).concat(fix)); }
    cats() { return this.C.slice(this.n * 4, this.n * 4 + 4); }
    bank() { return this.F.map(c => K.datos.bizarro[c].filter(s => this.valid(s))); }
  });

  // ---------- El Chamuyo ----------
  K.register(class extends Word {
    static get info() { return { id: 'chamuyo', pal: 1, music: '', title: 'El Chamuyo', rule: 'Una palabra rarísima. Inventá una definición creíble y después encontrá la verdadera.', how: '+3 si encontrás la verdadera. +2 por cada persona que se coma tu chamuyo.' }; }
    setup() { super.setup(); this.list = fresh('chamuyo', K.datos.chamuyo, 3); this.n = -1; }
    begin() { this.next(); }
    next() { this.n++; this.q = this.list[this.n]; this.go('escribe'); this.can = K.shuffle(this.q.slice(2)); this.ps.forEach(p => { p.g.def = ''; p.g.last = 0; p.g.at = K.rnd(3, 9); p.g.v = -1; }); K.sfx('turn'); }
    clean(s) { s = String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); return s ? s[0].toUpperCase() + s.slice(1) : ''; }
    make() { // opciones: la verdadera, las escritas y, si faltan, chamuyos de la casa hasta llegar a cuatro
      const O = [{ s: this.q[1], real: 1, by: [], v: [] }];
      this.ps.forEach(p => { const d = p.g.def; if (!d) return; const o = O.filter(e => K.norm(e.s) === K.norm(d))[0]; if (o) o.by.push(p); else O.push({ s: d, by: [p], v: [] }); });
      while (O.length < 4 && this.can.length) O.push({ s: this.can.pop(), by: [], v: [] });
      this.O = K.shuffle(O); this.k = -1; this.go('vota'); this.ps.forEach(p => { p.g.at = K.rnd(3, 9); });
    }
    mine(p) { return this.O.map((o, i) => i).filter(i => this.O[i].by.indexOf(p) < 0 || this.O[i].real); }
    update(dt) {
      this.w += dt; const ps = this.ps;
      if (this.st === 'escribe') {
        ps.forEach(p => { const m = p.g; if (!this.human(p)) { if (!m.def && this.w > m.at) m.def = this.can.pop() || ''; if (this.w > m.at) m.sent = 1; return; } const q = this.txt(p); if (q && q.i !== m.last) { m.last = q.i; m.def = this.clean(q.s); m.sent = m.def ? 1 : 0; if (m.sent) K.sfx('join'); } });
        if (this.w > 60 || (this.w > 2 && ps.every(p => p.g.sent || !p.online))) this.make();
      } else if (this.st === 'vota') {
        ps.forEach(p => { const L = this.mine(p), i = this.human(p) ? this.pick(p, L.length) : p.g.v < 0 && this.w > p.g.at ? (Math.random() < 0.4 ? L.findIndex(k => this.O[k].real) : Math.floor(Math.random() * L.length)) : -1; if (i >= 0) p.g.v = L[i]; });
        if (this.w > 30 || (this.w > 3 && ps.every(p => p.g.v >= 0 || !p.online))) {
          ps.forEach(p => { if (p.g.v >= 0) this.O[p.g.v].v.push(p); p.g.gain = 0; });
          this.show = this.O.filter(o => !o.real && o.v.length).concat(this.O.filter(o => o.real)); this.k = -1; this.st = 'fin'; this.w = 2;
        }
      } else if (this.st === 'fin' && this.w > (this.k < 0 ? 2 : 3)) {
        this.w = 0; this.k++; const o = this.show[this.k]; if (!o) { if (this.n < 2) this.next(); else this.end(); return; }
        if (o.real) { o.v.forEach(p => this.add(p, 3)); K.sfx('win'); } else { o.by.forEach(p => this.add(p, 2 * o.v.length)); o.v.forEach(p => p.fx('hit')); K.sfx('none'); }
      }
    }
    render(g, t) {
      this.bg(g); if (!this.q) return this.cast(g, t, 850);
      K.panel(g, 300, 112, 1000, 104, K.C.rojo, K.C.blanco, this.q[0], 64);
      if (this.st === 'escribe') { K.panel(g, 200, 290, 1200, 170, K.C.violeta, K.C.blanco); wrap(g, '¿Qué significa? Inventá algo que los demás se crean', 800, 375, 40, K.C.blanco, 1120); this.bar(g, 510, 1 - this.w / 60); this.cast(g, t, 850, p => p.g.sent); return; }
      const now = this.st === 'fin' && this.show[this.k], H = Math.min(108, 540 / this.O.length);
      this.O.forEach((o, i) => { const y = 236 + i * H, on = now === o, past = this.st === 'fin' && this.show.indexOf(o) < this.k && this.show.indexOf(o) >= 0; K.panel(g, 90, y, 1420, H - 16, on ? (o.real ? K.C.verde : K.C.rojo) : past ? K.C.marino : K.C.tinta, on ? K.C.amarillo : K.C.blanco); wrap(g, o.s, 800, y + (H - 16) / 2, on && o.s.length <= 40 ? 32 : 24, K.C.blanco, 1360); });
      if (this.st === 'vota') { K.text(g, '¿Cuál es la verdadera?', 800, 800, 32, K.C.blanco, { stroke: K.C.noche }); this.bar(g, 836, 1 - this.w / 30); this.ps.forEach((p, i) => { if (p.g.v >= 0) K.guy(g, 90 + i * 70, 880, 56, p.char, { t }); }); return; }
      if (now) { const y = 790; K.text(g, now.real ? '¡La verdadera! +3' : now.by.length ? 'Chamuyo de ' + now.by.map(p => p.name).join(' y ') + ' +' + 2 * now.v.length : 'Chamuyo de la casa', 800, y, 32, K.C.blanco, { stroke: K.C.noche }); K.text(g, now.v.length ? (now.real ? 'La vieron: ' : 'Se lo comieron: ') + now.v.map(p => p.name).join(', ') : 'No la vio nadie', 800, y + 50, 24, K.C.blanco, { stroke: K.C.noche }); }
    }
    view(p) {
      if (this.st === 'escribe') return p.g.sent ? { k: 'look', m: '¡Mandado! Poné cara de póker.' } : { k: 'txt', r: this.r, t: this.q[0], n: 60, big: 1, m: 'Inventá una definición creíble' };
      if (this.st === 'vota') return p.g.v >= 0 ? { k: 'look', m: 'Votaste. Mirá la tele.' } : { k: 'opts', r: this.r, t: '¿Cuál es la verdadera?', c: 1, o: this.mine(p).map(i => this.O[i].s) };
      return { k: 'look', m: this.st === 'fin' ? 'Llevás ' + p.g.pts + ' puntos' : 'Atención a la tele' };
    }
  });
})();
