/* El recorrido: sobre, mapa, civil, iglesia, salón y confirmación. */
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const lienzo = $('#lienzo'), c = lienzo.getContext('2d'), calma = matchMedia('(prefers-reduced-motion: reduce)');
const NOV = BODA.novios, LUG = BODA.lugares, CLAVES = ['civil', 'iglesia', 'salon'];
const ZONA = 'America/Argentina/Buenos_Aires', fmt = (d, o) => new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, ...o }).format(new Date(d));
const mayus = s => s[0].toUpperCase() + s.slice(1), hora = d => fmt(d, { hour: '2-digit', minute: '2-digit', hour12: false }), dia = d => mayus(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }));
const AL = ['al Civil', 'a la Iglesia', 'al Salón'], NOMBRES = `${NOV[0].nombre} y ${NOV[1].nombre}`;

let W = 0, H = 0, D = 1, cap = '', t = 0, E = {}, destino = null, reloj0 = 0, confirmo = '', firma = null;
const hechos = [false, false, false], pinta = [0, 0, 0]; let pos = 0; // pos: 0 a 3 sobre el camino
const invitado = { pelo: 'rulos', colorPelo: '#6b3a28', piel: '#dba582', ropa: 'vestido', color: '#7d1a35' };

/* ---------- Pétalos y luces ---------- */
let parts = [];
function soltar(x, y, n, o = {}) {
  if (calma.matches) n = Math.ceil(n / 5);
  for (let i = 0; i < n && parts.length < 260; i++) { const a = o.a != null ? o.a + (Math.random() - .5) * 1.4 : Math.random() * TAU, v = (o.v ?? 150) * (.3 + Math.random()); parts.push({ x: x + (Math.random() - .5) * (o.ancho || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 60, luz: o.luz, col: o.col || PETALOS[i % 5], r: (o.r || 7) * (.6 + Math.random() * .8), vida: 0, max: (o.max || 4) * (.6 + Math.random() * .6), giro: Math.random() * 6, k: Math.random() * 6 }); }
}
function dibujarParts(dt) {
  parts = parts.filter(p => (p.vida += dt) < p.max && p.y < H + 30);
  for (const p of parts) {
    p.vy += p.g * dt; p.vx *= 1 - dt * 1.1; p.vy *= 1 - dt * .7; p.x += (p.vx + Math.sin(t * 1.6 + p.k) * 24) * dt; p.y += p.vy * dt; p.giro += dt * 1.6; c.globalAlpha = limitar((p.max - p.vida) * 1.6);
    if (p.luz) { luz(c, p.x, p.y, p.r * 2.4, p.col, .9); circulo(c, p.x, p.y, p.r * .3, '#fff8e0'); }
    else { c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.scale(1, .35 + Math.abs(Math.cos(p.giro * 1.3)) * .65); c.fillStyle = p.col; c.beginPath(); c.moveTo(0, p.r); c.bezierCurveTo(-p.r * 1.1, p.r * .2, -p.r * .8, -p.r, 0, -p.r * .8); c.bezierCurveTo(p.r * .8, -p.r, p.r * 1.1, p.r * .2, 0, p.r); c.fill(); c.restore(); }
  } c.globalAlpha = 1;
}

/* ---------- Música: vals propio, tipo cajita musical ---------- */
let ac = null, sale = null, suena = false, reloj = 0, prox = 0, paso = 0;
const BAJO = [48, 45, 41, 43, 48, 40, 41, 43], ACORDE = [[64, 67], [60, 64], [60, 65], [59, 65], [64, 67], [59, 64], [60, 65], [59, 62]], MELO = [76, 0, 79, 84, 0, 79, 81, 0, 77, 79, 0, 74, 76, 79, 84, 83, 0, 79, 81, 77, 74, 72, 0, 0];
function nota(m, cu, dura, vol) { if (!ac || !suena) return; for (const [k, q] of [[1, 1], [2, .22], [4, .08]]) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = 440 * 2 ** ((m - 69) / 12) * k; v.gain.setValueAtTime(0, cu); v.gain.linearRampToValueAtTime(vol * q, cu + .01); v.gain.exponentialRampToValueAtTime(.0001, cu + dura / Math.sqrt(k)); o.connect(v).connect(sale); o.start(cu); o.stop(cu + dura + .05); } }
const sfx = (ns, sep = .09) => ac && ns.forEach((n, i) => nota(n, ac.currentTime + i * sep, 1.1, .16));
function compas() { while (prox < ac.currentTime + .5) { const b = paso % 24, k = Math.floor(b / 3); if (b % 3 === 0) nota(BAJO[k], prox, 1.8, .15); else ACORDE[k].forEach(n => nota(n, prox, .8, .035)); if (MELO[b] && paso >= 24) nota(MELO[b], prox, 1.7, .09); prox += .5; paso++; } }
function musica(si) {
  try { if (si && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sale = ac.createGain(); sale.gain.value = .5; sale.connect(ac.destination); } suena = si; clearInterval(reloj); if (si) { ac.resume(); prox = ac.currentTime + .1; reloj = setInterval(compas, 150); } } catch { suena = false; }
  $('#musica').textContent = 'Música: ' + (suena ? 'sí' : 'no'); $('#musica').setAttribute('aria-pressed', suena);
}
document.addEventListener('visibilitychange', () => { if (!ac) return; clearInterval(reloj); if (document.hidden) ac.suspend(); else if (suena) musica(true); });

