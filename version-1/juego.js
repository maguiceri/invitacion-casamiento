/* El juego: capítulos, controles, mapa, formulario y música. */
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const lienzo = $('#lienzo'), c = lienzo.getContext('2d');
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const [A, B] = BODA.novios, H_ = BODA.historia;
const ZONA = 'America/Argentina/Buenos_Aires', F = new Date(BODA.fecha);
const fmt = (d, o) => new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, ...o }).format(d);
const CAPS = ['Portada', 'El encuentro', 'El viaje', 'La propuesta', 'La fecha', 'El mapa', 'Confirmar', 'La fiesta'];

let W = 0, H = 0, g = 0, U = 1, cap = 0, t = 0, T0 = 0, E = {}, apretado = false, iris = 1, pendiente = null, confirmo = '';
const invitado = { nombre: '', pelo: 'rulos', colorPelo: '#5a2418', piel: '#e2a67e', ropa: 'vestido', colorRopa: '#8f4bb0', barba: false, anteojos: false, mono: true };

/* ---------- Partículas ---------- */
let parts = [];
const COLORES = ['#ff3d5a', '#ffcf3f', '#4fc3e8', '#52c48a', '#ff8fa9', '#ffffff'];
function estallar(x, y, n, o = {}) {
  if (calma.matches) n = Math.ceil(n / 5);
  for (let i = 0; i < n && parts.length < 420; i++) {
    const a = o.angulo != null ? o.angulo + (Math.random() - .5) * 1.2 : Math.random() * TAU, v = (o.v || 260) * (.3 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 380, col: o.col || COLORES[i % 6], tipo: o.tipo || 'papel', r: (o.r || 6) * (.6 + Math.random() * .8), vida: 0, max: (o.max || 2) * (.6 + Math.random() * .6), giro: Math.random() * 6 });
  }
}
function dibujarParts(dt) {
  parts = parts.filter(p => (p.vida += dt) < p.max && p.y < H + 30);
  for (const p of parts) {
    p.vy += p.g * dt; p.vx *= 1 - dt * .8; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += dt * 6;
    c.globalAlpha = limitar((p.max - p.vida) * 2.5);
    if (p.tipo === 'corazon') corazon(c, p.x, p.y, p.r, p.col);
    else if (p.tipo === 'luz') circulo(c, p.x, p.y, p.r * .5, p.col);
    else { c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.scale(1, Math.cos(p.giro * 1.7)); c.fillStyle = p.col; c.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.3); c.restore(); }
  }
  c.globalAlpha = 1;
}

/* ---------- Música: un vals propio, generado en el momento ---------- */
let ac = null, sale = null, suena = false, reloj = 0, prox = 0, paso = 0;
const BAJO = [48, 45, 41, 43, 48, 40, 41, 43], ACORDE = [[64, 67], [60, 64], [60, 65], [59, 65], [64, 67], [59, 64], [60, 65], [59, 62]];
const MELO = [76, 0, 79, 84, 0, 79, 81, 0, 77, 79, 0, 74, 76, 79, 84, 83, 0, 79, 81, 77, 74, 72, 0, 0];
function nota(m, cuando, dura, vol, onda = 'triangle') {
  if (!ac || !suena) return; const o = ac.createOscillator(), v = ac.createGain();
  o.type = onda; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
  v.gain.setValueAtTime(0, cuando); v.gain.linearRampToValueAtTime(vol, cuando + .012); v.gain.exponentialRampToValueAtTime(.0001, cuando + dura);
  o.connect(v).connect(sale); o.start(cuando); o.stop(cuando + dura + .05);
}
const sfx = (ns, sep = .08) => ac && ns.forEach((n, i) => nota(n, ac.currentTime + i * sep, .5, .16, 'sine'));
function compas() {
  while (prox < ac.currentTime + .5) {
    const b = paso % 24, k = Math.floor(b / 3), d = b % 3;
    if (!d) nota(BAJO[k], prox, 1.1, .2); else ACORDE[k].forEach(n => nota(n, prox, .35, .06));
    if (MELO[b] && paso >= 24) nota(MELO[b], prox, 1, .11, 'sine');
    prox += cap === 7 ? .3 : .4; paso++;
  }
}
function musica(si) {
  try {
    if (si && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sale = ac.createGain(); sale.gain.value = .55; sale.connect(ac.destination); }
    suena = si; clearInterval(reloj);
    if (si) { ac.resume(); prox = ac.currentTime + .1; reloj = setInterval(compas, 150); }
  } catch { suena = false; }
  $('#musica').textContent = 'Música: ' + (suena ? 'sí' : 'no'); $('#musica').setAttribute('aria-pressed', suena);
}
document.addEventListener('visibilitychange', () => { if (!ac) return; clearInterval(reloj); if (document.hidden) ac.suspend(); else if (suena) musica(true); });

/* ---------- Textos y navegación ---------- */
let ultimo = '';
function relato(txt, claro) {
  if (txt === ultimo) return; ultimo = txt; const r = $('#relato');
  r.textContent = txt; r.classList.toggle('claro-texto', !!claro); r.classList.remove('nuevo'); void r.offsetWidth; r.classList.add('nuevo');
}
function seguir(txt, destino) { const b = $('#seguir'); b.textContent = txt; b.dataset.ir = destino; b.hidden = false; }
function irA(n) {
  if (pendiente != null) return; n = limitar(n, 0, 7); $('#datos').close();
  if (calma.matches) return entrar(n);
  pendiente = n;
}
function entrar(n) {
  cap = n; T0 = t; parts = []; apretado = false; $('#seguir').hidden = true; relato('');
  $$('section').forEach(s => s.classList.toggle('activa', +s.dataset.cap === n));
  E = {}; ESC[n].entra?.();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) irA(+b.dataset.ir); });

/* ---------- Los dos mundos (portada y capítulo 1) ---------- */
const escP = () => Math.min(H * .25, W * .4, 230) / 120;
function partido(cam) {
  const d = Math.min(W * .05, 50), lado = der => { c.beginPath(); c.moveTo(der ? W : 0, 0); c.lineTo(W / 2 + d, 0); c.lineTo(W / 2 - d, H); c.lineTo(der ? W : 0, H); c.closePath(); };
  c.save(); lado(0); c.clip(); mundo(c, W, H, g, PAL.rojo, cam, t, 3); c.restore();
  c.save(); lado(1); c.clip(); c.translate(W, 0); c.scale(-1, 1); mundo(c, W, H, g, PAL.azul, cam, t, 60); c.restore();
  trazo(c, [[W / 2 + d, -5], [W / 2 - d, H + 5]], 7, '#fff');
}

