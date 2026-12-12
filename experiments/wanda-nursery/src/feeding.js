import { portrait } from './portrait.js';
import { garmentLimb, sweater, slippers } from './sewing.js';
import { hand } from './hands.js';
import { loft } from './sculpt.js';
import * as T from 'three';
import { V, group, egg, curve, box, oval, batch, shadow, ease, phase as cycle } from './art.js';

function parentModel(parent, dad) {
  const skin = dad ? '#e1a071' : '#fdbc90',
    who = dad ? 'dad' : 'mom';
  const fixed = group(parent),
    arms = [],
    torso = group(parent);
  sweater(torso, dad);
  batch(torso);
  egg(fixed, '#547694', 0, 0.983, 0.148, 0.409, 0.179, 0.278);
  egg(fixed, skin, 0, 1.716, -0.04, 0.136, 0.178, 0.124);
  for (const s of [-1, 1]) {
    const leg = garmentLimb(fixed, who, true);
    leg(V(0.179 * s, 0.995, 0.147), V(0.188 * s, 0.949, 0.792), V(0.202 * s, 0.312, 0.907));
    slippers(fixed, s);
    const arm = garmentLimb(parent, who);
    const palm = hand(parent, skin).h;
    palm.scale.x *= -s;
    arms.push({ s, arm, hand: palm });
  }
  const { head, pose } = portrait(parent, who);
  head.position.set(0, 2.025, -0.012);
  batch(fixed);
  return { head, arms, skin, pose, torso };
}
function bottleModel(p) {
  const b = group(p);
  b.scale.setScalar(1.145);
  loft(b, '#ffeac5', [
    [0.118, 0.062, 0.062, 0],
    [0.151, 0.074, 0.074, 0],
    [0.203, 0.072, 0.072, 0],
    [0.283, 0.081, 0.081, 0],
    [0.312, 0.078, 0.078, 0],
    [0.328, 0.064, 0.064, 0],
    [0.33, 0.001, 0.001, 0],
  ]);
  oval(b, '#d3e2d0', 0, 0.314, 0, 0.072, 0.008);
  loft(
    b,
    '#5daaaa',
    [
      [0.066, 0.061, 0.061, 0],
      [0.078, 0.077, 0.077, 0],
      [0.096, 0.08, 0.08, 0],
      [0.129, 0.085, 0.085, 0],
      [0.138, 0.061, 0.061, 0],
    ],
    {
      cols: 72,
      shape(x, y, z, a) {
        const ridge = 1 + 0.026 * Math.cos(24 * a);
        return [x * ridge, y, z * ridge];
      },
    },
  );
  oval(b, '#2d7d79', 0, 0.127, 0, 0.081, 0.006);
  oval(b, '#97d1bd', 0, 0.08, 0, 0.075, 0.005);
  loft(b, '#e3a76a', [
    [0, 0.013, 0.013, 0],
    [0.009, 0.019, 0.019, 0],
    [0.032, 0.021, 0.021, 0],
    [0.052, 0.049, 0.049, 0],
    [0.074, 0.057, 0.057, 0],
  ]);
  const marks = group(b);
  marks.rotation.y = 0.81;
  for (let i = 0; i < 5; i++)
    box(marks, '#c4824e', 0, 0.173 + i * 0.022, 0.075, i % 2 ? 0.014 : 0.029, 0.005, 0.006);
  curve(
    b,
    '#fffbed',
    [
      [0.069, 0.243, 0.032],
      [0.074, 0.28, 0.036],
      [0.073, 0.305, 0.037],
    ],
    0.004,
    7,
  );
  return batch(b);
}
// Build the curled fingers in bottle space. The grip and nipple then
// follow the same rotation, even while the chair is rocking.
function grip(bottle, skin) {
  const palm = group(bottle);
  egg(palm, skin, -0.092, 0.218, -0.025, 0.046, 0.078, 0.067);
  for (let i = 0; i < 4; i++) {
    const y = 0.165 + i * 0.036;
    const tip = [i === 3 ? -0.006 : 0.015, y + 0.006, 0.089];
    curve(
      palm,
      skin,
      [[-0.104, y, -0.008], [-0.086, y, 0.057], [-0.05, y + 0.005, 0.086], tip],
      0.019,
      9,
    );
    egg(palm, skin, ...tip, 0.019);
  }
  curve(
    palm,
    skin,
    [
      [-0.093, 0.204, -0.062],
      [-0.061, 0.193, -0.084],
      [0.012, 0.186, -0.094],
    ],
    0.025,
  );
  egg(palm, skin, 0.012, 0.186, -0.094, 0.025);
  return batch(palm);
}
export function feeding(chair, rig) {
  const family = group(chair),
    mom = group(family),
    dad = group(family);
  const mother = parentModel(mom, false),
    father = parentModel(dad, true);
  const child = group(family);
  const milk = bottleModel(family);
  const grips = [grip(milk, mother.skin), grip(milk, father.skin)];
  const vertical = V(0, 1, 0);
  shadow(family, 0, 0.866, 0.195, 0.95, 0.89, 0.53);
  return (t, state) => {
    const bottle = state.mode === 'bottle';
    family.visible = bottle || state.mode === 'nursing';
    if (!family.visible) return;
    if (rig.root.parent !== child) child.add(rig.root);
    const isDad = state.side && bottle;
    mom.visible = grips[0].visible = !isDad;
    dad.visible = grips[1].visible = isDad;
    const { head, arms, pose, torso } = isDad ? father : mother;
    const dir = bottle || state.side ? 1 : -1;
    const nod = Math.sin(cycle(t, 1.65, state.loop)),
      breathe = Math.sin(cycle(t, 2.7, state.loop));
    const phase = ((state.loop ? (t / state.loop) * 6.8 : t) + (isDad ? 0.8 : 1.94)) % 6.8;
    // Hold a quiet smile as the chair rocks. The eyes settle before the head dips.
    const rest = ease((phase - 2.45) / 0.53) - ease((phase - 5.94) / 0.64);
    const smile = ease((phase - 1.65) / 1.05) - ease((phase - 4.12) / 1.55);
    const glance = ease((phase - 0.84) / 0.61) - ease((phase - 1.87) / 0.62);
    const blink = ease((phase - 0.51) / 0.12) - ease((phase - 0.69) / 0.19);
    const closed = ease((phase - 2.28) / 0.3) - ease((phase - 6.08) / 0.28);
    pose(Math.max(blink, closed), 0.06 + 0.81 * smile, false, dir * (0.62 - 0.66 * glance), glance);
    torso.scale.set(isDad ? 1.054 : 1, 0.999 + 0.004 * breathe, 1 + 0.014 * breathe);
    torso.rotation.x = 0.019 * rest;
    head.position.y = 2.025 + 0.007 * breathe - 0.019 * rest;
    head.position.z = 0.006 + 0.027 * rest + 0.008 * nod;
    head.rotation.set(
      (state.headTilt ?? 0.255) + 0.027 * nod + 0.081 * rest - 0.036 * glance,
      dir * (0.242 - 0.087 * glance) + 0.024 * breathe,
      -dir * (0.082 + 0.042 * smile),
      'YXZ',
    );
    const axis = V(dir * 0.855, 0.436 + 0.019 * breathe, -0.112).normalize();
    const desired = bottle ? V(0.05, 0.87, 0.82) : V(0.01, 0.71, -0.68);
    const side = V().crossVectors(axis, desired).normalize();
    const front = V().crossVectors(side, axis).normalize();
    child.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, axis, front));
    child.position.set(
      -dir * 0.247,
      bottle ? 1.205 : 1.203,
      (bottle ? 0.535 : 0.493) + 0.011 * nod,
    );
    rig.animate(t, bottle ? 'bottle' : 'feed', state.loop);
    const mouth = family.worldToLocal(rig.mouth.getWorldPosition(V()));
    milk.visible = bottle;
    milk.position.copy(mouth);
    const tilt = V(-0.88, 0.59 + 0.086 * nod, 0.42 + 0.024 * breathe).normalize();
    milk.quaternion.setFromUnitVectors(vertical, tilt);
    for (const { s, arm, hand } of arms) {
      const hold = s === dir;
      hand.visible = hold || !bottle;
      const shoulder = V(
        s * (isDad ? 0.326 : 0.291),
        1.527 + 0.007 * breathe,
        0.019 + 0.026 * rest,
      );
      const elbow = V(
        s * (hold ? 0.483 : 0.433),
        hold ? 1.238 : bottle ? 1.196 : 1.134,
        hold ? 0.374 : 0.348,
      );
      // Let the free hand settle against the moving chest.
      const stroke = smile * (0.5 + 0.5 * Math.cos(cycle(t, 4.18, state.loop)));
      const palm = hold
        ? V(s * 0.211, 1.213 + 0.011 * breathe + 0.014 * smile, 0.663)
        : bottle
          ? family.worldToLocal(milk.localToWorld(V(-0.113, 0.218, -0.062)))
          : V(-dir * (0.086 + 0.043 * stroke), 1.257 + 0.039 * stroke, 0.679 + 0.008 * breathe);
      arm(shoulder, elbow, palm);
      hand.position.copy(palm);
      hand.rotation.set(
        hold ? -0.342 : -0.31,
        hold ? s * 0.37 : s * 0.12,
        hold ? s * 1.08 : s * (1.11 - 0.18 * stroke),
      );
    }
  };
}
