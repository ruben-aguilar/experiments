import { clips } from './clips.js';
import { illustration, lightFor, sheet } from './illustration.js';

const $ = (q) => document.querySelector(q);
const canvas = $('#room'),
  overlay = $('#transition'),
  status = $('#status');
const paint = illustration(canvas);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const group = {
  play: 'play',
  sleep: 'sleep',
  bottle: 'bottle',
  dad: 'bottle',
  left: 'left',
  right: 'left',
};
const focusPoints = { play: [509, 711], sleep: [524, 440], bottle: [767, 640], left: [767, 640] };
const home = [512, 524];
const requested = new URLSearchParams(location.search).get('scene');
const backgrounds = { day: '#f8f5ef', morning: '#fff5df', sunset: '#fce7d4', night: '#141e26' };
const state = { t: 0, scene: null, toys: {}, zoom: 1, center: home, weather: 'clear' };
let paused = motion.matches,
  focus = false,
  stamp = 0,
  raf = 0,
  revision = 0;
let day = 'day';
const cfg = { scene: Object.hasOwn(group, requested) ? requested : 'play', hour: day };
const periods = new Map();
const getLight = (h) => {
  if (!periods.has(h))
    periods.set(
      h,
      lightFor(h).catch((e) => {
        periods.delete(h);
        throw e;
      }),
    );
  return periods.get(h);
};
const toys = Promise.all(
  ['chair', 'mobile', 'rings', 'train'].map(async (name) => (state.toys[name] = await sheet(name))),
);
function draw() {
  if (!state.subject || !canvas.width || !canvas.height) return;
  state.zoom = focus ? 2.36 : 1;
  state.center = focus ? focusPoints[group[state.scene]] : home;
  paint(state);
}
function tick(now) {
  if (now - stamp >= 1000 / 30 - 1) {
    state.t += Math.min(0.1, (now - stamp) / 1000);
    stamp = now;
    draw();
  }
  raf = requestAnimationFrame(tick);
}
function run() {
  cancelAnimationFrame(raf);
  if (!paused && !document.hidden && state.subject) {
    stamp = performance.now();
    raf = requestAnimationFrame(tick);
  }
  $('#pause').setAttribute('aria-pressed', String(paused));
  $('#pause').title = paused ? 'Resume' : 'Pause';
  $('#pause').setAttribute('aria-label', $('#pause').title);
}
function fade() {
  if (motion.matches || paused || !state.subject) return;
  overlay.width = canvas.width;
  overlay.height = canvas.height;
  overlay.getContext('2d').drawImage(canvas, 0, 0);
  overlay.getAnimations().forEach((a) => a.cancel());
  overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
}
function controls() {
  const { scene } = cfg;
  for (const button of document.querySelectorAll('nav button'))
    button.setAttribute('aria-pressed', String(button.dataset.mode === group[scene]));
  $('#parent').hidden = group[scene] !== 'bottle';
  $('#side').hidden = group[scene] !== 'left';
  if (!$('#parent').hidden) $('#parent').value = scene;
  if (!$('#side').hidden) $('#side').value = scene;
  $('#time').disabled = scene === 'sleep';
  $('#time').value = cfg.hour;
  const q = scene === 'play' ? '' : '?scene=' + scene;
  $('#original').href = '../' + q;
  $('#model').href = '../3d/' + q;
}
async function setScene(scene) {
  const id = ++revision,
    hour = scene === 'sleep' ? 'night' : day;
  Object.assign(cfg, { scene, hour });
  controls();
  const waiting = setTimeout(() => {
    if (id === revision) {
      status.textContent = 'Opening the nursery…';
      status.hidden = false;
    }
  }, 450);
  try {
    // Keep only the selected activity sheet decoded. Ignore a late response
    // if the user has already chosen another activity.
    const [subject, lights] = await Promise.all([
      scene === state.scene ? state.subject : sheet(scene),
      getLight(hour),
      toys,
    ]);
    if (id !== revision) return;
    fade();
    if (scene !== state.scene) state.playAt = state.t;
    Object.assign(state, { scene, hour, subject, lights });
    document.body.classList.toggle('dark', hour === 'night');
    document.body.style.backgroundColor = backgrounds[hour];
    document.querySelector('meta[name=theme-color]').content = backgrounds[hour];
    status.hidden = true;
    draw();
    canvas.dataset.hour = hour;
    canvas.setAttribute(
      'aria-label',
      `Luna’s nursery, ${hour}. Tap the toys or the moon mobile. Press Enter for a close-up.`,
    );
    run();
  } catch (error) {
    if (id === revision) {
      status.textContent = 'Could not load this scene. Reload to try again.';
      status.hidden = false;
      console.error(error);
    }
  } finally {
    clearTimeout(waiting);
  }
}
function zoom() {
  fade();
  focus = !focus;
  $('#focus').setAttribute('aria-pressed', String(focus));
  draw();
}
function resize() {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  const scale = Math.min(3, Math.max(1.5, devicePixelRatio), 1920 / canvas.clientWidth);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  draw();
}
new ResizeObserver(resize).observe(canvas);
resize();
motion.onchange = () => {
  paused = motion.matches;
  run();
};
document.addEventListener('visibilitychange', run);
$('#focus').onclick = zoom;
$('#pause').onclick = () => {
  paused = !paused;
  run();
};
$('#parent').onchange = $('#side').onchange = (e) => setScene(e.target.value);
$('#weather').onchange = (e) => {
  state.weather = e.target.value;
  draw();
};
$('#time').onchange = (e) => {
  day = e.target.value;
  setScene(cfg.scene);
};
for (const button of document.querySelectorAll('nav button'))
  button.onclick = () => setScene(button.dataset.mode);
canvas.onkeydown = (e) => {
  if (e.key === 'Enter') zoom();
};
canvas.onclick = async (e) => {
  if (!state.subject) return;
  const rect = canvas.getBoundingClientRect();
  const scale = 1024 / (rect.width * state.zoom);
  const x = state.center[0] + (e.clientX - rect.left - rect.width / 2) * scale;
  const y = state.center[1] + (e.clientY - rect.top - rect.height / 2) * scale;
  const near = (u, v, r) => Math.hypot(u - x, v - y) < r;
  if (near(685, 523, 53) && state.scene !== 'sleep') {
    day = day === 'night' ? 'day' : 'night';
    return setScene(cfg.scene);
  }
  if (paused) return zoom();
  if (near(369, 721, 66)) {
    if (state.t - (state.ringsAt ?? -10) >= clips.rings.seconds) state.ringsAt = state.t;
  } else if (near(594, 786, 72)) {
    if (state.t - (state.trainAt ?? -10) >= clips.train.seconds) state.trainAt = state.t;
  } else if (near(488, 242, 84)) {
    if (state.t - (state.spinAt ?? -10) < clips.twirl.seconds) return;
    try {
      state.toys.twirl ??= await sheet('twirl');
      state.spinAt = state.t;
    } catch (error) {
      console.error(error);
    }
  } else if (near(509, 707, 70) && state.scene === 'play') state.playAt = state.t - 1.28;
  else zoom();
};
setScene(cfg.scene);
