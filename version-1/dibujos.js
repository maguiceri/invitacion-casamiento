/* Todo lo que se dibuja: personajes, mundos y objetos. */
const TAU = Math.PI * 2;
const azar = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);

/* ---------- Paletas: el mundo de cada uno es de un solo color ---------- */
const PAL = {
  rojo:  { cielo: ['#ff9d8a', '#ffe0cf'], sol: '#fff3e6', lejos: '#ff8570', casas: ['#ee5a49', '#f77a63', '#de4a3f'], techo: '#a92530', luz: '#ffe3cf', copa: '#d13a37', copa2: '#e85a4b', tronco: '#7d1a2a', piso: '#b32d33', senda: '#8f1f2d', nube: '#fff0e6', flor: '#ffd3bd' },
  azul:  { cielo: ['#7fb0f2', '#d9e9ff'], sol: '#f6fbff', lejos: '#78a5ec', casas: ['#3f72d2', '#5a8be0', '#3463bf'], techo: '#1b3b8c', luz: '#dcebff', copa: '#2c58b4', copa2: '#4a7ad2', tronco: '#152c69', piso: '#24489c', senda: '#1a377f', nube: '#f1f7ff', flor: '#bcd6ff' },
  dia:   { cielo: ['#4fc3e8', '#ffeeb0'], sol: '#ffd84a', lejos: '#b79df0', casas: ['#ff7d6b', '#ffc94d', '#f58fc0'], techo: '#7a3fa8', luz: '#fff6d2', copa: '#1fa37a', copa2: '#52c48a', tronco: '#6b3a4a', piso: '#2f9e6b', senda: '#f3b96a', nube: '#ffffff', flor: '#ff4d73' },
  tarde: { cielo: ['#ff6f91', '#ffd27a'], sol: '#fff0a8', lejos: '#d673b8', casas: ['#b9479a', '#ff8a6b', '#8f4bb0'], techo: '#5b2480', luz: '#ffe48a', copa: '#7b3a9c', copa2: '#a14fb0', tronco: '#43195f', piso: '#5f2c86', senda: '#ff9e73', nube: '#ffd3c4', flor: '#ffcf3f' },
  noche: { cielo: ['#1c1150', '#7a3fa6'], sol: '#fff3cf', lejos: '#5a33a0', casas: ['#3b2288', '#472a96', '#33207a'], techo: '#241460', luz: '#ffd76a', copa: '#2a1970', copa2: '#38238a', tronco: '#1a0f4a', piso: '#22135c', senda: '#33207a', nube: '#8f62c4', flor: '#c78bff', noche: 1 },
};
const aRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mezclaColor = (a, b, t) => { const A = aRGB(a), B = aRGB(b); return '#' + A.map((v, i) => Math.round(mezcla(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
function mezclaPal(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const r = { noche: mezcla(a.noche || 0, b.noche || 0, t) };
  for (const k in a) if (k !== 'noche') r[k] = Array.isArray(a[k]) ? a[k].map((c, i) => mezclaColor(c, b[k][i], t)) : mezclaColor(a[k], b[k], t);
  return r;
}

/* ---------- Formas básicas ---------- */
function circulo(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function trazo(c, pts, ancho, col) {
  c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
}
function caminoCorazon(c, x, y, r) {
  c.moveTo(x, y + r);
  c.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .95, y - r * 1.25, x, y - r * .45);
  c.bezierCurveTo(x + r * .95, y - r * 1.25, x + r * 1.7, y - r * .1, x, y + r);
}
function corazon(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); caminoCorazon(c, x, y, r); c.fill(); }

/* ---------- Personajes: esqueleto con rodillas y codos ---------- */
function articular(ax, ay, bx, by, l, lado) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const m = 2 * l - .02;
  if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4));
  return [[ax, ay], [ax + dx / 2 + lado * h * dy / d, ay + dy / 2 - lado * h * dx / d], [bx, by]];
}
const POSE = {
  quieto: t => ({ cadera: [0, -44 + Math.sin(t * 2.4) * .8], pies: [[-6, 0], [7, 0]], manos: [[-10, -42], [12, -42]] }),
  caminar: f => ({
    cadera: [0, -44 - Math.abs(Math.sin(f)) * 3], inclina: .1,
    pies: [[Math.cos(f) * 16, -Math.max(0, Math.sin(f)) * 11], [-Math.cos(f) * 16, -Math.max(0, -Math.sin(f)) * 11]],
    manos: [[-Math.cos(f) * 17, -48], [Math.cos(f) * 17, -48]],
  }),
  saludar: t => ({ cadera: [0, -44 + Math.sin(t * 3)], pies: [[-6, 0], [7, 0]], manos: [[-11, -42], [38 + Math.sin(t * 8) * 5, -92]] }),
  abrazo: t => ({ cadera: [0, -44 + Math.sin(t * 2) * .8], pies: [[-7, 0], [5, 0]], manos: [[26, -68], [28, -56]], inclina: .22, ojos: 'cerrados' }),
  sentado: t => ({ cadera: [0, -13], pies: [[27, 0], [32, 0]], manos: [[-16, -4], [16, -18]], inclina: -.12 }),
  arrodillado: () => ({ cadera: [0, -27], pies: [[-25, 0], [17, 0]], manos: [[16, -62], [34, -72]], inclina: .06 }),
  sorpresa: t => ({ cadera: [0, -44 + Math.abs(Math.sin(t * 6)) * -4], pies: [[-6, 0], [7, 0]], manos: [[9, -80], [20, -80]], boca: 'o' }),
  bailar: (t, k = 0) => {
    const f = t * 5.2 + k, b = Math.sin(f);
    return { cadera: [b * 5, -44 - Math.abs(b) * 5], inclina: b * .16, pies: [[-9, -Math.max(0, b) * 9], [9, -Math.max(0, -b) * 9]], manos: [[-34 + b * 4, -84 - b * 20], [35 + b * 4, -84 + b * 20]] };
  },
};
function pelo(c, L, atras, t) {
  const col = L.colorPelo;
  if (atras) {
    if (L.pelo === 'largo') { c.fillStyle = col; c.beginPath(); c.moveTo(-18, -8); c.bezierCurveTo(-30, 14, -24 + Math.sin(t * 3) * 3, 34, -20 + Math.sin(t * 3) * 4, 40); c.quadraticCurveTo(-4, 40, 8, 26); c.lineTo(14, -6); c.fill(); }
    if (L.pelo === 'rodete') circulo(c, -11, -21, 10, col);
    if (L.pelo === 'rulos') for (let i = 0; i < 8; i++) { const a = 1.9 + i * .52; circulo(c, Math.cos(a) * 19, Math.sin(a) * 19 - 1, 9.5, col); }
    return;
  }
  if (L.pelo === 'pelado') return;
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 20.5, Math.PI * .92, Math.PI * 1.9);
  if (L.pelo === 'corto') { c.quadraticCurveTo(10, -13, 0, -10); c.quadraticCurveTo(-10, -9, -13, 0); }
  else { c.quadraticCurveTo(5, -8, -5, -8); c.quadraticCurveTo(-14, -4, -15, 7); }
  c.closePath(); c.fill();
  if (L.pelo === 'rulos') for (const [x, y] of [[-12, -13], [-3, -17], [7, -16], [14, -11]]) circulo(c, x, y, 7, col);
}
/* o: {x, y, s, dir, pose, t, boda, accesorio} */
function persona(c, L, o) {
  const p = o.pose, t = o.t || 0, s = o.s, inc = p.inclina || 0;
  const vestido = (o.boda ? L.boda : L.ropa) === 'vestido';
  const tela = o.boda ? (vestido ? '#ffffff' : '#2f2458') : L.colorRopa;
  const sombra = mezclaColor(tela, '#2c1140', o.boda && vestido ? .12 : .25);
  const [hx, hy] = p.cadera, cx = hx + inc * 34, cy = hy - 31, kx = cx + 1 + inc * 8, ky = cy - 20;
  c.save(); c.translate(o.x, o.y); c.scale(s * (o.dir || 1), s);
  if (!o.sinSombra) { c.fillStyle = 'rgba(30,8,50,.22)'; c.beginPath(); c.ellipse(0, 2, 25, 5, 0, 0, TAU); c.fill(); }
  if (o.boda && vestido) { // velo
    const v = Math.sin(t * 2) * 5; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(kx + 2, ky - 20);
    c.bezierCurveTo(kx - 32, ky - 12, kx - 34 + v, hy - 6, kx - 36 + v, -8); c.lineTo(kx - 4, -12); c.closePath(); c.fill();
  }
  c.save(); c.translate(kx, ky); pelo(c, L, true, t); c.restore();
  const pierna = i => articular(hx + (i ? 3 : -3), hy, p.pies[i][0], p.pies[i][1] - 4, 21, 1);
  const brazo = i => articular(cx + (i ? 3 : -5), cy + 5, p.manos[i][0], p.manos[i][1], 17.5, -1);
  const manga = (b, col) => { trazo(c, b, vestido ? 6 : 8, vestido ? L.piel : col); circulo(c, b[2][0], b[2][1], 4.6, L.piel); };
  manga(brazo(0), sombra);
  const piernas = [pierna(0), pierna(1)];
  piernas.forEach((q, i) => {
    trazo(c, q, vestido ? 7 : 10, vestido ? L.piel : o.boda ? (i ? tela : sombra) : (i ? '#3a2a6b' : '#2c1f55'));
    c.fillStyle = vestido ? (o.boda ? '#ffd9e2' : '#ff3d5a') : '#1d0f2e'; c.beginPath(); c.ellipse(q[2][0] + 3, q[2][1] + 1, 8, 4.4, 0, 0, TAU); c.fill();
  });
  // torso
  c.fillStyle = tela; c.beginPath(); c.moveTo(cx - 10, cy + 1); c.quadraticCurveTo(cx, cy - 4, cx + 10, cy + 1);
  c.lineTo(hx + (vestido ? 8 : 11), hy + 3); c.lineTo(hx - (vestido ? 8 : 11), hy + 3); c.closePath(); c.fill();
  if (vestido) {
    const ks = [piernas[0][1], piernas[1][1]], b = Math.sin(t * 3) * 1.5;
    let iz = Math.min(ks[0][0], ks[1][0], hx) - 11, de = Math.max(ks[0][0], ks[1][0], hx) + 11, ba = Math.max(ks[0][1], ks[1][1]) + 5;
    if (o.boda) { iz = hx - 27 + b; de = hx + 24 + b; ba = -3; }
    c.beginPath(); c.moveTo(hx - 8, hy - 7); c.quadraticCurveTo(hx - 12, hy + 6, iz + b, ba); c.quadraticCurveTo((iz + de) / 2, ba + 6, de + b, ba); c.quadraticCurveTo(hx + 13, hy + 4, hx + 8, hy - 7); c.fill();
    trazo(c, [[hx - 8, hy - 7], [hx + 8, hy - 7]], 3.4, o.boda ? '#ff8fa9' : sombra);
  } else {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - 1, cy - 2); c.lineTo(cx + 9, cy - 1); c.lineTo(cx + 5, cy + 14); c.fill();
    if (o.boda || L.mono) { c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(cx + 4, cy + 2); c.lineTo(cx - 2, cy - 2); c.lineTo(cx - 2, cy + 6); c.closePath(); c.moveTo(cx + 4, cy + 2); c.lineTo(cx + 10, cy - 2); c.lineTo(cx + 10, cy + 6); c.fill(); }
  }
  trazo(c, [[cx + 1, cy + 1], [kx, ky + 12]], 8, mezclaColor(L.piel, '#8a3040', .18));
  // cabeza
  c.save(); c.translate(kx, ky); c.rotate(inc * .5);
  circulo(c, 0, 0, 19, L.piel);
  if (L.barba) { c.fillStyle = L.colorPelo; c.beginPath(); c.arc(0, 0, 19.6, -.05, Math.PI * .85); c.quadraticCurveTo(-8, 3, 2, 5); c.quadraticCurveTo(12, 3, 19.6, -1); c.fill(); }
  circulo(c, -11, 2, 4, L.piel);
  c.fillStyle = 'rgba(255,70,100,.32)'; c.beginPath(); c.ellipse(1, 6, 4, 2.6, 0, 0, TAU); c.ellipse(16, 5, 2.6, 2.4, 0, 0, TAU); c.fill();
  const parpadeo = p.ojos === 'cerrados' || (t + (o.k || 0)) % 3.7 < .12;
  c.strokeStyle = '#2c1140'; c.lineWidth = 2; c.lineCap = 'round';
  for (const ex of [5, 14]) {
    if (parpadeo) { c.beginPath(); c.arc(ex, -2, 2.8, .2, Math.PI - .2); c.stroke(); }
    else { c.fillStyle = '#2c1140'; c.beginPath(); c.ellipse(ex, -1, 2, 2.9, 0, 0, TAU); c.fill(); circulo(c, ex + .8, -2, .8, '#fff'); }
  }
  if (L.anteojos) { c.lineWidth = 1.6; for (const ex of [5, 14.5]) { c.beginPath(); c.arc(ex, -1, 5.2, 0, TAU); c.stroke(); } }
  c.strokeStyle = L.barba ? '#fff' : '#a3203c'; c.beginPath();
  if (p.boca === 'o') { c.fillStyle = '#a3203c'; c.ellipse(10, 9, 2.6, 3.6, 0, 0, TAU); c.fill(); } else { c.arc(10, 6, 4.4, .25, Math.PI - .35); c.stroke(); }
  pelo(c, L, false, t);
  if (o.boda && vestido) for (let i = 0; i < 5; i++) circulo(c, -14 + i * 6, -17 - Math.sin(i / 4 * Math.PI) * 4, 3.4, i % 2 ? '#fff' : '#ff8fa9');
  c.restore();
  manga(brazo(1), tela);
  if (o.accesorio === 'anillo') { const [ax, ay] = p.manos[1]; c.strokeStyle = '#ffcf3f'; c.lineWidth = 2.6; c.beginPath(); c.arc(ax + 2, ay - 11, 5, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(ax + 2, ay - 15); c.lineTo(ax - 3, ay - 21); c.lineTo(ax + 7, ay - 21); c.fill(); }
  c.restore();
}

