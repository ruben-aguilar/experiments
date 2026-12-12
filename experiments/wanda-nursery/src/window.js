import * as T from 'three';
import {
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
  light,
  mix,
  fade,
} from './art.js';

function blend(colors, warm, dark, wet) {
  return colors[0].map((n, i) =>
    mix(mix(mix(n, colors[1][i], warm), colors[2][i], dark), colors[3][i], wet * (1 - dark * 0.48)),
  );
}
const rgb = (v) => 'rgb(' + v.map(Math.round).join(',') + ')';
const hills = await new T.ImageLoader().loadAsync('./hills.webp');
function tintLandscape(tint, opacity, lights = false) {
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = 683;
  const ctx = sheet.getContext('2d');
  ctx.drawImage(hills, 0, 0, sheet.width, sheet.height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = opacity;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(hills, 0, 0);
  if (lights) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.scale(2, 2);
    for (const [x, y] of [
      [333, 204],
      [341, 204],
      [356, 199],
      [319, 206],
      [303, 207],
      [110, 132],
    ]) {
      const gl = ctx.createRadialGradient(x, y, 0, x, y, 7);
      gl.addColorStop(0, '#ffde87');
      gl.addColorStop(0.24, '#ff9b3899');
      gl.addColorStop(1, '#ff8b2100');
      ctx.fillStyle = gl;
      ctx.fillRect(x - 7, y - 7, 14, 14);
    }
  }
  return sheet;
}
const sunsetHills = tintLandscape('#fea176', 0.92),
  nightHills = tintLandscape('#28437b', 1, true),
  rainHills = tintLandscape('#839eb5', 0.9);
