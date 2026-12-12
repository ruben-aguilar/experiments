import { trainDetails, bouquet } from './craft.js';
import * as T from 'three';
import {
  ease,
  PI,
  TAU,
  group,
  stage,
  mesh,
  mat,
  paint,
  egg,
  curve,
  stick,
  box,
  cyl,
  oval,
  plane,
  batch,
  rand,
  shadow,
} from './art.js';
const milk = '#ffebc5',
  oak = '#c7894b',
  gold = '#ecaa43',
  bark = '#753e2d',
  spruce = '#327564',
  mint = '#84bdb0',
  rose = '#ee8262',
  ink = '#442634';
function plush(parent, bunny, x, y, z, size, angle) {
  const toy = group(parent, x, y, z);
  toy.rotation.y = angle;
  toy.scale.setScalar(size);
  const fur = bunny ? '#fff1d2' : '#c3844c',
    inner = bunny ? '#f3af95' : '#995330';
  egg(toy, fur, 0, 0.26, 0, 0.242, 0.292, 0.2);
  egg(toy, milk, 0, 0.248, 0.11, 0.182, 0.195, 0.114);
  const h = group(toy, 0, 0.584, 0.01);
  h.rotation.z = bunny ? 0.1 : -0.091;
  egg(h, fur, 0, 0, 0, 0.293, 0.255, 0.241);
  for (const s of [-1, 1]) {
    const ear = group(h, s * (bunny ? 0.13 : 0.222), bunny ? 0.318 : 0.173, -0.027);
    ear.rotation.z = -s * (bunny ? 0.18 : 0.55);
    egg(ear, fur, 0, 0, 0, bunny ? 0.082 : 0.112, bunny ? 0.229 : 0.115, 0.069);
    egg(ear, inner, 0, 0.014, 0.026, bunny ? 0.044 : 0.074, bunny ? 0.177 : 0.075, 0.05);
    egg(h, ink, 0.114 * s, 0.012, 0.22, 0.022, 0.031, 0.017);
    egg(h, '#ffeebd', 0.114 * s + 0.002, 0.025, 0.233, 0.0075);
    egg(toy, fur, s * 0.235, 0.28, 0.066, 0.094, 0.172, 0.102).rotation.z = s * 0.48;
    egg(toy, fur, s * 0.166, 0.087, 0.143, 0.111, 0.123, 0.142);
    egg(toy, inner, s * 0.165, 0.081, 0.254, 0.067, 0.068, 0.025);
  }
  egg(h, milk, 0, -0.076, 0.204, 0.113, 0.083, 0.061);
  egg(h, bark, 0, -0.044, 0.264, 0.04, 0.027, 0.02);
  curve(
    h,
    bark,
    [
      [-0.055, -0.09, 0.258],
      [0, -0.102, 0.266],
      [0.054, -0.09, 0.258],
    ],
    0.008,
    8,
  );
  stick(h, bark, [0, -0.102, 0.267], [0, -0.048, 0.267], 0.008);
  oval(toy, bunny ? rose : spruce, 0, 0.399, 0, 0.192, 0.03);
  return toy;
}