/* ---------- Tándem ---------- */
function tandem(c, novios, o) {
  const { x, y, s, giro, t, tambaleo = 0 } = o;
  c.save(); c.translate(x, y); c.rotate(o.angulo || 0); c.rotate(Math.sin(t * 22) * .05 * tambaleo); c.scale(s, s);
  const rueda = rx => {
    c.strokeStyle = '#2c1140'; c.lineWidth = 5; c.beginPath(); c.arc(rx, -25, 22, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; c.beginPath();
    for (let i = 0; i < 6; i++) { const a = giro + i * TAU / 6; c.moveTo(rx, -25); c.lineTo(rx + Math.cos(a) * 19, -25 + Math.sin(a) * 19); } c.stroke();
    circulo(c, rx, -25, 4, '#ffcf3f');
  };
  rueda(-74); rueda(74);
  const lata = Math.sin(t * 14) * 4; trazo(c, [[-90, -22], [-112, -12 + lata]], 1.6, '#fff'); rect(c, -122, -18 + lata, 12, 14, 3, '#ff8fa9');
  const marco = '#ff3d5a';
  trazo(c, [[-74, -25], [-30, -24], [-38, -56], [-74, -25]], 5, marco); trazo(c, [[-38, -54], [22, -54], [30, -24], [-30, -24]], 5, marco); trazo(c, [[30, -24], [66, -58], [74, -25]], 5, marco); trazo(c, [[22, -56], [66, -58]], 5, marco);
  trazo(c, [[66, -58], [64, -74], [55, -76]], 4, '#2c1140'); trazo(c, [[12, -55], [10, -74], [2, -76]], 4, '#2c1140');
  [[-38, -30, 0], [22, 30, 1]].forEach(([sx, px, i]) => {
    trazo(c, [[sx - 7, -59], [sx + 6, -59]], 6, '#2c1140');
    const a = giro * .8, d = [[px + Math.cos(a) * 9 - sx, -24 + Math.sin(a) * 9 + 4], [px - Math.cos(a) * 9 - sx, -24 - Math.sin(a) * 9 + 4]];
    const saluda = o.festeja && i === 0;
    persona(c, novios[i], { x: sx, y: 0, s: 1, dir: 1, t, sinSombra: true, k: i, pose: { cadera: [0, -63], pies: d, manos: saluda ? [[36, -76], [-36, -112 + Math.sin(t * 12) * 6]] : [[36, -76], [36, -77]], inclina: .2 } });
  });
  // canasto con flores
  rect(c, 66, -84, 24, 18, 4, '#f3b96a'); for (let i = 0; i < 4; i++) circulo(c, 69 + i * 6, -86 - (i % 2) * 4, 4.6, ['#ffcf3f', '#fff', '#ff8fa9', '#fff'][i]);
  c.restore();
}

/* ---------- Mundo con profundidad ---------- */
function mundo(c, W, H, g, P, cam, t, semilla = 0, sinCasas) {
  const gr = c.createLinearGradient(0, 0, 0, g); gr.addColorStop(0, P.cielo[0]); gr.addColorStop(1, P.cielo[1]);
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const n = P.noche || 0, u = limitar(H / 800, .62, 1.15);
  if (n > 0) for (let i = 0; i < 90; i++) { c.globalAlpha = n * (.35 + .6 * Math.abs(Math.sin(t * .8 + i))); circulo(c, azar(i) * W, azar(i + 200) * g * .8, .7 + azar(i + 90) * 1.4, '#fff'); }
  c.globalAlpha = 1;
  const sx = W * .76, sy = g * .3, sr = 46 * u;
  c.globalAlpha = .22; circulo(c, sx, sy, sr * (1.7 + Math.sin(t) * .06), P.sol); c.globalAlpha = 1; circulo(c, sx, sy, sr, P.sol);
  const capa = (k, d, fn) => { const m = cam * k, a = Math.floor(m / d) - 1; for (let i = a; i * d - m < W + d; i++) fn(i * d - m, i + semilla); };
  capa(.06, 260 * u, (x, i) => { const xx = x + Math.sin(t * .15 + i) * 14, y = g * (.14 + azar(i) * .3), z = (.6 + azar(i + 9) * .6) * u; c.globalAlpha = n ? .35 : .9; c.fillStyle = P.nube; c.beginPath(); c.roundRect(xx, y, 110 * z, 26 * z, 13 * z); c.arc(xx + 38 * z, y + 4 * z, 21 * z, 0, TAU); c.arc(xx + 68 * z, y + 2 * z, 27 * z, 0, TAU); c.fill(); c.globalAlpha = 1; });
  c.fillStyle = P.lejos; c.beginPath(); c.moveTo(0, g + 4);
  for (let x = 0; x <= W + 20; x += 14) { const q = (x + cam * .16) / u + semilla * 77; c.lineTo(x, g - (110 + Math.sin(q * .008) * 46 + Math.sin(q * .019) * 20) * u); }
  c.lineTo(W + 20, g + 4); c.fill();
  if (!sinCasas) capa(.42, 112 * u, (x, i) => {
    const w = (74 + azar(i) * 34) * u, h = (78 + azar(i + 3) * 120) * u, y = g - h, col = P.casas[Math.floor(azar(i + 7) * 3)];
    c.fillStyle = col; c.fillRect(x, y, w, h + 6); c.fillStyle = P.techo; const tipo = Math.floor(azar(i + 5) * 3); c.beginPath();
    if (tipo === 0) { c.moveTo(x - 6, y + 1); c.lineTo(x + w / 2, y - 38 * u); c.lineTo(x + w + 6, y + 1); } else if (tipo === 1) c.arc(x + w / 2, y + 1, w / 2, Math.PI, 0); else c.rect(x - 5, y - 10 * u, w + 10, 12 * u); c.fill();
    const cs = w > 88 * u ? 3 : 2, a = 13 * u; c.fillStyle = P.luz;
    for (let r = 0; r * 32 * u < h - 52 * u; r++) for (let q = 0; q < cs; q++) { if (azar(i * 9 + r * 3 + q) < .2) continue; const vx = x + w * (q + 1) / (cs + 1) - a / 2, vy = y + 16 * u + r * 32 * u; c.beginPath(); c.roundRect(vx, vy, a, 18 * u, [a / 2, a / 2, 1, 1]); c.fill(); }
  });
  c.fillStyle = P.piso; c.fillRect(0, g, W, H - g);
  capa(.8, 210 * u, (x, i) => {
    const q = azar(i + 21), xx = x + q * 60;
    if (i % 3 === 0) { // farol
      trazo(c, [[xx, g + 2], [xx, g - 112 * u]], 5 * u, P.tronco); c.globalAlpha = .25; circulo(c, xx, g - 120 * u, 26 * u, P.luz); c.globalAlpha = 1; circulo(c, xx, g - 120 * u, 11 * u, P.luz);
    } else { // árbol
      const h = (92 + q * 60) * u, m = Math.sin(t * 1.2 + i) * 3 * u; trazo(c, [[xx, g + 3], [xx + m * .4, g - h * .7]], 8 * u, P.tronco);
      circulo(c, xx - 20 * u + m, g - h * .72, 28 * u, P.copa); circulo(c, xx + 21 * u + m, g - h * .76, 27 * u, P.copa); circulo(c, xx + m, g - h, 34 * u, P.copa2);
      for (let k = 0; k < 4; k++) circulo(c, xx + m + (azar(i + k) - .5) * 58 * u, g - h * (.72 + azar(i + k + 4) * .35), 3.4 * u, P.flor);
    }
  });
  c.fillStyle = P.senda; c.fillRect(0, g + 12 * u, W, 30 * u);
  capa(1, 74, (x, i) => { c.globalAlpha = .28; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, g + 25 * u, 32, 3, 2); c.fill(); c.globalAlpha = 1; });
  capa(1, 58, (x, i) => { const xx = x + azar(i) * 40, y = g + 58 * u + azar(i + 1) * Math.max(20, H - g - 70 * u), m = Math.sin(t * 2 + i) * 2; trazo(c, [[xx, y], [xx + m, y - 13]], 2, P.copa2); circulo(c, xx + m, y - 15, 4, P.flor); circulo(c, xx + m, y - 15, 1.6, P.luz); });
}

