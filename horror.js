import { ctx, rect, label, tone, growl } from './kit.js'

// The host owns the seed. The serialized state also includes the RNG cursor.
export function seedLevel(level = 1) {
  return { level, seed: crypto.getRandomValues(new Uint32Array(1))[0] || 1 }
}
export function roll(s) {
  let n = s.seed
  n ^= n << 13
  n ^= n >>> 17
  n ^= n << 5
  s.seed = n >>> 0
  return s.seed / 4294967296
}
const images = {}
export async function loadFace(id) {
  if (!images[id]) {
    const image = new Image()
    image.src = 'art/' + id + '.webp'
    await image.decode()
    images[id] = image
  }
}
export function scream(id, death) {
  const pitch = { pines: 185, manor: 720, abyss: 103 }[id]
  const length = death ? 1.16 : 0.62
  growl(pitch, length)
  tone(118, length, 'sine', 0.15, 27)
  tone(pitch, length, 'sawtooth', 0.069, pitch * 0.23)
  tone(pitch * 1.052, length * 0.92, 'square', 0.036, pitch * 2.33)
  tone(1050, 0.24, 'triangle', 0.042, 77)
}
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
export function overlay(id, s) {
  if (s.scare > 0) {
    let elapsed = s.duration - s.scare
    let k = still?.matches ? 1 : 1.04 + 0.18 * Math.min(elapsed / 0.12, 1)
    const shake = still?.matches ? 0 : 14 * Math.exp(-elapsed * 6)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.globalAlpha = Math.min(1, s.scare * 6)
    ctx.drawImage(
      images[id],
      480 - 480 * k + shake * Math.sin(elapsed * 90),
      270 - 270 * k + shake * Math.cos(elapsed * 60),
      960 * k,
      540 * k,
    )
    ctx.restore()
  } else if (s.arrival > 0) {
    rect(0, 203, 960, 130, '#040615df')
    label('NIVEL ' + s.level + ' / 3', 480, 253, 34, '#fff', 'center')
    label(s.challenge, 480, 298, 21, '#ffc7ac', 'center')
  } else
    label(
      'NIVEL ' + s.level + '/3',
      id === 'abyss' ? 520 : 480,
      id === 'abyss' ? 34 : 16,
      13,
      '#ffce99',
      'center',
    )
}
