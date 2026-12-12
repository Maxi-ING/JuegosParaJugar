import { loadFace, scream, overlay } from './horror.js'
import { icon } from './artwork.js'
import { ctx, drawFX, particles, music, tone, unlock } from './kit.js'
import { session } from './peer.js'
export { audio, setAudio } from './kit.js'
const $ = (q) => document.querySelector(q)
const dialog = $('#game'),
  panel = $('.panel'),
  guide = $('.guide')
let game,
  mod,
  state,
  phase = 'off',
  after,
  mode,
  peer,
  role,
  raf,
  last,
  accum,
  beat,
  tx,
  remote = { x: 0, y: 0 },
  epoch = 0
let down = new Set(),
  pressed = new Set()
const local = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space']
const other = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter']
function clear() {
  pressed.clear()
  down.clear()
  remote = { x: 0, y: 0 }
}
function read(set, extra = []) {
  let held = (i) =>
    +(down.has(set[i]) || down.has(extra[i]) || pressed.has(set[i]) || pressed.has(extra[i]))
  return {
    x: held(1) - held(0),
    y: held(3) - held(2),
    fire: pressed.has(set[4]) || pressed.has(extra[4]),
    up: pressed.has(set[2]) || pressed.has(extra[2]),
  }
}
function clearPeer() {
  peer?.close()
  peer = null
  role = ''
  clear()
}
function controls() {
  guide.innerHTML = game.duo
    ? mode === 'local'
      ? '<span><b>J1 ·</b> WASD + Espacio</span><span><b>J2 ·</b> Flechas + Enter</span>'
      : '<span><b>' +
        (role === 'guest' ? 'J2' : 'J1') +
        '</b> · WASD o flechas + espacio para ' +
        game.action.toLowerCase() +
        '</span>'
    : game.keys
  if (game.pair) {
    const action = game.id === 'manor' ? ['Destello', 'Destello'] : ['Turbo', 'Pulso']
    game.action = action[role === 'guest' ? 1 : 0]
    if (mode === 'local')
      guide.innerHTML =
        '<b>J1 · WASD + Espacio · ' +
        action[0] +
        '</b><b>J2 · Flechas + Enter · ' +
        action[1] +
        '</b>'
    else
      guide.innerHTML =
        (role === 'guest' ? 'J2' : 'J1') +
        ' · WASD o flechas · Espacio para ' +
        game.action.toLowerCase()
  }
  if (role !== 'guest') guide.innerHTML += '<span><b>P</b> Pausa</span>'
  $('.touch').innerHTML =
    '<div class="pad"><button>←</button><button>→</button><button>↑</button><button>↓</button></div><button class="act">' +
    game.action +
    '</button>'
  document.querySelectorAll('.touch button').forEach((el, i) => {
    el.onpointerdown = (e) => {
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      down.add(local[i])
      pressed.add(local[i])
    }
    el.onlostpointercapture = () => down.delete(local[i])
    el.oncontextmenu = (e) => e.preventDefault()
  })
}
function menu(title, desc, options, extra = '') {
  $('.overlay').hidden = false
  panel.innerHTML = '<h3></h3><p></p>' + extra
  $('h3').textContent = title
  $('.panel p').textContent = desc
  options.concat([['Volver al catálogo', closeGame, 'quit']]).forEach(([name, fn, style], i) => {
    const b = document.createElement('button')
    b.className = style || (i ? 'secondary' : 'primary')
    b.textContent = name
    b.onclick = fn
    panel.append(b)
  })
  $('.overlay').scrollTop = 0
}
function closeGame() {
  epoch++
  clearPeer()
  phase = 'off'
  cancelAnimationFrame(raf)
  if (document.fullscreenElement === dialog) document.exitFullscreen().catch(() => {})
  dialog.close()
  after?.()
}
dialog.oncancel = (e) => {
  e.preventDefault()
  if (phase === 'live' || phase === 'pause') pause()
  else closeGame()
}
$('#exit').onclick = closeGame
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await dialog.requestFullscreen()
  } catch {
    $('#full').hidden = true
  }
}
$('#full').hidden = !document.fullscreenEnabled
$('#pause').onclick = pause
function pause() {
  if (!['pause', 'live'].includes(phase) || role === 'guest') return
  if (phase === 'pause') {
    resume()
    return
  }
  phase = 'pause'
  clear()
  transmit(true)
  menu(
    'Pausa',
    game.name + ' · ' + Math.floor(state.score) + ' puntos',
    [
      ['Continuar', resume],
      ['Reiniciar', start],
    ],
    '<small>' + guide.innerHTML + '</small>',
  )
}
function resume() {
  phase = 'live'
  last = performance.now()
  accum = 0
  clear()
  $('.overlay').hidden = true
  $('#pause').hidden = role === 'guest'
  document.activeElement?.blur()
  unlock()
  transmit(true)
}
function nextRoom(level, score) {
  state = { t: 0, score, fx: [], arrival: 1.65, checkpoint: score, ...mod.init(true, level) }
  beat = -1
  transmit(true)
}
function retry() {
  nextRoom(state.level, state.checkpoint)
  resume()
}
function start() {
  state = { t: 0, fx: [], score: 0, ...mod.init(mode !== 'solo') }
  if (game.genre === 'Terror') {
    state.arrival = 1.65
    state.checkpoint = 0
  }
  beat = -1
  tx = 0
  controls()
  resume()
  tone(498)
}
function finish() {
  phase = 'end'
  clear()
  const key = 'best-' + game.id,
    points = Math.floor(state.score),
    best = Number(localStorage[key] || 0)
  localStorage[key] = Math.max(points, best)
  menu(
    state.end,
    points + ' puntos · ' + (points > best ? '¡Nuevo récord!' : 'Récord personal de ' + best),
    role === 'guest'
      ? []
      : [
          ...(game.genre === 'Terror' && state.level > 1 && !state.cleared
            ? [['Reintentar nivel ' + state.level, retry]]
            : []),
          ['Jugar de nuevo', start],
          ['Cambiar modo', choose],
        ],
    role === 'guest' ? '<small>El anfitrión puede reiniciar la partida.</small>' : '',
  )
  transmit(true)
}
function choose() {
  clearPeer()
  phase = 'menu'
  mode = 'solo'
  controls()
  const options = game.pair ? [] : [['Jugar en solitario', start]]
  if (game.duo) {
    options.push(
      [
        '2 en el mismo teclado',
        () => {
          mode = 'local'
          start()
        },
      ],
      ['Conectar dos PC', network],
    )
  }
  menu(
    game.name,
    game.help,
    options,
    '<small>' +
      (game.genre === 'Terror' ? '3 niveles aleatorios · Sustos con imagen y sonido<br>' : '') +
      (game.pair
        ? game.keys
        : game.duo
          ? 'Flechas o WASD para moverte · Espacio para ' + game.action.toLowerCase()
          : game.keys) +
      '</small>',
  )
}
export async function launch(g, duo, cb) {
  const token = ++epoch
  game = g
  after = cb
  unlock()
  mod = await import('./games/' + g.id + '.js')
  if (g.genre === 'Terror') await loadFace(g.id)
  if (token !== epoch) return
  $('.bar strong').textContent = g.name
  dialog.showModal()
  state = { t: 0, score: 0, fx: [], ...mod.init(duo) }
  choose()
  paint()
  raf = requestAnimationFrame(loop)
}
function paint() {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  mod.draw(state)
  if (game.id === 'fox') ctx.translate(-state.cam, 0)
  if (game.id === 'pines') ctx.translate(480 - state.p.x, 270 - state.p.y)
  drawFX(state)
  ctx.restore()
  if (game.genre === 'Terror') overlay(game.id, state)
  let score = Math.floor(state.score) + ' pts'
  if ($('#score').textContent !== score) $('#score').textContent = score
}
function frame(dt) {
  const k = mode === 'local' ? read(local) : read(local, other)
  pressed.clear()
  if (role === 'guest') {
    if (k.fire || k.up || remote.x !== k.x || remote.y !== k.y) peer.send(k, true)
    remote = k
    return
  }
  let second = mode === 'local' ? readSecond : remote
  if (state.scare > 0) state.scare = Math.max(0, state.scare - dt)
  else if (state.arrival > 0) state.arrival -= dt
  else {
    state.t += dt
    mod.update(state, [k, second], dt)
    particles(state, dt)
    if (game.genre === 'Terror') {
      if (state.cleared && state.level < 3) {
        nextRoom(state.level + 1, state.score)
      } else if (state.hurt || (state.end && !state.cleared)) {
        state.hurt = false
        state.scare = state.duration = state.end ? 1.24 : 0.66
        scream(game.id, !!state.end)
        transmit(true)
      }
    }
  }
  remote.fire = false
  remote.up = false
  tx -= dt
  if (tx <= 0) {
    tx = 1 / 25
    transmit(false)
  }
  if (state.end && !state.scare) finish()
}
let readSecond
function loop(now) {
  if (phase === 'off') return
  if (phase === 'live') {
    accum += Math.min(0.09, (now - last) / 1000)
    last = now
    while (accum >= 1 / 60 && phase === 'live') {
      readSecond = read(other)
      frame(1 / 60)
      accum -= 1 / 60
    }
    beat = music(game.pair ? 4 : game.n, state.t, beat)
    paint()
  }
  raf = requestAnimationFrame(loop)
}
window.addEventListener('keydown', (e) => {
  if (!dialog.open || e.target.tagName === 'TEXTAREA') return
  if (e.code === 'KeyP' && !e.repeat) {
    pause()
    return
  }
  if (phase !== 'live' || !local.concat(other).includes(e.code)) return
  e.preventDefault()
  if (!e.repeat) {
    down.add(e.code)
    pressed.add(e.code)
  }
})
window.addEventListener('keyup', (e) => down.delete(e.code))
window.addEventListener('blur', () => {
  clear()
  if (phase === 'live') {
    if (role === 'guest') peer.send({ x: 0, y: 0 }, true)
    else if (!role) pause()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && phase === 'live' && role !== 'guest') pause()
})
function transmit(force) {
  if (role === 'host') peer?.send({ state, phase }, force)
}
function receive(msg) {
  if (role === 'host') {
    if (![-1, 0, 1].includes(msg.x) || ![-1, 0, 1].includes(msg.y)) return
    remote = {
      x: msg.x,
      y: msg.y,
      fire: remote.fire || msg.fire === true,
      up: remote.up || msg.up === true,
    }
    return
  }
  if (!msg.state || !Number.isFinite(msg.state.t) || !['live', 'pause', 'end'].includes(msg.phase))
    return
  const prev = phase
  if (msg.state.scare > 0 && !(state.scare > 0)) scream(game.id, !!msg.state.end)
  state = msg.state
  if (prev !== msg.phase) {
    if (msg.phase === 'live') {
      controls()
      resume()
    } else if (msg.phase === 'end') {
      paint()
      finish()
    } else {
      phase = 'pause'
      clear()
      menu('Pausa', 'El anfitrión ha pausado la partida.', [])
    }
  }
}
function network() {
  clearPeer()
  phase = 'lobby'
  mode = 'online'
  if (!window.RTCPeerConnection) {
    menu('Sin WebRTC', 'Prueba un navegador actualizado.', [['Volver', choose]])
    return
  }
  menu(
    'Conectar dos PC',
    'Ambos deben abrir ' +
      game.name +
      ' y elegir este modo. Compartan los códigos por un chat privado. La conexión directa puede fallar en redes restringidas.',
    [
      ['Crear partida · J1', () => connect(true)],
      ['Unirme · J2', () => connect(false)],
      ['Atrás', choose],
    ],
  )
}
const codeField = '<textarea aria-label="Código para enviar" readonly></textarea>'
const pasteField =
  '<textarea id="paste" placeholder="Pega aquí el código recibido" aria-label="Código recibido"></textarea>'
