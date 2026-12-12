import { seedLevel, roll } from '../horror.js'
import {
  ctx,
  rect,
  poly,
  grad,
  halo,
  disk,
  label,
  badge,
  clamp,
  sin,
  cos,
  meter,
  pi,
  dist,
  spark,
  tone,
  hit,
} from '../kit.js'
const home = { x: 1200, y: 830 }
export function init(duo, level = 1) {
  const rng = seedLevel(level)
  let trees = []
  const lights = [
    [368, 361],
    [1813, 246],
    [2175, 1193],
    [1132, 1460],
    [210, 1180],
  ].map(([x, y]) => ({ x: x - 110 + roll(rng) * 290, y: y - 126 + roll(rng) * 260 }))
  for (let x = 0; x < 2400; x += 127)
    for (let y = 0; y < 1700; y += 133) {
      const a = { x: x + 95 * roll(rng), y: y + 96 * roll(rng), h: 60 + roll(rng) * 85 }
      if (roll(rng) < 0.66 + 0.055 * level && [home, ...lights].every((b) => dist(a, b) > 98))
        trees.push(a)
    }
  return {
    challenge: 'Encuentra los faroles y vuelve al refugio',
    dash: 4 + roll(rng) * 4,
    p: { ...home },
    trees,
    lights,
    ghost: { x: roll(rng) * 2200 + 100, y: roll(rng) < 0.5 ? 75 : 1630 },
    ...rng,
    hp: level === 3 ? 2 : 3,
    safe: 0,
    charge: 0,
    beat: 0,
    repel: 0,
  }
}
function count(s) {
  return 5 - s.lights.length
}
function goal(s) {
  return s.lights.length ? [...s.lights].sort((a, b) => dist(a, s.p) - dist(b, s.p))[0] : home
}
export function update(s, [k], dt) {
  const p = s.p,
    g = s.ghost
  s.charge -= dt
  s.safe -= dt
  s.repel -= dt
  s.beat -= dt
  const f = (dt * 178) / (Math.hypot(k.x, k.y) || 1)
  p.x += k.x * f
  p.y += k.y * f
  for (let t of s.trees) {
    let r = dist(t, p)
    if (r < 30) {
      p.x = t.x + ((p.x - t.x) * 30) / (r || 1)
      p.y = t.y + ((p.y - t.y) * 30) / (r || 1)
    }
  }
  p.x = clamp(p.x, 26, 2374)
  p.y = clamp(p.y, 26, 1674)
  let d = dist(p, g) || 1
  if (k.fire && s.charge <= 0) {
    s.charge = 6
    if (d < 360) s.repel = 1.4
    tone(1200, 0.65, 'sine', 0.11, 94)
    spark(s, p.x, p.y, '#fffdda', 24, 450)
  }
  if (s.beat <= 0 && d < 490) {
    tone(108, 0.18, 'sine', 0.22, 35)
    s.beat = 0.21 + d / 660
  }
  s.dash -= dt
  if (s.dash < -0.88) s.dash = 4 + roll(s) * 4 - s.level * 0.38
  let v = (s.repel > 0 ? -260 : 122 + s.level * 13 + count(s) * 10 + (s.dash < 0 ? 84 : 0)) * dt
  g.x += (v * (p.x - g.x)) / d
  g.y += (v * (p.y - g.y)) / d
  if (d < 37 && s.safe <= 0 && s.repel <= 0) {
    s.hp--
    s.hurt = true
    s.safe = 2
    s.repel = 1.65
    hit()
    if (!s.hp) {
      s.end = 'La sombra te alcanzó'
      return
    }
  }
  const target = goal(s)
  if (dist(p, target) < 42) {
    if (s.lights.length) {
      s.score += 300
      s.lights.splice(s.lights.indexOf(target), 1)
      s.charge = Math.min(s.charge, s.level - 1)
      tone(620, 0.48, 'triangle', 0.18, 1090)
      spark(s, target.x, target.y, '#ffc951', 26, 160)
    } else {
      s.score += s.hp * 250 + Math.max(0, 1500 - Math.floor(s.t * 12))
      s.cleared = true
      s.end = '¡De vuelta a casa!'
    }
  }
}
function pine(x, y, h) {
  disk(x, y, 20, '#041319')
  rect(x - 8, y - h * 0.54, 16, h * 0.54, '#272026')
  for (let j = 0; j < 3; j++) {
    let w = h * (0.38 - j * 0.068),
      v = y - h * (0.15 + j * 0.2)
    poly('#02151f', x - w, v, x, v - h * 0.52, x + w, v)
    poly('#0b3439', x - w, v - 5, x, v - h * 0.52, x, v - 17)
    poly('#12515a', x - w, v - 5, x, v - h * 0.52, x - w * 0.61, v - 18)
  }
}
export function draw(s) {
  const p = s.p,
    g = s.ghost,
    t = goal(s),
    a = Math.atan2(t.y - p.y, t.x - p.x)
  const ox = 480 - p.x,
    oy = 270 - p.y
  rect(0, 0, 960, 540, '#020714')
  ctx.save()
  ctx.translate(ox, oy)
  rect(0, 0, 2400, 1700, '#10343d')
  for (let j = 0; j < 2200; j++) {
    const x = (j * 127) % 2400,
      y = (j * 233) % 1700
    if (x + ox < 0 || x + ox > 960 || y + oy < 0 || y + oy > 540) continue
    rect(x, y, 7, 4, j % 2 ? '#164749' : '#0d242e')
  }
  for (let l of s.trees)
    if (Math.abs(l.x - p.x) < 560 && Math.abs(l.y - p.y) < 430) {
      if (l.y > p.y && l.y - p.y < l.h && Math.abs(l.x - p.x) < 50) ctx.globalAlpha = 0.45
      pine(l.x, l.y, l.h)
      ctx.globalAlpha = 1
    }
  rect(1150, 755, 100, 76, '#6b4433')
  poly('#381f2e', 1137, 760, 1200, 709, 1263, 760)
  rect(1182, 780, 36, 51, '#ffcf6b')
  halo(1200, 814, 90, '#ffbe3988')
  for (let l of s.lights) {
    halo(l.x, l.y, 125, '#ffc438')
    rect(l.x - 10, l.y - 21, 20, 32, '#ffbb28')
    rect(l.x - 7, l.y - 18, 14, 24, '#fffcc5')
    rect(l.x - 14, l.y - 26, 28, 6, '#372833')
  }
  const v = sin(s.t * 7) * 3
  halo(g.x, g.y, 108, '#080211')
  poly(
    '#060816',
    g.x - 43,
    g.y + 42,
    g.x - 23,
    g.y - 31,
    g.x + 23,
    g.y - 31,
    g.x + 43,
    g.y + 42,
    g.x,
    g.y + 23,
  )
  disk(g.x, g.y - 26 + v, 25, '#060816')
  for (let x of [-9, 9]) {
    halo(g.x + x, g.y - 27 + v, 16, '#ff0000')
    disk(g.x + x, g.y - 27 + v, 3, '#ff4336')
  }
  ctx.restore()
  const radius = 202 - s.level * 13 + sin(s.t * 21) * 3 + Math.max(0, s.charge - 5.4) * 811
  let fog = ctx.createRadialGradient(480, 270, 62, 480, 270, radius)
  fog.addColorStop(0, '#ffcc441d')
  fog.addColorStop(0.63, '#03082352')
  fog.addColorStop(1, '#020617e5')
  rect(0, 0, 960, 540, fog)
  for (let j = 0; j < 130; j++) {
    let x = (j * 171 + 1111 - ((s.t * 32) % 1100)) % 1100,
      y = (j * 239 + s.t * 470) % 570
    rect(x, y, 1, 13, '#a7ecff44')
  }
  halo(498, 270, 78, '#ffcb4ebf')
  rect(466, 254, 28, 30, '#eba111')
  disk(480, 250, 17, '#ffd239')
  disk(480, 254, 12, '#38273a')
  rect(473, 252, 4, 5, 'white')
  rect(484, 252, 4, 5, 'white')
  rect(497, 259, 10, 15, '#fffead')
  if (s.safe > 0) rect(0, 0, 960, 540, 'rgba(255,20,40,' + s.safe * 0.12 + ')')
  ctx.save()
  ctx.translate(480, 270)
  ctx.rotate(a)
  poly('#ffdf6b', 84, 0, 65, -9, 69, 0, 65, 9)
  ctx.restore()
  badge(19, 17, 183, '♥ ' + s.hp + '    Luz ' + count(s) + '/5', '#ffd944')
  badge(
    348,
    17,
    264,
    (s.lights.length ? 'Farol' : 'Refugio') + ' · ' + Math.ceil(dist(t, p) / 10) + ' m',
  )
  badge(748, 17, 194, 'DESTELLO', '#abeaff')
  meter(771, 47, 150, 1 - s.charge / 6, '#4be1ff')
  if (s.dash < 1.1 && s.repel <= 0) label('¡La sombra acelera!', 480, 506, 20, '#ff8181', 'center')
  else if (dist(g, p) < 355) label('La sombra está cerca', 480, 507, 20, '#ff8d94', 'center')
}
