import { linen, grain } from './surfaces.js';
import { illustrations } from './illustrations.js';
import { dreams } from './dreams.js';
import { feeding } from './feeding.js';
import { baby } from './baby.js';
import { objects } from './objects.js';
import { makeRenderer } from './renderer.js';
import { V, PI, mix, ease, light } from './art.js';
import { room, crib, chair, lamp } from './room.js';
import { windowScene, atmosphere } from './window.js';

const $ = (q) => document.querySelector(q);
const canvas = $('#room'),
  motion = matchMedia('(prefers-reduced-motion: reduce)');
const engine = makeRenderer(canvas);
light.grainMap.value = grain;
light.weave.value = linen();
room();
lamp();
const luna = baby(),
  updateObjects = await objects();
const mobile = crib(),
  rocker = chair(),
  sky = windowScene(),
  air = atmosphere();
const flags = illustrations(),
  updateDreams = dreams(),
  updateFeed = feeding(rocker.pivot, luna.rig);
const home = () => ({ yaw: PI / 4, pitch: 0.526, zoom: 1, target: V(0, 1.78, 0) });
const cam = home(),
  goal = home();
const state = {
  mode: 'play',
  time: 0.27,
  weather: 0,
  weatherName: 'clear',
  t: 0,
  paused: motion.matches,
  focus: false,
  rock: 0,
  side: false,
  spin: -20,
  train: -20,
  stack: -20,
  game: 0,
};
let dirty = true,
  prev = 0,
  frame = 0,
  lastDay = 0.27;