const ESC = [
  { // 0. Portada
    dibuja() {
      partido(t * (calma.matches ? 0 : 26)); const s = escP(), y = g + 26 * U;
      persona(c, A, { x: W * .24, y, s, dir: 1, t, pose: POSE.saludar(t) });
      persona(c, B, { x: W * .76, y, s, dir: -1, t, k: 1, pose: POSE.saludar(t + .4) });
    },
  },
  { // 1. Caminar hasta encontrarse
    entra() { E = { p: 0, fase: 0, m: 0 }; $('[data-cap="1"] .abajo').hidden = false; },
    dibuja(dt) {
      const s = escP(), y = g + 26 * U, anda = apretado && E.p < 1;
      if (anda) { E.p = Math.min(1, E.p + dt / 9); E.fase += dt * 9; }
      if (E.p < 1) relato(H_.caminos[Math.min(H_.caminos.length - 1, Math.floor(E.p * H_.caminos.length))]);
      const ac_ = suave(limitar((E.p - .72) / .28)), dx = mezcla(W * .26, 17 * s, ac_);
      partido(E.p * 1900);
      if (E.p >= 1) {
        if (!E.m) { estallar(W / 2, y - 90 * s, 70, { v: 480, tipo: 'corazon', r: 12, max: 3, g: 120 }); sfx([72, 76, 79, 84, 88]); $("[data-cap=\"1\"] .abajo").hidden = true; relato(H_.encuentro); }
        E.m += dt; const q = calma.matches ? 1 : suave(limitar(E.m / 1.9)), R = Math.hypot(W, H) * 1.1 * q;
        c.save(); c.beginPath(); if (q < 1) caminoCorazon(c, W / 2, y - 60 * s, R); else c.rect(0, 0, W, H); c.clip(); mundo(c, W, H, g, PAL.dia, 300, t, 12); c.restore();
        if (E.m > 2 && $('#seguir').hidden) seguir('Subirse al tándem', 2);
        if (Math.random() < dt * 5) estallar(W / 2, y - 120 * s, 1, { tipo: 'corazon', v: 90, g: -90, r: 10, max: 2.4 });
      }
      const pose = E.p >= 1 ? POSE.abrazo(t) : anda ? POSE.caminar(E.fase) : POSE.quieto(t), pb = E.p >= 1 ? pose : anda ? POSE.caminar(E.fase + 1) : POSE.quieto(t + 1);
      persona(c, A, { x: W / 2 - dx, y, s, dir: 1, t, pose }); persona(c, B, { x: W / 2 + dx, y, s, dir: -1, t, k: 1, pose: pb });
      if (E.p < 1) { const w = Math.min(280, W * .6), x = W / 2 - w / 2, by = g + 52 * U; rect(c, x, by, w, 10, 5, 'rgba(255,255,255,.4)'); rect(c, x, by, Math.max(10, w * E.p), 10, 5, '#fff'); corazon(c, x + w * E.p, by + 4, 13, '#ffcf3f'); }
    },
  },
  { // 2. Tándem: saltar y juntar recuerdos
    entra() { E = { cam: 0, alto: 0, vy: 0, n: 0, objs: [], prox: 1.1, turno: 0, foto: 0, tam: 0, fin: 0, vel: 1 }; $('#foto').hidden = true; $('[data-cap="2"] .abajo').hidden = false; relato('Salten para atrapar los recuerdos'); },
    accion() { if (E.alto <= 0 && !E.fin) { E.vy = 480; E.alto = .1; sfx([67, 74], .05); } },
    dibuja(dt) {
      const s = Math.min(H * .2, W * .29, 180) / 120, x = Math.max(W * .3, 122 * s), y = g + 30 * U, total = H_.recuerdos.length;
      E.vel += (1 - E.vel) * dt * 1.5; const v = 235 * E.vel, dx = v * dt * s; E.cam += dx;
      if (E.alto > 0) { E.vy -= 900 * dt; E.alto = Math.max(0, E.alto + E.vy * dt); if (!E.alto) estallar(x, y, 5, { v: 90, r: 5, max: .5, col: '#ffe9c4' }); }
      E.tam = Math.max(0, E.tam - dt * 1.6);
      const q = E.n / total; mundo(c, W, H, g, mezclaPal(PAL.dia, PAL.tarde, suave(limitar(E.q = mezcla(E.q || 0, q, dt)))), E.cam, t, 12);
      if (E.foto > 0) { E.foto -= dt; if (E.foto <= 0) { $('#foto').hidden = true; if (E.n >= total) { E.fin = 1; relato('Y un día, bajo las estrellas...'); $('[data-cap="2"] .abajo').hidden = true; seguir('Mirar el cielo', 3); } } }
      else if (!E.fin && (E.prox -= dt) <= 0) { const m = E.turno++ % 2 === 0; E.objs.push({ x: W + 60, m, tipo: Math.floor(Math.random() * 3) }); E.prox = 1.9; }
      for (const o of E.objs) {
        o.x -= dx;
        if (o.m) {
          const oy = y - 190 * s + Math.sin(t * 3) * 6, r = H_.recuerdos[E.n];
          if (r) fotito(c, o.x, oy, s * .95, r.icono, Math.sin(t * 2) * .12);
          if (r && Math.abs(o.x - x) < 92 * s && E.alto > 34) {
            o.fuera = 1; E.objs.forEach(z => z.fuera = 1); E.n++; E.foto = 3.4; E.prox = 1; estallar(o.x, oy, 34, { v: 320 }); sfx([72, 76, 79, 84]); relato(''); mostrarFoto(r);
          }
        } else {
          obstaculo(c, o.x, y, s * .95, o.tipo);
          if (!o.dio && E.alto < 12 && (Math.abs(o.x - x - 74 * s) < 26 * s || Math.abs(o.x - x + 74 * s) < 26 * s)) { o.dio = 1; E.tam = 1; E.vel = .45; sfx([50, 46], .09); relato('¡Uy! Por suerte había cinturón.'); }
        }
      }
      E.objs = E.objs.filter(o => o.x > -80 && !o.fuera);
      c.fillStyle = 'rgba(30,8,50,.22)'; c.beginPath(); c.ellipse(x, y + 2, 95 * s * (1 - E.alto / 400), 7 * s, 0, 0, TAU); c.fill();
      tandem(c, [B, A], { x, y: y - E.alto * s, s, giro: E.cam / (25 * s), t, tambaleo: E.tam, angulo: limitar(-E.vy / 2600, -.16, .16) * (E.alto > 0), festeja: E.foto > 0 || E.fin });
      for (let i = 0; i < total; i++) corazon(c, W / 2 + (i - (total - 1) / 2) * 30, g + 56 * U, 10, i < E.n ? '#ff3d5a' : 'rgba(255,255,255,.55)');
    },
  },
  { // 3. Unir estrellas y propuesta
    entra() { E = { n: 0, listo: 0, dijo: 0 }; $('#pregunta').hidden = true; $('#unir').hidden = false; $('#no').style.transform = ''; $('#no').textContent = 'Lo pienso'; NO = 0; relato('Uní las estrellas, de una en una', true); },
    puntos() {
      const R = Math.min(W * .27, H * .13), cy = H * .43 - (H < 560 ? 10 : 0), p = [];
      for (let i = 0; i < 8; i++) { const a = (-115 - i * 310 / 7) * Math.PI / 180; p.push([W / 2 + Math.cos(a) * R, cy + Math.sin(a) * R]); }
      for (const [a, b] of [[.62, -1.3], [.3, -1.6], [-.3, -1.6], [-.62, -1.3]]) p.push([W / 2 + a * R, cy + b * R]);
      return p;
    },
    toca(x, y) { if (E.listo) return; const q = this.puntos()[E.n]; if (q && Math.hypot(q[0] - x, q[1] - y) < 36) this.une(); },
    accion() { if (!E.listo) this.une(); },
    une() {
      const q = this.puntos()[E.n]; if (!q) return; E.n++; estallar(q[0], q[1], 9, { tipo: 'luz', v: 130, g: 0, max: .8, col: '#ffe48a' }); sfx([64 + [0, 3, 5, 8, 10, 12, 15, 17, 20, 22, 24, 27][E.n - 1]]);
      if (E.n === 12) { E.listo = .001; $('#unir').hidden = true; relato(''); sfx([76, 79, 84, 88, 91], .11); }
    },
    dibuja(dt) {
      mundo(c, W, H, g, PAL.noche, 90, t, 30, true); const s = Math.min(H * .19, W * .3, 170) / 120, y = g + 26 * U, p = this.puntos();
      if (E.listo) E.listo += dt; const L = E.listo, baja = suave(limitar((L - 1.3) / 1.2));
      c.save(); if (L) { c.translate(W / 2, mezcla(0, y - 70 * s, baja)); const k = 1 - baja * .96; c.scale(k, k); c.translate(-W / 2, 0); c.globalAlpha = 1 - limitar((L - 2.3) * 5); }
      if (c.globalAlpha > .02) {
        c.shadowColor = '#ffd76a'; c.shadowBlur = L ? 22 : 10; const u = p.slice(0, E.n); if (L) u.push(p[0]);
        if (u.length > 1) trazo(c, u, L ? 5 : 3, '#ffe48a'); if (L) trazo(c, [p[0], p[7]], 5, '#ffe48a'); c.shadowBlur = 0;
        p.forEach(([x, z], i) => { const sig = i === E.n && !L; c.save(); if (i > E.n && !L) c.globalAlpha = .5; if (sig) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, z, 15 + Math.sin(t * 5) * 4, 0, TAU); c.stroke(); } estrella(x, z, sig ? 11 : 7, i < E.n ? '#ffe48a' : '#fff'); c.restore(); });
      }
      c.restore();
      const pose = BODA.pide, yo = L > 2.3, X = [W / 2 - 40 * s, W / 2 + 40 * s];
      [A, B].forEach((n, i) => { const pide = i === pose; let po = POSE.sentado(t + i); if (yo) po = E.dijo ? (pide ? POSE.bailar(t, 0) : POSE.bailar(t, 1)) : pide ? POSE.arrodillado() : POSE.sorpresa(t); persona(c, n, { x: X[i] + (yo ? 0 : i ? 10 * s : -20 * s), y, s, dir: i ? -1 : 1, t, k: i, pose: po, accesorio: yo && pide && !E.dijo ? 'anillo' : '' }); });
      if (L > 2.9 && $('#pregunta').hidden && !E.dijo) { $('#pregunta').hidden = false; $('#pregunta h2').textContent = H_.pregunta; }
      if (E.dijo) fuegos(dt);
    },
  },
  { // 4. La fecha
    entra() { cuenta(); },
    dibuja(dt) {
      mundo(c, W, H, g, PAL.noche, 90, t, 30, true); fuegos(dt * .6); if (H < 560) return; const s = Math.min(H * .17, W * .3, 160) / 120, y = g + 24 * U;
      persona(c, A, { x: W / 2 - 17 * s, y, s, dir: 1, t, pose: POSE.abrazo(t) }); persona(c, B, { x: W / 2 + 17 * s, y, s, dir: -1, t, k: 1, pose: POSE.abrazo(t) });
    },
  },
  { entra() { mapa.ir(0, true); }, dibuja(dt) { mapa.tic(dt); } },
  { // 6. Vestidor
    entra() { validar(false); },
    dibuja() {
      const ancho = W >= 820, w = ancho ? W - Math.min(520, W * .5) : W, h = ancho ? H : H * .38 + 26, x = w / 2, y = h * (ancho ? .84 : .88);
      c.fillStyle = '#c2185b'; c.fillRect(0, 0, W, H); const n = Math.ceil(w / 46);
      for (let i = 0; i < n; i++) { const a = i * 46 + Math.sin(t + i) * 3; c.fillStyle = i % 2 ? '#d92b6a' : '#b0124f'; c.fillRect(a, 0, 48, h * .82); }
      c.fillStyle = '#7a0c45'; c.fillRect(0, h * .8, W, H); c.fillStyle = 'rgba(255,240,190,.28)'; c.beginPath(); c.moveTo(x - 24, -10); c.lineTo(x + 24, -10); c.lineTo(x + w * .3, y); c.lineTo(x - w * .3, y); c.fill();
      c.fillStyle = '#ffe48a'; c.beginPath(); c.ellipse(x, y, w * .3, h * .045, 0, 0, TAU); c.fill();
      const no = $('#novoy').checked; persona(c, invitado, { x, y: y + 4, s: Math.min(h * .62, 380) / 120, dir: 1, t, pose: no ? POSE.saludar(t) : POSE.bailar(t * .8) });
    },
  },
  { // 7. La fiesta
    entra() {
      const n = invitado.nombre.trim().split(' ')[0]; $('#finTitulo').textContent = confirmo === 'no' ? `Te vamos a extrañar${n ? ', ' + n : ''}` : `Nos vemos en la pista${n ? ', ' + n : ''}`;
      $('#finTexto').textContent = confirmo ? 'Tu respuesta nos llega cuando tocás “Enviar” en WhatsApp. Mientras tanto, tocá la pista y tirá papelitos.' : 'Tocá la pista y tirá papelitos. ¿Todavía no confirmaste?';
      E = { salto: 0 }; estallar(W / 2, H * .2, 90, { v: 420, max: 3 }); sfx([72, 76, 79, 84]);
    },
    toca(x, y, mueve) { if (mueve && Math.random() < .7) return; estallar(x, y, mueve ? 4 : 28, { v: 340, angulo: -Math.PI / 2, max: 2.2 }); if (!mueve) { E.salto = 1; sfx([79, 84], .06); } },
    dibuja(dt) {
      const piso = H * (W < 820 ? .25 : .33), fin = H; E.salto = Math.max(0, E.salto - dt * 1.8); const gr = c.createLinearGradient(0, 0, 0, piso); gr.addColorStop(0, '#3b1358'); gr.addColorStop(1, '#d1337a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) { const a = Math.sin(t * .7 + i * 1.3) * .5, x = W * (i + .5) / 5; c.fillStyle = COLORES[i]; c.globalAlpha = .13; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + Math.sin(a) * H - 90, H * .8); c.lineTo(x + Math.sin(a) * H + 90, H * .8); c.fill(); } c.globalAlpha = 1;
      const filas = 9; for (let r = 0; r < filas; r++) { const y0 = piso + (fin - piso) * (r / filas) ** 1.6, y1 = piso + (fin - piso) * ((r + 1) / filas) ** 1.6, a0 = 40 + r * 13, a1 = 53 + r * 13; for (let k = -16; k < 16; k++) { c.fillStyle = (k + r) & 1 ? '#7a2a9c' : Math.sin(t * 3 + k * 2 + r) > .75 ? '#ffcf3f' : '#ff6f91'; c.beginPath(); c.moveTo(W / 2 + k * a0, y0); c.lineTo(W / 2 + (k + 1) * a0, y0); c.lineTo(W / 2 + (k + 1) * a1, y1 + 1); c.lineTo(W / 2 + k * a1, y1 + 1); c.fill(); } }
      for (let f = 0; f < 2; f++) { const n = Math.ceil(W / 34), yy = x => H * .1 + f * 26 + Math.sin(x / W * Math.PI * (2 + f)) * 22; c.strokeStyle = '#2c1140'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(i * 34, yy(i * 34)); c.stroke(); for (let i = 0; i <= n; i++) circulo(c, i * 34, yy(i * 34) + 6, 5, Math.sin(t * 4 + i * 2 + f) > -.3 ? '#ffe48a' : '#b9479a'); }
      const s = Math.min(H * .19, W * .3, 180) / 120, base = piso + H * .16, alto = k => Math.abs(Math.sin(E.salto * Math.PI)) * (24 + azar(k) * 26) * s, n = limitar(Math.floor(W / 80), 5, 13);
      for (let i = 0; i < n; i++) { const L = GENTE[i % GENTE.length]; persona(c, L, { x: W * (i + .5) / n, y: piso + 26 + azar(i + 2) * 12 - alto(i), s: s * .62, dir: azar(i + 6) > .5 ? 1 : -1, t, k: i, pose: POSE.bailar(t, i * 1.7) }); }
      const abre = W < 600 ? .27 : .15; persona(c, A, { x: W / 2 - 34 * s, y: base - alto(3), s, dir: 1, t, boda: true, pose: POSE.bailar(t, 0) }); persona(c, B, { x: W / 2 + 34 * s, y: base - alto(4), s, dir: -1, t, k: 1, boda: true, pose: POSE.bailar(t, 0) });
      if (confirmo !== 'no') { const vx = W / 2 + W * abre + 24 * s, vy = base + 14 * s - alto(5); persona(c, invitado, { x: vx, y: vy, s: s * .85, dir: -1, t, pose: POSE.bailar(t, 2) }); c.font = '700 15px Figtree,sans-serif'; const txt = invitado.nombre.trim().split(' ')[0].slice(0, 14) || 'Vos', w = c.measureText(txt).width + 20, tx = limitar(vx, w / 2 + 4, W - w / 2 - 4), ty = vy - 142 * s * .85; rect(c, tx - w / 2, ty - 14, w, 26, 13, '#fff'); c.fillStyle = '#2c1140'; c.textAlign = 'center'; c.fillText(txt, tx, ty + 4); }
    },
  },
];
const PIELES = ['#f4c6a5', '#e2a67e', '#b9774f', '#7d4a32'], PELOS = ['#2a1a1c', '#5a2418', '#c4572a', '#efc15a', '#b9b3c4'];
const GENTE = Array.from({ length: 13 }, (_, i) => ({ pelo: ['corto', 'largo', 'rulos', 'rodete', 'pelado'][i % 5], colorPelo: PELOS[Math.floor(azar(i) * 5)], piel: PIELES[Math.floor(azar(i + 4) * 4)], ropa: i % 5 === 1 || i % 5 === 3 ? 'vestido' : azar(i + 8) > .5 ? 'traje' : 'vestido', colorRopa: ['#22a39a', '#ffcf3f', '#4a7ad2', '#ff8a6b', '#1fa37a', '#b79df0'][i % 6], mono: true, anteojos: i % 4 === 0 }));
GENTE.forEach(p => { if (p.pelo === 'corto' || p.pelo === 'pelado') p.ropa = 'traje'; });

