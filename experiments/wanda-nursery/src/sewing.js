import * as T from 'three';
import { V, PI, TAU, group, mesh, mat, egg, curve, oval, star, paint, ease, batch } from './art.js';
import { loft, surface, smoothSeam } from './sculpt.js';

export const garments = {};
await Promise.all(
  ['luna', 'mom', 'dad'].map(async (name) => {
    const tex = await new T.TextureLoader().loadAsync('./' + name + '.webp');
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    garments[name] = mat('#fff', tex);
  }),
);
const cream = '#fff1d2';
const twill = paint(512, 512, (c) => {
  c.fillStyle = '#547694';
  c.fillRect(0, 0, 512, 512);
  for (let i = -512; i < 512; i += 4) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + 512, 512);
    c.strokeStyle = i % 8 ? '#d8edf12d' : '#172a4145';
    c.stroke();
  }
});
twill.wrapS = twill.wrapT = T.RepeatWrapping;
const jeans = mat('#fff', twill);

export function rib(parent, color, r, y, h, depth = 1) {
  return loft(
    parent,
    color,
    [
      [y - h / 2, r * 0.89, r * 0.89 * depth, 0],
      [y - h * 0.42, r, r * depth, 0],
      [y + h * 0.42, r * 1.04, r * 1.04 * depth, 0],
      [y + h / 2, r * 0.965, r * 0.965 * depth, 0],
    ],
    {
      cols: 78,
      rows: 7,
      shape(x, y, z, a) {
        const stitch = 1 + 0.016 * Math.cos(26 * a);
        return [x * stitch, y, z * stitch];
      },
    },
  );
}

