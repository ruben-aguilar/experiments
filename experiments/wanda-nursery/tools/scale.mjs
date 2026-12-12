import assert from 'node:assert/strict';
import { inStudio } from './studio.mjs';

await inStudio(async (page) => {
  const rows = await page.evaluate(() => {
    const rows = [];
    const { engine, cam, state, goal, draw, activity, focus, rig } = window.studio;
    const settings = [
      ['play', 0],
      ['sleep', 0],
      ['bottle', 0],
      ['bottle', 1],
      ['nursing', 0],
      ['nursing', 1],
      ['play', 0],
    ];
    for (const close of [false, true]) {
      for (const [mode, side] of settings) {
        activity(mode);
        focus(close);
        Object.assign(state, {
          mode,
          side: !!side,
          rock: 1,
          game: 0,
          time: mode === 'sleep' ? 1 : 0.27,
        });
        if (close) {
          Object.assign(cam, { yaw: goal.yaw, pitch: goal.pitch, zoom: goal.zoom });
          cam.target.copy(goal.target);
        } else {
          Object.assign(cam, { yaw: Math.PI / 4, pitch: 0.526, zoom: 1 });
          cam.target.set(0, 1.78, 0);
        }
        for (const t of [0.1, 1.74, 2.72, 4.35, 7.44]) {
          state.t = t;
          draw();
          const v = cam.target.clone();
          const world = rig.head.getWorldScale(v).toArray();
          const pos = rig.head.getWorldPosition(v).clone();
          const dir = cam.target.clone().setFromMatrixColumn(engine.camera.matrixWorld, 0);
          // Project the same diameter in camera space. A turned face can hide one ear.
          const screen = (sign) =>
            pos
              .clone()
              .addScaledVector(dir, sign * world[0] * 0.314)
              .project(engine.camera).x;
          const pixels = ((screen(1) - screen(-1)) * document.getElementById('room').clientWidth) / 2;
          let node = rig.root;
          while (node.parent) {
            if (!node.visible) throw Error('Invisible baby in ' + mode);
            node = node.parent;
          }
          if (!node.isScene) throw Error('Not connected to scene');
          rows.push({ mode, side, close, t, world, pixels, id: rig.root.uuid });
        }
      }
    }
    return rows;
  });
  assert.equal(new Set(rows.map((r) => r.id)).size, 1);
  for (const cls of [false, true]) {
    const data = rows.filter((r) => r.close === cls);

    for (const r of data) {
      assert.ok(r.world.every((x) => Math.abs(x - 0.8) < 1e-6));
      assert.ok(Math.abs(r.pixels - data[0].pixels) < 1e-5);
    }
    const mm = data.map((r) => r.pixels);
    console.log(
      'Close up',
      cls,
      'poses',
      data.length,
      'head diameter in CSS px',
      Math.min(...mm),
      Math.max(...mm),
    );
  }
});