/* ---------- Guía, recorrido y ficha de cada lugar ---------- */
function guia(tit, txt, n, de) { $('#guia').hidden = !tit; $('#gTit').textContent = tit || ''; $('#gTxt').textContent = txt || ''; progreso(n, de); }
function progreso(n, de) { $('#gProg').innerHTML = de ? Array.from({ length: de }, (_, i) => `<i class="${i < n ? 'si' : ''}"></i>`).join('') : ''; }
function pasos() {
  const v = cap !== 'sobre'; $('#pasos').hidden = !v; $('#escena').classList.toggle('sinpasos', !v);
  $('#pasos').innerHTML = [...LUG.map(l => l.nombre), 'Confirmar'].map((n, i) => { const k = CLAVES[i] || 'confirmar', ac_ = cap === k || (cap === 'mapa' && i === prox_()), li = i < 3 ? hechos[i] : !!confirmo; return `<button data-paso-ir="${i}" data-estado="${li ? 'listo' : ''}" ${ac_ ? 'aria-current="step"' : ''}>${esc(n)}</button>`; }).join('');
}
const prox_ = () => { const i = hechos.indexOf(false); return i < 0 ? 3 : i; };
$('#pasos').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.pasoIr; if (i === 3 || hechos[i]) return irA(i === 3 ? 'confirmar' : CLAVES[i]); if (cap !== 'mapa' && cap !== CLAVES[i]) irA('mapa'); else if (i > prox_()) $('#gTxt').textContent = `Primero pasá por ${['el Civil', 'la Iglesia'][prox_()] || 'el Salón'}. Si estás con poco tiempo, tocá “Ver datos”.`; };
const gmaps = l => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(l.busqueda), waze = l => 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent(l.busqueda);
const utc = s => new Date(s).toISOString().replace(/[-:]|\.\d+/g, ''), agenda = l => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${l.nombre}: casamiento de ${NOMBRES}`, dates: `${utc(l.cuando)}/${utc(l.termina)}`, location: l.busqueda, details: l.nota });
const enlaces = l => `<div class="fila"><a href="${esc(gmaps(l))}" target="_blank" rel="noopener">Cómo llegar</a><a href="${esc(waze(l))}" target="_blank" rel="noopener">Waze</a><a href="${esc(agenda(l))}" target="_blank" rel="noopener">Agendar</a></div>`;
function completar(i, frase) {
  hechos[i] = true; E.fin = true; const l = LUG[i]; guia(); pasos(); $$('section.activa>*').forEach(x => x.hidden = true);
  $('#ficha').innerHTML = `<h2 tabindex="-1">${esc(frase || l.lugar)}</h2><p class="cuando">${esc(dia(l.cuando))}, ${hora(l.cuando)}</p><p>${frase ? `<b>${esc(l.lugar)}</b><br>` : ''}${esc(l.direccion)}</p><p>${esc(l.nota)}</p>${enlaces(l)}<button class="grande" data-ir="${i < 2 && !hechos[i + 1] ? 'mapa' : 'confirmar'}">${i < 2 && !hechos[i + 1] ? 'Seguir ' + AL[i + 1] : 'Confirmar asistencia'}</button>${frase ? '' : `<button class="enlace" data-otra="${i}">Jugar otra vez</button>`}`;
  $('#ficha').hidden = false; $('#ficha h2').focus({ preventScroll: true });
}
function irA(k) { if (destino) return; $('#datos').close(); if (calma.matches) return entrar(k); destino = k; reloj0 = t; $('#escena').classList.add('tapado'); }
function entrar(k, otra) {
  cap = k; destino = null; parts = []; dedo = null; $('#ficha').hidden = true; $('#escena').classList.remove('tapado'); guia();
  $$('section').forEach(s => s.classList.toggle('activa', s.dataset.cap === k)); E = {}; const i = CLAVES.indexOf(k); lienzo.style.cursor = 'default';
  if (i >= 0 && hechos[i] && !otra) { ESC[k].entra(); ESC[k].terminado?.(); completar(i); } else ESC[k].entra?.(); pasos();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-datos],[data-otra],[data-salto]'); if (!b) return;
  if (b.dataset.ir) irA(b.dataset.ir); else if (b.dataset.otra) { hechos[b.dataset.otra] = false; entrar(CLAVES[b.dataset.otra], true); } else $('#datos').showModal();
});

/* ---------- Fondos fijos: se pintan una sola vez por tamaño ---------- */
let fondos = {};
function fondo(k, fn) { let f = fondos[k]; if (!f) { f = fondos[k] = lienzoNuevo(W * D, H * D); const q = f.getContext('2d'); q.scale(D, D); fn(q, W, H); grano(q); } c.drawImage(f, 0, 0, W, H); }
let papel; function grano(q) { if (!papel) { papel = lienzoNuevo(160, 160); const k = papel.getContext('2d'), d = k.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 13; } k.putImageData(d, 0, 0); } q.fillStyle = q.createPattern(papel, 'repeat'); q.fillRect(0, 0, W, H); }
function pulso(x, y, r = 24, col = '#fff') { const q = calma.matches ? .4 : (t * .7) % 1; c.strokeStyle = alfa(col, 1 - q); c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * (.6 + q), 0, TAU); c.stroke(); }

const ESC = {
  /* ===== Sobre ===== */
  sobre: {
    entra() { Sobre.olvidar(); $('#lacre').hidden = $('#pista').hidden = false; Sobre.ubicar(); },
    toca(x, y, mueve) { if (!mueve && Sobre.toca(x, y)) abrirSobre(); }, accion() { abrirSobre(); },
    dibuja(dt) {
      fondo('mesa', (q, w, h) => { q.fillStyle = degrade(q, 0, 0, w, h, '#ffffff', '#faf6f4', '#f1e8e5'); q.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = w * i / 8; q.fillStyle = degrade(q, x - 60, 0, x + 60, 0, 'rgba(255,255,255,0)', 'rgba(255,240,236,.16)', 'rgba(120,40,60,.05)', 'rgba(255,255,255,0)'); q.fillRect(x - 60, 0, 120, h); } });
      // sombras de hojas que se mueven con la luz
      if (!sombra) { sombra = lienzoNuevo(110, 110); const q = sombra.getContext('2d'); for (let i = 0; i < 11; i++) rama(q, 14 + azar(i) * 30, 100, 50 + azar(i + 4) * 60, .2 + i * .1, '#7a2d48'); }
      c.save(); c.globalAlpha = .13; c.imageSmoothingQuality = 'high'; const m = calma.matches ? 0 : Math.sin(t * .5); c.translate(-W * .06, H * .02); c.rotate(m * .025); c.drawImage(sombra, 0, 0, Math.max(W, H) * .95, Math.max(W, H) * .95); c.restore();
      const r = limitar(Math.min(W * .2, H * .16), 62, 135), px = (mira.x - .5) * -14, py = (mira.y - .5) * -10; for (const [x, y, k, s] of [[0, H, 1.25, 4], [W, H * .02, 1.2, 12], [W, H, .9, 21], [0, H * .06, .75, 33]]) { c.save(); c.shadowColor = 'rgba(79,18,41,.28)'; c.shadowBlur = 0; ramillete(c, x + px * k, y + py * k, r * k, 9, s, t); c.restore(); }
      if (Sobre.dibuja()) { entrar('mapa'); return; } if (!Sobre.abre() && Math.random() < dt * .6) soltar(Math.random() * W, -10, 1, { v: 10, g: 26, max: 11 });
    },
  },
  /* ===== Mapa ===== */
  mapa: {
    entra() { const i = Math.min(2, prox_()); E = estadoMapa(); E.foto = false; if (pos < i) pos = i; if (prox_() === 3) return irA('confirmar'); if (i || pos > .01) this.contar(); else guia(`${NOMBRES} se casan`, `${FECHA}. Acompañalos hasta el Civil.`); $('#caminar').textContent = `Caminar ${AL[i]}`; if (pos >= E.lim) this.llegar(); E.cam = null; },
    toca(x, y, mueve) { if (E.llego) { const q = this.pant(PARADA[E.i]); if (!mueve && Math.abs(q[0] - x) < 90 && y < q[1] + 20 && y > q[1] - 170) irA(CLAVES[E.i]); return; } E.auto = false; const w = [(x - E.ox) / E.e, (y - E.oy) / E.e]; let mej = 1e9, mp = pos; for (let p = pos; p <= Math.min(E.lim, pos + .5); p += .01) { const q = punto(p), d = Math.hypot(q.x - w[0], q.y - 30 - w[1]); if (d < mej) { mej = d; mp = p; } } if (mej < 170) E.meta = mp; },
    contar() { E.conto = true; guia(LUG[E.i].historia, `Llevá a los novios ${AL[E.i]}: arrastralos por el camino o tocá el botón.`); },
    suelta() { E.meta = null; }, accion() { E.llego ? irA(CLAVES[E.i]) : E.auto = true; },
    pant: p => [p[0] * E.e + E.ox, p[1] * E.e + E.oy],
    llegar() { E.llego = true; E.meta = null; sfx([72, 76, 79, 84]); guia(`Llegaron ${AL[E.i]}`, 'El lugar cobró color. Entrá para jugar y ver los datos.'); $('#caminar').textContent = `Entrar ${AL[E.i]}`; const q = E.e ? this.pant(PARADA[E.i]) : null; if (q) soltar(q[0], q[1] - 70, 34, { v: 220 }); },
    dibuja(dt) {
      if (!mapas) { mapas = [false, true].map(col => { const k = lienzoNuevo(1920, 2080), q = k.getContext('2d'); q.scale(1.6, 1.6); pintarMapa(q, col); return k; }); mezclaMapa = lienzoNuevo(1920, 2080); mezclaMapa.getContext('2d').drawImage(mapas[0], 0, 0); mancha([165, 1100], 150, 1); pinta.forEach((p, i) => p && mancha(PARADA[i], 330, 1)); }
      let anda = false; if (!E.llego) { const m = E.auto ? E.lim : E.meta; if (m != null && m > pos + .003) { pos = Math.min(m, pos + dt * (calma.matches ? 3 : .2)); anda = true; if (!E.conto) this.contar(); const q = punto(pos); mancha([q.x, q.y], 52, .3); if (Math.random() < dt * 9 && E.e) { const s = this.pant([q.x, q.y]); soltar(s[0], s[1] - 6, 1, { v: 24, g: 10, max: 2.4, r: 5 }); } } if (pos >= E.lim - .004) { pos = E.lim; this.llegar(); } }
      if (E.llego && pinta[E.i] < 1) { pinta[E.i] = calma.matches ? 1 : Math.min(1, pinta[E.i] + dt / 2.4); mancha(PARADA[E.i], 330 * suave(pinta[E.i]), pinta[E.i] === 1 ? 1 : .3); }
      const q = punto(pos), m = PARADA[E.i], e = Math.max(W / 1200, H / 1300, Math.min(W / 560, H / 640)), k = E.llego ? 1 : .42, ob = { x: mezcla(q.x, m[0], k), y: mezcla(q.y, m[1], k) - (E.llego ? 40 : 60) }; if (!E.cam || calma.matches) E.cam = ob; else for (const a of 'xy') E.cam[a] += (ob[a] - E.cam[a]) * (1 - Math.exp(-dt * 2.4));
      const hw = W / 2 / e, hh = H / 2 / e, x = limitar(E.cam.x, hw, 1200 - hw), y = limitar(E.cam.y, hh, 1300 - hh); E.e = e; E.ox = W / 2 - x * e; E.oy = H / 2 - y * e;
      c.save(); c.translate(E.ox, E.oy); c.scale(e, e); c.drawImage(mezclaMapa, 0, 0, 1200, 1300);
      LUG.forEach((l, i) => { const [a, b] = PARADA[i], act = i === E.i, li = hechos[i], y = b + 34; c.font = '600 28px "Cormorant Garamond",serif'; c.textAlign = 'center'; const tx = (li ? '✓ ' : '') + l.nombre, w = c.measureText(tx).width + 34; caja(c, a - w / 2, y, w, 40, 20, act ? '#6e1029' : 'rgba(255,250,247,.94)'); c.fillStyle = act ? '#fff' : '#3a1a2a'; c.fillText(tx, a, y + 28); });
      if (!E.llego && !anda) { const a = punto(Math.min(E.lim, pos + .16)), b = punto(Math.min(E.lim, pos + .32)); for (const [z, d] of [[a, 0], [b, .4]]) { const f = .35 + .65 * Math.abs(Math.sin(t * 2.4 - d * 2)); circulo(c, z.x, z.y, 9 * f + 2, alfa('#6e1029', f)); } }
      const dir = punto(Math.min(3, pos + .02)).x >= q.x ? 1 : -1, sa = .64, f = anda ? t * 7 : null; circulo(c, q.x, q.y - 40, 62, 'rgba(255,250,247,.35)');
      figura(c, NOV[0], { x: q.x - 13, y: q.y + 4, s: sa, dir, t, estilo: 'civil', paso: f, manoF: dir > 0 ? [17, -80] : undefined, manoA: dir < 0 ? [-17, -80] : undefined }); figura(c, NOV[1], { x: q.x + 13, y: q.y + 6, s: sa, dir, t, k: 1, estilo: 'civil', paso: f == null ? null : f + 1, manoA: dir > 0 ? [-20, -80] : undefined, manoF: dir < 0 ? [20, -80] : undefined }); c.restore();
      if (!E.llego && !anda && !dedo && !E.foto) { const z = this.pant([q.x, q.y - 45]); pulso(z[0], z[1], 58, '#6e1029'); }
    },
  },
  /* ===== Civil: encontrar cuatro cosas y firmar ===== */
  civil: {
    cosas: ['DNI', 'Lapicera', 'Ramo', 'Libreta'],
    entra() { E = { ya: [0, 0, 0, 0], pista: [0, 0, 0, 0], quieto: 0, sello: 0 }; $('#firma').hidden = true; const z = $('#cosas'); z.hidden = false; z.innerHTML = this.cosas.map((n, i) => `<button data-c="${i}"><canvas width="84" height="84"></canvas><span>${n}</span></button>`).join(''); $$('#cosas canvas').forEach((k, i) => { const q = k.getContext('2d'); q.translate(42, 42); q.scale(1.9, 1.9); OBJETO[i](q); }); guia('Faltan cuatro cosas para el sí', 'Buscalas y tocalas. ¿No ves alguna? Tocá su nombre y te damos una pista.', 0, 4); },
    terminado() { E.ya = [1, 1, 1, 1]; E.sello = 1; },
    hallar(i) { if (E.ya[i] || E.fin) return; E.ya[i] = .001; E.quieto = 0; const b = $$('#cosas button')[i], q = geoCivil(W, H).objs[i], n = E.ya.filter(Boolean).length; b.classList.add('si'); b.disabled = true; soltar(q[0], q[1], 14, { v: 120, r: 5, max: 1.6 }); sfx([72 + n * 2, 79 + n * 2]); progreso(n, 4); $('#gTxt').textContent = n < 4 ? `Muy bien. ${n === 3 ? 'Falta una' : 'Faltan ' + (4 - n)}.` : '¡Están todas!'; if (n === 4) setTimeout(() => cap === 'civil' && !E.fin && this.firmar(), calma.matches ? 0 : 1100); },
    firmar() { $('#cosas').hidden = true; guia(); $('#firma').hidden = false; pad.medir(); },
    toca(x, y, mueve) { if (mueve || E.fin) return; let b = -1, d = 40; geoCivil(W, H).objs.forEach((q, i) => { const k = Math.hypot(q[0] - x, q[1] - y); if (!E.ya[i] && k < d) { d = k; b = i; } }); if (b >= 0) this.hallar(b); else soltar(x, y, 2, { v: 40, r: 4, max: .8, col: '#ffffff' }); },
    sellar() { E.sello = .001; sfx([48, 60, 72, 76, 79, 84], .1); soltar(W / 2, -10, 60, { ancho: W, v: 60, g: 90, max: 6 }); $('#firma').hidden = true; setTimeout(() => cap === 'civil' && completar(0, '¡Casados por civil!'), calma.matches ? 0 : 1500); },
    dibuja(dt) {
      fondo('civil', salaCivil); const G = geoCivil(W, H), { v, mesa, u, s } = G; E.quieto += dt;
      c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .55 + Math.sin(t * .6) * .1; c.fillStyle = degrade(c, v.x, v.y, v.x + W * .6, H, 'rgba(255,248,220,1)', 'rgba(255,248,220,0)'); c.beginPath(); c.moveTo(v.x - v.w / 2, v.y); c.lineTo(v.x + v.w / 2, v.y); c.lineTo(v.x + W * .62, H); c.lineTo(v.x + W * .14, H); c.fill(); c.restore();
      const y = mesa + 40 * s, bes = E.sello > 0; NOV.forEach((n, i) => figura(c, n, { x: W / 2 + (i ? 1 : -1) * (bes ? 13 : 19) * s, y, s, dir: i ? -1 : 1, t, k: i, estilo: 'civil', flota: true, manoF: bes ? (n.ropa === 'traje' ? [23, -107] : [23, -126]) : [19, -79], cabeza: bes ? .16 : .04, ramo: E.ya[2] >= 1 && !bes && i === (NOV[0].ropa === 'vestido' ? 0 : 1) }));
      fondo2('mesaCivil', mesaCivil);
      G.objs.forEach(([x, z], i) => { if (E.ya[i]) { E.ya[i] = Math.min(1, E.ya[i] + dt * 1.5); if (E.ya[i] >= 1) return; const q = suave(E.ya[i]), bx = W / 2 + (i - 1.5) * Math.min(136, (W - 28) / 4); c.save(); c.translate(mezcla(x, bx, q), mezcla(z, H - 80, q) - Math.sin(q * Math.PI) * 70); c.scale(u * (1.1 + Math.sin(q * Math.PI)), u * (1.1 + Math.sin(q * Math.PI))); OBJETO[i](c); c.restore(); return; } c.save(); c.translate(x, z); c.scale(u * 1.1, u * 1.1); if (i === 1) c.translate(0, 4); OBJETO[i](c); c.restore(); if ((E.pista[i] || E.quieto > 9) && !E.fin) pulso(x, z, 30, '#fff8d8'); });
      if (E.sello) { E.sello = Math.min(1, E.sello + dt * 3); if (!hechos[0] || E.sello < 1 || E.fin) { const k = mezcla(2.6, 1, suave(E.sello)), r = 38 * u; c.save(); c.globalAlpha = E.sello * .9; c.translate(W / 2 - 30 * u, mesa - 26 * u); c.scale(k, k * .55); c.rotate(-.2); c.strokeStyle = '#a3203c'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.moveTo(r * .82, 0); c.arc(0, 0, r * .82, 0, TAU); c.stroke(); c.fillStyle = '#a3203c'; c.font = `600 ${19 * u}px "Cormorant Garamond",serif`; c.textAlign = 'center'; c.fillText('Casados', 0, 6 * u); c.restore(); } }
    },
  },
  /* ===== Iglesia: encender las velas ===== */
  iglesia: {
    entra() { E = { v: VELAS.map(() => 0), si: VELAS.map(() => false), viento: 0, soplos: 0, z: 3.4, x: W / 2, y: H * .8, k: 0, beso: 0 }; lienzo.style.cursor = 'none'; guia('Encendé el camino al altar', 'Llevá la llama hasta cada vela. Con cada una, los novios avanzan.', 0, 8); },
    terminado() { E.si = VELAS.map(() => true); E.v = VELAS.map(() => 1); E.z = 6.1; E.k = 1; E.beso = 5; },
    top(i) { const [x, z] = VELAS[i]; return camara(W, H)(x, 1.08, z); },
    prender(i) { if (E.si[i] || E.fin || E.beso) return; E.si[i] = true; const n = E.si.filter(Boolean).length, q = this.top(i); sfx([60 + [0, 2, 4, 7, 9, 12, 14, 16][n - 1], 72 + [0, 2, 4, 7, 9, 12, 14, 16][n - 1]]); soltar(q[0], q[1], 7, { luz: 1, col: '#ffcf7a', v: 60, g: -20, max: 1.4, r: 6 }); progreso(n, 8);
      if (n === 8) { E.beso = .001; lienzo.style.cursor = 'default'; guia('Sí, para siempre', 'Se encendió toda la iglesia.'); sfx([72, 76, 79, 84, 79, 84, 88], .22); setTimeout(() => cap === 'iglesia' && !E.fin && completar(1, '¡Sí, quiero!'), calma.matches ? 0 : 4200); }
      else if ((n === 4 && !E.soplos) || (n === 7 && E.soplos === 1)) { E.soplos++; setTimeout(() => { if (cap !== 'iglesia' || E.fin) return; const j = E.si.findIndex((s, a) => s && a !== i); E.si[j] = false; E.viento = 1.4; progreso(E.si.filter(Boolean).length, 8); $('#gTxt').textContent = 'Entró una brisa y apagó una vela. Volvé a encenderla.'; }, 700); } },
    toca(x, y, mueve, e) { if (E.beso || E.fin) return; E.x = x; E.y = y - (e?.pointerType === 'touch' ? 30 : 0); this.roza(x, y); this.roza(E.x, E.y); }, flota(x, y) { if (!E.beso && !E.fin) { E.x = x; E.y = y; this.roza(x, y); } },
    roza(x, y) { let b = -1, d = 26; VELAS.forEach((_, i) => { if (E.si[i]) return; const q = this.top(i), k = Math.hypot(q[0] - x, q[1] - y); if (k < d) { d = k; b = i; } }); if (b >= 0) this.prender(b); },
    accion() { const i = E.si.indexOf(false); if (i >= 0) { const q = this.top(i); E.x = q[0]; E.y = q[1]; this.prender(i); } },
    dibuja(dt) {
      fondo('nave', nave); const P = camara(W, H), n = E.si.filter(Boolean).length, vel = 1 - Math.exp(-dt * 1.3), z0 = E.z; E.k += (n / 8 - E.k) * vel; E.z += (mezcla(3.4, 6.1, n / 8) - E.z) * vel * .8; if (E.beso) E.beso += dt;
      c.fillStyle = `rgba(74,26,52,${.5 * (1 - E.k)})`; c.fillRect(0, 0, W, H); const [rx, ry, re] = P(0, 3.35, 8); roseton(c, rx, ry, re * .95, E.k, t);
      if (E.k > .05) { c.save(); c.globalCompositeOperation = 'lighter'; [['#d9506c', -.5], ['#ffd08a', -.05], ['#c2405c', .42]].forEach(([col, a], i) => { c.fillStyle = degrade(c, rx, ry, rx + a * W, H, alfa(col, .26 * E.k), alfa(col, 0)); c.beginPath(); c.moveTo(rx - re * .4, ry); c.lineTo(rx + re * .4, ry); c.lineTo(W / 2 + (a + .24) * W, H); c.lineTo(W / 2 + (a - .2) * W, H); c.fill(); }); c.restore(); }
      const pareja = () => { const anda = Math.abs(E.z - z0) > dt * .05 && !calma.matches, ju = E.beso > 1; NOV.forEach((v, i) => { const [x, y, e] = P((i ? 1 : -1) * (ju ? .15 : .25), 0, E.z); figura(c, v, { x, y, s: e * 1.72 / 160, dir: ju ? (i ? -1 : 1) : 1, vista: ju ? undefined : 'espalda', t, k: i, paso: anda && !ju ? t * 5 + i : null, manoF: ju ? (v.ropa === 'traje' ? [23, -107] : [22, -126]) : i ? undefined : [21, -80], manoA: ju ? [-14, -98] : i ? [-22, -76] : undefined, cabeza: ju ? .16 : 0 }); }); };
      let listo = false; VELAS.map((v, i) => i).sort((a, b) => VELAS[b][1] - VELAS[a][1]).forEach(i => { const [x, z] = VELAS[i]; if (!listo && z < E.z) { pareja(); listo = true; } E.v[i] = limitar(E.v[i] + (E.si[i] ? dt * 2.4 : -dt * 3)); const [a, b, e] = P(x, 0, z); vela(c, a, b, e, E.v[i], t, i); if (!E.si[i] && !E.beso) { const q = this.top(i), f = .4 + .5 * Math.abs(Math.sin(t * 2 + i)); c.strokeStyle = `rgba(255,240,205,${f})`; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], Math.max(12, .13 * e), 0, TAU); c.stroke(); } }); if (!listo) pareja();
      if (E.viento > 0) { E.viento -= dt; for (let i = 0; i < 5; i++) { const x = mezcla(W * 1.2, -W * .5, 1 - E.viento / 1.4) + i * 30, y = H * (.44 + i * .05); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 18, x + 110, y + 18, x + 170, y); c.stroke(); } }
      if (!E.beso && !E.fin) { trazo(c, [[E.x + 34, E.y + 92], [E.x + 2, E.y + 4]], 6, '#fff6e6'); trazo(c, [[E.x + 35, E.y + 93], [E.x + 21, E.y + 56]], 9, '#c09a52'); llama(c, E.x, E.y + 3, 17, t); }
      if (E.beso && Math.random() < dt * 14 && E.beso < 12) soltar(Math.random() * W, -10, 1, { v: 20, g: 60, max: 8 });
    },
  },
  /* ===== Salón: armar el ramo con las flores que caen ===== */
  salon: {
    meta: 10,
    entra() { E = { n: 0, fl: [], prox: .6, x: W / 2, m: W / 2, k: 0, s: 0 }; guia('Atrapá las flores del ramo', 'Mové el ramo de un lado al otro. Cada flor enciende el jardín.', 0, this.meta); },
    terminado() { E.n = this.meta; E.k = 1; },
    toca(x) { E.m = x; }, flota(x) { E.m = x; },
    dibuja(dt) {
      fondo('jardin', jardin); E.k += (E.n / this.meta - E.k) * (1 - Math.exp(-dt * 2)); c.fillStyle = `rgba(26,4,12,${.34 * (1 - E.k)})`; c.fillRect(0, 0, W, H); guirnaldas(c, W, H, E.k, t); luciernagas(E.k);
      const s = Math.min(H * .27, W * .52) / 160; vals(c, NOV, W / 2, H * .715, s, t); if (E.fin) return;
      const v = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0); if (v) E.m = limitar(E.x + v * 130, 40, W - 40); E.x += (limitar(E.m, 40, W - 40) - E.x) * (1 - Math.exp(-dt * 12)); const y = H - Math.max(86, H * .13), R = 24 + E.n * 2.8;
      if (E.n < this.meta && (E.prox -= dt) <= 0) { E.prox = .85; const x = limitar(E.x + (Math.random() - .5) * Math.min(W, 620), 34, W - 34); E.fl.push({ x, y: H * .28, tipo: Math.floor(Math.random() * 3), col: PETALOS[Math.floor(Math.random() * 5)], g: Math.random() * 6, v: H * (.2 + Math.random() * .08) }); }
      for (const f of E.fl) { f.y += f.v * dt; f.g += dt; const x = f.x + Math.sin(t * 1.8 + f.v) * 12; luz(c, x, f.y, 44, '#ffe2b0', .5); flor(c, x, f.y, 23, f.tipo, f.col, f.g); if (Math.abs(x - E.x) < 34 + R && Math.abs(f.y - y) < 36) { f.no = 1; E.n++; E.s = 1; sfx([64 + [0, 3, 5, 8, 10, 12, 15, 17, 20, 24][E.n - 1]]); soltar(x, f.y, 9, { v: 120, r: 5, max: 1.4 }); progreso(E.n, this.meta); if (E.n === this.meta) { guia('¡El ramo es tuyo!', 'Y el jardín quedó encendido.'); sfx([72, 76, 79, 84, 88], .12); soltar(E.x, y, 50, { v: 330, a: -Math.PI / 2 }); setTimeout(() => cap === 'salon' && !E.fin && completar(2, '¡Que empiece la fiesta!'), calma.matches ? 0 : 2300); } } }
      E.fl = E.fl.filter(f => !f.no && f.y < H + 30 && E.n < this.meta); E.s = Math.max(0, E.s - dt * 3); for (let i = 0; i < 6; i++) trazo(c, [[E.x, y], [E.x - 9 + i * 3.6, y + 58]], 3, HOJAS[i % 3]); trazo(c, [[E.x - 8, y + 30], [E.x + 8, y + 30]], 11, '#f4cdd0'); ramillete(c, E.x, y, R * (1 + E.s * .14), 3 + E.n, 7, t);
      if (!E.n && t % 1.4 < 1) for (const d of [-1, 1]) { const x = E.x + d * (58 + (t % 1.4) * 14); trazo(c, [[x, y - 9], [x + d * 9, y], [x, y + 9]], 4, '#fff6e0'); }
    },
  },
  /* ===== Confirmar ===== */
  confirmar: {
    entra() { ver(0, true); },
    dibuja() { fondo('jardin', jardin); guirnaldas(c, W, H, 1, t); luciernagas(1); const an = W >= 900, s = H * .56 / 160; if (pasoF === 2 && !an) { const k = $('#espejo'), q = k.getContext('2d'); q.clearRect(0, 0, 220, 340); figura(q, invitado, { x: 110, y: 330, s: 1.95, t, estilo: 'invitado', manoF: [17, -98], manoA: [-17, -88], ramo: true }); } if (an) figura(c, invitado, { x: (W - 560) / 2, y: H * .86, s, t, estilo: 'invitado', manoF: [17, -98], manoA: [-17, -88], ramo: true }); },
  },
  final: {
    entra() { const n = $('#nombre').value.trim().split(' ')[0]; $('#finTitulo').textContent = confirmo === 'no' ? `Te vamos a extrañar${n ? ', ' + n : ''}` : `Nos vemos ahí${n ? ', ' + n : ''}`; $('#finTexto').textContent = 'Tu respuesta nos llega cuando tocás “Enviar” en WhatsApp. Si no se abrió, volvé a confirmar.'; $('#cierre [data-ir]').textContent = confirmo ? 'Volver a confirmar' : 'Confirmar asistencia'; $('#tuFirma').hidden = !firma; if (firma) { const q = $('#tuFirma canvas').getContext('2d'); q.clearRect(0, 0, 600, 150); dibujarFirma(q, 600, 150, 5); } soltar(W / 2, -10, 60, { ancho: W, v: 40, max: 8 }); },
    toca(x, y, m) { soltar(x, y, m ? 1 : 14, { v: 160, a: -Math.PI / 2 }); if (!m) sfx([79, 84]); },
    dibuja(dt) { fondo('jardin', jardin); guirnaldas(c, W, H, 1, t); luciernagas(1); const an = W >= 900, x = an ? W * .66 : W / 2, y = H * (an ? .74 : .5), s = Math.min(H * (an ? .42 : .3), W * .55) / 160; vals(c, NOV, x - (confirmo === 'no' ? 0 : 24 * s), y, s, t); if (confirmo !== 'no') figura(c, invitado, { x: x + 62 * s, y: y + 8 * s, s: s * .96, dir: -1, t, estilo: 'invitado', manoF: [24, -122 + Math.sin(t * 2.4) * 8], manoA: [-20, -92], ramo: true }); if (Math.random() < dt * 1.5) soltar(Math.random() * W, -10, 1, { v: 10, g: 24, max: 10 }); },
  },
};
let sombra, mapas, mezclaMapa; const mira = { x: .5, y: .5 }, teclas = {};
function fondo2(k, fn) { let f = fondos[k]; if (!f) { f = fondos[k] = lienzoNuevo(W * D, H * D); const q = f.getContext('2d'); q.scale(D, D); fn(q, W, H); } c.drawImage(f, 0, 0, W, H); }
function luciernagas(k) { for (let i = 0; i < 16; i++) { const x = (azar(i) + Math.sin(t * .2 + i) * .05) * W, y = H * (.45 + azar(i + 30) * .5) + Math.sin(t * .7 + i * 2) * 14; luz(c, x, y, 12, '#ffe58f', Math.max(0, Math.sin(t * 1.3 + i * 1.9)) * .8 * k); } }
const vias = VIA.map(d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return [e, e.getTotalLength()]; });
function punto(p) { const i = Math.min(2, Math.floor(p)), [e, L] = vias[i]; return e.getPointAtLength(L * (p - i)); }
/* Mancha de acuarela: descubre el mapa en color con borde irregular */
function mancha([x, y], r, a) { if (!mapas || r < 2) return; const q = mezclaMapa.getContext('2d'); q.save(); q.scale(1.6, 1.6); for (const [k, z] of [[1, a * .5], [.9, a]]) { q.save(); q.globalAlpha = z; q.beginPath(); for (let i = 0; i <= 60; i++) { const g = i / 60 * TAU, w = r * k * (1 + Math.sin(g * 3 + x) * .07 + Math.sin(g * 7 + y) * .045 + Math.sin(g * 13) * .025); q.lineTo(x + Math.cos(g) * w, y + Math.sin(g) * w); } q.clip(); q.drawImage(mapas[1], 0, 0, 1200, 1300); q.restore(); } q.restore(); }

/* ---------- Sobre ---------- */
$$('.nombres').forEach(n => n.textContent = NOMBRES); document.title = `${NOMBRES} se casan`;
const FECHA = mayus(fmt(LUG[1].cuando, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), faltan = Math.ceil((new Date(LUG[1].cuando) - Date.now()) / 864e5);
$('#dFrase').textContent = `${BODA.frase}${faltan > 1 ? ` Faltan ${faltan} días.` : ''}`;
/* Al abrir, se saca una foto del mapa: es lo que viene impreso en la tarjeta que sale del sobre */
function abrirSobre() {
  if (Sobre.abre() || cap !== 'sobre') return; if (!ac) musica(true); $('#lacre').hidden = $('#pista').hidden = true; if (calma.matches) return entrar('mapa');
  const antes_ = E; E = estadoMapa(); c.save(); ESC.mapa.dibuja(0); c.restore(); Sobre.foto(); E = antes_; Sobre.empezar(); sfx([72, 76, 79, 84], .3);
}
const estadoMapa = () => { const i = Math.min(2, prox_()); return { i, lim: i + 1, auto: false, llego: false, cam: null, foto: true }; };
$('#lacre').onclick = abrirSobre; $('#musica').onclick = () => musica(!suena); $('#caminar').onclick = () => ESC.mapa.accion();
document.fonts?.load('600 28px "Cormorant Garamond"', 'Civil Salón'); document.fonts?.load('italic 500 20px "Cormorant Garamond"', 'se casan'); document.fonts?.load('80px "Pinyon Script"', 'L&B').then(() => Sobre.refrescar?.());
$('#cosas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.c; if (E.pista[i] && e.detail === 0) ESC.civil.hallar(i); else { E.pista[i] = 1; $('#gTxt').textContent = ['Mirá entre los libros de la biblioteca.', 'Se mezcló con las flores del escritorio.', 'Alguien lo dejó en la silla.', 'Quedó apoyada en la ventana.'][i]; } };

/* ---------- Firma ---------- */
function dibujarFirma(q, w, h, an) { if (!firma) return; if (firma.txt) { q.fillStyle = '#26315f'; q.textAlign = 'center'; let z = h * .56; q.font = `${z}px "Pinyon Script",cursive`; z *= Math.min(1, w * .9 / q.measureText(firma.txt).width); q.font = `${z}px "Pinyon Script",cursive`; q.fillText(firma.txt, w / 2, h * .7); } else firma.tr.forEach(l => trazo(q, l.map(p => [p[0] * w, p[1] * h]), an, '#26315f')); }
const pad = (() => {
  const k = $('#pad'), q = k.getContext('2d'); let on = false; const pinta_ = () => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, k.width, k.height); q.scale(2, 2); dibujarFirma(q, k.width / 2, k.height / 2, 2.6); }, pt = e => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  k.onpointerdown = e => { on = true; k.setPointerCapture(e.pointerId); if (!firma || firma.txt) { firma = { tr: [] }; $('#firmaTxt').value = ''; } const p = pt(e); firma.tr.push([p, [p[0] + .001, p[1]]]); pinta_(); }; k.onpointermove = e => { if (on) { firma.tr.at(-1).push(pt(e)); pinta_(); } }; k.onpointerup = k.onpointercancel = () => on = false;
  $('#borrar').onclick = () => { firma = null; $('#firmaTxt').value = ''; pinta_(); }; $('#firmaTxt').oninput = e => { const x = e.target.value.trim(); firma = x ? { txt: x } : null; pinta_(); };
  $('#firma').onsubmit = e => { e.preventDefault(); if (!firma) { $('#errFirma').textContent = 'Firmá en el recuadro o escribí tu nombre.'; return; } $('#errFirma').textContent = ''; if (firma.txt && !$('#nombre').value) { $('#nombre').value = firma.txt; validar(); } ESC.civil.sellar(); };
  return { medir() { k.width = k.clientWidth * 2; k.height = k.clientHeight * 2; pinta_(); } };
})();

/* ---------- Confirmación en tres pasos ---------- */
let pasoF = 0; const val = i => $('#' + i).value.trim(), va = () => $('#voy').checked;
$('#cuales .fila').innerHTML = LUG.map((l, i) => `<label class="opcion"><input type="checkbox" id="va${i}" checked><span>${esc(l.nombre)}</span></label>`).join('');
function ver(n, sin) { pasoF = n; const tot = va() ? 3 : 1; $$('[data-paso]').forEach(d => d.hidden = +d.dataset.paso !== n); $('#fPaso').textContent = tot > 1 ? `Paso ${n + 1} de 3` : 'Un solo paso'; $('#fBarra i').style.width = (n + 1) / tot * 100 + '%'; $('#atras').hidden = !n; const u = n === tot - 1; $('#siguiente').hidden = u; $('#enviar').hidden = !u; $('#cuales').hidden = !va(); $('#error').textContent = ''; $('#formulario').scrollTop = 0; if (!sin) $(`[data-paso="${n}"] h2`).focus({ preventScroll: true }); }
function falla() { if (!val('nombre')) return ['Escribí tu nombre para que sepamos quién confirma.', 'nombre']; if (va() && !LUG.some((_, i) => $('#va' + i).checked)) return ['Elegí al menos un lugar, o marcá “No puedo ir”.', 'va0']; }
function validar() {
  const s = va(), l = [`Hola, soy ${val('nombre')}.`, s ? `¡Voy al casamiento de ${NOMBRES}!` : `No voy a poder ir al casamiento de ${NOMBRES}.`]; if (s) { l.push(`Voy a: ${LUG.filter((_, i) => $('#va' + i).checked).map(x => x.nombre).join(', ')}`, `Somos: ${val('cantidad')}`, `Comida: ${val('comida')}`); if (val('cancion')) l.push(`Canción: ${val('cancion')}`); if (val('mensaje')) l.push(`Mensaje: ${val('mensaje')}`); }
  $('#enviar').href = `https://wa.me/${BODA.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(l.join('\n'))}`;
}
const revisar = () => { const f = falla(); if (f) { if (pasoF) ver(0, true); $('#error').textContent = f[0]; $('#' + f[1]).focus(); } $('#nombre').setAttribute('aria-invalid', !val('nombre')); return !f; };
$('#formulario').oninput = () => { validar(); $('#error').textContent = ''; }; $('#formulario').onchange = e => { if (e.target.name === 'viene') ver(0, true); };
$('#formulario').onsubmit = e => { e.preventDefault(); if (!revisar()) return; if ($('#enviar').hidden) ver(pasoF + 1); else $('#enviar').click(); }; $('#atras').onclick = () => ver(pasoF - 1);
$('#enviar').onclick = e => { validar(); if (!revisar()) { e.preventDefault(); return; } confirmo = va() ? 'si' : 'no'; setTimeout(() => irA('final'), 500); };
$('#limite').textContent = `Confirmá antes del ${fmt(BODA.confirmarAntes, { day: 'numeric', month: 'long' })}.`; $('#dress').textContent = `${BODA.vestimenta}. Armá tu personaje: va a aparecer en la fiesta.`;
const OPC = [['Pelo', 'pelo', [['largo', 'Largo'], ['corto', 'Corto'], ['rulos', 'Rulos'], ['rodete', 'Rodete'], ['pelado', 'Sin pelo']]], ['Tono', 'colorPelo', [['#2f1f22', 'Negro'], ['#6b3a28', 'Castaño'], ['#b0583a', 'Pelirrojo'], ['#d9b06a', 'Rubio'], ['#b9b0b8', 'Canoso']]], ['Piel', 'piel', [['#f2cbb0', 'Clara'], ['#dba582', 'Trigueña'], ['#b07a55', 'Morena'], ['#7a4c36', 'Oscura']]], ['Ropa', 'ropa', [['vestido', 'Vestido'], ['traje', 'Traje']]], ['Color', 'color', [['#7d1a35', 'Bordó'], ['#5d8a86', 'Verde agua'], ['#c9687c', 'Rosa'], ['#3f4f7d', 'Azul'], ['#d99a5b', 'Durazno'], ['#ffffff', 'Blanco']]]];
function armador() { $('#armador').innerHTML = OPC.map(([n, k, ops]) => `<div class="grupo" role="group" aria-label="${n}"><b>${n}</b><div class="ops">${ops.map(([v, x]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${invitado[k] === v}" ${v[0] === '#' ? `class="col" style="--c:${v}" aria-label="${x}" title="${x}"` : ''}>${v[0] === '#' ? '' : x}</button>`).join('')}</div></div>`).join(''); }
$('#armador').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset, no = v === '#ffffff'; $('#aviso').textContent = no ? 'El blanco ya está reservado para esa noche. Elegí otro.' : ''; if (no) { $('#aviso').scrollIntoView({ block: 'nearest' }); return; } invitado[k] = v; sfx([79]); armador(); $(`#armador [data-k="${k}"][data-v="${v}"]`).focus({ preventScroll: true }); };

