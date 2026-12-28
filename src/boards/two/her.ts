/** Miss Folderol on the board: at her highest window, then on its sill, then at his knee where she has let down the rope, and in the end on his back, where she tucks him in and falls asleep herself. One draw call; where she is follows from the slots alone. */
import * as THREE from 'three';
import { on } from './bird';
import { COVER } from './finale';
import { SHUTTER_AT, SLOT, V, B, clamp, lerp, smoothstep } from './kit';
import type { Land, Part } from './scene';
import { createFolderol, folderolPose } from '../../folderol';

/** Her size at the window, at his knee and on his back. */
const SMALL = 0.40, SIZE = 0.62, NEARBY = 0.78, SEAT = V(0.30, 5.44, 0.20);
export function buildHer({ group, near }: Land): Part {
  const she = createFolderol(B.uDay), stand = new THREE.Group(), p = folderolPose(), W = V(...(SHUTTER_AT() as [number, number, number])), P = V(0, 0, 0), D = V(0, 0, 0); stand.add(she.group); she.group.traverse(o => { o.castShadow = false; }); stand.visible = false; group.add(stand);
  const rest = () => { Object.assign(p, folderolPose()); p.ease = 1; };
  return { update({ S, time, calm }) {
    const t = calm ? 1 : time, open = S[SLOT.shutter], sill = S[SLOT.sill], trot = S[SLOT.trot], fold = S[SLOT.fold], tuck = S[SLOT.tuck]; rest(); stand.rotation.set(0, 0, 0);
    if (tuck > 0) {
      // over his back from east to west, the edge of the night in both arms; then she sits down against his neck
      const pull = smoothstep(tuck, 0.04, 0.82), run = clamp(Math.sin(clamp((tuck - 0.04) / 0.78, 0, 1) * Math.PI) * 2.2, 0, 1), u = lerp(COVER.start, COVER.from, pull) - 0.035, sleep = smoothstep(S[SLOT.hole], 0.1, 1), done = smoothstep(tuck, 0.82, 1), breath = 0.018 * Math.sin(t * 0.85); on(u, lerp(1.45, 1.22, done), 0.10, P); P.y += (P.y + 1) * breath; stand.position.copy(P); stand.scale.setScalar(NEARBY * smoothstep(tuck, 0, 0.06)); stand.visible = true;
      p.step = pull * 11; p.walk = run; p.carry = 1 - done; p.turn = lerp(-1.25, 0.12, done); p.lean = 0.10 * run; p.sit = done; p.asleep = sleep; p.up = 0.3 * done * (1 - sleep); stand.rotation.x = -0.10 * done; she.pose(t, p); return;
    }
    if (trot > 0.16) {
      const k = clamp((trot - 0.16) / 0.84, 0, 1), up = smoothstep(fold, 0, 0.15), a = lerp(-2.6, 7.0, k) + up * 4, r = lerp(0.42, 0.36, k), sit = smoothstep(k, 0.93, 1) * (1 - Math.min(1, up * 6)); stand.visible = up < 1; if (!stand.visible) return;
      P.set(Math.sin(a) * r, lerp(0.7, SEAT.y, k) + up * 6, Math.cos(a) * r); P.lerp(D.copy(SEAT), sit); P.applyEuler(near.rotation); stand.position.copy(near.position).add(P); stand.scale.setScalar(SIZE * smoothstep(trot, 0.16, 0.24));
      stand.rotation.y = a * (1 - sit); p.step = k * 13 + up * 8; p.walk = 1 - sit; p.turn = lerp(1.25, 0.25 * Math.sin(t * 0.4), sit); p.sit = sit; p.up = -0.75 * sit; p.lean = -0.5 * (1 - sit) * 0.4; she.pose(t, p); return;
    }
    stand.visible = open > 0.35 && trot < 0.16; if (!stand.visible) return;
    // first only her head in the window, then all of her on the sill, with her feet hanging out
    const in_ = 1 - smoothstep(trot, 0, 0.14); stand.position.copy(W).add(P.set(0, lerp(-0.27, -0.135, sill) + 0.10 * Math.sin(sill * Math.PI), lerp(0.03, 0.10, sill) - 0.12 * (1 - in_))); stand.scale.setScalar(SMALL * smoothstep(open, 0.35, 0.8) * in_);
    const look = Math.sin(t * 0.37); p.sit = sill; p.turn = 0.35 * look; p.up = lerp(0.9, 0.35 + 0.35 * Math.max(0, Math.sin(t * 0.23)), sill); p.tidy = sill * Math.max(0, Math.sin(t * 0.31 + 2)) * 0.6; she.pose(t, p);
  } };
}
