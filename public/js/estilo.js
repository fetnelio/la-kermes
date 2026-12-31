// Estilo único: fichín de 1983. Paleta, pantalla de píxeles, texto y paneles.
// Todo color del proyecto sale de acá: en JS como K.C.rojo y en style.css como var(--rojo).
K.C = {
  noche: '#1d1330', violeta: '#4a2460', morado: '#64309b', lila: '#9450d6',
  tinta: '#1b2f80', marino: '#2b4766', ultramar: '#1b52a0', azul: '#2f7de1', cielo: '#6cc4ff',
  petroleo: '#128393', turquesa: '#23b5c4',
  bosque: '#1d7530', verde: '#36b04a', pasto: '#6cbf4a', lima: '#8ed860',
  bordo: '#a81f2d', rojo: '#e63946', fucsia: '#d4527f', rosa: '#ff86b5', rosita: '#ffc0d8',
  ladrillo: '#d8542c', naranja: '#ff7a1a', mostaza: '#d18a00', amarillo: '#ffc21a', arena: '#ffd257', crema: '#fff2d0',
  cafe: '#5a2a10', marron: '#8a4a16', cuero: '#c4682a', piel: '#f2b48c',
  gris: '#8a8a9a', plata: '#d9d4e6', blanco: '#ffffff'
};
if (typeof document !== 'undefined') Object.keys(K.C).forEach(n => document.documentElement.style.setProperty('--' + n, K.C[n]));