// A single knitted tube spans both sides of the elbow or knee. Rotate the
// section frames with the bend so that the printed motifs follow the cloth.
export function garmentLimb(parent, who, leg = false) {
  const infant = who === 'luna',
    dad = who === 'dad';
  const radius = leg ? (infant ? 0.104 : 0.155) : infant ? 0.083 : dad ? 0.136 : 0.122;
  const wrist = leg ? (infant ? 0.075 : 0.103) : infant ? 0.056 : 0.084;
  const cols = 24,
    rows = 28,
    material = leg && !infant ? jeans : garments[who];
  const geometry = surface(cols, rows, (u, v) => {
    const a = u * TAU;
    const repeat = leg && !infant ? 1 : infant ? 0.82 : dad ? 0.64 : 1.04;
    const length = infant ? 0.72 : dad ? 1.1 : 1.25;
    return [
      Math.sin(a),
      v,
      Math.cos(a),
      u * repeat,
      leg && !infant ? v : dad ? 0.5 + (0.28 - v) * length : v * length,
    ];
  });
  const part = mesh(parent, geometry, material);
  part.frustumCulled = false;
  const pos = geometry.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  const band = group(parent),
    h = leg ? 0.088 : infant ? 0.048 : 0.081;
  const trim = leg && !infant ? '#86a3b5' : infant ? '#c5e1fc' : dad ? '#245c57' : '#ffc385';
  rib(band, trim, wrist * 1.08, 0, h);
  const border = leg && !infant ? '#c7c7b4' : infant ? '#85bcea' : dad ? '#e6bd77' : '#f39264';
  for (const side of [-1, 1])
    oval(band, border, 0, side * h * 0.29, 0, wrist * 1.119, infant ? 0.004 : 0.005);
  if (!leg) {
    if (who === 'mom') {
      oval(band, '#bd8340', 0, h * 0.79, 0, wrist * 1.178, 0.009);
      for (let j = 0; j < 15; j++) {
        const a = (j * TAU) / 15;
        egg(
          band,
          j % 3 ? '#ffe9bd' : '#eec463',
          Math.sin(a) * wrist * 1.19,
          h * 0.8,
          Math.cos(a) * wrist * 1.19,
          0.013,
        );
      }
    }
    egg(band, trim, 0, -h * 0.43, 0, wrist * 1.07, h * 0.174, wrist * 1.07);
    egg(
      band,
      who === 'dad' ? '#e1a071' : who === 'luna' ? '#ffbf94' : '#fdbc90',
      0,
      -h * 0.69,
      0,
      wrist * 0.76,
      wrist * 0.96,
      wrist * 0.76,
    );
  }
  batch(band);
  const down = V(0, -1, 0),
    xAxis = V(1, 0, 0);
  const startFrame = new T.Quaternion(),
    bend = new T.Quaternion(),
    rotation = new T.Quaternion();
  const axis = V(),
    lateral = V(),
    binormal = V(),
    p = V();
  const rings = Array.from({ length: rows + 1 }, (_, j) => {
    const cap = j < 5;
    const t = Math.max(0, (j - 5) / (rows - 5));
    const width = cap ? Math.sin((j * PI) / 10) : 1;
    const retreat = cap ? Math.cos((j * PI) / 10) : 0;
    const fold = Math.exp(-(((t - 0.52) / 0.173) ** 2));
    const gathers = Math.exp(-(((t - 0.88) / 0.082) ** 2));
    const angles = Array.from({ length: cols + 1 }, (_, i) => {
      const a = (TAU * i) / cols;
      const pleat =
        fold * 0.053 * Math.cos(48 * t + 1.54 * Math.sin(a)) +
        gathers * 0.041 * Math.cos(t * 65 - 2 * Math.cos(a));
      const drape = 0.028 * Math.cos(7 * a + 0.8 * t) * (fold + gathers);
      const r =
        width * (radius * (1 - 0.084 * t) + (wrist - radius * 0.916) * ease((t - 0.59) / 0.394));
      const f = r * (1 + pleat + drape + (leg || infant ? 0 : 0.051 * fold));
      return [f * Math.sin(a), f * Math.cos(a)];
    });
    return { t, angles, retreat };
  });
  return (shoulder, elbow, hand) => {
    const upper = elbow.clone().sub(shoulder).normalize(),
      lower = hand.clone().sub(elbow).normalize();
    const end = hand.clone().addScaledVector(lower, -(leg ? 0.026 : 0.079));
    const arc = Math.min(shoulder.distanceTo(elbow), end.distanceTo(elbow)) * 0.47;
    const entry = elbow.clone().addScaledVector(upper, -arc),
      exit = elbow.clone().addScaledVector(lower, arc);
    startFrame.setFromUnitVectors(down, upper);
    bend.setFromUnitVectors(upper, lower);
    let k = 0;
    for (const { t, angles, retreat } of rings) {
      const u = Math.min(1, Math.max(0, (t - 0.285) / 0.43));
      if (t < 0.285)
        p.copy(shoulder)
          .lerp(entry, t / 0.285)
          .addScaledVector(upper, -retreat * radius);
      else if (t > 0.715) p.copy(exit).lerp(end, (t - 0.715) / 0.285);
      else
        p.copy(entry)
          .multiplyScalar((1 - u) ** 2)
          .addScaledVector(elbow, 2 * u * (1 - u))
          .addScaledVector(exit, u * u);
      rotation.identity().slerp(bend, u).multiply(startFrame);
      lateral.copy(xAxis).applyQuaternion(rotation);
      axis.copy(down).applyQuaternion(rotation);
      binormal.crossVectors(lateral, axis);
      for (const [x, z] of angles)
        pos.setXYZ(
          k++,
          p.x + lateral.x * x + binormal.x * z,
          p.y + lateral.y * x + binormal.y * z,
          p.z + lateral.z * x + binormal.z * z,
        );
    }
    pos.needsUpdate = true;
    smoothSeam(geometry, cols, rows);
    band.position.copy(end).addScaledVector(lower, -h * 0.19);
    band.quaternion.setFromUnitVectors(down, lower);
  };
}

