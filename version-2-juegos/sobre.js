/* El sobre: papel que se curva, sello de lacre con relieve y el mapa que sale de adentro. */
const Sobre = (() => {
  const PROP = .68, SOLAPA = .63, N = 96; // alto del sobre, largo de la solapa y cortes para curvarla
  let tex = null, bol = null, cuerpo = null, lac = null, foto = null, inicio = null, entro = 0, clave = '';

  /* ---------- Texturas ---------- */
  function fibras(q, w, h, n, a) { // papel: grano fino y fibras sueltas
    const k = lienzoNuevo(128, 128), z = k.getContext('2d'), d = z.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 17; } z.putImageData(d, 0, 0);
    q.fillStyle = q.createPattern(k, 'repeat'); q.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h, g = Math.random() * TAU, l = 4 + Math.random() * 16; q.strokeStyle = Math.random() > .5 ? `rgba(255,225,225,${a})` : `rgba(30,0,8,${a})`; q.lineWidth = .7; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(g) * l, y + Math.sin(g) * l, x + Math.cos(g + .5) * l * 1.6, y + Math.sin(g + .5) * l * 1.6); q.stroke(); }
  }
  const TW = 1200, TL = Math.round(TW * PROP * SOLAPA);
  // mitad del ancho de la solapa a la altura v (0 = doblez, 1 = punta redondeada)
  const medio = v => { const r = .1, x = 1 - r; return v <= x ? (1 - v) * .985 + .012 * Math.sin(Math.PI * v) + .015 * (1 - v) : ((1 - x) * .985 + .012 * Math.sin(Math.PI * x) + .0015) * Math.sqrt(Math.max(0, 1 - ((v - x) / r) ** 2)); };
  const contorno = (q, m) => { q.beginPath(); for (let i = 0; i <= 80; i++) { const v = i / 80; q.lineTo(TW / 2 + Math.max(0, medio(v) * TW / 2 - m * 1.35), v * (TL - m * 1.5)); } for (let i = 80; i >= 0; i--) { const v = i / 80; q.lineTo(TW / 2 - Math.max(0, medio(v) * TW / 2 - m * 1.35), v * (TL - m * 1.5)); } q.closePath(); };
  function texturas() {
    const fuera = lienzoNuevo(TW, TL), a = fuera.getContext('2d'); a.fillStyle = degrade(a, 0, 0, TW * .5, TL, '#86203c', '#75152f', '#6b112a'); a.fillRect(0, 0, TW, TL); fibras(a, TW, TL, 1500, .06); contorno(a, 17); a.strokeStyle = 'rgba(214,176,108,.8)'; a.lineWidth = 2; a.stroke();
    const forro = lienzoNuevo(TW, TL * 1.7), f = forro.getContext('2d'); f.fillStyle = '#fffaf6'; f.fillRect(0, 0, TW, TL * 1.7);
    const s = Array.from({ length: 104 }, (_, i) => [(i % 13) * 98 + (Math.floor(i / 13) % 2) * 49 + (azar(i) - .5) * 38, Math.floor(i / 13) * 116 + (azar(i + 70) - .5) * 40]); s.forEach(([x, y], i) => { for (let j = 0; j < 3; j++) rama(f, x, y, 74 + azar(i + j) * 40, azar(i * 3 + j) * TAU, HOJAS[(i + j) % 3]); }); s.forEach(([x, y], i) => flor(f, x, y, 24 + azar(i + 5) * 27, Math.floor(azar(i + 9) * 3), PETALOS[Math.floor(azar(i + 31) * 5)], i)); fibras(f, TW, TL * 1.7, 500, .03);
    const dentro = lienzoNuevo(TW, TL), d = dentro.getContext('2d'); d.fillStyle = '#6b112a'; d.fillRect(0, 0, TW, TL); fibras(d, TW, TL, 600, .06); d.save(); contorno(d, 26); d.clip(); d.save(); d.translate(0, TL); d.scale(1, -1); d.drawImage(forro, 0, 0, TW, TL, 0, 0, TW, TL); d.restore(); d.restore(); contorno(d, 26); d.strokeStyle = 'rgba(60,5,20,.35)'; d.lineWidth = 2; d.stroke();
    return { fuera, dentro, forro };
  }

  /* ---------- Sello de lacre: mapa de alturas con luz ---------- */
  function suavizar(m, S, r) { const o = new Float32Array(S * S); for (let y = 0; y < S; y++) { let s = 0; for (let x = -r; x < S; x++) { if (x + r < S) s += m[y * S + x + r]; if (x - r - 1 >= 0) s -= m[y * S + x - r - 1]; if (x >= 0) o[y * S + x] = s / (2 * r + 1); } } for (let x = 0; x < S; x++) { let s = 0; for (let y = -r; y < S; y++) { if (y + r < S) s += o[(y + r) * S + x]; if (y - r - 1 >= 0) s -= o[(y - r - 1) * S + x]; if (y >= 0) m[y * S + x] = s / (2 * r + 1); } } return m; }
  const paso_ = (a, b, x) => suave(limitar((x - a) / (b - a)));
  function lacre(txt) {
    const S = 440, B = S * .415, k = lienzoNuevo(S, S), q = k.getContext('2d'), h = new Float32Array(S * S), al = new Float32Array(S * S);
    q.textAlign = 'center'; q.fillStyle = q.strokeStyle = '#fff'; q.lineJoin = 'round'; q.font = `${S * .27}px "Pinyon Script",cursive`; const an = q.measureText(txt).width; q.font = `${S * .27 * Math.min(1.2, B * .84 / an)}px "Pinyon Script",cursive`; q.lineWidth = 4.5; q.strokeText(txt, S * .492, S * .555); q.fillText(txt, S * .492, S * .555);
    for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const g = Math.PI / 2 + d * (.16 + i * .17), x = S / 2 + Math.cos(g) * B * .5, y = S / 2 + Math.sin(g) * B * .5; q.beginPath(); q.ellipse(x, y, 8.5, 3.4, g + d * .9, 0, TAU); q.fill(); } // ramita grabada
    const px = q.getImageData(0, 0, S, S).data, tx = new Float32Array(S * S); for (let i = 0; i < S * S; i++) tx[i] = px[i * 4 + 3] / 255; suavizar(tx, S, 2); suavizar(tx, S, 1);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - S / 2, dy = y - S / 2, r = Math.hypot(dx, dy), g = Math.atan2(dy, dx), i = y * S + x, R = B * (1.05 + .045 * Math.sin(g * 3 + .7) + .035 * Math.sin(g * 5 + 2.1) + .016 * Math.sin(g * 9 + 1) + .05 * Math.exp(-((g - 1.15) ** 2) * 9)), d = r / R, m = Math.hypot(dx + 3, dy + 2) / B;
      al[i] = limitar((R - r) / 1.6); let z = d < .84 ? 1 : Math.sqrt(Math.max(0, 1 - ((d - .84) / .16) ** 2)); // borde que chorreó
      z += .07 * Math.sin(g * 4 + d * 5) * paso_(.74, .86, d) * (1 - paso_(.95, 1, d)); const hun = 1 - paso_(.68, .745, m); z -= .5 * hun; z += .17 * Math.exp(-(((m - .62) / .014) ** 2)); z += (.36 * tx[i]) * hun; z += .012 * Math.sin(x * .06 + Math.sin(y * .05) * 2) + .01 * Math.sin(y * .09 + x * .03); h[i] = z;
    }
    suavizar(h, S, 1); const im = q.createImageData(S, S), Z = 24, n0 = v => v / Math.hypot(-.5, -.62, .62), l = [n0(-.5), n0(-.62), n0(.62)], hv = [l[0], l[1], l[2] + 1], hl = Math.hypot(...hv), rampa = [[58, 32, 12], [126, 84, 36], [180, 135, 70], [212, 172, 106], [236, 208, 154]];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x; if (!al[i]) continue; const gx = (h[i + 1] - h[i - 1]) * Z / 2, gy = (h[i + S] - h[i - S]) * Z / 2, e = Math.hypot(gx, gy, 1), nx = -gx / e, ny = -gy / e, nz = 1 / e, dif = Math.max(0, nx * l[0] + ny * l[1] + nz * l[2]), nh = Math.max(0, (nx * hv[0] + ny * hv[1] + nz * hv[2]) / hl), es = nh ** 42 * .3 + nh ** 9 * .1, oc = .8 + .2 * limitar((h[i] - .4) / .6), rel = Math.max(0, nx * .6 + ny * .5) * .16;
      const v = limitar((dif * .92 + .06 + rel) * oc) * 4, j = Math.min(3, Math.floor(v)), f = v - j, gr = (Math.random() - .5) * 8 + 9 * Math.sin(x * .021 + Math.sin(y * .03) * 2.2) * Math.sin(y * .027 + 1); for (let c_ = 0; c_ < 3; c_++) im.data[i * 4 + c_] = mezcla(rampa[j][c_], rampa[j + 1][c_], f) + es * [255, 244, 220][c_] + gr; im.data[i * 4 + 3] = al[i] * 255;
    }
    q.putImageData(im, 0, 0);
    const tinte = (col, bl) => { const o = lienzoNuevo(S, S), z = o.getContext('2d'); if (bl) { z.shadowColor = col; z.shadowBlur = bl; z.shadowOffsetX = S * 2; z.drawImage(k, -S * 2, 0); } else { z.drawImage(k, 0, 0); z.globalCompositeOperation = 'source-atop'; z.fillStyle = col; z.fillRect(0, 0, S, S); } return o; };
    return { cara: k, canto: tinte('rgba(82,50,14,.86)'), dorso: tinte('rgba(140,98,42,.9)'), sombra: tinte('#1c0209', 26), S, B };
  }

  /* ---------- Bolsillo: tres solapas pegadas ---------- */
  function bolsillo(w, h) {
    const k = lienzoNuevo(w * D, h * D), q = k.getContext('2d'); q.scale(D, D); q.beginPath(); q.roundRect(0, 0, w, h, [2, 2, 7, 7]); q.clip();
    for (const m of [0, 1]) { q.save(); if (m) { q.translate(w, 0); q.scale(-1, 1); } q.shadowColor = 'rgba(25,0,8,.55)'; q.shadowBlur = 9 * D; q.fillStyle = degrade(q, 0, 0, w * .5, 0, '#741630', '#6a1129', '#5d0d23'); q.beginPath(); q.moveTo(-9, -9); q.lineTo(0, 0); q.lineTo(w * .47, h * .505); q.quadraticCurveTo(w * .52, h * .55, w * .47, h * .6); q.lineTo(0, h); q.lineTo(-9, h); q.fill(); q.restore(); }
    const punta = () => { q.beginPath(); q.moveTo(-4, h + 4); q.lineTo(0, h); q.lineTo(w * .455, h * .515); q.quadraticCurveTo(w * .5, h * .468, w * .545, h * .515); q.lineTo(w, h); q.lineTo(w + 4, h + 4); q.closePath(); };
    q.save(); q.shadowColor = 'rgba(25,0,8,.6)'; q.shadowBlur = 11 * D; q.shadowOffsetY = -1.5 * D; q.fillStyle = degrade(q, 0, h * .45, 0, h, '#821c39', '#75152f', '#640f27'); punta(); q.fill(); q.restore(); punta(); q.strokeStyle = 'rgba(255,190,200,.28)'; q.lineWidth = 1; q.stroke();
    fibras(q, w, h, 700, .05); q.fillStyle = degrade(q, 0, h - 12, 0, h, 'rgba(255,200,205,0)', 'rgba(255,200,205,.1)', 'rgba(20,0,6,.35)'); q.fillRect(0, h - 12, w, 12); return k;
  }

  /* ---------- Geometría ---------- */
  function medidas() { const e = Math.min(W * .88, 600, H * (H < 560 ? .72 : .84)), h = e * PROP; return { e, h, L: h * SOLAPA, x: W / 2, y: H * (H < 560 ? .47 : .5) - h / 2 + (H < 560 ? 0 : h * .04) }; }
  const VS = .885, diam = e => Math.max(92, e * .235); // lugar y tamaño del sello en la solapa
  /* Curva de la solapa: primero levanta la punta, después el papel cae hacia atrás */
  function curva(p, G) {
    const A = Math.PI * p, C = 1.15 * Math.sin(TAU * p) * (p < .5 ? 1 : .62), F = G.e * 3, cy = G.y + G.h * .5, r = []; let y = 0, z = 0;
    for (let i = 0; i <= N; i++) { const v = i / N, th = limitar(A + C * v * v * (p < .5 ? 1 : 1.1), 0, Math.PI * 1.0), k = F / (F - z); r.push({ v, th, k, z, y: cy + (G.y + y - cy) * k }); y += Math.cos(th) * G.L / N; z += Math.sin(th) * G.L / N; } return r;
  }
  function solapa(G, p, cara) { // dibuja solo los tramos que muestran esa cara
    const K = curva(p, G), im = cara ? tex.fuera : tex.dentro; let i = 0;
    const visto = j => (K[j + 1].y - K[j].y >= 0) === !!cara;
    while (i < N) {
      if (!visto(i)) { i++; continue; } let j = i; while (j < N && visto(j)) j++;
      const borde = () => { c.beginPath(); for (let a = i; a <= j; a++) c.lineTo(G.x + medio(K[a].v) * G.e / 2 * K[a].k, K[a].y); for (let a = j; a >= i; a--) c.lineTo(G.x - medio(K[a].v) * G.e / 2 * K[a].k, K[a].y); c.closePath(); };
      const zt = K[N].z; c.save(); if (cara) { c.beginPath(); c.rect(G.x - G.e / 2, G.y, G.e, G.h); c.clip(); } c.shadowColor = cara ? `rgba(22,0,7,${mezcla(.62, .28, limitar(zt / G.L))})` : 'rgba(74,10,28,.3)'; c.shadowBlur = (7 + zt * .16) * D; c.shadowOffsetY = (3 + zt * .2) * D; borde(); c.fillStyle = '#6b112a'; c.fill(); c.restore();
      c.save(); borde(); c.clip();
      for (let a = i; a < j; a++) { const q = K[a], y0 = Math.min(q.y, K[a + 1].y), al = Math.abs(K[a + 1].y - q.y) + .8, w = G.e * q.k; c.drawImage(im, 0, a / N * TL, TW, TL / N, G.x - w / 2, y0, w, al); }
      const ya = K[i].y, yb = K[j].y, al = yb - ya; if (Math.abs(al) > 1) { const gr = c.createLinearGradient(0, ya, 0, yb); for (let a = i; a <= j; a += 3) { const s = Math.sin(K[a].th), br = cara ? limitar(Math.sin(K[a].th * 2.2)) * .15 : 0, os = cara ? limitar(s * .5) : limitar(s * .34 + .03); gr.addColorStop(limitar((K[a].y - ya) / al), br > os ? `rgba(255,205,205,${br - os * .3})` : `rgba(32,2,12,${os - br * .5})`); } c.fillStyle = gr; c.fillRect(0, Math.min(ya, yb) - 2, W, Math.abs(al) + 4); }
      c.restore(); borde(); c.strokeStyle = cara ? 'rgba(255,190,200,.3)' : 'rgba(110,20,45,.7)'; c.lineWidth = 1; c.stroke(); i = j;
    }
    if (p < .5 && cara) { c.fillStyle = degrade(c, 0, G.y, 0, G.y + 9, 'rgba(255,200,205,.24)', 'rgba(255,200,205,0)'); c.fillRect(G.x - G.e / 2, G.y, G.e, 9); }
    return K;
  }
  function sello(G, K, cara, brillo, hundido) {
    const q = K[Math.round(VS * N)], u = K[N], d = diam(G.e) / (2 * lac.B) * lac.S * (1 - hundido * .035), cs = Math.cos(u.th), sn = Math.sin(u.th); if ((cs >= 0) !== !!cara) return; const g = d * .036, a = Math.max(.03, Math.abs(cs));
    if (cara) { c.save(); c.globalAlpha = .75 * cs; c.drawImage(lac.sombra, G.x - d * q.k / 2 + 2, q.y - d * q.k * a / 2 + 5 - hundido * 2, d * q.k, d * q.k * a); c.restore(); }
    const pone = (im, dy) => c.drawImage(im, G.x - d * q.k / 2, q.y - d * q.k * a / 2 + dy, d * q.k, d * q.k * a);
    if (!cara) { pone(lac.dorso, 0); return; } for (let i = 0; i < 6; i++) pone(lac.canto, -sn * g * i / 5 * 1.6 + (1 - i / 5) * 1.6); pone(lac.cara, -sn * g * 1.6);
    if (brillo > 0 && brillo < 1) { const b = sello.b ||= lienzoNuevo(lac.S, lac.S), z = b.getContext('2d'), x = mezcla(-.4, 1.4, brillo) * lac.S; z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, lac.S, lac.S); z.drawImage(lac.cara, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = degrade(z, x - 70, 0, x + 70, 50, 'rgba(255,246,220,0)', 'rgba(255,246,220,.5)', 'rgba(255,246,220,0)'); z.fillRect(0, 0, lac.S, lac.S); pone(b, -sn * g * 1.6); }
  }

  /* ---------- Sonido de papel ---------- */
  function papelSuena(cu, dura, f, vol) { if (!ac || !suena) return; const n = ac.sampleRate * dura, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let k = 0; for (let i = 0; i < n; i++) { if (Math.random() < .004) k = Math.random(); k *= .9992; d[i] = (Math.random() * 2 - 1) * (.25 + k) * Math.sin(Math.PI * i / n); } const s = ac.createBufferSource(), p = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = .7; v.gain.value = vol; s.connect(p).connect(v).connect(sale); s.start(ac.currentTime + cu); }

  return {
    ubicar() { const G = medidas(), d = diam(G.e), b = $('#lacre').style; b.width = b.height = d + 'px'; b.left = G.x - d / 2 + 'px'; b.top = G.y + G.L * VS - d / 2 + 'px'; $('#pista').style.top = Math.min(H - 62, G.y + G.h + (H < 560 ? 8 : 28)) + 'px'; },
    abre: () => inicio != null, toca(x, y) { const G = medidas(); return Math.abs(x - G.x) < G.e / 2 && y > G.y && y < G.y + G.h; },
    empezar() { if (inicio != null) return; inicio = t; papelSuena(0, .12, 3200, .5); papelSuena(.22, 1.3, 2300, .3); papelSuena(1.25, .8, 1500, .22); },
    olvidar() { inicio = null; foto = null; entro = t; },
    dibuja() {
      const id = W + 'x' + H + D; if (!tex) tex = texturas(); const G = medidas(); if (clave !== id) { clave = id; bol = bolsillo(G.e, G.h); { cuerpo = lienzoNuevo((G.e + 160) * D, (G.h + 160) * D); const z = cuerpo.getContext('2d'); z.scale(D, D); z.translate(80, 80); z.shadowColor = 'rgba(60,8,24,.42)'; z.shadowBlur = 34 * D; z.shadowOffsetY = 20 * D; caja(z, 6, 8, G.e - 12, G.h - 8, 8, '#560c20'); z.shadowBlur = 7 * D; z.shadowOffsetY = 3 * D; caja(z, 0, 0, G.e, G.h, [2, 2, 7, 7], '#560c20'); } foto = null; this.ubicar(); } if (!lac) { lac = lacre(`${NOV[0].nombre[0]}&${NOV[1].nombre[0]}`); this.refrescar = () => lac = lacre(`${NOV[0].nombre[0]}&${NOV[1].nombre[0]}`); }
      const T = inicio == null ? -1 : t - inicio, p = suave(limitar((T - .18) / 1.3)), sube = suave(limitar((T - 1.25) / .85)), crece = suave(limitar((T - 1.98) / .95)), ll = calma.matches ? 1 : 1 - (1 - limitar((t - entro) / 1.1)) ** 3;
      const baja = sube * G.h * .42 + crece * H * .7; G.y += baja + (1 - ll) * 90; const y0 = G.y, x0 = G.x - G.e / 2;
      c.save(); c.globalAlpha = ll;
      c.drawImage(cuerpo, x0 - 80, y0 - 80, G.e + 160, G.h + 160);
      let K; if (p >= .5) { K = curva(p, G); sello(G, K, false, 0, 0); solapa(G, p, true); solapa(G, p, false); }
      if (p > 0) { c.save(); c.beginPath(); c.rect(x0 + 2, y0, G.e - 4, G.h * .62); c.clip(); c.drawImage(tex.forro, 0, 0, TW, TL * 1.7, x0, y0, G.e, G.L * 1.7); c.fillStyle = degrade(c, 0, y0, 0, y0 + G.h * .55, 'rgba(50,4,18,.5)', 'rgba(50,4,18,.18)', 'rgba(50,4,18,.55)'); c.fillRect(x0, y0, G.e, G.h * .62); c.restore(); }
      c.restore();
      // el mapa, impreso en la tarjeta
      const cw = G.e * .92, ch = G.h * .88, cx0 = G.x - cw / 2, cy0 = y0 + G.h * .06 - sube * (ch + G.h * .1), carta = () => {
        if (T < .2) return; const f = crece, x = mezcla(cx0, 0, f), y = mezcla(cy0, 0, f), w = mezcla(cw, W, f), h = mezcla(ch, H, f), z = Math.max(w / W, h / H); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(Math.sin(sube * Math.PI) * -.012); c.translate(-w / 2, -h / 2);
        c.save(); c.shadowColor = `rgba(40,4,16,${.45 * (1 - f)})`; c.shadowBlur = (6 + sube * 16) * D; c.shadowOffsetY = (2 + sube * 9) * D; caja(c, 0, 0, w, h, 3, '#fff'); c.restore(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); if (foto) c.drawImage(foto, w / 2 - W * z / 2, h / 2 - H * z / 2, W * z, H * z);
        const o = 1 - limitar(f * 1.8); if (o > 0) { c.globalAlpha = o; c.fillStyle = degrade(c, 0, 0, 0, h, 'rgba(255,255,255,.96)', 'rgba(255,255,255,.88)', 'rgba(255,255,255,.2)'); c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a35c'; c.lineWidth = 1; c.strokeRect(9, 9, w - 18, h - 18); c.textAlign = 'center'; c.fillStyle = '#6e1029'; let q = G.e * .125; c.font = `${q}px "Pinyon Script",cursive`; q *= Math.min(1, w * .84 / c.measureText(NOMBRES).width); c.font = `${q}px "Pinyon Script",cursive`; c.fillText(NOMBRES, w / 2, h * .36); c.fillStyle = '#3a1a2a'; c.font = `italic 500 ${Math.max(17, G.e * .043)}px "Cormorant Garamond",serif`; c.fillText('se casan, y vos sos parte', w / 2, h * .53); }
        c.restore(); };
      if (crece <= 0) carta(); c.save(); c.globalAlpha = ll; c.drawImage(bol, x0, y0, G.e, G.h);
      if (p < .5) { solapa(G, p, false); K = solapa(G, p, true); if (Math.cos(K[N].th) < 0) sello(G, K, false, 0, 0); else sello(G, K, true, T < 0 ? (t % 4.2) / 1.1 : 0, T >= 0 && T < .22 ? Math.sin(T / .22 * Math.PI) : 0); if (Math.cos(K[N].th) < 0) solapa(G, p, false); }
      c.restore(); if (crece > 0) carta();
      if (T > 2.97) { inicio = null; return true; }
    },
    foto() { foto = lienzoNuevo(lienzo.width, lienzo.height); foto.getContext('2d').drawImage(lienzo, 0, 0); }, hayFoto: () => !!foto,
  };
})();