async function copyCode() {
  const el = $('.panel textarea')
  el.select()
  try {
    await navigator.clipboard.writeText(el.value)
    $('.panel .primary').textContent = '¡Copiado!'
  } catch {
    document.execCommand('copy')
    $('.panel .primary').textContent = 'Seleccionado · Ctrl + C'
  }
}
function connect(host) {
  role = host ? 'host' : 'guest'
  function failed() {
    clearPeer()
    phase = 'lobby'
    menu(
      'Sin conexión',
      'Revisen el código y el juego. Si la red bloquea WebRTC, pueden compartir un teclado.',
      [
        ['Volver a conectar', network],
        ['Elegir modo', choose],
      ],
    )
  }
  const link = session(
    game.id,
    host,
    () => {
      if (host) start()
      else {
        phase = 'waiting'
        menu('Conectado', 'Esperando al anfitrión…', [])
      }
    },
    receive,
    failed,
  )
  peer = link
  async function generate(code) {
    menu('Preparando conexión', 'Buscando una ruta entre los navegadores…', [['Cancelar', network]])
    try {
      const text = await link.generate(code)
      if (link !== peer) return
      if (host) {
        menu(
          'Invitación',
          'Envía este código a J2. Pega abajo la respuesta que recibas.',
          [
            ['Copiar invitación', copyCode],
            [
              'Conectar',
              async () => {
                try {
                  const answer = $('#paste').value
                  menu('Conectando', 'Esperando comunicación directa…', [['Cancelar', network]])
                  await link.join(answer)
                } catch {
                  if (link === peer) failed()
                }
              },
            ],
            ['Atrás', network],
          ],
          codeField + pasteField,
        )
      } else {
        menu(
          'Respuesta',
          'Envía tu respuesta a J1 y mantén esta ventana abierta. La partida empezará al conectar.',
          [
            ['Copiar respuesta', copyCode],
            ['Atrás', network],
          ],
          codeField,
        )
      }
      $('.panel textarea').value = text
    } catch {
      if (link === peer) failed()
    }
  }
  if (host) generate()
  else
    menu(
      'Unirme',
      'Pega la invitación de J1 para preparar tu respuesta.',
      [
        ['Crear respuesta', () => generate($('#paste').value)],
        ['Atrás', network],
      ],
      pasteField,
    )
}
