// Arranque: decide si esta pantalla es la tele o un control.
if (document.fonts && document.fonts.load) document.fonts.load('16px Press').catch(() => {});
K.store = { // por pestaña: dos pestañas del mismo celu son dos jugadores
  get(k) { try { return sessionStorage.getItem('kermes-' + k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem('kermes-' + k, v); } catch (e) {} }
};
K.tvId = code => { const k = 'tv-' + code; let v = K.store.get(k); if (!v) { v = K.uid(); K.store.set(k, v); } return v; };
K.joinUrl = code => {
  if (K.isArtifact) return Promise.resolve(K.artifactUrl);
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const mk = base => base + '/?sala=' + code;
  if (!local) return Promise.resolve(mk(location.origin));
  return fetch('/info').then(r => r.json()).then(i => mk(i.lan[0] || location.origin)).catch(() => mk(location.origin));
};
(function () {
  const app = document.getElementById('app'), q = new URLSearchParams(location.search);
  const ok = s => /^[A-Z]{4}$/.test(s || '');
  const sala = (q.get('sala') || '').toUpperCase(), tele = (q.get('tele') || '').toUpperCase();
  const tv = c => { if (!c) { c = ''; while (c.length < 4) c += 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.floor(Math.random() * 23)]; } if (!K.isArtifact) try { history.replaceState(null, '', '?tele=' + c); } catch (e) {} K.startTV(c); };
  if (!K.isArtifact && ok(sala)) return K.startPad(sala);
  if (!K.isArtifact && ok(tele)) return tv(tele);
  document.body.className = 'home';
  app.innerHTML = '<div class="mid"><h1>La Kermés</h1><div class="hero">' + [2, 0, 5, 3].map(c => '<canvas class="gi" width="120" height="140" data-c="' + c + '"></canvas>').join('') + '</div><button class="go" id="t">Esta pantalla es la tele</button><button class="go alt" id="c">Mi celu es el control</button><form id="f" hidden><label for="s">Código de la sala</label><input id="s" maxlength="4" autocomplete="off" autocapitalize="characters"><button class="go">Entrar</button></form></div>';
  app.querySelectorAll('.gi').forEach(c => K.guy(c.getContext('2d'), 60, 132, 100, +c.dataset.c, {}));
  const $ = i => document.getElementById(i);
  $('t').onclick = () => tv(); (innerWidth < 700 ? $('c') : $('t')).focus();
  $('c').onclick = () => { if (K.isArtifact) return K.startPad('AAAA'); $('f').hidden = false; $('s').focus(); };
  $('f').onsubmit = e => { e.preventDefault(); const v = $('s').value.trim().toUpperCase(); if (ok(v)) location.search = '?sala=' + v; };
})();
