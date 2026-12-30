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
  const cas = est === 'casual', tela = est === 'invitado' ? L.color : cas ? (ve ? '#9a2f4c' : '#efe6d8') : ve ? (est === 'boda' ? '#fffdfa' : '#fdf1ea') : (est === 'boda' ? '#322a45' : '#b8a290');
  const som = tono(tela, ve && est !== 'invitado' && !cas ? '#b98a98' : '#2a1226', ve ? .34 : .3), cl = tono(tela, '#ffffff', ve ? .3 : .12);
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
    const largo = est !== 'civil' && !cas, by = largo ? -1 : -40;
    if (!largo) for (const d of [-1, 1]) { const fx = d * 5 + an * d * 9; miembro(c, [[d * 4, -50], [d * 4.4 + an * d * 4, -26], [fx, -4]], [8, 7, 4], L.piel); c.fillStyle = '#b98a72'; c.beginPath(); c.moveTo(fx - 4, -5); c.lineTo(fx + 8, 0); c.lineTo(fx - 3, 0); c.fill(); }
    const a = largo ? 33 : 21, v = mec * 2.5 - an * 3; c.fillStyle = degrade(c, -a, 0, a, 0, som, cl, tela, som); c.beginPath(); c.moveTo(-7.5, -99); c.bezierCurveTo(-13, -84, -17, -50, -a + v - (est === 'boda' ? 8 : 0), by); c.quadraticCurveTo(0, by + 6, a + v, by); c.bezierCurveTo(17, -50, 13, -84, 7.5, -99); c.fill();
    c.strokeStyle = alfa(som, .75); c.lineWidth = .9; for (let i = 0; i < 6; i++) { const q = -5 + i * 2; c.beginPath(); c.moveTo(q, -95); c.quadraticCurveTo(q * 1.8, -50, q * a / 6.4 + v, by + 1); c.stroke(); }
    if (est !== 'invitado') for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const q = (i / 14 * 2 - 1); circulo(c, q * a * (.93 - r * .07) + v, by - 3 - r * 5 - Math.abs(q) * .5, .9, alfa('#ffffff', .95)); }
    c.fillStyle = degrade(c, -13, 0, 13, 0, som, cl, tela, som); c.beginPath(); if (esp) { c.moveTo(-12, -126); c.quadraticCurveTo(0, -104, 12, -126); } else { c.moveTo(-11, -125); c.quadraticCurveTo(-5, -121, 0, -117); c.quadraticCurveTo(5, -121, 11, -125); } c.bezierCurveTo(12, -112, 8, -106, 7.6, -97); c.lineTo(-7.6, -97); c.bezierCurveTo(-8, -106, -12, -112, -11, -125); c.fill();
    c.save(); c.globalCompositeOperation = 'destination-over'; c.restore(); c.fillStyle = L.piel; c.beginPath(); if (esp) { c.moveTo(-12, -128); c.quadraticCurveTo(0, -134, 12, -128); c.lineTo(11.5, -125); c.quadraticCurveTo(0, -103, -11.5, -125); } else { c.moveTo(-12, -128); c.quadraticCurveTo(0, -133, 12, -128); c.lineTo(11, -124.5); c.quadraticCurveTo(5, -120.5, 0, -116.5); c.quadraticCurveTo(-5, -120.5, -11, -124.5); } c.fill();
    trazo(c, [[-7.4, -98], [7.4, -98]], 2, est === 'boda' ? '#e5b9bd' : som); if (esp) for (let i = 0; i < 6; i++) circulo(c, 0, -111 + i * 5, .9, '#d9a8b0');
  } else {
    const jean = cas ? '#4f6785' : tela, jeanS = cas ? '#3b4f69' : som; for (const d of [-1, 1]) { const fx = d * 6 + an * d * 9; miembro(c, [[d * 5.5, -86], [d * 6 + an * d * 5, -43], [fx, -5]], [14, 10.5, 8], d < 0 ? jeanS : tono(jean, jeanS, .4)); c.fillStyle = est === 'civil' ? '#6b4436' : '#1c1426'; c.beginPath(); c.ellipse(fx + 2.5, -2, 7.5, 3, 0, 0, TAU); c.fill(); }
    c.fillStyle = degrade(c, -17, 0, 17, 0, som, tela, cl, som); c.beginPath(); c.moveTo(-6, -133); c.quadraticCurveTo(-17, -130, -17.5, -122); c.bezierCurveTo(-15, -106, -12, -100, -14.5, -78); c.quadraticCurveTo(0, -74, 14.5, -78); c.bezierCurveTo(12, -100, 15, -106, 17.5, -122); c.quadraticCurveTo(17, -130, 6, -133); c.fill();
    if (cas) { trazo(c, [[-6, -132], [1, -128.5], [7, -132]], 2.6, som); for (let i = 0; i < 3; i++) trazo(c, [[-13 + i * .6, -117 + i * 5], [13 - i * .6, -117 + i * 5]], 1.5, alfa('#7d1a35', .75)); }
    else if (!esp) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-5, -133); c.lineTo(1.5, -104); c.lineTo(7, -133); c.fill(); c.fillStyle = cl; c.strokeStyle = som; c.lineWidth = .8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(1 + d * 5, -133.5); c.lineTo(1 + d * 9.5, -122); c.lineTo(1 + d * 6.4, -120); c.lineTo(1.5, -103); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = est === 'boda' ? '#7d1a35' : '#8d5a4a'; c.beginPath(); c.moveTo(1, -129); c.lineTo(-4, -132); c.lineTo(-4, -126); c.closePath(); c.moveTo(1, -129); c.lineTo(6, -132); c.lineTo(6, -126); c.fill(); flor(c, -9.5, -119, 3.6, 0, PETALOS[1]); circulo(c, 1.5, -97, .9, som); circulo(c, 1.5, -90, .9, som); }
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
  o.tocado?.(c); c.restore();
  if (esp && L.pelo === 'largo') mechon(); if (esp && velo) dibVelo();
  if (velo) { for (let i = 0; i < 5; i++) flor(c, -7 + i * 3.8, -156 - Math.sin(i / 4 * Math.PI) * 2.4, 2.5, 0, PETALOS[i % 3]); }
  o.extra?.(c); c.restore();
}
/* Perrito: mira a la derecha, unas 50 unidades de alto. o: x, y, s, dir, t, paso, gorro */
function perrito(c, P, o) {
  const t = o.t || 0, and = o.paso != null, col = P.color, osc = tono(col, '#4a2418', .38), cl = tono(col, '#ffffff', .25), cola = Math.sin(t * (o.gorro ? 13 : 8)) * .3;
  c.save(); c.translate(o.x, o.y); c.scale(o.s * (o.dir || 1), o.s); elipse(c, 0, 1, 20, 3, 'rgba(58,26,42,.2)');
  c.translate(0, and ? -Math.abs(Math.sin(o.paso)) * 1.5 : 0); let hx, hy;
  c.save(); c.translate(and ? -16 : -12, and ? -21 : -7); c.rotate(cola); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-11, -3, -11, -14); c.stroke(); c.strokeStyle = P.pecho; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-11.2, -11); c.lineTo(-11, -15); c.stroke(); c.restore();
  if (and) {
    const a = Math.sin(o.paso) * 5; for (const [x, k, q] of [[-11, -1, osc], [10, 1, osc], [-13, 1, col], [12, -1, col]]) { trazo(c, [[x, -15], [x + a * k, -2]], 5, q); elipse(c, x + a * k + 1.4, -1.6, 3.4, 2, P.pecho); }
    c.fillStyle = degrade(c, 0, -30, 0, -9, cl, col, osc); c.beginPath(); c.roundRect(-18, -28, 35, 17, 8.5); c.fill(); elipse(c, 13, -20, 5, 7, P.pecho); hx = 18; hy = -37;
  } else {
    elipse(c, -6, -9, 11, 9, osc); c.fillStyle = degrade(c, -12, -32, 10, 0, cl, col, osc); c.beginPath(); c.moveTo(2, -33); c.bezierCurveTo(-9, -29, -17, -14, -14, -1); c.lineTo(8, -1); c.bezierCurveTo(13, -12, 13, -25, 9, -33); c.fill();
    elipse(c, 7, -20, 4.6, 8.5, P.pecho); trazo(c, [[3, -15], [3.5, -2]], 5, col); trazo(c, [[9, -15], [9.6, -2]], 5, cl); for (const x of [5, 11]) elipse(c, x, -1.6, 3.6, 2.1, P.pecho); elipse(c, -7, -1.6, 5, 2.1, P.pecho); hx = 7; hy = -41;
  }
  trazo(c, [[hx - 6, hy + 9], [hx + 3, hy + 11]], 3, '#7d1a35'); circulo(c, hx + 1, hy + 13, 1.7, '#d9b25f');
  c.save(); c.translate(hx, hy); c.rotate(Math.sin(t * 1.4) * .07); elipse(c, 0, 0, 10, 9.4, col); elipse(c, 1.5, -5, 6, 3.4, cl); elipse(c, 7, 3, 6.6, 4.8, P.pecho); c.fillStyle = P.pecho; c.beginPath(); c.moveTo(3, 2); c.quadraticCurveTo(2, -6, 4.4, -9); c.quadraticCurveTo(7, -5, 8, 1); c.fill();
  elipse(c, 12.4, .8, 2.3, 1.8, '#33191c'); circulo(c, 2.6, -1.6, 1.6, '#33191c'); circulo(c, 3.1, -2.1, .5, '#fff'); circulo(c, 8.2, -2, 1.3, '#33191c'); c.strokeStyle = '#5a2a2c'; c.lineWidth = .9; c.beginPath(); c.arc(9.4, 3.4, 2.6, .2, 2.5); c.stroke(); elipse(c, 9.4, 7.2, 1.7, 2.6, '#e08a94');
  c.save(); c.translate(-5, -6); c.rotate(.25 + (and ? Math.sin(o.paso * 2) * .12 : 0)); elipse(c, -1, 7, 4.2, 8.6, osc); c.restore();
  if (o.gorro) { c.fillStyle = degrade(c, -6, -20, 7, -10, '#7d1a35', '#b23a5c'); c.beginPath(); c.moveTo(-6, -8); c.lineTo(1, -26); c.lineTo(7, -8.4); c.fill(); for (const [x, y] of [[0, -12], [3, -15], [0, -19]]) circulo(c, x, y, 1, '#f3d58a'); circulo(c, 1, -26, 2.8, '#d9b25f'); }
  c.restore(); c.restore();
}

