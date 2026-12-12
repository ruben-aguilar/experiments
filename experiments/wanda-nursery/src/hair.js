import * as T from 'three';
import { PI, TAU, V, clamp, group, batch, mesh, egg, curve, oval } from './art.js';
import { surface, sweep } from './sculpt.js';

const radial = (p) => V(p.x, p.y - 0.045, p.z + 0.022).normalize();
const front = [0, 0, 1];
function lock(parent, tone, path, facing = radial) {
  return sweep(parent, tone, path, facing, { rows: path.length * 5, cols: 20, streak: true });
}

function babyHair(fixed, root) {
  const parent = group(root);
  const c = '#874024',
    dark = '#713027',
    lit = '#a45427';
  // The little cowlick doubles back on itself, with two wisps at the part.
  lock(
    parent,
    dark,
    [
      [-0.128, 0.237, 0.125, 0.007],
      [-0.046, 0.274, 0.189, 0.072, 0.036],
      [0.037, 0.267, 0.179, 0.067, 0.039],
      [0.11, 0.243, 0.138, 0.018],
    ],
    front,
  );
  lock(
    parent,
    dark,
    [
      [0.1, 0.24, 0.135, 0.014],
      [0.086, 0.303, 0.112, 0.066, 0.048],
      [-0.016, 0.356, 0.118, 0.074, 0.053],
      [-0.104, 0.314, 0.161, 0.064, 0.05],
      [-0.12, 0.231, 0.222, 0.047, 0.034],
      [-0.075, 0.182, 0.266, 0.031, 0.023],
      [-0.018, 0.194, 0.272, 0.002],
    ],
    front,
  );
  lock(
    parent,
    c,
    [
      [0.159, 0.221, 0.095, 0.006],
      [0.092, 0.279, 0.164, 0.056, 0.046],
      [-0.011, 0.303, 0.203, 0.068, 0.054],
      [-0.091, 0.262, 0.241, 0.052, 0.044],
      [-0.065, 0.194, 0.279, 0.041, 0.035],
      [0.001, 0.183, 0.288, 0.029, 0.026],
      [0.029, 0.215, 0.285, 0.019, 0.016],
      [0.012, 0.23, 0.293, 0.01],
      [-0.002, 0.214, 0.296, 0.0005],
    ],
    front,
  );
  lock(
    parent,
    lit,
    [
      [0.021, 0.312, 0.045, 0.003],
      [0.117, 0.326, 0.079, 0.044, 0.036],
      [0.171, 0.278, 0.119, 0.03, 0.021],
      [0.19, 0.251, 0.106, 0.017],
      [0.215, 0.257, 0.086, 0.001],
    ],
    front,
  );
  lock(
    parent,
    c,
    [
      [-0.069, 0.274, 0.097, 0.022],
      [-0.138, 0.284, 0.135, 0.043, 0.027],
      [-0.177, 0.229, 0.166, 0.035, 0.025],
      [-0.2, 0.19, 0.175, 0.017],
      [-0.218, 0.18, 0.139, 0.001],
    ],
    front,
  );
  // The crown tapers to a broken hairline behind the ears. Each panel
  // follows the same ellipsoid so that the curls blend into the crown.
  const crown = surface(112, 29, (u, v) => {
    const a = (u - 0.5) * TAU,
      f = Math.cos(a);
    const hairline =
      0.092 +
      0.187 * clamp((f + 0.12) / 1.04) ** 2 -
      0.032 * clamp(-f) +
      0.012 * Math.cos(9 * a) +
      0.007 * Math.sin(16 * a);
    const limit = Math.asin(hairline / 0.343);
    const elevation = limit + (PI / 2 - limit) * v;
    const shift = a + 0.29 * v;
    const volume =
      0.989 + 0.026 * Math.sin(7 * shift) + 0.011 * Math.cos(17 * shift) + 0.047 * Math.sin(PI * v);
    return [
      Math.sin(a) * 0.328 * Math.cos(elevation) * volume,
      0.343 * Math.sin(elevation),
      -0.014 + f * 0.328 * Math.cos(elevation) * volume,
      u * 3,
      v,
    ];
  });
  const pigment = new Float32Array(crown.attributes.position.count * 4);
  for (let i = 0; i < crown.attributes.position.count; i++) {
    const height = crown.attributes.uv.getY(i);
    pigment.set([0.48 + 0.034 * height, 0.215, 0.113, 3], i * 4);
  }
  crown.setAttribute('dye', new T.BufferAttribute(pigment, 4));
  mesh(fixed, crown, dark);
  for (const s of [-1, 1]) {
    const g = group(fixed);
    g.scale.x = s;
    lock(g, c, [
      [0.169, 0.239, 0.062, 0.007],
      [0.233, 0.194, 0.103, 0.037, 0.023],
      [0.266, 0.141, 0.112, 0.035, 0.024],
      [0.285, 0.116, 0.093, 0.018, 0.014],
      [0.278, 0.083, 0.121, 0.001],
    ]);
    lock(g, lit, [
      [0.245, 0.151, 0.072, 0.022],
      [0.284, 0.124, 0.063, 0.021],
      [0.301, 0.085, 0.042, 0.014],
      [0.305, 0.058, 0.022, 0.001],
    ]);
  }
  for (let i = -4; i <= 4; i++) {
    const wisp = group(fixed);
    wisp.rotation.y = PI + i * 0.328;
    const d = 0.021 * Math.sin(2.34 * i + 0.45) + 0.015;
    wisp.rotation.x = 0.034 * Math.sin(i * 1.6);
    lock(wisp, i % 2 ? c : '#904325', [
      [0.083, 0.255, 0.144, 0.012],
      [0.056, 0.215, 0.255, 0.07, 0.031],
      [0.025, 0.142, 0.304, 0.081, 0.034],
      [-0.011, 0.086, 0.328, 0.067, 0.028],
      [-0.046, 0.043 + d, 0.325, 0.043, 0.018],
      [-0.046, 0.018 + d, 0.328, 0.022, 0.012],
      [-0.015, 0.009 + d, 0.323, 0.001],
    ]);
  }
  batch(parent);
  return parent;
}

