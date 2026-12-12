'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const paths = {
  pad: 'M8 6h8c3 0 4 2 5 6l1 5c.5 4-3 4-5 1l-2-2H9l-2 2c-2 3-5.5 3-5-1l1-5c1-4 2-6 5-6Z M6 11h4m-2-2v4m7-1h.1m2-2h.1',
  duo: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm4-3a3.5 3.5 0 0 1 0 7m1 3q5 .5 5 6v1',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1q0-6 8-6t8 6v1',
  heart: 'M12 21 4 13C-2 7 6 0 12 6 18 0 26 7 20 13Z',
  cup: 'M7 3h10v6c0 9-10 9-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 4v5m-4 0h8',
  sound: 'M11 4 6 9H3v6h3l5 5Zm4 5q3 3 0 6m3-9q6 6 0 12',
  mute: 'M11 4 6 9H3v6h3l5 5Zm5 5 6 6m-6 0 6-6',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  play: 'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.3',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  filter:
    'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  pause: 'M8 5v14M16 5v14',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  x: 'M6 6l12 12M6 18 18 6',
  expand: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
  online: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20',
};
function icon(name) {
  const fill = ['star', 'play'].includes(name) ? 'currentColor' : 'none';
  return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
$$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)));

// Each row of the custom display letters is a seven-bit mask.
const letters = {
  A: [62, 127, 99, 127, 127, 99, 99],
  B: [126, 127, 99, 126, 99, 127, 126],
  C: [63, 127, 96, 96, 96, 127, 63],
  D: [126, 127, 99, 99, 99, 127, 126],
  E: [127, 127, 96, 126, 96, 127, 127],
  F: [127, 127, 96, 126, 96, 96, 96],
  G: [63, 127, 96, 111, 99, 127, 62],
  H: [99, 99, 99, 127, 99, 99, 99],
  I: [63, 63, 12, 12, 12, 63, 63],
  J: [31, 31, 3, 3, 99, 127, 62],
  K: [99, 102, 108, 120, 108, 102, 99],
  L: [96, 96, 96, 96, 96, 127, 127],
  M: [99, 119, 127, 107, 99, 99, 99],
  N: [99, 115, 123, 127, 111, 103, 99],
  O: [62, 127, 99, 99, 99, 127, 62],
  P: [126, 127, 99, 127, 126, 96, 96],
  Q: [62, 127, 99, 99, 107, 127, 63],
  R: [126, 127, 99, 127, 124, 110, 103],
  S: [63, 127, 96, 62, 3, 127, 126],
  T: [127, 127, 12, 12, 12, 12, 12],
  U: [99, 99, 99, 99, 99, 127, 62],
  V: [99, 99, 99, 99, 54, 62, 28],
  X: [99, 119, 62, 28, 62, 119, 99],
  Z: [127, 127, 6, 12, 24, 127, 127],
};
function word(str, color) {
  let d = '',
    x = 0;
  for (const ch of normalize(str).toUpperCase()) {
    letters[ch].forEach((row, y) => {
      for (let i = 0; i < 7; i++) if (row & (64 >> i)) d += 'M' + (x + i) + ' ' + y + 'h1v1h-1z';
    });
    x += 8;
  }
  if (str === 'Neón') d += 'M19 -1h2v-1h2v1h-2v.7h-2z';
  return `<svg aria-hidden="true" viewBox="0 0 ${x - 1} 7"  preserveAspectRatio="none" style="width:${(x - 1) / 8.6}em" shape-rendering="crispEdges"><path fill="${color}" d="${d}"/></svg>`;
}
function normalize(s) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
$('#brand').innerHTML = word('Pixel', 'white') + word('Rush', '#a375ff');
const games = [
  [
    'Salto Solar',
    'Plataformas',
    'Salta entre islas, recoge monedas y alcanza el portal.',
    'Cruza los tres mundos. Puedes saltar una segunda vez en el aire. Rebota sobre los limos, evita las púas y activa las banderas para guardar tu avance.',
    '← → mover · ↑ o espacio saltar',
    'lru',
  ],
  [
    'Prisma Pop',
    'Puzle',
    'Combina cristales y desata reacciones en cadena.',
    'Une cuatro o más cristales del mismo tipo en horizontal o vertical, también en grupos irregulares. Cada cascada multiplica tus puntos. Evita llenar la entrada.',
    '← → mover · ↑ girar · ↓ bajar · Espacio soltar',
    'lrudx',
  ],
  [
    'Burbuja Blitz',
    'Acción',
    'Atrapa a tu rival entre olas de color.',
    'Deja burbujas que estallan en cruz después de dos segundos. Rompe cajas, recoge escudos y evita las ondas, incluso las tuyas. Gana tres rondas.',
    'Flechas mover · Espacio burbuja',
    'lrudx',
    true,
  ],
  [
    'Turbo Neón',
    'Carreras',
    'Esquiva el tráfico y domina la autopista.',
    'Cambia de carril, recoge las fichas doradas y encadena adelantamientos. Dispones de tres vidas. La velocidad aumenta con la distancia.',
    '← → cambiar de carril',
    'lr',
  ],
  [
    'Selva Pixel',
    'Arcade',
    'Come manzanas y haz crecer tu serpiente.',
    'Evita las paredes y las colas. Las frutas doradas valen el triple. En duelo gana quien sobreviva o llegue primero a 15 frutas.',
    'Flechas cambiar de dirección',
    'lrud',
    true,
  ],
  [
    'Duelo Orbital',
    'Deportes',
    'Defiende tu órbita y marca siete puntos.',
    'Devuelve el cometa. Usa el borde de tu pala para cambiar el ángulo del rebote. La velocidad sube con cada golpe.',
    '↑ ↓ mover la pala',
    'ud',
    true,
  ],
  [
    'Cuatro en línea',
    'Estrategia',
    'Alinea cuatro fichas antes que tu rival.',
    'Elige una columna para dejar caer tu ficha. Completa una línea de cuatro en horizontal, vertical o diagonal.',
    'Toca una columna o usa ← → y espacio',
    '',
    true,
  ],
  [
    'Pares Mágicos',
    'Memoria',
    'Descubre los símbolos y encuentra las parejas.',
    'Destapa dos cartas por turno. Cuando aciertas vuelves a jugar. En solitario usa la menor cantidad de intentos y en duelo consigue más parejas que tu rival.',
    'Toca dos cartas o usa flechas y espacio',
    '',
    true,
  ],
].map(([name, genre, tag, help, tips, keys, duo], id) => ({
  name,
  genre,
  tag,
  help,
  tips,
  keys,
  duo,
  id,
}));
const panel = $('#panel'),
  details = $('#details');
