/* Todo lo que se dibuja: flores, figuras, mapa y ambientes. */
const TAU = Math.PI * 2;
const azar = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const aRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tono = (a, b, t) => { const A = aRGB(a), B = aRGB(b); return '#' + A.map((v, i) => Math.round(limitar(mezcla(v, B[i], t), 0, 255)).toString(16).padStart(2, '0')).join(''); };
const alfa = (h, a) => `rgba(${aRGB(h).join()},${a})`;
const lienzoNuevo = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };

function circulo(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
function elipse(c, x, y, a, b, col, g = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, g, 0, TAU); c.fill(); }
function caja(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function trazo(c, pts, ancho, col) { c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
function degrade(c, x0, y0, x1, y1, ...cs) { const g = c.createLinearGradient(x0, y0, x1, y1); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
function luz(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alfa(col, a)); g.addColorStop(.35, alfa(col, a * .4)); g.addColorStop(1, alfa(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

/* ---------- Flores: se pintan una vez y se reutilizan ---------- */
const PETALOS = ['#fffaf8', '#8f1f3d', '#ffffff', '#64102a', '#f1d5d8'];
const HOJAS = ['#6c7f68', '#8b9a83', '#4c6150'];
const guardadas = {};
function petalo(c, a, R, w, base, punta) {
  c.save(); c.rotate(a); c.fillStyle = degrade(c, 0, 0, 0, -R, base, punta); c.strokeStyle = alfa(tono(base, '#560c20', .4), .2); c.lineWidth = 1;
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -R * .35, -w * 1.05, -R * .98, -w * .12, -R * .95); c.quadraticCurveTo(0, -R * .88, w * .12, -R * .95); c.bezierCurveTo(w * 1.05, -R * .98, w, -R * .35, 0, 0); c.fill(); c.stroke(); c.restore();
}
function florBase(tipo, col) {
  const id = tipo + col; if (guardadas[id]) return guardadas[id];
  const k = lienzoNuevo(200, 200), c = k.getContext('2d'); c.translate(100, 100);
  const osc = tono(col, '#7a2440', .34), cla = tono(col, '#ffffff', .4);
  if (tipo === 0) { // peonía
    [[8, 94, 46], [8, 82, 40], [7, 68, 35], [7, 54, 29], [6, 40, 23], [5, 27, 17], [4, 16, 11]].forEach(([n, R, w], j) => { for (let i = 0; i < n; i++) petalo(c, i * TAU / n + j * .47 + azar(i + j * 9) * .25, R * (.92 + azar(i * 3 + j) * .1), w, tono(col, osc, .35 + j * .09), tono(cla, col, j * .13)); });
  } else if (tipo === 1) { // anémona
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) petalo(c, i * TAU / 6 + j * .52, 92 - j * 14, 45, tono(col, osc, .3), cla);
    for (let i = 0; i < 34; i++) { const a = i * TAU / 34, r = 24 + azar(i) * 8; trazo(c, [[Math.cos(a) * 12, Math.sin(a) * 12], [Math.cos(a) * r, Math.sin(a) * r]], 1, '#4b2438'); circulo(c, Math.cos(a) * r, Math.sin(a) * r, 2.4, '#4b2438'); } circulo(c, 0, 0, 14, '#3a1a2a'); circulo(c, -3, -4, 4, '#6b4256');
  } else { // ranúnculo
    for (let j = 0; j < 9; j++) { const r = 90 - j * 9.6; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + j * .6, x = Math.cos(a) * r * .2, y = Math.sin(a) * r * .2; c.fillStyle = degrade(c, x, y - r * .8, x, y + r * .8, tono(cla, col, j * .1), tono(col, osc, .1 + j * .05)); c.strokeStyle = alfa(osc, .28); c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.fill(); c.stroke(); } } circulo(c, 0, 0, 7, '#a9b58a');
  }
  return guardadas[id] = k;
}
function flor(c, x, y, r, tipo, col, giro = 0) { c.save(); c.translate(x, y); c.rotate(giro); c.drawImage(florBase(tipo, col), -r, -r, r * 2, r * 2); c.restore(); }
function ramaBase(col) {
  if (guardadas['r' + col]) return guardadas['r' + col];
  const k = lienzoNuevo(120, 300), c = k.getContext('2d'); c.translate(60, 296); c.strokeStyle = tono(col, '#3a1a2a', .2); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -140, -4, -280); c.stroke();
  for (let i = 0; i < 9; i++) { const q = (i + 1) / 9.6, y = -280 * q, x = 24 * q * (1 - q) - 4 * q * q, l = 44 * (1 - q * .55); for (const d of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(d * (1.05 - q * .35)); c.fillStyle = degrade(c, -l * .3, 0, l * .3, 0, tono(col, '#ffffff', .22), col); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-l * .5, -l * .35, -l * .34, -l, 0, -l * 1.1); c.bezierCurveTo(l * .34, -l, l * .5, -l * .35, 0, 0); c.fill(); trazo(c, [[0, 0], [0, -l * .9]], .8, alfa('#ffffff', .4)); c.restore(); } }
  return guardadas['r' + col] = k;
}
function rama(c, x, y, l, a, col = HOJAS[0]) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(ramaBase(col), -l * .2, -l, l * .4, l); c.restore(); }
/* Ramo abierto: hojas detrás y flores apretadas adelante */
function ramillete(c, x, y, R, n, s = 0, t = 0) {
  for (let i = 0; i < n + 3; i++) { const a = i * TAU / (n + 3) + azar(i + s) * .6; rama(c, x + Math.cos(a) * R * .2, y + Math.sin(a) * R * .2, R * (1.05 + azar(i + s + 5) * .5), a + Math.PI / 2 + Math.sin(t + i) * .025, HOJAS[i % 3]); }
  for (let i = 0; i < n * 2; i++) { const a = azar(i + s + 40) * TAU, d = R * (.6 + azar(i + s + 60) * .4); circulo(c, x + Math.cos(a) * d, y + Math.sin(a) * d, R * .035, '#fff'); }
  for (let i = n - 1; i >= 0; i--) { const a = i * 2.4 + s, d = R * .62 * Math.sqrt(i / n), r = R * (.4 - .16 * i / n + azar(i + s) * .07); flor(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r, Math.floor(azar(i + s + 11) * 3), PETALOS[Math.floor(azar(i + s + 23) * 5)], a); }
}