function cap(parent, dad) {
  const shape = surface(84, 26, (u, v) => {
    const a = (u - 0.5) * TAU,
      f = Math.cos(a);
    const hairline = -0.159 + 0.324 * clamp((f + 0.085) / 1.01) ** 1.85;
    const elevation = Math.asin(hairline / 0.38) + (PI / 2 - Math.asin(hairline / 0.38)) * v;
    const flow = 1 + 0.016 * Math.cos(21 * a + 2.9 * v) + 0.008 * Math.cos(43 * a - 0.2 * v);
    return [
      Math.sin(a) * 0.307 * Math.cos(elevation) * flow,
      0.036 + 0.377 * Math.sin(elevation),
      -0.025 + f * 0.328 * Math.cos(elevation) * flow,
    ];
  });
  mesh(parent, shape, dad ? '#41242a' : '#693028');
}

function fatherHair(parent) {
  const dark = '#44242a',
    warm = '#613126',
    ochre = '#743c28';
  cap(parent, true);
  for (let i = 0; i < 9; i++) {
    const crown = group(parent);
    crown.rotation.y = 1.94 + i * 0.306;
    lock(crown, i % 2 ? dark : '#542a27', [
      [0.018, 0.397, 0, 0.013],
      [-0.045, 0.339, 0.183, 0.076, 0.031],
      [-0.02, 0.224, 0.288, 0.078, 0.031],
      [0.043, 0.089, 0.336, 0.065, 0.028],
      [0.051, -0.04, 0.302, 0.027],
      [0.038, -0.099, 0.28, 0.002],
    ]);
  }
  for (const s of [-1, 1]) {
    const g = group(parent);
    g.scale.x = s;
    for (let j = 0; j < 4; j++) {
      const z = 0.127 - j * 0.071;
      lock(g, j % 2 ? dark : '#58302b', [
        [0.207, 0.238, z - 0.05, 0.009],
        [0.269, 0.161, z, 0.063, 0.043],
        [0.283, 0.072, z - 0.026, 0.054, 0.03],
        [0.28, 0.006, z - 0.057, 0.033, 0.021],
        [0.272, -0.058, z - 0.046, 0.007],
      ]);
    }
  }
  // The short side of the part falls behind the temple.
  lock(parent, warm, [
    [0.07, 0.323, 0.127, 0.005],
    [0.161, 0.314, 0.16, 0.084, 0.063],
    [0.247, 0.233, 0.158, 0.083, 0.071],
    [0.277, 0.129, 0.114, 0.064, 0.053],
    [0.267, 0.046, 0.09, 0.003],
  ]);
  lock(parent, ochre, [
    [0.082, 0.275, 0.202, 0.012],
    [0.153, 0.263, 0.236, 0.062, 0.047],
    [0.219, 0.194, 0.201, 0.066, 0.058],
    [0.266, 0.151, 0.142, 0.037],
    [0.298, 0.162, 0.102, 0.001],
  ]);
  lock(parent, dark, [
    [0.12, 0.26, 0.1, 0.041],
    [0.056, 0.375, 0.104, 0.121, 0.092],
    [-0.09, 0.391, 0.113, 0.123, 0.088],
    [-0.227, 0.327, 0.105, 0.111, 0.077],
    [-0.309, 0.212, 0.04, 0.05],
    [-0.323, 0.219, -0.022, 0.001],
  ]);
  lock(parent, warm, [
    [0.13, 0.284, 0.137, 0.018],
    [0.053, 0.394, 0.156, 0.096, 0.073],
    [-0.09, 0.376, 0.205, 0.112, 0.08],
    [-0.223, 0.281, 0.177, 0.093, 0.076],
    [-0.312, 0.239, 0.116, 0.058, 0.048],
    [-0.36, 0.282, 0.088, 0.001],
  ]);
  lock(parent, '#723b29', [
    [0.108, 0.284, 0.195, 0.015],
    [0.014, 0.317, 0.231, 0.088, 0.073],
    [-0.084, 0.247, 0.292, 0.083, 0.064],
    [-0.211, 0.208, 0.235, 0.072, 0.062],
    [-0.285, 0.251, 0.16, 0.021],
    [-0.299, 0.27, 0.12, 0.001],
  ]);
  lock(parent, warm, [
    [0.104, 0.291, 0.208, 0.009],
    [0.022, 0.252, 0.263, 0.043, 0.033],
    [-0.034, 0.177, 0.293, 0.04, 0.028],
    [-0.107, 0.145, 0.266, 0.022],
    [-0.164, 0.156, 0.231, 0.001],
  ]);
}