const params = new URLSearchParams(location.search);
const studio = params.has('studio');
// The 2D and 3D views share these scene names, including the caregiver and nursing side.
const scenes = {
  play: ['play'],
  sleep: ['sleep'],
  bottle: ['bottle', 'dad'],
  nursing: ['left', 'right'],
};
const feedingNow = () => state.mode === 'bottle' || state.mode === 'nursing';
function schedule() {
  if (!frame && !studio && !document.hidden) frame = requestAnimationFrame(tick);
}
function change() {
  dirty = true;
  schedule();
}
function dissolve() {
  if (state.paused || motion.matches || studio) return;
  const layer = $('#transition');
  // WebGL discards the frame after presenting. Draw once before copying.
  engine.draw(cam);
  layer.width = canvas.width;
  layer.height = canvas.height;
  layer.getContext('2d').drawImage(canvas, 0, 0);
  layer.getAnimations().forEach((a) => a.cancel());
  layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
}
function activity(mode, side = false, initial = false) {
  const switching = !initial && mode !== state.mode;
  if (switching) dissolve();
  if (mode === 'play') state.game = state.t;
  if (mode === 'sleep' && state.mode !== 'sleep') {
    lastDay = goal.time;
    goal.time = 1;
  }
  if (mode !== 'sleep' && state.mode === 'sleep') goal.time = lastDay;
  $('#time').value = Math.round(goal.time * 100);
  state.mode = mode;
  state.side = side;
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.setAttribute('aria-pressed', mode === b.dataset.mode));
  updateHint();
  focus(state.focus);
  if (switching && state.focus) {
    // Match the framing during the dissolve, without panning across empty floor.
    cam.target.copy(goal.target);
    for (const key of ['pitch', 'yaw', 'zoom']) cam[key] = goal[key];
  }
  change();
}
function updateHint() {
  const scene = scenes[state.mode][Number(state.side)];
  const query = scene === 'play' ? '' : '?scene=' + scene;
  $('#original').href = '../' + query;
  $('#ink').href = '../ink/' + query;
  const side = $('#switch');
  side.hidden = !feedingNow();
  $('#guide').hidden = feedingNow();
  side.textContent =
    state.mode === 'bottle' ? (state.side ? 'Switch to Mom' : 'Switch to Dad') : 'Switch side';
  $('#guide').textContent = state.paused
    ? 'Drag to turn'
    : state.mode === 'sleep'
      ? 'Tap the mobile'
      : 'Drag to turn · Tap a toy';
}
function focus(on) {
  state.focus = on;
  $('#focus').setAttribute('aria-pressed', on);
  if (!on) {
    goal.zoom = 1;
    goal.target.set(0, 1.78, 0);
    return;
  }
  const sleep = state.mode === 'sleep',
    play = state.mode === 'play';
  goal.zoom = 3.64;
  goal.target.set(...(play ? [0.5, 0.56, 0.73] : sleep ? [-1.28, 1.26, -1.62] : [2.12, 1.73, -0.61]));
  goal.pitch = sleep ? 0.72 : play ? 0.422 : 0.342;
  goal.yaw = play ? 0.68 : sleep ? 0.87 : 0.38;
}
function toggleFocus() {
  if (state.focus) Object.assign(goal, home());
  focus(!state.focus);
  change();
}
function pause(value) {
  state.paused = value;
  const el = $('#pause');
  el.setAttribute('aria-pressed', value);
  el.title = value ? 'Resume' : 'Pause';
  el.setAttribute('aria-label', el.title);
  el.innerHTML = value
    ? '<svg viewBox="0 0 24 24"><path d="M6 4v16l13-8z"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
  updateHint();
  change();
}
goal.time = state.time;
function draw() {
  const t = state.t;
  state.night = ease((state.time - 0.68) / 0.31);
  state.dusk = ease((state.time - 0.28) / 0.38) * (1 - state.night);
  state.lamp = state.night + 0.55 * state.dusk + 0.12 * state.weather * (1 - state.night);
  state.skyKey = [
    state.time.toFixed(2),
    state.weatherName,
    state.weather.toFixed(2),
    cam.yaw.toFixed(3),
    cam.pitch.toFixed(3),
  ].join('');
  for (const k of ['night', 'dusk', 'lamp', 'weather']) light[k].value = state[k];
  light.sunDir.value
    .set(-1, mix(1.02, 0.37, state.time) + 0.34 * state.night, mix(-0.43, 0.31, state.time))
    .normalize();
  const bg = [248, 245, 239].map((c, i) =>
    Math.round(mix(mix(c, [254, 230, 204][i], state.dusk), [20, 30, 40][i], state.night)),
  );
  document.body.style.backgroundColor = 'rgb(' + bg.join(',') + ')';
  document.body.classList.toggle('dark', state.night > 0.56);
  $('#time').setAttribute(
    'aria-valuetext',
    goal.time < 0.19 ? 'Morning' : goal.time < 0.48 ? 'Day' : goal.time < 0.78 ? 'Sunset' : 'Night',
  );
  updateFeed(t, state);
  luna.update(t, state);
  flags(t, state);
  updateDreams(t, state, cam);
  updateObjects(t, state);
  sky(t, state, cam);
  mobile(t, state);
  rocker.move(t, state.rock, feedingNow());
  air(t, state, V().setFromSphericalCoords(1, PI / 2 - cam.pitch, cam.yaw));
  engine.draw(cam);
}
function tick(now) {
  frame = 0;
  const dt = Math.min(0.09, (now - prev) / 1000);
  prev = now;
  if (document.hidden) return;
  if (!state.paused || dirty) {
    if (!state.paused) state.t += dt;
    const f = state.paused ? 1 : 1 - Math.exp(-dt * 8);
    for (const k of ['yaw', 'pitch', 'zoom']) cam[k] = mix(cam[k], goal[k], f);
    cam.target.lerp(goal.target, f);
    state.time = mix(state.time, goal.time, state.paused ? 1 : 1 - Math.exp(-dt * 3.1));
    state.weather = mix(
      state.weather,
      state.weatherName === 'clear' ? 0 : state.weatherName === 'cloudy' ? 0.57 : 0.95,
      f,
    );
    state.rock = mix(state.rock, +feedingNow(), f);
    draw();
    dirty = false;
  }
  if (!state.paused) schedule();
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const scale = Math.min(3, Math.max(1.5, devicePixelRatio), 1440 / w);
  if (w && h) engine.resize(Math.round(w * scale), Math.round(h * scale));
  change();
}
new ResizeObserver(resize).observe(canvas);
resize();
pause(motion.matches);
motion.addEventListener('change', () => pause(motion.matches));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    prev = performance.now();
    change();
  } else {
    cancelAnimationFrame(frame);
    frame = 0;
  }
});
$('#time').oninput = (e) => {
  goal.time = e.target.value / 100;
  change();
};
$('#weather').onchange = (e) => {
  state.weatherName = e.target.value;
  change();
};
$('#pause').onclick = () => pause(!state.paused);
$('#focus').onclick = toggleFocus;
$('#reset').onclick = () => {
  Object.assign(goal, home());
  focus(false);
  change();
};
$('#switch').onclick = () => {
  dissolve();
  state.side = !state.side;
  updateHint();
  change();
};
document.querySelectorAll('nav button').forEach((b) => (b.onclick = () => activity(b.dataset.mode)));
function orbit(yaw, pitch) {
  goal.yaw = Math.min(1.364, Math.max(0.206, yaw));
  goal.pitch = Math.min(0.94, Math.max(0.245, pitch));
  change();
}
function tap(x, y) {
  if (state.paused) return;
  const rect = canvas.getBoundingClientRect();
  function near(point, r) {
    const pos = point.project(engine.camera);
    const cx = rect.left + rect.width * (0.5 + 0.5 * pos.x),
      cy = rect.top + rect.height * (0.5 - 0.5 * pos.y);
    return Math.hypot(cx - x, cy - y) < Math.max(24, (rect.width * r * cam.zoom) / 9.5);
  }
  if (near(V(-1.89, 2.64, -1.54), 0.7)) state.spin = state.t;
  else if (near(V(1.872, 0.39, 1.568), 0.58)) state.train = state.t;
  else if (near(V(-0.155, 0.4, 1.669), 0.47)) state.stack = state.t;
  else if (near(V(0.52, 0.58, 0.74), 0.65) && state.mode === 'play') state.game = state.t - 1.28;
  else if (near(V(0.453, 1.26, -1.98), 0.47)) {
    goal.time = goal.time > 0.76 ? 0.28 : 1;
    $('#time').value = Math.round(100 * goal.time);
  }
}
let grab = null;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  grab = { x: e.clientX, y: e.clientY, a: goal.yaw, b: goal.pitch };
};
canvas.onpointermove = (e) => {
  if (grab)
    orbit(
      grab.a + ((grab.x - e.clientX) / canvas.clientWidth) * 1.35,
      grab.b + ((e.clientY - grab.y) / canvas.clientHeight) * 0.86,
    );
};
canvas.onpointerup = (e) => {
  if (grab && Math.hypot(grab.x - e.clientX, grab.y - e.clientY) < 6) tap(e.clientX, e.clientY);
  grab = null;
};
canvas.onlostpointercapture = () => (grab = null);
canvas.ondblclick = toggleFocus;
canvas.onkeydown = (e) => {
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    orbit(
      goal.yaw + 0.1 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
      goal.pitch + 0.1 * ((e.key === 'ArrowUp') - (e.key === 'ArrowDown')),
    );
  }
  if (e.key === 'Home') $('#reset').click();
  if (e.key === 'Enter') toggleFocus();
};
const requested = params.get('scene');
for (const [mode, names] of Object.entries(scenes)) {
  if (!names.includes(requested)) continue;
  activity(mode, names.indexOf(requested) === 1, true);
  state.time = goal.time;
  state.rock = +feedingNow();
}
draw();
$('#status').hidden = true;
if (studio) window.studio = { rig: luna.rig, cam, state, goal, draw, engine, activity, focus };
else schedule();
