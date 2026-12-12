import { carvedCrib, upholstery, cushion, readingTable } from './craft.js';
import * as T from 'three';
import {
  phase,
  PI,
  TAU,
  group,
  stage,
  mesh,
  mat,
  egg,
  curve,
  stick,
  box,
  cyl,
  oval,
  plane,
  floor,
  batch,
  rand,
  star,
  light,
  shadow,
} from './art.js';
import { parquet, wallpaper, quilt, tartan, rug } from './textures.js';

const oak = '#c8854f',
  honey = '#eca867',
  cream = '#ffedcd',
  ivory = '#fff4d9',
  dark = '#8f532f',
  trim = '#e1bb8e';
export function room() {
  const house = group(stage);
  box(house, dark, 0, -0.196, 0, 6.26, 0.14, 6.26, 0.056);
  box(house, oak, 0, -0.101, 0, 6.28, 0.157, 6.28, 0.033);
  box(house, honey, 0, -0.033, 0, 6.29, 0.047, 6.29, 0.02);
  floor(house, parquet, 0, 0.001, 0, 6.24, 6.24);
  function wall(left) {
    const w = group(house, left ? -3 : 0, 0, left ? 0 : -3);
    if (left) w.rotation.y = PI / 2;
    box(w, '#739b8c', 0, 1.88, -0.086, 6.27, 3.76, 0.17, 0.026);
    const wallpaperPanel = plane(w, wallpaper, 0, 1.88, 0.001, 6.19, 3.76);
    const coords = wallpaperPanel.geometry.attributes.uv;
    for (let i = 0; i < coords.count; i++)
      coords.setXY(i, coords.getX(i) * 1.52 + (left ? 0.24 : 0), coords.getY(i) * 0.925);
    box(w, dark, 0, 3.726, -0.078, 6.3, 0.06, 0.22, 0.015);
    box(w, oak, 0, 3.804, -0.089, 6.33, 0.112, 0.23, 0.027);
    box(w, honey, 0, 3.857, -0.074, 6.305, 0.026, 0.186, 0.01);
    box(w, cream, 0, 0.55, 0.033, 6.19, 1.1, 0.066);
    for (let i = 0; i < 9; i++) {
      let x = (i - 4) * 0.685;
      box(w, '#e1c49e', x, 0.55, 0.072, 0.59, 0.79, 0.016, 0.006);
      box(w, '#f8e4bf', x, 0.534, 0.088, 0.535, 0.735, 0.047, 0.02);
    }
    for (const [h, y, d, c] of [
      [0.11, 0.064, 0.13, trim],
      [0.048, 0.135, 0.11, ivory],
      [0.068, 1.064, 0.09, trim],
      [0.058, 1.125, 0.155, ivory],
      [0.026, 1.17, 0.109, cream],
    ]) {
      box(w, c, 0, y, d / 2, 6.21, h, d, 0.012);
    }
    box(w, '#8eaf9f', left ? -3.09 : 3.09, 2.44, -0.079, 0.088, 2.58, 0.202, 0.015);
    box(w, cream, left ? -3.09 : 3.09, 0.57, -0.024, 0.088, 1.14, 0.29, 0.015);
  }
  wall(true);
  wall(false);
  const under = group(house, 0.53, 0, 0.87);
  cyl(under, '#bd8b5a', 0, 0.025, 0, 1.826, 0.06, 1.825, 96);
  floor(under, rug, 0, 0.058, 0, 3.715, 3.715);
  shadow(house, 0.53, 0.007, 0.87, 4.6, 4.6, 0.59);
  batch(house);
  house.traverse((o) => o.layers.set(1));
}

