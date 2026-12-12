'use strict';
const canvas = $('canvas'),
  ctx = canvas.getContext('2d'),
  overlay = $('#overlay');
const engines = [],
  cyan = '#44ecff',
  pink = '#ff609e',
  gold = '#ffdc55',
  white = '#fff9ff',
  ink = '#110e28';
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const rand = (n) => Math.floor(Math.random() * n);
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const art = games.map((g) => {
  const img = new Image();
  img.src = 'assets/' + g.id + '.webp';
  return img;
});
function box(x, y, w, h, color, r = 0) {
  ctx.fillStyle = color;
  if (!r) return ctx.fillRect(Math.round(x), Math.round(y), w, h);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}
function label(str, x, y, size = 24, color = white, align = 'center') {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + size + 'px DM, sans-serif';
  ctx.fillText(str, x, y);
}
function gradient(y, h, ...colors) {
  const f = ctx.createLinearGradient(0, y, 0, y + h);
  colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c));
  return f;
}
function backdrop(id, color = '#0a0823c9') {
  box(0, 0, 960, 540, ink);
  if (art[id].naturalWidth) ctx.drawImage(art[id], 0, 0, 960, 540);
  box(0, 0, 960, 540, color);
}
function pill(x, y, w, text, color = white) {
  box(x - w / 2, y - 20, w, 40, '#100d26df', 13);
  label(text, x, y, 21, color);
}
function glow(color, n = 18) {
  ctx.shadowBlur = n;
  ctx.shadowColor = color;
}
function burst(s, x, y, c = gold, n = 12) {
  for (let i = 0; i < n; i++)
    s.fx.push({ x, y, c, dx: rand(360) - 180, dy: rand(300) - 230, life: 0.5 });
}
let sound = loadValue('sound', true),
  audio;
function updateSound() {
  $$('.sound').forEach((el) => {
    el.innerHTML = icon(sound ? 'sound' : 'mute');
    el.title = el.ariaLabel = sound ? 'Silenciar' : 'Activar sonido';
  });
}
function unlock() {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
}
function note(freq = 600, duration = 0.09, type = 'square') {
  if (mode === 'host') sendPeer({ tone: freq });
  if (!sound || !audio) return;
  const t = audio.currentTime,
    osc = audio.createOscillator(),
    amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + duration);
  amp.gain.setValueAtTime(0.035, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(amp).connect(audio.destination);
  osc.start();
  osc.stop(t + duration);
}
$$('.sound').forEach(
  (el) =>
    (el.onclick = () => {
      sound = !sound;
      saveValue('sound', sound);
      updateSound();
      unlock();
      note();
    }),
);
updateSound();

let state,
  mode = '',
  frame,
  previous,
  paused = false,
  lastSent = 0;
let held = [{}, {}],
  taps = [{}, {}],
  clicks = [];
