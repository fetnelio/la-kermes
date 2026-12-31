// La Ráfaga: microjuegos de pocos segundos, uno atrás de otro y cada vez más rápido.
// Cada persona juega el mismo microjuego en su propia columna, siempre con palanca y un botón.
//
// Un microjuego (coordenadas propias de W x H, con el origen arriba a la izquierda de la columna):
//   t, no        la orden y su versión al revés
//   dur          segundos; win: 1 si aguantar hasta el final es ganar; act: 1 si no hacer nada siempre es perder
//   seed(r)      lo que es igual para todos       init(m, r)  lo propio de cada uno
//   step(m, i, dt, r)  devuelve true (cumplió), false (falló) o nada (sigue)
//   bot(m, i, dt, r, want)  escribe la entrada i; want dice si busca cumplir la orden derecha
//   draw(g, m, r, t, c)     c: personaje
(function () {
  const W = 360, H = 540, C = K.C, clamp = K.clamp, rnd = K.rnd;
  const D = [[-1, 0], [0, -1], [1, 0], [0, 1]]; // izquierda, arriba, derecha, abajo
  // Dirección firme de la palanca. Primero hay que soltarla: lo que venía de antes no cuenta.
  const dir = (m, i) => { const l = Math.hypot(i.x, i.y); if (!m.free) { if (l < 0.35) m.free = 1; return -1; } if (l < 0.7) return -1; return Math.abs(i.x) > Math.abs(i.y) ? (i.x < 0 ? 0 : 2) : (i.y < 0 ? 1 : 3); };
  const push = (i, d) => { i.x = D[d][0]; i.y = D[d][1]; };
  const go = (i, dx) => { i.x = Math.abs(dx) > 8 ? clamp(dx / 40, -1, 1) : 0; };
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const M = {
    moco: { t: '¡Sacale el moco!', no: '¡No le toques la nariz!', dur: 4, seed: r => { r.x = rnd(130, 230); r.v = rnd(1.2, 2); }, init: m => { m.x = 180; m.y = 470; },
      step(m, i, dt, r) { r.nx = x => r.x + Math.sin(x * r.v) * 45; const n = r.nx(m.t); if (m.up) { m.y -= 1100 * dt; if (m.y < 265) return Math.min(Math.abs(m.x - n + 36), Math.abs(m.x - n - 36)) < 21; return; } m.x = clamp(m.x + i.x * 330 * dt, 30, 330); if (i.ta) m.up = 1; },
      bot(m, i, dt, r, w) { if (!w) return; const n = r.x + Math.sin((m.t + 0.18) * r.v) * 45 - 36; go(i, n - m.x); if (m.t > m.lag && Math.abs(n - m.x) < 10) i.ta = 1; },
      draw(g, m, r) { const n = r.x + Math.sin(m.t * r.v) * 45; box(g, 0, 0, W, H, C.pasto); g.fillStyle = C.piel; K.ell(g, n, 90, 62, 130); K.ell(g, n, 215, 92, 56); g.fillStyle = C.cuero; K.ell(g, n - 36, 240, 20, 17); K.ell(g, n + 36, 240, 20, 17); g.fillStyle = C.lima; K.ell(g, n - 36, 246, 10, 12); K.ell(g, n + 36, 246, 10, 12); g.fillStyle = C.cuero; K.rr(g, m.x - 24, m.y - 4, 48, 330, 22); g.fill(); g.fillStyle = C.crema; K.rr(g, m.x - 19, m.y, 38, 330, 18); g.fill(); g.fillStyle = C.rosita; K.rr(g, m.x - 12, m.y + 5, 24, 30, 10); g.fill(); if (m.up && m.y < 300) { g.fillStyle = C.lima; K.ell(g, m.x, m.y, 15, 12); } } },
    milanesa: { t: '¡Atajá la milanesa!', no: '¡Esquivá la milanesa!', dur: 3.4, seed: r => { r.a = Math.random() < 0.5 ? 20 : 340; r.b = r.inv ? 180 : rnd(60, 300); }, init: m => { m.x = 180; },
      step(m, i, dt, r) { m.x = clamp(m.x + i.x * 330 * dt, 45, 315); m.k = Math.min(1, m.t / 2.5); if (m.k >= 1) return Math.abs(m.x - r.b) < 58; },
      bot(m, i, dt, r, w) { if (m.t < m.lag) return; go(i, w ? r.b - m.x : (m.x - r.b || 1) * 9); if (!w && Math.abs(m.x - r.b) > 110) i.x = 0; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.rosita); for (let y = 0; y < 12; y++) for (let x = y % 2; x < 8; x += 2) box(g, x * 45, y * 45, 45, 45, C.blanco); const k = m.k || 0, x = r.a + (r.b - r.a) * k, y = 90 - Math.sin(k * Math.PI) * 60 + k * k * 330; g.fillStyle = 'rgba(29,19,48,.3)'; K.ell(g, r.b, 470, 20 + 40 * k, 8); K.guy(g, m.x, 510, 96, c, { t, shadow: false }); g.fillStyle = C.plata; K.ell(g, m.x, 415, 64, 14); g.fillStyle = C.blanco; K.ell(g, m.x, 410, 64, 13); g.save(); g.translate(x, y); g.rotate(m.t * 6); g.fillStyle = C.cuero; K.ell(g, 0, 0, 46, 27); g.fillStyle = C.mostaza; K.ell(g, -3, -3, 38, 20); g.fillStyle = C.naranja; K.ell(g, -14, -4, 8, 5); K.ell(g, 12, 3, 8, 5); g.restore(); } },
    nada: { t: '¡No toques nada!', no: '¡Tocá todo!', dur: 3.2, win: 1, init: () => {},
      step(m, i) { if (m.t < 0.35) return; if (i.ta || dir(m, i) >= 0) return false; },
      bot(m, i, dt, r, w) { if (!w && m.t > 0.4 + m.lag) i.ta = 1; },
      draw(g, m, r, t) { const p = Math.floor(t * 4) % 2; box(g, 0, 0, W, H, p ? C.amarillo : C.mostaza); g.fillStyle = C.gris; K.ell(g, 180, 350, 140, 70); g.fillStyle = C.bordo; K.ell(g, 180, 320, 115, 62); g.fillStyle = C.rojo; K.ell(g, 180, 320 - (m.r === false ? -16 : 26 + p * 6), 115, 62); K.text(g, 'Tocame', 180, 300 - p * 6, 32, C.blanco); K.text(g, ['Dale', 'Dale, nene', 'Uno solo'][Math.floor(m.t * 1.2) % 3], 180, 130, 32, C.noche); } },
    globo: { t: '¡Inflá el globo!', no: '¡No lo infles!', dur: 4, init: m => { m.k = 0; },
      step(m, i) { m.k += i.ta; if (m.k >= 11) return true; }, bot(m, i, dt, r, w) { if (w && Math.random() < dt * 5) i.ta = 1; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.cielo); const s = 24 + m.k * 9; if (m.k < 11) { g.fillStyle = C.fucsia; K.ell(g, 180, 385 - s, s * 0.9, s); g.fillStyle = C.rosita; K.ell(g, 180 - s * 0.35, 385 - s * 1.35, s * 0.2, s * 0.25); K.poly(g, [[180, 380], [170, 396], [190, 396]]); } else { g.fillStyle = C.fucsia; for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 40 + m.t * 24; K.poly(g, [[180 + Math.cos(a) * d, 270 + Math.sin(a) * d], [200 + Math.cos(a) * d, 285 + Math.sin(a) * d], [180 + Math.cos(a) * d, 300 + Math.sin(a) * d]]); } K.text(g, '¡Pum!', 180, 270, 64, C.amarillo, { stroke: C.noche }); } K.guy(g, 180, 500, 110, c, { t }); } },
    paloma: { t: '¡Esquivá la caca!', no: '¡Que te cague!', dur: 4, win: 1, init: m => { m.x = 180; m.d = []; m.n = 0; },
      step(m, i, dt) { m.x = clamp(m.x + i.x * 330 * dt, 40, 320); if (m.n < 4 && m.t > 0.4 + m.n * 0.75) { m.n++; m.d.push({ x: m.x, y: 110 }); } m.d.forEach(q => { q.y += 400 * dt; }); if (m.d.some(q => q.y > 415 && q.y < 480 && Math.abs(q.x - m.x) < 40)) return false; },
      bot(m, i, dt, r, w) { if (!w) return; const q = m.d.filter(e => e.y < 480)[0]; if (q && Math.abs(q.x - m.x) < 85) i.x = q.x < 180 ? 1 : -1; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.cielo); box(g, 0, 480, W, 60, C.gris); box(g, 0, 96, W, 6, C.noche); for (let i = 0; i < 4; i++) { const x = 50 + i * 87; g.fillStyle = C.plata; K.ell(g, x, 72, 27, 22); K.ell(g, x + 18, 46, 14, 14); g.fillStyle = C.lila; K.ell(g, x + 12, 60, 10, 6); g.fillStyle = C.naranja; K.poly(g, [[x + 30, 42], [x + 44, 48], [x + 30, 52]]); g.fillStyle = C.noche; K.ell(g, x + 21, 43, 3, 3); } m.d.forEach(q => { if (q.y > 480) { g.fillStyle = C.blanco; K.ell(g, q.x, 490, 26, 8); return; } g.fillStyle = C.blanco; K.ell(g, q.x, q.y, 15, 18); K.poly(g, [[q.x - 12, q.y - 8], [q.x, q.y - 38], [q.x + 12, q.y - 8]]); }); K.guy(g, m.x, 490, 96, c, { t, run: m.r === undefined ? 0.5 : 0 }); if (m.d.some(q => q.y > 415 && q.y < 480 && Math.abs(q.x - m.x) < 40)) { g.fillStyle = C.blanco; K.ell(g, m.x, 405, 34, 14); K.ell(g, m.x - 18, 424, 8, 16); } } },
    comer: { t: '¡Comé sólo lo rico!', no: '¡Comé sólo lo podrido!', dur: 4.2, seed: r => { r.good = Math.random() < 0.55; r.k = Math.floor(rnd(0, 2)); r.v = rnd(125, 175); }, init: m => { m.x = 420; },
      step(m, i, dt, r) { m.x -= r.v * dt; if (m.eat) { if (m.t - m.eat > 0.25) return m.hit ? r.good : false; return; } if (i.ta && m.t > 0.3) { m.eat = m.t; m.hit = Math.abs(m.x - 125) < 62; if (!m.hit) return r.inv ? true : false; } if (m.x < 30) return !r.good; },
      bot(m, i, dt, r, w) { if (r.good === w && m.x < 135 + m.lag * 30) i.ta = 1; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.turquesa); box(g, 0, 380, W, 160, C.cuero); box(g, 0, 380, W, 14, C.arena); g.save(); g.beginPath(); g.rect(0, 0, W, 380); g.clip(); K.guy(g, 90, 440, 250, c, { t, shadow: false }); g.restore(); const o = m.eat && m.t - m.eat < 0.25 ? 6 : 30; g.fillStyle = C.bordo; K.ell(g, 96, 335, 38, o); g.fillStyle = C.rosa; K.ell(g, 96, 335 + o * 0.5, 22, o * 0.4); if (!(m.eat && m.hit)) { const x = m.x, y = 335; if (r.good) { g.fillStyle = C.cuero; K.ell(g, x, y, 46, 28); g.fillStyle = r.k ? C.mostaza : C.naranja; K.ell(g, x, y - 3, 40, 22); if (r.k) for (let i = -2; i <= 2; i++) { g.fillStyle = C.cuero; K.ell(g, x + i * 15, y + 18, 6, 6); } else box(g, x - 40, y - 4, 80, 9, C.crema); } else if (r.k) { box(g, x - 24, y - 46, 34, 60, C.pasto); g.fillStyle = C.pasto; K.ell(g, x + 4, y + 18, 34, 18); box(g, x - 24, y - 46, 34, 10, C.rojo); box(g, x - 24, y - 28, 34, 6, C.blanco); } else { g.fillStyle = C.lima; K.ell(g, x, y + 4, 44, 20); g.fillStyle = C.bosque; K.ell(g, x - 14, y, 7, 7); K.ell(g, x + 16, y + 6, 8, 6); box(g, x - 44, y - 2, 88, 4, C.verde); } if (!r.good) for (let i = 0; i < 3; i++) { g.fillStyle = C.noche; K.ell(g, x + Math.cos(t * 7 + i * 2) * 40, y - 55 + Math.sin(t * 9 + i * 2) * 14, 4, 4); } } } },
    freno: { t: '¡Frená en el borde!', no: '¡No frenes!', dur: 4.5, seed: r => { r.v = rnd(85, 150); }, init: m => { m.x = 50; m.y = 0; },
      step(m, i, dt, r) { if (i.ta && m.t > 0.3 && !m.stop) { m.stop = 1; m.g = m.x + 24; } if (m.stop) { m.x += Math.min(120 * dt, Math.max(0, m.g - m.x)); if (m.g > 292) { m.x += 60 * dt; if (m.x > 296) return false; } else if (m.g - m.x < 1) return m.x > 205; return; } m.x += (r.v + m.t * 25) * dt; if (m.x > 296) return false; },
      bot(m, i, dt, r, w) { if (w && m.x > 215 + m.lag * 40) i.ta = 1; },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.naranja); g.fillStyle = C.amarillo; K.ell(g, 280, 110, 46, 46); box(g, 0, 380, 300, 160, C.marron); box(g, 0, 380, 300, 12, C.cuero); box(g, 205, 380, 95, 12, C.verde); if (m.r === false && m.x > 290) m.y += 9; g.save(); g.translate(m.x - 60, 376 + m.y); if (m.y) g.rotate(Math.min(1.2, m.y / 200)); box(g, -80, -96, 140, 78, C.azul); box(g, -80, -52, 140, 10, C.blanco); for (let i = 0; i < 4; i++) box(g, -72 + i * 33, -86, 24, 28, C.crema); g.fillStyle = C.noche; K.ell(g, -48, -14, 17, 17); K.ell(g, 28, -14, 17, 17); g.fillStyle = C.plata; K.ell(g, -48, -14, 7, 7); K.ell(g, 28, -14, 7, 7); g.restore(); K.text(g, '60', m.x - 72, 329 + m.y, 16, C.noche); } },
    peluca: { t: '¡Ponele la peluca!', no: '¡Errale con la peluca!', dur: 4.2, act: 1, seed: r => { r.h = rnd(90, 270); r.v = rnd(1.8, 2.8); r.p = rnd(0, 6); }, init: m => { m.y = 110; },
      at: (r, t) => 180 + Math.sin(t * r.v + r.p) * 130,
      step(m, i, dt, r) { if (!m.fall) { m.x = M.peluca.at(r, m.t); if (i.ta && m.t > 0.25) m.fall = 1; return; } m.y += 900 * dt; if (m.y > 340) return Math.abs(m.x - r.h) < 36; },
      bot(m, i, dt, r, w) { if (m.t > 0.4 + m.lag && (Math.abs(M.peluca.at(r, m.t) - r.h) < 20) === w) i.ta = 1; },
      draw(g, m, r) { box(g, 0, 0, W, H, C.lila); g.fillStyle = C.ultramar; K.rr(g, r.h - 80, 480, 160, 90, 30); g.fill(); g.fillStyle = C.piel; K.ell(g, r.h, 425, 58, 72); box(g, r.h - 34, 412, 14, 8, C.noche); box(g, r.h + 20, 412, 14, 8, C.noche); g.fillStyle = C.blanco; K.ell(g, r.h - 22, 372, 10, 6); box(g, r.h - 22, 456, 44, m.r === true ? 14 : 5, C.bordo); g.save(); g.translate(m.x === undefined ? 180 : m.x, m.y); g.fillStyle = C.marron; K.ell(g, 0, 0, 66, 34); K.ell(g, -50, 34, 20, 38); K.ell(g, 50, 34, 20, 38); g.fillStyle = C.cuero; K.ell(g, -14, -10, 34, 8); g.restore(); } },
    gallina: { t: '¡Agarrá la gallina!', no: '¡Que no te agarre!', dur: 4.6, seed: r => { r.sx = Math.random() < 0.5 ? 60 : 300; }, init: (m, r) => { m.x = 360 - r.sx; m.y = 440; m.cx = r.sx; m.cy = 170; m.a = 0; },
      step(m, i, dt, r) { m.x = clamp(m.x + i.x * 290 * dt, 30, 330); m.y = clamp(m.y + i.y * 290 * dt, 110, 500); let dx = m.x - m.cx, dy = m.y - m.cy; const l = Math.hypot(dx, dy) || 1; if (l < 46) return true; const s = r.inv ? 1 : -1, v = r.inv ? 165 : l < 210 ? 205 : 60; m.a = clamp(m.a + rnd(-6, 6) * dt, -0.7, 0.7); const a = Math.atan2(dy * s, dx * s) + m.a; let vx = Math.cos(a) * v, vy = Math.sin(a) * v; if (!r.inv && ((m.cx < 40 && vx < 0) || (m.cx > 320 && vx > 0))) { vy = (vy < 0 ? -1 : 1) * v; } if (!r.inv && ((m.cy < 120 && vy < 0) || (m.cy > 490 && vy > 0))) { vx = (m.cx < 180 ? 1 : -1) * v * 0.8; } m.cx = clamp(m.cx + vx * dt, 28, 332); m.cy = clamp(m.cy + vy * dt, 110, 500); m.f = vx < 0 ? -1 : 1; },
      bot(m, i, dt, r, w) { const s = w ? 1 : -1; let dx = (m.cx - m.x) * s, dy = (m.cy - m.y) * s; if (!w) { let b = -1; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = clamp(m.x + Math.cos(a) * 120, 30, 330), y = clamp(m.y + Math.sin(a) * 120, 110, 500), e = Math.hypot(x - m.cx, y - m.cy) - Math.hypot(x - 180, y - 300) * 0.35; if (e > b) { b = e; dx = x - m.x; dy = y - m.y; } } } const l = Math.hypot(dx, dy) || 1; i.x = dx / l; i.y = dy / l; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.verde); g.fillStyle = C.pasto; for (let i = 0; i < 14; i++) K.ell(g, (i * 97) % 360, 100 + (i * 61) % 420, 22, 7); box(g, 0, 70, W, 10, C.arena); for (let i = 0; i < 7; i++) box(g, 10 + i * 56, 48, 12, 46, C.arena); const hen = () => { g.save(); g.translate(m.cx, m.cy); g.scale(m.f || 1, 1); g.fillStyle = 'rgba(29,19,48,.3)'; K.ell(g, 0, 22, 26, 7); g.fillStyle = C.blanco; K.ell(g, 0, 0, 28, 21); K.poly(g, [[-20, -4], [-44, -24], [-24, 12]]); K.ell(g, 20, -22, 12, 14); g.fillStyle = C.rojo; K.ell(g, 20, -38, 7, 6); g.fillStyle = C.naranja; K.poly(g, [[30, -26], [44, -20], [30, -16]]); g.fillStyle = C.noche; K.ell(g, 23, -25, 3, 3); box(g, -8, 16, 4, 12, C.naranja); box(g, 6, 16, 4, 12, C.naranja); g.restore(); }; const guy = () => K.guy(g, m.x, m.y + 24, 84, c, { t, run: 1, face: m.cx < m.x ? -1 : 1 }); if (m.cy < m.y) { hen(); guy(); } else { guy(); hen(); } } },
    guiso: { t: '¡Revolvé el guiso!', no: '¡No lo revuelvas!', dur: 4.2, init: m => { m.k = 0; m.a = 0; },
      step(m, i) { if (Math.hypot(i.x, i.y) < 0.5) { m.on = 0; return; } const a = Math.atan2(i.y, i.x); if (m.on) { let d = a - m.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; m.k += Math.abs(d); } m.on = 1; m.a = a; if (m.k > 18) return true; },
      bot(m, i, dt, r, w) { if (!w) return; const a = m.t * 7.5; i.x = Math.cos(a); i.y = Math.sin(a); },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.arena); for (let i = 0; i < 8; i++) box(g, i * 45, 0, 4, H, C.mostaza); g.fillStyle = C.noche; K.ell(g, 180, 315, 158, 128); g.fillStyle = C.gris; K.ell(g, 180, 300, 158, 128); g.fillStyle = C.ladrillo; K.ell(g, 180, 300, 134, 106); [C.naranja, C.pasto, C.crema, C.cuero, C.naranja, C.pasto].forEach((c, i) => { g.fillStyle = c; const a = i * 1.05 + m.k * 0.8; K.ell(g, 180 + Math.cos(a) * (50 + i * 10), 300 + Math.sin(a) * (40 + i * 7), 16, 12); }); const x = 180 + Math.cos(m.a) * 70, y = 300 + Math.sin(m.a) * 55; g.strokeStyle = C.marron; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 170); g.stroke(); box(g, 60, 470, 240, 28, C.noche); box(g, 64, 474, 232 * Math.min(1, m.k / 18), 20, C.rojo); } },
    mosca: { t: '¡Matá la mosca!', no: '¡Perdoná a la mosca!', dur: 4.6, seed: r => { r.a = rnd(0, 6); r.v = rnd(1.1, 1.5); }, init: m => { m.x = 180; m.y = 440; m.cd = 0; },
      at: (r, t) => [180 + Math.sin(t * r.v * 1.3 + r.a) * 120, 260 + Math.cos(t * r.v * 1.9 + r.a) * 120],
      step(m, i, dt, r) { m.x = clamp(m.x + i.x * 340 * dt, 30, 330); m.y = clamp(m.y + i.y * 340 * dt, 90, 500); m.cd = Math.max(0, m.cd - dt); if (i.ta && !m.cd) { m.cd = 0.4; const p = M.mosca.at(r, m.t); if (Math.hypot(p[0] - m.x, p[1] - m.y) < 58) return true; } },
      bot(m, i, dt, r, w) { if (!w) return; const p = M.mosca.at(r, m.t + 0.12), dx = p[0] - m.x, dy = p[1] - m.y, l = Math.hypot(dx, dy); if (l > 14) { i.x = dx / l; i.y = dy / l; } if (l < 34 && m.t > m.lag * 2) i.ta = 1; },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.crema); box(g, 210, 60, 110, 130, C.cielo); box(g, 260, 60, 8, 130, C.blanco); box(g, 210, 120, 110, 8, C.blanco); const p = M.mosca.at(r, m.t), dead = m.r === true && m.cd > 0; g.fillStyle = C.plata; if (!dead) { K.ell(g, p[0] - 14, p[1] - 12, 14, 8 + Math.sin(t * 60) * 4); K.ell(g, p[0] + 14, p[1] - 12, 14, 8 - Math.sin(t * 60) * 4); } g.fillStyle = C.noche; K.ell(g, p[0], p[1], dead ? 24 : 15, dead ? 8 : 11); g.fillStyle = C.rojo; K.ell(g, p[0] - 7, p[1] - 5, 4, 4); K.ell(g, p[0] + 7, p[1] - 5, 4, 4); const h = m.cd > 0.25 || dead ? 0 : 26; g.fillStyle = 'rgba(29,19,48,.3)'; K.ell(g, m.x, m.y + 4, 40, 30); g.fillStyle = C.rojo; K.rr(g, m.x - 40, m.y - 34 - h, 80, 68, 10); g.fill(); g.strokeStyle = C.bordo; g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(m.x - 40 + i * 20, m.y - 34 - h); g.lineTo(m.x - 40 + i * 20, m.y + 34 - h); g.stroke(); } box(g, m.x - 7, m.y + 34 - h, 14, 120, C.marron); } },
    pose: { t: '¡Copiá la pose!', no: '¡No copies la pose!', dur: 3, act: 1, seed: r => { r.d = Math.floor(rnd(0, 4)); }, init: m => { m.d = -1; },
      step(m, i, dt, r) { const d = dir(m, i); if (d >= 0) { m.d = d; return d === r.d; } }, bot(m, i, dt, r, w) { if (m.t > 0.4 + m.lag) push(i, w ? r.d : (r.d + 2) % 4); },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.violeta); g.fillStyle = C.morado; K.poly(g, [[180, 0], [0, 540], [360, 540]]); const arm = (x, y, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; const q = D[d]; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x + s * 20, y); g.lineTo(x + s * 20 + q[0] * 72, y + q[1] * 72); g.stroke(); }); }; g.fillStyle = C.amarillo; K.ell(g, 180, 185, 44, 66); arm(180, 185, r.d, C.amarillo, 18); g.fillStyle = C.noche; K.ell(g, 166, 160, 6, 8); K.ell(g, 194, 160, 6, 8); box(g, 150, 116, 60, 10, C.noche); box(g, 162, 84, 36, 34, C.noche); K.guy(g, 180, 480, 130, c, { t }); if (m.d >= 0) arm(180, 415, m.d, K.chars[c].c, 18); } },
    estornudo: { t: '¡Aguantá el estornudo!', no: '¡Estornudá tranquilo!', dur: 3.8, win: 1, sub: 'Botón apretado', init: () => {},
      step(m, i) { if (m.t > 1.2 && !i.a) return false; }, bot(m, i, dt, r, w) { i.a = w; },
      draw(g, m, r, t, c) { box(g, 0, 0, W, H, C.petroleo); const k = Math.min(1, m.t / 3.8), out = m.r === false, s = out ? 0 : Math.sin(t * 50) * k * 7; K.guy(g, 180 + s, 480, 260 + k * 30, c, { t: 0, shadow: false, mood: out ? 'ko' : '' }); if (out) { g.fillStyle = C.lima; for (let i = 0; i < 12; i++) K.ell(g, 180 + Math.cos(i * 2.4) * (40 + i * 12), 340 + Math.sin(i * 2.4) * (30 + i * 11), 8 + i % 3 * 5, 8 + i % 3 * 5); K.text(g, '¡Achís!', 180, 80, 48, C.amarillo, { stroke: C.noche }); } else K.text(g, 'Aaah'.slice(0, 1 + Math.floor(k * 4)) + '…', 180 + s, 80, 40, C.blanco); } },
    patos: { t: '¿Cuántos patos hay?', no: '¡Contá mal los patos!', dur: 4.2, act: 1, sub: 'Izquierda o derecha', seed: r => { r.n = Math.floor(rnd(3, 9)); const o = r.n + (Math.random() < 0.5 ? 1 : -1); r.o = Math.random() < 0.5 ? [r.n, o] : [o, r.n]; r.p = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, r.n).map(k => [70 + k % 3 * 108 + rnd(-14, 14), 135 + Math.floor(k / 3) * 95 + rnd(-10, 10)]); }, init: m => { m.d = -1; },
      step(m, i, dt, r) { const d = dir(m, i); if (d === 0 || d === 2) { m.d = d; return r.o[d / 2] === r.n; } }, bot(m, i, dt, r, w) { if (m.t > 1 + m.lag * 1.5) push(i, (r.o[0] === r.n) === w ? 0 : 2); },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.turquesa); g.fillStyle = C.cielo; for (let i = 0; i < 8; i++) K.ell(g, (i * 113) % 360, 90 + i * 40, 34, 5); r.p.forEach((q, i) => { const x = q[0], y = q[1] + Math.sin(t * 4 + i) * 4; g.fillStyle = C.amarillo; K.ell(g, x, y, 28, 18); K.ell(g, x + 18, y - 20, 14, 14); g.fillStyle = C.naranja; K.poly(g, [[x + 30, y - 24], [x + 46, y - 17], [x + 30, y - 13]]); g.fillStyle = C.noche; K.ell(g, x + 21, y - 23, 3, 3); g.fillStyle = C.mostaza; K.ell(g, x - 6, y, 14, 8); }); r.o.forEach((n, i) => K.panel(g, i ? 200 : 20, 420, 140, 100, m.d === i * 2 ? C.lila : C.noche, C.blanco, String(n), 56)); K.poly(g, []); } },
    distinto: { t: '¡Señalá al distinto!', no: '¡No señales al distinto!', dur: 3.6, act: 1, seed: r => { r.d = Math.floor(rnd(0, 4)); const q = K.shuffle([0, 1, 2, 3, 5]); r.c = q[0]; r.e = q[1]; }, init: m => { m.d = -1; },
      step(m, i, dt, r) { const d = dir(m, i); if (d >= 0) { m.d = d; return d === r.d; } }, bot(m, i, dt, r, w) { if (m.t > 0.6 + m.lag) push(i, w ? r.d : (r.d + 1) % 4); },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.marino); D.forEach((q, d) => { const x = 180 + q[0] * 112, y = 300 + q[1] * 150; g.fillStyle = m.d === d ? C.amarillo : C.ultramar; K.ell(g, x, y, 66, 66); K.guy(g, x, y + 44, 92, d === r.d ? r.e : r.c, { t, shadow: false }); }); g.fillStyle = C.blanco; D.forEach(q => K.poly(g, [[180 + q[0] * 34, 300 + q[1] * 34], [180 + q[0] * 14 + q[1] * 14, 300 + q[1] * 14 + q[0] * 14], [180 + q[0] * 14 - q[1] * 14, 300 + q[1] * 14 - q[0] * 14]])); } },
    cable: { t: '¡Cortá el cable rojo!', no: '¡Cualquiera menos rojo!', dur: 4, act: 1, seed: r => { r.w = K.shuffle([0, 1, 2]); }, init: m => { m.x = 180; m.c = -1; },
      step(m, i, dt, r) { m.x = clamp(m.x + i.x * 330 * dt, 50, 310); if (i.ta && m.t > 0.25) { m.c = clamp(Math.floor(m.x / 120), 0, 2); return r.w[m.c] === 0; } },
      bot(m, i, dt, r, w) { const k = w ? r.w.indexOf(0) : r.w.indexOf(1), dx = 60 + k * 120 - m.x; go(i, dx); if (Math.abs(dx) < 30 && m.t > m.lag + 0.4) i.ta = 1; },
      draw(g, m, r, t) { box(g, 0, 0, W, H, C.gris); const bad = m.c >= 0 && r.w[m.c] !== 0; g.fillStyle = C.noche; K.rr(g, 30, 60, 300, 130, 14); g.fill(); [0, 1, 2].forEach(i => { g.fillStyle = C.rojo; K.rr(g, 50, 72 + i * 36, 260, 30, 10); g.fill(); }); K.panel(g, 110, 95, 140, 64, C.noche, C.plata, '00:0' + Math.max(0, 4 - Math.floor(m.t)), 24, C.lima); r.w.forEach((k, i) => { const x = 60 + i * 120, col = [C.rojo, C.azul, C.verde][k]; if (m.c === i) { box(g, x - 9, 190, 18, 90, col); box(g, x - 9, 330, 18, 80, col); } else box(g, x - 9, 190, 18, 220, col); K.text(g, ['Rojo', 'Azul', 'Verde'][k], x, 432, 16, C.blanco, { stroke: C.noche }); }); g.strokeStyle = C.noche; g.lineWidth = 12; g.lineCap = 'round'; const o = m.c >= 0 ? 4 : 22; g.beginPath(); g.moveTo(m.x - o, 300); g.lineTo(m.x + 14, 480); g.moveTo(m.x + o, 300); g.lineTo(m.x - 14, 480); g.stroke(); g.strokeStyle = C.naranja; g.beginPath(); g.ellipse(m.x - 22, 496, 16, 18, 0, 0, 7); g.moveTo(m.x + 38, 496); g.ellipse(m.x + 22, 496, 16, 18, 0, 0, 7); g.stroke(); if (bad) { g.fillStyle = C.naranja; K.ell(g, 180, 150, 150, 110); g.fillStyle = C.amarillo; K.ell(g, 180, 150, 90, 66); K.text(g, '¡Bum!', 180, 150, 48, C.rojo, { stroke: C.noche }); } } },
    mate: { t: '¡Cebá el mate justo!', no: '¡Cebalo mal!', dur: 4.2, act: 1, sub: 'Mantené y soltá en lo verde', seed: r => { r.v = rnd(0.38, 0.6); }, init: m => { m.k = 0; },
      step(m, i, dt, r) { if (i.a && m.t > 0.25) { m.on = 1; m.k += r.v * dt; if (m.k > 1.06) return false; } else if (m.on) return m.k > 0.72 && m.k < 0.95; },
      bot(m, i, dt, r, w) { i.a = m.k < (w ? 0.77 + m.lag * 0.08 : 0.4); if (!w && m.k >= 0.4) i.a = false; },
      draw(g, m) { box(g, 0, 0, W, H, C.bosque); g.fillStyle = C.marron; K.ell(g, 170, 390, 100, 108); box(g, 88, 270, 164, 70, C.marron); g.fillStyle = C.plata; K.ell(g, 170, 272, 88, 22); g.fillStyle = C.verde; K.ell(g, 170, 274, 76, 16); g.fillStyle = C.lima; K.ell(g, 170, 274 - m.k * 6, 76 * Math.min(1, m.k), 16 * Math.min(1, m.k)); g.strokeStyle = C.plata; g.lineWidth = 10; g.beginPath(); g.moveTo(190, 280); g.lineTo(235, 150); g.lineTo(262, 140); g.stroke(); g.fillStyle = C.azul; K.rr(g, 10, 60, 110, 90, 24); g.fill(); box(g, 40, 44, 50, 20, C.noche); K.poly(g, [[110, 90], [146, 106], [140, 124], [110, 130]]); if (m.on && m.r === undefined) box(g, 136, 116, 10, 152, C.cielo); if (m.k > 1) { g.fillStyle = C.cielo; K.ell(g, 100, 330, 14, 50); K.ell(g, 240, 350, 14, 60); } box(g, 300, 160, 40, 330, C.noche); box(g, 304, 164 + 322 * 0.05, 32, 322 * 0.23, C.verde); const h = 322 * Math.min(1, m.k); box(g, 310, 486 - h, 20, h, C.cielo); } }
  };
  K.micros = M;

  const Rafaga = class extends K.BaseMinigame {
    setup() { this.micro = true; this.st = ''; this.w = 0; this.n = 0; this.sp = 1; this.bag = []; this.ps.forEach(p => { p.g.pts = 0; p.g.m = {}; }); }
    inverted() { return false; }
    speed() { return 1 + 0.9 * (this.n - 1) / (this.total - 1); }
    begin() { this.next(); }
    next() {
      const old = this.sp; this.n++; this.sp = Math.min(2, this.speed()); this.faster = this.n > 1 && Math.floor(this.sp * 5) > Math.floor(old * 5);
      if (!this.bag.length) this.bag = K.shuffle(Object.keys(M).filter(i => i !== this.id)); this.id = this.force || this.bag.pop(); this.q = M[this.id]; this.r = { inv: this.inverted() }; if (this.q.seed) this.q.seed(this.r);
      this.st = 'cartel'; this.w = 0; this.first = 0; this.reset(); K.sfx(this.faster ? 'fanfare' : 'turn');
    }
    reset() { this.ps.forEach(p => { const m = p.g.m = { t: 0, lag: rnd(0, 0.8), skill: Math.random() < 0.8 }; this.q.init(m, this.r); }); }
    order() { return this.r.inv ? this.q.no : this.q.t; }
    plays() { return true; }
    worth() { return this.n === this.total ? 3 : 1; }
    settle(p, raw) { const m = p.g.m; m.r = raw === null ? (this.q.act ? null : !!this.q.win) : raw; m.ok = m.r !== null && m.r !== this.r.inv; m.r = !!m.r; m.end = this.w; if (m.ok) p.fx('good'); else p.fx('hit'); K.sfx(m.ok ? 'coin' : 'none'); this.score(p, m.ok, raw !== null); }
    score(p, ok, early) { if (!ok) return; p.g.pts += 2 * this.worth(); if (early && !this.first) { this.first = 1; p.g.pts += this.worth(); p.g.m.top = 1; } }
    more() { return this.n < this.total; }
    update(dt) {
      this.w += dt * this.sp; const d = dt * this.sp;
      if (this.st === 'cartel') { if (this.w > (this.n === 1 ? 2.4 : this.faster ? 2.1 : 1.6)) { this.st = 'juega'; this.w = 0; K.sfx('go'); } }
      else if (this.st === 'juega') {
        const late = this.w > this.q.dur;
        this.ps.forEach(p => {
          const m = p.g.m; if (!this.plays(p) || m.ok !== undefined) return; const i = p.in; m.t += d;
          if (p.bot) { i.x = i.y = 0; i.a = false; i.ta = 0; this.q.bot(m, i, d, this.r, m.skill !== this.r.inv); }
          const o = this.q.step(m, i, d, this.r); if (o === true || o === false) this.settle(p, o); else if (late) this.settle(p, null);
        });
        if (this.ps.every(p => !this.plays(p) || p.g.m.ok !== undefined)) { this.st = 'fin'; this.w = 0; this.after(); }
      } else if (this.st === 'fin' && this.w > 1.3) { if (this.more()) this.next(); else this.end(); }
    }
    after() {}
    render(g, t) {
      K.scene(g, 'lobby'); const n = this.ps.length, big = this.st === 'cartel', inv = this.r && this.r.inv;
      this.ps.forEach((p, i) => {
        const x = 800 + (i - n / 2) * 384 + 12, y = 252, m = p.g.m, on = this.plays(p), done = m.ok !== undefined; g.fillStyle = C.noche; g.fillRect(x + 4, y + 4, W + 8, H + 72);
        g.fillStyle = done ? (m.ok ? C.verde : C.rojo) : C.plata; g.fillRect(x - 8, y - 8, W + 16, H + 72);
        g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x, y);
        if (this.q && on) this.q.draw(g, m, this.r, t, p.char); else { g.fillStyle = C.violeta; g.fillRect(0, 0, W, H); K.guy(g, 180, 380, 160, p.char, { t, mood: this.q ? 'ko' : '' }); if (this.q) K.text(g, 'Sin vidas', 180, 130, 32, C.blanco); }
        g.restore(); box(g, x, y + H, W, 56, C.noche); K.text(g, done && on ? (m.ok ? (m.top ? '¡Primero!' : '¡Bien!') : '¡Mal!') : p.name, x + W / 2, y + H + 30, 32, done && on ? (m.ok ? C.lima : C.rosa) : C.blanco);
      });
      if (!this.q) return; const s = this.order(), up = inv ? C.rojo : C.noche;
      if (big) { const kick = Math.max(0, 0.25 - this.w) * 200; K.panel(g, 60, 330 - kick, 1480, 250, up, C.amarillo); K.text(g, s, 800, 440 - kick, s.length > 22 ? 56 : 64, C.blanco); K.text(g, this.q.sub && !inv ? this.q.sub : inv ? '¡Al revés!' : this.info.stick ? 'Palanca y un botón' : '', 800, 530 - kick, 32, C.amarillo); if (this.faster) K.panel(g, 500, 610, 600, 84, C.amarillo, C.noche, '¡Más rápido!', 48, C.noche); else if (this.tag()) K.panel(g, 400, 610, 800, 84, C.fucsia, C.blanco, this.tag(), 40); }
      K.panel(g, 130, 108, 1340, 84, up, C.blanco, s, 48); g.fillStyle = C.noche; g.fillRect(400, 200, 800, 24); const f = this.st === 'juega' ? 1 - this.w / this.q.dur : big ? 1 : 0; g.fillStyle = f < 0.3 ? C.rojo : C.amarillo; g.fillRect(404, 204, 792 * clamp(f, 0, 1), 16);
    }
    tag() { return this.n === this.total ? 'La última vale triple' : ''; }
    rankKey(p) { return p.g.pts; } hudScore(p) { return p.g.pts + ' pts'; } note(p) { return p.g.pts + ' puntos'; }
    view(p) { return { k: 'ctl', s: 1, a: '¡Dale!', b: '', m: this.q && this.st !== 'fin' ? this.order() : p.g.m.ok === undefined ? 'Mirá la tele' : p.g.m.ok ? '¡Bien!' : '¡Mal!' }; }
  };
  const HOW = 'Palanca y un solo botón para todo. Leé la orden en la tele y hacela antes de que se acabe la barra.';
  K.register(class extends Rafaga {
    static get info() { return { id: 'rafaga', des: 1, music: 'sup', title: 'La Ráfaga', rule: '15 pruebas ridículas de cuatro segundos, cada vez más rápido. Cumplir suma 2, y el primero suma 3.', how: HOW, stick: true, a: '¡Dale!' }; }
    setup() { super.setup(); this.total = 15; }
  });
  K.register(class extends Rafaga {
    static get info() { return { id: 'rafagamortal', des: 1, surv: 1, music: 'sup', title: 'Ráfaga Mortal', rule: 'Cada orden que no cumplís te cuesta una vida. Tenés 3. Y no afloja nunca.', how: HOW, stick: true, a: '¡Dale!' }; }
    setup() { super.setup(); this.total = 30; }
    speed() { return 1 + (this.n - 1) * 0.07; }
    plays(p) { return p.g.lives > 0 || (p.g.m.ok !== undefined && this.st !== 'cartel'); }
    score() {}
    after() { this.ps.forEach(p => { if (p.g.lives && !p.g.m.ok) { p.g.alive = true; p.g.safe = 0; this.kill(p); } }); } // recién al final: los que fallan juntos quedan empatados
    more() { return !this.over() && this.n < this.total; }
    tag() { return ''; }
    rankKey(p) { return p.g.lives * 1e7 + p.g.outAt * (p.g.lives ? 0 : 1); }
    hudScore(p) { return p.g.lives + (p.g.lives === 1 ? ' vida' : ' vidas'); } note(p) { return p.g.lives ? this.hudScore(p) + ' de sobra' : 'sin vidas'; }
    view(p) { return p.g.lives ? super.view(p) : { k: 'look', m: 'Te quedaste sin vidas. En el próximo juego volvés a entrar.' }; }
  });
  K.register(class extends Rafaga {
    static get info() { return { id: 'rafagareves', des: 1, music: 'sup', title: 'Ráfaga al Revés', rule: 'Si el cartel es rojo, la orden viene al revés. A veces ganar es no hacer nada.', how: 'Palanca y un solo botón. Leé bien antes de tocar: el apuro te traiciona.', stick: true, a: '¡Dale!' }; }
    setup() { super.setup(); this.total = 14; }
    inverted() { return this.n === 1 ? false : this.n === 2 ? true : Math.random() < 0.55; }
    speed() { return 1 + 0.6 * (this.n - 1) / (this.total - 1); }
  });
})();