export function pajamas(chest) {
  loft(
    chest,
    garments.luna,
    [
      [0.039, 0.012, 0.019, 0],
      [0.064, 0.132, 0.115, 0],
      [0.124, 0.201, 0.172, 0],
      [0.182, 0.224, 0.19, 0],
      [0.205, 0.218, 0.193, 0.003],
      [0.238, 0.226, 0.194, 0.005],
      [0.318, 0.214, 0.188, 0.002],
      [0.384, 0.207, 0.174, 0.001],
      [0.452, 0.19, 0.156, 0],
      [0.49, 0.148, 0.127, 0],
      [0.522, 0.105, 0.093, 0],
    ],
    {
      cols: 54,
      shape(x, y, z, a, u) {
        const fold =
          Math.exp(-(((y - 0.204) / 0.064) ** 2)) *
          (0.011 * Math.sin(5 * a + 67 * y) + 0.005 * Math.sin(11 * a));
        return [x + fold * Math.sin(a), y, z + fold * Math.cos(a), u * 2, y * 1.6];
      },
    },
  );
  rib(chest, '#d7efff', 0.153, 0.484, 0.047, 0.92);
  // Cream piping and a crescent-shaped bib with an appliquéd sun.
  for (const s of [-1, 1]) {
    curve(
      chest,
      '#477abc',
      [
        [0.139 * s, 0.47, 0.066],
        [0.17 * s, 0.413, 0.088],
        [0.203 * s, 0.346, 0.056],
      ],
      0.005,
      9,
    );
    curve(
      chest,
      '#a4d8ff',
      [
        [0.139 * s, 0.47, 0.074],
        [0.165 * s, 0.412, 0.099],
        [0.195 * s, 0.348, 0.077],
      ],
      0.005,
      9,
    );
  }
  const bib = group(chest, 0, 0.406, 0.147);
  bib.rotation.x = -0.44;
  egg(bib, '#3b6ea0', 0, 0, 0, 0.147, 0.108, 0.041, 1);
  egg(bib, '#ffecbb', 0, 0.008, 0.006, 0.144, 0.107, 0.041, 1);
  egg(bib, '#fff8df', 0, 0.015, 0.013, 0.135, 0.099, 0.039, 1);
  for (let i = -7; i <= 7; i++) {
    const a = i * 0.188;
    const stitch = egg(
      bib,
      '#da9a55',
      0.123 * Math.sin(a),
      0.013 - 0.089 * Math.cos(a),
      0.031,
      0.008,
      0.0029,
      0.0028,
    );
    stitch.rotation.z = a;
  }
  const patch = group(bib, 0, -0.015, 0.042);
  star(patch, '#f3a342', 0, 0, 0, 0.049);
  star(patch, '#ffce5e', 0, 0.005, 0.004, 0.044);
  for (const s of [-1, 1]) egg(patch, '#93502b', s * 0.012, 0, 0.032, 0.004);
  curve(
    patch,
    '#a75238',
    [
      [-0.006, -0.008, 0.032],
      [0, -0.011, 0.032],
      [0.006, -0.008, 0.032],
    ],
    0.0018,
    6,
  );
  for (let i = 0; i < 2; i++) {
    egg(chest, '#3c70a9', 0, 0.23 + 0.045 * i, 0.204, 0.016, 0.016, 0.007);
    egg(chest, '#fff4cf', 0, 0.232 + 0.045 * i, 0.21, 0.012, 0.012, 0.006);
  }
}

export function boot(foot) {
  const sock = group(foot);
  sock.rotation.x = PI / 2;
  loft(sock, '#82b5ec', [
    [-0.098, 0.009, 0.009, 0],
    [-0.076, 0.071, 0.068, 0],
    [-0.021, 0.096, 0.117, -0.004],
    [0.045, 0.098, 0.132, -0.01],
    [0.074, 0.095, 0.123, -0.004],
    [0.093, 0.082, 0.107, 0],
    [0.102, 0.008, 0.012, 0],
  ]);
  egg(foot, '#447bb6', 0, 0, 0.086, 0.093, 0.122, 0.021, 1);
  egg(foot, '#e1f3ff', 0, 0, 0.094, 0.089, 0.115, 0.019, 1);
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    egg(
      foot,
      '#6da4d7',
      0.078 * Math.sin(a),
      0.103 * Math.cos(a),
      0.103,
      0.005,
      0.003,
      0.003,
    ).rotation.z = a;
  }
  egg(foot, '#69a4dc', 0, -0.031, 0.113, 0.039, 0.03, 0.004);
  for (let i = -1; i <= 1; i++)
    egg(foot, '#6da7dd', 0.034 * i, 0.022 - 0.012 * Math.abs(i), 0.112, 0.014, 0.017, 0.005);
}

