import { rect, grad, disk, halo, label, badge, ctx, sin, rand, spark, tone, hit } from '../kit.js'
const C = 15,
  R = 9,
  S = 51,
  X = 98,
  Y = 62,
  dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]
const palette = ['#28d9ff', '#ff66b5']
const cell = (x, y) => x + y * C
const cx = (i) => X + S * (i % C) + 25,
  cy = (i) => Y + S * Math.floor(i / C) + 25
function neighbor(i, [x, y]) {
  let nx = (i % C) + x,
    ny = Math.floor(i / C) + y
  return nx < 0 || nx >= C || ny < 0 || ny >= R ? -1 : cell(nx, ny)
}
function round(s) {
  s.grid = Array.from({ length: C * R }, (_, i) => {
    let x = i % C,
      y = Math.floor(i / C)
    if (x % 2 && y % 2) return 1
    if (x + y < 3 || x + y > 19 || y === 4 || x === 6 || x === 8) return 0
    return rand() < 0.52 ? 2 : 0
  })
  s.balls = []
  s.waves = []
  s.drops = []
  s.players = [0, C * R - 1].map((i) => ({ i, from: i, walk: 0, power: 2, queue: 0, alive: true }))
  s.roundTime = 75
  s.freeze = 0
}
export function init(duo) {
  const s = { duo, wins: [0, 0] }
  round(s)
  return s
}
function splash(s, b) {
  let cells = [b.i]
  for (const d of dirs) {
    let i = b.i
    for (let j = 0; j < b.power; j++) {
      i = neighbor(i, d)
      if (i < 0 || s.grid[i] === 1) break
      cells.push(i)
      if (s.grid[i] === 2) break
    }
  }
  return cells
}
function open(s, i) {
  return i >= 0 && !s.grid[i] && !s.balls.some((b) => b.i === i)
}
function cpu(s, p) {
  const danger = new Set([
    ...s.waves.flatMap((w) => w.cells),
    ...s.balls.flatMap((b) => splash(s, b)),
  ])
  const target = s.players[0].i
  const distance = (i) =>
    Math.abs((i % C) - (target % C)) + Math.abs(Math.floor(i / C) - Math.floor(target / C))
  let queue = [{ i: p.i, dir: null, n: 0 }],
    seen = new Set([p.i]),
    best = Infinity,
    choice
  let close = splash(s, p).includes(target)
  const escape = danger.has(p.i)
  while (queue.length) {
    let tile = queue.shift()
    const cost = escape
      ? tile.n
      : distance(tile.i) + tile.n * 0.17 - (s.drops.includes(tile.i) ? 2 : 0)
    if (!danger.has(tile.i) && cost < best) {
      best = cost
      choice = tile.dir
    }
    for (let dir of dirs) {
      let j = neighbor(tile.i, dir)
      if (open(s, j) && !seen.has(j) && (!danger.has(j) || escape)) {
        seen.add(j)
        queue.push({ i: j, dir: tile.dir || dir, n: tile.n + 1 })
      }
    }
  }
  let blocked = dirs.some((d) => s.grid[neighbor(p.i, d)] === 2)
  let fire = !escape && (close || (blocked && (!choice || rand() < 0.3)))
  return { x: choice?.[0] || 0, y: choice?.[1] || 0, fire }
}
export function update(s, keys, dt) {
  if (s.freeze > 0) {
    s.freeze -= dt
    if (s.freeze <= 0) {
      if (s.wins.includes(2))
        s.end = s.wins[0] === 2 ? '¡Gana el azul!' : s.duo ? '¡Gana el rosa!' : 'Gana la máquina'
      else round(s)
    }
    return
  }
  s.roundTime -= dt
  s.players.forEach((p, id) => {
    const ai = id === 1 && !s.duo
    const k = ai ? (p.walk <= 0 ? cpu(s, p) : {}) : keys[id]
    if (k.fire) p.queue = 0.22
    p.queue -= dt
    if (p.queue > 0 && open(s, p.i) && s.balls.filter((b) => b.owner === id).length < 2) {
      s.balls.push({ owner: id, i: p.i, power: p.power, life: 1.85 })
      tone(460, 0.15, 'sine', 0.09, 170)
      p.queue = 0
    }
    p.walk -= dt
    if (p.walk <= 0 && (k.x || k.y)) {
      let j = neighbor(p.i, k.x ? [k.x, 0] : [0, k.y])
      if (open(s, j)) {
        p.from = p.i
        p.i = j
        p.walk = 1
        if (s.drops.includes(j)) {
          p.power = Math.min(p.power + 1, 6)
          s.drops = s.drops.filter((i) => i !== j)
          tone(900)
        }
      }
    }
    p.walk = Math.max(0, p.walk - dt * ((ai ? 5.1 : 7.2) - 1))
  })
  s.waves = s.waves.filter((w) => (w.life -= dt) > 0)
  for (const b of s.balls) b.life -= dt
  let b
  while ((b = s.balls.find((b) => b.life <= 0))) {
    const cells = splash(s, b)
    s.balls.splice(s.balls.indexOf(b), 1)
    s.waves.push({ cells, life: 0.38, id: b.owner })
    for (let i of cells)
      if (s.grid[i] === 2) {
        s.grid[i] = 0
        if (rand() < 0.3) s.drops.push(i)
        if (!b.owner || s.duo) s.score += 10
      }
    for (let other of s.balls) if (cells.includes(other.i)) other.life = 0
    spark(s, cx(b.i), cy(b.i), palette[b.owner], 16, 200)
    tone(590, 0.35, 'sawtooth', 0.035, 54)
  }
  for (let p of s.players)
    if (s.waves.some((w) => w.cells.includes(p.walk > 0.5 ? p.from : p.i))) p.alive = false
  if (s.players.some((p) => !p.alive) || s.roundTime <= 0) {
    let winner = s.players[0].alive === s.players[1].alive ? -1 : +s.players[1].alive
    if (winner !== -1) {
      s.wins[winner]++
      if (!winner || s.duo) s.score += Math.floor(400 + Math.max(0, s.roundTime) * 4)
    }
    s.message = winner < 0 ? 'Empate' : winner ? '¡Punto rosa!' : '¡Punto azul!'
    s.freeze = 1.65
    hit()
  }
}
export function draw(s) {
  rect(0, 0, 960, 540, grad(0, 540, '#043658', '#087c86', '#0d3850'))
  for (let j = 0; j < 100; j++)
    disk((j * 149) % 960, (j * 101 + 580 - ((s.t * 12) % 580)) % 580, 6 + (j % 17), '#43eab432')
  rect(X - 7, Y - 6, C * S + 14, R * S + 13, '#112438')
  for (let i = 0; i < s.grid.length; i++) {
    const x = cx(i) - 24,
      y = cy(i) - 24
    rect(x - 1, y - 1, 50, 50, i % 2 ? '#268989' : '#29948c')
    rect(x + 5, y + 7, 4, 4, '#48aaa2')
    if (s.grid[i] === 1) {
      rect(x, y, 49, 49, '#233b59')
      rect(x, y - 4, 49, 43, '#899eaf')
      rect(x + 4, y, 41, 34, '#58748e')
      rect(x, y - 5, 49, 8, '#8ee751')
      rect(x + 7, y, 7, 9, '#7fce45')
    }
    if (s.grid[i] === 2) {
      rect(x + 2, y + 1, 45, 47, '#763649')
      rect(x + 4, y - 1, 41, 42, '#ffbe57')
      rect(x + 9, y + 4, 31, 32, '#b75a30')
      for (let j = 0; j < 8; j++) {
        rect(x + 6 + j * 4, y + 3 + j * 4, 7, 7, '#f8a43b')
        rect(x + 35 - j * 4, y + 3 + j * 4, 7, 7, '#ffcb5b')
      }
    }
  }
  for (let i of s.drops) label('★', cx(i), cy(i) + 10, 28, '#ffea38', 'center')
  for (let b of s.balls) {
    const x = cx(b.i),
      y = cy(b.i)
    disk(x, y, 21 + sin(s.t * 16) * 2, b.life < 0.5 ? '#fff' : palette[b.owner])
    disk(x, y, 17, '#1c3878')
    label(Math.ceil(b.life), x, y + 7, 20, 'white', 'center')
  }
  for (const w of s.waves)
    for (let i of w.cells) {
      disk(cx(i), cy(i), 29, palette[w.id])
      disk(cx(i), cy(i), 14 + w.life * 19, '#fff9')
    }
  s.players.forEach((p, id) => {
    if (!p.alive) return
    const x = cx(p.i) + (cx(p.from) - cx(p.i)) * p.walk,
      y = cy(p.i) + (cy(p.from) - cy(p.i)) * p.walk - 3 + sin(s.t * 7) * 2
    disk(x, y + 5, 22, '#11345688')
    disk(x, y, 21, '#fff')
    disk(x, y, 19, palette[id])
    disk(x - 7, y - 10, 5, '#fff9')
    rect(x - 10, y, 5, 8, '#071a41')
    rect(x + 5, y, 5, 8, '#071a41')
    rect(x - 3, y + 9, 6, 3, '#071a41')
  })
  badge(98, 12, 230, 'Azul   ' + s.wins[0] + '   ·   ★ ' + s.players[0].power, palette[0])
  badge(
    631,
    12,
    230,
    (s.duo ? 'Rosa' : 'CPU') + '   ' + s.wins[1] + '   ·   ★ ' + s.players[1].power,
    palette[1],
  )
  badge(411, 12, 138, Math.max(0, Math.ceil(s.roundTime)) + ' s')
  if (s.freeze > 0) {
    rect(0, 224, 960, 92, '#101938e6')
    label(s.message, 480, 285, 42, 'white', 'center')
  }
}