function glasses(p) {
  const amber = '#784228',
    ebony = '#492a29',
    brass = '#f1ab5b';
  for (const side of [-1, 1]) {
    const rim = group(p, side * 0.117, -0.03, 0.311);
    rim.rotation.y = side * 0.239;
    const loop = [];
    for (let i = 0; i <= 36; i++) {
      const a = (TAU * i) / 36;
      const cos = Math.cos(a),
        sin = Math.sin(a);
      loop.push([
        Math.sign(cos) * Math.abs(cos) ** 0.88 * 0.094,
        0.079 * Math.sign(sin) * Math.abs(sin) ** 0.84 + 0.006 * cos * side,
        0,
      ]);
    }
    curve(rim, amber, loop, 0.0093, 40);
    curve(rim, ebony, loop.slice(0, 19), 0.012, 24);
    curve(
      rim,
      '#bc7743',
      loop.slice(20, 29).map(([x, y]) => [x, y, 0.008]),
      0.0036,
      12,
    );
    curve(
      p,
      ebony,
      [
        [side * 0.21, -0.022, 0.284],
        [side * 0.238, -0.014, 0.25],
        [side * 0.28, -0.002, 0.097],
        [side * 0.292, -0.019, 0.032],
      ],
      0.0095,
    );
    egg(rim, brass, side * 0.093, 0.019, 0.005, 0.009);
    sweep(rim, '#ffe8c7', [
      [-0.068, 0.022, 0.005, 0.001],
      [-0.052, 0.049, 0.005, 0.0045],
      [-0.032, 0.059, 0.005, 0.001],
    ]);
  }
  curve(
    p,
    ebony,
    [
      [-0.031, -0.032, 0.33],
      [0, -0.021, 0.336],
      [0.031, -0.032, 0.33],
    ],
    0.009,
  );
  curve(
    p,
    brass,
    [
      [-0.018, -0.022, 0.34],
      [0, -0.018, 0.344],
      [0.018, -0.022, 0.34],
    ],
    0.003,
  );
}

