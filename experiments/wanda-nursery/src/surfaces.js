import * as T from 'three';
import { paint, rand } from './art.js';

function tile(tex) {
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Distinct crossing threads, irregular slubs and a quiet diagonal stitch.
export function linen() {
  return tile(
    paint(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b9b9b9';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < 64; y++)
        for (let x = 0; x < 64; x++) {
          const v = 138 + rand() * 65;
          ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          ctx.fillRect(x * 8, y * 8, 8, 8);
          ctx.fillStyle = '#ffffff82';
          ctx.fillRect(x * 8, y * 8, (x + y) % 2 ? 6 : 3, (x + y) % 2 ? 3 : 6);
          ctx.fillStyle = '#1f1f1f49';
          ctx.fillRect(x * 8 + 4, y * 8 + 5, 4, 2);
        }
    }),
  );
}
export const grain = tile(await new T.TextureLoader().loadAsync('./oak.webp'));
export const woodColors = new Set([
  '#b06a3f',
  '#b77538',
  '#e1a15e',
  '#dea05a',
  '#c8854f',
  '#eca867',
  '#8f532f',
  '#d49151',
  '#e7a762',
  '#97502c',
  '#b47242',
  '#e9a962',
  '#c7894b',
  '#e8a65d',
  '#bb773e',
  '#bf814a',
  '#e7ae6a',
  '#ab663d',
  '#f1ae67',
  '#b67339',
  '#b46931',
  '#d29663',
  '#985424',
  '#bd8b5a',
  '#de905a',
  '#aa6032',
]);
export const clothColors = new Set([
  '#fff0cf',
  '#fff4d9',
  '#edd0a3',
  '#edc99b',
  '#edcda6',
  '#6daeee',
  '#547fa3',
  '#4a8275',
  '#e98d67',
  '#8bb2c4',
  '#89bca2',
  '#a8d7fc',
  '#c3844c',
  '#fff1d2',
]);
export function prepareUV(g, type) {
  if (type !== 1) return;
  // Run the grain down the long axis of each piece before merging parts.
  const p = g.attributes.position,
    uv = g.attributes.uv;
  g.computeBoundingBox();
  const size = g.boundingBox.getSize(new T.Vector3());
  const long = size.x >= size.y && size.x >= size.z ? 0 : size.z > size.y ? 2 : 1;
  if (Math.max(size.x, size.y, size.z) < 0.09) return;
  const offset = rand();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const u = long === 0 ? x : long === 1 ? y : z;
    const v = long === 0 ? y + z : long === 1 ? x + z : x + y;
    uv.setXY(i, u * 0.667 + offset, v * 1.17 + offset * 0.74);
  }
}
