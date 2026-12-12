'use strict';
const sides = [cyan, pink];
const player = (s, i) => (i === 1 && !s.duo ? 'CPU' : 'J' + (i + 1));
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const move = (p, d) => [p[0] + d[0], p[1] + d[1]];
const arrow = (i) =>
  Object.keys(directions).find((k) => tap(i, k)) || Object.keys(directions).find((k) => down(i, k));

function maze() {
  const map = times(11, (y) =>
    times(15, (x) => {
      if (!x || !y || x === 14 || y === 10 || (x % 2 === 0 && y % 2 === 0)) return '#';
      if (x + y <= 4 || x + y >= 20 || y === 5 || x === 7) return ' ';
      return rand(100) < 58 ? 'B' : ' ';
    }),
  );
  return {
    map,
    orbs: [],
    waves: [],
    actors: [
      [1, 1],
      [13, 9],
    ].map((pos) => ({ pos, delay: 0, guard: false, grace: 0 })),
    wait: 1.3,
  };
}
function range(s, [x, y]) {
  const area = [[x, y]];
  for (const [dx, dy] of offsets)
    for (let i = 1; i <= 3; i++) {
      const a = x + dx * i,
        b = y + dy * i;
      if (s.map[b][a] === '#') break;
      area.push([a, b]);
      if (s.map[b][a] === 'B') break;
    }
  return area;
}
function walkable(s, p) {
  return ' S'.includes(s.map[p[1]][p[0]]) && !s.orbs.some((o) => same(o.pos, p));
}
// Find a safe exit first. Otherwise move toward the opponent or clear a crate.
function bot(s) {
  const me = s.actors[1].pos,
    target = s.actors[0].pos;
  const danger = s.orbs.flatMap((o) => range(s, o.pos)).concat(s.waves.flatMap((w) => w.area));
  const unsafe = (p) => danger.some((d) => same(d, p));
  const canTrap = range(s, me).some((p) => same(p, target) || s.map[p[1]][p[0]] === 'B');
  if (!s.orbs.some((o) => o.owner === 1) && !unsafe(me) && canTrap && Math.random() < 0.55) return 'x';
  const queue = [{ p: me, first: null }],
    visited = new Set([me.join()]);
  let best = null,
    dist = Infinity;
  for (const { p, first } of queue) {
    const score = Math.hypot(p[0] - target[0], p[1] - target[1]);
    if (!unsafe(p) && first) {
      if (unsafe(me)) return first;
      if (score < dist) {
        best = first;
        dist = score;
      }
    }
    for (const [k, d] of Object.entries(directions)) {
      const next = move(p, d);
      if (walkable(s, next) && !visited.has(next.join()) && (unsafe(me) || !unsafe(next))) {
        queue.push({ p: next, first: first || k });
        visited.add(next.join());
      }
    }
  }
  return best;
}
function slime(x, y, i, guard) {
  const color = sides[i];
  circle(x, y + 3, 18, ink);
  box(x - 19, y, 38, 20, ink, 9);
  circle(x, y + 2, 16, color);
  box(x - 16, y + 2, 32, 15, color, 7);
  circle(x - 7, y - 6, 4, '#fff9');
  for (const d of [-1, 1]) box(x + 6 * d - 2, y, 4, 8, ink);
  box(x - 3, y + 10, 6, 2, ink);
  if (guard) {
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
}
engines[2] = {
  init: () => ({ ...maze(), wins: [0, 0] }),
  step(s, dt) {
    s.wait -= dt;
    if (s.wait > 0) return;
    if (s.message) {
      Object.assign(s, maze(), { message: '' });
      return;
    }
    for (const [i, a] of s.actors.entries()) {
      a.delay -= dt;
      a.grace -= dt;
      const cpu = !s.duo && i === 1;
      const k = cpu ? (a.delay <= 0 ? bot(s) : null) : arrow(i);
      if ((cpu ? k === 'x' : tap(i, 'x')) && !s.orbs.some((o) => o.owner === i || same(o.pos, a.pos))) {
        s.orbs.push({ owner: i, pos: a.pos, delay: 2 });
        note(360);
        if (cpu) a.delay = 0.17;
      }
      if (k && k !== 'x' && (a.delay <= 0 || (!cpu && tap(i, k)))) {
        const p = move(a.pos, directions[k]);
        a.delay = cpu ? 0.21 : 0.145;
        if (walkable(s, p)) {
          a.pos = p;
          if (s.map[p[1]][p[0]] === 'S') {
            a.guard = true;
            s.map[p[1]][p[0]] = ' ';
            note(920);
          }
        }
      }
    }
    s.waves = s.waves.filter((w) => (w.life -= dt) > 0);
    for (const o of s.orbs) {
      o.delay -= dt;
      if (o.delay <= 0 || s.waves.some((w) => w.area.some((p) => same(p, o.pos)))) {
        const area = range(s, o.pos);
        s.waves.push({ area, life: 0.42 });
        note(140, 0.19, 'sawtooth');
        for (const [x, y] of area)
          if (s.map[y][x] === 'B') {
            s.map[y][x] = rand(5) === 0 ? 'S' : ' ';
            if (!o.owner) s.score += 10;
          }
        o.delay = -1;
      }
    }
    s.orbs = s.orbs.filter((o) => o.delay > 0);
    const lost = s.actors.map((a) => {
      if (a.grace > 0 || !s.waves.some((w) => w.area.some((p) => same(p, a.pos)))) return false;
      if (a.guard) {
        a.guard = false;
        a.grace = 0.65;
        return false;
      }
      return true;
    });
    if (lost.some(Boolean)) {
      const winner = lost[0] && lost[1] ? -1 : lost[0] ? 1 : 0;
      if (winner === 0) s.score += 200;
      if (winner !== -1 && ++s.wins[winner] === 3) return result(s, winner);
      s.message = winner === -1 ? 'Empate' : 'Punto para ' + player(s, winner);
      s.wait = 1.4;
    }
  },
  draw(s) {
    backdrop(2, '#052525b8');
    const at = ([x, y]) => [480 + (x - 7) * 46, 270 + (y - 5) * 46];
    s.map.forEach((row, j) =>
      row.forEach((v, i) => {
        const [x, y] = at([i, j]);
        box(x - 23, y - 23, 46, 46, (i + j) % 2 ? '#418655' : '#458e59');
        if (v === '#') {
          box(x - 22, y - 22, 44, 45, '#1b3048', 5);
          box(x - 22, y - 22, 44, 37, '#62768a', 5);
          box(x - 19, y - 21, 38, 7, '#98baba', 3);
          box(x - 15, y - 8, 6, 5, '#718da2');
        }
        if (v === 'B') {
          box(x - 21, y - 21, 42, 42, '#773720', 4);
          box(x - 18, y - 18, 36, 34, '#dc7730', 3);
          box(x - 17, y - 17, 34, 5, '#ffca69');
          label('×', x, y + 1, 38, '#ffbf62');
        }
        if (v === 'S') label('◆', x, y, 29, gold);
      }),
    );
    for (const o of s.orbs) {
      const [x, y] = at(o.pos);
      circle(x, y, 19 + 2 * Math.sin(o.delay * 14), sides[o.owner]);
      circle(x, y, 15, '#226bab');
      circle(x - 8, y - 8, 4, white);
      label(Math.ceil(o.delay), x + 1, y + 2, 18);
    }
    for (const w of s.waves)
      for (const p of w.area) {
        const [x, y] = at(p);
        box(x - 22, y - 22, 44, 44, '#36dcffff', 9);
        circle(x, y, 12 + w.life * 17, '#edffffbd');
      }
    s.actors.forEach((a, i) => {
      const x = i ? 892 : 68;
      slime(...at(a.pos), i, a.guard);
      pill(x, 220, 94, player(s, i), sides[i]);
      label(s.wins[i] + ' / 3', x, 275, 30);
      if (a.guard) label('◆', x, 334, 30, gold);
    });
    if (s.wait > 0) pill(480, 270, 260, s.message || '¡Prepárate!', gold);
  },
};

function fruit(s) {
  const items = [];
  for (let x = 0; x < 28; x++)
    for (let y = 0; y < 14; y++)
      if (!s.snakes.some((a) => a.body.some((p) => same(p, [x, y])))) items.push([x, y]);
  s.apple = items[rand(items.length)];
  s.golden = rand(6) === 0;
  if (!s.apple) {
    s.apple = [-2, -2];
    finish(s, '¡Selva completa!');
  }
}
engines[4] = {
  init(duo) {
    const s = {
      delay: 1.2,
      snakes: times(duo ? 2 : 1, (i) => ({
        dir: i ? 'l' : 'r',
        queue: [],
        body: times(4, (n) => (i ? [22 + n, 9] : [5 - n, 4])),
      })),
      apple: [10, 4],
    };
    return s;
  },
  step(s, dt) {
    s.snakes.forEach((a, i) => {
      const k = Object.keys(directions).find((k) => tap(i, k));
      const last = a.queue.at(-1) || a.dir;
      if (
        k &&
        a.queue.length < 2 &&
        directions[k][0] !== directions[last][0] &&
        directions[k][1] !== directions[last][1]
      )
        a.queue.push(k);
    });
    if ((s.delay -= dt) > 0) return;
    s.delay = Math.max(0.084, 0.165 - (s.snakes[0].body.length - 4) * 0.004);
    const heads = s.snakes.map((a) => {
      a.dir = a.queue.shift() || a.dir;
      return move(a.body[0], directions[a.dir]);
    });
    const ate = heads.map((p) => same(p, s.apple));
    const dead = heads.map(
      ([x, y], i) =>
        x < 0 ||
        x >= 28 ||
        y < 0 ||
        y >= 14 ||
        heads.some((p, j) => j !== i && same(p, [x, y])) ||
        s.snakes.some((a, j) =>
          a.body.some((p, n) => (ate[j] || n < a.body.length - 1) && same(p, [x, y])),
        ),
    );
    if (dead.some(Boolean)) {
      if (!s.duo) return finish(s, '¡Fin de la ruta!');
      return result(s, dead.every(Boolean) ? -1 : dead[0] ? 1 : 0);
    }
    s.snakes.forEach((a, i) => {
      a.body.unshift(heads[i]);
      if (!ate[i]) a.body.pop();
      else {
        s.score += s.golden ? 150 : 50;
        note(710);
        if (s.duo && a.body.length >= 19) result(s, i);
      }
    });
    if (ate.some(Boolean)) fruit(s);
  },
  draw(s) {
    backdrop(4, '#031f24b0');
    box(52, 76, 856, 436, '#76b365', 12);
    for (let x = 0; x < 28; x++)
      for (let y = 0; y < 14; y++)
        box(60 + x * 30, 84 + y * 30, 30, 30, (x + y) % 2 ? '#163743' : '#1a3f45');
    const [x, y] = [75 + s.apple[0] * 30, 99 + s.apple[1] * 30];
    circle(x, y, 12, s.golden ? gold : '#ff4256');
    box(x, y - 14, 8, 5, '#9dfa55');
    circle(x - 5, y - 4, 3, white);
    for (const [i, a] of s.snakes.entries()) {
      pill(
        i ? 786 : 174,
        40,
        206,
        player(s, i) + '  ·  ' + (s.duo ? a.body.length - 4 + ' / 15' : s.score + ' pts'),
        i ? pink : '#b2ff75',
      );
      a.body.forEach(([x, y], n) => {
        const X = 75 + x * 30,
          Y = 99 + y * 30;
        box(
          X - 14,
          Y - 14,
          28,
          28,
          i ? (n % 2 ? pink : '#ff93c9') : n % 2 ? '#73d84a' : '#b2ff75',
          n ? 6 : 10,
        );
        if (!n)
          for (const v of [-1, 1]) {
            const [dx, dy] = directions[a.dir];
            circle(X + dx * 5 + dy * v * 6, Y + dy * 5 + dx * v * 6, 3.5, ink);
          }
      });
    }
    if (!s.duo) pill(770, 40, 234, 'Dorada = 150 pts', gold);
    if (s.t < 1) pill(480, 40, 205, '¡Prepárate!');
  },
};

function serve(sign) {
  return { x: 480, y: 278, vx: sign * 395, vy: rand(270) - 135, wait: 1, trail: [] };
}
engines[5] = {
  init: () => ({ ...serve(1), paddles: [278, 278], points: [0, 0] }),
  step(s, dt) {
    s.paddles = s.paddles.map((y, i) => {
      const ai = i === 1 && !s.duo;
      const target = s.vx > 0 ? s.y + Math.sin(s.t * 4) * 33 : 278;
      const delta = ai
        ? clamp(target - y, -325 * dt, 325 * dt)
        : 480 * dt * (down(i, 'd') - down(i, 'u'));
      return clamp(y + delta, 115, 443);
    });
    if ((s.wait -= dt) > 0) return;
    s.trail.unshift([s.x, s.y]);
    s.trail.length = Math.min(13, s.trail.length);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.y < 74 || s.y > 484) {
      s.y = clamp(s.y, 74, 484);
      s.vy *= -1;
      note(200);
    }
    for (const [i, y] of s.paddles.entries()) {
      const dir = i ? -1 : 1,
        edge = i ? 880 : 80;
      if (
        s.vx * dir < 0 &&
        (s.x - edge) * dir <= 0 &&
        (s.x - edge) * dir > -48 &&
        Math.abs(s.y - y) < 67
      ) {
        const angle = (s.y - y) / 67;
        const speed = Math.min(910, Math.hypot(s.vx, s.vy) + 36);
        s.x = edge;
        s.vx = Math.cos(angle) * speed * dir;
        s.vy = Math.sin(angle) * speed;
        if (!i) s.score += 10;
        burst(s, s.x, s.y, sides[i]);
        note(515);
      }
    }
    if (s.x < 0 || s.x > 960) {
      const winner = s.x < 0 ? 1 : 0;
      if (!winner) s.score += 100;
      if (++s.points[winner] === 7) return result(s, winner);
      Object.assign(s, serve(winner === 0 ? 1 : -1));
      note(760, 0.2);
    }
  },
  draw(s) {
    box(0, 0, 960, 540, gradient(0, 540, '#0e082c', '#32155b', '#0c1138'));
    for (let i = 1; i <= 175; i++) {
      const x = (i * 373 + 960 - ((s.t * 8 * (1 + (i % 3))) % 960)) % 960;
      box(x, (i * 127) % 540, (i % 3) + 1, (i % 3) + 1, i % 4 ? '#cabdff77' : '#fff');
    }
    ctx.save();
    ctx.translate(752, 151);
    ctx.rotate(-0.27);
    circle(0, 0, 67, gradient(-66, 132, '#9852ce', '#482278', '#20113b'));
    ctx.beginPath();
    ctx.ellipse(0, 0, 112, 17, 0, 0, Math.PI);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#c390ef8c';
    ctx.stroke();
    ctx.restore();
    for (let i = -7; i <= 7; i++)
      poly(
        [
          [480 + i * 64, 495],
          [480 + i * 64 + 2, 495],
          [480 + i * 21, 300],
        ],
        '#b65be55c',
      );
    for (let i = 1; i <= 9; i++) box(20, 300 + i * i * 2.3, 920, 2, '#b65be53d');
    box(20, 64, 920, 431, '#09082550');
    for (let y = 64; y < 495; y += 28) box(478, y, 4, 14, '#ffffff62');
    for (const y of [60, 496]) box(22, y, 916, 3, '#b582ff');
    for (let i = 0; i < 2; i++) {
      label(player(s, i) + '   ' + s.points[i], i ? 715 : 245, 30, 29, sides[i]);
      glow(sides[i]);
      box(i ? 892 : 52, s.paddles[i] - 55, 16, 110, sides[i], 8);
      glow(white, 0);
    }
    label('A 7 puntos', 480, 30, 20);
    s.trail.forEach(([x, y], i) => circle(x, y, 11 - i * 0.8, '#6ddaff55'));
    glow(cyan);
    circle(s.x, s.y, 12, white);
    glow(cyan, 0);
  },
};