/* ---------- Lo que muestran los novios en cada lugar (g: 0 a 1) ---------- */
const FIESTA = ['#d9b25f', '#b23a5c', '#2f8f86', '#f0a9b4', '#7d1a35'];
function libreta(c, x, y, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); caja(c, -16, -21, 34, 44, 2.5, '#fffaf2'); c.strokeStyle = '#d9c4b4'; c.lineWidth = .7; for (const k of [0, 1.4]) { c.beginPath(); c.moveTo(16.6 - k, -18); c.lineTo(16.6 - k, 21); c.stroke(); }
  caja(c, -18, -23, 34, 44, 2.5, degrade(c, -18, -23, 16, 21, '#a02645', '#7d1a35', '#5a0f22')); caja(c, -18, -23, 4, 44, 2, 'rgba(40,5,15,.35)'); c.strokeStyle = '#e6c57c'; c.lineWidth = .9; c.strokeRect(-11.5, -19.5, 24, 37);
  c.lineWidth = 1.7; for (const d of [-3.6, 3.6]) { c.beginPath(); c.arc(.5 + d, 5, 5.6, 0, TAU); c.stroke(); } c.fillStyle = '#f3dca0'; c.textAlign = 'center'; c.font = '700 5.2px "EB Garamond",serif'; c.fillText('LIBRETA', .5, -10.5); c.font = '600 3.8px "EB Garamond",serif'; c.fillText('de matrimonio', .5, -5.2); c.restore();
}
function cola(c, t, g) { // cola del vestido, con puntilla
  const m = Math.sin(t * 1.1) * 2, L = 34 + 44 * g; c.fillStyle = degrade(c, -L, 0, 0, 0, '#ffffff', '#fbeff0', '#e9cfd5'); c.strokeStyle = '#d8b3bb'; c.lineWidth = .8; c.beginPath(); c.moveTo(-5, -92); c.bezierCurveTo(-18, -50, -30, -20, -L + m, -4);
  for (let i = 0; i < 9; i++) { const a = mezcla(-L + m, 14, i / 9), b = mezcla(-L + m, 14, (i + 1) / 9); c.quadraticCurveTo((a + b) / 2, 11, b, 5 - (i === 8 ? 3 : 0)); } c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(200,150,163,.45)'; c.beginPath(); c.moveTo(-7, -80); c.quadraticCurveTo(-18 - i * 2, -34, mezcla(-L + 6, -8, i / 5) + m, 1); c.stroke(); } for (let i = 0; i < 8; i++) flor(c, mezcla(-L + 7, -4, i / 8) + m, -1 - i % 2 * 4, 2.1, 0, '#ffffff');
}
function maraca(c, x, y, giro, col) { c.save(); c.translate(x, y); c.rotate(giro); trazo(c, [[0, 5], [0, -8]], 2.6, '#8a5a3c'); elipse(c, 0, -15, 6.6, 8.6, col); c.strokeStyle = '#fff4d6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6.2, -13); c.quadraticCurveTo(0, -10, 6.2, -13); c.moveTo(-6, -17.5); c.quadraticCurveTo(0, -14.5, 6, -17.5); c.stroke(); c.restore(); }
function collar(c) { for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1; circulo(c, q * 11, -106 - q * q * 23, 3.2, FIESTA[i % 4]); circulo(c, q * 11, -106 - q * q * 23, 1, '#fff6dd'); } }
function plumas(c) { for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1; c.save(); c.translate(q * 6, -8 + Math.abs(q) * 2); c.rotate(q * 1.15); const l = 15 - Math.abs(q) * 3; elipse(c, 0, -l, 4, l, FIESTA[i % 4]); trazo(c, [[0, 0], [0, -l * 1.7]], .7, 'rgba(255,250,235,.8)'); c.restore(); } c.strokeStyle = '#d9b25f'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-8.6, -4); c.quadraticCurveTo(0, -11, 9, -4.6); c.stroke(); circulo(c, 1, -8, 2.3, '#b23a5c'); }
function galera(c) { c.fillStyle = degrade(c, -9, 0, 11, 0, '#1f6f68', '#3aa89d', '#1f6f68'); c.beginPath(); c.moveTo(-8, -8); c.lineTo(-10, -27); c.quadraticCurveTo(1, -31, 12, -27); c.lineTo(10, -8); c.fill(); c.fillStyle = '#d9b25f'; c.beginPath(); c.moveTo(-8.2, -9); c.lineTo(-8.8, -14.5); c.quadraticCurveTo(1, -12, 10.8, -14.5); c.lineTo(10.2, -9); c.fill(); elipse(c, 1, -7.6, 15.5, 3.2, '#2f8f86'); }
function anteojos(c) { for (const x of [-2, 5.4]) { circulo(c, x, -.6, 3.3, '#d9b25f'); circulo(c, x, -.6, 2.3, '#5a0f22'); } trazo(c, [[1, -.6], [2.4, -.6]], 1, '#d9b25f'); }
/* i: 0 civil, 1 iglesia, 2 salón */
function novios(c, nov, i, g, o) {
  const { x, y, s, t, dir, paso } = o, quieto = paso == null, act = quieto && g > .01, sep = mezcla(19, [31, 27, 29][i], act ? g : 0), est = o.estilo, baile = act && i === 2 ? g : 0;
  const base = [k => ({ manoA: (dir > 0) === !!k ? [-20, -80] : undefined, manoF: (dir > 0) === !k ? [18, -80] : undefined, dir }), k => ({ manoA: (dir > 0) === !!k ? [-20, -80] : undefined, manoF: (dir > 0) === !k ? [18, -80] : undefined, dir })];
  const va = (a, b) => [mezcla(a[0], b[0], g), mezcla(a[1], b[1], g)], A0 = [-18, -78], F0 = [18, -80];
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [0, 1]) {
    const L = nov[k], ve = L.ropa === 'vestido', lado = k ? 1 : -1, golpe = Math.sin(t * 7 + k * 1.6);
    const f = { x: lado * sep, y: k, s: 1, t, k, estilo: est, paso: quieto ? null : paso + k, sinVelo: i === 2 && g > .3 && quieto };
    if (!act) Object.assign(f, base[k](k));
    else {
      f.dir = -lado;
      if (i === 0) Object.assign(f, { manoF: va(F0, [sep - 15, -154]), manoA: A0 });
      if (i === 1 && ve) { Object.assign(f, { manoF: va(F0, [21, -75 + Math.sin(t * 1.6) * 3]), manoA: va(A0, [-22, -75 - Math.sin(t * 1.6) * 3]), inclina: Math.sin(t * 1.6) * .035 * g }); }
      if (i === 1 && !ve) Object.assign(f, { manoF: va(F0, [33, -101 + Math.sin(t * 1.6) * 2]), manoA: A0, cabeza: .1 * g });
      if (i === 2) { Object.assign(f, { y: k - Math.abs(Math.sin(t * 3.5 + k)) * 6 * baile, inclina: Math.sin(t * 3.5 + k * 2) * .06 * baile, manoA: va(A0, [-30, -160 + golpe * 4]), manoF: va(F0, k ? [24, -112 - golpe * 5] : [22, -118 + golpe * 5]) }); if (g > .3) { f.tocado = ve ? plumas : q => { galera(q); anteojos(q); }; f.extra = q => { collar(q); maraca(q, f.manoA[0], f.manoA[1], -.35 + golpe * .22, FIESTA[k ? 0 : 1]); }; } }
    }
    if (act && i === 1 && ve) { c.save(); c.translate(f.x, f.y); c.scale(f.dir, 1); cola(c, t, g); c.restore(); }
    figura(c, L, f);
    if (act && i === 0 && ve) { c.save(); c.globalAlpha = g; ramillete(c, f.x - f.dir * 19, -76, 11, 7, 3); c.restore(); }
  }
  if (act && i === 0) { c.save(); c.globalAlpha = limitar(g * 1.6); libreta(c, 0, mezcla(-120, -170, g), Math.sin(t * 1.8) * .07); c.restore(); }
  if (act && i === 1) for (let j = 0; j < 9; j++) { const b = Math.max(0, Math.sin(t * 2.2 + j * 2.1)) * g, a = -sep - 34 + azar(j + 3) * 62, d = -8 - azar(j + 20) * 108, r = 4.5 * b; c.fillStyle = `rgba(214,170,84,${b})`; c.beginPath(); for (let q = 0; q < 8; q++) { const h = q * TAU / 8, u = q % 2 ? r * .25 : r; c.lineTo(a + Math.cos(h) * u, d + Math.sin(h) * u); } c.fill(); }
  c.restore();
}
/* Vals: los dos abrazados, girando apenas */
function vals(c, nov, x, y, s, t, estilo = 'boda') {
  const g = Math.sin(t * 1.1), d = Math.abs(Math.cos(t * 1.1)) * -3; c.save(); c.translate(x + g * 10 * s, y + d * s); c.rotate(g * .035);
  const orden = nov[0].ropa === 'traje' ? [0, 1] : [1, 0];
  for (const i of orden) { const dir = i ? -1 : 1, tr = nov[i].ropa === 'traje'; figura(c, nov[i], { x: -dir * 12 * s, y: 0, s, dir, t, k: i, estilo, manoA: [i ? -4 : -14, -100], manoF: tr ? [23, -107] : [24, -130], cabeza: .16, inclina: .03 }); }
  c.restore();
}