export const mattressTop = 0.789;
export function crib(parent = stage, { carved = true, hanging = false } = {}) {
  const p = group(parent, -1.27, 0, -1.65);
  const shell = group(p);
  const wood = '#d49151',
    face = '#e7a762',
    shade = '#97502c';
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      let x = side * 1.193,
        z = sign * 0.644;
      box(shell, wood, x, 0.802, z, 0.129, 1.585, 0.13, 0.025);
      box(shell, face, x, 1.592, z, 0.153, 0.064, 0.153, 0.023);
      box(shell, shade, x, 0.07, z, 0.136, 0.057, 0.136, 0.014);
      shadow(p, x, 0.008, z, 0.45, 0.43, 0.68);
    }
    for (const [y, h, c] of [
      [0.362, 0.194, wood],
      [0.475, 0.045, face],
      [1.365, 0.107, wood],
      [1.43, 0.04, face],
    ]) {
      box(shell, c, 0, y - (side > 0 && y > 1 ? 0.105 : 0), side * 0.645, 2.32, h, 0.112, 0.02);
      box(shell, c, side * 1.195, y + 0.082, 0, 0.115, h, 1.215, 0.018);
    }
    for (let i = -6; i <= 6; i++) {
      box(
        shell,
        wood,
        i * 0.172,
        0.895 - (side > 0 ? 0.0525 : 0),
        side * 0.645,
        0.064,
        0.865 - (side > 0 ? 0.105 : 0),
        0.068,
        0.015,
      );
    }
    for (let i = -3; i <= 3; i++)
      box(shell, wood, side * 1.195, 0.954, i * 0.166, 0.067, 0.916, 0.065, 0.016);
  }
  box(shell, ivory, 0, mattressTop - 0.173, 0, 2.28, 0.311, 1.18, 0.104);
  box(shell, quilt, 0, mattressTop - 0.02, 0, 2.25, 0.04, 1.16, 0.019);
  shadow(p, 0, 0.009, 0, 3.5, 2.15, 0.59);
  if (carved) carvedCrib(shell);
  batch(shell);
  const hanger = group(hanging || p);
  if (!hanging) {
    curve(
      hanger,
      oak,
      [
        [-0.62, 0.65, -0.7],
        [-0.62, 2.86, -0.7],
        [-0.62, 3.28, -0.52],
        [-0.62, 3.38, 0.02],
        [-0.62, 3.33, 0.11],
      ],
      0.03,
      26,
    );
    egg(hanger, honey, -0.62, 3.33, 0.11, 0.056);
  }
  const top = hanging ? hanger : group(hanger, -0.62, 3.335, 0.11);
  const pendants = [];
  const hoops = group(top);
  stick(hoops, trim, [0, 0, 0], [0, -0.19, 0], 0.014);
  egg(hoops, honey, 0, -0.18, 0, 0.054);
  oval(hoops, oak, 0, -0.442, 0, 0.383, 0.025);
  for (let i = 0; i < 5; i++) {
    const t = (i * TAU) / 5,
      x = Math.sin(t) * 0.381,
      z = Math.cos(t) * 0.381;
    stick(hoops, trim, [0, -0.18, 0], [x, -0.441, z], 0.009);
    const a = group(top, x, -0.44, z),
      len = (i % 2 ? 0.34 : 0.24) + (hanging ? 0.11 : 0);
    stick(a, '#a27548', [0, 0, 0], [0, -len, 0], 0.009);
    egg(a, '#ffd56e', 0, -0.071, 0, 0.026);
    egg(a, '#fbedd0', 0, -0.113, 0, 0.017);
    if (i === 2 || i === 4) {
      egg(a, cream, 0, -len, 0, 0.131, 0.057, 0.058);
      egg(a, ivory, 0.015, -len + 0.035, 0, 0.068, 0.068, 0.049);
      egg(a, ivory, -0.056, -len + 0.012, 0, 0.05);
    } else star(a, '#ffc450', 0, -len - 0.036, 0, 0.107);
    batch(a);
    pendants.push(a);
  }
  const drop = hanging ? 1.286 : 1.02;
  stick(hoops, trim, [0, -0.175, 0], [0, 0.12 - drop, 0], 0.009);
  const crescent = new T.Shape();
  crescent.absarc(0, 0, 0.164, 1.42, 5.48, false);
  crescent.bezierCurveTo(-0.052, -0.118, -0.09, 0.057, 0.025, 0.162);
  const moon = mesh(
    hoops,
    new T.ExtrudeGeometry(crescent, {
      depth: 0.045,
      bevelSegments: 3,
      bevelSize: 0.014,
      bevelThickness: 0.014,
    }),
    '#ffce57',
    0,
    -drop,
    0,
  );
  moon.rotation.y = 0.84;
  batch(hoops);
  return (t, state) => {
    const angle = (speed) => phase(t, speed, state.loop);
    const spin = Math.max(0, t - state.spin);
    const kick = spin < 4.8 ? TAU * (1 - (1 + 2 * spin) * Math.exp(-2 * spin)) : 0;
    top.rotation.y = 0.57 * Math.sin(angle(0.59)) + 0.09 + kick;
    top.rotation.z = 0.047 * Math.sin(angle(1.21)) + 0.207 * Math.exp(-spin) * Math.sin(4 * spin);
    pendants.forEach((s, i) => {
      s.rotation.y = 0.7 + 0.38 * Math.cos(angle(1.33) + i * 1.4) - (top.rotation.y - kick) * 0.66;
      s.rotation.z = 0.155 * Math.sin(angle(2.7) - i * 0.78) + 0.054 * Math.sin(angle(1.34) + 0.5);
      s.rotation.x = 0.107 * Math.sin(angle(2.08) + i * 2.3);
    });
  };
}

