'use strict';
// Pixel art drawn on a small grid keeps the silhouette crisp at any canvas size.
function sprite(rows, palette, x, y, zoom, flip = false) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(flip ? -zoom : zoom, zoom);
  rows.forEach((line, j) =>
    [...line].forEach((c, i) => {
      if (palette[c]) box(i, j, 1, 1, palette[c]);
    }),
  );
  ctx.restore();
}
const fox = [
  '.........k....k..',
  '.........kk..kk..',
  '.........kokkoo..',
  '........koooooOk.',
  '...rrr..kowooOkk.',
  '......r.koowwwwwk',
  'wwk...rrkwwwwwwk.',
  'wOok...krrrrrrk..',
  '.wooookooooowk...',
  '..kooooooowwok...',
  '....kkkkkkkkkk...',
];
function drawFox(s) {
  const { x, y, dir, vx, ground } = s.hero;
  const run = ground && Math.abs(vx) > 30;
  const leg = run ? Math.round(Math.sin(s.t * 22) * 5) : ground ? 0 : 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  box(-10 - leg, -7, 10, 7, ink);
  box(3 + leg, -7, 10, 7, ink);
  sprite(
    fox,
    { k: ink, r: '#f62748', w: '#fff2d1', o: '#ff811c', O: '#ffbf42' },
    -32,
    -39 + (leg > 0 ? 1 : 0),
    3,
  );
  ctx.restore();
}
function coin(x, y, size = 13) {
  circle(x, y, size + 2, '#a64b13');
  circle(x, y, size, gold);
  circle(x, y, size * 0.72, '#ff9f00');
  box(x - size * 0.17, y - size * 0.5, size * 0.34, size, '#fff9ac');
  box(x - size * 0.69, y - size * 0.66, size * 0.38, size * 0.3, white);
}
function landscape(s) {
  const theme = [
    ['#5927ac', '#fe749f', '#ffdc87'],
    ['#1064b2', '#67e8ff', '#d0ffdd'],
    ['#170e47', '#6238af', '#ee8fd5'],
  ][s.level];
  box(0, 0, 960, 540, gradient(0, 460, ...theme));
  for (let i = 0; i < 60; i++) box((i * 137 + 2500 - s.cam * 0.08) % 970, (i * 41) % 211, 3, 3, '#fff9');
  glow(gold, 36);
  circle(750 - s.cam * 0.035, 160, 74, s.level === 2 ? '#eee5ff' : '#fff3a6');
  glow(gold, 0);
  for (let i = 0; i < 9; i++) {
    const x = ((i * 301 + 2600 - ((s.cam * 0.14 + s.t * 5) % 1300)) % 1300) - 180,
      y = 72 + ((i * 137) % 158);
    for (let j = 0; j < 7; j++) {
      const h = [6, 16, 24, 41, 29, 19, 10][j];
      box(x + j * 20, y - h, 20, h, '#ffebb94d');
      box(x + j * 20, y - h, 20, 4, '#fff7d360');
    }
  }
  for (let j = 0; j < 3; j++) {
    const span = 310 - j * 45,
      offset = s.cam * (0.08 + j * 0.13);
    for (let i = -1; i < 10; i++) {
      const x = i * span - (offset % span),
        y = 235 + 85 * j + Math.sin(i + Math.floor(offset / span)) * 57;
      const color = ['#8354b4', '#563496', '#34245f'][j];
      poly(
        [
          [x - span, 540],
          [x, y],
          [x + span, 540],
        ],
        color,
      );
      poly(
        [
          [x, y],
          [x + span, 540],
          [x + 50, 540],
          [x + 13, y + 72],
        ],
        '#20144440',
      );
      if (!j)
        poly(
          [
            [x - 45, y + ((540 - y) * 45) / span],
            [x, y],
            [x + 51, y + ((540 - y) * 51) / span],
            [x + 16, y + 30],
            [x + 4, y + 43],
            [x - 10, y + 28],
          ],
          '#ffdfefb0',
        );
    }
  }
}
function grove(s) {
  for (let n = 0; n < 2; n++) {
    const offset = s.cam * (0.3 + n * 0.2);
    for (let i = -1; i < 30; i++) {
      const x = i * 39 - (offset % 39),
        y = 370 + n * 65 + Math.sin((i + Math.floor(offset / 39)) * 0.69) * 45;
      const c = n ? '#211840' : '#402461';
      box(x - 3, y + 35, 6, 180, c);
      for (let k = 0; k < 3; k++) {
        const w = 20 + 8 * k;
        poly(
          [
            [x - w, y + 46 + k * 26],
            [x, y + k * 22],
            [x + w, y + 46 + k * 26],
          ],
          c,
        );
      }
    }
  }
}
function world(level) {
  let x = 0;
  const terrain = [],
    coins = [],
    slimes = [],
    spikes = [];
  const heights = [
    [428, 365, 317, 410, 358, 278, 350, 412, 340, 274, 377, 325],
    [420, 342, 252, 322, 402, 310, 242, 349, 270, 194, 309, 240, 355, 279],
    [444, 350, 256, 344, 232, 338, 241, 389, 306, 206, 328, 252, 398, 301, 218, 350],
  ];
  heights[level].forEach((y, i) => {
    const w = i === 0 ? 395 : i === heights[level].length - 1 ? 270 : [170, 230, 205, 145][i % 4];
    terrain.push({ x, y, w });
    for (let n = 0; n < 3; n++)
      coins.push({ x: x + w / 2 + (n - 1) * 36, y: y - 60 - (n === 1 ? 24 : 0) });
    if (i > 0 && i < heights[level].length - 1 && i !== 6) {
      if (i % 3 === 2) slimes.push({ x: x + w / 2, base: x + w / 2, y, w });
      else if (i % 4 === 3 || (level === 2 && i % 3 === 1)) spikes.push({ x: x + w * 0.5, y });
    }
    x += w + 72 + level * 19 + (i % 3) * 18;
  });
  const last = terrain.at(-1);
  return {
    level,
    terrain,
    coins,
    slimes,
    spikes,
    cam: 0,
    checkpoint: 0,
    inv: 0,
    goal: last.x + last.w - 65,
    hero: { x: 76, y: 428, dir: 1, vx: 0, vy: 0, jumps: 0, ground: true },
  };
}
engines[0] = {
  init: () => ({ ...world(0), lives: 4 }),
  step(s, dt) {
    const h = s.hero,
      from = h.y;
    const dir = Number(down(0, 'r')) - Number(down(0, 'l'));
    s.inv -= dt;
    if (dir) h.dir = dir;
    h.vx += (dir * 325 - h.vx) * Math.min(1, dt * 18);
    if ((tap(0, 'u') || tap(0, 'x')) && h.jumps < 2) {
      h.vy = -645;
      h.jumps++;
      h.ground = false;
      note(h.jumps === 1 ? 360 : 540);
      burst(s, h.x - s.cam, h.y, white, 5);
    }
    h.x = Math.max(16, h.x + h.vx * dt);
    h.vy += 1530 * dt;
    h.y += h.vy * dt;
    h.ground = false;
    for (const [i, p] of s.terrain.entries()) {
      if (h.x < p.x - 9 || h.x > p.x + p.w + 9 || from > p.y || h.y < p.y || h.vy < 0) continue;
      h.y = p.y;
      h.vy = 0;
      h.jumps = 0;
      h.ground = true;
      if (i === 6 && !s.checkpoint) {
        s.checkpoint = i;
        note(980, 0.2);
      }
    }
    if (!h.ground && h.vy > 110 && h.jumps === 0) h.jumps = 1;
    s.cam = clamp(h.x - 308, 0, s.goal - 735);
    for (const c of s.coins)
      if (!c.got && Math.hypot(h.x - c.x, h.y - 20 - c.y) < 31) {
        c.got = true;
        s.score += 25;
        note(820);
        burst(s, c.x - s.cam, c.y);
      }
    let hurt = s.spikes.some((p) => Math.abs(p.x - h.x) < 29 && h.y > p.y - 26 && h.y < p.y + 32);
    for (const m of s.slimes) {
      if (m.dead) continue;
      m.x = m.base + Math.sin(s.t * (1.6 + 0.4 * s.level)) * (m.w / 2 - 25);
      if (Math.abs(m.x - h.x) < 31 && h.y > m.y - 30 && h.y < m.y + 28) {
        if (from <= m.y - 22 && h.vy > 0) {
          h.vy = -490;
          h.jumps = 1;
          m.dead = true;
          s.score += 75;
          note(410);
          burst(s, m.x - s.cam, m.y - 20, pink);
        } else hurt = true;
      }
    }
    if (h.y > 610 || (hurt && s.inv <= 0)) {
      note(100, 0.3);
      s.inv = 1.25;
      if (--s.lives <= 0) return finish(s, 'Fin del viaje');
      const flag = s.terrain[s.checkpoint];
      Object.assign(h, { x: flag.x + 45, y: flag.y, vx: 0, vy: 0, jumps: 0 });
      s.cam = Math.max(0, h.x - 308);
    }
    if (h.x >= s.goal - 25 && Math.abs(h.y - s.terrain.at(-1).y) < 85) {
      s.score += 500;
      note(980, 0.35);
      if (s.level === 2) return finish(s, '¡Tres mundos completados!');
      Object.assign(s, world(s.level + 1));
    }
  },
  draw(s) {
    landscape(s);
    grove(s);
    ctx.save();
    ctx.translate(-Math.round(s.cam), 0);
    for (const p of s.terrain) {
      const { x, y, w } = p;
      if (x + w < s.cam || x > s.cam + 960) continue;
      box(x + 10, y + 9, w - 20, 63, '#2c174c');
      box(x + 24, y + 60, w - 48, 24, '#311c51');
      for (let i = 0; i < w - 32; i += 23) {
        box(x + i + 14, y + 20, 19, 26 + (i % 37), i % 2 ? '#533070' : '#72408b');
        box(x + i + 12, y + 14, 11, 11 + (i % 13), '#63b821');
      }
      box(x, y, w, 16, '#459532');
      box(x, y, w, 9, '#a8e938');
      box(x, y, w, 3, '#e5ff72');
      for (let i = 8; i < w - 8; i += 37) {
        box(x + i, y - 5, 4, 6, '#aff841');
        if (i % 3 === 0) {
          box(x + i, y - 17, 3, 16, '#5bb52a');
          box(x + i - 4, y - 20, 11, 9, gold);
          box(x + i - 1, y - 18, 5, 5, '#f87b10');
        }
      }
    }
    const f = s.terrain[6];
    box(f.x + 33, f.y - 85, 5, 85, white);
    box(f.x + 38, f.y - 85, 38, 23, s.checkpoint ? gold : pink);
    for (const p of s.spikes)
      for (let i = -1; i <= 1; i++)
        poly(
          [
            [p.x + i * 16 - 9, p.y],
            [p.x + i * 16, p.y - 28],
            [p.x + i * 16 + 9, p.y],
          ],
          '#ff4269',
        );
    for (const m of s.slimes)
      if (!m.dead) {
        box(m.x - 20, m.y - 29, 40, 29, '#be276f', 10);
        box(m.x - 17, m.y - 29, 34, 23, pink, 9);
        for (const d of [-1, 1]) box(m.x + d * 8 - 2, m.y - 19, 5, 8, ink);
      }
    for (const c of s.coins) if (!c.got) coin(c.x, c.y + Math.sin(s.t * 4 + c.x) * 4, 11);
    const y = s.terrain.at(-1).y;
    glow(cyan, 25);
    box(s.goal - 33, y - 92, 66, 92, cyan, 29);
    glow(cyan, 0);
    box(s.goal - 25, y - 85, 50, 85, '#512792', 24);
    label('✦', s.goal, y - 42, 33 + Math.sin(s.t * 5) * 5);
    if (s.inv <= 0 || Math.floor(s.t * 13) % 2) drawFox(s);
    ctx.restore();
    pill(110, 38, 180, 'Mundo ' + (s.level + 1) + ' / 3');
    pill(480, 38, 160, s.score + ' pts', gold);
    pill(853, 38, 165, '♥  ×  ' + s.lives, '#ff86a8');
  },
};