/* Foto casual de los tres, estilo Polaroid (400 x 350). img: foto real opcional */
function polaroid(c, nov, P, img, pie) {
  caja(c, 0, 0, 400, 350, 5, '#fffdfb'); c.strokeStyle = 'rgba(90,30,50,.14)'; c.lineWidth = 1; c.stroke();
  c.save(); c.translate(18, 18); c.beginPath(); c.rect(0, 0, 364, 272); c.clip();
  if (img) { const k = Math.max(364 / img.width, 272 / img.height); c.drawImage(img, 182 - img.width * k / 2, (272 - img.height * k) * .35, img.width * k, img.height * k); }
  else {
    c.fillStyle = degrade(c, 0, 0, 0, 200, '#cfe6ee', '#fdf0dc', '#fbe0c0'); c.fillRect(0, 0, 364, 272); luz(c, 300, 50, 170, '#fff0b8', .95);
    for (let i = 0; i < 60; i++) { const x = azar(i) * 400 - 18, y = 70 + azar(i + 80) * 90 + Math.abs(x - 182) * -.22; luz(c, x, y, 34 + azar(i + 9) * 26, ['#7f9b74', '#9db389', '#5f8064', '#c4c894'][i % 4], .8); }
    c.fillStyle = degrade(c, 0, 165, 0, 272, '#b9c78e', '#86a069'); c.beginPath(); c.moveTo(0, 176); c.quadraticCurveTo(180, 156, 364, 180); c.lineTo(364, 272); c.lineTo(0, 272); c.fill();
    for (let i = 0; i < 130; i++) { const x = azar(i + 200) * 364, y = 182 + azar(i + 300) * 90; trazo(c, [[x, y], [x + 2, y - 6]], 1, i % 3 ? 'rgba(80,110,66,.5)' : 'rgba(225,232,170,.7)'); if (i % 9 === 0) flor(c, x, y - 7, 3, 0, PETALOS[i % 5]); }
    const s = 1.62; figura(c, nov[1], { x: 212, y: 306, s, dir: -1, t: .6, k: 1, estilo: 'casual', manoA: [-19, -80], manoF: [24, -109], cabeza: .13, inclina: .02 }); figura(c, nov[0], { x: 160, y: 307, s, dir: 1, t: .6, estilo: 'casual', manoA: [-18, -80], manoF: [25, -106], cabeza: .15, inclina: .03 });
    if (P) perrito(c, P, { x: 184, y: 268, s: 2.05, t: .5 });
    for (let i = 0; i < 7; i++) luz(c, azar(i + 40) * 364, azar(i + 50) * 150, 12 + azar(i) * 12, '#fff6d2', .55); c.fillStyle = degrade(c, 0, 0, 364, 272, 'rgba(255,214,150,.2)', 'rgba(255,255,255,0)', 'rgba(125,26,53,.1)'); c.fillRect(0, 0, 364, 272);
  }
  c.restore(); c.fillStyle = '#6e1029'; c.textAlign = 'center'; c.font = '30px "Pinyon Script",cursive'; c.fillText(pie, 200, 326, 360);
}

