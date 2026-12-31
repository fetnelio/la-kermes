// Corre cada juego con bots, sin pantalla: node test/sim.js [partidas]
const fs = require('fs'), vm = require('vm'), path = require('path'), N = +process.argv[2] || 100;
const dir = path.join(__dirname, '../public/js/'); let bad = 0;
const ctx = vm.createContext({ console }); const run = f => vm.runInContext(fs.readFileSync(dir + f, 'utf8'), ctx, { filename: f });
run('config.js'); run('estilo.js'); vm.runInContext('K.sfx=()=>{};K.chars=Array(8).fill({c:"",d:""});', ctx); run('base.js'); ['barredora', 'paredones', 'crecida', 'plataforma', 'cosecha', 'luzroja', 'memoria', 'bomba', 'botin'].forEach(g => run('games/' + g + '.js'));
run('olimpo.js'); run('olimpo2.js'); run('circo.js'); run('palabras-datos.js'); run('palabras.js'); run('rafaga.js'); run('siameses.js'); run('sucio.js'); run('nave.js'); run('biblioteca.js'); run('payadores.js');
const K = vm.runInContext('K', ctx);
const pick = process.argv[3] ? process.argv[3].split(',') : K.order;
for (const id of pick) for (const n of [2, 3, 4]) {
  const g0 = K.games[id].info, T = [], best = []; let ties = 0, timeouts = 0;
  for (let i = 0; i < N; i++) {
    const ps = Array.from({ length: n }, (_, k) => ({ pid: 'p' + k, name: 'P' + k, char: k, bot: true, online: true, fx() {} }));
    const g = new K.games[id](ps); let t = 0;
    while (!g.done && t < 300) { g.step(1 / 60); if (g.state === 'ACTIVE_GAMEPLAY') t += 1 / 60; }
    if (!g.done) { bad++; console.log('NO TERMINA', id, n); }
    const r = g.results(); if (g.info.coop) best.push(g.win ? 5 : g.sec); if (r.length !== n || r[0].rank !== 1 || r.some(e => !(e.rank >= 1 && e.rank <= n)) || ps.some(p => Object.values(p.g).some(v => typeof v === 'number' && isNaN(v)))) { bad++; console.log('RESULTADO INVÁLIDO', id, r); }
    if (r[1].rank === 1) ties++; if (g.info.time && !g.time) timeouts++; T.push(t); if (g.info.q) ps.forEach(p => { best.push(p.g.res); });
  }
  T.sort((a, b) => a - b); console.log(id.padEnd(11), n + 'j', 'mediana', T[N >> 1].toFixed(1) + 's', 'rango', T[0].toFixed(1) + '-' + T[N - 1].toFixed(1), 'empates', ties + '/' + N, 'por tiempo', timeouts, g0.coop ? 'llegan ' + best.filter(x => x === 5).length + '/' + N + ' sector medio ' + (best.reduce((a, b) => a + Math.min(4, b), 0) / N).toFixed(1) : best.length ? 'marcas ' + (b => [b[0], b[b.length >> 1], b[b.length - 1]].map(x => x === undefined ? '-' : x.toFixed(1)).join('/') + ' sin marca ' + (best.length - b.length) + '/' + best.length + ' clasifica ' + g0.q)(best.filter(x => x !== null).sort((a, b) => a - b)) : '');
}
process.exit(bad ? 1 : 0);
