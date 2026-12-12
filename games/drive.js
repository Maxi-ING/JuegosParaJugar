import {
  rect,
  disk,
  grad,
  poly,
  ctx,
  halo,
  label,
  badge,
  sin,
  cos,
  rand,
  clamp,
  meter,
  spark,
  tone,
  hit,
} from '../kit.js'
const cars = ['#336aff', '#efad22', '#ad50ff', '#26c7b1']
const curve = (d) => 0.63 * sin(d / 134) + 0.33 * sin(d / 75)
export function init() {
  return {
    d: 0,
    x: 0,
    speed: 32,
    boost: 1,
    shield: 3,
    safe: 0,
    next: 145,
    objects: [],
    turbo: 0,
    steer: 0,
  }
}
export function update(s, [k], dt) {
  s.safe -= dt
  s.turbo -= dt
  if (k.fire && s.boost >= 1 && s.turbo <= 0) {
    s.boost--
    s.turbo = 2.5
    tone(130, 0.65, 'sawtooth', 0.05, 810)
  }
  const goal = s.turbo > 0 ? 119 : k.y === -1 ? 86 : k.y === 1 ? 24 : 57
  s.speed += (goal - s.speed) * dt * 1.6
  s.d += dt * s.speed
  s.steer += (k.x - s.steer) * dt * 15
  s.x = clamp(s.x + (s.steer * 1.97 - curve(s.d) * s.speed * 0.011) * dt, -1.07, 1.07)
  if (Math.abs(s.x) > 1) {
    s.speed *= 0.976
    if (rand() < 0.5) spark(s, 480 + s.x * 303, 489, '#ffce4c', 2, 130)
  }
  while (s.next < s.d + 690) {
    const lane = Math.floor(rand() * 3)
    const charge = rand() < 0.26
    s.objects.push({ x: (lane - 1) * 0.67, d: s.next, color: cars[Math.floor(rand() * 4)], charge })
    if (s.d > 900 && !charge && rand() < 0.45)
      s.objects.push({ x: (((lane + 1) % 3) - 1) * 0.67, d: s.next, color: cars[1] })
    s.next += Math.max(68, 119 - s.d * 0.01) + rand() * 43
  }
  s.objects = s.objects.filter((o) => {
    if (!o.charge) o.d += dt * 17
    const gap = o.d - s.d
    if (gap < 8 && gap > -6 && Math.abs(o.x - s.x) < 0.29) {
      if (o.charge) {
        s.boost = Math.min(3, s.boost + 1)
        spark(s, 480 + 304 * s.x, 437, '#24efff')
        tone(770)
      } else if (s.safe <= 0 && s.turbo <= 0) {
        s.safe = 1.6
        s.shield--
        s.speed = 23
        hit()
        spark(s, 480 + 304 * s.x, 437, '#ff531e', 24, 260)
        if (!s.shield) s.end = 'Fuera de pista'
      }
      return false
    }
    return gap > -48
  })
  s.score = Math.floor(s.d)
  if (s.d >= 5000 && !s.end) {
    s.score = 5000 + s.shield * 300 + Math.max(0, Math.round((150 - s.t) * 32))
    s.end = '¡Meta en ' + s.t.toFixed(1) + ' s!'
  }
}
function car(x, y, r, c, steer = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(r, r)
  ctx.transform(1, 0, -steer * 0.12, 1, 0, 0)
  rect(-54, -28, 20, 29, '#0a092a')
  rect(34, -28, 20, 29, '#0a092a')
  poly(c, -61, -9, -61, -42, -45, -48, -31, -72, 31, -72, 45, -48, 61, -42, 61, -9)
  poly('#171637', -39, -46, -28, -67, 27, -67, 39, -46)
  poly('#5860ba', -35, -49, -27, -65, 11, -65, -6, -49)
  rect(-62, -46, 124, 5, '#130d2c')
  rect(-52, -37, 104, 22, '#270f2a')
  for (let a of [-50, 20]) {
    rect(a, -34, 30, 12, '#ff1454')
    rect(a + 2, -33, 26, 5, '#ffe4b5')
    halo(a + 15, -28, 28, '#ff214d99')
    rect(a + 6, -13, 17, 6, '#171432')
  }
  rect(-12, -27, 24, 10, '#e3eeff')
  ctx.restore()
}
export function draw(s) {
  const bend = curve(s.d) * 210
  rect(0, 0, 960, 198, grad(0, 196, '#261369', '#ec3085', '#ff8648'))
  halo(485, 130, 232, '#ff3375')
  disk(485, 132, 103, grad(27, 180, '#ffed64', '#ff4561'))
  for (let i = 0; i < 10; i++) rect(376, 83 + i * 13, 220, 2 + i * 0.68, '#fe4582')
  for (let i = 0; i < 55; i++) {
    let x = i * 18 - 9,
      h = 26 + Math.abs(i - 27) * (sin(i * 418) + 1.37) * 2.6
    rect(x, 195 - h, 21, h + 1, '#21195a')
    for (let j = 0; j < h / 10 - 1; j++)
      rect(x + 3, 200 - h + j * 10, 9, 3, i % 2 ? '#7067e2' : '#d05cbb')
  }
  rect(0, 194, 960, 346, '#161037')
  function road(r) {
    return [480 + bend * (1 - r) ** 2, 195 + 276 * r, 32 + 310 * r]
  }
  for (let i = 0; i < 345; i += 2) {
    let r = i / 276,
      [x, y, w] = road(r),
      z = 40 / (r + 0.063) - 37.63 + s.d
    const side = Math.floor(z / 7) % 2
    rect(0, y, 960, 2, side ? '#29104b' : '#311251')
    rect(x - w * 1.1, y, w * 2.2, 2, side ? '#ff1977' : '#843fff')
    rect(x - w, y, w * 2, 2, side ? '#262251' : '#272452')
    for (let j of [-1, 1]) {
      rect(x + (j - 0.018) * w, y, 0.03 * w, 2, '#46cbfe')
      if (z % 14 < 8) rect(x + (j / 3 - 0.012) * w, y, 0.024 * w, 2, '#fae5ff')
    }
  }
  for (let i = 14; i >= 0; i--) {
    let z = i * 32 + 32 - (s.d % 32),
      r = 40 / (z + 37.63) - 0.063,
      [x, y, w] = road(r)
    for (let side of [-1, 1]) {
      let a = x + w * 1.26 * side,
        h = 165 * r,
        c = side < 0 ? '#56eeff' : '#ff44cc'
      rect(a, y - h, 9 * r, h, c)
      rect(a - (side > 0 ? 47 * r : 0), y - h, 55 * r, 9 * r, c)
      halo(a, y - h, 58 * r, c)
    }
  }
  for (let o of [...s.objects].sort((a, b) => b.d - a.d)) {
    let r = 40 / (o.d - s.d + 37.63) - 0.063
    if (r < 0 || r > 1.4) continue
    let [x, y, w] = road(r),
      a = x + o.x * w
    if (o.charge) {
      halo(a, y - 38 * r, 75 * r, '#00dcff')
      disk(a, y - 38 * r, 29 * r, '#00c4ff')
      label('ϟ', a, y - 21 * r, 52 * r, 'white', 'center')
    } else car(a, y, Math.max(0.08, r), o.color)
  }
  let x = 480 + s.x * 342
  if (s.turbo > 0)
    for (let a of [-35, 35])
      poly('#00f4ff', x + a - 10, 460, x + a + 10, 460, x + a, 530 + sin(s.t * 53) * 21)
  if (s.safe < 0 || Math.floor(s.t * 10) % 2) car(x, 473, 1.12, '#ff2c49', s.steer)
  badge(18, 16, 154, Math.round(s.speed * 3.6) + ' km/h')
  badge(717, 16, 225, '♥ ' + s.shield + '    TURBO × ' + s.boost, '#69eaff')
  badge(371, 16, 218, Math.floor(s.d) + ' / 5000 m')
  meter(382, 57, 196, s.d / 5000, '#ff39ae')
}
