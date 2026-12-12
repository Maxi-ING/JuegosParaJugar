import { icon, pixelTitle } from './artwork.js'
import { launch, audio, setAudio } from './engine.js'

const games = [
  [
    'Fox Rush',
    'Plataformas',
    'Salta entre islas flotantes, recoge monedas y descubre los secretos del valle.',
    'Llega al portal en tres valles. Salta sobre los limos, usa el doble salto y toca las banderas para guardar tu posición.',
    'Moverse · ↑ o espacio para saltar dos veces',
    'Saltar',
    'fox',
  ],
  [
    'Prism Drop',
    'Puzle',
    'Gira los cristales y encadena combinaciones de color antes de llenar el reactor.',
    'Une cuatro o más cristales del mismo color en horizontal o vertical, incluso en grupos con esquinas. La gravedad permite encadenar combos.',
    '← → mover · ↑ girar · ↓ bajar · espacio soltar',
    'Soltar',
    'prism',
  ],
  [
    'Bubble Clash',
    'Estrategia',
    'Atrapa a tu rival con burbujas de agua en un laberinto que cambia en cada ronda.',
    'Deja burbujas y esquiva sus ondas en cruz. Rompe cajas para conseguir más alcance. Gana dos rondas contra la máquina o un amigo.',
    'Movimiento y burbuja',
    'Burbuja',
    'bubble',
    'Versus',
  ],
  [
    'Neon Drive',
    'Carreras',
    'Acelera bajo las luces de la ciudad y domina las curvas de la autopista.',
    'Recorre 5 km sin perder los tres escudos. Esquiva el tráfico y recoge las cargas azules para usar el turbo.',
    '← → girar · ↑ acelerar · ↓ frenar · espacio turbo',
    'Turbo',
    'drive',
  ],
  [
    'Dark Pines',
    'Terror',
    'Recupera las luces perdidas del bosque y escapa antes de que te encuentre la sombra.',
    'Sigue la brújula hasta los cinco faroles y vuelve al refugio. Usa el destello cuando la sombra se acerque. Tarda unos segundos en recargarse.',
    'Muévete con las flechas · espacio para el destello',
    'Luz',
    'pines',
  ],
  [
    'Nova Wing',
    'Acción',
    'Sobrevive a una tormenta de meteoritos y protege la galaxia junto a tu equipo.',
    'Esquiva el fuego enemigo y derrota al guardián de la quinta oleada. El disparo es automático. Activa el pulso para despejar la zona.',
    'Movimiento y pulso',
    'Pulso',
    'nova',
    'Cooperativo',
  ],
  [
    'Silent Manor',
    'Terror',
    'Rompan juntos la maldición de la mansión antes de que la sombra los convierta en piedra.',
    'Pisen a la vez los dos sellos de su color hasta encenderlos. El destello ahuyenta a la sombra cercana. Si alguien queda de piedra, acérquense para rescatarlo. Tras cuatro pares, vuelvan juntos a la puerta dorada.',
    'J1 azul · J2 rosa · Espacio o Enter para destello',
    'Destello',
    'manor',
    'Cooperativo',
  ],
  [
    'Abyss Echo',
    'Terror',
    'Dos tripulantes, un submarino y algo enorme que los sigue en la oscuridad.',
    'J1 pilota y recoge oxígeno azul. J2 apunta el reflector hacia las criaturas hasta disolverlas. Cuando aparezcan las fauces, J2 debe activar el pulso. Sobrevivan hasta llegar a la boya.',
    'J1 mueve la nave y usa turbo · J2 dirige la luz y activa el pulso',
    'Pulso',
    'abyss',
    'Cooperativo',
  ],
].map(([name, genre, desc, help, keys, action, id, duo], n) => ({
  pair: n >= 6,
  name,
  genre,
  desc,
  help,
  keys,
  action,
  id,
  duo,
  n,
}))
const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s)
let tab,
  slide = 0