/* ---------- Figuras estilizadas (160 unidades de alto) ---------- */
function articular(ax, ay, bx, by, l, lado) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const m = 2 * l - .02; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)); return [[ax, ay], [ax + dx / 2 + lado * h * dy / d, ay + dy / 2 - lado * h * dx / d], [bx, by]];
}
function miembro(c, p, w, col) { for (let i = 0; i < 2; i++) { const [a, b] = [p[i], p[i + 1]], an = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, x = Math.cos(an), y = Math.sin(an), u = w[i] / 2, v = w[i + 1] / 2; c.fillStyle = col; c.beginPath(); c.moveTo(a[0] + x * u, a[1] + y * u); c.lineTo(b[0] + x * v, b[1] + y * v); c.lineTo(b[0] - x * v, b[1] - y * v); c.lineTo(a[0] - x * u, a[1] - y * u); c.fill(); circulo(c, b[0], b[1], v, col); } }
/* o: x, y, s, dir, t, k, vista 'espalda', estilo 'civil'|'boda'|'invitado', manoA, manoF, paso, ramo, inclina */
function figura(c, L, o) {
  const t = (o.t || 0) + (o.k || 0) * 1.7, esp = o.vista === 'espalda', ve = L.ropa === 'vestido', est = o.estilo || 'boda', mec = Math.sin(t * 1.3), an = o.paso != null ? Math.sin(o.paso) : 0;
  const tela = est === 'invitado' ? L.color : ve ? (est === 'boda' ? '#fffdfa' : '#fdf1ea') : (est === 'boda' ? '#322a45' : '#b8a290');
  const som = tono(tela, ve && est !== 'invitado' ? '#b98a98' : '#2a1226', ve ? .34 : .3), cl = tono(tela, '#ffffff', ve ? .3 : .12);
  c.save(); c.translate(o.x, o.y); c.scale(o.s * (o.dir || 1), o.s); c.rotate((o.inclina || 0) + mec * .006);
  if (!o.flota) elipse(c, 0, 1, ve ? 30 : 19, 4, 'rgba(58,26,42,.2)');
  const bob = o.paso != null ? -Math.abs(Math.cos(o.paso)) * 1.6 : 0; c.translate(0, bob);
  const velo = ve && est === 'boda' && !o.sinVelo;
  const dibVelo = () => { c.fillStyle = degrade(c, 0, -158, 0, 0, 'rgba(255,255,255,.75)', 'rgba(255,255,255,.34)'); c.beginPath(); c.moveTo(-3, -157); c.bezierCurveTo(-24, -140, -26 + mec * 2, -70, -42 + mec * 4 - an * 3, 0); c.quadraticCurveTo(-14, 6, esp ? 34 + mec * 3 : 2, 1); c.bezierCurveTo(esp ? 24 : -4, -70, esp ? 20 : -5, -140, 3, -157); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8; c.stroke(); };
  const pl = L.colorPelo, plc = tono(pl, '#f3c09a', .28);
  const mechon = () => { c.fillStyle = degrade(c, -14, -150, 8, -110, plc, pl); c.beginPath(); c.moveTo(-8, -152); c.bezierCurveTo(-18, -140, -10, -128, -16 + mec, -108); c.bezierCurveTo(-10, -101, esp ? 8 : -1, -103, esp ? 13 : 1, -110); c.bezierCurveTo(9, -126, 12, -140, 8, -152); c.fill(); for (let i = 0; i < 4; i++) { c.strokeStyle = alfa(plc, .7); c.lineWidth = .7; c.beginPath(); c.moveTo(-5 + i * 2.4, -150); c.bezierCurveTo(-13 + i * 3.6, -138, -7 + i * 3, -126, -12 + i * 4 + mec, -106); c.stroke(); } };
  if (!esp) { if (velo) dibVelo(); if (L.pelo === 'largo') mechon(); if (L.pelo === 'rulos') for (let i = 0; i < 11; i++) { const a = 2 + i * .36; circulo(c, Math.cos(a) * 10, -148 + Math.sin(a) * 10, 6, i % 2 ? pl : plc); } }
  const yM = ve ? -79 : -74, manoA = o.manoA || [-18 - an * 7, yM], manoF = o.manoF || [18 + an * 7, yM], hombro = ve ? 12.5 : 16, wB = ve ? [6, 4.6, 3.6] : [9, 7.6, 6.4];
  const brazo = (m, sx, l) => { const hy = ve ? -127 : -122.5, p = articular(sx, hy, m[0], m[1], 25, l); miembro(c, p, wB, ve ? L.piel : sx < 0 ? som : tono(tela, som, .35)); circulo(c, sx, hy, wB[0] / 2, ve ? L.piel : tela); if (!ve) trazo(c, [[mezcla(p[1][0], p[2][0], .92), mezcla(p[1][1], p[2][1], .92)], p[2]], 5.4, '#fff'); elipse(c, p[2][0] + (p[2][0] - p[1][0]) * .1, p[2][1] + (p[2][1] - p[1][1]) * .1, 3.2, 4.4, L.piel); };
  brazo(manoA, -hombro + 1, manoA[1] > -105 ? -1 : 1);
  if (ve) {
    const largo = est !== 'civil', by = largo ? -1 : -40;
    if (!largo) for (const d of [-1, 1]) { const fx = d * 5 + an * d * 9; miembro(c, [[d * 4, -50], [d * 4.4 + an * d * 4, -26], [fx, -4]], [8, 7, 4], L.piel); c.fillStyle = '#b98a72'; c.beginPath(); c.moveTo(fx - 4, -5); c.lineTo(fx + 8, 0); c.lineTo(fx - 3, 0); c.fill(); }
    const a = largo ? 33 : 21, v = mec * 2.5 - an * 3; c.fillStyle = degrade(c, -a, 0, a, 0, som, cl, tela, som); c.beginPath(); c.moveTo(-7.5, -99); c.bezierCurveTo(-13, -84, -17, -50, -a + v - (est === 'boda' ? 8 : 0), by); c.quadraticCurveTo(0, by + 6, a + v, by); c.bezierCurveTo(17, -50, 13, -84, 7.5, -99); c.fill();
    c.strokeStyle = alfa(som, .75); c.lineWidth = .9; for (let i = 0; i < 6; i++) { const q = -5 + i * 2; c.beginPath(); c.moveTo(q, -95); c.quadraticCurveTo(q * 1.8, -50, q * a / 6.4 + v, by + 1); c.stroke(); }
    if (est !== 'invitado') for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const q = (i / 14 * 2 - 1); circulo(c, q * a * (.93 - r * .07) + v, by - 3 - r * 5 - Math.abs(q) * .5, .9, alfa('#ffffff', .95)); }
    c.fillStyle = degrade(c, -13, 0, 13, 0, som, cl, tela, som); c.beginPath(); if (esp) { c.moveTo(-12, -126); c.quadraticCurveTo(0, -104, 12, -126); } else { c.moveTo(-11, -125); c.quadraticCurveTo(-5, -121, 0, -117); c.quadraticCurveTo(5, -121, 11, -125); } c.bezierCurveTo(12, -112, 8, -106, 7.6, -97); c.lineTo(-7.6, -97); c.bezierCurveTo(-8, -106, -12, -112, -11, -125); c.fill();
    c.save(); c.globalCompositeOperation = 'destination-over'; c.restore(); c.fillStyle = L.piel; c.beginPath(); if (esp) { c.moveTo(-12, -128); c.quadraticCurveTo(0, -134, 12, -128); c.lineTo(11.5, -125); c.quadraticCurveTo(0, -103, -11.5, -125); } else { c.moveTo(-12, -128); c.quadraticCurveTo(0, -133, 12, -128); c.lineTo(11, -124.5); c.quadraticCurveTo(5, -120.5, 0, -116.5); c.quadraticCurveTo(-5, -120.5, -11, -124.5); } c.fill();
    trazo(c, [[-7.4, -98], [7.4, -98]], 2, est === 'boda' ? '#e5b9bd' : som); if (esp) for (let i = 0; i < 6; i++) circulo(c, 0, -111 + i * 5, .9, '#d9a8b0');
  } else {
    for (const d of [-1, 1]) { const fx = d * 6 + an * d * 9; miembro(c, [[d * 5.5, -86], [d * 6 + an * d * 5, -43], [fx, -5]], [14, 10.5, 8], d < 0 ? som : tono(tela, som, .4)); c.fillStyle = est === 'civil' ? '#6b4436' : '#1c1426'; c.beginPath(); c.ellipse(fx + 2.5, -2, 7.5, 3, 0, 0, TAU); c.fill(); }
    c.fillStyle = degrade(c, -17, 0, 17, 0, som, tela, cl, som); c.beginPath(); c.moveTo(-6, -133); c.quadraticCurveTo(-17, -130, -17.5, -122); c.bezierCurveTo(-15, -106, -12, -100, -14.5, -78); c.quadraticCurveTo(0, -74, 14.5, -78); c.bezierCurveTo(12, -100, 15, -106, 17.5, -122); c.quadraticCurveTo(17, -130, 6, -133); c.fill();
    if (!esp) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-5, -133); c.lineTo(1.5, -104); c.lineTo(7, -133); c.fill(); c.fillStyle = cl; c.strokeStyle = som; c.lineWidth = .8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(1 + d * 5, -133.5); c.lineTo(1 + d * 9.5, -122); c.lineTo(1 + d * 6.4, -120); c.lineTo(1.5, -103); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = est === 'boda' ? '#7d1a35' : '#8d5a4a'; c.beginPath(); c.moveTo(1, -129); c.lineTo(-4, -132); c.lineTo(-4, -126); c.closePath(); c.moveTo(1, -129); c.lineTo(6, -132); c.lineTo(6, -126); c.fill(); flor(c, -9.5, -119, 3.6, 0, PETALOS[1]); circulo(c, 1.5, -97, .9, som); circulo(c, 1.5, -90, .9, som); }
    else trazo(c, [[0, -96], [0, -77]], .9, som);
  }
  miembro(c, [[0, -127], [.5, -134], [1, -141]], [8.6, 6.8, 6.8], tono(L.piel, '#9a4a4a', .13));
  if (ve && !esp) elipse(c, 0, -129, 7, 2.4, L.piel);
  brazo(manoF, hombro - 1, manoF[1] > -105 ? 1 : -1);
  if (o.ramo) { ramillete(c, manoF[0] + 1, manoF[1] - 3, 11, 7, 3); }
  c.save(); c.translate(1, -147); c.rotate(o.cabeza || 0);
  if (L.pelo === 'rodete') circulo(c, -8, 3, 6, pl);
  elipse(c, 0, 0, 8.4, 10.6, L.piel);
  if (!esp) {
    elipse(c, 5.4, 3.4, 2.4, 1.8, 'rgba(222,96,110,.28)'); elipse(c, -3, 3.8, 2.2, 1.7, 'rgba(222,96,110,.22)');
    c.strokeStyle = '#4b2438'; c.lineWidth = .85; c.lineCap = 'round'; for (const x of [-1.4, 4.8]) { c.beginPath(); c.arc(x, -.8, 1.8, .25, Math.PI - .25); c.stroke(); }
    c.strokeStyle = alfa('#8a4a48', .55); c.beginPath(); c.moveTo(2.6, .5); c.lineTo(3.1, 3); c.stroke();
    if (L.barba) { c.fillStyle = alfa(pl, .86); c.beginPath(); c.moveTo(-8, 1); c.bezierCurveTo(-7, 6, -2, 3.4, 2, 4.2); c.bezierCurveTo(5, 3.4, 7, 5, 8, 1); c.bezierCurveTo(8, 9, 4, 12.4, 0, 12); c.bezierCurveTo(-5, 12, -8, 8, -8, 1); c.fill(); }
    c.strokeStyle = '#b14a5c'; c.lineWidth = 1.2; c.beginPath(); c.arc(2, 5, 2, .3, Math.PI - .3); c.stroke();
  }
  if (L.pelo !== 'pelado') {
    c.fillStyle = degrade(c, -8, -12, 8, 6, plc, pl);
    if (esp) { c.beginPath(); c.ellipse(0, L.pelo === 'corto' ? -2 : 0, 9.2, L.pelo === 'corto' ? 9.6 : 11, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(-8.6, 3); c.bezierCurveTo(-12, -14, 10, -17, 9, -1); if (L.pelo === 'corto') c.bezierCurveTo(7, -7, 0, -6, -6, -7.5); else c.bezierCurveTo(8, -7, 2, -8.4, -1, -8.6); c.bezierCurveTo(-6, -5, -7, -1, -8.6, 3); c.fill(); }
    if (L.pelo === 'rulos') for (let i = 0; i < 8; i++) { const a = Math.PI + i * .42; circulo(c, Math.cos(a) * 8.6, Math.sin(a) * 10 - 1, 4.2, i % 2 ? plc : pl); }
  }
  c.restore();
  if (esp && L.pelo === 'largo') mechon(); if (esp && velo) dibVelo();
  if (velo) { for (let i = 0; i < 5; i++) flor(c, -7 + i * 3.8, -156 - Math.sin(i / 4 * Math.PI) * 2.4, 2.5, 0, PETALOS[i % 3]); }
  c.restore();
}
/* Vals: los dos abrazados, girando apenas */
function vals(c, nov, x, y, s, t, estilo = 'boda') {
  const g = Math.sin(t * 1.1), d = Math.abs(Math.cos(t * 1.1)) * -3; c.save(); c.translate(x + g * 10 * s, y + d * s); c.rotate(g * .035);
  const orden = nov[0].ropa === 'traje' ? [0, 1] : [1, 0];
  for (const i of orden) { const dir = i ? -1 : 1, tr = nov[i].ropa === 'traje'; figura(c, nov[i], { x: -dir * 12 * s, y: 0, s, dir, t, k: i, estilo, manoA: [i ? -4 : -14, -100], manoF: tr ? [23, -107] : [24, -130], cabeza: .16, inclina: .03 }); }
  c.restore();
}

