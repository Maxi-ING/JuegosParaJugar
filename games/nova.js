import {
  ctx,
  rect,
  poly,
  disk,
  grad,
  badge,
  label,
  halo,
  meter,
  dist,
  clamp,
  cos,
  sin,
  rand,
  pi,
  spark,
  tone,
  hit,
} from '../kit.js'
const ink = ['#33e7ff', '#ff56ba']
function wave(s) {
  s.num++
  s.wait = 1.25
  s.sent = 0
  s.timer = 0
  if (s.num === 5)
    s.foes.push({ boss: true, x: 1100, y: 270, hp: s.duo ? 155 : 98, age: 0, r: 62, next: 1.5 })
  for (const p of s.players) if (p.hp > 0) p.hp = Math.min(5, p.hp + 1)
}
export function init(duo) {
  let s = {
    duo,
    players: Array.from({ length: duo ? 2 : 1 }, (_, id) => ({
      x: 145,
      y: duo ? 175 + id * 190 : 260,
      hp: 4,
      id,
      cd: 0,
      reload: 0,
      safe: 0,
    })),
    shots: [],
    foes: [],
    num: 0,
  }
  wave(s)
  return s
}
function harm(s, p) {
  if (p.safe > 0 || p.hp <= 0) return
  p.safe = 1.5
  p.hp--
  spark(s, p.x, p.y, ink[p.id], 18, 210)
  hit()
  if (!s.players.some((q) => q.hp > 0)) s.end = 'Señal perdida'
}
export function update(s, keys, dt) {
  s.wait -= dt
  s.timer -= dt
  if (s.num < 5 && s.wait <= 0 && s.timer < 0 && s.sent < 6 + s.num * 2) {
    const y = 110 + rand() * 326
    s.sent++
    s.timer = 0.97 - s.num * 0.105
    s.foes.push({ x: 1000, y, base: y, hp: s.duo ? 4 : 2, age: 0, r: 20, next: 1 + rand() * 1.2 })
  }
  for (let p of s.players) {
    if (p.hp < 1) continue
    const k = keys[p.id],
      step = (dt * 335) / (Math.hypot(k.x, k.y) || 1)
    p.x = clamp(p.x + k.x * step, 35, 896)
    p.y = clamp(p.y + k.y * step, 67, 509)
    p.cd -= dt
    p.reload -= dt
    p.safe -= dt
    if (k.fire && p.cd <= 0) {
      p.cd = 6
      p.safe = 1.2
      tone(100, 0.4, 'triangle', 0.13, 1300)
      spark(s, p.x, p.y, ink[p.id], 26, 560)
      s.shots = s.shots.filter((b) => !b.red)
      for (let f of s.foes) f.hp -= f.boss ? 6 : 4
    }
    if (p.reload <= 0) {
      p.reload = 0.175
      s.shots.push({ x: p.x + 25, y: p.y, dx: 665, dy: 0, id: p.id })
      if (s.foes.length) tone(500, 0.07, 'sine', 0.022, 250)
    }
  }
  for (let f of s.foes) {
    f.age += dt
    f.next -= dt
    if (f.boss) {
      f.x = Math.max(794, f.x - 160 * dt)
      f.y = 290 + sin(f.age * 1.7) * 141
    } else {
      f.x -= dt * (144 + 26 * s.num)
      f.y = f.base + sin(f.age * 3) * 54
    }
    if (f.next <= 0 && f.hp > 0) {
      f.next = f.boss ? 0.77 : 2.85
      const target = s.players.filter((p) => p.hp > 0).sort((a, b) => dist(a, f) - dist(b, f))[0]
      if (!target) continue
      let a = Math.atan2(target.y - f.y, target.x - f.x)
      for (let offset of f.boss ? [-0.55, -0.27, 0, 0.27, 0.55] : [0]) {
        s.shots.push({
          red: true,
          x: f.x - 15,
          y: f.y,
          dx: cos(a + offset) * 244,
          dy: sin(a + offset) * 244,
        })
      }
    }
    for (const p of s.players) if (dist(f, p) < f.r + 12 && f.hp > 0) harm(s, p)
  }
  s.shots = s.shots.filter((b) => {
    b.x += b.dx * dt
    b.y += b.dy * dt
    if (b.red) {
      for (let p of s.players)
        if (p.hp > 0 && dist(b, p) < 19) {
          harm(s, p)
          return false
        }
    } else
      for (let f of s.foes)
        if (f.hp > 0 && dist(b, f) < f.r + 7) {
          f.hp--
          spark(s, b.x, b.y, ink[b.id], 3, 95)
          return false
        }
    return b.x > 0 && b.x < 984 && b.y > 0 && b.y < 540
  })
  s.foes = s.foes.filter((f) => {
    if (f.hp <= 0) {
      s.score += f.boss ? 2000 : 100
      spark(s, f.x, f.y, '#ffac3c', f.boss ? 55 : 16, 210)
      tone(200, 0.16, 'sawtooth', 0.035, 52)
      if (f.boss && !s.end) s.end = '¡Galaxia a salvo!'
      return false
    }
    return f.x > -44
  })
  if (s.num < 5 && s.sent === 6 + s.num * 2 && !s.foes.length) wave(s)
}
function ship(x, y, c, t) {
  halo(x - 26, y, 44, c)
  poly(c, x - 11, y - 6, x - 47 + sin(t * 54) * 9, y, x - 11, y + 6)
  poly('#38447b', x + 34, y, x - 24, y - 25, x - 16, y, x - 24, y + 25)
  poly(c, x + 22, y, x - 23, y - 21, x - 7, y, x - 23, y + 21)
  poly('white', x + 35, y, x - 17, y - 10, x - 12, y, x - 17, y + 10)
  poly('#273164', x + 20, y, x - 4, y - 5, x - 4, y + 5)
}
export function draw(s) {
  rect(0, 0, 960, 540, grad(0, 540, '#090c35', '#291556', '#0a1031'))
  halo(740, 401, 392, '#e4373b')
  disk(747, 428, 243, grad(185, 430, '#ffe162', '#e94121', '#671237', '#120c36'))
  for (let i = 0; i < 160; i++) {
    let x = 990 - ((i * 59 + s.t * (32 + (i % 27) * 8)) % 990)
    rect(x, (i * 151) % 540, i % 5 === 0 ? 8 : 2, 2, '#fff9')
  }
  for (let p of s.players)
    if (p.hp > 0) {
      if (p.cd > 5.5) {
        ctx.strokeStyle = ink[p.id]
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.arc(p.x, p.y, (6 - p.cd) * 1100, 0, 2 * pi)
        ctx.stroke()
      }
      if (p.safe <= 0 || Math.floor(s.t * 11) % 2) ship(p.x, p.y, ink[p.id], s.t)
    }
  for (let f of s.foes) {
    ctx.save()
    ctx.translate(f.x, f.y)
    ctx.scale(f.r / 22, f.r / 22)
    poly('#ef4265', -26, -22, 10, -15, 24, 0, 10, 15, -26, 22, -6, 0)
    disk(0, 0, 16, '#552255')
    disk(-4, 0, 10, '#ff7233')
    disk(-6, 0, 6, '#fff8bc')
    ctx.restore()
    if (f.boss) meter(270, 510, 420, f.hp / (s.duo ? 155 : 98), '#ff416a')
  }
  for (let b of s.shots) {
    let c = b.red ? '#ff3044' : ink[b.id]
    halo(b.x, b.y, 17, c)
    if (b.red) {
      disk(b.x, b.y, 8, c)
      disk(b.x, b.y, 4, '#ffef98')
    } else {
      rect(b.x - 14, b.y - 3, 22, 6, c)
      rect(b.x - 8, b.y - 1, 14, 2, 'white')
    }
  }
  s.players.forEach((p, i) => {
    let x = 20 + i * 708
    badge(x, 12, 212, 'J' + (i + 1) + '  ♥ ' + p.hp + '     PULSO', ink[i])
    meter(x + 110, 40, 86, 1 - p.cd / 6, ink[i])
  })
  badge(390, 12, 180, 'Oleada ' + s.num + ' / 5')
  if (s.wait > 0)
    label(s.num === 5 ? 'EL GUARDIÁN' : 'OLEADA ' + s.num, 480, 263, 48, 'white', 'center')
}
