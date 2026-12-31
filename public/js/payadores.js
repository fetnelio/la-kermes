// Duelo de Payadores: cada quien completa una copla contra un rival y un gaucho robot la recita.
// ESCRIBE -> CANTA (verso por verso) -> PUNTAJE, copla por copla. Dos vueltas.
(function () {
  const C = K.C, WEAK = 'iuü', V = 'aeiouáéíóúü';
  // --- métrica en castellano: sílabas, acento y rima (aproximada, alcanza para un jurado robot) ---
  const plano = s => s.replace(/[áéíóúü]/g, c => 'aeiouu'['áéíóúü'.indexOf(c)]);
  const silabas = w => { // devuelve { n, s (índice de la acentuada), tail }
    w = String(w).toLowerCase().replace(/[^a-zñáéíóúü]/g, '').replace(/y$/, 'i').replace(/qu/g, 'k').replace(/gu(?=[eiéí])/g, 'g'); const N = []; let prev = '';
    for (let i = 0; i < w.length; i++) { const c = w[i]; if (V.indexOf(c) < 0) { prev = ''; continue; } const strong = x => WEAK.indexOf(x) < 0; if (!prev || (strong(prev) && strong(c)) || plano(prev) === plano(c)) N.push([i]); else N[N.length - 1].push(i); prev = c; }
    if (!N.length) return { n: 0, s: 0, tail: '' }; let s = N.findIndex(q => q.some(i => 'áéíóú'.indexOf(w[i]) >= 0)); if (s < 0) s = Math.max(0, N.length - (/[aeiouüns]$/.test(w) ? 2 : 1));
    const q = N[s]; let k = q.filter(i => 'áéíóú'.indexOf(w[i]) >= 0)[0]; if (k === undefined) k = q.filter(i => 'aeo'.indexOf(w[i]) >= 0)[0]; if (k === undefined) k = q[q.length - 1];
    return { n: N.length, s, tail: plano(w.slice(k)).replace(/ch/g, 'x').replace(/h/g, '').replace(/ll/g, 'y').replace(/v/g, 'b').replace(/z/g, 's').replace(/c(?=[ei])/g, 's') };
  };
  const palabras = s => String(s).toLowerCase().split(/[^a-zñáéíóúü]+/).filter(x => x);
  K.metrica = s => { // sílabas del verso, con sinalefa y ajuste por la última palabra
    const W = palabras(s); if (!W.length) return 0; let n = 0; W.forEach((w, i) => { n += silabas(w).n; if (i && /[aeiouáéíóúüy]$/.test(W[i - 1]) && (/^h?[aeiouáéíóúü]/.test(w) || w === 'y')) n--; });
    const l = silabas(W[W.length - 1]), d = l.n - l.s; return n + (d === 1 ? 1 : d > 2 ? -1 : 0);
  };
  K.rima = (a, b) => { const x = palabras(a).pop(), y = palabras(b).pop(); if (!x || !y || plano(x) === plano(y)) return 0; const p = silabas(x).tail, q = silabas(y).tail, v = s => s.replace(/[^aeiou]/g, ''); return p === q ? 2 : v(p) === v(q) ? 1 : 0; }; // 2 consonante, 1 asonante
  // [verso 1, verso 2, verso 3 hasta el hueco, ayudas para rimar, [[hueco, verso 4] de la casa]]. {R} es el rival.
  const X = K.coplas = [
    ['Acá me pongo a cantar', 'al compás de la vigüela:', '{R} tiene olor a', 'muela, escuela, cazuela', [['choripán', 'y lo guarda en una muela'], ['pata', 'y se peina con la abuela']]],
    ['Vengo de un pago lejano', 'montado en una gallina:', '{R} se baña con', 'cocina, vecina, propina', [['sopa', 'y se seca en la cocina'], ['mayonesa', 'y se perfuma a sardina']]],
    ['Anoche tuve un mal sueño,', 'me desperté en el tejado:', '{R} me corría con', 'pescado, helado, asado', [['un zapallo', 'gritando en calzón rayado'], ['una escoba', 'y un lechón enamorado']]],
    ['Dicen que en la pulpería', 'se comenta un gran secreto:', '{R} colecciona', 'boleto, soneto, esqueleto', [['uñas', 'y les recita un soneto'], ['medias', 'y le reza a un esqueleto']]],
    ['Cuando suena la guitarra', 'tiembla el rancho y el galpón:', '{R} baila como', 'jamón, colchón, pantalón', [['una heladera', 'y se le cae el pantalón'], ['un tractor', 'abrazando a su colchón']]],
    ['Le pregunté a la lechuza', 'por {R} y su linda cara:', 'me dijo que es como', 'vara, clara, cuchara', [['un zapato', 'pisado con una vara'], ['una empanada', 'comida con la cuchara']]],
    ['Subí a caballo en el cerro', 'y vi pasar un cometa:', 'iba {R} con', 'croqueta, maleta, chancleta', [['su tía', 'volando en la bicicleta'], ['una vaca', 'que perdió la otra chancleta']]],
    ['Me contaron en el pueblo', 'lo que pasó en el velorio:', '{R} apareció con', 'escritorio, purgatorio, sanatorio', [['un karaoke', 'y animó hasta el purgatorio'], ['milanesas', 'y durmió en el escritorio']]],
    ['No hay gaucho que no se asuste', 'cuando llega la tormenta', 'o cuando {R} cocina', 'menta, cuenta, pimienta', [['guiso', 'con medias y mucha menta'], ['tortas fritas', 'con tuercas y con pimienta']]],
    ['Ayer fui a la veterinaria', 'y en la puerta había un cartel:', 'a {R} se le cura con', 'papel, pastel, mantel', [['vinagre', 'y un chaleco de papel'], ['manteca', 'y dos vueltas de mantel']]],
    ['Si me pierdo en la llanura', 'no le pido ayuda al viento:', 'le pido a {R}', 'cuento, cemento, aliento', [['un mapa', 'y me mata con su aliento'], ['un mate', 'y me lo da con cemento']]],
    ['Mi guitarra tiene cuerdas,', 'mi caballo, su montura,', 'y {R} tiene', 'basura, locura, verdura', [['pulgas', 'bailando por la cintura'], ['un sapo', 'que le junta la basura']]],
    ['Por el río Paraná', 'va navegando un zapallo:', 'arriba va {R} con', 'caballo, gallo, callo', [['frío', 'abrazando fuerte a un gallo'], ['hambre', 'masticándose algún callo']]],
    ['Ya se despide el que canta', 'con una verdad tremenda:', '{R} ronca como', 'tienda, prenda, vivienda', [['un tren', 'y hace temblar la vivienda'], ['una foca', 'y aplaude por la merienda']]],
    ['Yo no le temo al fantasma', 'ni al lobizón de la luna:', 'le temo a {R} con', 'laguna, fortuna, aceituna', [['hipo', 'flotando en una laguna'], ['una cuchara', 'y en la boca una aceituna']]],
    ['En el fogón del domingo', 'se quemó hasta la parrilla:', '{R} quiso asar', 'silla, costilla, zapatilla', [['un flan', 'y se incendió la patilla'], ['un melón', 'y se comió la otra silla']]]
  ];
  const VOTO = ['¡Buuu!', 'Zafa', '¡Fuego!'];
  K.register(class extends K.Palabra {
    static get info() { return { id: 'payadores', des: 1, celu: 1, music: '', title: 'Duelo de Payadores', rule: 'Completá la copla contra tu rival. El gaucho robot la recita y los demás la juzgan.', how: 'El público da hasta 3 puntos. El jurado robot suma hasta 2 por la rima y 1 por la métrica: ocho sílabas, una más o una menos.' }; }
    setup() { super.setup(); this.micro = true; this.R = 2; this.n = 0; this.X = K.fresh('payadores', X, this.ps.length * this.R); }
    begin() { this.next(); }
    next() {
      this.n++; const N = this.ps.length, off = 1 + (this.n - 1) % (N - 1);
      this.ps.forEach((p, i) => { const m = p.g, x = this.X.pop(), f = s => s.replace('{R}', this.ps[(i + off) % N].name); m.riv = this.ps[(i + off) % N]; m.v = x.slice(0, 3).map(f); m.v[0] = m.v[0][0].toUpperCase() + m.v[0].slice(1); m.tip = x[3]; m.casa = x[4][Math.floor(Math.random() * x[4].length)]; m.b = ['', '']; m.at = K.rnd(4, 10); });
      this.cola = K.shuffle(this.ps.slice()); this.go('escribe'); K.sfx('payada');
    }
    clean(s, n) { return String(s || '').replace(/[_{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
    canta() {
      let p; do { p = this.cola.shift(); } while (p && !p.online); if (!p) { if (this.n < this.R) this.next(); else this.end(); return; }
      const m = p.g; m.ay = !m.b[1]; m.L = m.v.slice(0, 2).concat(m.v[2] + ' ' + (m.b[0] || m.casa[0]) + ',', (m.b[1] || m.casa[1]).replace(/[.,;:]+$/, '') + '.'); this.p = p; this.k = -1; this.go('canta'); this.w = 9; K.sfx('payada');
    }
    raters() { const o = this.ps.filter(q => q !== this.p && q.online), h = o.filter(q => this.human(q)); return h.length ? h : o; }
    score() {
      const m = this.p.g, L = this.raters().filter(q => q.g.voto >= 0); m.pub = L.length ? Math.round(L.reduce((a, q) => a + q.g.voto, 0) / L.length * 1.5) : 1; m.rim = m.ay ? 0 : K.rima(m.v[1], m.b[1]); m.sil = m.ay ? 0 : K.metrica(m.b[1]); m.met = m.sil >= 7 && m.sil <= 9 ? 1 : 0;
      this.go('puntaje'); this.add(this.p, m.pub + m.rim + m.met); K.sfx(m.gain > 3 ? 'win' : m.gain ? 'coin' : 'none');
    }
    update(dt) {
      this.w += dt; const V = K.voz;
      if (this.st === 'escribe') {
        this.ps.forEach(p => { const m = p.g; if (!this.human(p)) { if (this.w > m.at) { m.b = m.casa.slice(); m.sent = 1; } return; } const q = this.txt(p); if (q && Array.isArray(q.s) && !m.sent) { m.b = [this.clean(q.s[0], 22), this.clean(q.s[1], 44)]; if (q.d && m.b[0] && m.b[1]) { m.sent = 1; K.sfx('join'); } } });
        if (this.w > 80 || (this.w > 2 && this.ps.every(p => p.g.sent || !p.online))) this.canta();
      } else if (this.st === 'canta') {
        if (this.k < 3 && ((this.w > (this.k < 0 ? 10 : 2.3) && !(V && V.busy())) || (this.k >= 0 && this.w > 7))) { if (this.k < 0 && this.w < 10) return; this.k++; this.w = 0; const s = this.p.g.L[this.k]; if (!(V && V.say(s))) K.sfx('robot'); if (this.k === 3) this.ps.forEach(q => { q.g.voto = -1; q.in.pick = null; }); }
        else if (this.k === 3) { const J = this.raters(); J.forEach(q => { const i = this.human(q) ? this.pick(q, 3) : q.g.voto < 0 && this.w > 2.5 + q.g.wait ? Math.floor(Math.random() * 3) : -1; if (i >= 0) q.g.voto = i; }); if (this.w > 14 || (this.w > 3.5 && J.every(q => q.g.voto >= 0) && !(V && V.busy()))) this.score(); }
      } else if (this.st === 'puntaje' && this.w > 4.5) this.canta();
    }
    end() { if (K.voz) K.voz.stop(); super.end(); }
    pampa(g, t) {
      g.fillStyle = C.noche; g.fillRect(0, 0, 1600, 640); for (let i = 0; i < 50; i++) { g.fillStyle = i % 4 ? C.plata : C.amarillo; if ((i + Math.floor(t * 2)) % 9) g.fillRect((i * 197) % 1600, 90 + (i * 83) % 420, 6, 6); }
      g.fillStyle = C.crema; K.ell(g, 1430, 210, 62, 62); g.fillStyle = C.tinta; K.ell(g, 300, 660, 520, 60); K.ell(g, 1200, 660, 620, 80); g.fillStyle = C.bosque; g.fillRect(0, 640, 1600, 260); g.fillStyle = C.verde; for (let i = 0; i < 30; i++) g.fillRect((i * 211) % 1600, 664 + (i * 67) % 220, 28, 6);
    }
    robot(g, x, y, talk, t) { // gaucho robot: boina, poncho y guitarra criolla
      const b = talk ? Math.sin(t * 16) * 5 : Math.sin(t * 2) * 3; g.fillStyle = 'rgba(29,19,48,.4)'; K.ell(g, x, y, 130, 18); g.fillStyle = C.gris; g.fillRect(x - 60, y - 60, 36, 60); g.fillRect(x + 24, y - 60, 36, 60); g.fillStyle = C.rojo; K.poly(g, [[x - 60, y - 220], [x + 60, y - 220], [x + 130, y - 50], [x - 130, y - 50]]); g.fillStyle = C.amarillo; g.fillRect(x - 100, y - 90, 200, 12); g.fillStyle = C.noche; g.fillRect(x - 8, y - 214, 16, 124);
      g.fillStyle = C.cuero; K.ell(g, x - 30, y - 120, 58, 44); K.ell(g, x + 26, y - 134, 44, 34); g.fillStyle = C.noche; K.ell(g, x - 4, y - 128, 16, 16); g.fillStyle = C.marron; K.poly(g, [[x + 50, y - 156], [x + 170, y - 206], [x + 176, y - 188], [x + 56, y - 132]]); g.fillStyle = C.plata; K.ell(g, x - 20 + (talk ? Math.sin(t * 24) * 14 : 0), y - 108, 18, 14);
      g.fillStyle = C.plata; K.rr(g, x - 74, y - 350 + b, 148, 130, 16); g.fill(); g.fillStyle = C.noche; g.fillRect(x - 52, y - 316 + b, 104, 34); g.fillStyle = C.lima; g.fillRect(x - 36, y - 308 + b, 20, 18); g.fillRect(x + 16, y - 308 + b, 20, 18); g.fillStyle = C.noche; const h = talk ? 8 + Math.abs(Math.sin(t * 18)) * 22 : 8; g.fillRect(x - 32, y - 258 + b, 64, h); g.fillStyle = C.bordo; K.ell(g, x, y - 354 + b, 92, 26); K.ell(g, x + 6, y - 372 + b, 62, 22);
    }
    render(g, t) {
      this.pampa(g, t); if (!this.st) return this.cast(g, t, 850);
      if (this.st === 'escribe') { this.robot(g, 800, 640, false, t); K.panel(g, 200, 120, 1200, 120, C.violeta, C.blanco, this.n < this.R ? 'Escriban su copla' : '¡Última vuelta!', 48); this.bar(g, 662, 1 - this.w / 80); return this.cast(g, t, 870, p => p.g.sent, p => 'contra ' + p.g.riv.name); }
      const p = this.p, m = p.g, talk = this.st === 'canta' && this.k >= 0 && (K.voz && K.voz.busy() ? true : this.w < 1.8); this.robot(g, 800, 896, talk, t);
      K.guy(g, 330, 850, 190, p.char, { t }); K.guy(g, 1270, 850, 190, m.riv.char, { t, face: -1, mood: this.st === 'puntaje' && m.gain > 3 ? 'ko' : '' }); K.text(g, p.name, 330, 880, 24, C.amarillo, { stroke: C.noche }); K.text(g, m.riv.name, 1270, 880, 24, C.blanco, { stroke: C.noche });
      K.panel(g, 80, 110, 1440, 340, C.noche, C.amarillo); if (this.st === 'canta') m.L.forEach((l, i) => { if (i <= this.k) K.wrap(g, l, 800, 162 + i * 78, l.length > 42 ? 24 : 32, i === this.k ? C.amarillo : C.blanco, 1400); });
      if (this.st === 'canta') { if (this.k === 3 && this.w > 1.5) K.text(g, '¿Y? ¡Que juzgue el público!', 800, 474, 24, C.blanco, { stroke: C.noche }); return; }
      [['Público', m.pub, ['silbidos', 'aplauso tibio', 'aplausos', '¡ovación!'][m.pub]], ['Rima', m.rim, m.ay ? 'la puso la casa' : ['no rima', 'más o menos', '¡perfecta!'][m.rim]], ['Métrica', m.met, m.ay ? 'la puso la casa' : m.sil + (m.sil === 1 ? ' sílaba' : ' sílabas')]].forEach((q, i) => { const y = 160 + i * 74; K.text(g, q[0], 330, y, 32, C.cielo); K.text(g, q[2], 820, y, 32, C.blanco); K.text(g, '+' + q[1], 1360, y, 40, C.amarillo); });
      K.text(g, 'Total: ' + m.gain, 800, 402, 48, C.amarillo);
    }
    view(p) {
      const m = p.g, s = this.st; if (s === 'escribe') return m.sent ? { k: 'look', m: 'Copla lista. Afiná la guitarra.' } : { k: 'verso', r: this.r, t: m.riv.name, l: m.v, h: m.tip };
      if (s === 'canta') { if (p === this.p) return { k: 'look', m: '¡Es la tuya! Poné cara de payador.' }; if (this.k === 3) return m.voto >= 0 ? { k: 'look', m: VOTO[m.voto] } : { k: 'opts', r: this.r, t: 'La copla de ' + this.p.name, c: 1, o: VOTO }; return { k: 'look', m: p === this.p.g.riv ? '¡Te están cantando a vos!' : 'Escuchá la payada' }; }
      return { k: 'look', m: s === 'puntaje' ? 'Llevás ' + m.pts + ' puntos' : 'Mirá la tele' };
    }
  });
})();
