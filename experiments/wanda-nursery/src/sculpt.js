import * as T from 'three';
import { V, TAU, mesh, clamp, tint } from './art.js';

// A grid whose two vertical edges meet. Average the normals along the UV seam.
export function surface(cols, rows, sample) {
  const g = new T.PlaneGeometry(1, 1, cols, rows);
  const { position, uv } = g.attributes;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = j / rows,
        k = j * (cols + 1) + i;
      const [x, y, z, s = u, t = v] = sample(u, v);
      position.setXYZ(k, x, y, z);
      uv.setXY(k, s, t);
    }
  g.index.array.reverse();
  smoothSeam(g, cols, rows);
  return g;
}
export function smoothSeam(g, cols, rows) {
  g.computeVertexNormals();
  const n = g.attributes.normal,
    a = V(),
    b = V();
  for (let j = 0; j <= rows; j++) {
    const k = j * (cols + 1);
    a.fromBufferAttribute(n, k)
      .add(b.fromBufferAttribute(n, k + cols))
      .normalize();
    n.setXYZ(k, a.x, a.y, a.z);
    n.setXYZ(k + cols, a.x, a.y, a.z);
  }
}
export function spline(points, t) {
  const f = clamp(t) * (points.length - 1);
  const j = Math.min(points.length - 2, Math.floor(f)),
    v = f - j;
  const a = points[Math.max(0, j - 1)],
    b = points[j],
    c = points[j + 1],
    d = points[Math.min(j + 2, points.length - 1)];
  return b.map(
    (val, i) =>
      val +
      0.5 *
        v *
        (c[i] -
          a[i] +
          v * (2 * a[i] - 5 * val + 4 * c[i] - d[i] + v * (3 * (val - c[i]) + d[i] - a[i]))),
  );
}
// Each cross section gives height, half width, depth and forward offset.
export function loft(
  parent,
  material,
  sections,
  { cols = 36, rows = sections.length * 3, shape } = {},
) {
  const geometry = surface(cols, rows, (u, v) => {
    const [y, rx, rz, offset] = spline(sections, v);
    const phi = (u - 0.5) * TAU,
      front = Math.cos(phi);
    const x = Math.sin(phi) * rx,
      z = offset + front * rz;
    return shape ? shape(x, y, z, phi, u, v) : [x, y, z];
  });
  return mesh(parent, geometry, material);
}

// A tapered sweep along an artist-defined centreline. The two radii are
// independent, so a lock can spread across the scalp and roll up at the end.
export function sweep(
  parent,
  color,
  points,
  normal = [0, 0, 1],
  { rows = 20, cols = 10, streak = false } = {},
) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => V(x, y, z)),
    false,
    'catmullrom',
    0.5,
  );
  const radii = points.map(([, , , width, thick = width]) => [width, thick]);
  const dye = streak ? new Float32Array((cols + 1) * (rows + 1) * 4) : null;
  const base = tint(color);
  let index = 0,
    previous;
  const frames = Array.from({ length: rows + 1 }, (_, i) => {
    const t = i / rows,
      center = path.getPoint(t),
      tangent = path.getTangent(t);
    const up = typeof normal === 'function' ? normal(center, t) : V(...normal);
    const across = V().crossVectors(tangent, up);
    if (across.lengthSq() < 0.0001) across.crossVectors(tangent, V(0, 1, 0));
    across.normalize();
    if (previous && across.dot(previous) < 0) across.negate();
    previous = across;
    const out = V().crossVectors(across, tangent);
    return { center, across, out, r: spline(radii, t) };
  });
  const g = surface(cols, rows, (u, v) => {
    const { center, across, out, r } = frames[Math.round(v * rows)];
    const angle = u * TAU;
    const ridge = streak ? 1 + 0.045 * Math.cos(6 * angle + v * 2) : 1;
    const p = center
      .clone()
      .addScaledVector(across, r[0] * Math.sin(angle))
      .addScaledVector(out, r[1] * Math.cos(angle) * ridge);
    if (streak) {
      const stroke = 0.91 + 0.115 * Math.cos(angle) + 0.046 * Math.cos(6 * angle + v * 2);
      const glint =
        Math.exp(-(((v - 0.42 - 0.08 * Math.sin(angle)) / 0.138) ** 2)) * Math.max(0, Math.cos(angle));
      dye[index++] = base.r * stroke + 0.139 * glint;
      dye[index++] = base.g * stroke + 0.082 * glint;
      dye[index++] = base.b * stroke + 0.041 * glint;
      dye[index++] = 3;
    }
    return [p.x, p.y, p.z];
  });
  if (dye) g.setAttribute('dye', new T.BufferAttribute(dye, 4));
  return mesh(parent, g, color);
}
