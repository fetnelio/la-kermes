// La Biblioteca: una víctima cumple una prenda en silencio y nadie se puede reír.
// SORTEO -> PRENDA (acepta, cambia una vez o pasa) -> SHH -> HACE -> VOTA -> FIN.
// La tele no escucha: el ruido lo juzga la gente. Las prendas van sin golpes, comida, alcohol ni contacto.
(function () {
  const C = K.C;
  K.prendas = ['Bailá una cumbia entera, sin música y sin sonreír', 'Poné un huevo como una gallina, con cacareo mudo', 'Relatá un gol moviendo la boca, sin voz', 'Hacé cantar ópera muda a tu mano: es una soprano', 'Paseá a un perro invisible que no quiere caminar', 'Mirá fijo a cada persona, bien de cerca, sin pestañear', 'Nadá pecho, espalda y mariposa, sin agua', 'Sos una milanesa y te están friendo', 'Despedite para siempre de un almohadón', 'Desfilá como una gallina en una pasarela de moda', 'Peleá contra un mosquito gigante en cámara lenta', 'Bostezá con toda el alma hasta que alguien se contagie', 'Caminá como cangrejo alrededor de la mesa', 'Estornudá tres veces en cámara lenta', 'Sos un lavarropas y empezó el centrifugado', 'Comete un fideo invisible de tres metros', 'Discutí a los gritos con un cajero automático, sin voz', 'Declarale tu amor a una lámpara, sin voz', 'Masticá un limón invisible. Está cada vez más ácido', 'Cambiale el pañal a un bebé invisible muy inquieto', 'Tocá el bandoneón invisible con pasión desmedida', 'Apagá una vela que está en la otra punta del living', 'Reíte a carcajadas, pero mudas', 'Doblá una sábana ajustable invisible', 'Sos una estatua y te está picando la nariz', 'Bajá por una escalera que no existe', 'Sos una paloma que encontró media medialuna', 'Hacé la cara de cada persona que está jugando', 'Levantá una pesa de mil kilos que no existe', 'Sacale el sarro a un hipopótamo invisible'];
  K.register(class extends K.Palabra {
    static get info() { return { id: 'biblioteca', des: 1, celu: 1, music: '', title: 'La Biblioteca', rule: 'A alguien le toca una prenda ridícula y tiene que cumplirla en silencio. Nadie puede reírse ni hacer ruido.', how: 'Prenda cumplida en silencio: +3, y +1 por cada persona tentada. Reírse o hacer ruido: -2. Después votan entre todos.' }; }
    setup() {
      super.setup(); this.micro = true; const h = this.ps.filter(p => this.human(p)); this.gente = h.length ? h : this.ps; // los bots no hacen prendas ni juzgan
      const n = this.gente.length, L = K.shuffle(this.gente.slice()); this.turnos = n > 2 ? n === 3 ? L.concat(L) : L : L.concat(L, n === 1 ? L : []); this.R = this.turnos.length; this.mazo = K.fresh('prendas', K.prendas, this.R * 2); this.n = 0;
    }
    begin() { this.next(); }
    next() { let v; do { v = this.turnos[this.n++]; } while (v && !v.online); if (!v) { this.n = this.R; return this.end(); } this.v = v; this.cambio = 0; this.tk = 0; this.go('sorteo'); }
    judges() { const o = this.gente.filter(p => p.online); return o; }
    // Lo que puede denunciar cada quien. Con una sola persona, se juzga sola.
    ops(p) {
      const solo = this.judges().length === 1; if (solo) return [{ t: 'Hice ruido o me reí', q: p }, { t: 'No cumplí la prenda', q: null }];
      const L = this.gente.filter(q => q !== p).map(q => ({ t: q.name + ' hizo ruido o se rió', q })); if (p !== this.v) L.push({ t: this.v.name + ' no cumplió la prenda', q: null }); return L;
    }
    count() { // hace falta más de la mitad de quienes podían votar eso y votaron
      const J = this.judges().filter(p => p.g.sent), solo = this.judges().length === 1, yes = q => { const e = J.filter(p => solo || p !== (q || this.v)); return e.filter(p => p.g.den.indexOf(q ? q.pid : '-') >= 0).length * 2 > e.length; };
      this.gente.forEach(p => { p.g.gain = 0; p.g.ruido = yes(p); }); this.falla = yes(null); const bien = !this.falla && !this.v.g.ruido, t = this.gente.filter(p => p !== this.v && p.g.ruido);
      t.forEach(p => this.add(p, -2)); if (bien) this.add(this.v, 3 + t.length); else if (this.v.g.ruido) this.add(this.v, -2); this.bien = bien; this.paso = 0; this.go('fin'); K.sfx(bien ? 'win' : 'none');
    }
    update(dt) {
      this.w += dt; const v = this.v;
      if (this.st === 'sorteo') { if (this.w * 8 > this.tk && this.w < 2.6) { this.tk++; K.sfx('tick'); } if (this.w > 2.6 && this.tk < 99) { this.tk = 99; K.sfx('turn'); v.fx('tip'); } if (this.w > 4.2) { this.prenda = this.mazo.pop(); this.go('prenda'); } }
      else if (this.st === 'prenda') {
        const i = this.human(v) ? this.pick(v, 3) : this.w > 2 ? (Math.random() < 0.1 ? 2 : 0) : -1;
        if (i === 1 && !this.cambio) { this.cambio = 1; this.prenda = this.mazo.pop(); K.sfx('turn'); this.go('prenda'); } else if (i === 2 || !v.online) { this.paso = 1; this.gente.forEach(p => { p.g.gain = 0; p.g.ruido = false; }); K.sfx('none'); this.go('fin'); } else if (i >= 0 || this.w > 20) this.go('shh');
      } else if (this.st === 'shh') { if (this.w > 4) { this.go('hace'); K.sfx('sil'); } }
      else if (this.st === 'hace') { if (this.w > 20) { this.go('vota'); K.sfx('go'); this.gente.forEach(p => { p.g.den = []; p.fx('tip'); }); } }
      else if (this.st === 'vota') {
        const J = this.judges(); J.forEach(p => { if (p.g.sent) return; const L = this.ops(p); if (!this.human(p)) { if (this.w > 1.5 + p.g.wait) { p.g.den = L.filter(() => Math.random() < 0.3).map(o => (o.q ? o.q.pid : '-')); p.g.sent = 1; } return; } const q = this.txt(p); if (q && q.d && Array.isArray(q.s)) { p.g.den = L.filter((o, i) => q.s.indexOf(i) >= 0).map(o => (o.q ? o.q.pid : '-')); p.g.sent = 1; K.sfx('join'); } });
        if (this.w > 30 || (this.w > 1 && J.every(p => p.g.sent))) this.count();
      } else if (this.st === 'fin' && this.w > (this.paso ? 3 : 6)) { if (this.n < this.R) this.next(); else this.end(); }
    }
    sala(g, t) {
      g.fillStyle = C.marron; g.fillRect(0, 0, 1600, 900); const K2 = [C.rojo, C.azul, C.verde, C.mostaza, C.lila, C.petroleo, C.naranja];
      for (let r = 0; r < 4; r++) { const y = 96 + r * 150; g.fillStyle = C.noche; g.fillRect(0, y, 1600, 130); for (let x = 8, i = r * 5; x < 1590; i++) { const w = 24 + (i * 37) % 28, h = 88 + (i * 53) % 36; g.fillStyle = K2[(i * 3 + r) % 7]; g.fillRect(x, y + 130 - h, w - 4, h); g.fillStyle = C.crema; g.fillRect(x + 4, y + 146 - h, w - 12, 8); x += w; } g.fillStyle = C.cuero; g.fillRect(0, y + 130, 1600, 20); }
      g.fillStyle = C.cafe; g.fillRect(0, 696, 1600, 204); g.fillStyle = C.marron; for (let y = 740; y < 900; y += 48) g.fillRect(0, y, 1600, 6);
    }
    render(g, t) {
      this.sala(g, t); if (!this.st) return this.cast(g, t, 850); const v = this.v, s = this.st, mute = s === 'hace' || s === 'shh';
      K.panel(g, 620, 112, 360, 52, C.noche, C.amarillo); K.text(g, 'Prenda ' + this.n + ' de ' + this.R, 800, 140, 24, C.amarillo, { stroke: C.noche });
      if (s === 'sorteo') { const q = this.w < 2.6 ? this.gente[Math.floor(this.w * 8) % this.gente.length] : v; K.panel(g, 400, 190, 800, 470, C.violeta, C.amarillo); K.guy(g, 800, 520, 260, q.char, { t }); K.text(g, this.w < 2.6 ? '¿A quién le toca?' : '¡' + v.name + '!', 800, 594, 48, C.blanco); return; }
      if (s === 'fin') {
        K.panel(g, 150, 180, 1300, 120, this.paso ? C.gris : this.bien ? C.verde : C.rojo, C.blanco, this.paso ? v.name + ' pasó' : this.bien ? '¡Silencio perfecto!' : v.g.ruido ? '¡Shhh! Hizo ruido' : 'No cumplió la prenda', 48);
        if (!this.paso) this.gente.forEach((p, i) => { const y = 326 + i * 90; K.panel(g, 250, y, 1100, 78, p.g.ruido ? C.bordo : C.tinta, C.blanco); K.text(g, p.name + (p.g.ruido ? (p === v ? ' hizo ruido' : ' se tentó') : ' ni mu'), 700, y + 42, 32, C.blanco); K.text(g, (p.g.gain > 0 ? '+' : '') + p.g.gain, 1240, y + 42, 40, C.amarillo); });
        return this.cast(g, t, 850);
      }
      K.panel(g, 100, 180, 1400, 230, mute ? C.noche : C.violeta, C.blanco); K.wrap(g, this.prenda, 800, 296, this.prenda.length > 52 ? 40 : 48, C.blanco, 1320);
      if (s === 'vota') { K.panel(g, 250, 450, 1100, 130, C.rojo, C.blanco, '¿Quién hizo ruido?', 48); this.bar(g, 620, 1 - this.w / 30); return this.cast(g, t, 850, p => p.g.sent && this.gente.indexOf(p) >= 0); }
      K.guy(g, 800, 860, s === 'hace' ? 260 : 200, v.char, { t }); K.text(g, v.name, 800, 884, 24, C.blanco, { stroke: C.noche });
      this.ps.filter(p => p !== v).forEach((p, i) => K.guy(g, [240, 1360, 440][i], 860, 120, p.char, { t }));
      if (s === 'prenda') K.panel(g, 350, 450, 900, 100, C.rojo, C.blanco, v.name + ', ¿te animás?', 40); else if (s === 'shh') { const n = Math.ceil(4 - this.w); K.text(g, n > 3 ? 'Shhh…' : String(n), 800, 520, 96, C.amarillo, { stroke: C.noche }); } else K.panel(g, 380, 440, 840, 130, C.noche, C.blanco), this.bar(g, 460, 1 - this.w / 20), K.text(g, 'Silencio total', 800, 530, 32, C.blanco);
    }
    view(p) {
      const s = this.st, me = p === this.v; if (s === 'prenda' && me) return { k: 'opts', r: this.r, t: this.prenda, c: 1, o: ['¡La hago!', this.cambio ? '' : 'Dame otra', 'Paso'] };
      if (s === 'vota' && !p.g.sent) return { k: 'vote', r: this.r, t: '¿Qué pasó?', p: 'Marcá lo que viste. Si estuvo todo bien, no marques nada.', b: 'Listo', o: this.ops(p).map(o => o.t) };
      return { k: 'look', m: s === 'hace' || s === 'shh' ? (me ? this.prenda : 'Ni un ruido. Ni una risa.') : s === 'sorteo' && this.w > 2.6 ? (me ? '¡Te tocó!' : 'Zafaste… por ahora') : s === 'prenda' ? 'Vas a tener que aguantar la risa' : s === 'fin' ? 'Llevás ' + p.g.pts + ' puntos' : 'Mirá la tele' };
    }
  });
})();
