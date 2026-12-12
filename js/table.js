'use strict';
// In a local turn-based game either keyboard layout can control the active side.
function choice(s, cols, count, hitTest) {
  const i = s.turn;
  if (!s.duo && i === 1) return;
  const pressed = (k) => tap(i, k) || (mode === 'local' && tap(1 - i, k));
  const delta = +pressed('r') - pressed('l') + cols * (pressed('d') - pressed('u'));
  s.cursor = (s.cursor + count + delta) % count;
  for (const [x, y, p] of clicks) {
    if (p !== i) continue;
    const n = hitTest(x, y);
    if (n >= 0 && n < count) return (s.cursor = n);
  }
  if (pressed('x')) return s.cursor;
}
const chipColors = ['#ff5365', '#ffdf4e'];
function four(board, col, row) {
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ]) {
    const line = [[col, row]];
    for (const dir of [1, -1])
      for (let n = 1; n <= 3; n++) {
        const x = col + dx * n * dir,
          y = row + dy * n * dir;
        if (board[x]?.[y] !== board[col][row]) break;
        line.push([x, y]);
      }
    if (line.length >= 4) return line;
  }
}
function autoColumn(board) {
  const options = [3, 2, 4, 1, 5, 0, 6].filter((x) => board[x].length < 6);
  for (const p of [1, 0])
    for (const x of options) {
      const row = board[x].push(p) - 1;
      const win = four(board, x, row);
      board[x].pop();
      if (win) return x;
    }
  return options[rand(Math.min(4, options.length))];
}
engines[6] = {
  init: () => ({ board: times(7, () => []), turn: 0, cursor: 3, wait: 0, moves: 0 }),
  step(s, dt) {
    if ((s.wait -= dt) > 0) return;
    const cpu = !s.duo && s.turn === 1;
    const x = cpu
      ? autoColumn(s.board)
      : choice(s, 7, 7, (a, b) => (b > 75 && b < 517 ? Math.floor((a - 228) / 72) : -1));
    if (x === undefined || s.board[x].length >= 6) return;
    const row = s.board[x].push(s.turn) - 1;
    s.moves++;
    s.last = [x, row];
    s.drop = s.t;
    note(330 + row * 50);
    const line = four(s.board, x, row);
    if (line) {
      s.line = line;
      if (s.turn === 0) s.score = 1000 - s.moves * 10;
      return result(s, s.turn);
    }
    if (s.moves === 42) {
      s.score = 100;
      return result(s, -1);
    }
    s.turn = 1 - s.turn;
    s.wait = !s.duo && s.turn === 1 ? 0.65 : 0.2;
  },
  draw(s) {
    backdrop(6, '#071237c4');
    pill(480, 39, 260, 'Turno de ' + player(s, s.turn), chipColors[s.turn]);
    box(216, 74, 528, 456, '#122574', 19);
    box(216, 70, 528, 452, '#3e72f3', 19);
    for (const [x, col] of s.board.entries())
      for (let y = 5; y >= 0; y--) {
        const a = 264 + x * 72,
          b = 476 - y * 72;
        if (x === s.cursor) box(a - 35, b - 35, 70, 70, '#fff3');
        circle(a, b, 31, '#7198ff');
        circle(a, b - 2, 30, '#101947');
        if (col[y] !== undefined) {
          const fall =
            s.last && same(s.last, [x, y]) && !s.end ? Math.max(0, 1 - (s.t - s.drop) * 6) : 0;
          const pos = b - (b - 60) * fall;
          circle(a, pos, 28, chipColors[col[y]]);
          circle(a, pos, 21, '#0002');
          circle(a - 11, pos - 11, 6, '#fff6');
          if (s.line?.some((p) => same(p, [x, y]))) circle(a, b, 11, white);
        }
      }
    for (let i = 0; i < 2; i++) {
      const a = i ? 852 : 108;
      circle(a, 255, 32, chipColors[i]);
      label(player(s, i), a, 319, 28);
    }
  },
};
const symbols = ['★', '♥', '◆', '☾', '☀', '♣', '♫', '✿', '▲', '♛'];
const colors = [
  gold,
  pink,
  cyan,
  '#c8a1ff',
  '#ffa747',
  '#88ffb2',
  '#ff9bc8',
  '#74bcff',
  '#dcfd7b',
  '#e296ff',
];
function deck() {
  const cards = times(20, (i) => i % 10);
  for (let i = 19; i > 0; i--) {
    const j = rand(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
engines[7] = {
  init: () => ({
    cards: deck(),
    open: [],
    won: {},
    pairs: [0, 0],
    cursor: 0,
    turn: 0,
    wait: 0,
    tries: 0,
  }),
  step(s, dt) {
    if ((s.wait -= dt) > 0) return;
    if (s.open.length === 2) {
      const [a, b] = s.open;
      if (s.cards[a] === s.cards[b]) {
        s.won[a] = s.won[b] = s.turn;
        s.pairs[s.turn]++;
        note(920, 0.25);
        burst(s, 480, 270, gold, 30);
        if (s.pairs[0] + s.pairs[1] === 10) {
          if (s.duo) return result(s, s.pairs[0] === 5 ? -1 : s.pairs[0] > 5 ? 0 : 1);
          s.score = Math.max(10, 1500 - s.tries * 25);
          return finish(s, '¡Todas las parejas!');
        }
      } else if (s.duo) s.turn = 1 - s.turn;
      s.open = [];
      return;
    }
    const index = choice(s, 5, 20, (x, y) => {
      const col = Math.floor((x - 180) / 120),
        row = Math.floor((y - 64) / 112);
      return col >= 0 && col < 5 && row >= 0 && row < 4 ? row * 5 + col : -1;
    });
    if (index === undefined || index in s.won || s.open.includes(index)) return;
    s.open.push(index);
    note(340, 0.11);
    if (s.open.length === 2) {
      s.tries++;
      s.wait = 0.79;
    }
  },
  draw(s) {
    backdrop(7, '#120a2ccf');
    pill(
      480,
      33,
      280,
      s.duo ? 'Turno de ' + player(s, s.turn) : 'Intentos · ' + s.tries,
      s.duo ? sides[s.turn] : white,
    );
    if (s.duo)
      for (let i = 0; i < 2; i++)
        pill(i ? 858 : 102, 270, 154, player(s, i) + ' · ' + s.pairs[i], sides[i]);
    s.cards.forEach((value, i) => {
      const x = 187 + (i % 5) * 120,
        y = 70 + Math.floor(i / 5) * 112;
      const solved = i in s.won,
        open = solved || s.open.includes(i);
      box(x, y, 106, 100, s.cursor === i ? gold : solved ? sides[s.won[i]] : '#ad89fb', 14);
      box(x + 4, y + 4, 98, 92, open ? '#2e1f4e' : gradient(y, 95, '#8549e9', '#4b268c'), 11);
      label(
        open ? symbols[value] : '✦',
        x + 53,
        y + 53,
        open ? 54 : 40,
        open ? colors[value] : '#e1cafa',
      );
      if (!open) for (const a of [14, 92]) for (const b of [14, 86]) circle(x + a, y + b, 3, '#e1baff');
    });
  },
};
