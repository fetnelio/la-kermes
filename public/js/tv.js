// La tele: es la autoridad. Recibe controles, simula, dibuja y publica
// qué tiene que mostrar cada celular.
K.startTV = code => {
  const $ = id => document.getElementById(id);
  document.body.className = 'tv';
  $('app').innerHTML = '<div id="stage"><canvas id="cv" width="1600" height="900"></canvas><div id="ov"></div><div id="toast"></div></div>';
  const stage = $('stage'), g = $('cv').getContext('2d'), ov = $('ov');
  const fit = () => { const s = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = 'translate(' + (innerWidth - 1600 * s) / 2 + 'px,' + (innerHeight - 900 * s) / 2 + 'px) scale(' + s + ')'; };
  addEventListener('resize', fit); fit(); K.audioOn();

  const since = Date.now(), MAX = 4, BOTS = ['Tito', 'Chola', 'Beto', 'Pocha', 'Cacho', 'Negra', 'Lalo'], SLOTS = 8;
  let players = [], phase = 'lobby', el = 0, queue = [], total = 0, mode = '', shown = '', listing = false, rounds = 0, gid = null, game = null, roster = [], ranks = [], joinUrl = '', confetti = [], clock = 0;

  // --- jugadores ---
  const freeChar = want => { const used = players.map(p => p.char); if (want >= 0 && used.indexOf(want) < 0) return want; for (let i = 0; i < SLOTS; i++) if (used.indexOf(i) < 0) return i; return 0; };
  const add = o => {
    const p = Object.assign({ online: true, gone: 0, bot: false, pts: 0, won: 0, ready: false, fxn: 0, fxk: '', in: K.neutral(), na: 0, nb: 0, ci: 0 }, o);
    p.char = freeChar(o.char); p.out = mode === 'corona' && phase !== 'lobby'; p.fx = k => { p.fxn++; p.fxk = k; };
    players.push(p); K.sfx('join'); overlay(); return p;
  };
  const drop = p => { players = players.filter(q => q !== p); overlay(); };
  const addBot = () => { if (players.length < MAX) { const used = players.map(p => p.name); add({ pid: 'bot' + K.uid(), bot: true, char: -1, name: BOTS.filter(n => used.indexOf(n) < 0)[0] || 'Bot' }); } };
  const subBot = () => { const b = players.filter(p => p.bot); if (b.length) drop(b[b.length - 1]); };
  const captain = () => players.filter(p => !p.bot && !p.kbd && p.online)[0];

  const net = K.connect({
    role: 'tv', code, id: K.tvId(code),
    onStatus: ok => { $('toast').textContent = ok ? '' : 'Sin conexión con los celulares. Reintentando…'; },
    onPeers: list => {
      const seen = {}, last = {};
      // si un celu recargó pueden convivir su conexión vieja y la nueva: vale la más reciente
      list.forEach(e => { if (e.s) last[e.s.pid] = e; });
      list.filter(e => e.s && last[e.s.pid] === e).forEach(e => {
        const s = e.s;
        if (!s || s.role !== 'pad' || typeof s.pid !== 'string' || !/^[a-z0-9]{6,24}$/.test(s.pid) || !s.in) return;
        seen[s.pid] = 1;
        let p = players.filter(q => q.pid === s.pid)[0];
        const cmd = s.cmd || {};
        if (!p) {
          if (players.length >= MAX) { const b = players.filter(q => q.bot && roster.indexOf(q) < 0)[0]; if (!b) return; drop(b); }
          p = add({ pid: s.pid, char: Math.floor(K.num(s.ch, 0, 7)), name: String(s.name || '').trim().slice(0, 10) || 'Sin nombre', na: s.na, nb: s.nb, ci: cmd.i });
        }
        if (!p.online) { p.online = true; overlay(); }
        p.gone = 0;
        p.in.x = K.num(s.x, -1, 1); p.in.y = K.num(s.y, -1, 1); p.in.a = !!s.a; p.in.b = !!s.b; p.in.pick = s.pick || null;
        if (s.na !== p.na) { const d = s.na - p.na; p.in.ta += d > 0 && d < 9 ? d : 1; p.na = s.na; }
        if (s.nb !== p.nb) { p.nb = s.nb; p.in.tb++; }
        if (cmd.i !== p.ci) { p.ci = cmd.i; if (cmd.v) command(p, String(cmd.v)); }
      });
      players.forEach(p => { if (!p.bot && !p.kbd && !seen[p.pid] && p.online) { p.online = false; p.in = K.neutral(); overlay(); } });
    }
  });

  // --- órdenes: del celular del capitán, del teclado o del control remoto ---
  const command = (p, v) => {
    if (p && p !== captain()) return;
    if (phase === 'lobby') {
      if (v === 'bot+') addBot(); else if (v === 'bot-') subBot();
      else if (v === 'todos') start(K.shuffle(K.order).slice(0, 3)); else if (v === 'oly') start(K.shuffle(ids('oly')).slice(0, 5), 'oly'); else if (v === 'circo') start(ids('circ'), 'circo'); else if (v === 'corona') start([], 'corona'); else if (K.order.indexOf(v) >= 0) start([v]);
    } else if (phase === 'podium' && v === 'volver') go('lobby');
  };
  const ids = k => K.order.filter(i => K.games[i].info[k]);
  const inShow = () => players.filter(p => !p.out);
  const start = (q, m) => {
    if (players.length < 2) { $('toast').textContent = 'Hacen falta al menos 2. Sumá un bot o a alguien más.'; setTimeout(() => { $('toast').textContent = ''; }, 2500); return; }
    mode = m || ''; rounds = 0; queue = q.slice(); total = q.length; players.forEach(p => { p.pts = 0; p.won = 0; p.out = false; }); go('game');
  };
  const go = ph => {
    phase = ph; el = 0; listing = false;
    if (ph === 'game') { rounds++; players = players.filter(p => p.online);
      if (mode === 'corona') { if (!queue.length) queue = K.shuffle(ids('surv')); if (queue[0] === gid && queue.length > 1) queue.push(queue.shift()); }
      gid = queue.shift(); roster = inShow(); game = new K.games[gid](roster, players.filter(p => p.out)); shown = game.state; K.music(''); if (game.info.oly) K.sfx('fanfare'); else K.music(game.info.music || ''); }
    if (ph === 'results') {
      ranks = game.results().map(e => ({ p: roster.filter(q => q.pid === e.playerId)[0], place: e.rank, pts: [5, 3, 2, 1][e.rank - 1], note: e.note }));
      ranks.forEach(e => { if (mode !== 'corona') e.p.pts += e.pts; e.p.won = e.pts; }); K.music(''); K.sfx('win');
      if (mode === 'corona') { // afuera el último puesto; si empatan todos, se juega otra ronda
        const last = Math.max.apply(null, ranks.map(e => e.place)); ranks.forEach(e => { e.cut = last > 1 && e.place === last; if (e.cut) { e.p.out = true; e.p.fx('fall'); } else e.p.pts++; });
      }
    }
    if (ph === 'podium') { K.sfx('win'); confetti = []; for (let i = 0; i < 140; i++) confetti.push({ x: K.rnd(0, 1600), y: K.rnd(-900, 0), v: K.rnd(140, 340), c: K.chars[i % 7].c, r: K.rnd(0, 6) }); }
    if (ph === 'lobby') { mode = ''; players.forEach(p => { p.out = false; }); K.music(''); roster = []; game = null; gid = null; }
    overlay();
  };

  // --- carteles sobre el canvas ---
  const guyImg = ci => '<canvas class="gi" width="120" height="140" data-c="' + ci + '"></canvas>';
  const standings = () => { const s = players.slice().sort((a, b) => b.pts - a.pts); return s.map(p => ({ p, place: s.findIndex(q => q.pts === p.pts) + 1 })); };
  function overlay() {
    let h = '';
    if (phase === 'lobby') {
      const left = joinUrl ? '<div class="qr">' + qrSvg(joinUrl) + '</div>' : '';
      h = '<h1 class="logo">La Kermés</h1>' + (listing ? '<div class="join list">' + K.cats().map(c => '<div class="cat"><b>' + c[0] + '</b><p>' + c[1].map(i => '<button data-v="' + i + '">' + K.games[i].info.title + '</button>').join('') + '</p></div>').join('') + '</div>' : '<div class="join">' + left + '<div><p class="lead">' + (joinUrl ? 'Escaneá con el celu para jugar' : 'Abrí esta misma página en tu celu y elegí «Mi celu es el control»') + '</p>' +
        (K.isArtifact ? '<p class="sub">Cada celu tiene que haber iniciado sesión en Claude con una cuenta que tenga acceso.</p>' : '<p class="url">' + K.esc(joinUrl.replace(/^https?:\/\//, '').replace(/\/\?.*/, '')) + '</p><p class="sub">Sala</p><p class="code">' + K.esc(code) + '</p>') + '</div></div>') +
        '<div class="btns"><div><button data-v="corona">La Corona</button><button data-v="oly">Olimpíadas</button><button data-v="circo">El Circo</button><button data-v="todos">3 al azar</button>' +
        '<button class="b3" data-v="bot+">+ Bot</button><button class="b3" data-v="bot-">− Bot</button><button class="b3" data-l="kbd">' + (players.some(p => p.kbd) ? 'Sacar teclado' : 'Teclado') + '</button><button class="b3" data-l="full">Pantalla completa</button><button class="b3" data-l="mus">Música: ' + (K.musicOn ? 'sí' : 'no') + '</button><button class="b2" data-l="list">' + (listing ? 'Volver' : 'Elegir juego') + '</button></div></div>';
    } else if (phase === 'game' && game.state === 'INTRO_RULES') {
      const m = game.info;
      h = '<div class="card' + (m.oly || m.circ ? ' retro' : '') + '"><p class="sub">' + (mode === 'corona' ? (roster.length === 2 ? '¡Final por la corona!' : 'Ronda ' + rounds + ' · quedan ' + roster.length) : total > 1 ? 'Juego ' + (total - queue.length) + ' de ' + total : 'Partida suelta') + '</p><h2>' + m.title + '</h2><p class="lead">' + m.rule + '</p><p class="how">' + m.how + '</p>' + (kbd() ? '<p class="sub">Teclado: flechas, Z = ' + (m.a || 'A') + ', X = ' + (m.b || 'B') + ', números para elegir cofre. Z para arrancar.</p>' : '') + '</div>';
    } else if (phase === 'results') {
      h = '<div class="card wide' + (game.info.oly || game.info.circ ? ' retro' : '') + '"><h2>' + game.info.title + '</h2><div class="rows">' + ranks.map(e => '<div class="row' + (e.cut ? ' cut' : '') + '"><b>' + e.place + 'º</b>' + guyImg(e.p.char) + '<span class="nm">' + K.esc(e.p.name) + '</span><span class="nt">' + K.esc(e.note) + '</span><strong>' + (mode === 'corona' ? (e.cut ? '¡Eliminado!' : 'Sigue') : '+' + e.pts) + '</strong></div>').join('') + '</div></div>';
    } else if (phase === 'podium') {
      const s = standings(), w = s.filter(e => e.place === 1).map(e => e.p.name);
      h = '<h1 class="logo pod">' + (w.length > 1 ? '¡Empate! ' : '¡Ganó ') + K.esc(w.join(' y ')) + (w.length > 1 ? '' : mode === 'corona' ? ' la corona!' : '!') + '</h1><div class="btns"><button data-v="volver">Otra vuelta</button></div>';
    }
    ov.innerHTML = h;
    ov.querySelectorAll('.gi').forEach(c => K.guy(c.getContext('2d'), 60, 132, 100, +c.dataset.c, {}));
    ov.querySelectorAll('button').forEach(b => { b.onclick = () => { K.audioOn(); if (b.dataset.v) command(null, b.dataset.v); else if (b.dataset.l === 'kbd') toggleKbd(); else if (b.dataset.l === 'list') { listing = !listing; overlay(); } else if (b.dataset.l === 'mus') { K.musicOn = !K.musicOn; overlay(); } else full(); }; });
  }
  function qrSvg(u) { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  const full = () => { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f) { const r = f.call(d); if (r && r.catch) r.catch(() => {}); } };

  // --- jugador local con teclado, para probar sin celular ---
  const keys = {};
  const kbd = () => players.filter(p => p.kbd)[0];
  const toggleKbd = () => { const p = kbd(); if (p) drop(p); else if (players.length < MAX) add({ pid: 'kbd' + K.uid(), kbd: true, char: -1, name: 'Teclado' }); };
  const keyAxis = () => { const p = kbd(); if (!p) return; let x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); const l = Math.hypot(x, y) || 1; p.in.x = x / l; p.in.y = y / l; p.in.a = !!(keys[' '] || keys.z); p.in.b = !!keys.x; };
  addEventListener('keydown', e => {
    if (phase === 'lobby' || phase === 'podium') return;
    if (/^Arrow|^ $/.test(e.key)) e.preventDefault();
    if (e.repeat) return; const kk = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[kk] = 1; keyAxis(); const p = kbd(); if (!p) return;
    if (kk === ' ' || kk === 'z') p.in.ta++; if (kk === 'x') p.in.tb++;
    if (/^[1-6]$/.test(e.key) && game) { const v = game.view(p); if (v.k === 'pick') p.in.pick = { r: v.r, v: +e.key - 1 }; }
  });
  addEventListener('keyup', e => { delete keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; keyAxis(); });
  addEventListener('blur', () => { Object.keys(keys).forEach(k => delete keys[k]); keyAxis(); });

  // --- lo que ve cada celular ---
  const view = p => {
    const cap = p === captain();
    if (phase === 'lobby') return { k: 'lobby', cap, m: players.length + (players.length === 1 ? ' jugador' : ' jugadores') };
    if (phase === 'podium') { const e = standings().filter(q => q.p === p)[0]; return { k: 'podium', cap, pl: e.place, m: p.pts + (mode === 'corona' ? ' rondas superadas' : ' puntos') }; }
    if (roster.indexOf(p) < 0) return p.out && phase === 'game' && game.ghosts.indexOf(p) >= 0 && game.state === 'ACTIVE_GAMEPLAY' ? game.view(p) : { k: 'look', m: p.out ? 'Quedaste afuera de la corona, pero podés molestar' : 'Entrás en el próximo juego' };
    if (phase === 'results' && mode === 'corona') return { k: 'look', m: p.out ? 'Eliminado. ¡Ahora sos fantasma!' : '¡Seguís en carrera!' };
    if (phase === 'results') return { k: 'look', m: '+' + p.won + (p.won === 1 ? ' punto' : ' puntos') };
    if (game.state === 'INTRO_RULES') return { k: 'intro', g: gid, rdy: p.ready, m: '' };
    return game.view(p);
  };
  const publish = () => {
    const P = {}; players.forEach(p => { if (!p.bot && !p.kbd) P[p.pid] = { c: p.char, n: p.name, v: view(p), f: [p.fxn, p.fxk] }; });
    net.publish({ role: 'tv', since, full: players.length >= MAX && !players.some(p => p.bot), taken: players.map(p => p.char), P });
  };

  // --- bucle ---
  const sim = dt => {
    clock += dt; el += dt;
    players.slice().forEach(p => { if (!p.online) { p.gone += dt; if (phase === 'lobby' && p.gone > 6) drop(p); } });
    if (phase === 'game') { game.step(dt); if (game.state !== shown) { shown = game.state; overlay(); } if (game.done) go('results'); }
    else if (phase === 'results' && el > 7) go((mode === 'corona' ? inShow().filter(p => p.online).length > 1 && rounds < 10 : queue.length) ? 'game' : 'podium');
    if (phase !== 'game') players.forEach(p => { p.in.ta = p.in.tb = 0; });
  };
  const line = (y, h) => { const L = phase === 'game' ? roster : players, n = L.length; L.forEach((p, i) => { const x = 800 + (i - (n - 1) / 2) * Math.min(230, 1400 / Math.max(1, n)); K.guy(g, x, y, h, p.char, { t: clock, alpha: p.online ? 1 : 0.35 }); K.text(g, p.name, x, y + 28, 28, '#fff', { stroke: '#4a2460' }); if (phase === 'game' && p.ready && !p.bot) K.text(g, '¡Listo!', x, y - h * 1.35, 26, '#36b04a', { stroke: '#fff' }); }); };
  const draw = () => {
    if (phase === 'game' && game.state !== 'INTRO_RULES') return game.draw(g);
    K.scene(g, 'lobby');
    if (phase === 'lobby') { line(655, 100); if (!players.length) K.text(g, '¿Quién viene?', 800, 680, 46, '#fff', { stroke: '#4a2460' }); }
    else if (phase === 'game') line(800, 120);
    else if (phase === 'podium') {
      const s = standings(), pos = [[800, 260], [530, 180], [1070, 120]];
      s.slice(0, 3).forEach((e, i) => { const x = pos[i][0], h = pos[i][1], c = ['#ffc21a', '#dfe6ee', '#e08a4c'][e.place - 1]; g.fillStyle = c; K.rr(g, x - 125, 770 - h, 250, h, 14); g.fill(); K.text(g, e.place + 'º', x, 770 - h + 50, 64, '#4a2460'); K.guy(g, x, 770 - h + 4, 170, e.p.char, { t: clock * (e.place === 1 ? 1.5 : 1), run: e.place === 1 ? 0.6 : 0 }); if (e.place === 1 && mode === 'corona') K.crown(g, x + 6, 770 - h - 172, 40); K.text(g, e.p.name + ' · ' + e.p.pts, x, 742, 32, '#4a2460'); });
      s.slice(3).forEach((e, i) => { const x = i % 2 ? 1310 + Math.floor(i / 2) * 120 : 290 - Math.floor(i / 2) * 120; K.guy(g, x, 745, 100, e.p.char, { t: clock }); K.text(g, e.p.name + ' · ' + e.p.pts, x, 775, 24, '#fff', { stroke: '#4a2460' }); });
      confetti.forEach(c => { g.save(); g.translate(c.x + Math.sin(clock * 2 + c.r) * 20, c.y); g.rotate(clock * 3 + c.r); g.fillStyle = c.c; g.fillRect(-7, -11, 14, 22); g.restore(); });
    }
  };
  let prev = performance.now(), pubT = 0;
  const frame = now => {
    let dt = Math.min(0.25, (now - prev) / 1000); prev = now;
    confetti.forEach(c => { c.y += c.v * dt; if (c.y > 920) c.y = -20; });
    while (dt > 0) { const s = Math.min(dt, 1 / 60); sim(s); dt -= s; }
    draw(); if (now - pubT > 60) { pubT = now; publish(); }
    requestAnimationFrame(frame);
  };
  K.debug = { results: s => { el = s; }, mode: () => mode, rounds: () => rounds, players: () => players, phase: () => phase, game: () => game, start };
  K.joinUrl(code).then(u => { joinUrl = u; overlay(); });
  overlay(); requestAnimationFrame(frame);
};
