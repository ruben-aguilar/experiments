import { writeFileSync, mkdirSync } from 'node:fs';
import { studio } from './studio.mjs';
import { clips } from '../../site/ink/clips.js';

const dir = 'site/ink/frames';
mkdirSync(dir, { recursive: true });
await studio(async (page) => {
  const names = process.argv.slice(2);
  for (const name of names.length ? names : Object.keys(clips)) {
    const clip = clips[name];
    if (!clip) throw Error('Unknown layer ' + name);
    const data = await page.evaluate(
      ({ name, clip }) => {
        const {
          layer,
          rect = [0, 0, 1024, 1024],
          seconds = 0,
          cols = 1,
          rows = 1,
          scale = 2,
          dusk,
          night,
          morning,
        } = clip;
        const mode = ['sleep', 'feed'].includes(layer) ? name : 'play';
        const w = rect[2] * scale,
          h = rect[3] * scale;
        if (!Number.isInteger(w) || !Number.isInteger(h))
          throw Error('Fractional frame size: ' + name);
        const sheet = document.createElement('canvas');
        sheet.width = cols * w;
        sheet.height = rows * h;
        if (Math.max(sheet.width, sheet.height) > 4096) throw Error('Oversize texture');
        const ctx = sheet.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        for (let i = 0; i < cols * rows; i++) {
          const frame = window.render({
            layer,
            mode,
            rect,
            t: (i * seconds) / (cols * rows),
            loop: seconds,
            dusk,
            night,
            morning,
            size: scale * (layer === 'room' ? 1.5 : 2),
          });
          ctx.drawImage(frame, (i % cols) * w, Math.floor(i / cols) * h, w, h);
        }
        // Leave space between poses for bilinear filtering on high-DPI screens.
        if (seconds) {
          const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height);
          for (let y = 0; y < sheet.height; y++) {
            for (let x = 0; x < sheet.width; x++) {
              if (x % w && (x + 1) % w && y % h && (y + 1) % h) continue;
              if (data[4 * (x + y * sheet.width) + 3] > 8)
                throw Error('Clipped ' + name + ' at ' + [x, y]);
            }
          }
        }
        const url = sheet.toDataURL('image/webp', layer === 'room' ? 0.96 : 0.92);
        if (!url.startsWith('data:image/webp;')) throw Error('WebP encoding failed');
        return url.split(',')[1];
      },
      { name, clip },
    );
    const bytes = Buffer.from(data, 'base64');
    writeFileSync(dir + '/' + name + '.webp', bytes);
    console.log(name, bytes.length);
  }
});