function estrella(x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, k = i % 2 ? r * .4 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); }
function fuegos(dt) { if (Math.random() < dt * 2.4) estallar(W * (.1 + Math.random() * .8), H * (.08 + Math.random() * .35), 38, { tipo: 'luz', v: 230, g: 70, r: 6, max: 1.5, col: COLORES[Math.floor(Math.random() * 6)] }); }
function mostrarFoto(r) {
  const f = $('#foto'), z = $('#fotoImg'); z.textContent = '';
  if (r.foto) { const i = new Image(); i.src = r.foto; i.alt = r.titulo; z.append(i); }
  else { const k = document.createElement('canvas'); k.width = 640; k.height = 380; const q = k.getContext('2d'); q.fillStyle = '#4fc3e8'; q.fillRect(0, 0, 640, 380); circulo(q, 320, 190, 170, '#ffeeb0'); q.translate(320, 190); q.scale(5, 5); (ICONO[r.icono] || ICONO.casa)(q); z.append(k); }
  f.querySelector('b').textContent = r.titulo; f.querySelector('p').textContent = r.texto; f.hidden = false;
}

/* ---------- La propuesta ---------- */
let NO = 0;
$('#si').onclick = () => { if (E.dijo) return; E.dijo = 1; $('#pregunta').hidden = true; relato('¡Dijo que sí!', true); estallar(W / 2, H * .5, 90, { tipo: 'corazon', v: 460, r: 11, max: 3, g: 100 }); sfx([72, 76, 79, 84, 88, 91]); setTimeout(() => cap === 3 && seguir('¿Y cuándo es?', 4), 1600); };
function escapar() { NO++; const b = $('#no'); if (NO >= 4) { b.style.transform = ''; b.textContent = 'Bueno, ¡sí!'; return; } const m = Math.min(W / 2 - 100, 220); b.style.transform = `translate(${(NO % 2 ? 1 : -1) * m * .55}px,${-H * [0, .36, .44, .32][NO]}px) rotate(${NO % 2 ? 8 : -8}deg)`; }
$('#no').onpointerenter = e => { if (e.pointerType === 'mouse' && NO < 4) escapar(); };
$('#no').onclick = () => NO >= 4 ? $('#si').click() : escapar();

