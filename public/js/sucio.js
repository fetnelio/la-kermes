// Sucio pero Legal: los celulares quedan en la mesa y el juego pasa en el living.
// Ronda: PREPARA (alejarse haciendo algo ridículo) -> CALMA (suspenso, con amagues) -> ORDEN (¡a la mesa!) -> FIN.
// La tele sólo sabe qué celular se tocó, no quién lo tocó: por eso vale tocar el ajeno.
(function () {
  const C = K.C;
  const POSES = ['Tres pasos atrás, caminando como cangrejos', 'Dense una vuelta entera, en cámara lenta', 'Cinco pasos atrás y manos en la cabeza', 'Toquen una pared con la espalda', 'Siéntense en el piso, lejos de la mesa', 'Bailen cumbia lejos de la mesa, sin música', 'Aléjense y choquen los cinco con todos', 'Tres pasos atrás, parados en un pie', 'Aléjense y pongan cara de estatua', 'Tres pasos atrás, cacareando', 'Aléjense y miren fijo el techo', 'Aléjense caminando como en la Luna'];
  const AMAGUES = ['¡Ya!… guareté', '¡Toquen!… madera', '¡Ahora!… no', '¡Corran!… las cortinas', '¡Aprieten!… los dientes', '¡Dale!… que sos lento'];
  // dur: segundos; end(ps): corta antes; pay(ps): puntos de cada celular en el mismo orden
  const first = ps => ps.filter(p => p.g.t0 >= 0).sort((a, b) => a.g.t0 - b.g.t0);
  const O = {
    primero: { t: '¡El primer celu tocado gana!', s: 'Tocá el tuyo. O frená a los demás.', dur: 9, end: ps => first(ps).length >= Math.min(2, ps.length), pay: ps => { const f = first(ps); return ps.map(p => (f[0] === p ? 3 : f[1] === p ? 1 : 0)); } },
    ultimo: { t: '¡El último celu en ser tocado pierde!', s: 'No te quedes atrás.', dur: 9, end: ps => first(ps).length >= ps.length - 1, pay: ps => { const n = first(ps).length; return ps.map(p => (p.g.t0 >= 0 && !(n === ps.length && first(ps)[n - 1] === p) ? 1 : -2)); } },
    bomba: { t: '¡El primer celu tocado explota!', s: 'Cuidá el tuyo. Tocá el de otro.', dur: 9, end: ps => first(ps).length > 0, pay: ps => { const f = first(ps)[0]; return ps.map(p => (p === f ? -2 : 1)); } },
    diez: { t: '¡El primer celu con 10 toques gana!', s: 'A machacar.', dur: 12, end: ps => ps.some(p => p.g.k >= 10), pay: ps => ps.map(p => (p.g.k >= 10 ? 3 : 0)) },
    apretado: { t: '¡Ganan los celus apretados al final!', s: 'Sostené el tuyo. Despegá a los demás.', dur: 9, pay: ps => ps.map(p => (p.in.a ? 2 : 0)) },
    cinco: { t: '¡Terminá con 5 toques justos!', s: 'Ojo: los toques ajenos también cuentan.', dur: 10, pay: ps => ps.map(p => (p.g.k === 5 ? 3 : 0)) },
    tocado: { t: '¡El celu más tocado pierde!', s: 'Regalá toques. Son gratis.', dur: 9, pay: ps => { const m = Math.max.apply(null, ps.map(p => p.g.k)); return ps.map(p => (m && p.g.k === m ? -2 : 1)); } },
    juntos: { t: '¡Todos los celus apretados a la vez!', s: 'Por una vez, colaboren.', dur: 8, end: ps => ps.every(p => p.in.a || !p.online), pay: ps => { const ok = ps.every(p => p.in.a || !p.online); return ps.map(() => (ok ? 2 : -1)); } }
  };
  K.sucias = O;
  K.register(class extends K.BaseMinigame {
    static get info() { return { id: 'sucio', des: 1, music: '', title: 'Sucio pero Legal', rule: 'Dejen los celus en la mesa, pantalla arriba, y aléjense. La tele dice qué hacer. Vale distraer, tapar y tocar celus ajenos.', how: 'Antes: despejen el piso. No vale golpear, empujar ni revolear celus. Tocar antes de la orden resta 1.', a: 'Tocar' }; }
    setup() { this.micro = true; this.R = 7; this.n = 0; this.st = ''; this.w = 0; this.poses = K.shuffle(POSES.slice()); this.ord = K.shuffle(Object.keys(O)); this.ps.forEach(p => { Object.assign(p.g, { pts: 0, k: 0, t0: -1, d: 0, early: 0 }); }); }
    begin() { this.next(); }
    next() { this.n++; this.st = 'prepara'; this.w = 0; this.pose = this.poses[this.n - 1]; this.q = O[this.force || this.ord[this.n - 1]]; this.wait = K.rnd(2, 6); this.fake = Math.random() < 0.45 ? AMAGUES[Math.floor(Math.random() * AMAGUES.length)] : ''; this.ps.forEach(p => { Object.assign(p.g, { k: 0, t0: -1, d: 0, early: 0, lag: K.rnd(0.5, 2.6), cd: 0 }); }); K.sfx('turn'); }
    worth() { return this.n === this.R ? 2 : 1; }
    bot(p, dt) {
      const m = p.g; p.in.a = false; if (this.st !== 'orden' || this.w < m.lag) return; const id = this.q; m.cd -= dt;
      if (id === O.apretado || id === O.juntos) p.in.a = Math.sin(this.w * 3 + m.i) > -0.7; else if (id === O.bomba || id === O.tocado) { if (Math.random() < dt * 0.35) p.in.ta = 1; } // alguien le tocó el celu al bot
      else if (id === O.cinco ? m.k < 5 : id === O.diez || m.t0 < 0) { if (m.cd <= 0) { p.in.ta = 1; m.cd = K.rnd(0.12, 0.3); } }
    }
    update(dt) {
      this.w += dt; const ps = this.ps;
      if (this.st === 'prepara' || this.st === 'calma') {
        ps.forEach(p => { if (p.in.ta && !p.g.early && (this.st === 'calma' || this.w > 3)) { p.g.early = 1; p.g.pts--; p.fx('fall'); K.sfx('none'); this.pop(800, 535, '¡' + p.name + ' se adelantó! -1', C.blanco); } });
        if (this.st === 'prepara' && this.w > 7.5) { this.st = 'calma'; this.w = 0; K.sfx('sil'); } else if (this.st === 'calma' && this.w > this.wait) { this.st = 'orden'; this.w = 0; K.sfx('gun'); ps.forEach(p => p.fx('tip')); }
      } else if (this.st === 'orden') {
        ps.forEach(p => { const m = p.g; if (p.in.ta) { m.k += p.in.ta; if (m.t0 < 0) { m.t0 = this.w; K.sfx('beep'); } else K.sfx('tick'); } });
        if (this.w > 0.3 && (this.w > this.q.dur || (this.q.end && this.q.end(ps)))) { const L = this.q.pay(ps); ps.forEach((p, i) => { p.g.d = L[i] * this.worth(); p.g.pts += p.g.d; if (p.g.d) p.fx(p.g.d > 0 ? 'good' : 'fall'); }); this.st = 'fin'; this.w = 0; K.sfx(L.some(x => x > 0) ? 'win' : 'boom'); }
      } else if (this.w > 4) { if (this.n < this.R) this.next(); else this.end(); }
    }
    render(g, t) {
      const hot = this.st === 'orden'; K.scene(g, 'lobby'); if (hot) { g.fillStyle = Math.floor(t * 6) % 2 ? C.rojo : C.bordo; g.fillRect(0, 0, 1600, 900); } else if (this.st === 'calma') { g.fillStyle = C.morado; g.fillRect(0, 0, 1600, 900); }
      if (this.st) {
        K.text(g, 'Ronda ' + this.n + ' de ' + this.R + (this.worth() > 1 ? ': ¡vale doble!' : ''), 800, 140, 24, C.amarillo, { stroke: C.noche });
        const card = (big, small, fill) => { K.panel(g, 80, 180, 1440, 300, fill, C.blanco); K.wrap(g, big, 800, small ? 300 : 330, 56, C.blanco, 1380); if (small) K.wrap(g, small, 800, 436, 32, C.amarillo, 1380); };
        if (this.st === 'prepara') card(this.w < 3 ? 'Celus en la mesa, pantalla arriba' : this.pose, this.w < 3 ? 'Cada celu tiene el nombre de su dueño' : 'Todavía no toquen nada', C.violeta);
        else if (this.st === 'calma') { const f = this.fake && this.w > this.wait * 0.45 && this.w < this.wait * 0.45 + 1.4; card(f ? this.fake : 'Esperen la orden' + '…'.slice(0, Math.floor(this.w * 2) % 2), f ? '' : 'El que toca antes, resta', f ? C.fucsia : C.tinta); }
        else if (hot) { card(this.q.t, this.q.s, C.noche); g.fillStyle = C.noche; g.fillRect(300, 500, 1000, 28); g.fillStyle = C.amarillo; g.fillRect(304, 504, 992 * K.clamp(1 - this.w / this.q.dur, 0, 1), 20); }
        else card(this.q.t, 'Vuelvan a dejar los celus en la mesa', C.violeta);
      }
      const n = this.ps.length; this.ps.forEach((p, i) => {
        const x = 800 + (i - (n - 1) / 2) * 330, m = p.g, on = hot && p.in.a, y = on ? 566 : 554, c = K.chars[p.char]; g.fillStyle = 'rgba(29,19,48,.4)'; K.ell(g, x, 806, 110, 18); g.fillStyle = C.noche; K.rr(g, x - 78, y, 156, 246, 20); g.fill(); g.fillStyle = on ? C.blanco : c.c; g.fillRect(x - 64, y + 18, 128, 200); g.fillStyle = C.gris; g.fillRect(x - 20, y + 226, 40, 8);
        K.guy(g, x, y + 150, 92, p.char, { t, shadow: false, mood: m.d < 0 || m.early ? 'ko' : '' }); K.text(g, p.name, x, y + 188, p.name.length > 7 ? 8 : 16, C.blanco, { stroke: C.noche });
        if (this.st === 'fin') K.text(g, (m.d > 0 ? '+' : '') + m.d, x, 836, 48, m.d > 0 ? C.blanco : m.d < 0 ? C.rosita : C.plata, { stroke: C.noche }); else if (hot) K.text(g, m.k + (m.k === 1 ? ' toque' : ' toques'), x, 836, 24, C.blanco, { stroke: C.noche });
      });
    }
    rankKey(p) { return p.g.pts; } hudScore(p) { return p.g.pts + ' pts'; } note(p) { return p.g.pts + ' puntos'; }
    view(p) { const s = this.st; return { k: 'ctl', s: 0, a: p.name, b: '', m: s === 'orden' ? '¡Ahora!' : s === 'fin' ? (p.g.d > 0 ? '+' : '') + p.g.d : 'Dejame en la mesa', hot: s === 'orden' ? 1 : 0 }; }
  });
})();