export function fern(parent, x, y, z, scale) {
  const pot = group(parent, x, y, z);
  pot.scale.setScalar(scale);
  cyl(pot, '#c36e45', 0, 0.28, 0, 0.338, 0.52, 0.245);
  cyl(pot, '#de8854', 0, 0.513, 0, 0.367, 0.135, 0.362);
  oval(pot, '#994e33', 0, 0.44, 0, 0.336, 0.014);
  oval(pot, '#f9b17a', 0, 0.562, 0, 0.362, 0.014);
  cyl(pot, '#65412b', 0, 0.579, 0, 0.312, 0.019);
  for (let j = 0; j < 14; j++) {
    const t = (TAU * j) / 14;
    egg(pot, '#eeaa73', Math.sin(t) * 0.294, 0.282, Math.cos(t) * 0.294, 0.018, 0.036, 0.018);
  }
  const greens = ['#548040', '#648d43', '#84aa57', '#557f4c', '#65963b', '#3e7148'];
  for (let i = 0; i < 18; i++) {
    const h = group(pot, 0, 0.565, 0);
    h.rotation.y = 2.4 * i;
    const height = 0.57 + rand() * 0.36 + i * 0.019,
      reach = 0.87 - 0.035 * i;
    const at = (v) => [
      reach * v,
      -0.022 + height * v * (1 + 1.02 * (1 - v)) - (1 - i / 18) * 0.68 * v * v,
      0,
    ];
    const stem = greens[i % 6];
    curve(h, stem, [at(0), at(0.3), at(0.65), at(1)], 0.014, 9);
    for (let k = 1; k < 11; k++)
      for (let side of [-1, 1]) {
        let v = k / 11,
          L = (0.083 + 0.072 * Math.sin(PI * v)) * (1 - 0.4 * v);
        let [px, py] = at(v);
        const leaf = egg(
          h,
          greens[(i + (k % 2)) % 6],
          px + 0.023,
          py + 0.012,
          side * L * 0.61,
          L * 0.425,
          L * 0.195,
          L,
        );
        leaf.rotation.set(-side * (0.14 + 0.24 * rand()), side * (0.27 + 0.32 * v), 0.34);
      }
    egg(h, stem, ...at(1), 0.093, 0.022, 0.049).rotation.z = (i / 18 - 0.5) * 1.24;
  }
  return pot;
}
export function basket(parent) {
  const p = group(parent, -1.855, 0, 0.792);
  p.rotation.y = 0.72;
  shadow(p, 0, 0.009, 0, 1.52, 1.43, 0.57);
  const wicker = paint(864, 204, (ctx, w, h) => {
    ctx.fillStyle = '#95502a';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 12; j++)
      for (let i = -1; i < 37; i++) {
        const x = (i + (j % 2) * 0.5) * 24,
          y = j * 17;
        ctx.fillStyle = (j + i) % 2 ? '#daa060' : '#e3a65c';
        ctx.beginPath();
        ctx.roundRect(x, y, 23, 16, 5);
        ctx.fill();
        ctx.fillStyle = '#ffe2a37d';
        ctx.fillRect(x + 4, y + 2, 15, 3);
      }
  });
  cyl(p, mat('#fff', wicker), 0, 0.317, 0, 0.533, 0.608, 0.426, 48);
  for (let i of [0, 1]) oval(p, '#e1a355', 0, 0.62 - i * 0.056, 0, 0.523, 0.036);
  cyl(p, '#8e532e', 0, 0.632, 0, 0.495, 0.034, 0.485, 40);
  plush(p, false, 0.144, 0.461, -0.073, 0.807, 0.17);
  plush(p, true, -0.22, 0.47, 0.073, 0.668, -0.09);
  const cloth = new T.PlaneGeometry(0.436, 0.69, 16, 20);
  const a = cloth.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      v = (0.345 - a.getY(i)) / 0.69;
    a.setXYZ(
      i,
      x,
      0.678 - 0.424 * Math.max(0, (v - 0.32) / 0.68) + Math.sin(34 * x) * 0.015,
      0.235 +
        0.371 * Math.min(1, v * 3.1) -
        x * x * 0.84 -
        0.068 * Math.max(0, v - 0.32) +
        0.015 * Math.sin(x * 34),
    );
  }
  cloth.computeVertexNormals();
  mesh(p, cloth, '#89bca2');
  for (let i = -4; i <= 4; i++)
    stick(
      p,
      milk,
      [i * 0.044, 0.263, 0.561 - (i * 0.044) ** 2],
      [i * 0.044, 0.202, 0.556 - (i * 0.044) ** 2],
      0.01,
    );
}

