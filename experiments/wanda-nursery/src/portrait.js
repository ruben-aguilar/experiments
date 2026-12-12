import * as T from 'three';
import { group, egg, curve, mat, batch, clamp, mix } from './art.js';
import { loft } from './sculpt.js';
import { locks } from './hair.js';

const profiles = {
  luna: [
    [-0.323, 0.002, 0.003, 0.055],
    [-0.306, 0.092, 0.109, 0.055],
    [-0.271, 0.168, 0.184, 0.045],
    [-0.217, 0.241, 0.242, 0.032],
    [-0.142, 0.3, 0.286, 0.018],
    [-0.072, 0.314, 0.304, 0.007],
    [0.012, 0.311, 0.314, 0],
    [0.118, 0.301, 0.298, -0.006],
    [0.21, 0.249, 0.248, -0.014],
    [0.28, 0.165, 0.172, -0.021],
    [0.317, 0.077, 0.081, -0.026],
    [0.325, 0.001, 0.001, -0.026],
  ],
  mom: [
    [-0.347, 0.002, 0.002, 0.116],
    [-0.331, 0.084, 0.094, 0.109],
    [-0.296, 0.151, 0.157, 0.082],
    [-0.229, 0.218, 0.211, 0.043],
    [-0.137, 0.256, 0.249, 0.019],
    [-0.059, 0.269, 0.269, 0.01],
    [0.044, 0.269, 0.282, 0.002],
    [0.145, 0.27, 0.273, -0.004],
    [0.246, 0.224, 0.229, -0.009],
    [0.318, 0.134, 0.144, -0.02],
    [0.346, 0.002, 0.002, -0.02],
  ],
  dad: [
    [-0.35, 0.002, 0.002, 0.105],
    [-0.34, 0.101, 0.099, 0.098],
    [-0.31, 0.17, 0.158, 0.075],
    [-0.258, 0.222, 0.203, 0.048],
    [-0.153, 0.266, 0.248, 0.021],
    [-0.057, 0.278, 0.27, 0.012],
    [0.035, 0.279, 0.28, 0.005],
    [0.15, 0.275, 0.267, -0.006],
    [0.245, 0.231, 0.22, -0.019],
    [0.311, 0.137, 0.151, -0.024],
    [0.35, 0.002, 0.002, -0.027],
  ],
};
const ink = '#48272a';
const tan = { luna: '#ffbf94', mom: '#fdbc90', dad: '#e1a071' };
const gauss = (x, y, w, h) => Math.exp(-((x / w) ** 2 + (y / h) ** 2));

function headForm(parent, who, skin) {
  const baby = who === 'luna',
    dad = who === 'dad';
  return loft(parent, mat('#fff', skin, 'portrait'), profiles[who], {
    cols: 144,
    rows: 100,
    shape(x, y, z, phi) {
      const front = Math.max(0, Math.cos(phi));
      const abs = Math.abs(x);
      // Broad, round planes keep shadows off the painted eyes when the head tilts.
      const nose = baby ? -0.096 : -0.112;
      const cheek = gauss(abs - (baby ? 0.17 : 0.15), y + 0.126, 0.108, 0.087);
      const contour = 0.018 * cheek + 0.014 * gauss(x, y + 0.18, 0.13, 0.087);
      const bridge = (baby ? 0.005 : 0.012) * gauss(x, y - nose - 0.045, 0.053, 0.081);
      const tip = (baby ? 0.017 : dad ? 0.036 : 0.026) * gauss(x, y - nose, 0.043, 0.032);
      const depth = z + front * (contour + bridge + tip);
      // Keep the brushwork in face coordinates, including when the head turns.
      const u = Math.cos(phi) >= 0 ? x : Math.sign(x) * (0.39 - 0.03 * front);
      return [x, y, depth, 0.5 + u / 0.8, 0.5 + y / 0.8];
    },
  });
}