/* ---------- Datos y regalo ---------- */
$('#ejemplo').hidden = !BODA.esEjemplo; $('#dLugares').innerHTML = LUG.map(l => `<div><b>${esc(l.nombre)}</b><p>${esc(dia(l.cuando))}, ${hora(l.cuando)}<br>${esc(l.lugar)}, ${esc(l.direccion)}</p>${enlaces(l)}</div>`).join(''); $('#dRopa').textContent = `Vestimenta: ${BODA.vestimenta.toLowerCase()}.`;
$('#abrirDatos').onclick = () => $('#datos').showModal(); $('#cerrarDatos').onclick = () => $('#datos').close(); $('#datos').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
$('#regalo').textContent = BODA.regalo.texto; $('#alias').textContent = BODA.regalo.alias; $('#copiar').onclick = async () => { const b = $('#copiar'); try { await navigator.clipboard.writeText(BODA.regalo.alias); b.textContent = 'Alias copiado'; } catch { b.textContent = 'Copialo a mano'; } setTimeout(() => b.textContent = 'Copiar alias', 2200); };

/* ---------- Controles ---------- */
let dedo = null;
lienzo.addEventListener('pointerdown', e => { dedo = e.pointerId; try { lienzo.setPointerCapture(e.pointerId); } catch { } ESC[cap].toca?.(e.clientX, e.clientY, false, e); });
lienzo.addEventListener('pointermove', e => { mira.x = e.clientX / W; mira.y = e.clientY / H; if (dedo === e.pointerId) ESC[cap].toca?.(e.clientX, e.clientY, true, e); else if (e.pointerType === 'mouse') ESC[cap].flota?.(e.clientX, e.clientY); });
for (const v of ['pointerup', 'pointercancel']) window.addEventListener(v, () => { dedo = null; ESC[cap]?.suelta?.(); });
$('#escena').addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,a')) e.preventDefault(); });
window.addEventListener('keydown', e => { if ($('#datos').open || e.target.closest('input,select,textarea')) return; teclas[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); if (e.repeat || e.target.closest('button,a')) return; if (e.key === ' ' || e.key === 'Enter' || (cap === 'mapa' && e.key.startsWith('Arrow'))) { e.preventDefault(); if (!$('#ficha').hidden) return; ESC[cap].accion?.(); } });
window.addEventListener('keyup', e => teclas[e.key] = false); window.addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });

