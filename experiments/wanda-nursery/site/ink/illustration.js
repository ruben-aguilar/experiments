import { clips } from './clips.js';

const sky = {
  day: 'day.b2d3c0dc28e57bf7503518bbacca563d',
  morning: 'morning.375bd60a3e95587643dfd3a0285e4316',
  sunset: 'goldenHour.e6321650278b81f028783aecde5ea828',
  night: 'night.b828a1f06c4573ca902dbbacc642e69d',
};
const TAU = Math.PI * 2;
const wrap = (t, period) => ((t % period) + period) % period;
const alpha = (ctx, a) => (ctx.globalAlpha = Math.max(0, Math.min(1, a)));
const seed = (i) => wrap(13047.29 * Math.sin(i * 37.75), 1);

function load(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}
export const sheet = (name) => load('./frames/' + name + '.webp');
export function lightFor(hour) {
  return Promise.all([sheet(hour), load('../assets/window-moments/' + sky[hour] + '.png')]);
}

function skyView(ctx, landscape, t, weather) {
  ctx.save();
  ctx.beginPath();
  // Follow the slope of the left wall, inside the roof line. The trim
  // hides the margin around the glass when we lay the room over the sky.
  ctx.moveTo(145, 340);
  ctx.lineTo(380, 200);
  ctx.lineTo(380, 393);
  ctx.lineTo(145, 533);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(landscape, 92 + Math.sin(t * 0.16) * 12, 187, 344, 344);
  if (weather !== 'clear') {
    const snow = weather === 'snow',
      storm = weather === 'storm',
      fog = weather === 'fog';
    ctx.fillStyle = fog ? '#e1e9e9aa' : storm ? '#1e2b4fbc' : snow ? '#8aa9c481' : '#697e95a1';
    ctx.fillRect(145, 198, 256, 331);
    if (storm) {
      alpha(ctx, 0.39 * Math.exp(-10 * wrap(t, 6.6)));
      ctx.fillStyle = '#ffefd6';
      ctx.fillRect(145, 198, 256, 331);
      alpha(ctx, 1);
    }
    for (let i = 1; i <= 88; i++) {
      const p = seed(i),
        q = seed(i + 100);
      const y = 187 + wrap(q * 367 + t * (snow ? 14 + 17 * p : storm ? 513 : 340), 364);
      const x = 139 + wrap(p * 275 + (snow ? 14 * Math.sin(t * 0.86 + i) : -0.17 * y), 275);
      if (snow) {
        ctx.fillStyle = '#fffef1';
        ctx.beginPath();
        ctx.arc(x, y, 0.88 + q * 2.35, 0, TAU);
        ctx.fill();
      } else if (weather === 'rain' || storm) {
        ctx.strokeStyle = '#e2f5ffb7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 12 + q * 7);
        ctx.stroke();
      } else {
        const h = wrap(289 * p + t * (5 + q * 6), 300) + 99;
        ctx.fillStyle = fog ? '#fffef22d' : '#fffdf33d';
        ctx.beginPath();
        ctx.ellipse(h, 189 + q * 344, 41, 9 + p * 11, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, '#ffb54500');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function atmosphere(ctx, t, scene, hour, weather) {
  ctx.save();
  if (hour === 'night' || hour === 'sunset') {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 685, 506, 118 + 3 * Math.sin(t * 1.6), '#ffb73b42');
    glow(ctx, 685, 515, 50, '#ffb73b53');
    if (hour === 'night') glow(ctx, 495, 425, 114, '#a8c9ff36');
  }
  if (hour !== 'night' && weather === 'clear') {
    ctx.globalCompositeOperation = 'source-atop';
    const sun = hour === 'sunset' ? '#ffcd8044' : '#fffed639';
    glow(ctx, 311 + 7 * Math.sin(t * 0.38), 317, 92 + 4 * Math.sin(t * 0.67), sun);
    for (let i = 0; i < 32; i++) {
      const q = seed(i + 13),
        p = seed(i + 123);
      alpha(ctx, 0.72 * Math.sin(t * 0.81 + i) ** 2);
      const x = 175 + q * 517 + 12 * Math.sin(t * 0.34 + i),
        y = 371 + p * 410 + 15 * Math.cos(t * 0.62 + i);
      ctx.fillStyle = '#fffacf';
      ctx.beginPath();
      ctx.arc(x, y, 0.61 + q * 1.29, 0, TAU);
      ctx.fill();
    }
  }
  if (scene === 'sleep') {
    ctx.fillStyle = '#ffe2a1';
    ctx.font = '500 23px Fredoka, sans-serif';
    for (let i = 0; i < 3; i++) {
      const u = wrap(t / 4 + i / 3, 1);
      ctx.save();
      alpha(ctx, Math.sin(Math.PI * u));
      ctx.translate(520 + 52 * u + 5 * Math.sin(TAU * u), 384 - 91 * u);
      ctx.rotate(0.17 * Math.cos(u * TAU));
      ctx.scale(0.6 + 0.65 * u, 0.6 + 0.65 * u);
      ctx.fillText('z', 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

function frame(ctx, name, image, elapsed) {
  const { rect, cols = 1, rows = 1, seconds } = clips[name];
  const w = image.width / cols,
    h = image.height / rows;
  const n = seconds
    ? Math.floor((wrap(elapsed, seconds) / seconds) * cols * rows) % (cols * rows)
    : 0;
  ctx.drawImage(image, (n % cols) * w, Math.floor(n / cols) * h, w, h, ...rect);
}
export function illustration(canvas) {
  const ctx = canvas.getContext('2d');
  const actors = document.createElement('canvas');
  const ink = actors.getContext('2d');
  return function paint({
    scene,
    subject,
    toys,
    lights,
    hour,
    weather,
    t,
    playAt = 0,
    trainAt = -20,
    ringsAt = -20,
    spinAt = null,
    zoom = 1,
    center = [512, 524],
  }) {
    if (actors.width !== canvas.width || actors.height !== canvas.height) {
      actors.width = canvas.width;
      actors.height = canvas.height;
    }
    const scale = (canvas.width / 1024) * zoom;
    for (const c of [ctx, ink]) {
      c.resetTransform();
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.translate(canvas.width / 2, canvas.height / 2);
      c.scale(scale, scale);
      c.translate(-center[0], -center[1]);
    }
    const [room, landscape] = lights;
    skyView(ctx, landscape, t, weather);
    ctx.drawImage(room, 0, 0, 1024, 1024);
    if (scene === 'play' || scene === 'sleep') frame(ink, 'chair', toys.chair, 0);
    frame(ink, scene, subject, t - playAt);
    const age = spinAt === null ? t : t - spinAt;
    if (spinAt !== null && toys.twirl && age >= 0 && age < clips.twirl.seconds)
      frame(ink, 'twirl', toys.twirl, age);
    else frame(ink, 'mobile', toys.mobile, age);
    for (const [name, start] of [
      ['rings', ringsAt],
      ['train', trainAt],
    ]) {
      const dt = t - start;
      frame(ink, name, toys[name], dt >= 0 && dt < clips[name].seconds ? dt : 0);
    }
    // A shared transparent layer lets the same moving drawings take on the
    // colours of a new light without keeping four copies of each sequence.
    if (hour !== 'day') {
      ink.globalCompositeOperation = 'source-atop';
      if (hour === 'night') {
        // Keep the side of the chair nearest the lamp warm. Let moonlight
        // reach the crib and the opposite corner of the floor.
        const lamplight = ink.createRadialGradient(685, 506, 30, 685, 506, 270);
        lamplight.addColorStop(0, '#ffb45743');
        lamplight.addColorStop(0.52, '#583d6745');
        lamplight.addColorStop(1, '#21346e85');
        ink.fillStyle = lamplight;
      } else ink.fillStyle = hour === 'sunset' ? '#ef763634' : '#ffce8214';
      ink.fillRect(0, 0, 1024, 1024);
      ink.globalCompositeOperation = 'source-over';
    }
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(actors, 0, 0);
    ctx.restore();
    ctx.globalCompositeOperation = 'source-atop';
    if (hour === 'morning') {
      glow(ctx, 279, 357, 290, '#fff9cd36');
    }
    if (weather !== 'clear') {
      ctx.fillStyle =
        weather === 'storm' ? '#26355748' : weather === 'fog' ? '#ececdc2a' : '#4663851b';
      ctx.fillRect(0, 0, 1024, 1024);
    }
    ctx.globalCompositeOperation = 'source-over';
    atmosphere(ctx, t, scene, hour, weather);
  };
}