function paintFace(who) {
  const baby = who === 'luna',
    dad = who === 'dad';
  const size = 768;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  c.translate(size / 2, size / 2);
  c.scale(size / 800, size / 800);
  c.lineJoin = c.lineCap = 'round';
  const oval = (x, y, w, h, color) => {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  function patch(x, y, w, h, color, alpha = 1) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(0.52, color + '93');
    g.addColorStop(1, color + '00');
    c.globalAlpha = alpha;
    oval(0, 0, 1, 1, g);
    c.restore();
  }
  function path(d, color, weight = 0) {
    const p = new Path2D(d);
    if (weight) {
      c.lineWidth = weight;
      c.strokeStyle = color;
      c.stroke(p);
    } else {
      c.fillStyle = color;
      c.fill(p);
    }
  }
  function sides(draw) {
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      draw(s);
      c.restore();
    }
  }
  const nose = baby ? 96 : 112,
    ey = baby ? 49 : 48,
    ex = baby ? 122 : 108;
  const skin = tan[who];
  c.fillStyle = skin;
  c.fillRect(-400, -400, 800, 800);
  patch(0, -115, 251, 238, '#fff2bb', 0.51);
  patch(0, 247, 189, 106, '#ed7959', 0.23);
  if (dad) {
    // A soft broken edge where the beard fades into the cheeks.
    const fade = c.createLinearGradient(0, 130, 0, 338);
    fade.addColorStop(0, '#78332a64');
    fade.addColorStop(0.7, '#683128ca');
    fade.addColorStop(1, '#482529');
    path(
      'M-282 23 Q-200 161 -130 167 Q-114 179 -95 196 Q-56 230 0 224 Q56 230 95 196 Q114 179 130 167 Q200 161 282 23 L300 380 L-300 380Z',
      fade,
    );
    for (let i = 0; i < 164; i++) {
      const x = 226 * Math.sin(i * 18.726),
        y = 158 + 158 * (0.5 + 0.5 * Math.cos(i * 17.314));
      if (y < 240 - 0.41 * Math.abs(x)) continue;
      path('M' + x + ' ' + y + 'l' + -x * 0.024 + ' 6', i % 3 ? '#71363298' : '#f4af726b', 2.2);
    }
  }
  sides((s) => {
    const x = baby ? 185 : 163,
      y = baby ? 126 : 124;
    patch(x, y, 89, 59, '#f08064', dad ? 0.3 : 0.55);
    oval(x, y, baby ? 54 : 47, baby ? 32 : 26, dad ? '#ed795138' : '#f47a6055');
    if (!dad) {
      // A few uneven brush marks on the cheeks.
      for (let k = -1; k <= 1; k++)
        path('M' + (x + 15 * k - 4) + ' ' + (y + 3 + s * 2) + 'l6 -10', '#ffcf9fb3', 4);
    }
  });
  patch(0, nose + 5, 37, 19, '#df7851', 0.48);
  oval(0, nose + 1, baby ? 14 : 18, baby ? 8 : 10, dad ? '#c5754d' : '#ef9067');
  const mouthY = baby ? 155 : 181;
  const base = document.createElement('canvas');
  base.width = base.height = size;
  base.getContext('2d').drawImage(canvas, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  let last = '';
  function pose(blink, joy, sleeping, look = 0, lift = 0) {
    // Quantise imperceptible changes so a resting face reuses the same texture.
    const key = [blink, joy, look, lift].map((v) => Math.round(v * 32)).join(',') + sleeping;
    if (last === key) return;
    last = key;
    c.drawImage(base, -400, -400, 800, 800);
    const open = clamp(1 - blink);
    const smile = clamp(joy);
    sides((s) => {
      c.translate(ex, ey);
      c.save();
      c.translate(0, -(baby ? 83 : dad ? 96 : 72) - lift * 9 + blink * 7 - smile * 3);
      c.rotate(0.12 + 0.045 * s * look);
      c.scale(baby ? 0.8 : 1, dad ? 1.32 : 0.98);
      path(
        'M-42 2 C-28 -21 19 -23 44 2 C18 -8 -9 -7 -34 6 Q-47 10 -42 2Z',
        dad ? '#5d3328' : '#8a472f',
      );
      c.restore();

      if (!baby) {
        // Lowered lids follow the tilt of the head. A longer arc reads clearly
        // through the glasses even in the full-room view.
        c.translate(0, -3 + 6 * blink - 4 * lift + 6 * smile);
        c.rotate(-0.025 + s * look * 0.043);
        const bend = 18 + blink * 6 - 24 * smile;
        const lid = new Path2D();
        lid.moveTo(-44, 0);
        lid.bezierCurveTo(-27, bend, 25, bend + 1, 44, -6);
        lid.bezierCurveTo(41, bend + 13, -28, bend + 20, -44, 0);
        c.fillStyle = ink;
        c.fill(lid);
        if (!dad) path('M30 3 Q45 1 50 -11 Q48 5 38 9 Z', ink);
        return;
      }

      // Both eyelids meet on the same shallow arc. It curves up during a laugh.
      const width = mix(41, 32, open);
      const height = mix(6.6, 42 - smile * 6, open);
      const bend = blink * (sleeping ? 17 : mix(16, -24, smile));
      c.translate(s * look * open * 8, -smile * 6 + blink * 2);
      const eye = new Path2D();
      eye.moveTo(-width, 0);
      for (const sign of [-1, 1]) {
        const extent = sign * width;
        const edge = bend + sign * height;
        eye.bezierCurveTo(extent, 0.56 * sign * height, extent * 0.55, edge, 0, edge);
        eye.bezierCurveTo(-extent * 0.55, edge, -extent, 0.56 * sign * height, -extent, 0);
      }
      eye.closePath();
      const chocolate = c.createLinearGradient(0, -height, 0, height);
      chocolate.addColorStop(0.4, ink);
      chocolate.addColorStop(1, '#693731');
      c.fillStyle = chocolate;
      c.fill(eye);
      if (open > 0.68) {
        c.globalAlpha = clamp((open - 0.68) / 0.32);
        oval(-10 * s, bend - 0.39 * height, 9.5, 9.5, '#fff3d4');
      }
    });
    c.save();
    c.translate(0, mouthY);
    if (sleeping) {
      path('M-24 -3 Q-2 12 23 -4', '#a55542', 8);
    } else if (baby) {
      // Keep the corners of the smile continuous as the mouth opens.
      const w = 44 + 17 * smile;
      const y = -6 - 7 * smile;
      const top = 23 - 13 * smile;
      const depth = 14 + 42 * smile;
      const lip = new Path2D();
      lip.moveTo(-w, y);
      lip.quadraticCurveTo(-2, top, w, y);
      lip.bezierCurveTo(w * 0.62, depth, -w * 0.6, depth, -w, y);
      c.fillStyle = ink;
      c.fill(lip);
      c.lineWidth = 9;
      c.strokeStyle = ink;
      c.stroke(lip);
      if (smile > 0.1) {
        c.clip(lip);
        oval(0, 17 + 20 * smile, 35 * smile, 21 * smile, '#f68c79');
      }
    } else {
      c.scale(1 + smile * 0.12, 0.91 + smile * 0.35);
      path('M-41 -6 Q-3 27 42 -6', '#68332d', 10);
    }
    c.restore();
    tex.needsUpdate = true;
  }
  return { tex, pose };
}

