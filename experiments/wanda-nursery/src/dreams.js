import { group, stage, egg, stick, mat, ease } from './art.js';

export function dreams() {
  const p = group(stage, -1.405, 1.495, -1.488);
  const letters = Array.from({ length: 3 }, () => {
    const z = group(p);
    const c = mat('#feeab7', null, 'sky');
    stick(z, c, [-0.061, 0.069, 0], [0.056, 0.069, 0], 0.014);
    stick(z, c, [0.056, 0.069, 0], [-0.056, -0.069, 0], 0.014);
    stick(z, c, [-0.056, -0.069, 0], [0.061, -0.069, 0], 0.014);
    egg(z, c, 0.056, 0.069, 0, 0.014);
    egg(z, c, -0.056, -0.069, 0, 0.014);
    z.traverse((m) => m.layers.set(1));
    return z;
  });
  return (t, state, cam) => {
    p.visible = state.mode === 'sleep' && !state.paused;
    if (!p.visible) return;
    p.rotation.y = cam.yaw;
    letters.forEach((z, i) => {
      const u = (t / 4 + i / 3) % 1;
      z.position.set(0.03 + u * 0.415 + 0.071 * Math.sin(u * 6.28), u * 0.944, 0.025);
      z.rotation.set(-cam.pitch, 0, 0.24 * Math.sin(6.28 * u + 1));
      z.scale.setScalar(Math.max(0.001, (0.55 + 0.81 * u) * ease(u / 0.16) * ease((1 - u) / 0.2)));
    });
  };
}