/* ---------- Bucle ---------- */
function medir() { const w = W; W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); lienzo.width = W * D; lienzo.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); fondos = {}; if (w && E.x) { E.x = E.m = W / 2; } if (!$('#firma').hidden) pad.medir(); }
addEventListener('resize', medir); medir(); let antes = 0;
function cuadro(ms) { requestAnimationFrame(cuadro); const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms; t += dt; c.save(); ESC[cap].dibuja(dt); c.restore(); dibujarParts(dt); if (destino) { const q = limitar((t - reloj0) / .4); c.fillStyle = `rgba(255,246,243,${q})`; c.fillRect(0, 0, W, H); if (q >= 1) { entrar(destino); velo = 1; } } else if (velo > 0) { c.fillStyle = `rgba(255,246,243,${velo})`; c.fillRect(0, 0, W, H); velo -= dt * 1.8; } }
let velo = 0;

/* Si la página se actualiza mientras alguien la usa, no pierde nada */
const CAMPOS = ['nombre', 'cantidad', 'comida', 'cancion', 'mensaje'];
function arrancar(d) {
  if (d?.ver === 2) { Object.assign(invitado, d.inv); d.hechos.forEach((h, i) => { hechos[i] = h; pinta[i] = h ? 1 : 0; }); pos = d.pos; firma = d.firma; confirmo = d.confirmo; CAMPOS.forEach(i => { if (d.f[i] != null) $('#' + i).value = d.f[i]; }); d.va.forEach((v, i) => $('#va' + i).checked = v); if (d.no) $('#novoy').checked = true; }
  armador(); validar(); entrar(d?.ver === 2 ? d.cap : 'sobre'); if (d?.ver === 2 && d.cap === 'confirmar') ver(va() ? d.pasoF : 0, true); requestAnimationFrame(cuadro);
}
const caliente = window.claude?.hot; caliente?.snapshot?.(() => ({ ver: 2, cap, hechos, pos, firma, confirmo, pasoF, inv: { ...invitado }, f: Object.fromEntries(CAMPOS.map(i => [i, $('#' + i).value])), va: LUG.map((_, i) => $('#va' + i).checked), no: $('#novoy').checked }));
if (caliente?.ready) caliente.ready(arrancar); else arrancar(caliente?.data);