export function portrait(parent, who) {
  const baby = who === 'luna',
    dad = who === 'dad';
  const head = group(parent),
    fixed = group(head);
  const { tex, pose } = paintFace(who);
  headForm(head, who, tex);
  for (const side of [-1, 1]) {
    const ear = group(fixed, side * (baby ? 0.311 : 0.269), baby ? -0.074 : -0.078, -0.007);
    ear.rotation.y = side * 0.51;
    egg(ear, tan[who], 0, 0, 0, 0.056, 0.076, 0.045, 1);
    egg(ear, dad ? '#bd6f55' : '#f08c72', 0, 0.003, 0.026, 0.041, 0.054, 0.024);
    curve(
      ear,
      dad ? '#e89b74' : '#ffb48c',
      [
        [side * 0.018, -0.015, 0.042],
        [side * 0.025, 0.011, 0.045],
        [side * 0.008, 0.03, 0.046],
        [-side * 0.014, 0.024, 0.044],
      ],
      0.008,
    );
    egg(ear, tan[who], -side * 0.013, -0.018, 0.044, 0.017, 0.024, 0.013);
  }
  const fringe = locks(fixed, head, who);
  batch(fixed);
  const mouth = group(head, 0, -0.155, 0.325);
  return { head, mouth, pose, fringe };
}