// A pair falls together. Once it locks, each column settles independently.
const gems = [cyan, pink, gold, '#91f064'];
function randomPair() {
  return [rand(4), rand(4)];
}
const offsets = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
function cells(s, x = s.x, y = s.y, r = s.r) {
  return [
    [x, y, s.pair[0]],
    [x + offsets[r][0], y + offsets[r][1], s.pair[1]],
  ];
}
function free(s, x, y, r = s.r) {
  return cells(s, x, y, r).every(
    ([i, j]) => i >= 0 && i < 7 && j >= 0 && j < 13 && s.grid[j][i] === null,
  );
}
function settle(s) {
  let combo = 0;
  while (true) {
    for (let x = 0; x < 7; x++) {
      const col = s.grid.map((row) => row[x]).filter((c) => c !== null);
      for (let y = 12; y >= 0; y--) s.grid[y][x] = col.pop() ?? null;
    }
    const seen = new Set(),
      remove = [];
    s.grid.forEach((row, y) =>
      row.forEach((c, x) => {
        if (c === null || seen.has(y * 7 + x)) return;
        const group = [[x, y]];
        seen.add(y * 7 + x);
        for (const [a, b] of group)
          for (const [dx, dy] of offsets) {
            const i = a + dx,
              j = b + dy;
            if (s.grid[j]?.[i] === c && !seen.has(j * 7 + i)) {
              group.push([i, j]);
              seen.add(j * 7 + i);
            }
          }
        if (group.length >= 4) remove.push(...group);
      }),
    );
    if (!remove.length) break;
    combo++;
    for (const [x, y] of remove) {
      burst(s, 372 + x * 36, 53 + y * 36, gems[s.grid[y][x]], 5);
      s.grid[y][x] = null;
    }
    s.score += remove.length * 25 * combo;
    s.cleared += remove.length;
    s.combo = combo;
    s.flash = 0.9;
    note(420 + combo * 140, 0.2);
  }
  s.x = 3;
  s.y = 1;
  s.r = 0;
  s.pair = s.next;
  s.next = randomPair();
  s.drop = 0;
  if (!free(s, s.x, s.y)) finish(s, '¡Tablero lleno!');
}
function jewel(x, y, c) {
  box(x, y, 34, 34, gems[c], 6);
  box(x + 3, y + 3, 28, 4, '#ffffffab', 2);
  box(x + 2, y + 28, 30, 5, '#19032255', 2);
  label(['◆', '♥', '★', '●'][c], x + 17, y + 18, 18, ink);
}
engines[1] = {
  init: () => ({
    grid: times(13, () => Array(7).fill(null)),
    pair: randomPair(),
    next: randomPair(),
    cleared: 0,
    drop: 0,
    flash: 0,
    x: 3,
    y: 1,
    r: 0,
  }),
  step(s, dt) {
    s.flash -= dt;
    const dx = +tap(0, 'r') - tap(0, 'l');
    if (dx && free(s, s.x + dx, s.y)) s.x += dx;
    if (tap(0, 'u')) {
      const r = (s.r + 1) % 4;
      for (const k of [0, -1, 1])
        if (free(s, s.x + k, s.y, r)) {
          s.r = r;
          s.x += k;
          note(320);
          break;
        }
    }
    s.drop += dt;
    if (tap(0, 'x')) while (free(s, s.x, s.y + 1)) s.y++;
    if (
      tap(0, 'x') ||
      tap(0, 'd') ||
      s.drop > (down(0, 'd') ? 0.055 : Math.max(0.16, 0.72 - s.cleared * 0.004))
    ) {
      s.drop = 0;
      if (free(s, s.x, s.y + 1)) s.y++;
      else {
        for (const [x, y, c] of cells(s)) s.grid[y][x] = c;
        s.score += 5;
        note(180);
        settle(s);
      }
    }
  },
  draw(s) {
    backdrop(1);
    box(343, 24, 274, 490, '#8359d9', 14);
    box(347, 28, 266, 482, ink, 12);
    s.grid.forEach((row, j) =>
      row.forEach((c, i) => {
        const x = 354 + i * 36,
          y = 35 + j * 36;
        if (c === null) box(x, y, 34, 34, '#241e42', 5);
        else jewel(x, y, c);
      }),
    );
    let bottom = s.y;
    while (free(s, s.x, bottom + 1)) bottom++;
    ctx.globalAlpha = 0.25;
    for (const [i, j, c] of cells(s, s.x, bottom)) jewel(354 + i * 36, 35 + j * 36, c);
    ctx.globalAlpha = 1;
    for (const [i, j, c] of cells(s)) jewel(354 + i * 36, 35 + j * 36, c);
    box(62, 158, 225, 215, '#17112aea', 22);
    label('PUNTOS', 174, 195, 20, cyan);
    label(s.score, 174, 249, 48);
    label('Nivel ' + (1 + Math.floor(s.cleared / 20)), 174, 320, 25, gold);
    box(670, 158, 210, 215, '#17112aea', 22);
    label('SIGUIENTE', 775, 195, 20, pink);
    jewel(758, 231, s.next[1]);
    jewel(758, 267, s.next[0]);
    label('Une 4 o más', 775, 338, 21);
    if (s.flash > 0) label('¡Combo ×' + s.combo + '!', 177, 425, 30, gold);
  },
};