(function () {
  const W = 400, H = 225, Z = 4; // la pantalla real son 400x225 píxeles; los juegos dibujan en 1600x900
  const PAL = Object.keys(K.C).map(n => [1, 3, 5].map(i => parseInt(K.C[n].substr(i, 2), 16)));
  const lut = new Int32Array(32768).fill(-1); // color de 15 bits -> color de la paleta
  const nearest = (r, g, b) => { let m = 1e9, k = 0; PAL.forEach((c, i) => { const d = 2 * (c[0] - r) * (c[0] - r) + 4 * (c[1] - g) * (c[1] - g) + 3 * (c[2] - b) * (c[2] - b); if (d < m) { m = d; k = i; } }); const c = PAL[k]; return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) | 0; };
  K.snap = (q, w, h) => {
    const d = q.getImageData(0, 0, w, h), a = new Int32Array(d.data.buffer);
    let last = 0, out = 0;
    for (let i = 0; i < a.length; i++) {
      const v = a[i]; if (v === last) { a[i] = out; continue; }
      last = v; const r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
      if ((v >>> 24) < 128) out = 0; else { if (lut[k] === -1) lut[k] = nearest(r, g, b); out = lut[k]; }
      a[i] = out;
    }
    q.putImageData(d, 0, 0);
  };

  let px = null, q = null, texts = null, pos = null, stack = [], cost = 0, frames = 0;
  K.snapOn = true;
  const open = () => {
    px = document.createElement('canvas'); px.width = W; px.height = H; q = px.getContext('2d', { alpha: false, willReadFrequently: true });
    // Se sigue la posición a mano porque getTransform no existe en teles viejas.
    const P = CanvasRenderingContext2D.prototype;
    q.save = () => { stack.push(pos.slice()); P.save.call(q); };
    q.restore = () => { if (stack.length) pos = stack.pop(); P.restore.call(q); };
    q.translate = (x, y) => { pos[0] += x * pos[2]; pos[1] += y * pos[3]; P.translate.call(q, x, y); };
    q.scale = (x, y) => { pos[2] *= x; pos[3] *= y; P.scale.call(q, x, y); };
  };
  // Corre paint(contexto) en baja resolución, lleva todo a la paleta, lo agranda y encima escribe los textos.
  K.screen = (g, paint) => {
    if (!q) open();
    texts = []; stack = []; pos = [0, 0, 1, 1]; q.setTransform(1 / Z, 0, 0, 1 / Z, 0, 0); q.globalAlpha = 1;
    paint(q);
    if (K.snapOn) { const t = performance.now(); K.snap(q, W, H); cost += performance.now() - t; if (++frames === 90) { K.snapOn = cost / frames < 5; cost = frames = 0; } } // si la tele no da, queda sin ajuste de paleta
    g.imageSmoothingEnabled = false; g.drawImage(px, 0, 0, W * Z, H * Z);
    const L = texts; texts = null; L.forEach(t => write(g, t));
  };
  const write = (g, t) => {
    g.globalAlpha = t.alpha; g.font = t.px + 'px Press, monospace'; g.textAlign = t.al; g.textBaseline = 'middle';
    const u = t.px / 8, x0 = t.x - (t.al === 'center' ? t.s.length / 2 : t.al === 'right' ? t.s.length : 0) * t.px, s = t.s.replace(/[ÁÉÍÓÚÑ]/g, v => 'AEIOUN'['ÁÉÍÓÚÑ'.indexOf(v)]);
    // La letra no trae mayúsculas con tilde: se dibuja encima. Todas las letras miden px de ancho.
    const put = (dx, dy) => { g.fillText(s, t.x + dx, t.y + dy); for (let i = 0; i < s.length; i++) if (t.s[i] === 'Ñ') [[2, 6.5, 2], [6, 6.5, 1], [1, 5.5, 1], [4, 5.5, 2]].forEach(r => g.fillRect(x0 + (i * 8 + r[0]) * u + dx, t.y - r[1] * u + dy, r[2] * u, u)); else if (s[i] !== t.s[i]) { g.fillRect(x0 + i * t.px + 3 * u + dx, t.y - 5.5 * u + dy, 2 * u, u); g.fillRect(x0 + i * t.px + 4 * u + dx, t.y - 6.5 * u + dy, 2 * u, u); } };
    if (t.st) { g.fillStyle = t.st; const o = t.px > 60 ? 8 : 4; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o]].forEach(d => put(d[0], d[1])); }
    g.fillStyle = t.c; put(0, 0); g.globalAlpha = 1;
  };
  // px: alto de la letra, múltiplo de 8 para que caiga en la grilla.
  K.text = (g, s, x, y, px, c, o) => {
    o = o || {};
    texts.push({ s: String(s).toUpperCase(), x: pos[0] + x * pos[2], y: pos[1] + y * pos[3], px, c, al: o.align || 'center', st: o.stroke, alpha: g.globalAlpha });
  };
  // Panel de fichín: borde recto y sombra dura. Si lleva texto, lo achica hasta que entre.
  K.panel = (g, x, y, w, h, fill, edge, s, px, c) => {
    g.fillStyle = K.C.noche; g.fillRect(x + 8, y + 8, w, h); g.fillStyle = edge || K.C.blanco; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + 4, y + 4, w - 8, h - 8);
    if (s) { while (px > 16 && s.length * px > w - 32) px -= 8; K.text(g, s, x + w / 2, y + h / 2 + 2, px, c || K.C.blanco); }
  };
  // Parte un texto en renglones y lo centra en (x, y).
  K.wrap = (g, s, x, y, px, c, w, o) => {
    const max = Math.floor(w / px), L = ['']; String(s).split(' ').forEach(p => { const l = L[L.length - 1]; if (l && l.length + 1 + p.length > max) L.push(p); else L[L.length - 1] = l ? l + ' ' + p : p; });
    L.forEach((l, i) => K.text(g, l, x, y + (i - (L.length - 1) / 2) * px * 1.6, px, c, o)); return L.length;
  };
  K.heart = (g, x, y, on) => { g.fillStyle = on ? K.C.rojo : K.C.gris; [[4, 0, 8, 4], [16, 0, 8, 4], [0, 4, 28, 8], [4, 12, 20, 4], [8, 16, 12, 4], [12, 20, 4, 4]].forEach(r => g.fillRect(x + r[0], y + r[1], r[2], r[3])); };
  // Retrato pixelado para carteles y celulares.
  K.portrait = c => { c.width = 40; c.height = 47; const g = c.getContext('2d'); K.guy(g, 20, 44, 33, +c.dataset.c, { shadow: false }); K.snap(g, 40, 47); };
})();
