import { seedLevel, roll } from '../horror.js'
import {
  ctx,
  rect,
  grad,
  poly,
  disk,
  halo,
  label,
  meter,
  badge,
  dist,
  clamp,
  sin,
  cos,
  pi,
  tone,
  hit,
  spark,
} from '../kit.js'
const colors = ['#48ecff', '#ff62be']
const walls = [
  [210, 153, 168, 35],
  [582, 153, 168, 35],
  [210, 343, 168, 35],
  [582, 343, 168, 35],
  [460, 207, 40, 106],
]
const patterns = [
  [
    [110, 114],
    [850, 114],
  ],
  [
    [844, 431],
    [116, 431],
  ],
  [
    [106, 257],
    [857, 257],
  ],
  [
    [646, 107],
    [319, 431],
  ],
  [
    [449, 440],
    [511, 440],
  ],
]
function target(s, i) {
  const [x, y] = s.gates[s.stage][i]
  return { x, y }
}
export function init(duo, level = 1) {
  const rng = seedLevel(level)
  const gates = patterns.slice(0, 4).map((pair) => {
    const pts = pair.map(([x, y]) => [
      x + Math.round(roll(rng) * 52 - 26),
      y + Math.round(roll(rng) * 16 - 8),
    ])
    return roll(rng) < 0.5 ? pts.reverse() : pts
  })
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(roll(rng) * (i + 1))
    ;[gates[i], gates[j]] = [gates[j], gates[i]]
  }
  gates.push(patterns[4])
  return {
    challenge: 'Activen los sellos y escapen juntos',
    gates,
    rush: 3 + roll(rng) * 3,
    ...rng,
    players: [410, 550].map((x) => ({ x, y: 434, cool: 0, stone: false, save: 0 })),
    ghost: { x: 480, y: 89 },
    stage: 0,
    charge: 0,
    stun: 0,
    clock: 85 - level * 10,
    heart: 0,
  }
}
function blocked(x, y) {
  return walls.some(([a, b, w, h]) => x > a - 13 && x < a + w + 13 && y > b - 13 && y < b + h + 13)
}
export function update(s, keys, dt) {
  const g = s.ghost
  s.clock -= dt
  s.stun -= dt
  s.heart -= dt
  if (s.clock <= 0) {
    s.end = 'La casa cerró sus puertas'
    return
  }
  s.players.forEach((p, i) => {
    p.cool -= dt
    if (p.stone) return
    let k = keys[i],
      v = (dt * 181) / (Math.hypot(k.x, k.y) || 1)
    if (!blocked(p.x + k.x * v, p.y)) p.x = clamp(p.x + k.x * v, 42, 918)
    if (!blocked(p.x, p.y + k.y * v)) p.y = clamp(p.y + k.y * v, 82, 464)
    if (k.fire && p.cool <= 0) {
      p.cool = 7
      tone(920, 0.49, 'triangle', 0.13, 128)
      spark(s, p.x, p.y, colors[i], 16, 260)
      if (dist(g, p) < 178) {
        s.stun = 2.35 - s.level * 0.22
        g.x = 480
        g.y = 260
      }
    }
  })
  let alive = s.players.filter((p) => !p.stone)
  const victim = alive.sort((a, b) => dist(a, g) - dist(b, g))[0]
  const d = dist(g, victim) || 1
  if (s.stun <= 0 && s.t > 3) {
    s.rush -= dt
    if (s.rush < -0.75) s.rush = 3 + roll(s) * 3
    let v = (dt * (82 + s.level * 14 + s.stage * 11 + (s.rush < 0 ? 77 : 0))) / d
    g.x += (victim.x - g.x) * v
    g.y += (victim.y - g.y) * v
    if (d < 170 && s.heart <= 0) {
      tone(94, 0.21, 'sine', 0.2, 29)
      s.heart = 0.24 + d / 450
    }
    if (d < 26) {
      hit()
      s.hurt = true
      victim.stone = true
      g.x = 480
      g.y = 91
      s.stun = 2.6
      if (alive.length === 1) {
        s.end = 'Dos estatuas más en la mansión'
        return
      }
    }
  }
  s.players.forEach((p, i) => {
    if (!p.stone) return
    p.save = dist(p, s.players[1 - i]) < 54 ? p.save + dt : 0
    if (p.save > 0.7) {
      p.stone = false
      p.save = 0
      p.cool = 0
      tone(615, 0.42)
      spark(s, p.x, p.y, colors[i])
    }
  })
  const paired = s.players.every((p, i) => !p.stone && dist(p, target(s, i)) < 36)
  s.charge = paired ? s.charge + dt : 0
  if (s.charge > 1.1) {
    if (s.stage === 4) {
      s.score += Math.ceil(s.clock) * 10
      s.cleared = true
      s.end = '¡Escaparon de la mansión!'
      return
    }
    s.players.forEach((p, i) => {
      spark(s, p.x, p.y, colors[i], 20)
      p.cool = Math.min(p.cool, s.level)
    })
    s.stage++
    s.score += 500
    s.charge = 0
    tone(440, 0.6, 'triangle', 0.16, 1520)
  }
}
function ring(x, y, r, c) {
  ctx.strokeStyle = c
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * pi)
  ctx.stroke()
}
export function draw(s) {
  rect(0, 0, 960, 540, grad(0, 540, '#100b22', '#332054', '#080615'))
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 21; i++) {
      rect(i * 44 + 19, 62 + j * 43, 43, 42, (i + j) % 2 ? '#2a2043' : '#241a38')
    }
  rect(413, 63, 134, 425, '#551741')
  rect(421, 63, 118, 425, '#381434')
  for (let x of [416, 540]) rect(x, 63, 3, 425, '#9d685f')
  for (let i = 0; i < 12; i++) {
    let x = 40 + i * 80
    rect(x, 52, 42, 22, '#0c0918')
    rect(x + 4, 54, 34, 15, '#8469d1')
    rect(x + 19, 51, 4, 21, '#170d29')
    halo(x + 20, 70, 86, '#8c62ed66')
  }
  for (let [x, y, w, h] of walls) {
    rect(x - 4, y - 4, w + 8, h + 14, '#110d21')
    rect(x, y, w, h, '#62406a')
    for (let j = 4; j < w - 4; j += 9) rect(x + j, y + 5, 6, h - 12, j % 3 ? '#8c475d' : '#302249')
    for (let a of [x + 4, x + w - 8]) {
      rect(a, y - 6, 5, 13, '#ffe4bc')
      halo(a, y - 9, 48, '#ff9829b0')
      disk(a, y - 9, 4 + sin(s.t * 9), '#ffe490')
    }
  }
  for (let i = 0; i < 40; i++)
    halo((i * 97 + s.t * 17) % 1000, 80 + ((i * 61) % 400), 71, '#9155ed29')
  for (let i = 0; i < 2; i++) {
    let { x, y } = target(s, i),
      c = s.stage === 4 ? '#ffcf59' : colors[i]
    halo(x, y, 75, c + '88')
    ring(x, y, 35, c)
    ring(x, y, 29, c)
    for (let n = 0; n < 8; n++) {
      let a = (n * pi) / 4 + s.t
      disk(x + cos(a) * 34, y + sin(a) * 34, 4, '#fff')
    }
    label('J' + (i + 1), x, y + 7, 20, c, 'center')
  }
  const g = s.ghost
  ctx.globalAlpha = s.stun > 0 ? 0.32 : 1
  halo(g.x, g.y, 108, '#00000b')
  for (let j = -5; j <= 5; j++) rect(g.x + j * 5, g.y - 9, 6, 35 + sin(j + s.t * 5) * 11, '#06030f')
  disk(g.x, g.y - 15, 25, '#06030f')
  for (let side of [-1, 1]) {
    let x = g.x + side * 10
    halo(x, g.y - 16, 23, '#b827ff')
    poly(
      'white',
      x - 6 * side,
      g.y - 13,
      x + 8 * side,
      g.y - 21,
      x + 3 * side,
      g.y - 13,
      x - 3 * side,
      g.y - 10,
    )
  }
  ctx.globalAlpha = 1
  s.players.forEach((p, i) => {
    let { x, y } = p,
      c = p.stone ? '#90939f' : colors[i]
    if (p.cool > 6.5) ring(x, y, (7 - p.cool) * 356, c)
    if (!p.stone) {
      halo(x, y, 92, '#ffb23855')
      disk(x + 16, y, 5, '#ffdc70')
    }
    poly(c, x - 16, y + 15, x, y - 21, x + 16, y + 15)
    disk(x, y - 11, 15, c)
    disk(x, y - 9, 11, '#130d20')
    for (let j of [-5, 5]) rect(x + j - 1, y - 11, 3, 5, c)
    if (p.stone) label('¡Auxilio!', x, y - 34, 16, 'white', 'center')
    meter(x - 22, y + 20, 44, p.stone ? p.save / 0.7 : 1 - p.cool / 7, c)
  })
  badge(20, 10, 207, 'J1 · Azul', colors[0])
  badge(733, 10, 207, 'J2 · Rosa', colors[1])
  badge(300, 10, 360, 'Sellos ' + s.stage + '/4   ·   ' + Math.ceil(s.clock) + ' s', '#ffe7b0')
  rect(0, 491, 960, 49, '#0e0a20')
  label(
    s.rush < 1 && s.stun <= 0
      ? '¡La sombra acelera!'
      : s.players.some((p) => p.stone)
        ? 'Rescate · Acércate a la estatua y espera'
        : s.stage === 4
          ? '¡A la puerta! Pisen los círculos dorados'
          : 'Pisen juntos sus sellos · Destello cuando se acerque la sombra',
    480,
    520,
    18,
    'white',
    'center',
  )
  meter(290, 530, 380, s.charge / 1.1, '#d190ff')
}
