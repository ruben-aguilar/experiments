const canvas = document.querySelector('canvas');
const peaks = document.querySelector('#height');
const palette = document.querySelector('#palette');
const colors = [
  ['#171640', '#733787', '#ff727d', '#ffce80', '#fff6ad', '#ff9868', '#642374', '#130d32', '#b08bff'],
  ['#072343', '#20618c', '#5bcaca', '#ffe4ad', '#fffada', '#ffba83', '#126f85', '#061934', '#77ece3'],
  ['#27154b', '#6451b3', '#dd92f3', '#ffbbb9', '#fff6ec', '#ffa7db', '#50278d', '#100f38', '#8cb1ff'],
  ['#321636', '#ac3d59', '#ff8b56', '#ffe39b', '#fffcca', '#ffcd57', '#8f2f47', '#210e29', '#ff9364']
];
let scheme = 0;
let seed = 121;
let sunX = .56;
let sunY = .39;

// A fixed seed keeps each ridge in place when the sun moves or the window resizes.
function randomSource(state) {
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function terrain(random) {
  const values = Array.from({ length: 1024 }, random);
  return x => {
    let y = 0;
    for (let frequency = 4; frequency <= 512; frequency *= 2) {
      const t = x * frequency;
      const i = Math.floor(t);
      const f = t - i;
      const blend = f * f * (3 - 2 * f);
      y += (values[i] * (1 - blend) + values[i + 1] * blend - .5) / frequency ** .86;
    }
    return y;
  };
}

function paint(target) {
  const ctx = target.getContext('2d');
  const w = target.width, h = target.height;
  const x = w * sunX, y = h * sunY, r = Math.min(w * .155, h * .185);
  const [night, sky, horizon, glow, sun, base, ridge, floor, line] = colors[scheme];
  const random = randomSource(seed);
  const gradient = (top, bottom, ...stops) => {
    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color));
    return fill;
  };
  ctx.fillStyle = gradient(0, h * .74, night, sky, horizon, glow);
  ctx.fillRect(0, 0, w, h);
  const light = ctx.createRadialGradient(x, y, r * .8, x, y, r * 3.3);
  light.addColorStop(0, glow + 'dc');
  light.addColorStop(.42, horizon + '70');
  light.addColorStop(1, horizon + '00');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 520; i++) {
    const sx = random() * w, sy = random() * h * .48;
    const size = (.3 + random() ** 6 * 1.3) * h / 660;
    ctx.fillStyle = 'rgba(255,255,255,' + (1 - sy / (.48 * h)) * random() + ')';
    ctx.fillRect(sx, sy, size, size);
    if (i % 31 === 0) {
      ctx.fillRect(sx - size * 4, sy, size * 9, size);
      ctx.fillRect(sx, sy - size * 4, size, size * 9);
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = gradient(y - r, y + r, sun, glow, base);
  ctx.fillRect(x - r, y - r, r * 2, r);
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(x - r, y + i * r / 10, r * 2, r * (.098 - i * .006));
  }
  ctx.restore();

  for (let i = 0; i < 45; i++) {
    const left = random() * w, top = (.2 + random() * .32) * h;
    ctx.fillStyle = glow + '30';
    ctx.beginPath();
    ctx.ellipse(left, top, w * random() ** 2 * .09, random() * h * .0016, 0, 0, 2 * Math.PI);
    ctx.fill();
  }

  // Draw from the horizon towards the viewer. Each layer hides the lines behind it.
  for (let layer = 0; layer < 9; layer++) {
    const noise = terrain(random);
    const profile = new Path2D();
    const depth = layer / 8;
    const level = .54 + depth * .46;
    const strength = (.15 + Number(peaks.value) / 58) * Math.min(1, Math.sqrt(w / h));
    for (let i = 0; i <= 1200; i++) {
      const t = i / 1200;
      const valley = .16 * Math.abs(2 * t - 1) ** 1.5;
      const wave = .046 * Math.sin(t * 11 + layer * 1.6);
      const offset = noise(t) * (.8 - depth * .56) + wave - valley;
      profile.lineTo(t * w, h * (level + offset * strength));
    }
    const mountain = new Path2D(profile);
    mountain.lineTo(w, h);
    mountain.lineTo(0, h);
    mountain.closePath();
    ctx.fillStyle = gradient(h * (level - .32), h * (level + .17), layer < 4 ? horizon : ridge, floor);
    ctx.fill(mountain);
    ctx.fillStyle = floor;
    ctx.globalAlpha = depth * .65;
    ctx.fill(mountain);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = layer < 4 ? glow : line;
    ctx.lineWidth = Math.max(.8, h / 810);
    for (let j = 0; j < 23; j++) {
      ctx.save();
      ctx.translate(0, h * (.006 + depth * .007) * j);
      ctx.globalAlpha = (j === 0 ? .8 : .36 * (1 - j / 23)) * (.5 + depth * .5);
      ctx.stroke(profile);
      ctx.restore();
    }
  }
}

function render() {
  const ratio = Math.min(2, window.devicePixelRatio, 2560 / canvas.clientWidth);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  paint(canvas);
  palette.querySelector('span').style.background = 'linear-gradient(135deg,' + colors[scheme].slice(1, 5).join(',') + ')';
}

function move(x, y) {
  sunX = Math.max(.05, Math.min(.95, x));
  sunY = Math.max(.05, Math.min(.62, y));
  render();
}
function point(event) {
  move(event.clientX / canvas.clientWidth, event.clientY / canvas.clientHeight);
}
canvas.onpointerdown = event => {
  canvas.setPointerCapture(event.pointerId);
  point(event);
};
canvas.onpointermove = event => {
  if (canvas.hasPointerCapture(event.pointerId)) point(event);
};
canvas.onkeydown = event => {
  const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!step) return;
  event.preventDefault();
  move(sunX + step[0] * .02, sunY + step[1] * .02);
};
peaks.oninput = render;
palette.onclick = () => {
  scheme = (scheme + 1) % colors.length;
  render();
};
document.querySelector('#generate').onclick = () => {
  seed = Math.floor(Math.random() * 2 ** 32);
  render();
};
document.querySelector('#save').onclick = () => {
  const link = document.createElement('a');
  link.download = 'afterglow.png';
  link.href = canvas.toDataURL();
  link.click();
};
window.addEventListener('resize', render);
render();
