// Nave Trucha: cooperativo y a los gritos. Cada celular tiene cuatro controles y una orden,
// que casi siempre es para un control de otra persona. Los controles viajan como estado completo (p.in.nv = { r, s: [..] }).
(function () {
  const C = K.C;
  // [nombre en el control, orden]. En las perillas, # es el número.
  const BOT = [['Choripán cuántico', '¡Aceitá el choripán cuántico!'], ['Bocina de colectivo', '¡Tocá la bocina de colectivo!'], ['Alambre salvador', '¡Atá todo con el alambre salvador!'], ['Yerba usada', '¡Expulsá la yerba usada!'], ['Suegra espacial', '¡Eyectá a la suegra espacial!'], ['Turbo de fernet', '¡Activá el turbo de fernet!'], ['Gallina piloto', '¡Despertá a la gallina piloto!'], ['Cinta de embalar', '¡Pegá con cinta de embalar!'], ['Milanesa blindada', '¡Desplegá la milanesa blindada!'], ['Paraguas solar', '¡Abrí el paraguas solar!'], ['Alarma del Falcon', '¡Callá la alarma del Falcon!'], ['Ojota de repuesto', '¡Lanzá la ojota de repuesto!'], ['Sifón antimateria', '¡Descargá el sifón antimateria!'], ['Perro del vecino', '¡Calmá al perro del vecino!'], ['Matafuegos vencido', '¡Sacudí el matafuegos vencido!'], ['Papel higiénico', '¡Reponé el papel higiénico!'], ['Bidón misterioso', '¡Vaciá el bidón misterioso!'], ['Flan estabilizador', '¡Agitá el flan estabilizador!']];
  const LLA = [['Mate atómico', 'el mate atómico'], ['Tía de Marte', 'la tía de Marte'], ['Luz de quincho', 'la luz de quincho'], ['Estufa a pedal', 'la estufa a pedal'], ['Karaoke de combate', 'el karaoke de combate'], ['Ventilador roto', 'el ventilador roto'], ['Bomba de agua', 'la bomba de agua'], ['Lavarropas lunar', 'el lavarropas lunar'], ['Radio AM galáctica', 'la radio AM galáctica'], ['Motor prestado', 'el motor prestado']];
  const PER = [['Cumbia', '¡Poné la cumbia en #!'], ['Gravedad', '¡Poné la gravedad en #!'], ['Chimichurri', '¡Poné el chimichurri en #!'], ['Drama', '¡Poné el drama en #!'], ['Termotanque', '¡Poné el termotanque en #!'], ['Olor a pata', '¡Poné el olor a pata en #!'], ['Sarcasmo', '¡Poné el sarcasmo en #!'], ['Ansiedad', '¡Poné la ansiedad en #!'], ['Picante', '¡Poné el picante en #!'], ['Mal de ojo', '¡Poné el mal de ojo en #!']];
  K.controles = { BOT, LLA, PER };
  let serial = Date.now() % 1e6;
  K.register(class extends K.BaseMinigame {
    static get info() { return { id: 'nave', des: 1, celu: 1, coop: 1, music: 'sup', title: 'Nave Trucha', rule: 'Todos en la misma nave. Tu celu te da órdenes para botones que tiene otra persona: ¡gritalas! Lleguen a los 4 sectores antes de que explote.', how: 'Gritá tu orden y escuchá las de los demás. Botones, llaves y perillas del 1 al 4. Ganan o pierden todos juntos.' }; }
    setup() { this.micro = true; this.S = 4; this.sec = 0; this.hp = 100; this.st = ''; this.w = 0; this.hurt = 0; this.stars = []; for (let i = 0; i < 40; i++) this.stars.push([K.rnd(0, 1600), K.rnd(0, 900), K.rnd(0.4, 1.6)]); this.ps.forEach(p => { p.g.ok = 0; }); }
    begin() { this.sector(); }
    phone(p) { return !p.bot && !p.kbd; }
    limit() { return [16, 13.5, 11.5, 9.5][this.sec - 1]; }
    sector() {
      this.sec++; this.st = 'viaje'; this.w = 0; this.r = ++serial; this.hits = 0; this.need = 2 + this.ps.length * 2 + this.sec; this.met = 0; this.metAt = Math.floor(this.need * K.rnd(0.35, 0.7));
      const b = K.shuffle(BOT.slice()), l = K.shuffle(LLA.slice()), d = K.shuffle(PER.slice());
      this.ps.forEach(p => { const m = p.g; m.c = K.shuffle([[b.pop(), 0], [b.pop(), 0], [l.pop(), 1], [d.pop(), 2]]).map(e => ({ n: e[0][0], t: e[0][1], k: e[1] })); m.s = m.c.map(c => (c.k === 2 ? 1 + Math.floor(Math.random() * 4) : c.k ? Math.floor(Math.random() * 2) : 0)); m.o = null; m.gap = K.rnd(0.3, 1.5); p.in.nv = null; }); K.sfx('go');
    }
    busy(p, c) { return this.ps.some(q => q.g.o && q.g.o.p === p && q.g.o.c === c); }
    give(p) {
      const L = []; this.ps.forEach(q => { if (q.online) q.g.c.forEach((c, i) => { if (!this.busy(q, i)) for (let n = 0; n < (q === p ? 1 : 4); n++) L.push([q, i]); }); }); if (!L.length) return;
      const e = L[Math.floor(Math.random() * L.length)], q = e[0], c = q.g.c[e[1]], s = q.g.s[e[1]]; let v = 0, t = c.t; if (c.k === 1) { v = 1 - s; t = (v ? '¡Prendé ' : '¡Apagá ') + c.t + '!'; } if (c.k === 2) { v = 1 + (s + Math.floor(Math.random() * 3)) % 4; t = c.t.replace('#', v); }
      p.g.o = { id: ++serial, p: q, c: e[1], v, t, w: 0, lim: this.limit(), hear: K.rnd(2, 6.5) + (Math.random() < 0.18 ? 20 : 0) };
    }
    act(p, i, v) {
      const m = p.g, k = m.c[i].k; m.s[i] = v; const own = this.ps.filter(q => q.g.o && q.g.o.p === p && q.g.o.c === i)[0], o = own && own.g.o;
      if (o && (!k || o.v === v)) { this.hits++; m.ok++; this.hp = Math.min(100, this.hp + 2); own.g.o = null; own.g.gap = 0.5; own.fx('good'); if (own !== p) p.fx('good'); K.sfx('coin'); }
      else if (!o || k === 0) { this.hp -= 1.5; K.sfx('tick'); } // tocar por tocar también gasta la nave
    }
    damage(n) { this.hp -= n; this.hurt = 0.7; K.sfx('boom'); }
    bot(p) { p.in.a = this.st === 'meteoro' && this.w > 0.6 + p.g.i * 0.25; }
    update(dt) {
      this.w += dt; this.hurt = Math.max(0, this.hurt - dt); const ps = this.ps;
      if (this.st === 'viaje') {
        ps.forEach(p => { const q = p.in.nv, m = p.g; if (this.phone(p) && q && q.r === this.r && Array.isArray(q.s)) m.c.forEach((c, i) => { const v = q.s[i]; if (!Number.isInteger(v) || v === m.s[i] || (c.k === 1 && v !== 0 && v !== 1) || (c.k === 2 && (v < 1 || v > 4)) || (!c.k && v < m.s[i])) return; this.act(p, i, v); }); });
        ps.forEach(p => {
          const m = p.g, o = m.o; if (!p.online) { m.o = null; return; } if (!o) { m.gap -= dt; if (m.gap <= 0) this.give(p); return; }
          if (!o.p.online) { m.o = null; return; } o.w += dt; if (!this.phone(o.p) && o.w > o.hear) { this.act(o.p, o.c, o.p.g.c[o.c].k ? o.v : o.p.g.s[o.c] + 1); return; }
          if (o.w > o.lim) { m.o = null; m.gap = 0.8; this.damage(13); p.fx('fall'); }
        });
        if (this.hp <= 0) return this.finish(false);
        if (this.hits >= this.need) { this.st = 'llegada'; this.w = 0; K.sfx('win'); ps.forEach(p => { p.g.o = null; }); if (this.sec === this.S) return this.finish(true); }
        else if (!this.met && this.hits >= this.metAt) { this.met = 1; this.st = 'meteoro'; this.w = 0; K.sfx('turn'); ps.forEach(p => p.fx('tip')); }
      } else if (this.st === 'meteoro') { // todos agarrados a la vez, o golpe
        if (this.w > 0.5 && ps.every(p => p.in.a || !p.online)) { this.pop(800, 300, '¡Zafamos!', C.blanco); K.sfx('land'); this.st = 'viaje'; } else if (this.w > 5) { this.damage(18); this.pop(800, 300, '¡Pum!', C.rojo); this.st = 'viaje'; if (this.hp <= 0) this.finish(false); }
      } else if (this.st === 'llegada' && this.w > 3.5) { this.hp = Math.min(100, this.hp + 15); this.sector(); }
    }
    finish(ok) { this.win = ok; this.hp = Math.max(0, this.hp); this.st = 'fin'; if (!ok) K.sfx('boom'); this.ps.forEach(p => p.fx(ok ? 'good' : 'fall')); this.end(); }
    // cooperativo: todos cobran lo mismo, según hasta dónde llegaron
    results() { const pts = this.win ? 5 : Math.max(1, this.sec); return this.ps.map(p => ({ playerId: p.pid, rank: 1, pts, score: this.hudScore(p), note: this.note(p) })); }
    hudScore(p) { return p.g.ok + (p.g.ok === 1 ? ' orden' : ' órdenes'); } note(p) { return (this.win ? '¡llegaron! ' : 'sector ' + this.sec + ', ') + 'cumplió ' + p.g.ok; }
    render(g, t) {
      g.fillStyle = C.noche; g.fillRect(0, 0, 1600, 900); const v = this.st === 'viaje' ? 260 : this.st === 'llegada' ? 900 : 90; this.stars.forEach((s, i) => { g.fillStyle = i % 3 ? C.plata : C.cielo; const x = ((s[0] - t * v * s[2]) % 1600 + 1600) % 1600; g.fillRect(x, s[1], 8 + (this.st === 'llegada' ? 60 : 0), 8); });
      g.fillStyle = [C.lila, C.naranja, C.verde, C.fucsia][Math.max(0, this.sec - 1)]; K.ell(g, 1330, 330, 110, 110); g.fillStyle = 'rgba(29,19,48,.3)'; K.ell(g, 1360, 350, 110, 100);
      const sh = this.hurt ? Math.sin(t * 80) * 14 * this.hurt : 0, bad = 1 - this.hp / 100, X = 760 + sh, Y = 430 + Math.sin(t * 2) * 12; // la nave: un termotanque con alas
      if (!(this.st === 'fin' && !this.win)) {
        g.fillStyle = Math.floor(t * 20) % 2 ? C.naranja : C.amarillo; K.poly(g, [[X - 270, Y - 40], [X - 380 - Math.sin(t * 30) * 30, Y], [X - 270, Y + 40]]); g.fillStyle = C.rojo; K.poly(g, [[X - 200, Y - 70], [X - 280, Y - 170], [X - 90, Y - 80]]); K.poly(g, [[X - 200, Y + 70], [X - 280, Y + 170], [X - 90, Y + 80]]); g.fillStyle = C.plata; K.rr(g, X - 270, Y - 90, 480, 180, 60); g.fill(); g.fillStyle = C.rojo; K.poly(g, [[X + 190, Y - 82], [X + 330, Y], [X + 190, Y + 82]]); g.fillStyle = C.gris; g.fillRect(X - 230, Y + 56, 400, 12); g.fillStyle = C.marron; g.fillRect(X - 262, Y - 84, 20, 168);
        this.ps.forEach((p, i) => { const x = X - 170 + i * 105; g.fillStyle = C.noche; K.ell(g, x, Y - 14, 48, 48); g.fillStyle = C.cielo; K.ell(g, x, Y - 14, 41, 41); K.guy(g, x, Y + 24, 66, p.char, { t, shadow: false, mood: this.hurt ? 'ko' : '' }); });
        for (let i = 0; i < Math.floor(bad * 9); i++) { const x = X - 230 + (i * 137) % 400, y = Y - 74 + (i * 61) % 130; g.save(); g.translate(x, y); g.rotate(i); g.fillStyle = C.mostaza; g.fillRect(-26, -8, 52, 16); g.restore(); if (i > 3) { g.fillStyle = 'rgba(138,138,154,.7)'; K.ell(g, x - 30 - (t * 60 + i * 20) % 90, y - 40 - (t * 40 + i * 9) % 60, 22, 18); } }
      } else for (let i = 0; i < 16; i++) { const a = i * 0.8, d = 60 + i * 14; g.fillStyle = [C.rojo, C.naranja, C.amarillo, C.plata][i % 4]; K.ell(g, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.7, 60 - i * 2, 50 - i * 2); }
      if (!this.st) return; const bar = (x, y, w, f, c) => { g.fillStyle = C.blanco; g.fillRect(x, y, w, 36); g.fillStyle = C.tinta; g.fillRect(x + 4, y + 4, w - 8, 28); g.fillStyle = c; g.fillRect(x + 4, y + 4, (w - 8) * K.clamp(f, 0, 1), 28); };
      K.text(g, 'Casco', 200, 140, 24, C.blanco); bar(300, 122, 400, this.hp / 100, this.hp < 30 ? C.rojo : this.hp < 60 ? C.naranja : C.verde); K.text(g, 'Sector ' + this.sec + ' de ' + this.S, 930, 140, 24, C.amarillo); bar(1100, 122, 400, this.hits / this.need, C.azul);
      if (this.st === 'meteoro') { const k = this.w / 5; g.fillStyle = C.cuero; K.ell(g, 1650 - k * 560, 230 + k * 170, 60 + k * 70, 56 + k * 66); g.fillStyle = C.marron; K.ell(g, 1630 - k * 560, 215 + k * 170, 18, 14); K.panel(g, 130, 600, 1340, 200, Math.floor(t * 6) % 2 ? C.rojo : C.bordo, C.amarillo); K.text(g, '¡Meteorito!', 800, 660, 64, C.blanco); K.text(g, 'Todos agarrados a la vez', 800, 740, 40, C.amarillo); return; }
      if (this.st === 'llegada') { K.panel(g, 250, 620, 1100, 160, C.verde, C.blanco); K.text(g, '¡Sector superado!', 800, 676, 48, C.blanco); K.text(g, 'Cambian todos los controles', 800, 736, 32, C.crema); return; }
      if (this.st === 'fin') { K.panel(g, 200, 640, 1200, 130, this.win ? C.verde : C.bordo, C.blanco, this.win ? '¡Llegaron de milagro!' : 'Explotó en el sector ' + this.sec, 56); return; }
      const n = this.ps.length; this.ps.forEach((p, i) => { const x = 800 + (i - (n - 1) / 2) * 384 - 182, o = p.g.o; K.panel(g, x, 616, 364, 220, C.tinta, K.chars[p.char].c); K.text(g, p.name, x + 182, 648, 24, C.blanco); if (o) { const f = 1 - o.w / o.lim; if (this.phone(p)) K.text(g, f < 0.35 ? '¡Escuchen!' : 'Tiene una orden', x + 182, 732, f < 0.35 ? 32 : 16, f < 0.35 ? C.amarillo : C.cielo); else K.wrap(g, o.t, x + 182, 732, 24, C.amarillo, 340); g.fillStyle = C.noche; g.fillRect(x + 20, 800, 324, 20); g.fillStyle = f < 0.35 ? C.rojo : C.amarillo; g.fillRect(x + 20, 800, 324 * K.clamp(f, 0, 1), 20); } });
    }
    view(p) {
      if (this.st === 'meteoro') return { k: 'ctl', s: 0, a: '¡Agarrate!', b: '', m: 'Apretá y no sueltes', hot: 1 };
      if (this.st !== 'viaje') return { k: 'look', m: this.st === 'llegada' ? '¡Bien! Cambian los controles' : this.st === 'fin' ? (this.win ? '¡Llegaron!' : 'La nave explotó') : 'Preparate para gritar' };
      const o = p.g.o; return { k: 'nave', r: this.r, m: o ? o.t : 'Escuchá a los demás…', q: o ? o.id : 0, d: o ? o.lim : 0, o: p.g.c.map((c, i) => [c.n, c.k, p.g.s[i]]) };
    }
  });
})();