function car(x, y, k, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  box(-55, -8, 110, 12, '#140a24aa', 6);
  for (const a of [-49, 31]) box(a, -26, 18, 26, ink, 4);
  box(-51, -39, 102, 30, color, 5);
  box(-37, -61, 74, 32, color, 9);
  poly(
    [
      [-25, -56],
      [25, -56],
      [34, -40],
      [-34, -40],
    ],
    '#180e37',
  );
  box(-51, -34, 102, 16, ink, 3);
  box(-47, -31, 30, 7, '#ff6048');
  box(17, -31, 30, 7, '#ff6048');
  box(-46, -30, 28, 3, '#fffbc7');
  box(18, -30, 28, 3, '#fffbc7');
  box(-12, -24, 24, 10, white);
  box(-49, -46, 98, 5, color);
  box(-49, -46, 98, 2, '#fff8');
  box(-41, -10, 82, 4, '#372042');
  ctx.restore();
}
engines[3] = {
  init: () => ({ lane: 1, x: 1, lives: 3, traffic: [], distance: 0, bonus: 0, spawn: 0.4, inv: 0 }),
  step(s, dt) {
    const speed = Math.min(0.86, 0.36 + s.distance * 0.00017);
    s.inv -= dt;
    s.lane = clamp(s.lane + tap(0, 'r') - tap(0, 'l'), 0, 2);
    s.x += (s.lane - s.x) * Math.min(dt * 14, 1);
    s.distance += dt * speed * 130;
    s.spawn -= dt * speed;
    if (s.spawn <= 0) {
      const lane = rand(3);
      s.traffic.push({ lane, z: 0, color: [cyan, gold, '#8aff71', '#bb88ff'][rand(4)] });
      const other = (lane + 1 + rand(2)) % 3;
      if (rand(4) !== 0)
        s.traffic.push({ lane: other, z: 0, token: s.distance < 250 || rand(3) !== 0, color: pink });
      s.spawn = 0.46;
    }
    for (const obj of s.traffic) {
      obj.z += dt * speed;
      if (obj.z >= 0.88 && !obj.done) {
        obj.done = true;
        if (Math.abs(obj.lane - s.x) < 0.53) {
          if (obj.token) {
            s.bonus += 100;
            note(840);
            burst(s, 480 + (s.x - 1) * 241, 427);
          } else if (s.inv <= 0) {
            s.inv = 1.4;
            note(85, 0.35);
            burst(s, 480 + (s.x - 1) * 241, 427, pink, 22);
            if (--s.lives === 0) finish(s, 'Fin de la carrera');
          }
        } else if (!obj.token) s.bonus += 20;
      }
    }
    s.traffic = s.traffic.filter((o) => o.z < 1.12);
    s.score = Math.floor(s.distance) + s.bonus;
  },
  draw(s) {
    const horizon = 184;
    box(0, 0, 960, 540, gradient(0, horizon, '#3e1579', '#e44699', '#ff993d'));
    circle(480, 123, 90, '#ffde66');
    for (let i = 0; i < 8; i++) box(388, 94 + i * 13, 184, 2 + i * 0.7, '#fb6993');
    for (let i = 0; i < 50; i++) {
      const x = i * 20,
        y = 170 - ((i * 79) % 107) * Math.min(1, Math.abs(x - 480) / 320);
      box(x, y, 24, 185 - y, '#33155c');
      for (let j = y + 8; j < 180; j += 12) box(x + 3, j, 10, 3, i % 2 ? pink : cyan);
    }
    box(0, horizon, 960, 356, '#331447');
    const point = (a, z) => [480 + a * (38 + 422 * z), horizon + 356 * z];
    poly([point(-1, 0), point(1, 0), point(1, 1), point(-1, 1)], '#211934');
    for (let i = 0; i < 26; i++) {
      const z = (((i + s.distance / 5) % 26) / 26) ** 2;
      box(0, horizon + 356 * z, 960, 1 + z * 3, '#ae54ff40');
      for (const a of [-1, 1]) {
        poly(
          [point(a, z), point(a * 1.07, z), point(a * 1.07, z * 1.09), point(a, z * 1.09)],
          i % 2 ? pink : white,
        );
        if (i % 2)
          poly(
            [
              point(a * 0.32, z),
              point(a * 0.34, z),
              point(a * 0.34, z * 1.09),
              point(a * 0.32, z * 1.09),
            ],
            white,
          );
      }
    }
    for (const o of [...s.traffic].reverse()) {
      const [x, y] = point((o.lane - 1) * 0.666, o.z ** 2);
      if (o.token) {
        if (!o.done) coin(x, y - 21, 6 + 18 * o.z);
      } else car(x, y, 0.15 + o.z ** 2 * 1.38, o.color);
    }
    const px = 480 + (s.x - 1) * 251;
    for (const d of [-1, 1]) {
      poly(
        [
          [px + d * 58, 466],
          [px + d * 33, 468],
          [px + d * 62, 508 + Math.sin(s.t * 65) * 8],
        ],
        '#ff5a19',
      );
      poly(
        [
          [px + d * 54, 466],
          [px + d * 39, 468],
          [px + d * 56, 496 + Math.sin(s.t * 65) * 6],
        ],
        gold,
      );
    }
    if (s.inv < 0 || Math.floor(s.t * 12) % 2) car(px, 475, 1.65, '#ff244d');
    pill(120, 38, 190, Math.floor(s.distance) + ' m');
    pill(480, 38, 180, s.score + ' pts', gold);
    pill(840, 38, 156, '♥ × ' + s.lives, pink);
  },
};