/* ---------- Mapa: el mismo dibujo en lápiz o en acuarela ---------- */
const VIA = ['M165 1120 C 165 1020 225 945 360 940', 'M360 940 C 600 930 560 745 830 730', 'M830 730 C 1090 715 1010 450 770 455 C 580 460 480 400 430 320'];
const PARADA = [[360, 940], [830, 730], [430, 320]];
function pincel(c, color) {
  const f = (col, fn, sinBorde) => { c.beginPath(); fn(c); c.fillStyle = color ? col : '#ffffff'; c.fill(); if (!sinBorde || !color) { c.strokeStyle = color ? alfa(tono(col, '#4a2338', .55), .5) : 'rgba(110,16,41,.42)'; c.lineWidth = 1.3; c.stroke(); } };
  const l = (col, w, fn) => { c.beginPath(); fn(c); c.strokeStyle = color ? col : 'rgba(110,16,41,.42)'; c.lineWidth = color ? w : Math.min(w, 1.3); c.lineCap = 'round'; c.stroke(); };
  return { f, l, r: (col, x, y, w, h) => f(col, q => q.rect(x, y, w, h)), poli: (col, ...p) => f(col, q => { p.forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); q.closePath(); }), arco: (col, x, y, w, h) => f(col, q => { q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y - h + w / 2); q.arc(x, y - h + w / 2, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y); q.closePath(); }) };
}
const EDIFICIO = [
  (c, p) => { // Civil: frente neoclásico
    p.r('#eadfd4', -78, -84, 156, 84); p.r('#dccbbd', -88, -6, 176, 10); p.r('#e5d7ca', -96, 4, 192, 9); p.poli('#f3e9df', [-90, -84], [0, -128], [90, -84]); p.r('#d9c6b7', -90, -88, 180, 8); p.f('#c9a25a', q => q.arc(0, -100, 9, 0, TAU));
    for (let i = 0; i < 6; i++) { const x = -68 + i * 27.2; p.r('#fbf6f0', x - 5, -78, 10, 70); p.r('#e2d3c6', x - 8, -80, 16, 5); } p.arco('#7d1a35', 0, -6, 20, 46); for (const x of [-40.8, 40.8]) p.arco('#9fb9c2', x, -26, 13, 32); p.l('#8a6a5a', 3, q => { q.moveTo(0, -128); q.lineTo(0, -172); });
    p.r('#8fc1dc', 1, -171, 36, 7); p.r('#fffdf8', 1, -164, 36, 7); p.r('#8fc1dc', 1, -157, 36, 7); p.f('#e0b354', q => q.arc(19, -160.5, 2.6, 0, TAU)); },
  (c, p) => { // Iglesia
    p.r('#f6efe9', -60, -72, 104, 72); p.poli('#7d1a35', [-68, -70], [-50, -108], [34, -108], [52, -70]); p.r('#fbf6f1', 26, -128, 44, 128); p.poli('#7d1a35', [20, -126], [48, -190], [76, -126]); p.l('#c09a52', 3.4, q => { q.moveTo(48, -190); q.lineTo(48, -216); q.moveTo(39, -207); q.lineTo(57, -207); });
    p.arco('#6d4a44', 48, 0, 22, 44); p.arco('#5b4a55', 48, -88, 16, 26); p.f('#d6a94f', q => q.arc(48, -95, 5, 0, TAU)); p.f('#8fb3c9', q => q.arc(48, -62, 9, 0, TAU)); for (const x of [-42, -16, 10]) p.arco(['#e3a5a8', '#9dbbc9', '#e2c37c'][(x + 42) / 26], x, -18, 13, 36); },
  (c, p) => { // Salón: estancia con galería
    p.r('#fffaf6', -104, -70, 208, 70); p.poli('#74152f', [-116, -68], [-92, -104], [92, -104], [116, -68]); p.r('#ffffff', -30, -124, 60, 56); p.poli('#74152f', [-38, -122], [0, -154], [38, -122]); p.arco('#f3c76b', 0, -80, 20, 32);
    for (let i = 0; i < 7; i++) p.arco(i === 3 ? '#7d1a35' : '#f7d387', -87 + i * 29, 0, 20, 50); p.l('#fff', 3, q => { q.moveTo(-104, -60); for (let i = 0; i < 6; i++) q.quadraticCurveTo(-104 + (i + .5) * 34.6, -42, -104 + (i + 1) * 34.6, -60); }); for (let i = 0; i < 13; i++) p.f('#ffe9a8', q => q.arc(-98 + i * 16.4, -54 + Math.sin(i * 1.5) * 4, 2.6, 0, TAU)); },
];
function arbolito(c, p, x, y, s, i) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (i % 4 === 0) { p.l('#7b5a50', 3, q => { q.moveTo(0, 0); q.lineTo(0, -12); }); p.f(HOJAS[2], q => { q.moveTo(0, -78); q.bezierCurveTo(16, -40, 13, -10, 0, -8); q.bezierCurveTo(-13, -10, -16, -40, 0, -78); }); }
  else { p.l('#7b5a50', 3.4, q => { q.moveTo(0, 0); q.lineTo(0, -26); q.moveTo(0, -16); q.lineTo(9, -28); }); const col = i % 7 === 1 ? '#fbf3f1' : i % 5 === 2 ? '#c98a96' : ['#8f2a45', '#91a088', '#a9485f'][i % 3]; for (let j = 0; j < 7; j++) { const a = j * TAU / 6, r = j === 6 ? 0 : 13; p.f(tono(col, '#ffffff', azar(j + i) * .3), q => q.arc(Math.cos(a) * r, -40 + Math.sin(a) * r * .9, 12, 0, TAU), true); } }
  c.restore();
}
function pintarMapa(c, color) {
  const p = pincel(c, color); c.fillStyle = color ? '#f5ebe6' : '#ffffff'; c.fillRect(0, 0, 1200, 1300);
  if (color) for (let i = 0; i < 46; i++) luz(c, azar(i) * 1200, azar(i + 50) * 1300, 90 + azar(i + 7) * 190, ['#ecd0d2', '#fbf3e6', '#dcdccb', '#f2dcda'][i % 4], .55);
  for (let i = 0; i < 5; i++) p.f(['#e6d3d0', '#efe0da', '#dcc4c4'][i % 3], q => { const y = 80 + i * 34; q.moveTo(560, 230 + i * 12); q.bezierCurveTo(690 + i * 40, y - 60, 830 + i * 50, y - 60, 1230, 260); });
  p.f('#cdd9dd', q => { q.moveTo(-20, 610); q.bezierCurveTo(200, 540, 250, 700, 420, 690); q.bezierCurveTo(610, 680, 560, 980, 800, 980); q.bezierCurveTo(980, 980, 1020, 1120, 1220, 1090); q.lineTo(1220, 1150); q.bezierCurveTo(1000, 1185, 960, 1040, 790, 1042); q.bezierCurveTo(520, 1040, 570, 750, 420, 752); q.bezierCurveTo(230, 755, 190, 610, -20, 672); });
  for (let i = 0; i < 18; i++) { const y = 1010 + Math.sin(i) * 14; p.l('rgba(255,255,255,.7)', 2, q => { q.moveTo(720 + i * 9, y); q.lineTo(732 + i * 9, y); }); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) p.l('#d6bb84', 7, q => { const x = 90 + i * 15 + j * 6, y = 160 + j * 3; q.moveTo(x, y); q.lineTo(x + 50, y + 130); });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) p.f(PETALOS[(i + j) % 5], q => q.arc(960 + j * 20 + i * 4, 860 + i * 13, 3.6, 0, TAU), true);
  const via = VIA.map(d => new Path2D(d)); for (const [w, col] of color ? [[34, 'rgba(110,70,60,.16)'], [28, '#fbf1e2']] : [[28, 'rgba(110,16,41,.4)'], [25.6, '#fffaf8']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; via.forEach(v => c.stroke(v)); }
  c.setLineDash([3, 13]); c.strokeStyle = color ? '#c98b8f' : 'rgba(110,16,41,.42)'; c.lineWidth = 3.4; via.forEach(v => c.stroke(v)); c.setLineDash([]);
  const pts = []; VIA.forEach(d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(); for (let i = 0; i <= 26; i++) { const q = e.getPointAtLength(L * i / 26); pts.push([q.x, q.y]); } });
  const cosas = [];
  for (let i = 0; i < 40; i++) { const x = 60 + (i % 8) * 62 + (i % 2) * 8, y = 850 + Math.floor(i / 8) * 80; cosas.push({ x, y, casa: 1, i }); }
  for (let i = 0; i < 230; i++) cosas.push({ x: azar(i + 1) * 1200, y: azar(i + 301) * 1290 + 20, i });
  const rio = (x, y) => { const q = x < 420 ? 640 + Math.sin(x / 130) * 60 : x < 800 ? mezcla(720, 1010, suave((x - 420) / 380)) : 1010 + (x - 800) * .27; return Math.abs(y - q) < 62; };
  const ok = cosas.filter(o => !pts.some(q => Math.abs(q[0] - o.x) < 42 && q[1] - o.y < 24 && q[1] - o.y > -66) && !PARADA.some(q => Math.abs(q[0] - o.x) < 150 && o.y > q[1] - 200 && o.y < q[1] + 90) && !rio(o.x, o.y) && !(o.x > 930 && o.y > 830 && o.y < 960) && !(o.x < 260 && o.y > 130 && o.y < 310));
  PARADA.forEach((q, i) => ok.push({ x: q[0], y: q[1] - 26, ed: i }));
  for (const o of ok.sort((a, b) => a.y - b.y)) {
    if (o.ed != null) { c.save(); c.translate(o.x, o.y); if (color) elipse(c, 0, 6, 120, 12, 'rgba(90,50,60,.14)'); EDIFICIO[o.ed](c, p); c.restore(); }
    else if (o.casa) { const w = 30 + azar(o.i) * 12, h = 22 + azar(o.i + 3) * 18, q = ['#ffffff', '#fbf4f0', '#f6e6e4', '#fffaf5'][o.i % 4]; p.r(q, o.x, o.y - h, w, h); p.poli(['#7d1a35', '#8f2a45', '#64102a'][o.i % 3], [o.x - 4, o.y - h], [o.x + w / 2, o.y - h - 15], [o.x + w + 4, o.y - h]); p.r('#8b98a0', o.x + 6, o.y - h + 7, 6, 8); p.r('#8b98a0', o.x + w - 12, o.y - h + 7, 6, 8); }
    else arbolito(c, p, o.x, o.y, .75 + azar(o.i + 8) * .4, o.i);
  }
}