function loadValue(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('pr-' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function saveValue(key, value) {
  try {
    localStorage.setItem('pr-' + key, JSON.stringify(value));
  } catch {}
}
let favorites = loadValue('favorites', []),
  records = loadValue('records', {}),
  tab = 'all',
  selected = 0,
  slide = 0;
const featured = [0, 3, 1, 4];
let swipeStart;
$('.hero').addEventListener(
  'touchstart',
  (e) => {
    swipeStart = e.touches[0];
  },
  { passive: true },
);
$('.hero').addEventListener('touchend', (e) => {
  if (!swipeStart) return;
  const dx = e.changedTouches[0].clientX - swipeStart.clientX;
  const dy = e.changedTouches[0].clientY - swipeStart.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) showSlide(slide - Math.sign(dx));
  swipeStart = null;
});
function showSlide(n) {
  slide = (n + featured.length) % featured.length;
  const g = games[featured[slide]];
  $('.hero').classList.toggle('alt', slide !== 0);
  $('.poster').src = slide ? 'assets/' + g.id + '.webp' : 'assets/solar.webp';
  $('h1').innerHTML = g.name
    .split(' ')
    .map((w, i) => word(w, i ? '#ffda50' : 'white'))
    .join('');
  $('h1').ariaLabel = g.name;
  $('#tagline').textContent = g.tag;
  $$('#dots button').forEach((el, i) => (el.ariaPressed = i === slide));
}
featured.forEach((id, i) => {
  const btn = document.createElement('button');
  btn.ariaLabel = games[id].name;
  btn.onclick = () => showSlide(i);
  $('#dots').append(btn);
});
$('#prev').onclick = () => showSlide(slide - 1);
$('#next').onclick = () => showSlide(slide + 1);
$('#info').onclick = () => choose(featured[slide]);
$('#play').onclick = () => start(featured[slide], 'solo');
showSlide(0);
const category = $('#category'),
  search = $('#search');
for (const genre of new Set(games.map((g) => g.genre))) category.add(new Option(genre, genre));
function catalog() {
  const list = games.filter(
    (g) =>
      (tab === 'all' || (tab === 'duo' ? g.duo : favorites.includes(g.id))) &&
      (!category.value || category.value === g.genre) &&
      normalize(g.name + ' ' + g.genre).includes(normalize(search.value.trim())),
  );
  $('#cards').innerHTML =
    list
      .map(
        (g) => `<article>
    <button class="card" data-id="${g.id}" aria-label="Elegir ${g.name}">
      <span class="cover"><img src="assets/${g.id}.webp" alt=""><span class="badge">${icon(g.duo ? 'duo' : 'user')}${g.duo ? '1–2' : '1'} J</span></span>
      <span class="meta">${g.name}<small>${g.genre}</small><span class="launch">${icon('play')}</span></span>
    </button>
    <button class="fav" aria-label="Favorito · ${g.name}" aria-pressed="${favorites.includes(g.id)}" data-id="${g.id}">${icon('heart')}</button>
  </article>`,
      )
      .join('') ||
    `<div class="empty">${tab === 'fav' && !favorites.length ? 'Pulsa el corazón de un juego para guardarlo aquí.' : 'No hay coincidencias. Prueba otra búsqueda o categoría.'}</div>`;
}
$('#cards').onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.matches('.card')) return choose(id);
  favorites = favorites.includes(id) ? favorites.filter((i) => i !== id) : [...favorites, id];
  btn.ariaPressed = favorites.includes(id);
  saveValue('favorites', favorites);
  if (tab === 'fav') catalog();
};
function setTab(name) {
  tab = name;
  $$('nav button').forEach((el) => (el.ariaPressed = el.dataset.tab === tab));
  $('.hero').hidden = tab !== 'all';
  $('#collection').textContent = { all: 'Todos los juegos', duo: '2 jugadores', fav: 'Mis favoritos' }[
    tab
  ];
  category.value = search.value = '';
  catalog();
}
$$('nav button').forEach((el) => (el.onclick = () => setTab(el.dataset.tab)));
category.onchange = search.oninput = catalog;
setTab('all');

