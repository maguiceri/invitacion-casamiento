/* El recorrido: sobre, mapa con los tres lugares y confirmación. */
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const lienzo = $('#lienzo'), c = lienzo.getContext('2d'), calma = matchMedia('(prefers-reduced-motion: reduce)');
const NOV = BODA.novios, LUG = BODA.lugares, MZ = 2;
const ZONA = 'America/Argentina/Buenos_Aires', fmt = (d, o) => new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, ...o }).format(new Date(d));
const mayus = s => s[0].toUpperCase() + s.slice(1), hora = d => fmt(d, { hour: '2-digit', minute: '2-digit', hour12: false }), dia = d => mayus(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }));
const HORAS = LUG.map(l => { const [h, m] = hora(l.cuando).split(':'); return h % 24 + m / 60; }).map((h, i, a) => { for (let k = 1; k <= i; k++) if (a[k] < a[k - 1]) h += 24; return h; });
const AL = ['al Civil', 'a la Iglesia', 'al Salón'], NOMBRES = `${NOV[0].nombre} y ${NOV[1].nombre}`;

let W = 0, H = 0, D = 1, cap = '', t = 0, E = {}, destino = null, reloj0 = 0, confirmo = '', quiere = null;
const vistos = [false, false, false], pinta = [0, 0, 0]; let gesto = 0, luzCielo = 0, pos = 0; // pos: 0 a 3 sobre el camino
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
function pasos() {
  const v = cap !== 'sobre'; $('#pasos').hidden = !v; $('#escena').classList.toggle('sinpasos', !v);
  $('#pasos').innerHTML = [...LUG.map(l => l.nombre), 'Confirmar'].map((n, i) => `<button data-paso-ir="${i}" data-estado="${(i < 3 ? vistos[i] : confirmo) ? 'listo' : ''}" ${(cap === 'mapa' ? E.sel === i : cap === 'confirmar' && i === 3) ? 'aria-current="true"' : ''}>${esc(n)}</button>`).join('');
}
const prox_ = () => { const i = vistos.indexOf(false); return i < 0 ? 3 : i; };
function verLugar(i) { if (cap === 'mapa') ESC.mapa.abrir(i); else { quiere = i; irA('mapa'); } }
$('#pasos').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.pasoIr; i === 3 ? irA('confirmar') : verLugar(i); };
const gmaps = l => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(l.busqueda), waze = l => 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent(l.busqueda);
const utc = s => new Date(s).toISOString().replace(/[-:]|\.\d+/g, ''), agenda = l => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${l.nombre}: casamiento de ${NOMBRES}`, dates: `${utc(l.cuando)}/${utc(l.termina)}`, location: l.busqueda, details: l.nota });
const enlaces = l => `<div class="fila"><button type="button" class="link" data-llegar="${LUG.indexOf(l)}">Cómo llegar</button><button type="button" class="link" data-agendar="${LUG.indexOf(l)}">Agendar</button></div>`;
/* Salidas a otras apps: en el celular se llama directo a la app, sin abrir otra página. Si se cancela, la invitación sigue ahí. */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(navigator.userAgent);
const app = (n, u, x = '') => `<a class="grande" href="${esc(u)}" data-app ${x}>${n}</a>`, web = (n, u, k = 'grande') => `<a class="${k}" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`;
function cuadro_(l, titulo, detalle, botones, plan, pide, copia) {
  $('#lTit').textContent = titulo; $('#lDir').innerHTML = `<b>${esc(l.lugar)}</b><br>${esc(detalle)}`; $('#lApps').innerHTML = botones; $('#lPlan').innerHTML = plan; $('#lPlan').hidden = true;
  const b = $('#lCopiar'); b.textContent = pide; b.onclick = async () => { try { await navigator.clipboard.writeText(copia); b.textContent = 'Copiado'; } catch { b.textContent = 'Copialo a mano'; } }; $('#llegar').showModal();
}
function llegar(i) {
  const l = LUG[i], q = encodeURIComponent(l.busqueda), wz = `waze://?q=${q}&navigate=yes`;
  cuadro_(l, `Cómo llegar ${AL[i]}`, l.direccion, IOS ? app('Google Maps', `comgooglemaps://?q=${q}`) + app('Waze', wz) + app('Mapas de Apple', `maps://?q=${q}`) : ANDROID ? app('Google Maps', `geo:0,0?q=${q}`) + app('Waze', wz) : web('Google Maps', gmaps(l)) + web('Waze', waze(l)),
    `¿No se abrió la app? ${web('Ver el mapa en el navegador', gmaps(l), 'link')}`, 'Copiar dirección', `${l.lugar}, ${l.direccion}`);
}
let ics = ''; // evento para el calendario del teléfono o de la computadora
function agendar(i) {
  const l = LUG[i], x = v => String(v).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), nombre = `invitacion-${l.nombre.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()}.ics`, G = agenda(l);
  URL.revokeObjectURL(ics); ics = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitacion//ES', 'BEGIN:VEVENT', `UID:${utc(l.cuando)}-${i}@invitacion`, `DTSTAMP:${utc(l.cuando)}`, `DTSTART:${utc(l.cuando)}`, `DTEND:${utc(l.termina)}`, `SUMMARY:${x(`${l.nombre}: casamiento de ${NOMBRES}`)}`, `LOCATION:${x(l.busqueda)}`, `DESCRIPTION:${x(l.nota)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const baja = `download="${nombre}"`, safari = IOS && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent), fecha = `${dia(l.cuando)}, ${hora(l.cuando)}`;
  cuadro_(l, `Agendar ${['el Civil', 'la Iglesia', 'el Salón'][i]}`, fecha, IOS ? app('Calendario del iPhone', ics, safari ? '' : baja) : ANDROID ? app('Google Calendar', `intent://${G.slice(8)}#Intent;scheme=https;package=com.google.android.calendar;S.browser_fallback_url=${encodeURIComponent(location.href)};end`) + app('Otro calendario', ics, baja) : web('Google Calendar', G) + app('Otro calendario', ics, baja),
    `¿No se abrió? ${web('Agendar en el navegador', G, 'link')}`, 'Copiar fecha', `${l.nombre}: ${fecha}. ${l.lugar}, ${l.direccion}`);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-llegar],[data-agendar]'); if (b) return b.dataset.llegar ? llegar(+b.dataset.llegar) : agendar(+b.dataset.agendar);
  const a = e.target.closest('a[href]'); if (!a) return; marcar(true); if ('app' in a.dataset) setTimeout(() => $('#lPlan').hidden = false, 900);
});
/* Si el teléfono descarta la página mientras se usa otra app, al volver se retoma en el mismo lugar */
function marcar(si) { try { si ? sessionStorage.setItem('volver', JSON.stringify({ ...estado(), hora: Date.now() })) : sessionStorage.removeItem('volver'); } catch { } }
function volver() { try { const d = JSON.parse(sessionStorage.getItem('volver')); marcar(false); return d && Date.now() - d.hora < 36e5 ? d : null; } catch { return null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) marcar(false); });
$('#lVolver').onclick = () => $('#llegar').close(); $('#llegar').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
function irA(k) { if (destino) return; $('#datos').close(); if (calma.matches) return entrar(k); destino = k; reloj0 = t; $('#escena').classList.add('tapado'); }
function entrar(k) {
  cap = k; destino = null; parts = []; dedo = null; $('#ficha').hidden = $('#guia').hidden = true; $('#escena').classList.remove('tapado');
  $$('section').forEach(s => s.classList.toggle('activa', s.dataset.cap === k)); E = {}; ESC[k].entra?.(); pasos();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-datos],[data-lugar],[data-cerrar]'); if (!b) return;
  if (b.dataset.ir) irA(b.dataset.ir); else if (b.dataset.lugar) verLugar(+b.dataset.lugar); else if ('cerrar' in b.dataset) { ESC.mapa.portada(); $('#caminar').focus({ preventScroll: true }); } else $('#datos').showModal();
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
  /* ===== Mapa: tocar un lugar muestra todos sus datos ===== */
  mapa: {
    entra() { const v = quiere; quiere = null; E = estadoMapa(); this.portada(); if (v != null) this.abrir(v); },
    portada() { E.sel = null; $('#ficha').hidden = true; $('#guia').hidden = false; const n = prox_(); $('#caminar').hidden = false; $('#caminar').textContent = n < 3 ? `Ver ${['el Civil', 'la Iglesia', 'el Salón'][n]}` : 'Confirmar asistencia'; E.mano = null; pasos(); },
    abrir(i) {
      const l = LUG[i], u = i === 2; E.sel = i; E.mano = null; vistos[i] = true; $('#guia').hidden = $('#caminar').hidden = true; pasos(); sfx([72 + i * 2, 79 + i * 2]);
      $('#ficha').innerHTML = `<button class="cerrar" aria-label="Cerrar y volver al mapa" data-cerrar>×</button><h2 tabindex="-1">${esc(l.nombre)}</h2><p class="historia">${esc(l.historia)}</p><p class="cuando">${esc(dia(l.cuando))}, ${hora(l.cuando)}</p><p><b>${esc(l.lugar)}</b><br>${esc(l.direccion)}</p><p>${esc(l.nota)}</p>${enlaces(l)}<button class="grande" ${u ? 'data-ir="confirmar"' : `data-lugar="${i + 1}"`}>${u ? 'Confirmar asistencia' : `Seguir ${AL[i + 1]}`}</button>`;
      const f = $('#ficha'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; f.scrollTop = 0; $('#ficha h2').focus({ preventScroll: true });
    },
    accion() { const n = prox_(); n < 3 ? this.abrir(n) : irA('confirmar'); },
    toca(x, y, mueve) {
      if (!mueve) { E.d = [x, y, 0]; return; } if (!E.d) return; const dx = x - E.d[0], dy = y - E.d[1]; E.d[2] += Math.abs(dx) + Math.abs(dy); if (E.d[2] > 9) { E.mano = { x: E.cam.x - dx / E.e, y: E.cam.y - dy / E.e }; Object.assign(E.cam, E.mano); } E.d[0] = x; E.d[1] = y;
    },
    suelta() { const d = E.d; E.d = null; if (!d || d[2] > 9) return; let b = -1, m = 1e9; PARADA.forEach((q, i) => { const p = this.pant(q), k = Math.hypot(p[0] - d[0], p[1] - 40 * E.e - d[1]); if (k < Math.max(62, 135 * E.e) && k < m) { m = k; b = i; } }); if (b >= 0) this.abrir(b); else if (E.sel != null) this.portada(); },
    pant: p => [p[0] * E.e + E.ox, p[1] * E.e + E.oy],
    dibuja(dt) {
      if (!mapas) { mapas = [false, true].map(col => { const k = lienzoNuevo(1200 * MZ, 1300 * MZ), q = k.getContext('2d'); q.scale(MZ, MZ); pintarMapa(q, col); return k; }); mezclaMapa = lienzoNuevo(1200 * MZ, 1300 * MZ); mezclaMapa.getContext('2d').drawImage(mapas[0], 0, 0); mancha([268, 1105], 80, 1); pinta.forEach((p, i) => p && mancha(PARADA[i], 270, 1)); }
      let anda = 0; if (E.sel != null) { const d = E.sel + 1 - pos; if (Math.abs(d) > .004) { anda = Math.sign(d); pos += calma.matches ? d : anda * Math.min(Math.abs(d), dt * Math.max(.5, Math.abs(d) * 1.1)); const q = punto(pos); mancha([q.x, q.y], 44, .3); } else pos = E.sel + 1; if (Math.abs(E.sel + 1 - pos) < .3 && pinta[E.sel] < 1) { const i = E.sel; pinta[i] = calma.matches ? 1 : Math.min(1, pinta[i] + dt / 2); mancha(PARADA[i], 270 * suave(pinta[i]), pinta[i] === 1 ? 1 : .3); } }
      // cámara: mapa entero, o el lugar elegido en el espacio que la ficha deja libre
      const an = W >= 900 || (H < 560 && W >= 600), base = Math.max(W / 1200, H / 1300), sel = E.sel != null, e1 = sel ? Math.max(base, Math.min(an ? 1.35 : W / 550, H / 520)) : base, f = sel ? $('#ficha') : null, v = 1 - Math.exp(-dt * 3); E.e = E.e == null || calma.matches ? e1 : E.e + (e1 - E.e) * v; const e = E.e;
      let ob; if (sel) { const q = PARADA[E.sel], arr = W < 700 ? 118 : 70, ax = an ? (W - f.offsetWidth) / 2 : W / 2, ay = an ? H * .66 : Math.min((arr + Math.max(arr + 150, H - f.offsetHeight - 20)) / 2 + 74 * e, H - f.offsetHeight - 34); E.pie = ay; E.tope = arr; ob = { x: q[0] + (W / 2 - ax) / e, y: q[1] + (H / 2 - ay) / e }; } else ob = { x: 600 - (W < 700 ? 66 : 0), y: W < 900 && H > 560 ? Math.min(700, (H / 2 - Math.max(0, (H < 700 ? 276 : 296) - 462 * e)) / e) : 800 };
      if (E.mano) ob = E.mano; if (!E.cam || calma.matches) E.cam = { ...ob }; else if (!E.mano) for (const a of 'xy') E.cam[a] += (ob[a] - E.cam[a]) * v;
      const hw = W / 2 / e, hh = H / 2 / e, mx = sel ? 160 : 0, my = !an ? sel ? 420 : 200 : 0, x = E.cam.x = limitar(E.cam.x, hw - mx, 1200 - hw + mx), y = E.cam.y = limitar(E.cam.y, hh - (sel ? 0 : my), 1300 - hh + (sel ? my : 0)); E.ox = W / 2 - x * e; E.oy = H / 2 - y * e;
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.save(); c.translate(E.ox, E.oy); c.scale(e, e); c.drawImage(mezclaMapa, 0, 0, 1200, 1300);
      // cielo del lugar elegido: la hora avanza mientras los novios caminan
      if (!E.foto) { luzCielo = calma.matches ? +sel : limitar(luzCielo + (sel ? dt : -dt) / .8); const h = limitar(pos - 1, 0, 2), k = Math.min(1, Math.floor(h)), hr = mezcla(HORAS[k], HORAS[k + 1], suave(h - k)); c.restore(); c.save(); cielo(c, W, H, W < 700 ? 118 : 66, hr, suave(luzCielo), t, an ? W - 430 : W); c.restore(); c.save(); c.translate(E.ox, E.oy); c.scale(e, e); const no = hr % 24 < 6 ? 1 : limitar(hr % 24 - 19.4); if (no * luzCielo > .01) { c.globalAlpha = no * luzCielo; const [a, b] = PARADA[limitar(Math.round(pos) - 1, 0, 2)]; for (const v of [-88, -56, 56, 88]) luz(c, a + v, b - 32, 34, '#ffd98a', .95); luz(c, a, b - 100, 40, '#ffd98a', .8); c.globalAlpha = 1; } }
      LUG.forEach((l, i) => { const [a, b] = PARADA[i], act = i === E.sel, z = Math.max(1, .74 / e); c.save(); c.translate(a, b + 24); c.scale(z, z); c.textAlign = 'center'; c.font = '600 27px "Cormorant Garamond",serif'; const w = 152; caja(c, -w / 2, 0, w, 56, 28, act ? '#6e1029' : 'rgba(255,255,255,.96)'); c.strokeStyle = act ? '#6e1029' : '#c9a35c'; c.lineWidth = 1; c.stroke(); c.fillStyle = act ? '#fff' : '#6e1029'; c.fillText(l.nombre, 0, 27); c.fillStyle = act ? '#fff' : '#3a1a2a'; c.font = '600 17px "EB Garamond",serif'; c.fillText(fmt(l.cuando, { day: 'numeric', month: 'short' }) + ', ' + hora(l.cuando), 0, 45); c.restore(); if (!sel && i === prox_() && !E.foto) pulso(a, b - 62, 92, '#6e1029'); });
      const q = punto(pos), dir = (punto(limitar(pos + .02 * (anda || 1), 0, 3)).x >= q.x ? 1 : -1), sa = .46, fa = anda ? t * 8 : null; const lug = limitar(Math.round(pos) - 1, 0, 2), llego = sel && Math.abs(E.sel + 1 - pos) < .01;
      gesto = calma.matches ? +llego : limitar(gesto + (llego ? dt / .9 : -dt / .35)); const g = suave(gesto), tope = limitar((E.pie - E.tope - 6) / (208 * e), sa, an ? .95 : 1.3), sc = mezcla(sa, sel ? tope : .8, g), ropa = pos > 1.6 ? 'boda' : 'civil', sx = q.x * e + E.ox, sy = q.y * e + E.oy;
      if (E.ropa && E.ropa !== ropa) soltar(sx, sy - 40 * e, 26, { v: 90, g: 10, luz: true, col: '#ffe0a0', r: 6, max: 1.6 }); E.ropa = ropa;
      if (g > .9 && lug === 2 && Math.random() < dt * 9) soltar(sx, sy - 190 * sc * e, 1, { ancho: 190 * sc * e, v: 26, g: 46, r: 4.5, max: 3, col: FIESTA[Math.floor(Math.random() * 5)] });
      const can = BODA.perro, d2 = anda || 1, pq = anda ? punto(limitar(pos - .075 * anda, 0, 3)) : q, px = anda ? pq.x - d2 * 8 : q.x + (sep => sep * sc)(mezcla(48, 70, g)), py = (anda ? pq.y : q.y) + 5; if (!E.can || calma.matches || dt === 0) E.can = [px, py]; const kv = 1 - Math.exp(-dt * 7), corre = Math.hypot(px - E.can[0], py - E.can[1]) > 5, mira_ = corre ? (px > E.can[0] ? 1 : -1) : -1; E.can[0] += (px - E.can[0]) * kv; E.can[1] += (py - E.can[1]) * kv;
      novios(c, NOV, lug, g, { x: q.x, y: q.y + 3, s: sc, t, dir, paso: fa, estilo: ropa }); if (can) perrito(c, can, { x: E.can[0], y: E.can[1], s: sc * 1.05, dir: anda ? dir : mira_, t, paso: anda || corre ? t * 11 : null, gorro: lug === 2 && g > .3 }); c.restore();
    },
  },
  /* ===== Confirmar ===== */
  confirmar: {
    entra() { ver(0, true); },
    dibuja() { fondo('jardin', jardin); guirnaldas(c, W, H, 1, t); luciernagas(1); fotoDeLosTres(); const an = W >= 900, s = H * .56 / 160; if (pasoF === 2 && !an) { const k = $('#espejo'), q = k.getContext('2d'); q.clearRect(0, 0, 220, 340); figura(q, invitado, { x: 110, y: 330, s: 1.95, t, estilo: 'invitado', manoF: [17, -98], manoA: [-17, -88], ramo: true }); } if (an && pasoF === 2) figura(c, invitado, { x: (W - 560) / 2, y: H * .86, s, t, estilo: 'invitado', manoF: [17, -98], manoA: [-17, -88], ramo: true }); },
  },
  final: {
    entra() { const n = $('#nombre').value.trim().split(' ')[0]; $('#finTitulo').textContent = confirmo === 'no' ? `Te vamos a extrañar${n ? ', ' + n : ''}` : `Nos vemos ahí${n ? ', ' + n : ''}`;  $('#cierre [data-ir]').textContent = confirmo ? 'Volver a confirmar' : 'Confirmar asistencia'; soltar(W / 2, -10, 60, { ancho: W, v: 40, max: 8 }); },
    toca(x, y, m) { soltar(x, y, m ? 1 : 14, { v: 160, a: -Math.PI / 2 }); if (!m) sfx([79, 84]); },
    dibuja(dt) { fondo('jardin', jardin); guirnaldas(c, W, H, 1, t); luciernagas(1); const an = W >= 900, x = an ? W * .66 : W / 2, y = H * (an ? .74 : .5), s = Math.min(H * (an ? .42 : .3), W * .55) / 160; vals(c, NOV, x - (confirmo === 'no' ? 0 : 24 * s), y, s, t); if (BODA.perro) perrito(c, BODA.perro, { x: x - (confirmo === 'no' ? 58 : 80) * s, y: y + 7 * s, s: s * 1.05, t, gorro: confirmo !== 'no' }); if (confirmo !== 'no') figura(c, invitado, { x: x + 62 * s, y: y + 8 * s, s: s * .96, dir: -1, t, estilo: 'invitado', manoF: [24, -122 + Math.sin(t * 2.4) * 8], manoA: [-20, -92], ramo: true }); if (Math.random() < dt * 1.5) soltar(Math.random() * W, -10, 1, { v: 10, g: 24, max: 10 }); },
  },
};
/* Foto de los tres: al costado del formulario, arriba de él, o chica en el título si no hay lugar */
let foto = null, fotoReal = null; if (BODA.foto) { const im = new Image(); im.onload = () => { fotoReal = im; foto = null; }; im.src = BODA.foto; }
const PIE = BODA.perro?.nombre ? `${NOV[0].nombre}, ${NOV[1].nombre} y ${BODA.perro.nombre}` : NOMBRES;
document.fonts?.load('30px "Pinyon Script"', PIE).then(() => foto = null);
function fotoDeLosTres() {
  if (!foto) { foto = lienzoNuevo(1200, 1050); const q = foto.getContext('2d'); q.scale(3, 3); polaroid(q, NOV, BODA.perro, fotoReal, PIE); const m = $('#fotoMini').getContext('2d'); m.clearRect(0, 0, 400, 350); m.imageSmoothingQuality = 'high'; m.drawImage(foto, 0, 0, 400, 350); }
  const an = W >= 900 || (H < 560 && W >= 600), f = $('#formulario'), arr = W < 700 ? 118 : 70; if (an && W >= 900 && pasoF === 2 || !an && H < 760) return;
  const x0 = an ? f.offsetLeft : W, y1 = an ? H - 10 : f.offsetTop + 6, w = Math.min(x0 * .8, (y1 - arr) * 400 / 350 * (an ? .88 : .97), 620); if (w < 110) return;
  c.save(); c.translate(x0 / 2, (arr + y1) / 2); c.rotate(-.045 + (calma.matches ? 0 : Math.sin(t * .7) * .008)); c.shadowColor = 'rgba(20,0,8,.5)'; c.shadowBlur = 26 * D; c.shadowOffsetY = 10 * D; c.imageSmoothingQuality = 'high'; c.drawImage(foto, -w / 2, -w * .4375, w, w * .875); c.restore();
}
let sombra, mapas, mezclaMapa; const mira = { x: .5, y: .5 }, teclas = {};
function luciernagas(k) { for (let i = 0; i < 16; i++) { const x = (azar(i) + Math.sin(t * .2 + i) * .05) * W, y = H * (.45 + azar(i + 30) * .5) + Math.sin(t * .7 + i * 2) * 14; luz(c, x, y, 12, '#ffe58f', Math.max(0, Math.sin(t * 1.3 + i * 1.9)) * .8 * k); } }
const vias = VIA.map(d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return [e, e.getTotalLength()]; });
function punto(p) { const i = Math.min(2, Math.floor(p)), [e, L] = vias[i]; return e.getPointAtLength(L * (p - i)); }
/* Mancha de acuarela: descubre el mapa en color con borde irregular */
function mancha([x, y], r, a) { if (!mapas || r < 2) return; const q = mezclaMapa.getContext('2d'); q.save(); q.scale(MZ, MZ); for (const [k, z] of [[1, a * .5], [.9, a]]) { q.save(); q.globalAlpha = z; q.beginPath(); for (let i = 0; i <= 60; i++) { const g = i / 60 * TAU, w = r * k * (1 + Math.sin(g * 3 + x) * .07 + Math.sin(g * 7 + y) * .045 + Math.sin(g * 13) * .025); q.lineTo(x + Math.cos(g) * w, y + Math.sin(g) * w); } q.clip(); q.drawImage(mapas[1], 0, 0, 1200, 1300); q.restore(); } q.restore(); }

