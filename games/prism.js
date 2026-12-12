import { rect, grad, ctx, disk, halo, badge, label, rand, spark, tone, hit, sin } from '../kit.js'
const colors = ['', '#37dcff', '#fe4ca7', '#ffba1c', '#5bf588', '#b17aff']
const shapes = ['', '◆', '●', '★', '▲', '■']
const rows = 14,
  cols = 8,
  size = 34,
  X = 344,
  Y = 32
const pair = (s) => [0, 0].map(() => 1 + Math.floor(rand() * (s.level < 4 ? 4 : 5)))
function cells(p) {
  return [
    [p.x, p.y, p.a],
    [p.x + [0, 1, 0, -1][p.r], p.y + [-1, 0, 1, 0][p.r], p.b],
  ]
}
function valid(s, p) {
  return cells(p).every(([x, y]) => x >= 0 && x < cols && y < rows && (y < 0 || !s.grid[y][x]))
}
function spawn(s) {
  s.p = { x: 3, y: 1, r: 0, a: s.next[0], b: s.next[1] }
  s.next = pair(s)
  s.fall = s.chain = 0
  if (!valid(s, s.p)) {
    hit()
    s.end = 'Reactor lleno'
  }
}
export function init() {
  const s = {
    grid: Array.from({ length: rows }, () => Array(cols).fill(0)),
    level: 1,
    total: 0,
    best: 0,
    delay: 0,
    repeat: 0,
    axis: 0,
  }
  s.next = pair(s)
  spawn(s)
  return s
}
function settle(s) {
  for (let x = 0; x < cols; x++) {
    let j = rows - 1
    for (let y = rows - 1; y >= 0; y--)
      if (s.grid[y][x]) {
        const c = s.grid[y][x]
        s.grid[y][x] = 0
        s.grid[j--][x] = c
      }
  }
  const visited = new Set(),
    matches = []
  function fill(x, y, c, group) {
    const key = x + y * cols
    if (s.grid[y]?.[x] !== c || visited.has(key)) return
    visited.add(key)
    group.push([x, y])
    fill(x - 1, y, c, group)
    fill(x + 1, y, c, group)
    fill(x, y - 1, c, group)
    fill(x, y + 1, c, group)
  }
  s.grid.forEach((row, y) =>
    row.forEach((c, x) => {
      if (!c) return
      let group = []
      fill(x, y, c, group)
      if (group.length >= 4) matches.push(...group)
    }),
  )
  if (!matches.length) {
    spawn(s)
    return
  }
  s.chain++
  s.best = Math.max(s.best, s.chain)
  s.total += matches.length
  s.level = 1 + Math.floor(s.total / 24)
  s.score += matches.length * 50 * s.chain
  for (const [x, y] of matches) {
    spark(s, X + x * size + 17, Y + y * size + 17, colors[s.grid[y][x]], 10, 90)
    s.grid[y][x] = 0
  }
  s.delay = 0.32
  tone(390 + s.chain * 155, 0.32, 'sine', 0.15, 1250)
}
export function update(s, [k], dt) {
  if (s.delay > 0) {
    s.delay -= dt
    if (s.delay <= 0) settle(s)
    return
  }
  const p = s.p
  s.repeat -= dt
  if (k.x && (k.x !== s.axis || s.repeat <= 0)) {
    if (valid(s, { ...p, x: p.x + k.x })) {
      p.x += k.x
      tone(220, 0.05)
    }
    s.repeat = k.x !== s.axis ? 0.19 : 0.09
  }
  s.axis = k.x
  if (k.up)
    for (let dx of [0, -1, 1]) {
      const test = { ...p, x: p.x + dx, r: (p.r + 1) % 4 }
      if (valid(s, test)) {
        Object.assign(p, test)
        tone(470, 0.085)
        break
      }
    }
  s.fall += dt
  if (k.fire) {
    while (valid(s, { ...p, y: p.y + 1 })) {
      p.y++
      s.score++
    }
    s.fall = 10
  }
  if (s.fall >= (k.y === 1 ? 0.05 : Math.max(0.13, 0.75 - 0.06 * s.level))) {
    s.fall = 0
    if (valid(s, { ...p, y: p.y + 1 })) p.y++
    else {
      for (let [x, y, c] of cells(p)) s.grid[y][x] = c
      tone(126, 0.12)
      s.p = null
      settle(s)
    }
  }
}
function gem(x, y, c) {
  rect(x + 1, y + 1, 32, 32, colors[c])
  rect(x + 4, y + 4, 26, 26, '#110c3b57')
  rect(x + 3, y + 2, 28, 3, '#fffd')
  rect(x + 4, y + 5, 3, 8, '#fff9')
  rect(x + 4, y + 28, 26, 3, '#02081a70')
  label(shapes[c], x + 17, y + 24, 18, 'white', 'center')
}
export function draw(s) {
  rect(0, 0, 960, 540, grad(0, 540, '#101045', '#290d52', '#060a25'))
  halo(720, 170, 290, '#2459ef90')
  halo(240, 380, 240, '#f50cb595')
  for (let i = 0; i < 160; i++)
    disk((i * 173) % 960, (i * 79 + s.t * (9 + (i % 17))) % 540, i % 4 === 0 ? 2 : 1, '#d9f4ffb0')
  for (let i = -8; i < 9; i++) {
    ctx.beginPath()
    ctx.moveTo(480 + i * 53, 395)
    ctx.lineTo(480 + i * 130, 540)
    ctx.strokeStyle = '#9748d866'
    ctx.stroke()
  }
  for (let i = 0; i < 8; i++) rect(0, 395 + 3 * i * i, 960, 1, '#944fff88')
  rect(X - 5, Y - 5, 282, 486, '#669fff')
  rect(X - 3, Y - 3, 278, 482, '#0c122f')
  s.grid.forEach((row, y) =>
    row.forEach((c, x) => {
      rect(X + x * size, Y + y * size, 33, 33, '#172044')
      if (c) gem(X + x * size, Y + y * size, c)
    }),
  )
  if (s.p) {
    let ghost = { ...s.p }
    while (valid(s, { ...ghost, y: ghost.y + 1 })) ghost.y++
    ctx.globalAlpha = 0.3
    for (let [x, y, c] of cells(ghost)) gem(X + x * size, Y + y * size, c)
    ctx.globalAlpha = 1
    for (let [x, y, c] of cells(s.p)) gem(X + x * size, Y + y * size, c)
  }
  label('NIVEL', 173, 144, 22, '#91caff', 'center')
  label(s.level, 173, 202, 52, 'white', 'center')
  badge(61, 242, 224, s.total + ' cristales')
  badge(61, 290, 224, 'Mejor cadena ×' + s.best, '#ffc861')
  label('SIGUIENTE', 787, 144, 21, '#91caff', 'center')
  s.next.forEach((c, i) => gem(770, 203 - i * 34, c))
  label('Combina 4 o más', 787, 328, 20, 'white', 'center')
  for (let j = 0; j < 4; j++) gem(719 + j * 34, 349 + sin(s.t * 4 + j) * 4, 2)
  if (s.delay > 0) label('¡Cadena ×' + s.chain + '!', 786, 460, 26, '#ffdf86', 'center')
}