const keyMap = {
  ArrowUp: 'u',
  ArrowLeft: 'l',
  ArrowRight: 'r',
  ArrowDown: 'd',
  Enter: 'x',
  Space: 'x',
  KeyW: 'u',
  KeyA: 'l',
  KeyD: 'r',
  KeyS: 'd',
  KeyF: 'x',
};
const directions = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const down = (p, k) => !!held[p][k] || !!taps[p][k];
const tap = (p, k) => !!taps[p][k];
function input(p, k, on) {
  if (!state || paused || state.end) return;
  if (mode === 'guest') {
    sendPeer({ key: k, on });
    return;
  }
  if (on && !held[p][k]) taps[p][k] = true;
  held[p][k] = on;
}
function keyboard(e) {
  if (!state || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.code === 'KeyP') {
    if (e.type === 'keydown' && !e.repeat) togglePause();
    return;
  }
  const k = keyMap[e.code];
  if (!k || paused || state.end || (e.target.matches('button') && ['Enter', 'Space'].includes(e.code)))
    return;
  e.preventDefault();
  if (e.repeat) return;
  input(mode === 'local' && !e.code.startsWith('Key') ? 1 : 0, k, e.type === 'keydown');
}
window.addEventListener('keydown', keyboard);
window.addEventListener('keyup', keyboard);
canvas.onpointerdown = (e) => {
  if (!state || paused || state.end) return;
  const r = canvas.getBoundingClientRect();
  const point = [((e.clientX - r.left) * 960) / r.width, ((e.clientY - r.top) * 540) / r.height];
  if (mode === 'guest') sendPeer({ point });
  else clicks.push([...point, mode === 'local' ? state.turn : 0]);
};
function controls(g) {
  const dual = mode === 'local',
    p = mode === 'guest' ? 2 : 1;
  let tips = g.tips;
  if (dual)
    tips = g.keys
      ? 'J1 · ' +
        (g.id === 5 ? 'W / S' : 'WASD') +
        (g.keys.includes('x') ? ' + F' : '') +
        '       /       J2 · Flechas' +
        (g.keys.includes('x') ? ' + espacio' : '')
      : 'Por turnos · ' + tips;
  if (mode === 'host' || mode === 'guest') tips = 'Eres J' + p + ' · ' + tips;
  $('#tips').textContent = tips + (mode === 'guest' ? '   ·   J1 controla la pausa' : '   ·   P pausa');
  const touch = $('#touch');
  touch.replaceChildren();
  if (!g.keys) return;
  for (let i = 0; i < (dual ? 2 : 1); i++) {
    const group = document.createElement('div');
    group.className = 'keys';
    if (dual) group.textContent = 'J' + (i + 1);
    for (const k of g.keys) {
      const btn = document.createElement('button');
      btn.textContent = { u: '↑', d: '↓', l: '←', r: '→', x: '●' }[k];
      btn.ariaLabel = { u: 'Arriba', d: 'Abajo', l: 'Izquierda', r: 'Derecha', x: 'Acción' }[k];
      btn.onpointerdown = (e) => {
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        input(i, k, true);
      };
      btn.onlostpointercapture = () => input(i, k, false);
      btn.oncontextmenu = (e) => e.preventDefault();
      group.append(btn);
    }
    touch.append(group);
  }
}
function finish(s, title) {
  if (s.end) return;
  s.end = title;
  if (mode === 'solo' && s.score > (records[selected] || 0)) {
    records[selected] = s.score;
    saveValue('records', records);
    s.record = true;
  }
  note(250, 0.3, 'triangle');
}
function result(s, winner) {
  finish(
    s,
    winner === -1
      ? '¡Empate!'
      : s.duo
        ? '¡Gana J' + (winner + 1) + '!'
        : winner === 0
          ? '¡Victoria!'
          : 'Ganó la CPU',
  );
}
function resetInputs() {
  held = [{}, {}];
  taps = [{}, {}];
  clicks = [];
}
function start(id, kind) {
  cancelAnimationFrame(frame);
  selected = id;
  mode = kind;
  paused = false;
  resetInputs();
  unlock();
  state = { t: 0, fx: [], score: 0, duo: kind !== 'solo', ...engines[id].init(kind !== 'solo') };
  panel.className = 'gaming ' + kind;
  details.hidden = true;
  $('#stage').hidden = false;
  $('#title').textContent = games[id].name;
  if (!panel.open) panel.showModal();
  controls(games[id]);
  paintOverlay();
  canvas.focus();
  previous = performance.now();
  lastSent = 0;
  frame = requestAnimationFrame(tick);
}
function paintOverlay() {
  const end = state.end;
  $('#pause').innerHTML = icon(paused ? 'play' : 'pause');
  $('#pause').ariaLabel = paused ? 'Continuar' : 'Pausar';
  $('#pause').disabled = !!end || mode === 'guest';
  overlay.hidden = !end && !paused;
  if (overlay.hidden) return;
  overlay.replaceChildren();
  const title = document.createElement('h2'),
    sub = document.createElement('p');
  title.textContent = end || 'En pausa';
  sub.textContent =
    mode === 'guest'
      ? 'Esperando al anfitrión'
      : mode === 'solo'
        ? (state.record ? '¡Nuevo récord! · ' : '') + state.score + ' puntos'
        : '';
  overlay.append(title, sub);
  if (mode === 'guest') return;
  const btn = document.createElement('button');
  btn.className = 'primary';
  btn.textContent = end ? 'Jugar de nuevo' : 'Continuar';
  btn.onclick = end ? () => start(selected, mode) : togglePause;
  overlay.append(btn);
  if (end) btn.focus({ preventScroll: true });
}
function togglePause() {
  if (!state || state.end || mode === 'guest') return;
  paused = !paused;
  resetInputs();
  paintOverlay();
  canvas.focus();
}
$('#pause').onclick = togglePause;
$('#restart').onclick = () => start(selected, mode);
$('#expand').hidden = !document.fullscreenEnabled;
$('#expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await panel.requestFullscreen();
  } catch {}
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !state) return;
  if (mode === 'solo' || mode === 'local') {
    if (!paused) togglePause();
  } else if (mode === 'guest') sendPeer({ release: true });
  else resetInputs();
});
window.addEventListener('blur', () => {
  resetInputs();
  if (mode === 'guest') sendPeer({ release: true });
});
panel.onclose = () => {
  if (document.fullscreenElement === panel) document.exitFullscreen().catch(() => {});
  cancelAnimationFrame(frame);
  state = null;
  mode = '';
  resetInputs();
  disconnect();
};
function tick(now) {
  if (!state) return;
  const dt = clamp((now - previous) / 1000, 0, 0.05);
  previous = now;
  if (mode !== 'guest' && !paused && !state.end) {
    state.t += dt;
    engines[selected].step(state, dt);
    state.fx = state.fx.filter((f) => {
      f.x += f.dx * dt;
      f.y += f.dy * dt;
      f.dy += 450 * dt;
      f.life -= dt;
      return f.life > 0;
    });
    taps = [{}, {}];
    clicks = [];
    if (state.end) paintOverlay();
  }
  if (mode === 'host' && now - lastSent > 32) {
    sendPeer({ snapshot: state, paused });
    lastSent = now;
  }
  ctx.save();
  engines[selected].draw(state);
  for (const f of state.fx) box(f.x, f.y, 6, 6, f.c);
  ctx.restore();
  frame = requestAnimationFrame(tick);
}
