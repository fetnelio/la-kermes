// Espacio global del juego. Sintaxis conservadora a propósito (sin ?. ni ??):
// los navegadores de las teles suelen ser Chromium de hace varios años.
var K = {};
K.artifactUrl = 'https://claude.ai/artifact/W99jP8f6gWL2FUUyjWDYRV'; // QR de la versión que corre como artifact
K.esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
K.num = (v, a, b) => (typeof v === 'number' && isFinite(v) ? K.clamp(v, a, b) : 0);
K.rnd = (a, b) => a + Math.random() * (b - a);
K.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
K.uid = () => { let s = ''; while (s.length < 12) s += Math.floor(Math.random() * 36).toString(36); return s; };
