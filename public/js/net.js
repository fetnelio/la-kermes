// Transporte. Las dos variantes hacen lo mismo: cada uno publica su estado
// COMPLETO y recibe el de los demás. Nada depende de que llegue cada mensaje:
// los toques viajan como contadores, así que perder un paquete no pierde un toque.
//   K.connect({role, code, id, onPeers(list), onStatus(ok)}) -> {publish(state)}
//   list: [{id, s}]
K.isArtifact = !!(window.claude && window.claude.use);

K.connect = opts => (K.isArtifact ? roomNet(opts) : wsNet(opts));

function wsNet(o) {
  const peers = new Map();
  let ws, last = null, dirty = false, timer = null, dead = false;
  const tell = () => o.onPeers([...peers].map(e => ({ id: e[0], s: e[1] })));
  const flush = () => {
    timer = null;
    if (!dirty || !ws || ws.readyState !== 1) return;
    dirty = false;
    ws.send(last);
    timer = setTimeout(flush, 33);
  };
  const open = () => {
    const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    ws = new WebSocket(proto + location.host + '/ws?sala=' + o.code + '&rol=' + o.role + '&id=' + o.id);
    ws.onopen = () => { o.onStatus(true); if (last) { dirty = true; flush(); } };
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.t === 'hola') { peers.clear(); m.peers.forEach(p => peers.set(p[0], p[1])); }
      else if (m.t === 'est') peers.set(m.id, m.s);
      else if (m.t === 'chau') peers.delete(m.id);
      tell();
    };
    ws.onclose = ev => {
      clearTimeout(timer); timer = null;
      if (ev.code >= 4000) dead = true;
      o.onStatus(false, ev.code);
      if (!dead) setTimeout(open, 1000);
    };
  };
  open();
  return {
    max: 0,
    publish(state) {
      const j = JSON.stringify(state);
      if (j === last) return;
      this.max = Math.max(this.max, j.length); // las pruebas controlan que entre en los 4 KiB de la sala de Claude
      last = j; dirty = true;
      if (!timer) flush();
    }
  };
}

function roomNet(o) {
  let room = null, last = null;
  const want = o.role === 'tv' ? 'pad' : 'tv';
  window.claude.use('room').then(r => {
    if (!r) return o.onStatus(false, 4100);
    room = r;
    if (last) r.presence({ s: JSON.parse(last) }).catch(() => {});
    r.onConnection(ok => o.onStatus(ok), () => o.onStatus(false, 4100));
    r.onPeers(ch => {
      const list = ch.peers
        .filter(p => !p.sameTab && p.kind === 'viewer' && p.presence.s && p.presence.s.role === want)
        .sort((a, b) => a.updatedAt - b.updatedAt)
        .map(p => ({ id: p.peer, s: p.presence.s }));
      // Si hay varias teles abiertas manda la primera.
      if (want === 'tv') list.sort((a, b) => a.s.since - b.s.since);
      o.onPeers(list);
    }, () => {});
  }).catch(() => o.onStatus(false, 4100));
  return {
    publish(state) {
      const j = JSON.stringify(state);
      if (j === last) return;
      last = j;
      if (room) room.presence({ s: JSON.parse(j) }).catch(() => {});
    }
  };
}
