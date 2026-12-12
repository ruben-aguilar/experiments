import { inBrowser } from '../studio.mjs';
import { encode } from '../encode.mjs';

await inBrowser(async (page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('https://studio.local/ink/');
  await page.locator('#status').waitFor({ state: 'hidden', timeout: 15000 });
  await page.evaluate(async () => {
    const { illustration, sheet, lightFor } = await import('./illustration.js');
    await Promise.all([
      document.fonts.load('500 44px Inter'),
      document.fonts.load('500 70px Fredoka'),
    ]);
    const load = async (keys, get) =>
      Object.fromEntries(await Promise.all(keys.map(async (k) => [k, await get(k)])));
    const subjects = await load(['play', 'dad', 'right', 'sleep'], sheet);
    const lights = await load(['morning', 'day', 'sunset', 'night'], lightFor);
    const toys = await load(['chair', 'rings', 'train', 'mobile', 'twirl'], sheet);
    const frame = document.createElement('canvas'),
      film = document.createElement('canvas');
    frame.width = 1512;
    frame.height = 1442;
    film.width = 1080;
    film.height = 1350;
    const paint = illustration(frame);
    const ctx = film.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'high';
    const cuts = [
      [0, 0, 'play', 'morning', 'clear'],
      [2, 3.8, 'play', 'day', 'clear'],
      [9.25, 10.05, 'dad', 'day', 'rain'],
      [11.1, 12.65, 'dad', 'day', 'clear'],
      [15.22, 15.92, 'right', 'day', 'clear'],
      [18.3, 20.72, 'right', 'sunset', 'clear'],
      [21.37, 22.86, 'sleep', 'night', 'clear'],
      [25.84, 27.2, 'sleep', 'night', 'snow'],
    ];
    const titles = [
      [0, 2.14, 'Morning light'],
      [2.14, 5.63, 'Peekaboo!'],
      [5.63, 9.52, 'All aboard'],
      [9.52, 15.53, 'A bottle with Dad'],
      [15.53, 19.65, 'A quiet feed with Mom'],
      [19.65, 22.69, 'The last light of day'],
      [22.69, 30, 'Good night, Luna'],
    ];
    window.take = (i) => {
      const t = i / 30;
      const ease = (a, b) => {
        const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return u * u * u * (10 + u * (6 * u - 15));
      };
      const rug = ease(0.53, 3.21) - ease(6.7, 9.28);
      const seat = ease(10.21, 13.07) - ease(18.71, 21.5);
      const bed = ease(22.69, 25.32) - ease(26.65, 29.64);
      const full = 1 - rug - seat - bed;
      const zoom = 1 + 1.6 * (rug + seat + bed);
      const center = [
        512 * full + (505 + 24 * ease(5.43, 7.23)) * rug + 756 * seat + 528 * bed,
        524 * full + (704 + 34 * ease(5.43, 7.23)) * rug + 643 * seat + 433 * bed,
      ];
      const dusk = ease(18.3, 20.72),
        night = ease(21.37, 22.86);
      const mix = (from, to, n) => from.map((a, i) => Math.round(a + (to[i] - a) * n));
      const color = (from, to) => 'rgb(' + mix(from, to, night) + ')';
      ctx.fillStyle = color(mix([250, 246, 236], [252, 231, 212], dusk), [20, 30, 38]);
      ctx.fillRect(0, 0, 1080, 1350);
      const show = (index, opacity) => {
        const [, , scene, hour, weather] = cuts[index];
        paint({
          scene,
          subject: subjects[scene],
          toys,
          lights: lights[hour],
          hour,
          weather,
          t,
          zoom,
          center,
          trainAt: 5.72,
          ringsAt: 5.35,
          spinAt: 8.08,
        });
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(0, 157, 1080, 1030, 48);
        ctx.clip();
        ctx.globalAlpha = opacity;
        ctx.drawImage(frame, 0, 157, 1080, 1030);
        ctx.restore();
      };
      const index = cuts.findLastIndex(([, end]) => t >= end);
      show(index, 1);
      const next = cuts[index + 1];
      if (next && t > next[0]) show(index + 1, ease(next[0], next[1]));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '500 78px Fredoka';
      ctx.fillStyle = color([35, 61, 56], [246, 231, 195]);
      ctx.fillText('Wanda', 540, 85);
      ctx.font = '500 42px Inter';
      ctx.fillStyle = color([40, 104, 91], [181, 212, 196]);
      for (const [a, b, label] of titles) {
        if (t < a || t >= b) continue;
        ctx.globalAlpha = (a ? ease(a, a + 0.33) : 1) * (b === 30 ? 1 : 1 - ease(b - 0.33, b));
        ctx.fillText(label, 540, 1262 + (1 - ctx.globalAlpha) * 6);
      }
      ctx.globalAlpha = 1;
      return film.toDataURL('image/jpeg', 0.987).split(',')[1];
    };
  });
  await encode(page, 30, 'ink/wanda-ink.mp4');
});
