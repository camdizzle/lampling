/** The rope, once the shell and the fortress are lit (docs/world2-board.md 4.6, 2): she has let down her longest night from his knee, and it hangs to the ground beside the last stop. */
import * as THREE from 'three';
import { B, SLOT, V, ball, fold, lerp, quad, smoothstep } from './kit';
import { NEAR_AT } from './leg';
import { gone, type Rig } from './rig';
import type { Land, Part } from './scene';

/** Seconds: she sets out, the rope falls, it is there, its road. */
export const LETDOWN = { trot: 0.4, rope: 1.6, takes: 1.0, road: 2.6 };
/** Where it is tied, seen from his foot, how long it is, and where its last knot hangs on the board. */
export const KNEE = V(-0.36, 5.22, 0.16); const LONG = 4.72;
export const KNOT = NEAR_AT.clone().add(V(KNEE.x, KNEE.y - LONG, KNEE.z));

export function buildRope({ rig, near }: Land & { rig: Rig }): Part {
  const top = rig.joint(null, NEAR_AT.clone().add(KNEE)), N = 44; let landed = -1, was = 0;
  rig.draw(top, k => {
    const P = (i: number, e: number) => { const u = i / N, a = u * 17, w = 0.075 * (1 - 0.25 * u); return V(Math.cos(a) * w * e + 0.012 * Math.sin(u * 9), -u * LONG, Math.sin(a) * w * e); };
    for (let i = 0; i < N; i++) for (const s of [1, -1]) { const a = P(i, -1), b = P(i + 1, -1), c = P(i + 1, 1), d = P(i, 1), col = i % 2 ? 0x2c1e8a : 0x3f2cb0; if (s > 0) quad(k, a, b, c, d, col); else quad(k, d, c, b, a, col); }
    for (let i = 0; i < 5; i++) { const y = -LONG * (0.12 + 0.22 * i); ball(k, i === 4 ? 0x5a42d8 : 0x4a34c8, i === 4 ? 0.105 : 0.078, 0, y, 0, 0.85, 1); k.add(new THREE.TorusGeometry(i === 4 ? 0.094 : 0.07, 0.022, 5, 12), 0x8f7cf0, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, y, 0)); }
    k.lit(1.3, () => { for (let i = 0; i < 15; i++) k.add(new THREE.OctahedronGeometry(i % 3 ? 0.016 : 0.024), 0xffe6a0, new THREE.Matrix4().makeTranslation(0.05 * Math.sin(i * 2.1), -LONG * (i + 0.7) / 16, 0.072)); k.add(new THREE.ConeGeometry(0.045, 0.12, 7), 0xffc24a, new THREE.Matrix4().makeTranslation(0, -LONG * 1.0 - 0.06, 0)); });
  }); void fold;
  return {
    rest() { landed = -1; was = 1; },
    finish(n) { if (!n.opened.includes('ladder')) return; const t = LETDOWN; n.wait(SLOT.trot, t.trot); n.wait(SLOT.rope, t.rope); n.gate('ladder', t.road); n.cue(t.rope, 'rope'); n.tell('rope'); n.hold(4); },
    update({ S, time, dt, calm, leaving, spot }) {
      const k = S[SLOT.rope], t = calm ? 0 : time; if (k >= 1 && was < 1) landed = 0; was = k; if (landed >= 0) landed = landed > 1.4 ? -1 : landed + dt; const spring = landed >= 0 ? 0.045 * Math.sin(landed * 17) * Math.exp(-landed * 3.4) : 0;
      // when he folds up his legs, the rope goes with them
      const off = smoothstep(S[SLOT.fold], 0.02, 0.22), held = leaving >= 0 && spot === 'K' ? smoothstep(leaving, 0.2, 0.5) : 0; gone(top, k > 0 && off < 1 ? 1 : 0); if (k <= 0 || off >= 1) return; top.scale.y = Math.max(1e-4, (k * k * (1.6 - 0.6 * k)) * (1 + spring) * (1 - off) + 0.02 * held); top.scale.x = top.scale.z = lerp(0.5, 1, Math.min(1, k * 2)); top.position.copy(KNEE).applyEuler(near.rotation).add(near.position); top.rotation.set(0.012 * Math.sin(t * 0.8), 0, near.rotation.z + 0.022 * Math.sin(t * 0.63) * (1 - held)); void B;
    },
  };
}