/* ---------- Ambiente 1: sala del Registro Civil, a la mañana ---------- */
function geoCivil(W, H) {
  const an = W > H, piso = H * .64, mesa = H * (H < 560 ? .7 : .72), mw = Math.min(W * .74, 620), m = an ? .26 : .17;
  const v = { x: W * m, y: H * (an ? .24 : .27), w: Math.min(W * .27, 210), h: H * .29 }, b = { x: W * (1 - m), y: H * (an ? .26 : .3), w: Math.min(W * .29, 230), h: piso - H * (an ? .26 : .3) + 14 }, u = Math.min(1, Math.max(.62, H / 860)) * (an ? 1.12 : 1);
  return { piso, mesa, mw, v, b, u, s: H * .36 / 160, objs: [[b.x - b.w * .2, b.y + b.h * .585], [W / 2 + mw * .36, mesa - 58 * u], [an ? W * .1 : W * .13, piso + 26 * u], [v.x + v.w * .2, v.y + v.h - 9 * u]] };
}
function salaCivil(c, W, H) {
  const G = geoCivil(W, H), { piso, v, b, u } = G;
  c.fillStyle = degrade(c, 0, 0, 0, piso, '#efe6e2', '#fbf6f3'); c.fillRect(0, 0, W, piso); c.fillStyle = '#ffffff'; c.fillRect(0, piso * .74, W, piso * .26); c.fillStyle = '#ffffff'; c.fillRect(0, piso * .73, W, 5); c.fillRect(0, piso - 12, W, 12);
  const n = Math.max(4, Math.round(W / 130)); for (let i = 0; i < n; i++) { const w = W / n; c.strokeStyle = 'rgba(110,16,41,.2)'; c.lineWidth = 1.5; c.strokeRect(i * w + 12, piso * .77, w - 24, piso * .17); c.strokeStyle = 'rgba(185,141,67,.4)'; c.strokeRect(i * w + 12, piso * .16, w - 24, piso * .53); }
  c.fillStyle = degrade(c, 0, piso, 0, H, '#c7a48c', '#97705d'); c.fillRect(0, piso, W, H - piso); for (let i = -16; i < 17; i++) trazo(c, [[W / 2 + i * W * .07, piso], [W / 2 + i * W * .2, H]], 1, 'rgba(70,30,25,.25)'); for (let j = 0; j < 7; j++) { const y = piso + (H - piso) * (j / 7) ** 1.7; trazo(c, [[0, y], [W, y]], 1, 'rgba(70,30,25,.16)'); }
  // ventana con jacarandá
  const arco = (e) => { c.beginPath(); c.moveTo(v.x - v.w / 2 - e, v.y + v.h); c.lineTo(v.x - v.w / 2 - e, v.y + v.w * .1); c.arc(v.x, v.y + v.w * .1, v.w / 2 + e, Math.PI, 0); c.lineTo(v.x + v.w / 2 + e, v.y + v.h); c.closePath(); };
  c.fillStyle = '#ffffff'; arco(9); c.fill(); c.save(); arco(0); c.clip(); c.fillStyle = degrade(c, 0, v.y - v.w / 2, 0, v.y + v.h, '#a8d3ea', '#fdf0dc'); c.fillRect(v.x - v.w, v.y - v.w, v.w * 2, v.h * 2 + v.w); for (let i = 0; i < 90; i++) circulo(c, v.x + (azar(i) - .3) * v.w, v.y + (azar(i + 99) - .35) * v.h * .9, 5 + azar(i + 9) * 9, alfa(['#f7e3e4', '#ffffff', '#dba9b1'][i % 3], .75)); trazo(c, [[v.x + v.w * .2, v.y + v.h], [v.x + v.w * .14, v.y + v.h * .3]], 7, '#7b5a5a'); c.restore();
  trazo(c, [[v.x, v.y - v.w * .38], [v.x, v.y + v.h]], 4, '#ffffff'); for (const q of [.25, .62]) trazo(c, [[v.x - v.w / 2, v.y + v.h * q], [v.x + v.w / 2, v.y + v.h * q]], 3, '#ffffff'); caja(c, v.x - v.w / 2 - 16, v.y + v.h, v.w + 32, 10, 3, '#ffffff');
  for (const d of [-1, 1]) { const x = v.x + d * v.w * .56; c.fillStyle = degrade(c, x - 26, 0, x + 26, 0, '#64102a', '#9b2b49', '#560c20', '#861c3a'); c.beginPath(); c.moveTo(v.x + d * v.w * .08, v.y - v.w * .54); c.quadraticCurveTo(x - d * 22, v.y + v.h * .2, x - d * 4, v.y + v.h * .62); c.quadraticCurveTo(x - d * 18, v.y + v.h, x - d * 14, piso - 14); c.lineTo(x + d * 22, piso - 14); c.lineTo(x + d * 20, v.y - v.w * .54); c.fill(); trazo(c, [[x - d * 6, v.y + v.h * .62], [x + d * 21, v.y + v.h * .58]], 5, '#c09a52'); } trazo(c, [[v.x - v.w * .72, v.y - v.w * .55], [v.x + v.w * .72, v.y - v.w * .55]], 6, '#c09a52');
  // biblioteca
  caja(c, b.x - b.w / 2, b.y, b.w, b.h, 4, '#8a5a48'); caja(c, b.x - b.w / 2 + 7, b.y + 8, b.w - 14, b.h - 14, 2, '#5f3a34');
  for (let r = 0; r < 4; r++) { const y = b.y + 8 + (r + 1) * (b.h - 14) / 4; let x = b.x - b.w / 2 + 10, i = r * 40; while (x < b.x + b.w / 2 - 18) { const w = 6 + azar(i) * 8, h = (b.h - 14) / 4 * (.55 + azar(i + 5) * .27); if (!(r === 2 && x < b.x - b.w * .02) && azar(i + 2) > .1) { caja(c, x, y - h - 3, w, h, 1, ['#7d1a35', '#d9bd8c', '#efe4dc', '#a9485f', '#560c20', '#fbf4ee'][i % 6]); c.fillStyle = 'rgba(255,240,200,.6)'; c.fillRect(x + 1, y - h * .8, w - 2, 1.6); } x += w + 1; i++; } c.fillStyle = '#9a6a54'; c.fillRect(b.x - b.w / 2 + 5, y - 3, b.w - 10, 5); if (r === 2) for (let k = 0; k < 2; k++) caja(c, b.x - b.w * .43, y - 11 - k * 8, b.w * .4, 7, 1, ['#efe4dc', '#d9bd8c'][k]); }
  ramillete(c, b.x + b.w * .22, b.y - 14 * u, 24 * u, 7, 5);
  // reloj, 11 en punto
  const rx = W / 2, ry = H * (W > H ? .25 : .285), rr = 25 * u; circulo(c, rx, ry, rr + 5, '#c09a52'); circulo(c, rx, ry, rr, '#fffdf8'); for (let i = 0; i < 12; i++) circulo(c, rx + Math.sin(i * TAU / 12) * rr * .8, ry - Math.cos(i * TAU / 12) * rr * .8, 1.3, '#560c20'); trazo(c, [[rx, ry], [rx, ry - rr * .68]], 2, '#560c20'); trazo(c, [[rx, ry], [rx - rr * .25, ry - rr * .43]], 3, '#560c20');
  // bandera y silla
  const fx = W - 20 * u; if (W > H) { trazo(c, [[W * .9, piso + 20], [W * .9, H * .26]], 5, '#c09a52'); for (let i = 0; i < 3; i++) { c.fillStyle = i === 1 ? '#fffdf8' : '#8fc1dc'; c.beginPath(); const x = W * .9 + 3, y = H * .28; c.moveTo(x + i * 14, y); c.quadraticCurveTo(x + 22 + i * 10, y + 80, x + i * 15, y + 190); c.lineTo(x + 15 + i * 15, y + 180); c.quadraticCurveTo(x + 36 + i * 10, y + 80, x + 14 + i * 14, y); c.fill(); } }
  const sx = G.objs[2][0], sy = G.objs[2][1]; c.save(); c.translate(sx, sy); c.scale(u, u); for (const x of [-26, 26]) { trazo(c, [[x, 14], [x * 1.1, 72]], 6, '#7a4d3e'); trazo(c, [[x * .86, -72], [x, 10]], 5, '#8f5f4b'); } elipse(c, 0, -48, 22, 27, '#8f5f4b'); elipse(c, 0, -48, 17, 21, '#861c3a'); caja(c, -33, 4, 66, 14, 7, '#7d1a35'); caja(c, -33, 14, 66, 5, 2, '#8f5f4b'); c.restore();
}
function mesaCivil(c, W, H) {
  const { mesa, mw, u } = geoCivil(W, H), x = W / 2 - mw / 2, h = Math.min(H * .2, 170);
  elipse(c, W / 2, mesa + h, mw * .54, 14, 'rgba(50,20,25,.3)'); c.fillStyle = degrade(c, 0, mesa, 0, mesa + h, '#94604b', '#6d3f35'); c.fillRect(x + 10, mesa + 8, mw - 20, h); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,225,190,.35)'; c.lineWidth = 1.5; c.strokeRect(x + 24 + i * (mw - 40) / 3, mesa + 26, (mw - 40) / 3 - 14, h - 42); } caja(c, x, mesa - 4, mw, 14, 4, '#ad7860');
  const L = 62 * u; c.save(); c.translate(W / 2, mesa - 5); for (const d of [-1, 1]) { c.fillStyle = d < 0 ? '#fffaf2' : '#f8efe3'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * L * .5, -17 * u, d * L, -5 * u); c.lineTo(d * L * 1.04, 1); c.lineTo(0, 4); c.fill(); } c.restore();
  const jx = W / 2 + mw * .36, jy = mesa - 4; caja(c, jx - 12 * u, jy - 34 * u, 24 * u, 34 * u, [4, 4, 9, 9], '#b9cfd3'); caja(c, jx - 9 * u, jy - 30 * u, 5 * u, 24 * u, 3, 'rgba(255,255,255,.55)');
  for (let i = 0; i < 5; i++) rama(c, jx, jy - 28 * u, (46 + i * 5) * u, -.8 + i * .4, HOJAS[i % 3]); for (let i = 0; i < 5; i++) flor(c, jx + (i - 2) * 11 * u, jy - (44 + (i % 2) * 14) * u, 11 * u, i % 3, PETALOS[i], i);
}
const OBJETO = [
  c => { caja(c, -15, -10, 30, 20, 3, '#cfe3ee'); caja(c, -15, -10, 30, 5, [3, 3, 0, 0], '#7fb2cf'); caja(c, -12, -3, 8, 10, 1, '#e8b59a'); circulo(c, -8, 0, 2.4, '#6b3a28'); for (let i = 0; i < 3; i++) trazo(c, [[-1, -1 + i * 3.6], [10 - i * 2, -1 + i * 3.6]], 1.3, '#54788c'); },
  c => { c.rotate(.5); caja(c, -2.6, -20, 5.2, 28, 2, '#560c20'); caja(c, -2.8, -8, 5.6, 3, 0, '#d9b05c'); c.fillStyle = '#d9b05c'; c.beginPath(); c.moveTo(-2.4, 8); c.lineTo(2.4, 8); c.lineTo(0, 18); c.fill(); },
  c => { for (let i = 0; i < 5; i++) trazo(c, [[0, -2], [-5 + i * 2.5, 20]], 1.8, '#6f8a6b'); trazo(c, [[-4, 7], [4, 7]], 4, '#f4cdd0'); ramillete(c, 0, -5, 14, 7, 3); },
  c => { c.rotate(-.08); caja(c, -11, -15, 22, 29, 2, '#a3203c'); caja(c, -9, -13, 2, 25, 0, '#7a142b'); c.strokeStyle = '#e4bd6a'; c.lineWidth = 1.2; c.beginPath(); c.arc(1, -4, 4.4, 0, TAU); c.stroke(); trazo(c, [[-5, 6], [7, 6]], 1.2, '#e4bd6a'); },
];

