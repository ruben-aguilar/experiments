import * as T from 'three';
import { PI, TAU, group, mesh, mat, paint, egg, curve, stick, box, cyl, oval, rand } from './art.js';

const ochre = '#d88838',
  gold = '#f5b948',
  copper = '#ad602f',
  honey = '#e9a962',
  ivory = '#fff3d4',
  green = '#498269',
  rose = '#e6885f',
  walnut = '#794229';
export function turned(p, x, y, z, profile, color) {
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    16,
  );
  return mesh(p, g, color, x, y, z);
}
export function carvedCrib(p) {
  for (const s of [-1, 1])
    for (const q of [-1, 1]) {
      const x = s * 1.193,
        z = q * 0.644;
      box(p, honey, x, 1.489, z, 0.149, 0.032, 0.148, 0.01);
      box(p, copper, x, 1.551, z, 0.149, 0.031, 0.148, 0.008);
      turned(
        p,
        x,
        1.612,
        z,
        [
          [0.061, 0],
          [0.06, 0.029],
          [0.03, 0.057],
          [0.042, 0.079],
        ],
        honey,
      );
      egg(p, '#e1a15e', x, 1.729, z, 0.067, 0.073, 0.067);
      oval(p, copper, x, 1.677, z, 0.044, 0.008);
      box(p, copper, x, 0.272, z, 0.139, 0.029, 0.139, 0.004);
      box(p, honey, x, 0.309, z, 0.146, 0.039, 0.146, 0.012);
      for (const yy of [0.376, 1.336]) {
        egg(p, '#b67339', x, yy, z + q * 0.067, 0.026, 0.026, 0.009);
        egg(p, '#edb768', x, yy, z + q * 0.073, 0.017, 0.017, 0.009);
        egg(p, '#bb743d', x + s * 0.065, yy, z, 0.011, 0.024, 0.024);
      }
    }
  for (const s of [-1, 1]) {
    const h = s > 0 ? 1.26 : 1.365;
    box(p, '#b46931', 0, h - 0.049, s * 0.655, 2.284, 0.026, 0.121, 0.009);
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.172,
        z = s * 0.645;
      for (const y of [0.563, h - 0.126]) {
        cyl(p, honey, x, y, z, 0.052, 0.04, 0.052, 12);
        cyl(p, copper, x, y - 0.02, z, 0.045, 0.009, 0.045, 12);
        egg(p, honey, x, y + 0.015, z, 0.05, 0.039, 0.05);
      }
    }
    for (let i = -3; i <= 3; i++)
      for (const y of [0.565, 1.312]) cyl(p, honey, s * 1.195, y, i * 0.166, 0.053, 0.044, 0.053, 12);
    box(p, '#f4b568', 0, 0.431, s * 0.701, 2.267, 0.024, 0.014, 0.005);
    box(p, '#97552c', 0, 0.317, s * 0.701, 2.25, 0.017, 0.014, 0.005);
    box(p, '#b77538', 0, 0.208, s * 0.565, 2.27, 0.176, 0.103, 0.015);
    box(p, '#dea05a', 0, 0.211, s * 0.62, 2.142, 0.136, 0.021, 0.01);
    for (const x of [-0.572, 0.572]) {
      egg(p, walnut, x, 0.216, s * 0.65, 0.05, 0.042, 0.034);
      egg(p, honey, x, 0.216, s * 0.671, 0.036, 0.03, 0.021);
    }
  }
}
export function padded(p, w, h, r, depth, c) {
  const points = [];
  for (let i = 0; i < 4; i++) {
    const t = -PI * 0.5 + i * PI * 0.5;
    const x = (i < 2 ? 1 : -1) * (w / 2 - r),
      y = (i === 1 || i === 2 ? 1 : -1) * (h / 2 - r);
    for (let j = 0; j <= 4; j++) {
      const a = t + (j * PI) / 8;
      points.push([x + r * Math.cos(a), y + r * Math.sin(a), depth]);
    }
  }
  points.push(points[0]);
  return curve(p, c, points, 0.011, 66);
}
export function upholstery(p, back) {
  const panel = group(back, 0, 0.7, 0.136);
  padded(panel, 1.221, 1.26, 0.152, 0, '#c9a477');
  for (const x of [-0.32, 0, 0.32])
    for (const y of [0.68, 1.05]) {
      oval(back, '#cc9a70', x, y, 0.192, 0.042, 0.008, true);
      egg(back, '#fae3b2', x, y, 0.203, 0.026, 0.026, 0.011);
      for (const i of [-1, 1]) {
        curve(
          back,
          '#eacda6',
          [
            [x + i * 0.032, y + 0.031, 0.195],
            [x + i * 0.075, y + 0.081, 0.193],
            [x + i * 0.104, y + 0.12, 0.19],
          ],
          0.006,
          5,
        );
        curve(
          back,
          '#eacda6',
          [
            [x + i * 0.032, y - 0.031, 0.195],
            [x + i * 0.075, y - 0.081, 0.193],
            [x + i * 0.104, y - 0.12, 0.19],
          ],
          0.006,
          5,
        );
      }
    }
  for (const s of [-1, 1]) {
    const front = group(p, s * 0.614, 0.771, 0.673);
    padded(front, 0.191, 0.51, 0.077, 0, '#cfa477');
    const side = group(p, 0.742 * s, 0.796, 0);
    side.rotation.y = (s * PI) / 2;
    padded(side, 1.204, 0.535, 0.085, 0, '#cca478');
    box(p, '#ab663d', 0.617 * s, 0.427, 0.003, 0.121, 0.071, 1.289, 0.022);
    for (const q of [-1, 1]) {
      const leg = group(p, s * 0.517, 0.064, q * 0.473);
      leg.rotation.x = -q * 0.186;
      turned(
        leg,
        0,
        0,
        0,
        [
          [0.047, 0],
          [0.063, 0.033],
          [0.066, 0.062],
          [0.034, 0.093],
          [0.05, 0.137],
          [0.057, 0.211],
          [0.079, 0.246],
          [0.065, 0.276],
          [0.078, 0.313],
        ],
        honey,
      );
      oval(leg, copper, 0, 0.218, 0, 0.056, 0.011);
    }
  }
}
export function cushion(p) {
  const pillow = group(p, -0.091, 1.13, -0.032);
  pillow.rotation.z = -0.13;
  pillow.rotation.x = -0.3;
  const fabric = paint(512, 350, (ctx, w, h) => {
    ctx.fillStyle = '#729b87';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = (i + j) % 2 ? '#87ad94' : '#648e77';
        ctx.beginPath();
        ctx.arc(i * 42, j * 44, 4, 0, TAU);
        ctx.fill();
      }
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#e7e5b7';
    ctx.setLineDash([11, 7]);
    ctx.strokeRect(43, 38, w - 86, h - 76);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffde89';
    ctx.beginPath();
    ctx.arc(246, 175, 97, 0.95, 5.69);
    ctx.bezierCurveTo(213, 107, 213, 218, 302, 254);
    ctx.fill();
    for (const [x, y, a] of [
      [342, 139, 43],
      [308, 197, 21],
      [127, 117, 18],
      [381, 223, 14],
      [136, 235, 23],
    ]) {
      ctx.fillStyle = '#ffecc2';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        let t = (i * PI) / 5,
          L = a * (i % 2 ? 0.434 : 1);
        ctx.lineTo(x + Math.sin(t) * L, y - Math.cos(t) * L);
      }
      ctx.fill();
    }
  });
  box(pillow, mat('#fff', fabric), 0, 0, 0, 0.706, 0.482, 0.237, 0.109);
  padded(pillow, 0.687, 0.469, 0.076, 0, '#517968');
  return pillow;
}
export function readingTable(p) {
  box(p, '#b06a3f', 0, 0.194, 0, 0.663, 0.059, 0.61, 0.013);
  for (const [y, c, ang, len] of [
    [0.28, green, 0.08, 0.428],
    [0.346, rose, -0.069, 0.381],
    [0.411, gold, 0.021, 0.395],
  ]) {
    const book = group(p, 0, y, 0.034);
    book.rotation.y = ang;
    box(book, c, 0, 0, 0, len, 0.063, 0.389, 0.008);
    box(book, ivory, 0.012, 0, 0, len - 0.008, 0.037, 0.376, 0.004);
    box(book, ivory, len * 0.22, 0, 0.199, 0.078, 0.016, 0.005);
  }
  for (const side of [-1, 1]) {
    box(p, '#b06a3f', 0.303 * side, 0.61, 0.338, 0.013, 0.138, 0.016);
    box(p, '#c88842', 0.318 * side, 0.613, 0.002, 0.023, 0.052, 0.64, 0.006);
  }
  oval(p, '#f7be69', 0, 0.83, 0, 0.149, 0.021);
  oval(p, '#f6c477', 0, 0.973, 0, 0.113, 0.012);
  const drop = group(p, -0.227, 1.103, 0.103);
  stick(drop, '#d7ad60', [0, 0, 0], [0, -0.179, 0], 0.007);
  for (let i = 1; i <= 5; i++) egg(drop, gold, 0, -0.026 * i, 0, 0.013);
  egg(drop, honey, 0, -0.186, 0, 0.03, 0.048, 0.03);
  for (let i = 0; i < 14; i++) {
    const theta = (i * TAU) / 14;
    const a = group(p, 0.265 * Math.sin(theta), 1.122, 0.265 * Math.cos(theta));
    a.rotation.y = theta;
    const leaf = egg(a, '#cb8437', 0, 0, 0, 0.013, 0.037, 0.01);
    leaf.rotation.x = -0.38;
  }
  for (let i = 0; i < 28; i++) {
    const a = (PI * i) / 14;
    egg(p, '#f5c377', 0.286 * Math.sin(a), 1.055, 0.286 * Math.cos(a), 0.024, 0.029, 0.023);
  }
}
export function trainDetails(p) {
  for (const s of [-1, 1]) {
    box(p, '#823c2d', 0.236, 0.404, s * 0.177, 0.221, 0.199, 0.016, 0.006);
    box(p, '#8dc1bb', 0.236, 0.409, s * 0.188, 0.181, 0.164, 0.012, 0.005);
    box(p, honey, 0.236, 0.411, s * 0.195, 0.019, 0.157, 0.012, 0.004);
    box(p, honey, 0.236, 0.411, s * 0.195, 0.188, 0.017, 0.012, 0.004);
    box(p, '#ffb758', 0.236, 0.511, s * 0.176, 0.284, 0.032, 0.032, 0.009);
    for (const x of [-0.32, -0.038])
      oval(p, '#c97939', x, 0.324, 0, 0.146, 0.014, true).rotation.y = PI / 2;
    egg(p, '#f8c46a', 0.244, 0.263, s * 0.172, 0.04, 0.04, 0.009);
    egg(p, '#844332', 0.244, 0.263, s * 0.18, 0.015, 0.015, 0.008);
  }
  box(p, '#36534d', 0.236, 0.547, 0, 0.431, 0.039, 0.433, 0.014);
  cyl(p, gold, -0.056, 0.474, 0, 0.045, 0.06);
  egg(p, '#ffcd72', -0.056, 0.513, 0, 0.047, 0.03, 0.047);
  cyl(p, gold, -0.241, 0.587, 0, 0.089, 0.019);
  box(p, '#a0472e', -0.456, 0.094, 0, 0.119, 0.074, 0.381, 0.017);
  for (const sign of [-1, 1]) egg(p, '#f9d56a', -0.478, 0.158, sign * 0.109, 0.038);
}
export function bouquet(p, x, y, z) {
  const pot = group(p, x, y, z);
  pot.scale.setScalar(0.78);
  turned(
    pot,
    0,
    0,
    0,
    [
      [0.084, 0],
      [0.124, 0.024],
      [0.137, 0.138],
      [0.114, 0.193],
      [0.08, 0.241],
      [0.087, 0.267],
      [0, 0.267],
    ],
    '#93c1ae',
  );
  oval(pot, '#fff0c8', 0, 0.19, 0, 0.112, 0.009);
  for (let k = 0; k < 8; k++) {
    const a = k * 2.39,
      b = 0.134 + 0.048 * Math.cos(k);
    const x = b * Math.cos(a),
      y = 0.37 + rand() * 0.224,
      z = b * Math.sin(a);
    stick(pot, green, [0, 0.21, 0], [x, y, z], 0.007);
    const flower = group(pot, x, y, z);
    flower.rotation.set(-0.42, a * 0.54, 0.13);
    for (let i = 0; i < 7; i++) {
      const angle = (i * TAU) / 7;
      egg(
        flower,
        k % 3 ? ivory : gold,
        0.048 * Math.sin(angle),
        0.048 * Math.cos(angle),
        0,
        0.022,
        0.04,
        0.014,
      ).rotation.z = -angle;
    }
    egg(flower, ochre, 0, 0, 0.007, 0.031);
    egg(pot, '#78994f', x * 0.83, 0.346, z * 0.83, 0.036, 0.086, 0.029).rotation.z = -Math.cos(a);
  }
}