export function chair(parent = stage) {
  const base = group(parent, 2.205, 0, -0.887);
  base.rotation.y = -0.13;
  shadow(base, 0, 0.008, 0, 2.33, 2.3, 0.52);
  const pivot = group(base, 0, 0.064, 0);
  const frame = group(pivot);
  for (const side of [-1, 1]) {
    const x = side * 0.516;
    curve(
      frame,
      oak,
      [
        [x, 0.165, -0.872],
        [x, 0.076, -0.645],
        [x, 0.004, -0.22],
        [x, 0.004, 0.22],
        [x, 0.076, 0.645],
        [x, 0.165, 0.872],
      ],
      0.059,
      24,
    );
    for (const s of [-1, 1])
      stick(frame, oak, [x, 0.04, s * 0.47], [x * 0.86, 0.434, s * 0.387], 0.049, 0.07);
    box(frame, '#edd0a3', side * 0.615, 0.738, 0, 0.241, 0.668, 1.32, 0.104);
    box(frame, cream, side * 0.615, 1.022, 0.025, 0.269, 0.211, 1.365, 0.09);
    box(frame, ivory, side * 0.615, 1.046, 0.03, 0.254, 0.178, 1.354, 0.08);
  }
  box(frame, '#b47242', 0, 0.405, 0.01, 1.289, 0.16, 1.29, 0.048);
  box(frame, '#edc99b', 0, 0.548, 0.02, 1.275, 0.317, 1.28, 0.124);
  const back = group(frame, 0, 0.55, -0.444);
  back.rotation.x = -0.169;
  box(back, '#edcda6', 0, 0.667, -0.066, 1.44, 1.489, 0.298, 0.13);
  box(back, '#fff0cf', 0, 0.7, 0.043, 1.334, 1.373, 0.301, 0.148);
  for (const x of [-0.32, 0, 0.32])
    for (const y of [0.68, 1.05]) egg(back, trim, x, y, 0.191, 0.031, 0.034, 0.017);
  box(frame, ivory, 0, 0.712, 0.104, 1.043, 0.283, 1.149, 0.122);
  curve(
    frame,
    trim,
    [
      [-0.455, 0.713, 0.674],
      [0, 0.713, 0.692],
      [0.455, 0.713, 0.674],
    ],
    0.011,
  );
  const drape = new T.PlaneGeometry(0.61, 1.05, 22, 32);
  const pos = drape.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getX(i),
      v = (0.525 - pos.getY(i)) / 1.05;
    const h = Math.sin(z * 30) * 0.019;
    pos.setXYZ(
      i,
      0.47 + 0.329 * Math.min(1, v * 3.2) + h * v,
      1.155 - 0.68 * Math.max(0, (v - 0.29) / 0.71) + h * (1 - v),
      z + 0.025,
    );
  }
  drape.computeVertexNormals();
  mesh(frame, drape, tartan);
  for (let i = 0; i < 16; i++) {
    const z = -0.265 + 0.039 * i;
    stick(frame, ivory, [0.8, 0.485, z], [0.804, 0.383 + rand() * 0.04, z], 0.009);
  }
  upholstery(frame, back);
  batch(frame);
  const pillow = cushion(pivot);
  return {
    pivot,
    move(t, power, occupied, loop) {
      pillow.visible = !occupied;
      const strength = loop ? 1 : 0.93 + 0.07 * Math.sin(t * 0.85);
      const angle = 0.066 * power * Math.sin(phase(t, 2.02, loop) - 0.11) * strength;
      pivot.rotation.x = angle;
      pivot.position.z = 0.006 * angle;
      pivot.position.y = 0.064 + angle * angle * 1.55;
    },
  };
}

export function lamp(parent = stage) {
  const p = group(parent, 0.453, 0, -1.986);
  const body = group(p);
  shadow(p, 0, 0.009, 0, 1.25, 1.12, 0.52);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      stick(body, oak, [i * 0.3, 0, j * 0.272], [i * 0.274, 0.65, j * 0.26], 0.047, 0.063);
  box(body, oak, 0, 0.591, 0, 0.71, 0.26, 0.634, 0.036);
  box(body, honey, 0, 0.605, 0.316, 0.6, 0.166, 0.033, 0.02);
  egg(body, dark, 0, 0.601, 0.356, 0.049, 0.043, 0.039);
  box(body, '#f1ae67', 0, 0.749, 0, 0.8, 0.095, 0.705, 0.03);
  cyl(body, oak, 0, 0.833, 0, 0.152, 0.084, 0.173);
  egg(body, '#cf9042', 0, 0.95, 0, 0.119, 0.14, 0.119);
  cyl(body, dark, 0, 1.076, 0, 0.038, 0.29);
  const shade = new T.CylinderGeometry(0.164, 0.3, 0.401, 56, 1, true);
  const a = shade.attributes.position;
  for (let i = 0; i < a.count; i++) {
    if (i % 2) {
      a.setX(i, a.getX(i) * 0.908);
      a.setZ(i, a.getZ(i) * 0.908);
    }
  }
  shade.computeVertexNormals();
  mesh(body, shade, mat('#ffdb8d', null, 'glow'), 0, 1.259, 0);
  oval(body, '#dca056', 0, 1.056, 0, 0.29, 0.013);
  oval(body, '#eeb967', 0, 1.46, 0, 0.158, 0.012);
  egg(body, mat('#fff0b5', null, 'glow'), 0, 1.28, 0, 0.12, 0.17, 0.12);
  light.lampPos.value.set(0.453, 1.24, -1.986);
  readingTable(body);
  batch(body);
}