/* ---------- Ambiente 2: la iglesia, al atardecer (perspectiva de un punto) ---------- */
const camara = (W, H) => { const f = Math.min(H * .86, W * 1.35), hy = H * .47; return (x, y, z) => [W / 2 + x * f / z, hy + (1.55 - y) * f / z, f / z]; };
const VELAS = [2.6, 3.3, 4.2, 5.5].flatMap(z => [[-.86, z], [.86, z]]);
function nave(c, W, H) {
  const P = camara(W, H), an = W > H ? 2.7 : 1.75, q = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach((a, i) => { const [x, y] = P(...a); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); };
  c.fillStyle = degrade(c, 0, 0, 0, H, '#d9c3b8', '#fbf1e8', '#cbb0a4'); c.fillRect(0, 0, W, H);
  q('#eadcd3', [-an, 0, 8], [-an, 0, 1], [-an, 6, 1], [-an, 6, 8]); q('#eadcd3', [an, 0, 8], [an, 0, 1], [an, 6, 1], [an, 6, 8]);
  // bóveda con nervaduras
  for (let i = 24; i >= 3; i--) { const z = i / 3, [cx, cy, e] = P(0, 3.6, z); if (z < 1.3) continue; c.fillStyle = i % 3 ? tono('#f3e6dc', '#b79a90', i / 34) : tono('#ffffff', '#d3bcb0', i / 40); c.beginPath(); c.arc(cx, cy, an * e, Math.PI, 0); const [, , e2] = P(0, 3.6, z + .36); const [, cy2] = P(0, 3.6, z + .36); c.arc(cx, cy2, an * e2, 0, Math.PI, true); c.fill(); }
  // ábside
  const [ax, ay, ae] = P(0, 0, 8), aw = an * ae, top = P(0, 3.6, 8)[1]; c.fillStyle = degrade(c, 0, top - aw, 0, ay, '#fffaf2', '#ecd9cb'); c.beginPath(); c.moveTo(ax - aw, ay); c.lineTo(ax - aw, top); c.arc(ax, top, aw, Math.PI, 0); c.lineTo(ax + aw, ay); c.fill();
  // piso
  q('#d8c2b6', [-an, 0, 8], [an, 0, 8], [an, 0, .9], [-an, 0, .9]); for (let i = 0; i < 16; i++) { const z = 8 / (1 + i * .5); if (z < 1) break; const a = P(-an, 0, z), b = P(an, 0, z); trazo(c, [a, b], 1, 'rgba(110,50,50,.18)'); }
  q('#7d1a35', [-.5, 0, 7.4], [.5, 0, 7.4], [.5, 0, .9], [-.5, 0, .9]); q('rgba(192,154,82,.8)', [-.5, 0, 7.4], [-.46, 0, 7.4], [-.46, 0, .9], [-.5, 0, .9]); q('rgba(192,154,82,.8)', [.5, 0, 7.4], [.46, 0, 7.4], [.46, 0, .9], [.5, 0, .9]);
  // altar
  const [lx, ly, le] = P(0, 0, 7.2); caja(c, lx - .95 * le, ly - .16 * le, 1.9 * le, .16 * le, 1, '#ffffff'); caja(c, lx - .55 * le, ly - .85 * le, 1.1 * le, .7 * le, 2, '#fffaf4'); caja(c, lx - .6 * le, ly - .9 * le, 1.2 * le, .1 * le, 2, '#c09a52'); for (const d of [-1, 1]) ramillete(c, lx + d * .85 * le, ly - .75 * le, .38 * le, 7, d + 4);
  // columnas, vitrales y bancos, del fondo hacia adelante
  for (const z of [7, 5.7, 4.5, 3.5, 2.7, 2.05]) for (const d of [-1, 1]) {
    const [x, y, e] = P(d * an, 0, z), [, yt] = P(0, 3.6, z), w = .17 * e;
    const [v1, w1, e1] = P(d * an, 1.5, z + .62), [v2, , e2] = P(d * an, 1.5, z + .3), vh = 1.35; c.fillStyle = ['#a63a55', '#e9cf9a', '#d9959f'][Math.round(z * 3) % 3]; c.beginPath(); c.moveTo(v1, w1); c.lineTo(v1, w1 - vh * e1); c.quadraticCurveTo((v1 + v2) / 2, w1 - (vh + .5) * e2, v2, P(0, 1.5 + vh, z + .3)[1]); c.lineTo(v2, P(0, 1.5, z + .3)[1]); c.fill(); c.strokeStyle = '#fff3df'; c.lineWidth = Math.max(1, .025 * e); c.stroke();
    c.fillStyle = degrade(c, x - w, 0, x + w, 0, '#d2bcb0', '#ffffff', '#dfcbc0'); c.fillRect(x - w, yt, w * 2, y - yt); caja(c, x - w * 1.4, yt - w * .4, w * 2.8, w * .7, 2, '#fffaf4'); caja(c, x - w * 1.35, y - w * .7, w * 2.7, w * .7, 2, '#efe0d5');
  }
  for (const z of [6.3, 5.6, 5, 4.35, 3.7, 3.2, 2.75, 2.38, 2.05]) for (const d of [-1, 1]) { const [x, y, e] = P(d * .98, 0, z), w = (an - 1.12) * e, x0 = d > 0 ? x : x - w; caja(c, x0, y - .78 * e, w, .46 * e, 2, tono('#8a5444', '#c98f78', z / 11)); caja(c, x0, y - .83 * e, w, .07 * e, 1, tono('#b67d62', '#e0ae90', z / 11)); caja(c, x - (d > 0 ? 0 : .09 * e), y - .92 * e, .09 * e, .92 * e, 2, tono('#734237', '#b87f68', z / 11)); }
}
function roseton(c, x, y, r, k, t) {
  const v = ['#8f1f3d', '#e0b35a', '#c2506a', '#f6dfc4', '#64102a']; circulo(c, x, y, r * 1.12, '#fdeedd');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { const a = (i + j * .5) * TAU / 12, R = r * (j ? .5 : .95), col = v[(i + j * 2) % 5]; c.fillStyle = tono(tono(col, '#8a6a70', .55), col, k); c.beginPath(); c.moveTo(x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3); c.quadraticCurveTo(x + Math.cos(a - .3) * R, y + Math.sin(a - .3) * R, x + Math.cos(a) * R, y + Math.sin(a) * R); c.quadraticCurveTo(x + Math.cos(a + .3) * R, y + Math.sin(a + .3) * R, x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3); c.fill(); c.strokeStyle = '#fdeedd'; c.lineWidth = Math.max(.8, r * .025); c.stroke(); } circulo(c, x, y, r * .16, tono('#a88a80', '#ffd878', k));
  if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; luz(c, x, y, r * 5.5, '#ffcf8a', .38 * k + Math.sin(t * 2) * .02); c.restore(); }
}
function vela(c, x, y, e, prendida, t, i) {
  trazo(c, [[x, y], [x, y - .78 * e]], .035 * e, '#c09a52'); elipse(c, x, y, .11 * e, .03 * e, '#a88040'); elipse(c, x, y - .78 * e, .09 * e, .03 * e, '#d9b76c'); caja(c, x - .035 * e, y - 1.04 * e, .07 * e, .26 * e, 2, '#fffaf2');
  if (prendida > 0) { for (let j = 0; j < 4; j++) flor(c, x + (j - 1.5) * .075 * e, y - (.68 + (j % 2) * .06) * e, .085 * e * suave(prendida), j % 3, PETALOS[(j + i) % 5], j); llama(c, x, y - 1.06 * e, .13 * e * prendida, t + i); }
}
function llama(c, x, y, h, t) { c.save(); c.globalCompositeOperation = 'lighter'; luz(c, x, y - h * .5, h * 4.5, '#ffb45a', .2 + Math.sin(t * 9) * .03); c.restore(); const m = Math.sin(t * 7) * h * .1; c.fillStyle = '#ff9d3c'; c.beginPath(); c.moveTo(x + m, y - h * 1.3); c.bezierCurveTo(x + h * .5, y - h * .4, x + h * .34, y, x, y); c.bezierCurveTo(x - h * .34, y, x - h * .5, y - h * .4, x + m, y - h * 1.3); c.fill(); elipse(c, x, y - h * .3, h * .16, h * .32, '#fff4c4'); }

