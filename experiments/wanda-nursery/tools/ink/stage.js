import * as T from 'three';
import {
  PI,
  TAU,
  group,
  stage,
  mesh,
  mat,
  box,
  cyl,
  shadow,
  egg,
  floor,
  stick,
  oval,
  plane,
  light,
  batch,
} from '../../src/art.js';
import { rug } from '../../src/textures.js';
import { crib, chair, lamp, mattressTop } from '../../src/room.js';
import { babyRig } from '../../src/baby.js';
import { feeding } from '../../src/feeding.js';
import { fern, basket, bookcase, wallDecor, stacker, trainScene } from '../../src/objects.js';
import { project, press } from './renderer.js';

const background = group(stage),
  cot = group(stage),
  hook = group(stage);
const play = group(stage),
  sleep = group(stage),
  rocker = group(stage);
const rings = group(stage),
  train = group(stage);
const butter = '#fff1cb',
  honey = '#d18741';

// Camera projection paints a continuous illustration across the wall caps,
// vertical faces, end grain and parquet. All surfaces receive 3D shadows.
const mural = mat(
  '#fff',
  await new T.TextureLoader().loadAsync(
    '../assets/nursery/room.07a1601be23e5cd4d3c7b78e7b5976ff.png',
  ),
  'mural',
);
const mask = mat('#fff', null, 'mask');
function interior() {
  const shell = group(background);
  box(shell, mural, 0, -0.17, 0, 6.64, 0.34, 6.64);
  box(shell, mural, -3.167, 2.073, 0, 0.334, 4.146, 6.668);
  box(shell, mural, 0, 2.073, -3.167, 6.668, 4.146, 0.334);
  shell.children.forEach((o) => {
    o.layers.set(1);
    const { position, uv } = o.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const [x, y] = project(
        o.position.x + position.getX(i),
        o.position.y + position.getY(i),
        o.position.z + position.getZ(i),
      );
      uv.setXY(i, x / 1024, 1 - y / 1024);
    }
  });
  const matting = group(background, 0.567, 0, 0.652);
  shadow(matting, 0, 0.005, 0, 5.72, 5.72, 0.45);
  cyl(matting, '#cb945d', 0, 0.032, 0, 2.39, 0.057, 2.39, 128).layers.set(1);
  floor(matting, rug, 0, 0.063, 0, 4.932, 4.932).layers.set(1);
}

function windowFrame() {
  const frame = group(background, -2.974, 2.565, 0.499);
  frame.rotation.y = PI / 2;
  // Punch the glazing out with a depth-writing transparent material. The
  // window seat, curtains, plants and mullion then cut the weather mask.
  plane(frame, mask, 0, 0, 0.007, 2.811, 1.732);
  for (const s of [-1, 1]) {
    box(frame, honey, s * 1.41, 0, 0.044, 0.14, 1.86, 0.11, 0.015);
    box(frame, butter, s * 1.382, 0, 0.092, 0.091, 1.761, 0.085, 0.009);
    box(frame, honey, 0, s * 0.899, 0.043, 2.89, 0.103, 0.112, 0.01);
    box(frame, butter, 0, s * 0.848, 0.082, 2.76, 0.054, 0.096, 0.008);
  }
  box(frame, '#ecc587', 0, 0, 0.055, 0.114, 1.72, 0.104, 0.01);
  box(frame, butter, 0, 0, 0.097, 0.083, 1.72, 0.073, 0.011);
  box(frame, '#fff4d8', 0, -0.925, 0.102, 2.92, 0.088, 0.232, 0.014);
  stick(frame, honey, [-1.675, 0.987, 0.178], [1.675, 0.987, 0.178], 0.032);
  for (const s of [-1, 1]) {
    egg(frame, '#f8bc47', s * 1.675, 0.987, 0.178, 0.065);
    const fabric = new T.PlaneGeometry(1, 1, 55, 26);
    const { position, uv } = fabric.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = uv.getX(i),
        v = 1 - uv.getY(i),
        f = Math.abs(v - 0.585);
      const wave = Math.cos(x * TAU * 5);
      const width = 0.294 + 1.084 * f ** 1.45;
      position.setXYZ(
        i,
        s * (1.434 - 0.299 * f) + (x - 0.5) * width,
        0.97 - v * 1.918 + 0.025 * wave * v,
        0.227 + wave * (0.032 + f * 0.045) + 0.075 * f,
      );
    }
    fabric.computeVertexNormals();
    mesh(frame, fabric, '#fff2d6');
    oval(frame, '#ed9f3c', s * 1.434, -0.156, 0.22, 0.151, 0.028).scale.y = 0.56;
    for (let i = 0; i < 6; i++)
      oval(frame, butter, s * (0.933 + i * 0.135), 0.978, 0.185, 0.049, 0.016, true).rotation.y =
        PI / 2;
  }
  batch(frame);
  frame.traverse((o) => o.layers.set(1));
}