function bun(parent) {
  const knot = group(parent, 0.033, 0.38, -0.158);
  knot.rotation.set(0.19, 0.28, -0.23);
  egg(knot, '#743021', 0, 0.015, 0, 0.186, 0.157, 0.18, 2);
  for (let j = 0; j < 9; j++) {
    const g = group(knot);
    g.rotation.y = (j * TAU) / 9;
    lock(g, ['#914027', '#aa522a', '#843825'][j % 3], [
      [-0.043, -0.119, -0.011, 0.019],
      [-0.067, -0.084, 0.108, 0.068, 0.04],
      [-0.031, 0.003, 0.166, 0.077, 0.055],
      [0.043, 0.096, 0.139, 0.062, 0.043],
      [0.052, 0.164, 0.064, 0.066, 0.035],
      [0.006, 0.166, 0.003, 0.019, 0.01],
      [0, 0.143, -0.019, 0.006],
    ]);
  }
  oval(knot, '#e0a052', 0, -0.101, 0.006, 0.178, 0.024);
  const scarf = group(knot, 0.151, -0.061, 0.107);
  scarf.rotation.z = 0.53;
  for (const s of [-1, 1]) {
    lock(
      scarf,
      '#f9b251',
      [
        [0, 0, 0, 0.015],
        [s * 0.078, s * 0.021, 0.018, 0.048, 0.024],
        [s * 0.113, 0.046 * s, -0.013, 0.044, 0.026],
        [s * 0.083, 0.064 * s, -0.032, 0.03],
        [0.01, 0.012, -0.015, 0.009],
      ],
      front,
    );
  }
  egg(scarf, '#ffe1a0', 0, 0, 0.026, 0.034);
}

