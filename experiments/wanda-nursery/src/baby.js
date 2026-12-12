import { portrait } from './portrait.js';
import { mattressTop } from './room.js';
import { pajamas, boot, garmentLimb } from './sewing.js';
import { hand } from './hands.js';
import { V, PI, group, stage, batch, shadow, ease, mix, phase } from './art.js';
const skin = '#ffbf94';
const sides = [-1, 1];
const range = (t, start, end) => ease((t - start) / (end - start));
const arc = (t, a, b, c, d) => range(t, a, b) - range(t, c, d);
export function babyRig(parent) {
  const root = group(parent);
  // Keep one physical size. Only the pose and its supporting object change.
  root.scale.setScalar(0.8);
  const body = group(root);
  const chest = group(body);
  pajamas(chest);
  batch(chest);
  const { head, mouth, pose, fringe } = portrait(body, 'luna');
  const limbs = sides.map((s) => {
    const leg = garmentLimb(root, 'luna', true),
      arm = garmentLimb(body, 'luna');
    const foot = group(root);
    boot(foot);
    const palm = hand(body, skin, true);
    palm.h.scale.x *= s;
    return { s, leg, foot: batch(foot), arm, palm };
  });
  function animate(t, type = 'play', loop) {
    const waveAt = (speed, offset = 0) => Math.sin(phase(t, speed, loop) + offset);
    const sleep = type === 'sleep',
      feed = type === 'feed' || type === 'bottle',
      play = type === 'play';
    const cycle = ((t % 8.6) + 8.6) % 8.6;
    const lift = play ? arc(cycle, 1.32, 2.1, 3.54, 3.88) : 0;
    const cheer = play ? arc(cycle, 3.53, 3.92, 4.52, 5.73) : 0;
    const giggle = play ? arc(cycle, 3.62, 3.94, 5.31, 5.94) : 0;
    const happy = giggle * (0.86 + 0.14 * Math.sin(t * 16));
    const wave = play ? arc(cycle, 6.32, 6.85, 7.77, 8.26) : 0;
    const wavePhase = Math.sin((cycle - 6.82) * 11);
    const breath = waveAt(sleep ? 2.36 : 3.26);
    const bounce = 0.025 * happy * Math.sin(t * 17) + 0.031 * cheer;
    const peek = play ? arc(cycle, 2.42, 2.72, 2.98, 3.24) : 0;
    const glance = play
      ? arc(cycle, 0.28, 0.72, 1.13, 1.62) - arc(cycle, 5.4, 5.81, 6.22, 6.73)
      : 0;
    const blink = play
      ? Math.max(
          arc(cycle, 0.61, 0.695, 0.742, 0.85),
          arc(cycle, 4.06, 4.22, 4.72, 4.93),
          arc(cycle, 5.05, 5.12, 5.34, 5.43),
          arc(cycle, 7.36, 7.44, 7.49, 7.61),
        )
      : 1;
    body.position.y = bounce;
    body.rotation.x = play
      ? 0.025 * waveAt(1.96) + 0.08 * lift - 0.063 * happy
      : sleep
        ? 0.183
        : 0;
    body.rotation.z = play ? 0.027 * waveAt(2.7) + peek * 0.062 - wave * 0.056 : 0;
    chest.scale.z = 1 + 0.033 * breath;
    chest.position.z = play ? 0 : 0.008 * breath;
    head.position.set(
      0,
      0.794 + (play ? 0.008 * waveAt(3) + bounce * 0.24 : 0.002 * breath),
      0,
    );
    head.rotation.order = 'YXZ';
    head.rotation.x = play
      ? -0.328 + 0.067 * lift + 0.077 * Math.abs(glance) - 0.09 * happy + 0.061 * waveAt(2.42)
      : sleep
        ? 0.18 + 0.014 * breath
        : 0.16;
    head.rotation.z = play ? 0.077 * waveAt(1.85) + peek * 0.09 - 0.1 * wave : 0.03;
    head.rotation.y = play
      ? 0.068 * waveAt(1.1) - 0.11 * peek + 0.184 * glance
      : sleep
        ? -0.47 + 0.052 * waveAt(0.61)
        : 0.28;
    fringe.rotation.x =
      0.021 * happy * Math.sin(t * 17 - 0.86) + 0.011 * wave * Math.sin(t * 7) + 0.008 * breath;
    fringe.rotation.z = play ? -0.029 * waveAt(1.85, -0.6) - 0.045 * cheer : 0;
    head.updateMatrix();
    pose(blink, happy + 0.22 * wave, sleep || feed, glance + peek * 0.75, peek);
    for (const { s, leg, foot, arm, palm } of limbs) {
      const kick = play
        ? (0.5 + 0.5 * waveAt(8, s * 1.8)) * (0.056 * happy + 0.033 * (1 - lift))
        : 0;
      const wriggle = feed ? waveAt(4.3, s * 1.42) * (0.5 + 0.5 * waveAt(1.75)) : 0;
      const hip = V(s * 0.106, 0.165, 0);
      const knee = play
        ? V(s * 0.224, 0.153 + kick, 0.177)
        : V(s * 0.128, -0.026, 0.111 + 0.01 * breath + 0.023 * wriggle);
      const ankle = play
        ? V(s * 0.25, 0.135 + kick, 0.343)
        : V(s * 0.101, -0.203 + 0.012 * wriggle, 0.05 + 0.034 * wriggle);
      leg(hip, knee, ankle);
      foot.position.copy(ankle);
      foot.rotation.set(play ? -0.28 + kick * 4 : 1.28 + 0.144 * wriggle, 0.13 * s, -0.41 * s);
      const shoulder = V(0.158 * s, 0.438, 0.015);
      let wrist = V(0.132 * s, 0.297, 0.277);
      if (!play)
        wrist = feed
          ? V(0.126 * s, 0.319 + 0.012 * breath, 0.246 + 0.012 * wriggle)
          : V(0.217 * s, 0.348 + 0.009 * breath, 0.196 + 0.014 * breath);
      const show = V(0.49 * s, 0.714 + 0.045 * Math.sin(t * 10 + s), 0.14);
      // Slide one hand around the cheek to uncover just one eye.
      const reveal = s > 0 ? peek : 0;
      const hide = V(
        s * (0.116 + reveal * 0.166),
        -0.061 - 0.114 * reveal,
        0.377 - 0.11 * reveal,
      ).applyMatrix4(head.matrix);
      wrist.lerp(hide, lift).lerp(show, cheer);
      const hello = s > 0 ? wave : 0;
      wrist.lerp(V(0.451 + 0.04 * wavePhase, 0.578 + 0.026 * Math.cos(t * 11), 0.205), hello);
      wrist.z += 0.118 * (4 * lift * (1 - lift)) * (1 - cheer);
      if (play) wrist.z += 0.009 * waveAt(3, s);
      const elbow = shoulder.clone().lerp(wrist, 0.49);
      elbow.x += s * (0.138 - 0.119 * cheer - 0.071 * hello);
      elbow.y -= 0.107 + 0.012 * lift;
      elbow.z += play ? 0.013 : -0.015;
      arm(shoulder, elbow, wrist);
      palm.h.position.copy(wrist);
      palm.h.rotation.order = 'YXZ';
      palm.h.rotation.y = play ? -0.21 * s + 0.54 * s * lift + head.rotation.y * lift : 0.16 * s;
      palm.h.rotation.z = play
        ? s *
          (1.943 * (1 - lift) * (1 - cheer) -
            0.62 * cheer +
            0.17 * lift -
            1.11 * arc(cycle, 3.54, 3.7, 3.7, 3.92))
        : s * 1.99;
      palm.h.rotation.x = play ? -0.18 * (1 - lift) - 0.51 * lift - 0.61 * cheer : -0.13;
      palm.h.rotation.z = mix(palm.h.rotation.z, -0.26 - 0.47 * wavePhase, hello);
      palm.h.rotation.x = mix(palm.h.rotation.x, -0.34, hello);
      // Turn the palms out as the arms open. The fingers curl back into the lap.
      palm.h.rotateY(s * 2.88 * (cheer + hello));
      palm.pose(
        cheer + hello + lift * 0.37,
        play ? 0.14 * (1 - lift) * (1 - cheer) * (1 - hello) : 0.33 + 0.096 * breath,
      );
    }
  }
  return { root, head, mouth, animate };
}
export function baby() {
  const support = group(stage);
  const rig = babyRig(support);
  const sit = shadow(stage, 0.526, 0.063, 0.77, 1.02, 0.743, 0.74);
  const nap = shadow(stage, -1.29, mattressTop + 0.004, -1.61, 1.75, 0.812, 0.53);
  function update(t, state) {
    const sleep = state.mode === 'sleep',
      play = state.mode === 'play';
    sit.visible = play;
    nap.visible = sleep;
    if (!play && !sleep) return;
    if (rig.root.parent !== support) support.add(rig.root);
    if (play) {
      support.position.set(0.523, 0.059, 0.738);
      support.rotation.set(0, 0.596 + 0.068 * Math.sin(0.94 * t), 0);
    } else {
      support.position.set(-0.998, mattressTop + 0.136, -1.684);
      support.rotation.set(-PI / 2, PI / 2, 0, 'YXZ');
    }
    rig.animate(t - state.game, state.mode);
  }
  return { rig, update };
}