const fav = new Set(JSON.parse(localStorage.favorites || '[]'))
all('[data-icon]').forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)))
function settings() {
  let dark = localStorage.theme === 'dark'
  document.documentElement.classList.toggle('dark', dark)
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon')
  $('#theme').title = dark ? 'Modo claro' : 'Modo oscuro'
  all('.audio').forEach((e) => {
    e.innerHTML = icon(audio ? 'sound' : 'mute')
    e.title = audio ? 'Silenciar' : 'Activar sonido'
  })
}
settings()
$('#theme').onclick = () => {
  localStorage.theme = localStorage.theme === 'dark' ? 'light' : 'dark'
  settings()
}
all('.audio').forEach(
  (e) =>
    (e.onclick = () => {
      setAudio(!audio)
      settings()
    }),
)
function favorite(btn, g) {
  btn.innerHTML = icon('heart')
  btn.title = (fav.has(g.id) ? 'Quitar de favoritos · ' : 'Añadir a favoritos · ') + g.name
  btn.setAttribute('aria-pressed', fav.has(g.id))
  btn.onclick = () => {
    if (fav.has(g.id)) fav.delete(g.id)
    else fav.add(g.id)
    localStorage.favorites = JSON.stringify([...fav])
    favorite($('.hero .like'), games[slide])
    if (tab === 'favoritos') render()
    else all('article .like').forEach((b) => favorite(b, games[b.dataset.n]))
  }
}
function play(g) {
  launch(g, tab === 'duo', render)
}
function feature(index) {
  slide = (index + games.length) % games.length
  let g = games[slide]
  $('.hero').classList.toggle('other', slide !== 0)
  $('.art').style.backgroundImage = 'url(art/' + (slide || 'sunset') + '.webp)'
  $('h1').innerHTML = pixelTitle(g.name)
  $('h1').setAttribute('aria-label', g.name)
  $('.intro p').textContent = g.desc
  $('#play').onclick = () => play(g)
  favorite($('.hero .like'), g)
  all('.dots button').forEach((b, i) => b.classList.toggle('on', i === slide))
}
games.forEach((g, i) => {
  let b = document.createElement('button')
  b.ariaLabel = 'Destacar ' + g.name
  b.onclick = () => feature(i)
  $('.dots').append(b)
  if (games.findIndex((x) => x.genre === g.genre) === i)
    $('select').add(new Option(g.genre, g.genre))
})
all('.arrows button').forEach((b, i) => (b.onclick = () => feature(slide + (i ? 1 : -1))))
let swipe
$('.hero').ontouchstart = (e) => (swipe = e.touches[0].clientX)
$('.hero').ontouchend = (e) => {
  let dx = swipe - e.changedTouches[0].clientX
  if (Math.abs(dx) > 60) feature(slide + Math.sign(dx))
}
const sections = {
  inicio: ['game', 'Elige tu juego', ''],
  duo: [
    'team',
    '2 jugadores',
    'Elijan un juego para compartir teclado o conectar dos computadoras.',
  ],
  favoritos: ['heart', 'Favoritos', ''],
  records: ['cup', 'Récords', 'Tus mejores puntuaciones en este navegador.'],
}
function render() {
  const genre = $('select').value,
    query = $('input').value.toLowerCase().trim()
  $('.filter span').textContent = genre || 'Género'
  let list = games.filter(
    (g) =>
      (tab !== 'duo' || g.duo) &&
      (tab !== 'favoritos' || fav.has(g.id)) &&
      (!genre || genre === g.genre) &&
      [g.name, g.genre, g.duo].join(' ').toLowerCase().includes(query),
  )
  if (tab === 'duo') list.sort((a, b) => Number(b.pair) - Number(a.pair))
  $('.grid').replaceChildren()
  list.forEach((g) => {
    const el = document.createElement('article')
    let record = +(localStorage['best-' + g.id] || 0)
    const sub = tab === 'records' ? record + ' puntos' : g.genre + (g.duo ? ' · ' + g.duo : '')
    el.innerHTML =
      '<button class="card"><img class="cover" src="art/' +
      g.n +
      '.webp" alt=""><span class="players">' +
      icon(g.duo ? 'team' : 'user') +
      (g.pair ? '2 jugadores' : g.duo ? '1–2 jugadores' : '1 jugador') +
      '</span><span class="info"><strong>' +
      g.name +
      '</strong><small>' +
      sub +
      '</small><span class="go">' +
      icon('play') +
      '</span></span></button><button class="glass like" data-n="' +
      g.n +
      '"></button>'
    el.firstChild.onclick = () => play(g)
    favorite(el.lastChild, g)
    $('.grid').append(el)
  })
  if (!list.length)
    $('.grid').innerHTML =
      '<div class="empty">' +
      (tab === 'favoritos' && !fav.size
        ? 'Pulsa el corazón de un juego para guardarlo aquí.'
        : 'No hay juegos con esos filtros.') +
      '</div>'
}
function navigate() {
  tab = location.hash.slice(1)
  const direct = games.find((g) => g.genre === 'Terror' && g.id === tab)
  if (direct) tab = direct.pair ? 'duo' : 'inicio'
  if (!Object.hasOwn(sections, tab)) tab = 'inicio'
  all('nav a').forEach((a) => a.classList.toggle('on', a.hash === '#' + tab))
  $('.hero').hidden = tab !== 'inicio'
  $('h2').innerHTML = icon(sections[tab][0]) + sections[tab][1]
  $('#hint').textContent = sections[tab][2]
  $('input').value = $('select').value = ''
  render()
  if (direct && !$('#game').open) play(direct)
}
$('input').oninput = $('select').onchange = render
window.onhashchange = navigate
feature(0)
navigate()