function motherHair(parent) {
  cap(parent, false);
  const copper = '#914129',
    chestnut = '#8c4026',
    deep = '#783325';
  for (const side of [-1, 1]) {
    const g = group(parent);
    g.scale.x = side;
    for (let j = 0; j < 4; j++) {
      const a = 0.27 + j * 0.35,
        x = Math.cos(a),
        z = -Math.sin(a);
      lock(g, j % 2 ? chestnut : deep, [
        [0.13 * x, 0.351, 0.13 * z, 0.02],
        [0.249 * x, 0.222, 0.254 * z, 0.103, 0.07],
        [0.265 * x, 0.001, 0.301 * z, 0.115, 0.076],
        [0.237 * x, -0.175, 0.275 * z, 0.091, 0.069],
        [0.14 * x, -0.298, 0.199 * z, 0.038],
        [0.054 * x, -0.31, 0.154 * z, 0.001],
      ]);
    }
    const part = -side * 0.065;
    lock(g, deep, [
      [part, 0.267, 0.136, 0.011],
      [0.136, 0.257, 0.16, 0.106, 0.064],
      [0.229, 0.171, 0.124, 0.088, 0.061],
      [0.273, 0.077, 0.044, 0.069, 0.055],
      [0.289, 0.016, 0.005, 0.027],
      [0.273, -0.062, -0.058, 0.003],
    ]);
    lock(g, copper, [
      [part, 0.267, 0.183, 0.002],
      [part * 0.6, 0.347, 0.148, 0.078, 0.054],
      [0.157, 0.315, 0.143, 0.099, 0.063],
      [0.267, 0.197, 0.098, 0.101, 0.063],
      [0.293, 0.09, -0.011, 0.053, 0.045],
      [0.29, 0.048, -0.096, 0.001],
    ]);
    lock(g, chestnut, [
      [part, 0.234, 0.213, 0.008],
      [part * 0.55 + 0.04, 0.284, 0.235, 0.082, 0.068],
      [0.145, 0.227, 0.268, 0.096, 0.073],
      [0.247, 0.135, 0.199, 0.081, 0.069],
      [0.299, 0.098, 0.077, 0.046, 0.034],
      [0.298, 0.104, 0.018, 0.001],
    ]);
    lock(g, '#9b4125', [
      [part, 0.264, 0.198, 0.009],
      [0.045, 0.22, 0.266, 0.041, 0.045],
      [0.14, 0.161, 0.254, 0.036, 0.034],
      [0.211, 0.143, 0.228, 0.027, 0.02],
      [0.24, 0.166, 0.179, 0.002],
    ]);
    lock(
      g,
      chestnut,
      [
        [0.195, 0.172, 0.146, 0.016],
        [0.242, 0.088, 0.173, 0.042, 0.034],
        [0.25, -0.039, 0.141, 0.029, 0.023],
        [0.292, -0.114, 0.105, 0.02],
        [0.263, -0.181, 0.123, 0.014],
        [0.239, -0.155, 0.145, 0.001],
      ],
      front,
    );
    // One loose curl and a pair of freshwater pearl drops.
    sweep(g, '#b55b33', [
      [0.19, 0.175, 0.186, 0.003],
      [0.222, 0.063, 0.21, 0.012],
      [0.224, 0.004, 0.191, 0.008],
      [0.254, -0.044, 0.171, 0.002],
    ]);
    egg(g, '#ffdea2', 0.304, -0.128, 0.052, 0.019);
    oval(g, '#f4af45', 0.305, -0.154, 0.052, 0.024, 0.006, true);
    egg(g, '#fff5cf', 0.305, -0.186, 0.057, 0.024, 0.03, 0.024);
  }
  bun(parent);
  const clip = group(parent, -0.205, 0.26, 0.282);
  clip.rotation.set(-0.42, -0.57, 0.44, 'YXZ');
  for (const s of [-1, 1]) {
    egg(clip, '#79a26a', s * 0.074, -0.005, 0, 0.065, 0.022, 0.013).rotation.z = s * 0.37;
    egg(clip, '#547857', s * 0.078, 0.009, 0.006, 0.042, 0.019, 0.012).rotation.z = -s * 0.6;
  }
  for (const [x, y, z, r] of [
    [-0.065, 0.003, 0.016, 0.033],
    [0.066, 0.015, 0.006, 0.029],
    [0, 0.012, 0.025, 0.052],
  ]) {
    for (let i = 0; i < 7; i++) {
      const a = (TAU * i) / 7;
      egg(
        clip,
        i % 2 ? '#fff5cd' : '#ffdea1',
        x + Math.sin(a) * r * 0.69,
        y + Math.cos(a) * r * 0.69,
        z,
        r * 0.303,
        r * 0.55,
        0.014,
      ).rotation.z = -a;
    }
    egg(clip, '#f59f24', x, y, z + 0.016, r * 0.46, r * 0.46, r * 0.27);
  }
}
export function locks(parent, head, who) {
  if (who === 'luna') return babyHair(parent, head);
  else if (who === 'mom') motherHair(parent);
  else {
    fatherHair(parent);
    glasses(parent);
  }
}
