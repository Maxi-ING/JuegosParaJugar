const paths = {
  home: 'M3 10 12 3l9 7v10H3ZM9 20v-7h6v7',
  team: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 4a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5v2',
  user: 'M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  heart: 'M12 21C9 18 2 14 2 8.5 2 3 9 1 12 6c3-5 10-3 10 2.5C22 14 15 18 12 21Z',
  cup: 'M7 3h10v6a5 5 0 1 1-10 0ZM7 5H3q0 6 4 6m10-6h4q0 6-4 6M12 14v6m-5 1h10',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  moon: 'M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  game: 'M7 6h10q3 0 4 5l1 6q0 4-3 2l-4-4H9l-4 4q-3 2-3-2l1-6q1-5 4-5ZM6 10.5h4M8 8.5v4M15 11.5h.2M17.5 9h.2',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  filter:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  play: 'M6 4 20 12 6 20Z',
  pause: 'M7 5h3v14H7ZM15 5h3v14h-3Z',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  x: 'M5 5l14 14M19 5 5 19',
}
export function icon(key) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
    (['play', 'pause'].includes(key) ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[key] +
    '"/></svg>'
  )
}
// Seven scan lines per glyph. Each integer encodes a five-pixel row.
const letters = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
}
export function pixelTitle(name) {
  let x = 0,
    word = 0,
    lines = ['', '']
  for (const letter of name.toUpperCase()) {
    if (letter === ' ') {
      word = 1
      x += 2.2
      continue
    }
    letters[letter].forEach((row, y) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i)) lines[word] += 'M' + (x + i) + ' ' + y + 'h1.55v1.12h-1.55Z'
    })
    x += 6.5
  }
  let svg =
    '<svg aria-hidden="true" viewBox="-.6 -.4 ' +
    (x + 0.3) +
    ' 8.8" preserveAspectRatio="xMinYMid meet">'
  lines.forEach((path, i) => {
    for (const [y, w, fill] of [
      [0.62, 1, '#160f43'],
      [0.64, 0.12, i ? '#ef6920' : '#649cfb'],
      [0, 0.1, i ? '#ffda38' : '#fff'],
    ]) {
      svg +=
        '<path d="' +
        path +
        '" transform="translate(0 ' +
        y +
        ')" stroke="' +
        fill +
        '" stroke-width="' +
        w +
        '" fill="' +
        fill +
        '"/>'
    }
  })
  return svg + '</svg>'
}