/* ---------- Cielo según la hora: [hora, arriba, abajo, noche] ---------- */
const CIELOS = [[0, '#2c2552', '#8d7aa8', 1], [5, '#3d3263', '#a78bb0', .9], [6.5, '#e6a9b8', '#fde4d2', 0], [9, '#bfe0f1', '#f8fcfe', 0], [15, '#b4daf0', '#fbfaf4', 0], [17.5, '#f5bd86', '#fdeadb', 0], [19.5, '#c06f92', '#f8c3a2', .15], [20.5, '#372c60', '#a585ab', 1], [24, '#2c2552', '#8d7aa8', 1]];
function cielo(c, w, h, y0, hr, a, t, libre = w) {
  if (a < .01) return; hr = (hr % 24 + 24) % 24; const i = Math.max(1, CIELOS.findIndex(q => q[0] >= hr)), A = CIELOS[i - 1], B = CIELOS[i], k = limitar((hr - A[0]) / (B[0] - A[0])), n = mezcla(A[3], B[3], k);
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'multiply'; const p = tono(A[1], B[1], k), q = tono(A[2], B[2], k); c.fillStyle = degrade(c, 0, 0, 0, h, p, tono(p, q, .7), q); c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  const f = limitar((hr - 6) / 14), sol = limitar((hr - 5.5) * 2) * limitar((20 - hr) * 2); // el sol cruza de izquierda a derecha y baja a la tarde
  if (sol > .01) { const x = libre * mezcla(.1, .9, f), y = y0 + 34 + (1 - Math.sin(f * Math.PI)) * 50, col = tono('#ffe9a8', '#ffb25e', limitar((hr - 14) / 5)); c.globalAlpha = a * sol; luz(c, x, y, 95, col, .75); circulo(c, x, y, 17, tono(col, '#ffffff', .35)); }
  if (n > .01) { for (let j = 0; j < 46; j++) { c.globalAlpha = a * n * (.35 + .65 * Math.abs(Math.sin(t * .8 + j * 1.7))); circulo(c, azar(j) * w, azar(j + 60) ** 1.4 * h * .55, .7 + azar(j + 9) * 1.1, '#fff6dc'); } c.globalAlpha = a * n; const x = libre * .84, y = y0 + 40; luz(c, x, y, 70, '#fff0c4', .5); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, y, 17, .9, .9 + Math.PI); c.bezierCurveTo(x - 12, y - 6, x + 1, y - 9 + 20, x + Math.cos(.9) * 17, y + Math.sin(.9) * 17); c.fill(); }
  c.restore();
}

