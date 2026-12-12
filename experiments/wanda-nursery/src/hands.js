import { group, batch, egg, curve } from './art.js';
import { loft, sweep } from './sculpt.js';

export function hand(parent, skin, small = false) {
  const h = group(parent),
    fixed = group(h),
    fingers = [];
  h.scale.setScalar(small ? 0.91 : 0.893);
  loft(
    fixed,
    skin,
    [
      [-0.092, 0.047, 0.034, 0],
      [-0.054, 0.077, 0.046, 0],
      [-0.012, 0.094, 0.052, 0.002],
      [0.026, 0.089, 0.047, 0.004],
      [0.065, 0.079, 0.032, 0.003],
      [0.073, 0.028, 0.012, 0.003],
    ],
    { cols: 24, rows: 12 },
  );
  const pink = skin === '#e1a071' ? '#f4b890' : '#ffd2b2';
  for (let i = 0; i < 4; i++) {
    const off = i - 1.5;
    const joint = group(small ? h : fixed, off * 0.041, 0.042 - 0.006 * Math.abs(off), 0.004);
    const length = (small ? 0.91 : 1.2) * [0.097, 0.104, 0.096, 0.073][i];
    const r = [0.023, 0.024, 0.022, 0.021][i];
    sweep(
      joint,
      skin,
      [
        [0, -0.02, 0, r * 0.91],
        [0, 0.005, 0, r * 1.04],
        [0, length * 0.45, 0.001, r],
        [0, length * 0.77, -0.009, r * 0.872],
        [0, length * 0.94, -0.019, r * 0.676],
        [0, length, -0.026, 0.001],
      ],
      [0, 0, 1],
      { rows: 11 },
    );
    const nail = egg(joint, pink, 0, length * 0.797, r * 0.41, 0.011, 0.014, 0.003);
    nail.rotation.x = -0.44;
    joint.rotation.z = -off * (small ? 0.057 : 0.014);
    joint.rotation.x = -0.25 - 0.101 * i;
    if (small) fingers.push(batch(joint));
  }
  sweep(fixed, skin, [
    [-0.027, -0.064, -0.002, 0.021],
    [-0.063, -0.023, -0.003, 0.038],
    [-0.092, 0.005, 0.002, 0.033],
    [-0.114, 0.042, 0.005, 0.024],
    [-0.119, 0.061, 0.003, 0.001],
  ]);
  egg(fixed, pink, -0.113, 0.042, 0.026, 0.01, 0.012, 0.004).rotation.z = 0.32;
  curve(
    fixed,
    small ? '#eb9e79' : '#bf7758',
    [
      [-0.073, -0.026, 0.042],
      [-0.068, -0.003, 0.043],
      [-0.067, 0.006, 0.04],
    ],
    0.0018,
    6,
  );
  if (small) {
    curve(
      fixed,
      '#ec9e7b',
      [
        [-0.061, 0.012, -0.031],
        [-0.026, 0.018, -0.044],
        [0.011, 0.019, -0.045],
        [0.051, 0.004, -0.039],
      ],
      0.0024,
      9,
    );
    curve(
      fixed,
      '#eb9f78',
      [
        [-0.05, 0.006, -0.04],
        [-0.029, -0.012, -0.047],
        [-0.026, -0.036, -0.042],
      ],
      0.0022,
      9,
    );
  }
  batch(fixed);
  return {
    h,
    pose(splay, curl) {
      fingers.forEach((f, i) => {
        f.rotation.z = -(i - 1.5) * (0.051 + 0.136 * splay);
        f.rotation.x = -0.12 * (1 - splay) - curl * (0.74 + 0.067 * i);
      });
    },
  };
}
