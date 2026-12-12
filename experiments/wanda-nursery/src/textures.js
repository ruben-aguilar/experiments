import * as T from 'three';
import { grain } from './surfaces.js';
import { paint, rand, mat, PI } from './art.js';
export function oak(ctx, x, y, w, h, shade = 0) {
  ctx.fillStyle = 'hsl(' + (29 + rand() * 3) + ' 61% ' + (52 + shade + rand() * 7) + '%)';
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.44;
  ctx.drawImage(grain.image, rand() * 512, rand() * 750, 507, 132, x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#9f562d99';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  for (let i = 0; i < 11; i++) {
    const t = x + rand() * w * 0.94,
      v = y + rand() * h;
    ctx.lineWidth = 0.6 + rand() * 2.2;
    ctx.strokeStyle = i % 2 ? '#b460283b' : '#ffeba53b';
    ctx.beginPath();
    ctx.moveTo(t, v);
    ctx.quadraticCurveTo(t + 24, v + rand() * 5 - 2, Math.min(x + w, t + rand() * w * 0.72), v);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe0a889';
  ctx.fillRect(x + 1, y + 1, w - 2, 1.8);
}
export const parquet = mat(
  '#fff',
  paint(1536, 1536, (ctx, w) => {
    const n = 12,
      d = w / n;
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++) {
        ctx.save();
        ctx.translate((col + 0.5) * d, (row + 0.5) * d);
        if ((row + col) % 2) ctx.rotate(PI / 2);
        const v = rand() * 6 - 4;
        for (let p = 0; p < 4; p++) oak(ctx, -d / 2, ((p - 2) * d) / 4, d, d / 4, v);
        ctx.restore();
      }
  }),
);
const paper = await new T.TextureLoader().loadAsync('./wallpaper.webp');
paper.wrapS = paper.wrapT = T.RepeatWrapping;
paper.anisotropy = 4;
export const wallpaper = mat('#fff', paper);
export const quilt = mat(
  '#fff',
  paint(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fff3d4';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 7; j++) {
        const x = ((i + 0.5) * w) / 14,
          y = ((j + 0.5) * h) / 7;
        ctx.fillStyle = (i + j) % 2 ? '#efc485' : '#daaf6a';
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k * PI) / 5,
            L = (i + j) % 2 ? 1.8 : k % 2 ? 2.45 : 5.7;
          ctx.lineTo(x + Math.sin(a) * L, y - Math.cos(a) * L);
        }
        ctx.fill();
      }
  }),
);
export const tartan = mat(
  '#fff',
  paint(300, 600, (ctx, w, h) => {
    ctx.fillStyle = '#699989';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i <= h; i += 60) {
      ctx.fillStyle = '#ffecb995';
      ctx.fillRect(i - 8, 0, 16, h);
      ctx.fillRect(0, i - 8, w, 16);
      ctx.fillStyle = '#254e4a77';
      ctx.fillRect(i + 14, 0, 4, h);
      ctx.fillRect(0, i + 14, w, 4);
    }
  }),
);
export const rug = mat('#fff', await new T.TextureLoader().loadAsync('../assets/nursery/rug.d1e1f3d22f2a4d705568ada845dc47d3.png'));
rug.uniforms.picture.value.anisotropy = 8;