export function windowScene() {
  const window = group(stage, -2.945, 2.25, 0.65);
  window.rotation.y = PI / 2;
  const frame = group(window);
  const scene = paint(768, 600, () => {});
  scene.generateMipmaps = false;
  scene.minFilter = T.LinearFilter;
  plane(window, mat('#fff', scene, 'sky'), 0, 0, 0.01, 2.54, 1.951);
  const ctx = scene.image.getContext('2d');
  ctx.scale(1.5, 1.5);
  for (const s of [-1, 1]) {
    box(frame, '#bf814a', s * 1.275, 0, 0.045, 0.112, 2.065, 0.15, 0.018);
    box(frame, '#ffecbd', s * 1.217, 0, 0.078, 0.068, 1.988, 0.099, 0.009);
    box(frame, '#e7ae6a', 0, s * 0.982, 0.046, 2.62, 0.105, 0.15, 0.014);
    box(frame, '#ffecbd', 0, s * 0.941, 0.072, 2.47, 0.051, 0.098, 0.006);
  }
  box(frame, '#ffe9b7', 0, 0, 0.054, 0.06, 1.9, 0.096, 0.008);
  box(frame, '#ffe9b7', 0, 0, 0.055, 2.42, 0.053, 0.092, 0.008);
  box(frame, '#ffe5b1', 0, -1.03, 0.099, 2.818, 0.096, 0.31, 0.024);
  stick(frame, '#bb773e', [-1.535, 1.143, 0.21], [1.535, 1.143, 0.21], 0.036);
  const curtains = [];
  for (const s of [-1, 1]) {
    egg(frame, '#dfa04e', s * 1.55, 1.143, 0.21, 0.076);
    for (let i = 0; i < 6; i++)
      oval(frame, '#cc9049', s * (0.78 + i * 0.118), 1.122, 0.204, 0.062, 0.015, true).rotation.y =
        PI / 2;
    const fabric = paint(256, 512, (c, w, h) => {
      c.fillStyle = '#ffedcd';
      c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 51.2) {
        c.fillStyle = '#f6cc92';
        c.fillRect(x + 12, 0, 10, h);
        c.fillRect(x + 28, 0, 2.4, h);
      }
      c.fillStyle = '#d99554';
      c.fillRect(0, 489, w, 3);
      c.fillRect(0, 498, w, 2);
    });
    const geo = new T.PlaneGeometry(1, 1, 44, 28);
    mesh(window, geo, mat('#fff', fabric));
    const tie = group(window, s * 1.23, -0.242, 0.286);
    oval(tie, '#d69843', 0, 0, 0, 0.152, 0.024).scale.y = 0.64;
    curve(
      tie,
      '#dea04d',
      [
        [0, 0, 0.124],
        [-s * 0.044, -0.12, 0.148],
        [-s * 0.06, -0.18, 0.134],
      ],
      0.014,
    );
    cyl(tie, '#e7ad51', -s * 0.06, -0.207, 0.134, 0.021, 0.104, 0.049);
    curtains.push({ s, geo });
  }
  batch(frame);
  window.traverse((o) => o.layers.set(1));
  const points = Array.from({ length: 110 }, () => [rand(), rand(), rand(), rand()]);
  const clouds = Array.from({ length: 8 }, () => [rand() * 800, rand() * 220, 0.4 + rand() * 0.84]);

  let last = -1,
    previous = '';
  return (t, state, cam) => {
    const { night: n, dusk: d, weather: w } = state;
    for (const { s, geo } of curtains) {
      const a = geo.attributes.position,
        uv = geo.attributes.uv;
      for (let i = 0; i < a.count; i++) {
        const x = uv.getX(i),
          v = 1 - uv.getY(i),
          f = Math.abs(v - 0.63);
        const width = 0.291 + 1.06 * Math.pow(f, 1.75);
        const wave = Math.cos(x * TAU * 5 + 0.42 * Math.sin(v * 4 + t * 0.84));
        const wind = (0.038 + 0.026 * w) * Math.pow(v, 3) * Math.sin(t * 1.66 + s + 3 * v + x);
        a.setXYZ(
          i,
          s * (1.249 - 0.34 * f * f) + width * (x - 0.5) + wind,
          1.101 - v * 2.07 + 0.014 * v * wave + wind * 0.45,
          0.261 + wave * (0.032 + f * 0.054) + 0.06 * f + wind * 0.75,
        );
      }
      a.needsUpdate = true;
      geo.computeVertexNormals();
    }
    if (Math.abs(t - last) < 0.049 && previous === state.skyKey) return;
    last = t;
    previous = state.skyKey;
    function color(...c) {
      return rgb(blend(c, d, n, w));
    }
    let sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, color([74, 175, 219], [151, 103, 158], [24, 40, 87], [94, 122, 151]));
    sky.addColorStop(0.63, color([156, 219, 239], [255, 155, 96], [51, 88, 154], [168, 179, 187]));
    sky.addColorStop(1, color([255, 244, 204], [255, 218, 122], [117, 157, 187], [215, 214, 199]));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 400);
    const disc = (x, y, r, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    };
    ctx.globalAlpha = n;
    for (const [x, y, a] of points) {
      ctx.globalAlpha = n * (0.38 + 0.62 * Math.sin(t * 1.05 + a * 10) ** 2);
      disc(512 * x, y * 325, 1 + a * 1.35, '#fff4cd');
    }
    ctx.globalAlpha = 1 - w * 0.73;
    const sx = 333 - 161 * d,
      sy = 62 + 51 * d;
    const halo = ctx.createRadialGradient(sx, sy, 19, sx, sy, 109);
    halo.addColorStop(0, n > 0.64 ? '#fff5b877' : '#ffedaec7');
    halo.addColorStop(1, '#ffeca700');
    disc(sx, sy, 115, halo);
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, 32, 0, TAU);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(sx, sy, 33, 0, TAU);
    if (n > 0) ctx.arc(sx + 60 - 43 * n, sy - 10, 28, 0, TAU);
    ctx.fillStyle = '#fff9cd';
    ctx.fill('evenodd');
    ctx.restore();
    for (const [x, y, f] of clouds) {
      const u = ((x + t * (6 + 11 * w) * f) % 800) - 143;
      ctx.globalAlpha = (0.67 + 0.19 * w) * (1 - 0.68 * n);
      const cc = color([255, 253, 237], [255, 204, 163], [109, 144, 191], [195, 205, 212]);
      for (const [a, b, r] of [
        [-45, 0, 18],
        [-18, -9, 27],
        [12, -17, 32],
        [44, -4, 23],
        [66, 4, 13],
      ]) {
        disc(u + a * f, y + b * f, r * f, cc);
      }
      ctx.fillStyle = cc;
      ctx.fillRect(u - 49 * f, y, 112 * f, 14 * f);
    }
    ctx.globalAlpha = 1;
    const x = -42 + Math.sin(cam.yaw - 0.785) * 57;
    const y = -14 - (cam.pitch - 0.54) * 30;
    ctx.drawImage(hills, x, y, 596, 438);
    if (d > 0.001) {
      ctx.globalAlpha = d;
      ctx.drawImage(sunsetHills, x, y, 596, 438);
    }
    if (w > 0.001) {
      ctx.globalAlpha = w;
      ctx.drawImage(rainHills, x, y, 596, 438);
    }
    if (n > 0.001) {
      ctx.globalAlpha = n;
      ctx.drawImage(nightHills, x, y, 596, 438);
    }
    ctx.globalAlpha = 1;
    if (state.weatherName === 'rain' || state.weatherName === 'snow') {
      const rain = state.weatherName === 'rain';
      ctx.strokeStyle = '#e3f6ffd4';
      ctx.lineWidth = 2;
      for (const [u, v, a, b] of points) {
        const x = (u * 512 + Math.sin(t * 0.92 + b * 11) * 24 + 522) % 522,
          y = ((v * 430 + t * (rain ? 355 : 31) * (1 + a)) % 430) - 20;
        ctx.globalAlpha = (0.38 + 0.59 * b) * w;
        if (rain) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 7, y + 16 + a * 10);
          ctx.stroke();
        } else disc(x, y, 1.5 + 2 * a, '#fffefa');
      }
    }
    ctx.globalAlpha = 1;
    scene.needsUpdate = true;
  };
}

