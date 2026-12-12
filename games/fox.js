import {
  ctx,
  rect,
  disk,
  grad,
  poly,
  label,
  sprite,
  halo,
  sin,
  pi,
  badge,
  spark,
  tone,
  hit,
  clamp,
} from '../kit.js'

const fox = [
  '          k   k  ',
  '          kokkok ',
  '          korrok ',
  '     rr  kooooook',
  '   rr  rrkoookook',
  '  rr     koowwwkk',
  ' ww     rrkwwwwwk',
  ' wwo   krrrrrrrk ',
  '  wwoookoooowwk  ',
  '   kkooooooowwk  ',
  '     koooooook   ',
  '      kk  kk     ',
]
const colors = { k: '#351636', o: '#ff861d', w: '#fff9d7', r: '#e7204d' }
const names = ['El alba', 'Islas de jade', 'Noche estelar']
const skies = [
  ['#5035c9', '#ff83aa', '#ffcf8b'],
  ['#004aaa', '#19bcec', '#d9fff2'],
  ['#151449', '#744fdf', '#ff79db'],
]
function level(s) {
  const floors = [
    390, 320, 246, 335, 299, 220, 327, 383, 300, 205, 287, 348, 242, 198, 302, 368, 265, 182, 242,
    335, 216, 306, 370,
  ]
  let x = 0
  s.tiles = []
  s.coins = []
  s.mobs = []
  s.cam = 0
  for (let i = 0; i < 13 + s.level * 4; i++) {
    const y = floors[i],
      w = i === 0 ? 340 : i % 4 === 0 ? 244 : 172 - (s.level - 1) * 16
    const move = i % 5 === 2 && s.level > 1 ? 32 : 0
    const tile = { x, y, base: y, w, move, flag: i > 0 && i % 5 === 0 }
    s.tiles.push(tile)
    for (let j = 0; j < 3; j++)
      s.coins.push({ x: x + w / 2 + 38 * (j - 1), y: y - 54 - (j === 1 ? 26 : 0), tile })
    if (i % 3 === 0 && i && !tile.flag && i !== 12 + s.level * 4)
      s.mobs.push({ tile, x: x + w / 2, dir: -1 })
    x += w + 74 + ((i * 33) % 65) + s.level * 13
  }
  s.spawn = s.tiles[0]
  s.last = s.tiles.at(-1)
  respawn(s)
}
function respawn(s) {
  s.p = {
    x: s.spawn.x + 54,
    y: s.spawn.y,
    dx: 0,
    dy: 0,
    jumps: 0,
    ground: s.spawn,
    face: 1,
    safe: 1,
    grace: 0.1,
    buffer: 0,
  }
}
export function init() {
  let s = { level: 1, hp: 4, count: 0 }
  level(s)
  return s
}
export function update(s, [k], dt) {
  const p = s.p
  for (const a of s.tiles) a.y = a.base + sin(s.t * 2 + a.x) * a.move
  p.safe -= dt
  p.grace -= dt
  p.buffer -= dt
  if (k.fire || k.up) p.buffer = 0.14
  p.dx += (k.x * 290 - p.dx) * Math.min(1, dt * (p.ground ? 18 : 10))
  if (k.x) p.face = k.x
  p.x = clamp(p.x + p.dx * dt, 18, s.last.x + s.last.w - 14)
  if (p.ground) {
    p.y = p.ground.y
    p.grace = 0.1
    if (p.x < p.ground.x - 9 || p.x > p.ground.x + p.ground.w + 9) p.ground = null
  }
  if (p.buffer > 0 && (p.grace > 0 || p.jumps < 2)) {
    p.jumps = p.grace > 0 ? 1 : 2
    p.grace = p.buffer = 0
    p.ground = null
    p.dy = -580
    tone(p.jumps === 1 ? 340 : 520, 0.16, 'square', 0.035, 860)
    spark(s, p.x, p.y, '#fff7c4', 7, 80)
  }
  if (!p.ground) {
    const old = p.y
    p.dy += 1510 * dt
    p.y += p.dy * dt
    for (const a of s.tiles)
      if (p.dy >= 0 && old <= a.y + 1.3 && p.y >= a.y && p.x > a.x - 9 && p.x < a.x + a.w + 9) {
        p.y = a.y
        p.ground = a
        p.jumps = p.dy = 0
        if (a.flag && a.x > s.spawn.x) {
          s.spawn = a
          tone(960, 0.4)
          s.score += 100
        }
      }
  }
  s.cam = clamp(p.x - 306, 0, s.last.x + s.last.w - 920)
  for (let c of s.coins) {
    let y = c.y + c.tile.y - c.tile.base
    if (!c.taken && Math.hypot(p.x - c.x, p.y - 22 - y) < 34) {
      c.taken = true
      s.score += 25
      s.count++
      tone(880 + (s.count % 3) * 110)
      spark(s, c.x, y, '#ffe046')
    }
  }
  let hurt = p.y > 610
  for (let m of s.mobs) {
    m.x += (66 + s.level * 15) * dt * m.dir
    if (m.x < m.tile.x + 16 || m.x > m.tile.x + m.tile.w - 16) m.dir *= -1
    const d = p.y - m.tile.y
    if (!m.gone && Math.abs(m.x - p.x) < 32 && d > -34 && d < 30) {
      if (p.dy > 0 && d < -9) {
        m.gone = true
        p.dy = -470
        p.jumps = 1
        s.score += 75
        tone(250)
        spark(s, m.x, m.tile.y, '#e161ff')
      } else if (p.safe <= 0) hurt = true
    }
  }
  if (hurt) {
    hit()
    if (--s.hp === 0) s.end = 'Fin de la aventura'
    else respawn(s)
    return
  }
  if (p.ground === s.last && p.x > s.last.x + s.last.w - 65) {
    tone(523, 0.45, 'triangle', 0.16, 1568)
    s.score += 500
    if (s.level === 3) s.end = '¡Valle conquistado!'
    else {
      s.level++
      level(s)
    }
  }
}
function background(s) {
  rect(0, 0, 960, 540, grad(0, 475, ...skies[s.level - 1]))
  for (let i = 0; i < 70; i++)
    rect((i * 173 + 960 - ((s.cam * 0.03) % 960)) % 960, (i * 67) % 240, 3, 3, '#fff9')
  disk(717, 147, 78, '#fff2ae')
  halo(717, 147, 177, '#ffe58f88')
  for (let i = -1; i < 7; i++) {
    const x = i * 206 - ((s.cam * 0.1) % 206),
      y = 70 + ((i * 83 + 145) % 133)
    rect(x, y, 145, 9, '#fff8')
    rect(x + 39, y - 13, 79, 14, '#fffc')
    rect(x + 55, y - 21, 39, 8, '#fff9')
  }
  for (let j = 1; j <= 3; j++) {
    for (let i = -1; i < 6; i++) {
      const x = i * 242 - ((s.cam * 0.11 * j) % 242),
        y = 108 + j * 72 + sin(i * 78 + j) * 55
      poly(['', '#6d4cb688', '#50359d99', '#30247aab'][j], x - 267, 540, x, y, x + 266, 540)
      poly('#dfc8ff30', x - 120, (y + 540) / 2, x, y, x - 8, y + 72, x + 16, y + 99, x - 33, y + 85)
    }
  }
  for (let i = 0; i < 43; i++) {
    const x = i * 25 - ((s.cam * 0.44) % 25),
      y = 411 + sin(i * 6.6) * 37
    poly('#251960', x - 44, 540, x, y, x + 44, 540)
  }
}
export function draw(s) {
  background(s)
  ctx.save()
  ctx.translate(-Math.round(s.cam), 0)
  for (let a of s.tiles) {
    if (a.x < s.cam - a.w || a.x > s.cam + 960) continue
    let { x, y, w } = a
    for (let j = 0; j < w; j += 20) {
      let h = 50 + Math.floor(sin(j * 1.6) * 22) + Math.min(j, w - j) * 0.68
      rect(x + j, y + 3, Math.min(w - j, 20), h, '#29174c')
      rect(x + j + 2, y + 8, Math.min(w - j, 16), h - 10, j % 40 ? '#562975' : '#763d82')
      rect(x + j, y + 10, 14, 11 + (j % 13), '#254256')
      rect(x + j, y + 6, 10, 10 + (j % 11), '#43be64')
    }
    rect(x - 4, y - 3, w + 8, 14, '#65cb37')
    rect(x - 4, y - 4, w + 8, 6, '#e5ff50')
    for (let j = 12; j < w - 8; j += 39) {
      rect(x + j, y - 11, 4, 8, '#7de841')
      rect(x + j - 3, y - 14, 10, 6, j % 2 ? '#fff' : '#ffd858')
    }
    if (a.flag) {
      rect(x + 38, y - 90, 5, 86, 'white')
      rect(x + 43, y - 88, 39, 25, s.spawn.x >= a.x ? '#48ffcf' : '#ff3959')
    }
  }
  for (let c of s.coins)
    if (!c.taken && Math.abs(c.x - s.cam - 480) < 515) {
      const y = c.y + c.tile.y - c.tile.base + sin(s.t * 4 + c.x) * 4
      disk(c.x, y, 13, '#963923')
      disk(c.x, y - 2, 12, '#fff68d')
      disk(c.x, y - 2, 9, '#ffaf10')
      rect(c.x - 2, y - 9, 4, 14, '#fff9ae')
    }
  for (let m of s.mobs)
    if (!m.gone) {
      const y = m.tile.y - 16
      disk(m.x, y, 17, '#371346')
      disk(m.x, y - 2, 15, '#b655ee')
      rect(m.x - 10, y - 3, 5, 7, 'white')
      rect(m.x + 5, y - 3, 5, 7, 'white')
    }
  const a = s.last
  halo(a.x + a.w - 42, a.y - 45, 90, '#04ffff')
  for (let i = 0; i < 32; i++)
    disk(
      a.x + a.w - 42 + Math.cos((i * pi) / 16 + s.t) * 31,
      a.y - 45 + sin((i * pi) / 16 + s.t) * 44,
      5,
      i % 2 ? '#52ffff' : 'white',
    )
  const p = s.p
  if (p.safe <= 0 || Math.floor(s.t * 10) % 2 || s.t < 1) {
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.scale(p.face, 1)
    if (p.ground && Math.abs(p.dx) > 40) {
      let d = sin(s.t * 22) * 8
      rect(-10 + d, -7, 8, 7, '#321635')
      rect(5 - d, -7, 8, 7, '#321635')
    }
    sprite(fox, colors, -5, p.ground ? Math.abs(sin(s.t * 13)) * -3 : 0, 4)
    ctx.restore()
  }
  ctx.restore()
  badge(18, 18, 136, '♥  × ' + s.hp + '    ◉ ' + s.count, '#ffe564')
  badge(713, 18, 230, s.level + '/3 · ' + names[s.level - 1])
}