/* ---------- Íconos de los recuerdos (en un cuadro de 60 × 60) ---------- */
const ICONO = {
  avion(c) { c.save(); c.rotate(-.35); rect(c, -24, -6, 46, 12, 6, '#fff'); c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-10, 20); c.lineTo(-3, 20); c.lineTo(13, 0); c.moveTo(4, -5); c.lineTo(-7, -18); c.lineTo(-1, -18); c.lineTo(11, -5); c.moveTo(-24, -2); c.lineTo(-28, -15); c.lineTo(-22, -15); c.lineTo(-13, -4); c.fill(); for (let i = 0; i < 3; i++) circulo(c, -8 + i * 8, -1, 2, '#2c1140'); c.restore(); },
  casa(c) { rect(c, -17, -5, 34, 26, 2, '#ffcf3f'); c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(-24, -4); c.lineTo(0, -25); c.lineTo(24, -4); c.fill(); rect(c, -5, 6, 10, 15, [5, 5, 0, 0], '#7a3fa8'); corazon(c, 0, -10, 5, '#fff'); },
  perro(c) { c.fillStyle = '#c9793a'; c.beginPath(); c.ellipse(0, 2, 17, 16, 0, 0, TAU); c.fill(); c.fillStyle = '#7a3d20'; c.beginPath(); c.ellipse(-17, -2, 6, 14, .3, 0, TAU); c.ellipse(17, -2, 6, 14, -.3, 0, TAU); c.fill(); c.fillStyle = '#ffe6c9'; c.beginPath(); c.ellipse(0, 9, 9, 8, 0, 0, TAU); c.fill(); circulo(c, -6, -2, 2.4, '#2c1140'); circulo(c, 6, -2, 2.4, '#2c1140'); c.fillStyle = '#2c1140'; c.beginPath(); c.ellipse(0, 5, 4, 3, 0, 0, TAU); c.fill(); rect(c, -3, 11, 6, 8, [0, 0, 3, 3], '#ff6f8a'); },
  mate(c) { trazo(c, [[4, -6], [13, -26], [19, -26]], 3.4, '#e8eef5'); c.fillStyle = '#8c4a2b'; c.beginPath(); c.moveTo(-15, -7); c.bezierCurveTo(-24, 24, 24, 24, 15, -7); c.fill(); c.fillStyle = '#52c48a'; c.beginPath(); c.ellipse(0, -7, 15, 5, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffcf3f'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -7, 15, 5, 0, 0, TAU); c.stroke(); corazon(c, 0, 7, 5, '#ff8fa9'); },
};
function fotito(c, x, y, s, icono, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s);
  c.globalAlpha = .35; circulo(c, 0, 0, 52, '#fff'); c.globalAlpha = 1;
  rect(c, -31, -34, 62, 74, 4, '#fff'); rect(c, -26, -29, 52, 52, 2, '#4fc3e8'); c.translate(0, -3); c.scale(.82, .82); (ICONO[icono] || ICONO.casa)(c); c.restore();
}
function obstaculo(c, x, y, s, tipo) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tipo === 0) { c.fillStyle = '#4fc3e8'; c.beginPath(); c.ellipse(0, 3, 26, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#d5f4ff'; c.beginPath(); c.ellipse(-6, 1, 10, 2, 0, 0, TAU); c.fill(); }
  else if (tipo === 1) { rect(c, -17, -26, 34, 27, 5, '#7a3fa8'); c.strokeStyle = '#2c1140'; c.lineWidth = 3; c.beginPath(); c.arc(0, -26, 7, Math.PI, 0); c.stroke(); c.fillStyle = '#ffcf3f'; c.fillRect(-10, -26, 4, 27); c.fillRect(6, -26, 4, 27); }
  else { rect(c, -18, -24, 36, 25, 2, '#d99755'); c.fillStyle = '#f0c48b'; c.fillRect(-4, -24, 8, 25); }
  c.restore();
}
