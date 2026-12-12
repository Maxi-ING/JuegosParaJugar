import { seedLevel, roll } from '../horror.js'
import {
  ctx,
  rect,
  disk,
  grad,
  poly,
  halo,
  label,
  meter,
  badge,
  clamp,
  dist,
  sin,
  cos,
  pi,
  spark,
  tone,
  hit,
} from '../kit.js'
export function init(duo, level = 1) {
  const rng = seedLevel(level)
  return {
    challenge: 'Alcancen la boya · ' + (5500 + level * 1000) + ' m',
    goal: 5500 + level * 1000,
    sub: { x: 232, y: 270 },
    beam: 0,
    air: 100,
    hp: 4,
    meters: 0,
    pulse: 0,
    boost: 0,
    next: 2,
    tank: 3,
    attack: 9 + roll(rng) * 3,
    ...rng,
    wave: 0,
    objects: [],
    safe: 0,
    repel: 0,
  }
}
function lit(o, s) {
  let d = dist(o, s.sub)
  return d < 480 && (o.x - s.sub.x) * cos(s.beam) + (o.y - s.sub.y) * sin(s.beam) > d * 0.92
}
function damage(s) {
  if (s.safe > 0) return
  s.safe = 1.8
  s.hp--
  s.hurt = true
  hit()
  spark(s, s.sub.x, s.sub.y, '#ff7733', 22, 160)
  if (!s.hp) s.end = 'El casco cedió'
}
export function update(s, [pilot, light], dt) {
  for (let k of ['pulse', 'boost', 'next', 'tank', 'attack', 'safe', 'repel']) s[k] -= dt
  const p = s.sub
  if (pilot.fire && s.boost <= 0) {
    s.boost = 6
    tone(62, 0.47, 'triangle', 0.12, 340)
  }
  const fast = s.boost > 4.8,
    speed = fast ? 260 : 115
  let v = ((fast ? 256 : 176) * dt) / (Math.hypot(pilot.x, pilot.y) || 1)
  p.x = clamp(p.x + pilot.x * v, 102, 550)
  p.y = clamp(p.y + pilot.y * v, 105, 436)
  if (light.x || light.y) {
    const d = Math.atan2(light.y, light.x) - s.beam
    s.beam += clamp(Math.atan2(sin(d), cos(d)), -dt * 6, dt * 6)
  }
  if (light.fire && s.pulse <= 0) {
    s.pulse = 7
    tone(640, 0.65, 'sine', 0.14, 55)
    s.objects = s.objects.filter((o) => o.air || dist(o, p) > 360)
    if (s.attack < 3) {
      s.attack = 11.8 - s.level + roll(s) * 2.2
      s.repel = 1.4
      s.score += 300
    }
  }
  if (s.attack < 3 && s.attack + dt >= 3) tone(135, 0.91, 'sawtooth', 0.08, 37)
  if (s.attack <= 0) {
    damage(s)
    s.attack = 11.8 - s.level + roll(s) * 2.2
    s.repel = 1.4
  }
  s.meters += speed * dt
  s.air -= dt * (2.55 + 0.19 * s.level)
  if (s.air <= 0) {
    s.end = 'Sin oxígeno'
    return
  }
  if (s.next <= 0) {
    s.wave++
    const flank = s.wave > 1 && roll(s) < 0.23 + 0.055 * s.level
    s.objects.push({
      x: flank ? p.x + 165 : 1000,
      y: flank ? (roll(s) < 0.5 ? 39 : 490) : 110 + roll(s) * 320,
      heat: 0,
    })
    s.next = 3.25 - s.level * 0.29 - s.meters / 8500 + roll(s) * 0.85
  }
  if (s.tank <= 0) {
    s.objects.push({ air: true, x: 980, y: 120 + roll(s) * 295 })
    s.tank = 5.7 + roll(s) * 1.8
  }
  s.objects = s.objects.filter((o) => {
    if (o.air) {
      o.x -= dt * speed
      if (dist(o, p) < 53) {
        s.air = Math.min(100, s.air + 22)
        s.score += 140
        tone(612, 0.33)
        spark(s, o.x, o.y, '#5efcff')
        return false
      }
      return o.x > -36
    }
    let d = dist(o, p) || 1
    let step = (dt * (speed * 0.63 + 58 + s.level * 8 + s.meters / 150)) / d
    o.x += (p.x - o.x) * step
    o.y += (p.y - o.y) * step * 0.68
    o.heat = clamp(o.heat + dt * (lit(o, s) ? 1.2 : -0.28), 0, 1)
    if (o.heat >= 1) {
      spark(s, o.x, o.y, '#ff638b', 17)
      tone(310, 0.22, 'triangle', 0.13, 90)
      s.score += 85
      return false
    }
    if (dist(o, p) < 48) {
      damage(s)
      return false
    }
    return true
  })
  if (s.meters >= s.goal && !s.end) {
    s.score += s.hp * 300 + Math.round(s.air) * 10
    s.cleared = true
    s.end = '¡Llegaron a la boya!'
  }
}
function jaws(s) {
  const gap = s.attack < 3 ? s.attack / 3 : s.repel / 1.4
  const x = 150 * (1 - gap),
    y = s.sub.y
  ctx.save()
  ctx.translate(x - 28, y)
  halo(-54, 0, 210, '#ff112b99')
  disk(-100, 0, 156, '#280e1c')
  for (let side of [-1, 1]) {
    poly('#662137', -128, 0, 0, side * 48, 104, side * 105, -124, side * 114)
    for (let j = 0; j < 7; j++) {
      let u = j * 17,
        h = side * (47 + j * 8)
      poly('#ffe3bd', u, h, u + 16, h + side * 8, u + 5, h - side * (27 + 8 * sin(j * 5)))
    }
  }
  halo(-9, -72, 58, 'red')
  disk(-9, -72, 16, '#ff2436')
  disk(-5, -72, 6, '#fff')
  ctx.restore()
}
export function draw(s) {
  const p = s.sub
  rect(0, 0, 960, 540, grad(0, 540, '#0c4956', '#031829', '#040515'))
  for (let i = 0; i < 8; i++) {
    let x = i * 180 - ((s.meters * 0.17) % 180)
    poly('#25e9ec0c', x, 0, x + 70, 0, x - 100, 455, x - 260, 455)
  }
  for (let i = 0; i < 30; i++) {
    let x = i * 40 - ((s.meters * 0.45) % 160)
    poly('#020916', x - 45, 500, x, 448 + sin(i * 4) * 31, x + 49, 500)
    poly('#031521', x - 15, 52, x, 74 + cos(i * 9) * 16, x + 57, 52)
  }
  for (let j = 0; j < 110; j++)
    disk(
      980 - ((j * 179 + s.meters * (0.23 + (j % 4) * 0.18)) % 990),
      60 + ((j * 163) % 420),
      1 + (j % 3),
      '#6ed0d54d',
    )
  for (let o of s.objects) {
    if (o.air) {
      halo(o.x, o.y, 56, '#00bfff')
      rect(o.x - 16, o.y - 19, 32, 38, '#0fdef7')
      rect(o.x - 10, o.y - 25, 20, 7, 'white')
      label('O₂', o.x, o.y + 6, 18, 'white', 'center')
    } else {
      halo(o.x, o.y, 53, '#ff134588')
      for (let j = 0; j < 5; j++)
        for (let n = 0; n < 7; n++)
          disk(o.x + j * 7 - 14 + sin(s.t * 6 + n * 0.62 + j) * 5, o.y + n * 5, 3, '#d22b55')
      disk(o.x, o.y, 19, lit(o, s) ? '#ffb857' : '#ac1947')
      disk(o.x, o.y, 10, 'white')
      disk(o.x - 3, o.y, 6, '#340e32')
      meter(o.x - 20, o.y - 30, 40, o.heat, '#ffc95b')
    }
  }
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(s.beam)
  let beam = ctx.createLinearGradient(0, 0, 480, 0)
  beam.addColorStop(0, '#fffcdc99')
  beam.addColorStop(0.86, '#fff78e30')
  beam.addColorStop(1, 'transparent')
  poly(beam, 0, 0, 455, -197, 482, 0, 455, 197)
  ctx.restore()
  if (s.attack <= 3 || s.repel > 0) jaws(s)
  if (s.pulse > 6.25) {
    ctx.strokeStyle = '#5dedff'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(p.x, p.y, (7 - s.pulse) * 531, 0, pi * 2)
    ctx.stroke()
  }
  const { x, y } = p
  for (let i = 0; i < 12; i++)
    disk(x - 54 - ((s.t * 91 + i * 12) % 110), y + sin(i * 41) * 13, 2 + (i % 4), '#84eeffaa')
  rect(x - 63, y - 6, 30, 12, '#a85b25')
  rect(x - 65, y - 17, 7, 34, '#fcac4e')
  rect(x - 16, y - 36, 30, 18, '#ffa626')
  halo(x, y - 38, 33, '#ff2838')
  disk(x, y - 38, 5, '#ff4938')
  ctx.beginPath()
  ctx.roundRect(x - 49, y - 25, 98, 53, 26)
  ctx.fillStyle = grad(y - 25, 54, '#ffe689', '#ffaf23', '#9d421a')
  ctx.fill()
  for (let j of [-18, 18]) {
    disk(x + j, y, 15, '#412537')
    disk(x + j, y, 11, j < 0 ? '#4ee4ff' : '#ff81bf')
    disk(x + j - 3, y - 4, 4, '#fff')
  }
  if (s.safe > 0) rect(0, 0, 960, 540, '#ff183323')
  rect(0, 0, 960, 56, '#020b1cdd')
  label('CASCO  ♥ ' + s.hp, 22, 34, 18, '#ff8294')
  label('O₂ ' + Math.ceil(s.air) + '%', 190, 34, 18, '#60eeff')
  meter(271, 23, 145, s.air / 100, '#60eeff')
  label('BOYA   ' + Math.max(0, Math.ceil(s.goal - s.meters)) + ' m', 916, 34, 20, 'white', 'right')
  if (s.attack < 3) {
    rect(285, 66, 390, 42, '#a90d2b')
    label('¡J2, activa el pulso!   ' + Math.ceil(s.attack), 480, 94, 22, 'white', 'center')
  }
  rect(0, 480, 960, 60, '#040e1c')
  label('J1 · Turbo', 28, 516, 19, '#65e6ff')
  meter(136, 504, 146, 1 - s.boost / 6, '#66ecff')
  label(
    s.air < 35 ? '¡Busquen oxígeno!' : 'Apunten la luz al ojo',
    480,
    516,
    18,
    '#fff4bf',
    'center',
  )
  label('J2 · Pulso', 680, 516, 19, '#ff85c7')
  meter(788, 504, 145, 1 - s.pulse / 7, '#ff85c7')
}