function name() {
  const letters = [
    ['1000', '1000', '1000', '1000', '1000', '1000', '1111'],
    ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    ['10001', '11001', '11101', '10101', '10111', '10011', '10001'],
    ['01110', '10001', '10001', '10001', '11111', '10001', '10001'],
  ];
  const wall = group(background, -1.34, 3.124, -2.955);
  let u = 0;
  for (const glyph of letters) {
    glyph.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] === '1')
          box(wall, '#fff4cf', u + i * 0.069, -j * 0.069, 0, 0.0691, 0.0691, 0.077);
    });
    u += (glyph[0].length + 1.58) * 0.069;
  }
  batch(wall);
}
interior();
windowFrame();
name();
const clockRoot = group(background, 0.026, 0.097, -0.02);
const clock = wallDecor(clockRoot, false);
const leaves = group(background, -0.26, 0, 0.02);
fern(leaves, -2.16, 0, 2.303, 1.12);
shadow(leaves, -2.16, 0.009, 2.29, 1.54, 1.46, 0.63);
batch(leaves);
const toys = group(background, -0.011, 0, -0.196);
toys.scale.setScalar(1.09);
basket(toys);
batch(toys);
const ledge = group(background, 0.09, 0.19, -0.056);
bookcase(ledge);
batch(ledge);
const table = group(background, -0.23, 0, -0.164);
lamp(table);
light.lampPos.value.set(0.22, 1.24, -2.15);
cot.position.set(-0.475, 0, -0.416);
hook.position.set(-1.981, 4.217, -1.625);
const spin = crib(cot, { carved: false, hanging: hook });
stick(background, honey, [-1.981, 4.217, -1.625], [-1.981, 5.08, -1.625], 0.013).layers.set(1);
const chairRig = chair(rocker);
// The ground shadow stays on the static plate when the seat tilts.
rocker.traverse((o) => {
  if (o.material?.transparent && o.position.y < 0.02) o.visible = false;
});
rocker.position.set(0.192, 0, -0.224);
rocker.children[0].rotation.y = 0.086;
shadow(background, 2.23, 0.071, -0.927, 2.62, 2.164, 0.42);
const luna = babyRig(play);
const feed = feeding(chairRig.pivot, luna);
const bounce = stacker(rings);
rings.position.set(-0.098, 0, 0.043);
const roll = trainScene(train, PI / 2);
train.position.set(0.178, 0, -0.712);

for (const [x, z, c] of [
  [2.455, 0.925, '#438e84'],
  [2.482, 1.151, '#e99845'],
]) {
  const block = group(background, x, 0.149, z);
  box(block, c, 0, 0, 0, 0.18, 0.18, 0.18, 0.012);
  for (const axis of [0, 1, 2]) {
    const pos = [0, 0, 0],
      dim = [0.126, 0.126, 0.126];
    pos[axis] = 0.09;
    dim[axis] = 0.003;
    box(block, '#ffdea2', ...pos, ...dim);
  }
}
play.position.set(0.723, 0.068, 0.782);
sleep.position.set(-1.473, mattressTop + 0.136, -2.1);
sleep.rotation.set(-PI / 2, PI / 2, 0, 'YXZ');
shadow(play, 0, 0.001, 0, 1.066, 0.79, 0.64);
shadow(sleep, 0, 0.265, -0.13, 0.737, 1.36, 0.44).rotation.x = 0;
// Keep the shadow on the mattress. Make the bed an occluder when only
// rendering Luna, so the rails in the background remain in front of her.
const print = press();
const furniture = [];
cot.traverse((o) => {
  if (o.isMesh) furniture.push([o, o.material]);
});

function pose(layer, t, mode, loop) {
  const feeding = ['bottle', 'dad', 'left', 'right'].includes(mode);
  const state = {
    loop,
    headTilt: 0.069,
    mode: feeding ? (mode === 'dad' || mode === 'bottle' ? 'bottle' : 'nursing') : mode,
    side: mode === 'dad' || mode === 'right',
    spin: layer === 'twirl' ? 0 : -10,
    stack: 0,
    train: 0,
  };
  const all = layer === 'all';
  const base = all || layer === 'room';
  background.visible = base;
  cot.visible = base || layer === 'sleep';
  for (const [o, material] of furniture) {
    o.visible = base || !material.transparent;
    o.material = base ? material : mask;
  }
  hook.visible = all || layer === 'mobile' || layer === 'twirl';
  rings.visible = all || layer === 'rings';
  train.visible = all || layer === 'train';
  play.visible = (all && mode === 'play') || layer === 'play';
  sleep.visible = (all && mode === 'sleep') || layer === 'sleep';
  rocker.visible = all || layer === 'chair' || feeding;
  if (play.visible || sleep.visible) {
    const support = play.visible ? play : sleep;
    if (luna.root.parent !== support) support.add(luna.root);
    if (play.visible) play.rotation.y = 0.503 + 0.048 * Math.sin((t * TAU) / 8.6);
    luna.animate(t, mode, loop);
  }
  spin(t, layer === 'twirl' ? { ...state, loop: 9.6 } : state);
  bounce(t, state);
  roll(t, state);
  feed(t, state);
  chairRig.move(t, feeding ? 1 : 0, feeding, loop);
  if (feeding || sleep.visible || play.visible) {
    const scale = luna.head.getWorldScale(new T.Vector3());
    if (scale.toArray().some((v) => Math.abs(v - 0.8) > 1e-6))
      throw Error('Luna changed size in ' + mode);
  }
}
window.render = ({
  layer = 'all',
  mode = 'play',
  t = 0,
  rect = [0, 0, 1024, 1024],
  size = 1.5,
  dusk = 0,
  night = 0,
  morning = 0,
  loop,
}) => {
  pose(layer, t, mode, loop);
  clock(
    new Date(
      2026,
      0,
      1,
      night ? 21 : dusk ? 18 : morning ? 7 : 11,
      night ? 26 : morning ? 12 : dusk ? 42 : 9,
      24,
    ),
  );
  return print(rect, size, dusk, night, morning);
};
