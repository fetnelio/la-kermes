// Personajes, escenografía y sonido. Todo dibujado por código.
K.chars = [
  { n: 'Toro', c: K.C.rojo, d: K.C.bordo },
  { n: 'Conejo', c: K.C.azul, d: K.C.ultramar },
  { n: 'Gallo', c: K.C.amarillo, d: K.C.mostaza },
  { n: 'Rana', c: K.C.verde, d: K.C.bosque },
  { n: 'Pulpo', c: K.C.lila, d: K.C.morado },
  { n: 'Chancho', c: K.C.rosa, d: K.C.fucsia },
  { n: 'Zorro', c: K.C.naranja, d: K.C.ladrillo },
  { n: 'Pingüino', c: K.C.marino, d: K.C.noche }
];

(function () {
  const ell = (g, x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); };
  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  K.ell = ell; K.poly = poly;
  K.rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  // Pies en (x,y). h = alto del cuerpo. o: {t, run, face:-1|1, mood, alpha, rot, shadow}
  K.guy = (g, x, y, h, ci, o) => {
    o = o || {};
    const k = K.chars[ci] || K.chars[0], u = h / 100, t = o.t || 0;
    const run = o.run || 0, bob = run ? Math.abs(Math.sin(t * 14)) * 8 * run : Math.sin(t * 3 + ci) * 1.5;
    g.save();
    g.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
    g.translate(x, y); g.scale(u, u);
    if (o.shadow !== false) { g.fillStyle = 'rgba(29,19,48,.35)'; ell(g, 0, 0, 36, 9); }
    if (o.rot) { g.translate(0, -50); g.rotate(o.rot); g.translate(0, 50); }
    g.scale(o.face === -1 ? -1 : 1, 1);
    // patas
    g.fillStyle = k.d;
    if (ci === 4) for (let i = -2; i <= 2; i++) ell(g, i * 13, -7 + Math.sin(t * (run ? 16 : 3) + i) * 3, 8, 11);
    else {
      g.fillStyle = ci === 2 || ci === 7 ? K.C.naranja : k.d;
      const s = Math.sin(t * 14) * 11 * run;
      ell(g, -14 + s, -5, 12, 7); ell(g, 14 - s, -5, 12, 7);
    }
    g.translate(0, -bob);
    // detrás del cuerpo
    g.fillStyle = k.c;
    if (ci === 1) { ell(g, -15, -104, 9, 28, -0.18); ell(g, 14, -104, 9, 28, 0.2); g.fillStyle = K.C.cielo; ell(g, -15, -103, 4, 19, -0.18); ell(g, 14, -103, 4, 19, 0.2); }
    if (ci === 0) { g.fillStyle = K.C.crema; poly(g, [[-20, -80], [-46, -104], [-32, -70]]); poly(g, [[20, -80], [46, -104], [32, -70]]); }
    if (ci === 2) { g.fillStyle = K.C.rojo; ell(g, -9, -94, 9, 11); ell(g, 3, -99, 9, 12); ell(g, 14, -93, 8, 10); }
    if (ci === 5) { poly(g, [[-30, -72], [-28, -102], [-6, -86]]); poly(g, [[30, -72], [28, -102], [6, -86]]); }
    if (ci === 6) { poly(g, [[-33, -66], [-30, -112], [-4, -86]]); poly(g, [[33, -66], [30, -112], [4, -86]]); g.fillStyle = k.d; poly(g, [[-26, -80], [-26, -101], [-13, -87]]); poly(g, [[26, -80], [26, -101], [13, -87]]); g.fillStyle = k.c; ell(g, -40, -26, 22, 10, 0.6); g.fillStyle = K.C.blanco; ell(g, -52, -35, 9, 7, 0.6); }
    if (ci === 3) { ell(g, -17, -86, 14, 14); ell(g, 17, -86, 14, 14); }
    // cuerpo
    g.fillStyle = k.d; g.beginPath(); g.moveTo(-34, -46); g.bezierCurveTo(-34, -100, 34, -100, 34, -46); g.bezierCurveTo(36, 2, -36, 2, -34, -46); g.fill();
    g.fillStyle = k.c; g.beginPath(); g.moveTo(-34, -49); g.bezierCurveTo(-34, -101, 32, -101, 31, -50); g.bezierCurveTo(30, -4, -34, -6, -34, -49); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, -15, -74, 8, 12, 0.5);
    if (ci === 7) { g.fillStyle = K.C.blanco; ell(g, 4, -36, 22, 27); ell(g, 6, -62, 20, 14); }
    if (ci === 6) { g.fillStyle = K.C.blanco; ell(g, 7, -40, 19, 14); }
    if (ci === 3) { g.fillStyle = K.C.crema; ell(g, 3, -28, 20, 17); }
    // ojos
    const ey = ci === 3 ? -86 : -60, ex = ci === 3 ? 17 : 11, off = ci === 3 ? 0 : 5;
    if (o.mood === 'ko') {
      g.strokeStyle = K.C.noche; g.lineWidth = 4; g.lineCap = 'round';
      [-ex + off, ex + off].forEach(q => { g.beginPath(); g.moveTo(q - 5, ey - 5); g.lineTo(q + 5, ey + 5); g.moveTo(q + 5, ey - 5); g.lineTo(q - 5, ey + 5); g.stroke(); });
    } else {
      const blink = (t + ci * 0.7) % 3.6 < 0.12 ? 0.15 : 1;
      g.fillStyle = K.C.blanco; ell(g, -ex + off, ey, 9, 11 * blink); ell(g, ex + off, ey, 9, 11 * blink);
      g.fillStyle = K.C.noche; ell(g, -ex + off + 3, ey + 1, 4.5, 6 * blink); ell(g, ex + off + 3, ey + 1, 4.5, 6 * blink);
    }
    // boca, pico u hocico
    if (ci === 2 || ci === 7) { g.fillStyle = K.C.naranja; poly(g, [[0, -50], [26, -43], [0, -36]]); }
    else if (ci === 5 || ci === 0) { g.fillStyle = ci === 5 ? K.C.rosita : K.C.piel; ell(g, 6, -41, 14, 9); g.fillStyle = k.d; ell(g, 1, -41, 2.5, 4); ell(g, 11, -41, 2.5, 4); }
    else {
      g.strokeStyle = K.C.noche; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath();
      if (o.mood === 'ko') g.arc(5, -36, 6, Math.PI, 0); else g.arc(5, -46, 8, 0.2, Math.PI - 0.2);
      g.stroke();
    }
    g.restore();
  };

  // Predio de la kermés: se dibuja una vez por fondo y se reutiliza.
  const cache = {};
  K.scene = (g, kind) => {
    if (!cache[kind]) {
      const c = document.createElement('canvas'); c.width = 400; c.height = 225;
      const q = c.getContext('2d'); q.scale(0.25, 0.25); paint(q, kind); cache[kind] = c;
    }
    g.drawImage(cache[kind], 0, 0, 1600, 900);
  };
  function paint(g, kind) {
    if (kind === 'cielo') { // el vacío bajo las plataformas
      g.fillStyle = K.C.turquesa; g.fillRect(0, 0, 1600, 900); g.fillStyle = K.C.cielo;
      [[180, 260, 1.4], [1420, 330, 1.6], [120, 640, 1.7], [1490, 700, 1.3], [760, 850, 2.2], [420, 800, 1.2], [1180, 860, 1.5]].forEach(c => { ell(g, c[0], c[1], 110 * c[2], 30 * c[2]); ell(g, c[0] - 36 * c[2], c[1] - 24 * c[2], 54 * c[2], 38 * c[2]); ell(g, c[0] + 40 * c[2], c[1] - 16 * c[2], 44 * c[2], 28 * c[2]); });
      return;
    }
    const hz = kind === 'pista' ? 270 : 470;
    g.fillStyle = K.C.turquesa; g.fillRect(0, 0, 1600, 900);
    g.fillStyle = K.C.cielo; [[260, 150, 1], [1130, 110, 1.3], [820, 230, 0.7]].forEach(c => { ell(g, c[0], c[1], 90 * c[2], 26 * c[2]); ell(g, c[0] - 30 * c[2], c[1] - 20 * c[2], 44 * c[2], 30 * c[2]); ell(g, c[0] + 34 * c[2], c[1] - 14 * c[2], 36 * c[2], 24 * c[2]); });
    // vuelta al mundo
    g.save(); g.translate(1330, hz - 190); g.strokeStyle = K.C.petroleo; g.lineWidth = 9;
    g.beginPath(); g.arc(0, 0, 165, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 165, Math.sin(a) * 165); g.stroke(); }
    g.lineWidth = 12; g.beginPath(); g.moveTo(-90, 240); g.lineTo(0, 0); g.lineTo(90, 240); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = [K.C.amarillo, K.C.rojo, K.C.blanco][i % 3]; const x = Math.cos(a) * 165, y = Math.sin(a) * 165; K.rr(g, x - 17, y, 34, 26, 8); g.fill(); }
    g.restore();
    // carpas
    const tent = (x, w, h, a) => {
      const n = 8, top = hz - h, eave = hz - h * 0.45;
      for (let i = 0; i < n; i++) {
        g.fillStyle = i % 2 ? K.C.blanco : a;
        poly(g, [[x, top], [x - w / 2 + w * i / n, eave], [x - w / 2 + w * (i + 1) / n, eave]]);
        g.fillStyle = i % 2 ? K.C.plata : a; const bx = x - w * 0.42 + w * 0.84 * i / n;
        g.fillRect(bx, eave, w * 0.84 / n + 1, hz - eave + 4);
        g.fillStyle = i % 2 ? K.C.blanco : a; g.beginPath(); g.arc(x - w / 2 + w * (i + 0.5) / n, eave, w / n / 2, 0, Math.PI); g.fill();
      }
      g.fillStyle = K.C.violeta; g.beginPath(); g.moveTo(x - w * 0.1, hz + 4); g.quadraticCurveTo(x, eave - 10, x + w * 0.1, hz + 4); g.fill();
      g.fillStyle = K.C.amarillo; poly(g, [[x, top - 44], [x + 42, top - 30], [x, top - 16]]); g.fillRect(x - 3, top - 44, 5, 48);
    };
    tent(250, 420, 250, K.C.rojo); tent(960, 340, 200, K.C.naranja); tent(620, 460, 300, K.C.lila);
    // piso
    g.fillStyle = K.C.arena; g.fillRect(0, hz, 1600, 900 - hz);
    g.fillStyle = K.C.amarillo; for (let i = 0; i < 46; i++) ell(g, (i * 397) % 1600, hz + 24 + (i * 173) % (900 - hz), 34 + i % 5 * 9, 6 + i % 3 * 3);
    // banderines
    for (let r = 0; r < 2; r++) {
      const y0 = r ? 20 : -6, sag = r ? 90 : 60;
      g.strokeStyle = K.C.violeta; g.lineWidth = 4; g.beginPath();
      for (let x = 0; x <= 1600; x += 20) { const f = (x % 800) / 800; g.lineTo(x, y0 + Math.sin(f * Math.PI) * sag); }
      g.stroke();
      if (r) for (let x = 30; x < 1600; x += 62) { const f = (x % 800) / 800, y = y0 + Math.sin(f * Math.PI) * sag; g.fillStyle = [K.C.rojo, K.C.amarillo, K.C.blanco, K.C.lila][Math.floor(x / 62) % 4]; poly(g, [[x - 20, y], [x + 20, y], [x, y + 38]]); }
    }
  }

  // --- sonido ---
  let ac = null;
  K.audioOn = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
  const tone = (f0, f1, dur, type, vol, when) => {
    if (!ac) return;
    const t = ac.currentTime + (when || 0), o = ac.createOscillator(), v = ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(vol || 0.08, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + dur);
  };
  const S = {
    join: () => { tone(440, 440, 0.1); tone(660, 660, 0.16, 'square', 0.08, 0.1); },
    beep: () => tone(520, 520, 0.12), go: () => tone(1040, 1040, 0.4),
    dash: () => tone(260, 620, 0.14, 'triangle', 0.14), hit: () => tone(210, 60, 0.18, 'square', 0.13),
    fall: () => tone(820, 90, 0.7, 'triangle', 0.14), sil: () => tone(330, 340, 0.09, 'triangle', 0.13),
    turn: () => { tone(900, 900, 0.09, 'sawtooth', 0.1); tone(900, 900, 0.2, 'sawtooth', 0.1, 0.11); },
    caught: () => tone(300, 110, 0.4, 'sawtooth', 0.09), coin: () => { tone(988, 988, 0.08); tone(1319, 1319, 0.3, 'square', 0.08, 0.08); },
    end: () => { tone(784, 784, 0.15); tone(523, 523, 0.4, 'square', 0.09, 0.16); },
    none: () => tone(200, 150, 0.25, 'triangle', 0.12), boom: () => { tone(160, 30, 0.7, 'sawtooth', 0.2); tone(90, 25, 0.8, 'square', 0.16); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 'square', 0.09, i * 0.13))
  };
  const noise = (dur, vol, f, slow) => {
    if (!ac) return; const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.6;
    v.gain.setValueAtTime(slow ? 0.001 : vol, t); if (slow) v.gain.linearRampToValueAtTime(vol, t + dur * 0.3); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(q); q.connect(v); v.connect(ac.destination); s.start();
  };
  Object.assign(S, {
    payada: () => [220, 330, 440, 523, 659, 523, 440, 330].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.12, i * 0.14)), robot: () => [180, 240, 160, 210, 150].forEach((f, i) => tone(f, f * 1.1, 0.1, 'square', 0.06, i * 0.16)),
    gun: () => { noise(0.35, 0.6, 1200); tone(180, 40, 0.2, 'square', 0.15); }, crowd: () => noise(2.4, 0.22, 900, true),
    shot: () => { noise(0.12, 0.35, 1800); tone(320, 60, 0.1, 'square', 0.1); },
    step: () => tone(150, 90, 0.04, 'square', 0.05), tick: () => tone(1200, 1200, 0.03, 'square', 0.05), jump: () => tone(300, 760, 0.15, 'square', 0.07),
    land: () => { noise(0.2, 0.3, 500); tone(120, 50, 0.15, 'triangle', 0.15); },
    fanfare: () => [[392, 0, 0.13], [392, 0.15, 0.08], [523, 0.25, 0.3], [440, 0.58, 0.14], [523, 0.74, 0.14], [698, 0.9, 0.24], [659, 1.16, 0.14], [784, 1.32, 0.6]].forEach(n => { tone(n[0], n[0], n[2] + 0.05, 'square', 0.08, n[1]); tone(n[0] / 2, n[0] / 2, n[2] + 0.05, 'triangle', 0.1, n[1]); })
  });
  // Música: secuenciador de 16 pasos con melodías propias. Números = semitonos desde La2; '.' = silencio
  const M = {
    oly: { bpm: 150, bass: '0.0.7.7.5.5.7.7.'.split('') },
    sup: { bpm: 168, bass: '0.0.0.3.5.5.3.7.'.split('') }
  };
  M.oly.L = [[24, null, 24, 28, null, 31, null, 28, 24, null, 28, null, 31, null, null, null], [29, null, 29, 33, null, 36, null, 33, 31, null, 28, null, 24, null, null, null]];
  M.sup.L = [[24, null, null, 27, null, 29, null, 24, null, 31, null, 29, 27, null, 24, null], [22, null, null, 24, null, 27, null, 22, null, 29, null, 27, 24, null, 19, null]];
  M.circo = { bpm: 184, bass: '0.7.0.7.5.0.7.7.'.split(''), L: [[24, 23, 24, 25, 26, null, 28, null, 31, null, 28, null, 24, null, null, null], [29, 28, 29, 30, 31, null, 28, null, 26, 25, 26, null, 19, null, 24, null]] };
  let mT = null, mName = '', step = 0, at = 0; K.musicOn = true;
  K.music = name => {
    if (!K.musicOn) name = ''; if (name === mName) return; mName = name; clearInterval(mT); mT = null; if (!name || !ac) { mName = ac ? name : ''; return; }
    const m = M[name], d = 60 / m.bpm / 2, hz = n => 110 * Math.pow(2, n / 12); step = 0; at = ac.currentTime + 0.05;
    mT = setInterval(() => { while (at < ac.currentTime + 0.25) { const w = at - ac.currentTime, i = step % 16, b = m.bass[i], l = m.L[Math.floor(step / 16) % 4 > 1 ? 1 : 0][i]; if (b !== '.') tone(hz(+b), hz(+b), d * 1.4, 'triangle', 0.09, w); if (l !== null) tone(hz(l), hz(l), d * 0.9, 'square', 0.022, w); step++; at += d; } }, 80);
  };
  K.crown = (g, x, y, s) => { g.fillStyle = K.C.amarillo; poly(g, [[x - s, y], [x - s * 1.1, y - s], [x - s * 0.5, y - s * 0.5], [x, y - s * 1.25], [x + s * 0.5, y - s * 0.5], [x + s * 1.1, y - s], [x + s, y]]); g.fillStyle = K.C.rojo; ell(g, x, y - s * 0.35, s * 0.16, s * 0.16); };
  // Voz del gaucho robot. Sólo usa voces en castellano instaladas en el aparato: las remotas mandarían el texto a un servidor.
  const Y = window.speechSynthesis; let habla = 0;
  if (Y) try { Y.getVoices(); } catch (e) {} // algunos navegadores las cargan recién al pedirlas
  K.voz = {
    busy: () => !!habla, stop: () => { habla = 0; try { if (Y) Y.cancel(); } catch (e) {} },
    say: s => { // false si no hay voz: el juego hace un ruidito y sigue
      try {
        if (!Y) return false; const L = Y.getVoices().filter(v => /^es/i.test(v.lang) && v.localService), v = L.filter(q => /AR|MX|US|419/.test(q.lang))[0] || L[0]; if (!v) return false;
        Y.cancel(); const u = new SpeechSynthesisUtterance(s), id = Math.random() + 1; u.voice = v; u.lang = v.lang; u.pitch = 0.5; u.rate = 0.9; u.onstart = () => { habla = id; }; u.onend = u.onerror = () => { if (habla === id) habla = 0; }; K.voz.u = u; Y.speak(u); return true;
      } catch (e) { return false; }
    }
  };
  K.sfx = n => { try { S[n](); } catch (e) {} };
})();
