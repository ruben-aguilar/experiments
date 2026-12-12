import { inStudio } from './studio.mjs';
import { spawn } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { once } from 'node:events';
import { copyFileSync } from 'node:fs';

await inStudio(async (page) => {
  await page.evaluate(async () => {
    await document.fonts.load('500 44px Inter');
    await document.fonts.load('500 70px Fredoka');
    const { cam, state, engine, draw } = window.studio;
    const room = document.querySelector('#room');
    const film = document.createElement('canvas'),
      out = 1152;
    film.width = out;
    film.height = (out * 5) / 4;
    const ctx = film.getContext('2d', { alpha: false });
    ctx.scale(out / 1080, out / 1080);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    engine.resize(1800, 1600);
    const start = Date.UTC(2026, 11, 12, 9, 9, 4);
    window.take = function (i) {
      const t = i / 30;
      const e = (a, b) => {
        const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
        return u * u * u * (10 + u * (6 * u - 15));
      };
      const play = e(0.6, 4.14) - e(7.46, 10.65),
        village = e(7.84, 10.98) - e(11.57, 14.4);
      const feeding = e(13.13, 16.33) - e(20.24, 23.14);
      const nap = e(24.07, 27.7) - e(29.35, 32.81);
      const yaw =
        0.785 +
        play * (-0.24 + 0.098 * Math.cos(t * 0.72)) +
        village * 0.36 +
        feeding * (-0.407 + 0.13 * Math.cos(t * 0.51 - 1.6)) +
        nap * (0.018 + 0.12 * Math.sin(t * 0.62 + 1.6)) +
        0.052 * Math.sin(t * 0.84) * Math.sin((t / 33) * Math.PI);
      const pitch =
        0.526 +
        play * (-0.109 + 0.045 * Math.cos(t * 0.56)) +
        village * -0.171 +
        feeding * (-0.18 + 0.036 * Math.cos(t * 0.64)) +
        nap * (0.184 + 0.04 * Math.sin(t * 0.57));
      const rain = e(8.42, 10.88) - e(12.04, 15.46),
        snow = 0.9 * e(26.87, 31.43);
      const time =
        0.062 +
        0.214 * e(0.05, 5.63) +
        0.104 * e(12.7, 16.4) +
        0.263 * e(18.9, 22.94) +
        0.357 * e(23.61, 26.8);
      const zoom = 1 + 2.64 * (play + feeding + nap) + village * 1.34;
      Object.assign(cam, { yaw, pitch, zoom });
      const base = 1 - play - feeding - village - nap;
      cam.target.set(
        0.5 * play + 2.118 * feeding - 1.28 * nap - 2.338 * village,
        1.78 * base + 0.56 * play + 1.73 * feeding + 1.26 * nap + 2.105 * village,
        0.73 * play - 0.61 * feeding - 1.62 * nap + 0.51 * village,
      );
      Object.assign(state, {
        t,
        time,
        paused: false,
        clock: start + t * 1000,
        game: 1.41,
        spin: t < 23 ? 0.38 : 24.48,
        stack: t < 7 ? 0.99 : 7.78,
        train: 5.74,
        weatherName: rain > 0 ? 'rain' : snow > 0 ? 'snow' : 'clear',
        weather: rain * 0.87 + snow,
        rock: e(12.1, 13.4) - e(22.84, 24.3),
      });
      const modes = [
        ['play', false],
        ['bottle', true],
        ['nursing', true],
        ['sleep', false],
      ];
      const blends = [e(10.94, 11.86), e(17.67, 18.34), e(23.02, 23.8)];
      const idx = blends.filter((a) => a >= 1).length;
      function paint(mode, alpha) {
        [state.mode, state.side] = modes[mode];
        draw();
        ctx.save();
        if (alpha === 1) {
          ctx.fillStyle = document.body.style.backgroundColor;
          ctx.fillRect(0, 0, 1080, 1350);
        }
        ctx.beginPath();
        ctx.roundRect(0, 184, 1080, 960, 54);
        ctx.clip();
        ctx.globalAlpha = alpha;
        ctx.drawImage(room, 0, 184, 1080, 960);
        ctx.restore();
      }
      paint(idx, 1);
      if (blends[idx] > 0) paint(idx + 1, blends[idx]);
      const c = (l, d) =>
        'rgb(' + l.map((v, i) => Math.round(v + (d[i] - v) * state.night)).join(',') + ')';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '500 79px Fredoka';
      ctx.fillStyle = c([35, 61, 56], [224, 223, 207]);
      ctx.fillText('Wanda', 540, 102);
      ctx.font = '500 42px Inter';
      ctx.fillStyle = c([40, 104, 91], [164, 205, 183]);
      const words = [
        [0, 2.7, 'Morning light'],
        [2.7, 8.85, 'Peekaboo'],
        [8.85, 13.25, 'A passing shower'],
        [13.25, 17.92, 'Bottle time with Dad'],
        [17.92, 21.5, 'A quiet feed with Mom'],
        [21.5, 24.81, 'Golden hour'],
        [24.81, 33, 'Good night, Luna'],
      ];
      for (const [a, b, text] of words) {
        const alpha = (a === 0 ? 1 : e(a, a + 0.41)) * (b === 33 ? 1 : 1 - e(b - 0.41, b));
        if (alpha > 0) {
          ctx.globalAlpha = alpha;
          ctx.fillText(text, 540, 1238 + (1 - alpha) * 7);
        }
      }
      ctx.globalAlpha = 1;
      return film.toDataURL('image/jpeg', 0.986).split(',')[1];
    };
  });

  // Send the frames to the encoder in order. Only replace the last movie on success.
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '30',
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '18',
      '-color_range',
      'tv',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-an',
      '-metadata',
      'title=Wanda · Luna’s nursery',
      'dist/3d/wanda-3d.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  await once(encoder, 'spawn');
  const closed = once(encoder, 'close');
  async function* frames() {
    for (let i = 0; i < 33 * 30; i++) {
      const frame = await page.evaluate((i) => window.take(i), i);
      yield Buffer.from(frame, 'base64');
    }
  }
  await pipeline(frames(), encoder.stdin);
  const [code] = await closed;
  if (code !== 0) throw new Error('Video encoding failed');
  copyFileSync('dist/3d/wanda-3d.mp4', 'site/3d/wanda-3d.mp4');
});