/* ---------- Fecha ---------- */
const mayus = s => s[0].toUpperCase() + s.slice(1);
$('#fDia').textContent = mayus(fmt(F, { weekday: 'long' })); $('#fNum').textContent = fmt(F, { day: 'numeric' });
$('#fMes').textContent = `${mayus(fmt(F, { month: 'long' }))} ${fmt(F, { year: 'numeric' })}`;
const horaTxt = fmt(F, { hour: '2-digit', minute: '2-digit', hour12: false }); $('#fHora').textContent = `A las ${horaTxt} · ${BODA.lugares[0].lugar}`;
function cuenta() {
  const d = F - Date.now(); if (d <= 0) { $('#cuenta').textContent = '¡Llegó el día!'; return; }
  const m = Math.floor(d / 6e4); $('#cuenta').innerHTML = [[Math.floor(m / 1440), 'días'], [Math.floor(m / 60) % 24, 'horas'], [m % 60, 'minutos'], [Math.floor(d / 1000) % 60, 'segundos']].map(([n, x]) => `<span><b>${n}</b>${x}</span>`).join('');
}
setInterval(() => cap === 4 && cuenta(), 1000);
const utc = s => new Date(s).toISOString().replace(/[-:]|\.\d+/g, '');
$('#agendar').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `Casamiento de ${A.nombre} y ${B.nombre}`, dates: `${utc(BODA.fecha)}/${utc(BODA.termina)}`, location: BODA.lugares[0].busqueda, details: BODA.lugares.map(l => `${l.nombre}: ${l.lugar}, ${l.direccion} (${l.hora})`).join('\n') });