/* ---------- Mapa: tinta fina, y la misma lámina con aguadas de acuarela ---------- */
const VIA = ['M268 1128 C 228 1052 264 982 360 976', 'M360 976 C 540 970 560 802 720 796', 'M720 796 C 900 788 900 652 700 641 C 560 634 500 622 400 616'];
const RIO = 'M1230 560 C 1000 600 1010 800 930 900 C 860 990 640 960 560 1070 C 500 1150 520 1240 480 1330';
const PARADA = [[360, 976], [720, 796], [400, 616]];
const TINTA = a => `rgba(110,16,41,${a})`;
const puntosDe = (d, n) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(); return Array.from({ length: n + 1 }, (_, i) => { const q = e.getPointAtLength(L * i / n); return [q.x, q.y]; }); };
function pincel(c, color) {
  const linea = (w = .8, a = 1) => { c.strokeStyle = TINTA((color ? .62 : .46) * a); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const f = (col, fn, w = .8) => { c.beginPath(); fn(c); c.fillStyle = color ? col : '#ffffff'; c.fill(); if (w) linea(w); };
  const l = (fn, w = .7, a = 1) => { c.beginPath(); fn(c); linea(w, a); };
  const seg = (a, b, x, y, w = .6, al = .7) => l(q => { q.moveTo(a, b); q.lineTo(x, y); }, w, al);
  return { f, l, seg, r: (col, x, y, w, h, g) => f(col, q => q.rect(x, y, w, h), g), poli: (col, ...p) => f(col, q => { p.forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); q.closePath(); }), arco: (col, x, y, w, h, g) => f(col, q => { q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y - h + w / 2); q.arc(x, y - h + w / 2, w / 2, Math.PI, 0); q.lineTo(x + w / 2, y); q.closePath(); }, g) };
}
const EDIFICIO = [
  (c, p) => { // Civil: frente de columnas
    for (let i = 0; i < 4; i++) p.r('#f7f0ea', -78 - i * 6, -8 + i * 4, 156 + i * 12, 4, .6);
    p.r('#fbf6f2', -76, -82, 152, 74); for (let i = 0; i < 5; i++) p.seg(-76, -68 + i * 13, 76, -68 + i * 13, .4, .3);
    for (const x of [-52, -26, 26, 52]) { p.arco('#dfe5e8', x, -18, 11, 34, .6); p.seg(x, -50, x, -18, .4); p.seg(x - 5, -34, x + 5, -34, .4); }
    p.arco('#7d1a35', 0, -8, 18, 48); p.arco('#8f2a45', 0, -8, 13, 42, .4); p.seg(0, -49, 0, -8, .5);
    for (let i = 0; i < 6; i++) { const x = -65 + i * 26; p.r('#ffffff', x - 4, -78, 8, 68, .7); for (const d of [-1.6, 0, 1.6]) p.seg(x + d, -74, x + d, -14, .35, .6); p.r('#f7f0ea', x - 6, -81, 12, 3.5, .6); p.r('#f7f0ea', x - 6, -12, 12, 4, .6); }
    p.r('#fffaf6', -84, -90, 168, 8); for (let i = 0; i < 27; i++) p.seg(-80 + i * 6.2, -88, -80 + i * 6.2, -84, .5); p.poli('#fffdfb', [-86, -90], [0, -122], [86, -90]); p.poli('#f8eeea', [-68, -92], [0, -116], [68, -92]);
    p.f('#d9b878', q => q.arc(0, -101, 6.5, 0, TAU), .6); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) p.l(q => q.ellipse(d * (11 + i * 6), -97 + i * 1.1, 3, 1.3, d * .5, 0, TAU), .4);
    p.seg(0, -122, 0, -166, .9, 1); p.f('#c4dcea', q => { q.moveTo(0, -165); q.quadraticCurveTo(12, -170, 26, -164); q.lineTo(26, -147); q.quadraticCurveTo(12, -153, 0, -148); q.closePath(); }, .6); p.f('#ffffff', q => { q.moveTo(0, -159.5); q.quadraticCurveTo(12, -164.5, 26, -158.5); q.lineTo(26, -153); q.quadraticCurveTo(12, -159, 0, -153.8); q.closePath(); }, .3); },
  (c, p) => { // Iglesia: capilla con campanario
    p.r('#fdf9f6', -62, -68, 104, 68); for (let i = 0; i < 26; i++) { const x = -58 + azar(i) * 94, y = -62 + azar(i + 30) * 56; p.seg(x, y, x + 7, y, .35, .4); }
    p.poli('#8f2a45', [-70, -66], [-52, -104], [34, -104], [48, -66]); for (let i = 0; i < 6; i++) p.seg(-67 + i * 3, -72 - i * 6, 46 - i * 2.2, -72 - i * 6, .4, .55); for (let i = 0; i < 17; i++) p.seg(-64 + i * 6.6, -66, -49 + i * 5.2, -104, .3, .4);
    for (const [x, col] of [[-44, '#d9a1ac'], [-18, '#ecd6a6'], [8, '#d9a1ac']]) { p.f(col, q => { q.moveTo(x - 6, -16); q.lineTo(x - 6, -40); q.quadraticCurveTo(x - 5, -49, x, -54); q.quadraticCurveTo(x + 5, -49, x + 6, -40); q.lineTo(x + 6, -16); q.closePath(); }, .7); p.seg(x, -53, x, -16, .4); p.seg(x - 6, -36, x + 6, -36, .4); p.seg(x - 6, -26, x + 6, -26, .4); }
    p.r('#ffffff', 28, -126, 42, 126); for (const y of [-126, -84, -78, -46]) p.seg(26, y, 72, y, .7, .9); for (let i = 0; i < 9; i++) for (const x of [28, 64]) p.r('#f3e8e2', x, -10 - i * 13, 6, 6, .35);
    p.poli('#7d1a35', [23, -126], [49, -192], [75, -126]); for (let i = 1; i < 6; i++) p.seg(23 + i * 4.4, -126 - i * 11, 75 - i * 4.4, -126 - i * 11, .4, .5); p.seg(49, -192, 40, -126, .35, .5); p.seg(49, -192, 58, -126, .35, .5);
    p.seg(49, -192, 49, -214, 1.1, 1); p.seg(43, -207, 55, -207, 1.1, 1); p.f('#d9b878', q => q.arc(49, -193, 2.2, 0, TAU), .5);
    p.arco('#4a2a34', 49, -92, 14, 26, .6); p.f('#d9b878', q => { q.moveTo(44.5, -96); q.quadraticCurveTo(46, -108, 49, -108); q.quadraticCurveTo(52, -108, 53.5, -96); q.closePath(); }, .5);
    p.f('#f3dcc4', q => q.arc(49, -63, 9, 0, TAU), .7); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.l(q => q.ellipse(49 + Math.cos(a) * 5, -63 + Math.sin(a) * 5, 3.4, 1.5, a, 0, TAU), .4); }
    p.arco('#6b3a35', 49, 0, 19, 38); p.seg(49, -37, 49, 0, .5); p.arco('#ffffff00', 49, 0, 24, 43, .5); },
  (c, p) => { // Salón: estancia con galería y glicinas
    p.r('#fdf8f4', -106, -66, 212, 66); p.poli('#8f2a45', [-116, -64], [-94, -98], [94, -98], [116, -64]); for (let i = 0; i < 5; i++) p.seg(-112 + i * 4, -70 - i * 6, 112 - i * 4, -70 - i * 6, .4, .5); for (let i = 0; i < 38; i++) p.seg(-111 + i * 6, -64, -91 + i * 4.92, -98, .3, .38);
    p.r('#ffffff', -30, -122, 60, 56); p.poli('#7d1a35', [-37, -120], [0, -150], [37, -120]); for (let i = 1; i < 5; i++) p.seg(-37 + i * 7.4, -120 - i * 6, 37 - i * 7.4, -120 - i * 6, .4, .5); p.arco('#f3dca4', 0, -78, 17, 30); p.seg(0, -107, 0, -78, .4); p.r('#ffffff', -15, -78, 30, 5, .5); for (let i = 0; i < 9; i++) p.seg(-13 + i * 3.3, -78, -13 + i * 3.3, -73, .4);
    for (const x of [-72, 72]) { p.r('#ffffff', x - 5, -108, 10, 16, .6); p.r('#f3e8e2', x - 6.5, -111, 13, 3, .5); }
    for (let i = 0; i < 7; i++) { const x = -87 + i * 29; p.arco(i === 3 ? '#7d1a35' : '#f7e6bd', x, 0, 19, 46, .7); p.seg(x, -45, x, 0, .4); if (i !== 3) for (const y of [-14, -26]) p.seg(x - 9, y, x + 9, y, .35); p.arco('#ffffff00', x, 0, 23, 50, .4); }
    p.l(q => { q.moveTo(-106, -58); for (let i = 0; i < 6; i++) q.quadraticCurveTo(-106 + (i + .5) * 35.3, -46, -106 + (i + 1) * 35.3, -58); }, .5); for (let i = 0; i < 25; i++) { const q0 = i / 24, x = -106 + q0 * 212, y = -58 + Math.sin((q0 * 6 % 1) * Math.PI) * 6; p.f('#f6dc98', q => q.arc(x, y + 1.5, 1.3, 0, TAU), .4); }
    for (const d of [-1, 1]) for (let i = 0; i < 26; i++) { const x = d * (104 - azar(i) * 20), y = -62 + azar(i + 8) * 40 * azar(i + 3); p.f(['#c98a96', '#fbeeee', '#9aa890'][i % 3], q => q.ellipse(x, y, 2.4, 1.5, azar(i) * 3, 0, TAU), .3); } },
];
function arbolito(c, p, x, y, s, i, color) {
  c.save(); c.translate(x, y); c.scale(s, s); const tipo = i % 6;
  if (tipo === 0) { // ciprés
    p.seg(0, 0, 0, -8, .9, 1); p.f('#a9b5a0', q => { q.moveTo(0, -74); q.bezierCurveTo(9, -44, 9, -12, 0, -7); q.bezierCurveTo(-9, -12, -9, -44, 0, -74); }, .7); for (let k = 0; k < 9; k++) p.l(q => { const z = -14 - k * 6; q.moveTo(-4.4 + k * .4, z); q.quadraticCurveTo(0, z - 5, 4.4 - k * .4, z - 2); }, .35, .6);
  } else if (tipo === 1) { // flores altas
    for (let k = 0; k < 5; k++) { const a = -.5 + k * .25, h = 15 + azar(i + k) * 13; p.l(q => { q.moveTo(0, 0); q.quadraticCurveTo(a * 5, -h * .6, a * 17, -h); }, .5); p.f(['#a9485f', '#f3dcdf', '#c98a96'][k % 3], q => q.arc(a * 17, -h, 2.3, 0, TAU), .4); }
  } else { // árbol abierto: ramas finas y hojitas sueltas
    const col = [['#a9485f', '#c98a96', '#8f2a45'], ['#a3b098', '#8b9a83', '#bcc5b1'], ['#f6e9e8', '#eed7d9', '#ffffff'], ['#d9a9b1', '#f0dadc', '#c98a96']][i % 4]; p.l(q => { q.moveTo(0, 0); q.quadraticCurveTo(1.5, -14, 0, -30); }, 1.1);
    for (let k = 0; k < 7; k++) { const a = -1.15 + k * .385, h = 15 + azar(i + k) * 6, y0 = -15 - (k % 3) * 5; p.l(q => { q.moveTo(.6, y0); q.quadraticCurveTo(Math.sin(a) * h * .4, y0 - h * .7, Math.sin(a) * h * 1.2, y0 - Math.cos(a) * h * 1.25); }, .45, .9); }
    for (let k = 0; k < 46; k++) { const g = k * 2.4, d = 19 * Math.sqrt(k / 46), lx = Math.cos(g) * d * 1.06, ly = -37 + Math.sin(g) * d; p.f(color ? alfa(col[k % 3], .85) : '#ffffff', q => q.ellipse(lx, ly, 3.1, 1.6, g + azar(k + i), 0, TAU), color ? .28 : .42); }
  }
  c.restore();
}
function pintarMapa(c, color) {
  const p = pincel(c, color), via = VIA.map(d => new Path2D(d)), rio = new Path2D(RIO); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1200, 1300);
  if (color) for (let i = 0; i < 60; i++) luz(c, azar(i) * 1200, azar(i + 50) * 1300, 80 + azar(i + 7) * 170, ['#f1dadc', '#faf1e4', '#e6e9df', '#f7e9e8'][i % 4], .5);
  // lomas en curvas de nivel
  for (let i = 0; i < 11; i++) p.l(q => { const y = 70 + i * 17; q.moveTo(-10, y + 150); q.bezierCurveTo(240, y + 40 - i * 4, 420, y + 190, 640, y + 90); q.bezierCurveTo(840, y - 10, 1010, y + 60 + i * 5, 1215, y + 20); }, .5, .55 - i * .02);
  // río: aguada suave y líneas de agua
  c.lineCap = 'butt'; if (color) { c.strokeStyle = 'rgba(196,212,218,.55)'; c.lineWidth = 58; c.stroke(rio); } for (const [w, a] of [[60, .5], [58.8, 0], [40, .22], [39.2, 0], [20, .16], [19.3, 0]]) { c.strokeStyle = a ? TINTA(a) : color ? '#e7edef' : '#ffffff'; c.lineWidth = w; c.stroke(rio); }
  // viñedo
  for (let j = 0; j < 7; j++) { p.l(q => { q.moveTo(70, 395 + j * 13); q.quadraticCurveTo(140, 380 + j * 13, 215, 398 + j * 13); }, .45, .7); for (let i = 0; i < 12; i++) p.f(i % 3 ? '#a3b098' : '#8f2a45', q => q.arc(74 + i * 12.6, 392 + j * 13 - Math.sin(i / 11 * Math.PI) * 7, 1.9, 0, TAU), .3); }
  // camino
  c.lineCap = 'round'; for (const [w, col] of [[21, TINTA(color ? .5 : .4)], [19.6, color ? '#fffaf4' : '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; via.forEach(v => c.stroke(v)); } c.setLineDash([.1, 9]); c.strokeStyle = '#c3a05e'; c.lineWidth = 2.6; via.forEach(v => c.stroke(v)); c.setLineDash([]);
  // rosa de los vientos
  c.save(); c.translate(1050, 1180); for (const r of [44, 41, 25]) p.l(q => q.arc(0, 0, r, 0, TAU), .5); for (let i = 0; i < 32; i++) { const a = i * TAU / 32; p.seg(Math.cos(a) * 41, Math.sin(a) * 41, Math.cos(a) * 44, Math.sin(a) * 44, .4); } for (let i = 0; i < 8; i++) { const a = i * TAU / 8, R = i % 2 ? 24 : 38; for (const d of [-1, 1]) p.f(d > 0 ? '#8f2a45' : '#fffaf6', q => { q.moveTo(0, 0); q.lineTo(Math.sin(a + d * .39) * 9, -Math.cos(a + d * .39) * 9); q.lineTo(Math.sin(a) * R, -Math.cos(a) * R); q.closePath(); }, .5); } c.restore();
  const pts = VIA.flatMap(d => puntosDe(d, 30)), agua = puntosDe(RIO, 50), cosas = [];
  for (let i = 0; i < 24; i++) cosas.push({ x: 60 + (i % 6) * 58 + (Math.floor(i / 6) % 2) * 22, y: 1085 + Math.floor(i / 6) * 58, casa: 1, i }); for (let i = 0; i < 120; i++) cosas.push({ x: 20 + azar(i + 1) * 1170, y: azar(i + 301) * 1090 + 200, i });
  const libre = cosas.filter(o => !pts.some(q => Math.abs(q[0] - o.x) < 38 && q[1] - o.y < 18 && q[1] - o.y > -58) && !agua.some(q => Math.hypot(q[0] - o.x, q[1] - o.y + 8) < 52) && !PARADA.some(q => Math.abs(q[0] - o.x) < 146 && o.y > q[1] - 175 && o.y < q[1] + 118) && !(o.x < 245 && o.y > 370 && o.y < 520) && Math.hypot(o.x - 1050, o.y - 1190) > 82), ok = []; for (const o of libre) if (!ok.some(z => Math.abs(z.x - o.x) < 34 && Math.abs(z.y - o.y) < 26)) ok.push(o);
  PARADA.forEach((q, i) => ok.push({ x: q[0], y: q[1] - 18, ed: i }));
  for (const o of ok.sort((a, b) => a.y - b.y)) {
    if (o.ed != null) { c.save(); c.translate(o.x, o.y); if (color) luz(c, 0, 0, 150, '#ecd0d2', .5); for (let i = 0; i < 26; i++) p.seg(-112 + i * 9, 8 + azar(i) * 5, -104 + i * 9, 8 + azar(i) * 5, .4, .5); EDIFICIO[o.ed](c, p); c.restore(); }
    else if (o.casa) { const w = 23 + azar(o.i) * 8, h = 15 + azar(o.i + 3) * 9; p.r('#fffdfb', o.x, o.y - h, w, h, .6); p.poli(['#a9485f', '#8f2a45', '#c98a96'][o.i % 3], [o.x - 3, o.y - h], [o.x + w / 2, o.y - h - 11], [o.x + w + 3, o.y - h]); p.r('#dfe5e8', o.x + 4.5, o.y - h + 5, 4, 5, .4); p.r('#8f2a45', o.x + w - 9, o.y - 9, 5, 9, .4); }
    else arbolito(c, p, o.x, o.y, .72 + azar(o.i + 8) * .34, o.i, color);
  }
}

/* ---------- El jardín del salón, de noche ---------- */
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