export function sweater(p, dad) {
  const material = dad ? garments.dad : garments.mom;
  const trim = dad ? '#285c55' : '#f8ab75',
    edge = dad ? '#edc576' : '#c95c46';
  loft(
    p,
    material,
    [
      [0.98, 0.249, 0.174, 0.031],
      [1.042, 0.351, 0.226, 0.031],
      [1.132, 0.359, 0.231, 0.021],
      [1.207, 0.342, 0.237, 0.013],
      [1.335, 0.351, 0.247, 0.003],
      [1.473, 0.378, 0.251, -0.009],
      [1.55, 0.381, 0.237, -0.011],
      [1.61, 0.341, 0.21, -0.019],
      [1.665, 0.214, 0.161, -0.029],
      [1.706, 0.156, 0.141, -0.038],
    ],
    {
      cols: 60,
      shape(x, y, z, a, u) {
        const fold =
          0.007 * Math.sin(a * 10 + y * 3) +
          0.008 * Math.cos(a * 4 + 77 * y) * Math.exp(-(((y - 1.128) / 0.084) ** 2));
        return [
          x + fold * Math.sin(a),
          y,
          z + fold * Math.cos(a),
          u * (dad ? 1.76 : 2.1),
          dad ? 0.5 + (y - 1.531) * 1.95 + 0.115 * Math.sin(a) ** 2 : y * 0.94,
        ];
      },
    },
  );
  const collar = group(p, 0, 1.675, -0.038);
  loft(
    collar,
    trim,
    [
      [-0.026, 0.218, 0.193, 0],
      [0.018, 0.198, 0.176, 0],
      [0.039, 0.176, 0.155, 0],
      [0.04, 0.121, 0.11, 0],
      [0.01, 0.12, 0.099, 0],
    ],
    {
      cols: 78,
      rows: 14,
      shape(x, y, z, a) {
        const f = 1 + 0.016 * Math.cos(a * 26);
        return [x * f, y, z * f];
      },
    },
  );
  oval(collar, edge, 0, 0.012, 0, 0.202, 0.007).scale.y = 0.899;
  oval(collar, edge, 0, 0.036, 0, 0.178, 0.006).scale.y = 0.893;
  if (!dad) {
    loft(p, cream, [
      [1.063, 0.17, 0.041, 0.199],
      [1.22, 0.19, 0.058, 0.195],
      [1.373, 0.185, 0.06, 0.192],
      [1.506, 0.184, 0.076, 0.184],
      [1.597, 0.166, 0.064, 0.161],
      [1.667, 0.131, 0.036, 0.101],
    ]);
    for (const s of [-1, 1]) {
      const line = [
        [s * 0.119, 1.679, 0.112],
        [s * 0.165, 1.6, 0.172],
        [s * 0.182, 1.5, 0.205],
        [s * 0.191, 1.34, 0.213],
        [s * 0.19, 1.17, 0.218],
        [s * 0.188, 1.063, 0.22],
      ];
      curve(p, '#bd5945', line, 0.031);
      curve(
        p,
        trim,
        line.map(([x, y, z]) => [x, y, z + 0.012]),
        0.025,
      );
      for (const [x, y, z] of line.slice(1, 5))
        egg(p, s > 0 ? '#d27a4d' : '#fff3c8', x, y, z + 0.035, 0.017, 0.018, 0.009);
    }
    curve(
      p,
      '#c78135',
      [
        [-0.127, 1.694, 0.109],
        [-0.091, 1.607, 0.222],
        [0, 1.55, 0.268],
        [0.091, 1.607, 0.222],
        [0.127, 1.694, 0.109],
      ],
      0.0053,
    );
    egg(p, '#d8973a', 0, 1.526, 0.271, 0.027, 0.033, 0.01);
    egg(p, '#ffd77d', 0, 1.526, 0.278, 0.021, 0.027, 0.01);
    egg(p, '#fff4b1', -0.007, 1.537, 0.286, 0.007);
  }
}

export function slippers(p, s) {
  const foot = group(p, 0.203 * s, 0.138, 0.974);
  foot.rotation.y = 0.12 * s;
  egg(foot, cream, 0, 0.114, -0.065, 0.104, 0.156, 0.109);
  loft(foot, '#915031', [
    [-0.102, 0.095, 0.189, 0.06],
    [-0.095, 0.128, 0.224, 0.059],
    [-0.06, 0.139, 0.23, 0.062],
    [-0.037, 0.13, 0.217, 0.063],
  ]);
  loft(foot, '#d28a4f', [
    [-0.064, 0.132, 0.222, 0.064],
    [-0.022, 0.137, 0.229, 0.064],
    [0.052, 0.124, 0.199, 0.071],
    [0.072, 0.115, 0.147, 0.034],
    [0.122, 0.096, 0.113, -0.059],
  ]);
  egg(foot, '#edb573', 0, 0.055, 0.139, 0.118, 0.053, 0.139, 1);
  for (const side of [-1, 1]) {
    curve(
      foot,
      '#97512d',
      [
        [side * 0.112, 0.063, 0.078],
        [side * 0.106, 0.046, 0.203],
        [side * 0.067, 0.043, 0.249],
        [0, 0.041, 0.27],
      ],
      0.01,
    );
    for (let j = 0; j < 6; j++) {
      const t = ((j / 6) * PI) / 2;
      egg(
        foot,
        '#ffdd9b',
        side * 0.117 * Math.cos(t),
        0.046,
        0.129 + 0.14 * Math.sin(t),
        0.006,
        0.011,
        0.008,
      );
    }
    curve(
      foot,
      '#8e4d32',
      [
        [0, 0.106, 0.11],
        [side * 0.06, 0.135, 0.094],
        [side * 0.071, 0.136, 0.137],
        [0, 0.112, 0.111],
        [side * 0.055, 0.096, 0.191],
      ],
      0.008,
    );
  }
  oval(foot, '#ffdb98', 0, 0.115, -0.048, 0.101, 0.017).scale.y = 1.19;
  egg(foot, '#914f31', 0, 0.117, 0.11, 0.022);
}