/* ---------- Mapa ---------- */
const gmaps = l => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(l.busqueda), waze = l => 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent(l.busqueda);
const mapa = (() => {
  const svg = $('#mapaSvg'), L = BODA.lugares, camino = 'M-80 850 C 200 860 110 640 300 600 S 560 720 640 540 S 480 330 650 250 S 900 300 1090 90';
  const EDIF = {
    capilla: '<path d="M-34 0V-46H34V0Z" fill="#fff"/><path d="M-42-44L0-80 42-44Z" fill="#ff3d5a"/><path d="M-12-70V-104H12V-70Z" fill="#fff"/><path d="M-17-102L0-130 17-102Z" fill="#ff3d5a"/><path d="M0-146V-128M-6-139H6" stroke="#2c1140" stroke-width="4"/><path d="M-10 0V-20a10 10 0 0 1 20 0V0Z" fill="#7a3fa8"/><circle cy="-88" r="5" fill="#ffcf3f"/><circle cx="-22" cy="-24" r="6" fill="#4fc3e8"/><circle cx="22" cy="-24" r="6" fill="#4fc3e8"/>',
    salon: '<path d="M-58 0V-48H58V0Z" fill="#ffcf3f"/><path d="M-68-46L-44-80H44L68-46Z" fill="#7a3fa8"/><path d="M-46 0V-24a10 10 0 0 1 20 0V0ZM-10 0V-28a10 10 0 0 1 20 0V0ZM26 0V-24a10 10 0 0 1 20 0V0Z" fill="#fff"/><path d="M-60-50Q-30-30 0-50 30-30 60-50" fill="none" stroke="#2c1140" stroke-width="2"/><g fill="#ff3d5a"><circle cx="-44" cy="-42" r="5"/><circle cx="-24" cy="-40" r="5"/><circle cx="24" cy="-40" r="5"/><circle cx="44" cy="-42" r="5"/></g><path d="M0-80V-112L26-102 0-93" fill="#ff3d5a" stroke="#2c1140" stroke-width="3"/>',
    hotel: '<path d="M-36 0V-96H36V0Z" fill="#ff8a6b"/><path d="M-43-104H43V-92H-43Z" fill="#7a3fa8"/><g fill="#fff6d2"><path d="M-24-82h14v16h-14zM10-82h14v16H10zM-24-54h14v16h-14zM10-54h14v16H10z"/></g><path d="M-10 0V-24H10V0Z" fill="#7a3fa8"/><path d="M8-128a14 14 0 1 0 10 20 12 12 0 0 1-10-20" fill="#ffcf3f"/>',
  };
  const arbol = (x, y, k = 1, col = '#1fa37a') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-26" stroke="#6b3a4a" stroke-width="7"/><circle cy="-40" r="22" fill="${col}"/><circle cx="-7" cy="-46" r="8" fill="#fff" opacity=".22"/></g>`;
  const largoVia = camino.replace('M-80 850', 'M-900 820 L-80 850') + ' L1500 -363';
  let deco = '', guia, largo; svg.innerHTML = `<path d="${camino}" fill="none"/>`; guia = svg.firstChild; largo = guia.getTotalLength();
  const lejos = (x, y) => { for (let i = 0; i <= 60; i++) { const p = guia.getPointAtLength(largo * i / 60); if (Math.hypot(p.x - x, p.y - y) < 62 || (Math.hypot(p.x - x, p.y - 70 - y) < 85)) return false; } return Math.abs(x - 190 - y * .1) > 0 && !(y > 330 && y < 470 && x < 460) && !(Math.hypot(x - 850, y - 640) < 170); };
  const ars = []; for (let i = 0; i < 230; i++) { const x = azar(i) * 1500 - 250, y = azar(i + 500) * 1500 - 250; if (lejos(x, y)) ars.push([x, y, .7 + azar(i + 9) * .7, ['#1fa37a', '#2bb585', '#168a68'][i % 3]]); } deco = ars.sort((a, b) => a[1] - b[1]).map(a => arbol(...a)).join('');
  const vaca = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 0V12M10 0V12" stroke="#2c1140" stroke-width="4"/><rect x="-18" y="-14" width="34" height="18" rx="8" fill="#fff"/><circle cx="-5" cy="-7" r="5" fill="#2c1140"/><rect x="11" y="-21" width="13" height="13" rx="5" fill="#fff"/><circle cx="20" cy="-16" r="1.7" fill="#2c1140"/></g>`;
  const pts = L.map((_, i) => guia.getPointAtLength(largo * (.17 + .66 * i / Math.max(1, L.length - 1))));
  svg.innerHTML = `<rect x="-900" y="-900" width="2800" height="2800" fill="#7ccf8a"/><g fill="#94dc97"><ellipse cx="250" cy="170" rx="300" ry="120"/><ellipse cx="820" cy="880" rx="330" ry="130"/><ellipse cx="60" cy="1050" rx="280" ry="120"/></g><g stroke="#ffdf7e" stroke-width="13"><path d="M330 850l150-34M345 884l150-34M360 918l150-34M375 952l150-34"/></g>
  <path d="M-900 420C-400 300 0 330 200 400S 520 420 740 640 S 1200 700 1900 620" fill="none" stroke="#4fc3e8" stroke-width="58"/><ellipse cx="850" cy="640" rx="150" ry="86" fill="#4fc3e8"/><path d="M800 620h44M850 660h60M790 670h30" stroke="#d5f4ff" stroke-width="5" stroke-linecap="round"/>
  <path d="${largoVia}" fill="none" stroke="#2c1140" stroke-opacity=".18" stroke-width="42" transform="translate(0 6)"/><path d="${largoVia}" fill="none" stroke="#fff3d6" stroke-width="36"/><path d="${largoVia}" fill="none" stroke="#f3a35c" stroke-width="4" stroke-dasharray="14 16"/>
  ${deco}${vaca(430, 170)}${vaca(490, 200)}${vaca(560, 890)}
  ${L.map((l, i) => `<g class="pin" data-i="${i}" transform="translate(${pts[i].x} ${pts[i].y - 22})"><g class="bot"><ellipse rx="62" ry="10" fill="#2c1140" opacity=".2"/>${EDIF[l.dibujo] || EDIF.salon}</g></g>`).join('')}
  <g id="auto"><g id="autoD"><ellipse cy="9" rx="34" ry="6" fill="#2c1140" opacity=".25"/><path d="M-30-6L-50 0M-30-4L-56 6" stroke="#fff" stroke-width="1.6"/><rect x="-58" y="-3" width="9" height="9" rx="2" fill="#ffcf3f"/><rect x="-64" y="4" width="9" height="9" rx="2" fill="#ff8fa9"/><path d="M-32 4V-8Q-30-14-20-14L-12-29H12L22-14Q33-13 33-4V4Z" fill="#ff3d5a"/><path d="M-13-14L-8-25H0V-14ZM4-14V-25H10L16-14Z" fill="#d5f4ff"/><circle cx="-18" cy="5" r="8" fill="#2c1140"/><circle cx="18" cy="5" r="8" fill="#2c1140"/><circle cx="-18" cy="5" r="3" fill="#fff"/><circle cx="18" cy="5" r="3" fill="#fff"/><path d="M0-31c-14-11-6-18 0-12 6-6 14 1 0 12" fill="#ffcf3f"/></g></g>
  <g id="nubes" fill="#fff" opacity=".8"><path d="M0 0h110a24 24 0 0 0-14-44 38 38 0 0 0-70 2A22 22 0 0 0 0 0"/><path transform="translate(560 640)" d="M0 0h110a24 24 0 0 0-14-44 38 38 0 0 0-70 2A22 22 0 0 0 0 0"/></g>`;
  guia = document.createElementNS('http://www.w3.org/2000/svg', 'path'); guia.setAttribute('d', camino);
  const den = i => .17 + .66 * i / Math.max(1, L.length - 1); let sel = 0, pos = 0, dir = 1, vb = { x: 400, y: 500, z: 900 }, meta = null, viaja = false;
  $('#solapas').innerHTML = L.map((l, i) => `<button type="button" data-i="${i}">${esc(l.nombre)}</button>`).join('');
  $('#solapas').onclick = e => { const b = e.target.closest('button'); if (b) api.ir(+b.dataset.i); };
  // El punto elegido queda en el área que la tarjeta no tapa
  const foco = (x, y, z) => { const e = Math.max(W, H) / z, tj = $('.mapa .tarjeta').offsetHeight; return W >= 820 ? { x: x - 200 / e, y: y - 40, z } : { x, y: y + tj / 2 / e - 60, z }; };
  const api = {
    ir(i, ya) {
      sel = i; viaja = true; if (ya) pos = 0; const l = L[i];
      $('#ficha').innerHTML = `<h2>${esc(l.lugar)}</h2><p><span class="hora">${esc(l.hora)}</span> · ${esc(l.direccion)}</p><p>${esc(l.nota)}</p><div class="fila"><a href="${gmaps(l)}" target="_blank" rel="noopener">Abrir en Google Maps</a><a href="${waze(l)}" target="_blank" rel="noopener">Abrir en Waze</a></div>`;
      $$('#solapas button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $$('.pin').forEach((p, k) => p.classList.toggle('sel', k === i)); meta = null; if (ya) vb = foco(500, 450, 1000);
    },
    tic(dt) {
      const m = den(sel), d = m - pos; if (Math.abs(d) > .002) { dir = Math.sign(d); pos += calma.matches ? d : dir * Math.min(Math.abs(d), dt * .3); } else if (viaja) { viaja = false; sfx([76, 81]); }
      const p = guia.getPointAtLength(largo * pos); $('#auto').setAttribute('transform', `translate(${p.x} ${p.y + (viaja ? Math.sin(t * 24) * 1.5 : 0)})`); $('#autoD').setAttribute('transform', `scale(${dir} 1)`);
      if (viaja) meta = foco(p.x, p.y, vb.zz || 780); if (meta) { const k = calma.matches ? 1 : 1 - Math.exp(-dt * 3.5); for (const q of 'xyz') vb[q] += (meta[q] - vb[q]) * k; }
      if (!calma.matches) $('#nubes').setAttribute('transform', `translate(${(t * 12) % 1500 - 300} 210)`);
      svg.setAttribute('viewBox', `${vb.x - vb.z / 2} ${vb.y - vb.z / 2} ${vb.z} ${vb.z}`);
    },
    zoom(k) { const z = limitar((meta?.z || vb.z) * k, 380, 1300); vb.zz = z; meta = { x: meta?.x ?? vb.x, y: meta?.y ?? vb.y, z }; },
  };
  let ag = null; svg.onpointerdown = e => { ag = { x: e.clientX, y: e.clientY, m: 0, i: e.target.closest('.pin')?.dataset.i }; svg.setPointerCapture(e.pointerId); };
  svg.onpointermove = e => { if (!ag) return; const k = vb.z / Math.max(W, H), dx = e.clientX - ag.x, dy = e.clientY - ag.y; ag.m += Math.abs(dx) + Math.abs(dy); if (ag.m > 8) { vb.x = limitar(vb.x - dx * k, 0, 1000); vb.y = limitar(vb.y - dy * k, 0, 1100); meta = null; viaja = false; } ag.x = e.clientX; ag.y = e.clientY; };
  svg.onpointerup = () => { if (ag && ag.m <= 8 && ag.i != null) api.ir(+ag.i); ag = null; }; svg.onpointercancel = () => ag = null;
  svg.addEventListener('wheel', e => { e.preventDefault(); api.zoom(e.deltaY > 0 ? 1.12 : .89); }, { passive: false });
  const [mas, menos] = $$('#zoom button'); mas.onclick = () => api.zoom(.78); menos.onclick = () => api.zoom(1.28);
  return api;
})();

/* ---------- Personaje y confirmación ---------- */
const OPC = [['Pelo', 'pelo', [['largo', 'Largo'], ['corto', 'Corto'], ['rulos', 'Rulos'], ['rodete', 'Rodete'], ['pelado', 'Sin pelo']]], ['Tono', 'colorPelo', PELOS.map((x, i) => [x, ['Negro', 'Castaño', 'Pelirrojo', 'Rubio', 'Canoso'][i]])], ['Piel', 'piel', PIELES.map((x, i) => [x, ['Clara', 'Trigueña', 'Morena', 'Oscura'][i]])], ['Ropa', 'ropa', [['vestido', 'Vestido'], ['traje', 'Traje']]], ['Color', 'colorRopa', [['#8f4bb0', 'Violeta'], ['#22a39a', 'Turquesa'], ['#ffcf3f', 'Amarillo'], ['#4a7ad2', 'Azul'], ['#ff6b57', 'Coral'], ['#ffffff', 'Blanco']]], ['Extras', '', [['barba', 'Barba'], ['anteojos', 'Anteojos']]]];
function armador() {
  $('#armador').innerHTML = OPC.map(([n, k, ops]) => `<div class="grupo" role="group" aria-label="${n}"><b>${n}</b><div class="ops">${ops.map(([v, x]) => `<button type="button" data-k="${k || v}" data-v="${v}" aria-pressed="${k ? invitado[k] === v : invitado[v]}" ${v[0] === '#' ? `class="col" style="--c:${v}" aria-label="${x}" title="${x}"` : ''}>${v[0] === '#' ? '' : x}</button>`).join('')}</div></div>`).join('');
}
$('#armador').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset; $('#aviso').textContent = '';
  if (v === '#ffffff') { $('#aviso').textContent = 'Ese color ya está reservado para esa noche. Elegí otro.'; sfx([55, 51], .1); return; }
  if (k === v) invitado[k] = !invitado[k]; else invitado[k] = v; sfx([79]); armador(); $(`#armador [data-k="${k}"][data-v="${v}"]`).focus({ preventScroll: true });
};
const val = i => $('#' + i).value.trim();
function validar(marca) {
  invitado.nombre = val('nombre'); const si = $('#voy').checked; $('#soloSi').hidden = !si; const falta = !invitado.nombre;
  if (marca || !falta) { $('#error').textContent = falta ? 'Escribí tu nombre para que sepamos quién confirma.' : ''; $('#nombre').setAttribute('aria-invalid', falta); }
  const l = [`Hola, soy ${invitado.nombre}.`, si ? `¡Voy al casamiento de ${A.nombre} y ${B.nombre}!` : `No voy a poder ir al casamiento de ${A.nombre} y ${B.nombre}.`];
  if (si) { l.push(`Somos: ${val('cantidad')}`, `Comida: ${val('comida')}`); if (val('cancion')) l.push(`Canción: ${val('cancion')}`); } if (val('mensaje')) l.push(`Mensaje: ${val('mensaje')}`);
  $('#enviar').href = `https://wa.me/${BODA.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(l.join('\n'))}`; return !falta;
}
$('#formulario').oninput = () => validar(false); $('#formulario').onsubmit = e => { e.preventDefault(); $('#enviar').click(); };
$('#enviar').onclick = e => { if (!validar(true)) { e.preventDefault(); $('#nombre').focus(); return; } confirmo = $('#voy').checked ? 'si' : 'no'; setTimeout(() => irA(7), 500); };
$('#dress').textContent = `Vestimenta: ${BODA.vestimenta.toLowerCase()}. Armá tu personaje y miralo bailar.`;
$('#limite').textContent = `Confirmá antes del ${fmt(new Date(BODA.confirmarAntes), { day: 'numeric', month: 'long' })}.`;
$('#regalo').textContent = BODA.regalo.texto; $('#alias').textContent = BODA.regalo.alias;
$('#copiar').onclick = async e => { try { await navigator.clipboard.writeText(BODA.regalo.alias); e.target.textContent = 'Alias copiado'; } catch { e.target.textContent = 'Copialo a mano'; } setTimeout(() => $('#copiar').textContent = 'Copiar alias', 2200); };