function modal(title, html) {
  $('#title').textContent = title;
  panel.className = '';
  $('#stage').hidden = true;
  details.hidden = false;
  details.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function choose(id) {
  selected = id;
  const g = games[id];
  modal(
    g.name,
    `<img alt="" src="assets/${id}.webp"><h3>Cómo jugar</h3><p>${g.help}</p><p>${g.tips}</p>
  ${
    g.duo
      ? `<button class="mode" id="local">${icon('duo')}Dos en este dispositivo${icon('right')}</button>
  <button class="mode" id="remote">${icon('online')}Dos en distintas PC${icon('right')}</button>`
      : ''
  }
  <button class="primary" id="solo">${icon('play')}${g.duo ? 'Un jugador' : 'Jugar ahora'}</button>`,
  );
  $('#solo').onclick = () => start(id, 'solo');
  if (g.duo) {
    $('#local').onclick = () => start(id, 'local');
    $('#remote').onclick = () => connectMenu(id);
  }
}
$('#records').onclick = () =>
  modal(
    'Mis récords',
    '<p>Mejores puntuaciones individuales en este navegador.</p>' +
      games
        .map(
          (g) =>
            `<div class="rank"><img src="assets/${g.id}.webp" alt="">${g.name}<b>${records[g.id] ?? '—'}</b></div>`,
        )
        .join(''),
  );
$('#close').onclick = () => panel.close();