/* ---------- Ambiente 3: el jardín del salón, de noche ---------- */
function jardin(c, W, H) {
  const g = H * .56, u = limitar(Math.min(W / 700, H / 760), .56, 1.25); c.fillStyle = degrade(c, 0, 0, 0, g, '#22060f', '#5c1029', '#c9808a'); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) circulo(c, azar(i) * W, azar(i + 300) * g * .75, .5 + azar(i + 40) * 1.1, `rgba(255,246,225,${.3 + azar(i + 8) * .6})`); luz(c, W * .82, H * .2, 130 * u, '#fff1d0', .5); circulo(c, W * .82, H * .2, 26 * u, '#fff6df');
  for (let i = 0; i < 26; i++) { const x = W * i / 25, r = (34 + azar(i) * 40) * u; circulo(c, x, g - r * .7, r, '#320a18'); }
  // estancia iluminada
  c.save(); c.translate(W / 2, g + 6); const e = Math.min(W / 250, 2.7 * u); c.scale(e, e); luz(c, 0, -35, 170, '#ffc56b', .5); EDIFICIO[2](c, pincel(c, true)); c.restore();
  c.fillStyle = degrade(c, 0, g, 0, H, '#43101f', '#260812'); c.fillRect(0, g, W, H - g); for (let i = 0; i < 260; i++) { const y = g + azar(i) * (H - g), x = azar(i + 70) * W, h = 4 + (y - g) / (H - g) * 14; trazo(c, [[x, y], [x + 2, y - h]], 1.2, 'rgba(255,220,220,.06)'); }
  // pista
  const py = H * .7, pr = Math.min(W * .47, 440); elipse(c, W / 2, py + 7, pr, pr * .3, '#4a0a1c'); elipse(c, W / 2, py, pr, pr * .3, '#f6e9e2'); c.save(); c.beginPath(); c.ellipse(W / 2, py, pr, pr * .3, 0, 0, TAU); c.clip(); for (let i = -14; i < 15; i++) trazo(c, [[W / 2 + i * pr * .07, py - pr * .3], [W / 2 + i * pr * .13, py + pr * .3]], 1.2, 'rgba(110,50,50,.3)'); luz(c, W / 2, py, pr * .8, '#ffe2ae', .8); c.restore();
  for (const d of [-1, 1]) { const x = W / 2 + d * Math.min(W * .47, 520 * u); trazo(c, [[x, H * .74], [x + d * 6, H * .42], [x - d * 10, H * .22]], 13 * u, '#2a0a14'); for (let i = 0; i < 30; i++) circulo(c, x + (azar(i + d) - .5) * 190 * u, H * .23 + (azar(i + 60 + d) - .5) * 170 * u, (14 + azar(i + 9) * 18) * u, alfa(['#5a1a2c', '#6d2436', '#43101f'][i % 3], .92)); }
}
function guirnaldas(c, W, H, k, t) {
  const n = 5, m = Math.round(W / 38); c.save(); for (let f = 0; f < n; f++) { const on = limitar(k * n - f), y0 = H * (.2 + f * .022), cae = H * (.05 + f * .028); c.strokeStyle = 'rgba(20,12,35,.75)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= m; i++) { const q = i / m; c.lineTo(q * W, y0 + Math.sin(q * Math.PI * (1 + f % 3)) * cae * (f % 2 ? -.6 : 1)); } c.stroke(); for (let i = 0; i <= m; i++) { const q = i / m, x = q * W, y = y0 + Math.sin(q * Math.PI * (1 + f % 3)) * cae * (f % 2 ? -.6 : 1) + 4; if (on > 0) { c.globalAlpha = on * (.55 + Math.sin(t * 2 + i * 1.7 + f) * .15); luz(c, x, y, 13, '#ffce7a', .9); c.globalAlpha = 1; } circulo(c, x, y, 2.5, on > .5 ? '#fff3c9' : '#7a4a56'); } } c.restore();
}