/* ---------- Datos, portada y botones ---------- */
document.title = `${A.nombre} y ${B.nombre} se casan`; $('#nomA').textContent = A.nombre; $('#nomB').textContent = B.nombre; $('#ejemplo').hidden = !BODA.esEjemplo;
$('#dTit').textContent = `${A.nombre} y ${B.nombre} se casan`; $('#dFecha').textContent = mayus(fmt(F, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + `, ${horaTxt}`;
$('#dLugares').innerHTML = BODA.lugares.map(l => `<div><b>${esc(l.nombre)}: ${esc(l.lugar)}</b>${esc(l.hora)} · ${esc(l.direccion)}<br><a href="${gmaps(l)}" target="_blank" rel="noopener">Cómo llegar</a></div>`).join('');
$('#dRopa').textContent = 'Vestimenta: ' + BODA.vestimenta.toLowerCase() + '.'; $('#indice').innerHTML = CAPS.map((n, i) => `<button data-ir="${i}">${n}</button>`).join('');
const abrir = () => $('#datos').showModal(); $('#abrirDatos').onclick = $('#directo').onclick = abrir; $('#cerrarDatos').onclick = () => $('#datos').close();
$('#datos').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
$('#empezar').onclick = () => { if (!ac) musica(true); irA(1); }; $('#musica').onclick = () => musica(!suena);

/* ---------- Controles: tocar, mantener o teclado ---------- */
const presiona = si => { apretado = si; $$('.accion').forEach(b => b.classList.toggle('apretado', si)); };
let dedo = false;
lienzo.addEventListener('pointerdown', e => { dedo = true; presiona(true); if (cap === 2) ESC[2].accion(); ESC[cap].toca?.(e.clientX, e.clientY); });
lienzo.addEventListener('pointermove', e => { if (dedo) ESC[cap].toca?.(e.clientX, e.clientY, true); });
$$('.accion').forEach(b => b.addEventListener('pointerdown', () => { presiona(true); ESC[cap].accion?.(); }));
for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { dedo = false; presiona(false); });
$('#escena').addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,a')) e.preventDefault(); });
const TECLA = [' ', 'ArrowRight', 'ArrowUp', 'Enter'];
window.addEventListener('keydown', e => { if (!TECLA.includes(e.key) || $('#datos').open || cap < 1 || cap > 3 || e.target.closest('button:not(.accion),a,input,select,textarea')) return; e.preventDefault(); if (!e.repeat) { presiona(true); ESC[cap].accion?.(); } });
window.addEventListener('keyup', e => { if (TECLA.includes(e.key)) presiona(false); });

/* ---------- Bucle ---------- */
function medir() {
  W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 2); lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  g = H - Math.max(H < 560 ? 116 : 176, H * .25); U = limitar(H / 800, .62, 1.15);
  const mas = Math.max(A.nombre.length, B.nombre.length); $('#escena').style.setProperty('--tam', Math.min(150, H * .16, (W / 2 - 34) / (mas * .66)) + 'px');
}
addEventListener('resize', medir); medir();
let antes = 0;
function cuadro(ms) {
  requestAnimationFrame(cuadro); const dt = Math.min(.04, (ms - antes) / 1000 || 0); antes = ms; t += dt;
  c.save(); ESC[cap].dibuja(dt); c.restore(); if (cap !== 5) dibujarParts(dt);
  if (pendiente != null) { iris -= dt * 2.6; if (iris <= 0) { iris = 0; const n = pendiente; pendiente = null; entrar(n); } } else if (iris < 1) iris = Math.min(1, iris + dt * 1.8);
  if (iris < 1) { c.fillStyle = '#2c1140'; c.beginPath(); c.rect(0, 0, W, H); if (iris > .01) caminoCorazon(c, W / 2, H / 2, iris * iris * Math.hypot(W, H) * 1.1); c.fill('evenodd'); }
  $('#escena').classList.toggle('tapado', iris < .9);
}

/* Si la página se actualiza mientras alguien escribe, no pierde nada */
const CAMPOS = ['nombre', 'cantidad', 'comida', 'cancion', 'mensaje'];
function arrancar(d) {
  if (d?.inv) { Object.assign(invitado, d.inv); CAMPOS.forEach(i => { if (d.f?.[i] != null) $('#' + i).value = d.f[i]; }); if (d.no) $('#novoy').checked = true; confirmo = d.confirmo || ''; }
  armador(); validar(false); entrar(d?.cap || 0); requestAnimationFrame(cuadro);
}
const caliente = window.claude?.hot; caliente?.snapshot?.(() => ({ cap, inv: { ...invitado }, f: Object.fromEntries(CAMPOS.map(i => [i, $('#' + i).value])), no: $('#novoy').checked, confirmo }));
if (caliente?.ready) caliente.ready(arrancar); else arrancar(caliente?.data);
