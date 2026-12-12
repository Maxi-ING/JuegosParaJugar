export const ctx = document.querySelector('canvas').getContext('2d')
export const W = 960,
  H = 540,
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  rand = Math.random
export const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function rect(x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function disk(x, y, r, c) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, pi * 2)
  ctx.fillStyle = c
  ctx.fill()
}
export function poly(c, ...pts) {
  ctx.beginPath()
  for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1])
  ctx.closePath()
  ctx.fillStyle = c
  ctx.fill()
}
export function label(str, x, y, size = 20, color = 'white', align = 'left') {
  ctx.save()
  ctx.font = 'bold ' + size + 'px DM,sans-serif'
  ctx.textAlign = align
  ctx.fillStyle = '#060c26bc'
  ctx.fillText(str, x + 1, y + 2)
  ctx.fillStyle = color
  ctx.fillText(str, x, y)
  ctx.restore()
}
export function grad(y, h, ...colors) {
  let g = ctx.createLinearGradient(0, y, 0, y + h)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  return g
}
export function halo(x, y, r, c) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, c)
  g.addColorStop(1, 'transparent')
  disk(x, y, r, g)
}
export function sprite(rows, palette, x, y, zoom = 3, dir = 1) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir * zoom, zoom)
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = palette[row[i]]
      if (c) rect(i - Math.floor(row.length / 2), j - rows.length, 1, 1, c)
    }
  })
  ctx.restore()
}
export function meter(x, y, w, k, c) {
  rect(x, y, w, 9, '#020617ba')
  rect(x + 1, y + 1, Math.round((w - 2) * clamp(k, 0, 1)), 7, c)
}
export function badge(x, y, w, text, c = 'white') {
  ctx.beginPath()
  ctx.roundRect(x, y, w, 36, 10)
  ctx.fillStyle = '#080c2edb'
  ctx.fill()
  label(text, x + w / 2, y + 25, 19, c, 'center')
}
export function spark(s, x, y, c, n = 10, force = 140) {
  for (let i = 0; i < n; i++)
    s.fx.push({
      x,
      y,
      c,
      dx: (rand() - 0.5) * force * 2,
      dy: (rand() - 0.8) * force * 2,
      life: 0.28 + rand() * 0.32,
    })
  if (s.fx.length > 90) s.fx.splice(0, s.fx.length - 90)
}
export function particles(s, dt) {
  s.fx = s.fx.filter((p) => {
    p.dy += 440 * dt
    p.x += p.dx * dt
    p.y += p.dy * dt
    p.life -= dt
    return p.life > 0
  })
}
export function drawFX(s) {
  for (let f of s.fx) {
    let r = 2 + f.life * 8
    rect(f.x - r / 2, f.y - r / 2, r, r, f.c)
  }
}
let ac
export let audio = localStorage.sound !== 'off'
export function unlock() {
  if (!audio || !window.AudioContext) return
  ac ??= new AudioContext()
  if (ac.state === 'suspended') ac.resume()
}
export function setAudio(on) {
  audio = on
  localStorage.sound = on ? 'on' : 'off'
  if (on) {
    unlock()
    tone(660)
  }
}
export function tone(f = 440, d = 0.12, type = 'square', volume = 0.04, end = f * 1.15) {
  if (!audio || !ac) return
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime
  o.type = type
  o.frequency.value = f
  o.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.setValueAtTime(volume, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g)
  g.connect(ac.destination)
  o.start(t)
  o.stop(t + d + 0.01)
}
export function hit() {
  tone(165, 0.29, 'sawtooth', 0.075, 36)
}
const loops = [
  [0, 7, 12, 16, 14, 7, 9, 12, 5, 9, 12, 17, 16, 12, 7, 4],
  [0, 3, 7, 10, 12, 7, 3, 7, 5, 8, 12, 15, 10, 7, 5, 3],
  [0, 4, 7, 9, 14, 12, 9, 7, 2, 5, 9, 12, 16, 14, 7, 5],
  [0, 0, 7, 12, 0, 10, 0, 7, -3, 4, 9, 4, -5, 2, 7, 2],
  [0, 1, -5, 0, -1, 0, -7, -6],
  [0, 7, 0, 12, 3, 7, 15, 12, -2, 5, 10, 5, -5, 2, 7, 2],
]
export function music(n, t, last) {
  const beat = Math.floor(t / [0.185, 0.23, 0.16, 0.145, 1.15, 0.16][n])
  if (beat === last) return last
  const f = (n === 4 ? 59 : n === 3 ? 110 : 220) * 2 ** (loops[n][beat % loops[n].length] / 12)
  tone(f, n === 4 ? 1.55 : 0.21, n === 3 ? 'sawtooth' : 'triangle', n === 4 ? 0.075 : 0.026, f)
  if (n !== 4 && beat % 4 === 0) tone(110, 0.15, 'sine', 0.055, 42)
  return beat
}

// A short filtered noise burst adds texture beneath the pitched scare.
export function growl(pitch, seconds) {
  if (!audio || !ac) return
  const size = Math.floor(ac.sampleRate * seconds)
  const buffer = ac.createBuffer(1, size, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < size; i++) {
    const t = i / ac.sampleRate
    data[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(t * 132)) * (1 - i / size) ** 2
  }
  const noise = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    gain = ac.createGain()
  noise.buffer = buffer
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1300 + pitch * 2, ac.currentTime)
  filter.frequency.exponentialRampToValueAtTime(180 + pitch * 0.4, ac.currentTime + seconds)
  gain.gain.value = 0.17
  noise.connect(filter).connect(gain).connect(ac.destination)
  noise.start()
}