/* ---------- Sobre ---------- */
$$('.nombres').forEach(n => n.textContent = NOMBRES); document.title = `${NOMBRES} se casan`;
const FECHA = mayus(fmt(LUG[1].cuando, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), faltan = Math.ceil((new Date(LUG[1].cuando) - Date.now()) / 864e5);
$('#dFrase').textContent = `${BODA.frase}${faltan > 1 ? ` Faltan ${faltan} días.` : ''}`;
/* Al abrir, se saca una foto del mapa: es lo que viene impreso en la tarjeta que sale del sobre */
function abrirSobre() {
  if (Sobre.abre() || cap !== 'sobre') return; if (!ac) musica(true); $('#lacre').hidden = $('#pista').hidden = true; if (calma.matches) return entrar('mapa');
  const antes_ = E; E = estadoMapa(true); c.save(); ESC.mapa.dibuja(0); c.restore(); Sobre.foto(); E = antes_; Sobre.empezar(); sfx([72, 76, 79, 84], .3);
}
const estadoMapa = foto => ({ sel: null, cam: null, e: null, mano: null, foto });
$('#lacre').onclick = abrirSobre; $('#musica').onclick = () => musica(!suena); $('#caminar').onclick = () => ESC.mapa.accion();
document.fonts?.load('600 28px "Cormorant Garamond"', 'Civil Salón'); document.fonts?.load('italic 500 20px "Cormorant Garamond"', 'se casan'); document.fonts?.load('80px "Pinyon Script"', 'L&B').then(() => Sobre.refrescar?.());
/* ---------- Cuenta regresiva ---------- */
$('#gTit').textContent = `${NOMBRES} se casan`; $('#gTxt').textContent = FECHA;
function cuenta() {
  const s = Math.floor((new Date(LUG[1].cuando) - Date.now()) / 1000); if (s <= 0) { $('#cuenta').textContent = '¡Llegó el día!'; return; }
  $('#cuenta').innerHTML = [[Math.floor(s / 86400), 'días'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'minutos'], [s % 60, 'segundos']].map(([n, x]) => `<span><b>${String(n).padStart(2, '0')}</b>${x}</span>`).join('');
}
cuenta(); setInterval(cuenta, 1000);

/* ---------- Confirmación en tres pasos ---------- */
let pasoF = 0; const val = i => $('#' + i).value.trim(), va = () => $('#voy').checked;
$('#cuales .fila').innerHTML = LUG.map((l, i) => `<label class="opcion"><input type="checkbox" id="va${i}" checked><span>${esc(l.nombre)}</span></label>`).join('');
function ver(n, sin) { pasoF = n; const tot = va() ? 3 : 1; $$('[data-paso]').forEach(d => d.hidden = +d.dataset.paso !== n); $('#fPaso').textContent = tot > 1 ? `Paso ${n + 1} de 3` : 'Un solo paso'; $('#fBarra i').style.width = (n + 1) / tot * 100 + '%'; $('#atras').hidden = !n; const u = n === tot - 1; $('#siguiente').hidden = u; $('#enviar').hidden = !u; $('#cuales').hidden = !va(); $('#error').textContent = ''; $('#formulario').scrollTop = 0; if (!sin) $(`[data-paso="${n}"] h2`).focus({ preventScroll: true }); }
function falla() { if (!val('nombre')) return ['Escribí tu nombre para que sepamos quién confirma.', 'nombre']; if (va() && !LUG.some((_, i) => $('#va' + i).checked)) return ['Elegí al menos un lugar, o marcá “No puedo ir”.', 'va0']; }
function validar() {
  const s = va(), l = [`Hola, soy ${val('nombre')}.`, s ? `¡Voy al casamiento de ${NOMBRES}!` : `No voy a poder ir al casamiento de ${NOMBRES}.`]; if (s) { l.push(`Voy a: ${LUG.filter((_, i) => $('#va' + i).checked).map(x => x.nombre).join(', ')}`, `Somos: ${val('cantidad')}`, `Comida: ${val('comida')}`); if (val('cancion')) l.push(`Canción: ${val('cancion')}`); if (val('mensaje')) l.push(`Mensaje: ${val('mensaje')}`); }
  const n = BODA.whatsapp.replace(/\D/g, ''), m = encodeURIComponent(l.join('\n')), u = `https://wa.me/${n}?text=${m}`, b = $('#enviar'); $('#finWeb').href = u;
  if (IOS || ANDROID) { b.href = `whatsapp://send?${n ? `phone=${n}&` : ''}text=${m}`; b.removeAttribute('target'); } else b.href = u;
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
window.addEventListener('keydown', e => { if ($('#datos').open || $('#llegar').open || e.target.closest('input,select,textarea')) return; teclas[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); if (e.repeat || e.target.closest('button,a')) return; if (e.key === ' ' || e.key === 'Enter' || (cap === 'mapa' && e.key.startsWith('Arrow'))) { e.preventDefault(); ESC[cap].accion?.(); } });
window.addEventListener('keyup', e => teclas[e.key] = false); window.addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });

/* ---------- Bucle ---------- */
function medir() { const w = W; W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); lienzo.width = W * D; lienzo.height = H * D; c.setTransform(D, 0, 0, D, 0, 0); fondos = {}; if (w && cap === 'mapa') { E.cam = E.e = E.mano = null; } }
addEventListener('resize', medir); medir(); let antes = 0;
function cuadro(ms) { requestAnimationFrame(cuadro); const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms; t += dt; c.save(); ESC[cap].dibuja(dt); c.restore(); dibujarParts(dt); if (destino) { const q = limitar((t - reloj0) / .4); c.fillStyle = `rgba(255,246,243,${q})`; c.fillRect(0, 0, W, H); if (q >= 1) { entrar(destino); velo = 1; } } else if (velo > 0) { c.fillStyle = `rgba(255,246,243,${velo})`; c.fillRect(0, 0, W, H); velo -= dt * 1.8; } }
let velo = 0;

/* Si la página se actualiza mientras alguien la usa, no pierde nada */
const CAMPOS = ['nombre', 'cantidad', 'comida', 'cancion', 'mensaje'];
function arrancar(d) {
  d = d || volver();
  if (d?.ver === 3) { Object.assign(invitado, d.inv); d.vistos.forEach((h, i) => { vistos[i] = h; pinta[i] = h ? 1 : 0; }); pos = d.pos; confirmo = d.confirmo; CAMPOS.forEach(i => { if (d.f[i] != null) $('#' + i).value = d.f[i]; }); d.va.forEach((v, i) => $('#va' + i).checked = v); if (d.no) $('#novoy').checked = true; }
  armador(); validar(); entrar(d?.ver === 3 ? d.cap : 'sobre'); if (d?.ver === 3 && d.cap === 'confirmar') ver(va() ? d.pasoF : 0, true); if (d?.ver === 3 && d.cap === 'mapa' && d.sel != null) ESC.mapa.abrir(d.sel); requestAnimationFrame(cuadro);
}
const estado = () => ({ ver: 3, cap, sel: cap === 'mapa' ? E.sel : null, vistos, pos, confirmo, pasoF, inv: { ...invitado }, f: Object.fromEntries(CAMPOS.map(i => [i, $('#' + i).value])), va: LUG.map((_, i) => $('#va' + i).checked), no: $('#novoy').checked });
const caliente = window.claude?.hot; caliente?.snapshot?.(estado);

if (caliente?.ready) caliente.ready(arrancar); else arrancar(caliente?.data);
