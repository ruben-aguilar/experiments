import * as T from 'three';
import {
  fade,
  PI,
  group,
  stage,
  mesh,
  mat,
  egg,
  curve,
  stick,
  box,
  plane,
  batch,
  star,
} from './art.js';

const loader = new T.TextureLoader();
const [fox, bunny, whale, balloon] = await Promise.all(
  ['fox', 'bunny', 'whale', 'balloon'].map(async (name) => {
    const tex = await loader.loadAsync('./' + name + '.webp');
    tex.anisotropy = 4;
    return mat('#fff', tex);
  }),
);
function picture(p, print, x, y, z, size, hang) {
  const f = group(p, x, y, z);
  box(f, '#9b5836', 0, 0, 0, size, size, 0.079, 0.014);
  box(f, '#e1a15e', 0, 0, 0.03, size - 0.018, size - 0.018, 0.046, 0.017);
  box(f, '#8e4d27', 0, 0, 0.048, size * 0.9, size * 0.9, 0.02, 0.006);
  box(f, '#ffeccd', 0, 0, 0.057, size * 0.88, size * 0.88, 0.013);
  plane(f, print, 0, 0, 0.064, size * 0.755, size * 0.755);
  if (hang) {
    const apex = [0, size * 0.74, -0.023];
    for (let s of [-1, 1]) stick(f, '#986142', [s * size * 0.43, size * 0.485, -0.021], apex, 0.009);
    egg(f, '#b66f30', ...apex, 0.034);
    egg(f, '#ffe299', 0, size * 0.75, 0.003, 0.014);
  }
  return f;
}
export function illustrations() {
  const back = group(stage, -2.945);
  back.rotation.y = PI / 2;
  picture(back, fox, 1.76, 2.43, 0, 0.907, true);
  picture(back, balloon, -2.561, 2.368, 0, 0.696, true);
  picture(back, whale, -2.54, 1.618, 0, 0.536, false);
  batch(back);
  const right = group(stage, 0, 0, -2.934);
  picture(right, bunny, 2.325, 2.99, 0, 0.848, true);
  // A miniature brass clip and a pair of swallows above the shelf.
  for (const side of [-1, 1]) {
    const bird = group(right, 1.635 + side * 0.063, 2.976 + side * 0.144, 0.042);
    bird.rotation.z = side * -0.168;
    const color = '#f9cf81';
    curve(
      bird,
      color,
      [
        [-0.092, 0.029, 0],
        [-0.04, 0.029, 0.008],
        [0, -0.013, 0.002],
        [0.042, 0.039, 0.008],
        [0.105, 0.056, 0],
      ],
      0.013,
      11,
    );
  }
  batch(right);
  const string = group(stage, -0.58, 2.591, -2.898);
  const point = (u) => [u * 1.011, 0.249 * u * u - 0.351, 0.068 * (1 - u * u)];
  curve(
    string,
    '#895737',
    Array.from({ length: 15 }, (_, i) => point(i / 7 - 1)),
    0.0085,
    30,
  );
  const flags = [];
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) / 4.7;
    const node = group(string, ...point(u));
    node.rotation.z = 0.42 * u;
    const f = new T.Shape();
    f.moveTo(-0.088, 0);
    f.lineTo(0.088, 0);
    f.lineTo(0, -0.211);
    f.closePath();
    mesh(
      node,
      new T.ExtrudeGeometry(f, { depth: 0.014, bevelEnabled: false }),
      ['#e8ac55', '#e68465', '#ffebca', '#4b8c81'][i % 4],
    );
    stick(node, '#fff0c8', [-0.072, -0.021, 0.016], [0.072, -0.021, 0.016], 0.005);
    if (i % 2 === 0) star(node, i === 2 || i === 6 ? '#de9151' : '#fff3c9', 0, -0.076, 0.016, 0.026);
    flags.push(batch(node));
  }
  for (const s of [-1, 1]) egg(string, '#ecc279', ...point(s), 0.038);
  const bulbs = [];
  for (let i = 0; i < 10; i++) {
    const [x, y, z] = point((i - 4.5) / 4.7);
    egg(string, mat('#e2aa5d', null, 'glow'), x, y, z + 0.014, 0.032);
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: fade,
        color: 0xffbb60,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    halo.position.set(x, y, z + 0.056);
    halo.layers.set(1);
    halo.scale.setScalar(0.54);
    string.add(halo);
    bulbs.push(halo);
  }
  return (t, state) => {
    flags.forEach((f, i) => {
      f.rotation.x = -0.088 + 0.087 * Math.sin(2.1 * t + i * 0.57);
    });
    bulbs.forEach((b, i) => {
      b.material.opacity = state.lamp * (0.58 + 0.128 * Math.cos(t * 2.35 + i * 1.56));
    });
  };
}
