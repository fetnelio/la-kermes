// El celular: manda su estado completo y dibuja lo que la tele le indica.
K.startPad = code => {
  const app = document.getElementById('app'), store = K.store;
  document.body.className = 'pad';
  let pid = store.get('pid'); if (!pid) { pid = K.uid(); store.set('pid', pid); }
  let name = store.get('name') || '', ch = +(store.get('ch') || Math.floor(Math.random() * 8)), joined = false;
  const me = { role: 'pad', pid, name: '', ch: 0, x: 0, y: 0, x2: 0, y2: 0, a: 0, b: 0, na: 0, nb: 0, pick: null, txt: null, nv: null, cmd: { i: 0, v: '' }, in: 1 };
  let tv = null, online = false, err = 0, key = '', listing = false, fxn = null, sent = 0;
  const send = () => { if (joined) net.publish(me); };
  const net = K.connect({ role: 'pad', code, id: pid, onStatus: (ok, c) => { online = ok; if (c) err = c; render(); }, onPeers: l => { tv = l.length ? l[0].s : null; render(); } });
  const cmd = v => { me.cmd = { i: me.cmd.i + 1, v }; send(); buzz(20); };
  const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const E = K.esc, neutral = () => { me.x = me.y = me.x2 = me.y2 = 0; me.a = me.b = 0; };
  const paint = () => app.querySelectorAll('.gi').forEach(c => K.portrait(c));
  const guy = c => '<canvas class="gi" width="120" height="140" data-c="' + c + '"></canvas>';

  function render() {
    const mine = tv && tv.P && tv.P[pid];
    let k, html, wire = () => {}, msg = '';
    if (err >= 4000) { k = 'err' + err; html = '<div class="mid"><h2>' + (err === 4100 ? 'No hay conexión en vivo' : err === 4001 ? 'La sala está llena' : err === 4002 ? 'Abriste el control en otra pestaña' : 'No encontré la sala') + '</h2><p>' + (err === 4100 ? 'Entrá con tu cuenta de Claude, con acceso a esta página, y recargá.' : 'Fijate el código en la tele y volvé a entrar.') + '</p></div>'; }
    else if (!joined) {
      const taken = (tv && tv.taken) || [];
      k = 'join' + ch + taken.join(); const old = document.getElementById('nm'); if (old) name = old.value;
      html = '<form class="mid"><label for="nm">¿Cómo te llamás?</label><input id="nm" maxlength="10" autocomplete="off" value="' + E(name) + '"><p>Elegí tu personaje</p><div class="chars">' + K.chars.map((c, i) => '<button type="button" data-i="' + i + '" aria-label="' + c.n + '" aria-pressed="' + (i === ch) + '" ' + (taken.indexOf(i) >= 0 ? 'disabled' : '') + '>' + guy(i) + '</button>').join('') + '</div><button class="go">Entrar</button><p class="msg">' + (tv ? '' : 'Esperando a la tele…') + '</p></form>';
      k += !!tv;
      wire = () => {
        app.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { ch = +b.dataset.i; render(); }; });
        app.querySelector('form').onsubmit = e => {
          e.preventDefault(); name = document.getElementById('nm').value.trim() || K.chars[ch].n;
          me.name = name; me.ch = ch; store.set('name', name); store.set('ch', ch); joined = true; send(); render();
        };
      };
      if (old && document.activeElement === old && k !== key) setTimeout(() => { const n = document.getElementById('nm'); if (n) n.focus(); }, 0);
    }
    else if (!online || !tv) { k = 'off'; neutral(); html = '<div class="mid"><h2>' + (online ? 'Esperando a la tele…' : 'Reconectando…') + '</h2></div>'; }
    else if (!mine) { k = 'wait' + tv.full; html = '<div class="mid"><h2>' + (tv.full ? 'Ya son 4. Esperá a que se libere un lugar.' : 'Entrando…') + '</h2></div>'; }
    else {
      const v = mine.v; msg = v.m || '';
      document.body.style.setProperty('--me', K.chars[mine.c].c); document.body.style.setProperty('--med', K.chars[mine.c].d);
      if (v.k !== 'lobby') listing = false;
      const head = '<div class="mid">' + guy(mine.c) + '<h2>' + E(mine.n) + '</h2>';
      k = mine.c + '|' + v.k + '|' + [v.cap, v.rdy, v.r, v.g, v.pl].join();
      if (v.k === 'lobby') {
        html = (v.cap ? '<div class="mid"><h2>' + E(mine.n) + '</h2>' : head) + '<p id="msg"></p>' + (v.cap && listing ? '<div class="menu"><button id="ls">Volver</button>' + K.cats().map(c => '<h3>' + c[0] + '</h3><div class="two sm">' + c[1].map(i => '<button data-v="' + i + '">' + K.games[i].info.title + '</button>').join('') + '</div>').join('') + '</div>' : v.cap ? '<div class="menu"><button class="go" data-v="corona">La Corona</button><div class="two"><button data-v="oly">Olimpíadas</button><button data-v="circo">El Circo</button><button data-v="pal">Palabras</button><button data-v="des">Descontrol</button><button data-v="todos">3 al azar</button><button id="ls">Elegir juego</button><button data-v="bot-">- Bot</button><button data-v="bot+">+ Bot</button></div></div>' : '<p>Cuando estén todos, arranca el primero que entró.</p>') + '</div>';
        k += listing; wire = () => { const b = document.getElementById('ls'); if (b) b.onclick = () => { listing = !listing; render(); }; };
      } else if (v.k === 'intro') html = head + '<p class="bigp">' + K.games[v.g].info.how + '</p>' + (v.rdy ? '<p class="bigp">¡Listo! Mirá la tele.</p>' : '<button class="go" id="rdy">¡Listo!</button>') + '</div>';
      if (v.k === 'intro') wire = () => { const b = document.getElementById('rdy'); if (b) b.onclick = () => { me.na++; send(); buzz(20); }; };
      else if (v.k === 'podium') html = head + '<p class="place num">' + v.pl + 'º</p><p id="msg"></p>' + (v.cap ? '<button class="go" data-v="volver">Otra vuelta</button>' : '') + '</div>';
      else if (v.k === 'look') html = head + '<p id="msg" class="bigp"></p></div>';
      else if (v.k === 'pick') {
        me.pick = null;
        html = '<div class="mid pick"><h2>' + (v.tip >= 0 ? 'La bomba está en el cofre de ' + v.o[v.tip] : 'No sabés dónde está la bomba') + '</h2><p>' + (v.tip >= 0 ? 'Sólo lo ves vos. Avisá… o mentí.' : 'Preguntá. Quizás te digan la verdad.') + '</p><div class="chests n' + v.o.length + '">' + v.o.map((x, i) => '<button data-p="' + i + '" class="' + (i === v.tip ? 'bomb' : '') + '">' + x + '</button>').join('') + '</div><p>Podés cambiar hasta que elijan todos.</p></div>';
        wire = () => app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { me.pick = { r: v.r, v: +b.dataset.p }; send(); buzz(20); app.querySelectorAll('[data-p]').forEach(q => q.classList.toggle('on', q === b)); }; });
      }
      else if (v.k === 'opts') { // elegir una
        me.pick = null; const c = v.c || 2;
        html = '<div class="mid"><h2>' + E(v.t) + '</h2><div class="opts c' + c + '">' + (v.h || []).map(x => '<b>' + E(x) + '</b>').join('') + v.o.map((x, i) => { const n = v.h ? i % 3 * 3 + Math.floor(i / 3) : i, s = v.o[n]; return '<button data-p="' + n + '"' + (s ? '' : ' disabled') + '>' + E(s || '-') + '</button>'; }).join('') + '</div></div>';
        wire = () => app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { me.pick = { r: v.r, v: +b.dataset.p }; send(); buzz(20); app.querySelectorAll('[data-p]').forEach(q => q.classList.toggle('on', q === b)); }; });
      }
      else if (v.k === 'txt') { // escribir y mandar
        const at = ' id="tx" maxlength="' + v.n + '" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Tu respuesta"';
        html = '<form class="mid top"><h2>' + E(v.t) + '</h2><p id="msg"></p>' + (v.big ? '<textarea rows="3" autocapitalize="sentences"' + at + '></textarea>' : '<input autocapitalize="off"' + at + '>') + '<button class="go">Mandar</button></form>';
        wire = () => {
          const t = document.getElementById('tx'), go = e => { if (e) e.preventDefault(); const s = t.value.trim(); if (!s) return; me.txt = { r: v.r, s, i: ++sent }; send(); buzz(20); if (!v.big) t.value = ''; t.focus(); };
          app.querySelector('form').onsubmit = go; t.onkeydown = e => { if (e.key === 'Enter') go(e); }; t.focus();
        };
      }
      else if (v.k === 'form') { // varios renglones: viajan mientras se escriben
        const old = me.txt && me.txt.r === v.r && Array.isArray(me.txt.s) ? me.txt.s : [];
        html = '<form class="mid top form' + (v.n > 14 ? ' largo' : '') + '"><h2>Con <b>' + E(v.t) + '</b></h2><p id="msg"></p>' + v.f.map((f, i) => '<label>' + E(f) + '<input maxlength="' + v.n + '" autocomplete="off" autocorrect="off" spellcheck="false" value="' + E(old[i] || '') + '"></label>').join('') + '<button class="go" disabled>' + E(v.b) + '</button></form>';
        wire = () => {
          const I = [].slice.call(app.querySelectorAll('input')), b = app.querySelector('.go'), l = v.t.toLowerCase();
          const up = d => { const s = I.map(x => x.value.trim()), ok = s.map(x => { const q = K.norm(x); return q.length > 1 && q[0] === l; }); I.forEach((x, i) => x.classList.toggle('no', !!s[i] && K.norm(s[i])[0] !== l)); b.disabled = ok.indexOf(false) >= 0; me.txt = { r: v.r, s, d: d && !b.disabled ? 1 : 0 }; send(); };
          I.forEach((x, i) => { x.oninput = () => up(0); x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (I[i + 1]) I[i + 1].focus(); else x.blur(); } }; });
          app.querySelector('form').onsubmit = e => { e.preventDefault(); up(1); buzz(40); }; up(0); if (!old.length) I[0].focus();
        };
      }
      else if (v.k === 'vote') { // marcar varias
        const on = {}; me.txt = null;
        html = '<div class="mid"><h2>' + E(v.t) + '</h2><p>' + E(v.p || 'Tocá las que no valen.') + '</p><div class="opts ' + (v.b ? 'c1 marca' : 'c2') + ' vote">' + v.o.map((x, i) => '<button data-p="' + i + '">' + E(x) + '</button>').join('') + '</div>' + (v.b ? '<button class="go" id="ok">' + E(v.b) + '</button>' : '') + '</div>';
        wire = () => { const put = d => { me.txt = { r: v.r, s: Object.keys(on).filter(q => on[q]).map(Number), d }; send(); buzz(20); }, ok = document.getElementById('ok'); if (ok) ok.onclick = () => put(1); app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { const i = b.dataset.p; on[i] = !on[i]; b.classList.toggle('on', on[i]); put(0); }; }); };
      }
      else if (v.k === 'verso') { // copla: un hueco y el último verso; el borrador viaja mientras se escribe
        const old = me.txt && me.txt.r === v.r && Array.isArray(me.txt.s) ? me.txt.s : ['', ''], at = 'autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off"';
        html = '<form class="mid top verso"><h2>Copla contra ' + E(v.t) + '</h2><p>' + E(v.l[0]) + '<br>' + E(v.l[1]) + '<br>' + E(v.l[2]) + '…</p><input maxlength="22" ' + at + ' aria-label="Completá el verso" placeholder="completá" value="' + E(old[0]) + '"><input maxlength="44" ' + at + ' aria-label="Último verso" placeholder="y rematá la copla" value="' + E(old[1]) + '"><p class="pista">Para rimar: ' + E(v.h) + '</p><p id="cuenta"></p><button class="go" disabled>¡A cantar!</button></form>';
        wire = () => {
          const I = app.querySelectorAll('input'), b = app.querySelector('.go'), c = document.getElementById('cuenta');
          const up = d => { const s = [I[0].value.trim(), I[1].value.trim()], n = K.metrica(s[1]); b.disabled = !s[0] || !s[1]; c.textContent = s[1] ? n + (n === 1 ? ' sílaba' : ' sílabas') + (K.rima(v.l[1], s[1]) ? ' y rima' : ', todavía no rima') : 'Buscá ocho sílabas'; me.txt = { r: v.r, s, d: d && !b.disabled ? 1 : 0 }; send(); };
          I[0].oninput = I[1].oninput = () => up(0); I[0].onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); I[1].focus(); } }; app.querySelector('form').onsubmit = e => { e.preventDefault(); up(1); buzz(40); }; up(0); if (!old[0]) I[0].focus();
        };
      }
      else if (v.k === 'nave') { // orden arriba, cuatro controles abajo; s guarda el estado de cada uno
        html = '<div class="nave"><p id="msg"></p><div class="mecha"><i></i></div><div class="tablero">' + v.o.map((c, i) => '<div class="con k' + c[1] + '"><b>' + E(c[0]) + '</b>' + (c[1] === 2 ? '<div>' + [1, 2, 3, 4].map(n => '<button data-i="' + i + '" data-n="' + n + '">' + n + '</button>').join('') + '</div>' : '<button data-i="' + i + '"></button>') + '</div>').join('') + '</div></div>';
        wire = () => {
          const s = v.o.map(c => c[2]); me.nv = { r: v.r, s };
          const show = () => app.querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i, k = v.o[i][1]; if (k === 1) { b.textContent = s[i] ? 'Prendido' : 'Apagado'; b.classList.toggle('on', !!s[i]); } else if (k === 2) b.classList.toggle('on', s[i] === +b.dataset.n); else b.textContent = '¡Dale!'; });
          app.querySelectorAll('[data-i]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); const i = +b.dataset.i, k = v.o[i][1]; s[i] = k === 1 ? 1 - s[i] : k === 2 ? +b.dataset.n : s[i] + 1; me.nv = { r: v.r, s: s.slice() }; show(); send(); buzz(15); }; }); show(); send();
        };
      }
      else if (v.k === 'ctl') {
        k += v.s + v.a + v.b + v.row;
        const btn = (id, l) => (l ? '<div class="act" id="' + id + '"><span>' + E(l.toUpperCase()) + '</span></div>' : '');
        html = '<div class="ctl' + (v.s ? '' : ' nost') + (v.row ? ' lado' : '') + '">' + (v.s ? '<div class="zones"><div id="zone"><div class="base"><div class="knob"></div></div></div>' + (v.s === 2 ? '<div id="zone2"><div class="base"><div class="knob"></div></div></div>' : '') + '</div>' : '') + '<div class="acts">' + btn('ba', v.a) + btn('bb', v.b) + '</div><p id="msg"></p></div>';
        wire = () => { if (v.s) stick('zone', 'x', 'y'); if (v.s === 2) stick('zone2', 'x2', 'y2'); ['a', 'b'].forEach(q => { const b = document.getElementById('b' + q); if (b) press(b, q); }); };
      }
      document.body.classList.toggle('hot', !!v.hot);
      if (fxn !== null && mine.f[0] !== fxn) { const f = mine.f[1]; buzz(f === 'fall' ? [120, 60, 200] : f === 'hit' ? 70 : f === 'tip' ? [40, 40, 40] : [30, 50, 30]); document.body.classList.remove('fl-fall', 'fl-good', 'fl-hit'); void document.body.offsetWidth; document.body.classList.add('fl-' + f); }
      fxn = mine.f[0];
    }
    if (k !== key) {
      if (/\|ctl\|/.test(key) && !/\|ctl\|/.test(k)) { neutral(); send(); }
      key = k; app.innerHTML = html; paint(); wire();
      app.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => cmd(b.dataset.v); });
    }
    const fu = app.querySelector('.mecha i'), nv = fu && mine && mine.v; if (nv && fu.dataset.q !== String(nv.q)) { fu.dataset.q = nv.q; fu.style.animation = 'none'; void fu.offsetWidth; fu.style.animation = nv.q ? 'mecha ' + nv.d + 's linear forwards' : 'none'; }
    const m = document.getElementById('msg'); if (m && m.textContent !== msg) m.textContent = msg;
  }

  function press(el, q) {
    const down = {};
    el.addEventListener('pointerdown', e => { e.preventDefault(); down[e.pointerId] = 1; try { el.setPointerCapture(e.pointerId); } catch (x) {} me[q] = 1; me['n' + q]++; el.classList.add('on'); buzz(15); send(); });
    const up = e => { delete down[e.pointerId]; if (Object.keys(down).length) return; me[q] = 0; el.classList.remove('on'); send(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, up));
  }
  function stick(zid, kx, ky) {
    const z = document.getElementById(zid), base = z.querySelector('.base'), knob = z.querySelector('.knob');
    let id = null, ox = 0, oy = 0; const R = 62;
    z.addEventListener('pointerdown', e => {
      if (id !== null) return; e.preventDefault(); id = e.pointerId; try { z.setPointerCapture(id); } catch (x) {}
      const b = z.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.left = ox - b.left + 'px'; base.style.top = oy - b.top + 'px'; base.classList.add('on');
    });
    z.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y);
      if (l > R) { x *= R / l; y *= R / l; }
      knob.style.transform = 'translate(' + x + 'px,' + y + 'px)'; me[kx] = Math.round(x / R * 100) / 100; me[ky] = Math.round(y / R * 100) / 100; send();
    });
    const up = e => { if (e.pointerId !== id) return; id = null; me[kx] = me[ky] = 0; knob.style.transform = ''; base.classList.remove('on'); base.style.left = base.style.top = ''; send(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => z.addEventListener(t, up));
  }
  // Que no se apague la pantalla mientras el celu espera en la mesa. Sólo existe en páginas https.
  const awake = () => { try { if (joined && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {} };
  document.addEventListener('visibilitychange', awake); app.addEventListener('submit', () => setTimeout(awake, 100));
  // Si suena el teléfono o cambian de app, que el personaje no quede corriendo solo.
  document.addEventListener('visibilitychange', () => { if (document.hidden) { neutral(); send(); } });
  document.addEventListener('contextmenu', e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
  render();
};