export function atmosphere() {
  const p = group(stage);
  p.layers.set(1);
  const dust = [];
  for (let i = 0; i < 31; i++) {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: fade,
        transparent: true,
        color: 0xffe6ac,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    p.add(m);
    m.layers.set(1);
    const u = rand(),
      r = 0.025 + rand() * 0.048;
    m.scale.setScalar(r);
    dust.push({ m, u, v: rand(), x: rand() * 1.75 - 0.25 });
  }
  const bloom = new T.Sprite(
    new T.SpriteMaterial({
      map: fade,
      transparent: true,
      depthWrite: false,
      color: 0xff9f3c,
      blending: T.AdditiveBlending,
    }),
  );
  p.add(bloom);
  bloom.layers.set(1);
  bloom.scale.setScalar(2.55);
  const cone = new T.BufferGeometry();
  cone.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-2.7, 3.14, -0.47, -2.7, 3.14, 1.68, 1.26, 0.12, 2.5, 1.26, 0.12, -0.11],
      3,
    ),
  );
  cone.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  cone.setIndex([0, 1, 2, 2, 3, 0]);
  const mist = mesh(
    p,
    cone,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: { power: { value: 1 } },
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float power;void main(){float ray=smoothstep(.0,.08,min(v.x,1.-v.x))*(1.-v.y)*(1.-v.y)*(.24+.76*smoothstep(.002,.063,abs(v.x-.5)));gl_FragColor=vec4(1.,.79,.47,ray*power);}',
    }),
  );
  mist.layers.set(1);
  return (t, s, cam) => {
    const power = (1 - s.night * 0.85) * (1 - s.weather * 0.87);
    const verts = cone.attributes.position,
      sun = light.sunDir.value;
    for (let i = 2; i <= 3; i++) {
      const travel = Math.min(5.4, (3.14 - 0.12) / sun.y);
      verts.setXYZ(
        i,
        -2.7 - sun.x * travel,
        3.14 - sun.y * travel,
        (i === 2 ? 1.68 : -0.47) - sun.z * travel,
      );
    }
    verts.needsUpdate = true;
    mist.material.uniforms.power.value = (0.187 + s.dusk * 0.141) * power;
    dust.forEach(({ m, u, v, x }, i) => {
      const a = u * TAU;
      m.position.set(
        -2.39 + v * 2.76 + 0.145 * Math.sin(t * 0.59 + a),
        2.78 - v * 1.95 - 0.73 * u + 0.13 * Math.cos(t * 0.8 + i),
        x + 0.18 * Math.cos(t * 0.38 + i),
      );
      m.material.opacity = power * (0.35 + 0.3 * Math.sin(t * 1.6 + i));
    });
    bloom.position.copy(light.lampPos.value).addScaledVector(cam, 0.354);
    bloom.material.opacity = s.lamp * 0.69;
  };
}