export function bookcase(root) {
  const p = group(root, 1.701, 1.825, -2.698);
  box(p, oak, 0, 0, 0, 2.073, 0.132, 0.52, 0.028);
  box(p, '#e8a65d', 0, 0.052, 0.025, 2.106, 0.054, 0.559, 0.017);
  for (const s of [-1, 1]) box(p, bark, s * 0.707, -0.16, -0.095, 0.079, 0.297, 0.243, 0.027);
  plush(p, false, 0.72, 0.095, 0.03, 0.644, 0.29);
  for (let i = 0; i < 4; i++) {
    const x = i * 0.137 - 0.121,
      h = [0.41, 0.481, 0.437, 0.342][i];
    const b = group(p, x, 0.085, 0);
    b.rotation.z = i === 3 ? -0.155 : 0;
    box(b, [spruce, rose, gold, '#6194b7'][i], 0, h * 0.5, 0, 0.118, h, 0.355, 0.013);
    box(b, milk, 0, h * 0.5, -0.011, 0.088, h + 0.004, 0.289, 0.005);
    box(b, milk, 0, h - 0.154, 0.177, 0.083, 0.071, 0.007);
    box(b, milk, 0, 0.057, 0.179, 0.103, 0.015, 0.006);
  }
  const pic = group(p, -0.47, 0.344, -0.091);
  pic.rotation.x = -0.11;
  box(pic, '#965338', 0, 0, 0, 0.407, 0.533, 0.063, 0.029);
  box(pic, milk, 0, 0, 0.033, 0.334, 0.454, 0.022, 0.008);
  egg(pic, mint, 0, -0.02, 0.051, 0.14, 0.164, 0.012);
  for (let s of [-1, 1]) {
    egg(pic, milk, s * 0.053, 0.065, 0.067, 0.035, 0.092, 0.012).rotation.z = -s * 0.18;
    egg(pic, ink, s * 0.044, -0.059, 0.09, 0.009, 0.013, 0.008);
  }
  egg(pic, milk, 0, -0.056, 0.065, 0.098, 0.08, 0.019);
  egg(pic, rose, 0, -0.08, 0.085, 0.014, 0.009, 0.006);
  cyl(p, '#a95f44', -0.832, 0.205, 0.064, 0.139, 0.24, 0.101);
  oval(p, '#ef9957', -0.832, 0.304, 0.064, 0.14, 0.016);
  for (let j = 0; j < 3; j++) {
    const vine = group(p, -0.833, 0.312, 0.066);
    vine.rotation.y = j * 0.6 - 1.144;
    const line = [
      [0, 0, 0],
      [0, 0.076, 0.133],
      [0, -0.062, 0.314],
      [0, -0.31, 0.362],
      [0.014, -0.576 - 0.094 * j, 0.409],
    ];
    curve(vine, '#5e8138', line, 0.009);
    for (let k = 0; k < 8; k++) {
      let f = k / 8,
        z = Math.min(0.391, f * 0.87 + 0.033),
        y = 0.06 - f * f * (0.736 + 0.115 * j);
      const leaf = egg(
        vine,
        ['#548437', '#84a947', '#47783e'][(k + j) % 3],
        (k % 2 ? 1 : -1) * 0.059,
        y,
        z,
        0.079,
        0.043,
        0.068,
      );
      leaf.rotation.z = k % 2 ? -0.621 : 0.621;
    }
  }
}
export function wallDecor(parent, showName = true) {
  const lettering = paint(1100, 260, (ctx) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 219px Fredoka';
    ctx.lineWidth = 21;
    ctx.strokeStyle = '#864622';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const x = i * 244 + 175;
      ctx.strokeText('LUNA'[i], x, 142);
      ctx.fillStyle = '#b78454';
      ctx.fillText('LUNA'[i], x, 142);
      ctx.strokeStyle = '#845439';
      ctx.lineWidth = 13;
      ctx.strokeText('LUNA'[i], x - 9, 127);
      ctx.strokeStyle = '#fff2bf';
      ctx.lineWidth = 7;
      ctx.strokeText('LUNA'[i], x - 9, 127);
      ctx.strokeStyle = '#93552b';
      ctx.lineWidth = 21;
      ctx.fillStyle = '#fff0c1';
      ctx.fillText('LUNA'[i], x - 9, 127);
    }
  });
  if (showName)
    plane(parent, mat('#fff', lettering), -0.605, 2.974, -2.959, 2.34, 0.578).layers.set(1);
  const clock = group(parent, 1.068, 3.01, -2.916);
  cyl(clock, spruce, 0, 0, 0, 0.291, 0.119, 0.306, 48).rotation.x = PI / 2;
  cyl(clock, ivoryColor, 0, 0, 0.066, 0.251, 0.022, 0.251, 48).rotation.x = PI / 2;
  oval(clock, '#8dbc9c', 0, 0, 0.078, 0.268, 0.024, true);
  for (let i = 0; i < 12; i++) {
    const theta = (i * PI) / 6;
    box(
      clock,
      bark,
      0.213 * Math.sin(theta),
      0.213 * Math.cos(theta),
      0.082,
      0.013,
      i % 3 ? 0.023 : 0.041,
      0.009,
    ).rotation.z = -theta;
  }
  const hands = [0.113, 0.168, 0.182].map((r, i) => {
    const hand = group(clock, 0, 0, 0.094 + 0.013 * i);
    box(hand, i === 2 ? rose : ink, 0, r * 0.44, 0, i === 2 ? 0.011 : 0.022, r, 0.014, 0.005);
    return hand;
  });
  egg(clock, oak, 0, 0, 0.136, 0.021);
  return (now) => {
    const seconds = now.getSeconds(),
      minutes = now.getMinutes() + seconds / 60,
      hours = now.getHours() + minutes / 60;
    [hours / 12, minutes / 60, seconds / 60].forEach((a, i) => (hands[i].rotation.z = -TAU * a));
  };
}
const ivoryColor = '#fff9df';
export function stacker(parent = stage) {
  const stand = group(parent, -0.155, 0.065, 1.669);
  shadow(stand, 0, 0.004, 0, 0.853, 0.693, 0.64);
  cyl(stand, oak, 0, 0.065, 0, 0.259, 0.115, 0.267, 36);
  cyl(stand, '#d49151', 0, 0.324, 0, 0.041, 0.478);
  const rings = [rose, gold, spruce, '#e99249', '#ecad5d'].map((color, i) => {
    const y = i === 4 ? 0.594 : 0.171 + i * 0.097;
    const ring = group(stand, 0, y, 0);
    if (i === 4) egg(ring, color, 0, 0, 0, 0.092);
    else {
      const r = 0.181 - i * 0.027;
      oval(ring, color, 0, 0, 0, r, 0.059);
      cyl(ring, color, 0, 0, 0, r, 0.102);
    }
    batch(ring);
    return { ring, y };
  });
  return (t, state) => {
    // The upper rings leave first and land last, so they cannot cross.
    const age = t - state.stack;
    for (const [i, { ring, y }] of rings.entries()) {
      const u = age - 0.071 * (4 - i),
        duration = 0.41 + 0.142 * i;
      const h = u < 0 || u > duration ? 0 : 1.28 * u * (duration - u);
      ring.position.y = y + h;
      ring.rotation.z = h * 0.47 * Math.sin(u * 9 + i);
    }
  };
}
export function trainScene(parent = stage, heading = 1.054) {
  const train = group(parent, 1.969, 0.063, 1.68);
  train.rotation.y = heading;
  shadow(train, 0, 0.005, 0, 1.42, 0.695, 0.57);
  const frame = group(train);
  box(frame, oak, 0, 0.157, 0, 0.965, 0.104, 0.345, 0.034);
  box(frame, '#bb5d39', 0.236, 0.361, 0, 0.331, 0.369, 0.332, 0.027);
  box(frame, '#8ec5bd', 0.226, 0.414, 0, 0.174, 0.149, 0.346, 0.01);
  box(frame, spruce, 0.233, 0.569, 0, 0.432, 0.083, 0.418, 0.025);
  cyl(frame, '#e8a455', -0.12, 0.324, 0, 0.152, 0.39, 0.148, 28).rotation.z = PI / 2;
  cyl(frame, rose, -0.356, 0.324, 0, 0.143, 0.079, 0.153).rotation.z = PI / 2;
  cyl(frame, '#f4cd76', -0.396, 0.324, 0, 0.082, 0.021).rotation.z = PI / 2;
  cyl(frame, spruce, -0.241, 0.521, 0, 0.064, 0.133, 0.046);
  cyl(frame, '#3f7c75', -0.241, 0.594, 0, 0.085, 0.049, 0.067);
  trainDetails(frame);
  batch(frame);
  const wheels = [];
  for (const x of [-0.307, -0.061, 0.274])
    for (const s of [-1, 1]) {
      const wheel = group(train, x, 0.117, s * 0.179);
      cyl(wheel, '#984926', 0, 0, 0, 0.116, 0.067).rotation.x = PI / 2;
      cyl(wheel, '#df9350', 0, 0, 0.036 * s, 0.091, 0.022).rotation.x = PI / 2;
      oval(wheel, '#f8bc6c', 0, 0, 0.051 * s, 0.075, 0.009, true);
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5;
        stick(
          wheel,
          '#f7b762',
          [0, 0, 0.047 * s],
          [Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.047 * s],
          0.008,
        );
      }
      egg(wheel, '#803b2d', 0, 0, 0.052 * s, 0.036, 0.036, 0.014);
      egg(wheel, milk, 0, 0, 0.061 * s, 0.018);

      wheels.push(batch(wheel));
    }
  return (t, state) => {
    const u = t - state.train;
    const push = ease(u / 1.16) - ease((u - 1.42) / 1.823);
    const drift = state.loop
      ? 0
      : 0.11 * Math.sin(t * 0.92) * Math.pow(0.5 + 0.5 * Math.cos(t * 0.51), 2);
    const travel = -0.59 * push + drift;

    train.position.set(
      1.872 + travel * Math.cos(heading),
      0.063,
      1.568 - travel * Math.sin(heading),
    );
    wheels.forEach((w) => (w.rotation.z = -travel / 0.116));
  };
}
export async function objects() {
  await document.fonts.load('500 44px Fredoka');
  const fixed = group(stage);
  fern(fixed, -2.299, 0, 2.29, 0.993);
  shadow(fixed, -2.299, 0.009, 2.226, 1.46, 1.37, 0.64);
  bouquet(fixed, -2.729, 1.272, 1.57);
  basket(fixed);
  bookcase(fixed);
  batch(fixed);
  const clock = wallDecor(stage),
    train = trainScene(),
    rings = stacker();
  return (t, state) => {
    clock(new Date(state.clock ?? Date.now()));
    train(t, state);
    rings(t, state);
  };
}
